import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import worker, { type Env as WorkerEnv } from '../src';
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

async function fetchThrough(
  path: string,
  init: RequestInit<IncomingRequestCfProperties> = {}
): Promise<Response> {
  const ctx = createExecutionContext();
  const request = new IncomingRequest(`https://noticiencias.com${path}`, init);
  const response = await worker.fetch(request, testEnv, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe('agent & API discovery endpoints', () => {
  it('serves RFC 9727 API Catalog at /.well-known/api-catalog', async () => {
    const res = await fetchThrough('/.well-known/api-catalog');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/linkset+json');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const body = (await res.json()) as {
      linkset: Array<{
        anchor: string;
        'service-desc': Array<{ href: string; type: string }>;
        'service-doc': Array<{ href: string; type: string }>;
        status: Array<{ href: string; type: string }>;
      }>;
    };
    expect(body.linkset).toHaveLength(1);
    expect(body.linkset[0].anchor).toBe('https://noticiencias.com/api');
    expect(body.linkset[0]['service-desc'][0].href).toBe('https://noticiencias.com/openapi.json');
    expect(body.linkset[0]['service-doc'][0].href).toBe('https://noticiencias.com/llms.txt');
    expect(body.linkset[0].status[0].href).toBe('https://noticiencias.com/api/health');
  });

  it('serves OpenAPI 3.1 schema at /openapi.json covering live edge endpoints', async () => {
    const res = await fetchThrough('/openapi.json');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/openapi+json');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const body = (await res.json()) as {
      openapi: string;
      paths: Record<string, unknown>;
    };
    expect(body.openapi).toBe('3.1.0');
    expect(Object.keys(body.paths)).toEqual(
      expect.arrayContaining([
        '/api/search',
        '/.well-known/search',
        '/api/health',
        '/api/report',
        '/mcp',
        '/mcp/server-card',
      ])
    );
  });

  it('serves ARD 1.0 manifest at /.well-known/ai-catalog.json', async () => {
    const res = await fetchThrough('/.well-known/ai-catalog.json');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/ai-catalog+json');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const body = (await res.json()) as {
      specVersion: string;
      host: { displayName: string; url: string };
      entries: Array<{
        identifier: string;
        displayName: string;
        type: string;
        url?: string;
        data?: unknown;
        representativeQueries: string[];
      }>;
    };

    expect(body.specVersion).toBe('1.0');
    expect(body.host.displayName).toBe('Noticiencias');
    expect(body.entries.length).toBeGreaterThanOrEqual(3);
    expect(body.entries.some((e) => e.type === 'application/mcp-server-card+json')).toBe(true);
    for (const entry of body.entries) {
      expect(entry.identifier).toMatch(/^urn:air:noticiencias\.com:[a-z0-9-]+(?::[a-z0-9-]+)?$/);
      expect(entry.displayName.length).toBeGreaterThan(0);
      expect(entry.type).toMatch(/^[a-z]+\/[a-z0-9.+-]+$/);
      expect(entry.url).toMatch(/^https:\/\/noticiencias\.com\//);
      expect(entry.data).toBeUndefined();
      expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(entry.representativeQueries.length).toBeLessThanOrEqual(5);
    }
  });

  it('serves Agent Skills v0.2.0 index with a verified SHA-256 digest matching SKILL.md bytes', async () => {
    const indexRes = await fetchThrough('/.well-known/agent-skills/index.json');
    expect(indexRes.status).toBe(200);
    expect(indexRes.headers.get('Content-Type')).toContain('application/json');
    expect(indexRes.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const index = (await indexRes.json()) as {
      $schema: string;
      skills: Array<{
        name: string;
        type: string;
        description: string;
        url: string;
        digest: string;
      }>;
    };

    expect(index.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json');
    expect(index.skills).toHaveLength(1);
    const [skill] = index.skills;
    expect(skill.name).toBe('noticiencias-research');
    expect(skill.type).toBe('skill-md');
    expect(skill.digest).toMatch(/^sha256:[0-9a-f]{64}$/);

    const skillPath = new URL(skill.url).pathname;
    const skillRes = await fetchThrough(skillPath);
    expect(skillRes.status).toBe(200);
    expect(skillRes.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');

    const skillBytes = new Uint8Array(await skillRes.arrayBuffer());
    const hashBuffer = await crypto.subtle.digest('SHA-256', skillBytes);
    const expectedDigest =
      'sha256:' +
      Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    expect(skill.digest).toBe(expectedDigest);

    const skillText = new TextDecoder().decode(skillBytes);
    expect(skillText).toContain('name: noticiencias-research');
    expect(skillText).toContain('Accept: text/markdown');
  });

  it('serves a SEP-2127 MCP Server Card at /mcp/server-card referenced by ai-catalog.json', async () => {
    const res = await fetchThrough('/mcp/server-card');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/mcp-server-card+json');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=3600');

    const card = (await res.json()) as {
      $schema: string;
      name: string;
      version: string;
      description: string;
      remotes: Array<{ type: string; url: string; supportedProtocolVersions: string[] }>;
    };
    expect(card.$schema).toBe(
      'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json'
    );
    expect(card.name).toBe('com.noticiencias/mcp');
    expect(card.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(card.description.length).toBeGreaterThan(0);
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes[0].type).toBe('streamable-http');
    expect(card.remotes[0].url).toBe('https://noticiencias.com/mcp');
  });

  it('handles HEAD, OPTIONS, and 405 on static discovery routes', async () => {
    const head = await fetchThrough('/.well-known/api-catalog', { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');

    const options = await fetchThrough('/.well-known/ai-catalog.json', { method: 'OPTIONS' });
    expect(options.status).toBe(204);
    expect(options.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const post = await fetchThrough('/.well-known/api-catalog', { method: 'POST' });
    expect(post.status).toBe(405);
    expect(post.headers.get('Allow')).toBe('GET, HEAD, OPTIONS');
  });
});

describe('Search for Agents (/.well-known/search)', () => {
  beforeEach(() => {
    resetSearchCacheForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns Markdown usage guide with Accept-Query when GET has no q parameter', async () => {
    const res = await fetchThrough('/.well-known/search');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(res.headers.get('Accept-Query')).toBe('text/plain, application/json');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const text = await res.text();
    expect(text.startsWith('# Search results')).toBe(true);
    expect(text).toContain('/.well-known/search?q=');
  });

  it('returns ranked Markdown search results for GET /.well-known/search?q=...', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), { status: 200 })
    );

    const res = await fetchThrough('/.well-known/search?q=Gal%C3%A1pagos');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(res.headers.get('Accept-Query')).toBe('text/plain, application/json');

    const body = await res.text();
    expect(body).toContain('# Search results for: "Galápagos"');
    expect(body).toContain('https://noticiencias.com/ciencia/corales-galapagos/');
    expect(body).toContain('Registro climático en esqueletos de coral.');
  });

  it('supports RFC 10008 QUERY method with text/plain and application/json bodies', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(FIXTURE_ARTIFACT), { status: 200 })
    );

    const plainRes = await fetchThrough('/.well-known/search', {
      method: 'QUERY',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'corales',
    });
    expect(plainRes.status).toBe(200);
    expect(await plainRes.text()).toContain('https://noticiencias.com/ciencia/corales-galapagos/');

    const jsonRes = await fetchThrough('/.well-known/search', {
      method: 'QUERY',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: 'dengue', tag: 'salud', limit: 5 }),
    });
    expect(jsonRes.status).toBe(200);
    expect(await jsonRes.text()).toContain('https://noticiencias.com/salud/molecula-dengue/');
  });

  it('rejects malformed or oversized QUERY payloads and unsupported methods cleanly', async () => {
    const badJson = await fetchThrough('/.well-known/search', {
      method: 'QUERY',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid',
    });
    expect(badJson.status).toBe(400);

    const tooLarge = await fetchThrough('/.well-known/search', {
      method: 'QUERY',
      headers: { 'Content-Type': 'text/plain' },
      body: 'x'.repeat(5000),
    });
    expect(tooLarge.status).toBe(413);

    const options = await fetchThrough('/.well-known/search', { method: 'OPTIONS' });
    expect(options.status).toBe(204);
    expect(options.headers.get('Accept-Query')).toBe('text/plain, application/json');

    const head = await fetchThrough('/.well-known/search', { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');

    const post = await fetchThrough('/.well-known/search', { method: 'POST' });
    expect(post.status).toBe(405);
    expect(post.headers.get('Allow')).toBe('GET, HEAD, QUERY, OPTIONS');
  });
});
