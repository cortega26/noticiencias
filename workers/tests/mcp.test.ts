import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import worker, { type Env as WorkerEnv } from '../src';
import { normalizeNoticienciasPath } from '../src/handlers/mcp';
import { resetSearchCacheForTests, type SearchArtifactPayload } from '../src/handlers/search';

const testEnv = env as unknown as WorkerEnv;
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

const FIXTURE_ARTIFACT: SearchArtifactPayload = {
  version: 3,
  index: {
    documentCount: 2,
    documentIds: { '0': '0', '1': '1' },
    fieldIds: { title: 0, description: 1, content: 2, tags: 3 },
    index: [
      ['corales', { '0': { '0': 1 }, '2': { '0': 3 } }],
      ['galapagos', { '0': { '0': 1 }, '3': { '0': 1 } }],
      ['dengue', { '0': { '1': 1 }, '3': { '1': 1 } }],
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
  },
};

async function postMcp(body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  const ctx = createExecutionContext();
  const request = new IncomingRequest('https://noticiencias.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const response = await worker.fetch(request, testEnv, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe('normalizeNoticienciasPath (SSRF & traversal guard)', () => {
  it('accepts canonical noticiencias.com URLs and safe relative paths', () => {
    expect(normalizeNoticienciasPath('https://noticiencias.com/ciencia/corales-galapagos/')).toBe(
      'ciencia/corales-galapagos'
    );
    expect(normalizeNoticienciasPath('/metodologia/')).toBe('metodologia');
    expect(normalizeNoticienciasPath('recursos/detector-de-hype')).toBe(
      'recursos/detector-de-hype'
    );
  });

  it('rejects external hosts, path traversal, protocol-relative URLs, and internal namespaces', () => {
    expect(normalizeNoticienciasPath('https://evil.example/ciencia/foo')).toBeNull();
    expect(normalizeNoticienciasPath('https://user:pass@noticiencias.com/ciencia/foo')).toBeNull();
    expect(normalizeNoticienciasPath('//evil.example/foo')).toBeNull();
    expect(normalizeNoticienciasPath('/ciencia/../../etc/passwd')).toBeNull();
    expect(normalizeNoticienciasPath('/ciencia/%2e%2e/secret')).toBeNull();
    expect(normalizeNoticienciasPath('/llm-md/ciencia/foo.md')).toBeNull();
    expect(normalizeNoticienciasPath('/api/health')).toBeNull();
    expect(normalizeNoticienciasPath('/.well-known/api-catalog')).toBeNull();
    expect(normalizeNoticienciasPath('')).toBeNull();
  });
});

describe('POST /mcp Streamable HTTP MCP server', () => {
  beforeEach(() => {
    resetSearchCacheForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('handles initialize, notifications/initialized, ping, and tools/list', async () => {
    const initRes = await postMcp({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-11-25' },
    });
    expect(initRes.status).toBe(200);
    expect(initRes.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const initJson = (await initRes.json()) as {
      result: { protocolVersion: string; serverInfo: { name: string; version: string } };
    };
    expect(initJson.result.protocolVersion).toBe('2025-11-25');
    expect(initJson.result.serverInfo.name).toBe('com.noticiencias/mcp');

    const notifRes = await postMcp({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });
    expect(notifRes.status).toBe(202);

    const pingRes = await postMcp({ jsonrpc: '2.0', id: 2, method: 'ping' });
    expect(pingRes.status).toBe(200);
    expect((await pingRes.json()) as { result: Record<string, never> }).toEqual({
      jsonrpc: '2.0',
      id: 2,
      result: {},
    });

    const listRes = await postMcp({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      result: { tools: Array<{ name: string; annotations: { readOnlyHint: boolean } }> };
    };
    expect(listJson.result.tools.map((t) => t.name)).toEqual([
      'search_articles',
      'get_article',
      'list_recent_articles',
    ]);
    for (const tool of listJson.result.tools) {
      expect(tool.annotations.readOnlyHint).toBe(true);
    }
  });

  it('executes search_articles via the edge MiniSearch index', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), { status: 200 })
    );

    const res = await postMcp({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: {
        name: 'search_articles',
        arguments: { query: 'Galápagos', limit: 5 },
      },
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      result: { content: Array<{ type: string; text: string }>; isError?: boolean };
    };
    expect(json.result.isError).toBeUndefined();
    expect(json.result.content[0].text).toContain(
      'https://noticiencias.com/ciencia/corales-galapagos/'
    );
  });

  it('executes get_article for articles and institutional pages and blocks external URLs', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://noticiencias.com/llm-md/ciencia/corales-galapagos.md') {
        return new Response('# Los corales de Galápagos\n\nFact check: verificado.', {
          status: 200,
        });
      }
      if (url === 'https://noticiencias.com/llm-md/metodologia.md') {
        return new Response('# Metodología Editorial\n\nCómo elegimos fuentes.', { status: 200 });
      }
      return new Response('Not Found', { status: 404 });
    });

    const articleRes = await postMcp({
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: {
        name: 'get_article',
        arguments: { path: 'https://noticiencias.com/ciencia/corales-galapagos/' },
      },
    });
    const articleJson = (await articleRes.json()) as {
      result: { content: Array<{ text: string }>; isError?: boolean };
    };
    expect(articleJson.result.isError).toBeUndefined();
    expect(articleJson.result.content[0].text).toContain('Fact check: verificado.');

    const trustRes = await postMcp({
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'get_article', arguments: { path: '/metodologia/' } },
    });
    const trustJson = (await trustRes.json()) as { result: { content: Array<{ text: string }> } };
    expect(trustJson.result.content[0].text).toContain('Metodología Editorial');

    const ssrfRes = await postMcp({
      jsonrpc: '2.0',
      id: 13,
      method: 'tools/call',
      params: { name: 'get_article', arguments: { path: 'https://evil.example/secret' } },
    });
    const ssrfJson = (await ssrfRes.json()) as {
      result: { content: Array<{ text: string }>; isError?: boolean };
    };
    expect(ssrfJson.result.isError).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('executes list_recent_articles from /llms.txt', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('# Noticiencias\n## Artículos Recientes\n- Artículo 1\n', { status: 200 })
    );

    const res = await postMcp({
      jsonrpc: '2.0',
      id: 14,
      method: 'tools/call',
      params: { name: 'list_recent_articles', arguments: {} },
    });
    const json = (await res.json()) as { result: { content: Array<{ text: string }> } };
    expect(json.result.content[0].text).toContain('# Noticiencias');
  });

  it('enforces HTTP methods, Content-Type, body size, and JSON-RPC error codes', async () => {
    const ctx = createExecutionContext();
    const getRes = await worker.fetch(
      new IncomingRequest('https://noticiencias.com/mcp', { method: 'GET' }),
      testEnv,
      ctx
    );
    await waitOnExecutionContext(ctx);
    expect(getRes.status).toBe(405);
    expect(getRes.headers.get('Allow')).toBe('POST, OPTIONS');

    const optCtx = createExecutionContext();
    const optRes = await worker.fetch(
      new IncomingRequest('https://noticiencias.com/mcp', { method: 'OPTIONS' }),
      testEnv,
      optCtx
    );
    await waitOnExecutionContext(optCtx);
    expect(optRes.status).toBe(204);

    const wrongType = await postMcp('{}', { 'Content-Type': 'text/plain' });
    expect(wrongType.status).toBe(415);

    const tooBig = await postMcp('x'.repeat(40_000));
    expect(tooBig.status).toBe(413);

    const badJson = await postMcp('{broken');
    expect(badJson.status).toBe(400);

    const unknownMethod = await postMcp({ jsonrpc: '2.0', id: 20, method: 'unknown/method' });
    const unknownMethodJson = (await unknownMethod.json()) as { error: { code: number } };
    expect(unknownMethodJson.error.code).toBe(-32601);

    const unknownTool = await postMcp({
      jsonrpc: '2.0',
      id: 21,
      method: 'tools/call',
      params: { name: 'does_not_exist', arguments: {} },
    });
    const unknownToolJson = (await unknownTool.json()) as { error: { code: number } };
    expect(unknownToolJson.error.code).toBe(-32602);
  });
});
