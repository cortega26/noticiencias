import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import worker, { type Env as WorkerEnv } from '../src';
import {
  normalizeText,
  resetSearchCacheForTests,
  tokenizeQuery,
  type SearchArtifactPayload,
} from '../src/handlers/search';

const testEnv = env as unknown as WorkerEnv;
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

const FIXTURE_ARTIFACT: SearchArtifactPayload = {
  version: 3,
  index: {
    documentCount: 3,
    documentIds: { '0': '0', '1': '1', '2': '2' },
    fieldIds: { title: 0, description: 1, content: 2, tags: 3 },
    index: [
      ['corales', { '0': { '0': 1 }, '2': { '0': 3 } }],
      ['galapagos', { '0': { '0': 1 }, '3': { '0': 1 } }],
      ['clima', { '1': { '0': 1 }, '3': { '0': 1, '2': 1 } }],
      ['vacuna', { '0': { '1': 1 }, '2': { '1': 2 } }],
      ['dengue', { '0': { '1': 1 }, '3': { '1': 1 } }],
      ['tropicos', { '0': { '2': 1 }, '2': { '2': 2 } }],
      ['carbono', { '1': { '2': 1 }, '2': { '2': 4 } }],
    ],
  },
  store: {
    '0': {
      title: 'Los corales de Galápagos ocultan un secreto de El Niño',
      url: '/ciencia/corales-galapagos/',
      description: 'Registro climático en esqueletos de coral.',
      tags: ['galápagos', 'clima'],
      date: '2026-08-27',
      series: 'clima-y-energia',
    },
    '1': {
      title: 'Una molécula para frenar el dengue',
      url: '/salud/molecula-dengue/',
      description: 'Resultados preclínicos contra la proteína NS5.',
      tags: 'dengue, salud',
      date: '2026-11-16',
    },
    '2': {
      title: 'Los trópicos expulsaron carbono récord',
      url: '/ciencia/tropicos-carbono/',
      description: 'El CO2 subió al doble de velocidad en 2023.',
      tags: ['clima', 'carbono'],
      date: '2026-12-09',
      series: 'clima-y-energia',
    },
  },
};

async function fetchThrough(path: string, method = 'GET'): Promise<Response> {
  const ctx = createExecutionContext();
  const req = new IncomingRequest(`https://noticiencias.com${path}`, { method });
  const response = await worker.fetch(req, testEnv, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe('GET /api/search handler', () => {
  beforeEach(() => {
    resetSearchCacheForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes Spanish diacritics and subscripts and filters stop words while keeping negation', () => {
    expect(normalizeText('Galápagos y CO₂')).toBe('galapagos y co2');
    expect(tokenizeQuery('Los corales de Galápagos no mueren')).toEqual([
      'corales',
      'galapagos',
      'no',
      'mueren',
    ]);
  });

  it('validates missing, oversized, and out-of-range query parameters', async () => {
    expect((await fetchThrough('/api/search')).status).toBe(400);
    expect((await fetchThrough('/api/search?q=   ')).status).toBe(400);
    expect((await fetchThrough(`/api/search?q=${'a'.repeat(201)}`)).status).toBe(400);
    expect((await fetchThrough('/api/search?q=corales&limit=0')).status).toBe(400);
    expect((await fetchThrough('/api/search?q=corales&limit=51')).status).toBe(400);
    expect((await fetchThrough('/api/search?q=corales&limit=abc')).status).toBe(400);
    expect((await fetchThrough('/api/search?q=corales&offset=-1')).status).toBe(400);
    expect((await fetchThrough('/api/search?q=corales', 'POST')).status).toBe(405);
  });

  it('returns ranked hits with diacritic-insensitive exact and prefix matching', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ETag: '"v3-abc"' },
      })
    );

    const res = await fetchThrough('/api/search?q=Gal%C3%A1pagos');
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://noticiencias.com');

    const body = (await res.json()) as {
      query: string;
      total: number;
      results: Array<{ url: string; score: number }>;
    };
    expect(body.query).toBe('Galápagos');
    expect(body.total).toBe(1);
    expect(body.results[0].url).toBe('/ciencia/corales-galapagos/');
    expect(body.results[0].score).toBeGreaterThan(0);

    // Second request uses isolate cache without hitting origin again; tests prefix matching.
    const prefixRes = await fetchThrough('/api/search?q=deng');
    expect(prefixRes.status).toBe(200);
    const prefixBody = (await prefixRes.json()) as {
      total: number;
      results: Array<{ url: string }>;
    };
    expect(prefixBody.total).toBe(1);
    expect(prefixBody.results[0].url).toBe('/salud/molecula-dengue/');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('supports tag, series, limit, and offset filters', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), { status: 200 })
    );

    const bySeries = await fetchThrough(
      '/api/search?q=clima&series=clima-y-energia&limit=1&offset=1'
    );
    expect(bySeries.status).toBe(200);
    const body = (await bySeries.json()) as {
      total: number;
      limit: number;
      offset: number;
      results: Array<{ url: string }>;
    };
    expect(body.total).toBe(2);
    expect(body.limit).toBe(1);
    expect(body.offset).toBe(1);
    expect(body.results).toHaveLength(1);

    const byTag = await fetchThrough('/api/search?q=dengue&tag=salud');
    expect(byTag.status).toBe(200);
    const tagBody = (await byTag.json()) as { total: number; results: Array<{ url: string }> };
    expect(tagBody.total).toBe(1);
    expect(tagBody.results[0].url).toBe('/salud/molecula-dengue/');
  });

  it('revalidates via ETag (304) after TTL and returns 503 when origin fails cold', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('oops', { status: 500 }));
    const coldFail = await fetchThrough('/api/search?q=corales');
    expect(coldFail.status).toBe(503);

    vi.restoreAllMocks();
    const nowSpy = vi.spyOn(Date, 'now');
    nowSpy.mockReturnValue(1_000);
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify(FIXTURE_ARTIFACT), {
          status: 200,
          headers: { ETag: '"etag-1"' },
        })
      )
      .mockResolvedValueOnce(new Response(null, { status: 304 }));

    expect((await fetchThrough('/api/search?q=corales')).status).toBe(200);

    // Advance past 5-minute TTL -> triggers If-None-Match conditional request.
    nowSpy.mockReturnValue(1_000 + 6 * 60 * 1000);
    expect((await fetchThrough('/api/search?q=corales')).status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const secondCallInit = fetchSpy.mock.calls[1][1] as RequestInit;
    expect((secondCallInit.headers as Record<string, string>)['If-None-Match']).toBe('"etag-1"');
  });

  it('returns empty results cleanly when query contains only stop words', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), { status: 200 })
    );

    const res = await fetchThrough('/api/search?q=de+la+y+el');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { total: number; results: unknown[] };
    expect(body.total).toBe(0);
    expect(body.results).toEqual([]);
  });
});
