/**
 * Runtime tests for handleReport() — exercises the actual Worker handler
 * with mocked Env bindings. Request/Response/crypto are standard Web APIs,
 * and this suite does not depend on Cloudflare-specific bindings.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleReport } from '../src/handlers/report';
import type { Env } from '../src/index';

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  const json = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://noticiencias.com/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: json,
  });
}

// Simulate arrival via the Cloudflare CDN: the runtime populates request.cf,
// which resolveClientIp() treats as the trust signal for CF-Connecting-IP.
// Plain makeRequest() traffic models the direct-to-worker path (no cf).
// NOTE: cf must ride the RequestInit (workerd exposes it as read-only);
// assigning req.cf after construction throws.
function makeCdnRequest(body: unknown, headers: Record<string, string> = {}): Request {
  const json = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://noticiencias.com/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: json,
    cf: { country: 'CL' },
  });
}

function makeFakeR2(shouldFail = false) {
  const objects = new Map<string, string>();
  return {
    put: vi.fn(async (key: string, value: string) => {
      if (shouldFail) throw new Error('R2 unavailable');
      objects.set(key, value);
    }),
    objects,
  };
}

function makeFakeKV() {
  const store = new Map<string, string>();
  return {
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    put: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    delete: vi.fn(async (key: string) => {
      store.delete(key);
    }),
    store,
  };
}

function failKvAt(kv: ReturnType<typeof makeFakeKV>, phase: string, error: Error) {
  if (phase === 'rate_limit') kv.put.mockRejectedValueOnce(error);
  if (phase === 'idempotency_read') {
    kv.get.mockImplementation(async (key) => {
      if (key.startsWith('idempotency:')) throw error;
      return kv.store.get(key) ?? null;
    });
  }
  if (phase === 'idempotency_write') {
    kv.put.mockImplementation(async (key, value) => {
      if (key.startsWith('idempotency:')) throw error;
      kv.store.set(key, value);
    });
  }
}

const VALID_PAYLOAD = { problem_type: 'content_factual', description: 'Algo está mal' };

describe('handleReport', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockReset()
      .mockResolvedValue(new Response('{}', { status: 200 }));
  });

  it.each([
    { problem_type: 'bogus' },
    { problem_type: 'content_factual', article_url: 'https://noticiencias.com/una nota' },
    { problem_type: 'content_factual', evidence_url: 'https://example.org/una nota' },
  ])('returns 422 for an invalid payload without touching any sink (%j)', async (payload) => {
    const r2 = makeFakeR2();
    const env = { ENVIRONMENT: 'test', REPORT_BUCKET: r2 as never } as Env;

    const res = await handleReport(makeRequest(payload), env);

    expect(res.status).toBe(422);
    expect(r2.put).not.toHaveBeenCalled();
  });

  it('returns 400 for malformed JSON', async () => {
    const env = { ENVIRONMENT: 'test' } as Env;
    const res = await handleReport(makeRequest('{not json'), env);
    expect(res.status).toBe(400);
  });

  it('returns 413 when Content-Length exceeds the body limit', async () => {
    const env = { ENVIRONMENT: 'test' } as Env;
    const res = await handleReport(
      makeRequest(VALID_PAYLOAD, { 'Content-Length': String(50_000) }),
      env
    );
    expect(res.status).toBe(413);
  });

  it('returns 413 when the actual stream exceeds the limit despite an understated Content-Length', async () => {
    const env = { ENVIRONMENT: 'test' } as Env;
    const oversized = { problem_type: 'content_factual', description: 'x'.repeat(30_000) };
    const req = new Request('https://noticiencias.com/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': '10' },
      body: JSON.stringify(oversized),
    });
    const res = await handleReport(req, env);
    expect(res.status).toBe(413);
  });

  it('returns 503 when no durable sink is configured', async () => {
    const env = { ENVIRONMENT: 'test' } as Env;
    const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
    expect(res.status).toBe(503);
  });

  it('returns 201 with an id when R2 succeeds', async () => {
    const r2 = makeFakeR2();
    const env = { ENVIRONMENT: 'test', REPORT_BUCKET: r2 as never } as Env;

    const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
    const json = (await res.json()) as { id: string };

    expect(res.status).toBe(201);
    expect(json.id).toBeTruthy();
    expect(r2.objects.size).toBe(1);
  });

  it('returns 201 via email alone when R2 is not configured but email succeeds', async () => {
    const env = {
      ENVIRONMENT: 'test',
      EMAIL_API_KEY: 'key',
      EMAIL_FROM: 'from@noticiencias.com',
      EMAIL_TO: 'to@noticiencias.com',
    } as Env;

    const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
    expect(res.status).toBe(201);
    expect(fetchSpy).toHaveBeenCalled();
  });

  it('bounds email delivery with an abort signal and keeps the R2 receipt on timeout', async () => {
    const r2 = makeFakeR2();
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      EMAIL_API_KEY: 'key',
      EMAIL_FROM: 'from@noticiencias.com',
      EMAIL_TO: 'to@noticiencias.com',
    } as Env;
    fetchSpy.mockRejectedValueOnce(new DOMException('The operation timed out', 'TimeoutError'));

    try {
      const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
      const json = (await res.json()) as { id: string };

      expect(res.status).toBe(201);
      expect(json.id).toBeTruthy();
      expect(r2.objects.size).toBe(1);
      expect(fetchSpy.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
      expect(errorLog).toHaveBeenCalledWith(
        expect.stringMatching(/^\[report\] phase=email_delivery failed id=/)
      );
    } finally {
      errorLog.mockRestore();
    }
  });

  it('returns 503 when R2 fails and email is not configured', async () => {
    const r2 = makeFakeR2(true);
    const env = { ENVIRONMENT: 'test', REPORT_BUCKET: r2 as never } as Env;

    const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
    expect(res.status).toBe(503);
  });

  it('returns 201 when R2 fails but email succeeds (at least one sink)', async () => {
    const r2 = makeFakeR2(true);
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      EMAIL_API_KEY: 'key',
      EMAIL_FROM: 'from@noticiencias.com',
      EMAIL_TO: 'to@noticiencias.com',
    } as Env;

    const res = await handleReport(makeRequest(VALID_PAYLOAD), env);
    expect(res.status).toBe(201);
  });

  it.each(['rate_limit', 'idempotency_read', 'idempotency_write'] as const)(
    'returns the correct receipt when KV fails during %s',
    async (phase) => {
      const articleUrl = 'https://noticiencias.com/articulo-privado';
      const providerError = new Error('private provider details');
      const r2 = makeFakeR2();
      const kv = makeFakeKV();
      const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
      const infoLog = vi.spyOn(console, 'log').mockImplementation(() => {});
      const env = {
        ENVIRONMENT: 'test',
        REPORT_BUCKET: r2 as never,
        RATE_LIMIT_KV: kv as never,
        EMAIL_API_KEY: 'key',
        EMAIL_FROM: 'from@noticiencias.com',
        EMAIL_TO: 'to@noticiencias.com',
      } as Env;

      failKvAt(kv, phase, providerError);

      try {
        const response = await handleReport(
          makeRequest({ ...VALID_PAYLOAD, article_url: articleUrl }),
          env
        );
        const body = (await response.json()) as { id?: string; error?: string };

        if (phase === 'idempotency_write') {
          expect(response.status).toBe(201);
          expect(body.id).toEqual(expect.any(String));
          expect(r2.put).toHaveBeenCalledTimes(1);
          const stored = JSON.parse([...r2.objects.values()][0]);
          expect(stored.id).toBe(body.id);
          expect(errorLog).toHaveBeenCalledWith(expect.stringContaining(`id=${body.id}`));
        } else {
          expect(response.status).toBe(503);
          expect(body.error).toEqual(expect.any(String));
          expect(r2.put).not.toHaveBeenCalled();
          expect(fetchSpy).not.toHaveBeenCalled();
        }

        expect(errorLog).toHaveBeenCalledWith(expect.stringContaining(`phase=${phase}`));
        const logs = JSON.stringify([...errorLog.mock.calls, ...infoLog.mock.calls]);
        expect(logs).not.toContain(articleUrl);
        expect(logs).not.toContain(providerError.message);
        expect(logs).not.toContain(VALID_PAYLOAD.description);
      } finally {
        errorLog.mockRestore();
        infoLog.mockRestore();
      }
    }
  );

  it('does not consume rate-limit quota for invalid payloads', async () => {
    const rateLimitKv = makeFakeKV();
    const r2 = makeFakeR2();
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      RATE_LIMIT_KV: rateLimitKv as never,
    } as Env;

    for (let i = 0; i < 6; i++) {
      const res = await handleReport(
        makeRequest({ problem_type: 'bogus' }, { 'CF-Connecting-IP': '9.9.9.9' }),
        env
      );
      expect(res.status).toBe(422);
    }

    const ratelimitWrites = rateLimitKv.put.mock.calls.filter(([k]) =>
      String(k).startsWith('ratelimit:')
    );
    expect(ratelimitWrites).toHaveLength(0);

    const valid = await handleReport(
      makeRequest(VALID_PAYLOAD, { 'CF-Connecting-IP': '9.9.9.9' }),
      env
    );
    expect(valid.status).toBe(201);
  });

  it('rate-limits after the configured threshold for the same IP', async () => {
    const rateLimitKv = makeFakeKV();
    const r2 = makeFakeR2();
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      RATE_LIMIT_KV: rateLimitKv as never,
    } as Env;

    const results: number[] = [];
    for (let i = 0; i < 6; i++) {
      // Vary the payload slightly so idempotency doesn't short-circuit this test.
      // CDN arrival (request.cf) so the per-IP bucket applies.
      const req = makeCdnRequest(
        { ...VALID_PAYLOAD, description: `intento ${i}` },
        { 'CF-Connecting-IP': '1.2.3.4' }
      );
      const res = await handleReport(req, env);
      results.push(res.status);
    }

    expect(results.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(results[5]).toBe(429);
  });

  it('uses the stricter shared bucket for direct requests with no IP headers (plan 019)', async () => {
    const rateLimitKv = makeFakeKV();
    const r2 = makeFakeR2();
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      RATE_LIMIT_KV: rateLimitKv as never,
    } as Env;

    const results: number[] = [];
    for (let i = 0; i < 3; i++) {
      const res = await handleReport(
        makeRequest({ ...VALID_PAYLOAD, description: `directo ${i}` }),
        env
      );
      results.push(res.status);
    }

    // Unknown bucket allows 2 per window, not the per-IP 5.
    expect(results).toEqual([201, 201, 429]);
    const unknownWrites = rateLimitKv.put.mock.calls.filter(([k]) =>
      String(k).startsWith('ratelimit:unknown:')
    );
    expect(unknownWrites.length).toBeGreaterThan(0);
  });

  it('ignores a spoofed CF-Connecting-IP without CDN metadata — trusted source wins (plan 019)', async () => {
    const rateLimitKv = makeFakeKV();
    const r2 = makeFakeR2();
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      RATE_LIMIT_KV: rateLimitKv as never,
    } as Env;

    const results: number[] = [];
    for (let i = 0; i < 3; i++) {
      // No request.cf: direct path, so the header must not become the key.
      const res = await handleReport(
        makeRequest(
          { ...VALID_PAYLOAD, description: `spoof ${i}` },
          { 'CF-Connecting-IP': '9.9.9.9' }
        ),
        env
      );
      results.push(res.status);
    }

    expect(results).toEqual([201, 201, 429]);
    const keys = rateLimitKv.put.mock.calls.map(([k]) => String(k));
    expect(keys.some((k) => k.startsWith('ratelimit:unknown:'))).toBe(true);
    expect(keys.some((k) => k.includes('9.9.9.9'))).toBe(false);
  });

  it('returns the same report id for an identical retried payload (idempotency)', async () => {
    const rateLimitKv = makeFakeKV();
    const r2 = makeFakeR2();
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: r2 as never,
      RATE_LIMIT_KV: rateLimitKv as never,
    } as Env;

    const first = await handleReport(makeRequest(VALID_PAYLOAD), env);
    const firstJson = (await first.json()) as { id: string };

    const second = await handleReport(makeRequest(VALID_PAYLOAD), env);
    const secondJson = (await second.json()) as { id: string };

    expect(secondJson.id).toBe(firstJson.id);
    // Only one object should actually have been written to R2.
    expect(r2.objects.size).toBe(1);
  });

  it('does not log the reporter email or description', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const r2 = makeFakeR2();
    const env = { ENVIRONMENT: 'test', REPORT_BUCKET: r2 as never } as Env;

    await handleReport(
      makeRequest({
        ...VALID_PAYLOAD,
        reporter_email: 'secreto@example.com',
        description: 'informacion-sensible-del-reporte',
      }),
      env
    );

    const logged = consoleSpy.mock.calls.map((call) => call.join(' ')).join('\n');
    expect(logged).not.toContain('secreto@example.com');
    expect(logged).not.toContain('informacion-sensible-del-reporte');
    consoleSpy.mockRestore();
  });

  describe('request origin and content type (plan 035)', () => {
    it('rejects a POST without Origin in production with 403', async () => {
      const r2 = makeFakeR2();
      const env = { ENVIRONMENT: 'production', REPORT_BUCKET: r2 as never } as Env;

      const res = await handleReport(makeRequest(VALID_PAYLOAD), env);

      expect(res.status).toBe(403);
      expect(r2.put).not.toHaveBeenCalled();
    });

    it('accepts the site origin in production', async () => {
      const r2 = makeFakeR2();
      const env = { ENVIRONMENT: 'production', REPORT_BUCKET: r2 as never } as Env;

      const res = await handleReport(
        makeRequest(VALID_PAYLOAD, { Origin: 'https://noticiencias.com' }),
        env
      );

      expect(res.status).toBe(201);
    });

    it('accepts localhost outside production (wrangler dev)', async () => {
      const env = { ENVIRONMENT: 'preview', REPORT_BUCKET: makeFakeR2() as never } as Env;

      const res = await handleReport(
        makeRequest(VALID_PAYLOAD, { Origin: 'http://localhost:4321' }),
        env
      );

      expect(res.status).toBe(201);
    });

    it('rejects a form-encoded POST with 415 and spends no KV write', async () => {
      const kv = makeFakeKV();
      const env = { ENVIRONMENT: 'test', RATE_LIMIT_KV: kv as never } as Env;

      const res = await handleReport(
        makeRequest('problem_type=content_factual', {
          'Content-Type': 'application/x-www-form-urlencoded',
        }),
        env
      );

      expect(res.status).toBe(415);
      expect(kv.put).not.toHaveBeenCalled();
    });
  });

  it('returns 503 when R2 fails and the email API answers non-2xx', async () => {
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    const env = {
      ENVIRONMENT: 'test',
      REPORT_BUCKET: makeFakeR2(true) as never,
      EMAIL_API_KEY: 'key',
      EMAIL_FROM: 'from@noticiencias.com',
      EMAIL_TO: 'to@noticiencias.com',
    } as Env;
    fetchSpy.mockResolvedValueOnce(new Response('quota exceeded', { status: 429 }));

    try {
      const res = await handleReport(makeRequest(VALID_PAYLOAD), env);

      expect(res.status).toBe(503);
      expect(errorLog).toHaveBeenCalledWith(expect.stringMatching(/phase=r2_store failed/));
      expect(errorLog).toHaveBeenCalledWith(expect.stringMatching(/phase=email_delivery failed/));
    } finally {
      errorLog.mockRestore();
    }
  });

  it('bounds the 422 message for a hostile payload (plan 035)', async () => {
    // Under the 20 KB body cap, but every echoed key/value is far over 64 chars.
    const hostile: Record<string, string> = { problem_type: 'x'.repeat(2_000) };
    for (let i = 0; i < 10; i += 1) hostile[`${'k'.repeat(1_500)}${i}`] = 'v';
    const env = { ENVIRONMENT: 'test', REPORT_BUCKET: makeFakeR2() as never } as Env;

    const res = await handleReport(makeRequest(hostile), env);
    const json = (await res.json()) as { error: string };

    expect(res.status).toBe(422);
    expect(json.error.startsWith('Datos inválidos: ')).toBe(true);
    expect(json.error.split('; ')).toHaveLength(5);
    expect(json.error.length).toBeLessThan(600);
  });
});
