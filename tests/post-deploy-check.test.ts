import { describe, expect, it, vi } from 'vitest';
import {
  parseCurlMetadata,
  readDeletedRouteSmokeChecks,
  probeUrl,
  runPostDeployCheck,
  verifySecurityHeaders,
  verifyRouteHtml,
} from '../scripts/post-deploy-check-lib.js';

const silentLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
};

function securityHeaders(overrides: Record<string, string> = {}) {
  return {
    'content-security-policy':
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.cdn.noticiencias.com; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';",
    'x-frame-options': 'SAMEORIGIN',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
    'permissions-policy':
      'geolocation=(), microphone=(), camera=(), payment=(), accelerometer=(), gyroscope=(), magnetometer=(), usb=()',
    ...overrides,
  };
}

function htmlResponse(html: string, status = 200, headers: Record<string, string> = {}) {
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      ...headers,
    },
  });
}

function jsonResponse(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

function validSearchArtifact(store: Record<string, { title: string; url: string }>) {
  const refs = Object.keys(store);
  return {
    version: 3,
    index: {
      serializationVersion: 2,
      documentCount: refs.length,
      documentIds: Object.fromEntries(refs.map((ref, position) => [String(position), ref])),
      index: [],
    },
    store,
  };
}

function createHomeHtml() {
  return `
    <!doctype html>
    <html>
      <head><title>Noticiencias - Ciencia global, en español.</title></head>
      <body>
        <article><a href="/ciencia/uno/">Uno</a></article>
        <article><a href="/ciencia/dos/">Dos</a></article>
        <article><a href="/ciencia/tres/">Tres</a></article>
      </body>
    </html>
  `;
}

function createArticleHtml({
  heroSrc = '/image.jpg',
  ogImage = 'https://noticiencias.com/image.jpg',
  includeAvifSource = false,
  heroWidth = '1200',
  heroHeight = '630',
}: {
  heroSrc?: string;
  ogImage?: string;
  includeAvifSource?: boolean;
  heroWidth?: string;
  heroHeight?: string;
} = {}) {
  const avifSource = includeAvifSource
    ? '<source type="image/avif" srcset="https://www.cdn.noticiencias.com/posts/example.avif 900w" />'
    : '';

  return `
    <!doctype html>
    <html>
      <head>
        <title>Noticiencias | Articulo</title>
        <meta property="og:image" content="${ogImage}" />
      </head>
      <body>
        <main>
          <article>
            <header>
              <h1>Articulo publicado</h1>
              <picture>
                ${avifSource}
                <img src="${heroSrc}" alt="Articulo" width="${heroWidth}" height="${heroHeight}" />
              </picture>
            </header>
          </article>
        </main>
      </body>
    </html>
  `;
}

function edgeBlockedResponse(status = 403) {
  return htmlResponse('<html><title>Attention Required</title></html>', status, {
    server: 'cloudflare',
    'cf-ray': 'abc123',
    'cf-cache-status': 'DYNAMIC',
  });
}

function curlResult(body: string, status: number, headers: Record<string, string> = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    body,
    headers,
    transport: 'curl' as const,
    url: 'https://noticiencias.com/',
    error: null,
  };
}

function mockFetchSequence(sequence: Array<Response | Error>) {
  return vi.fn(async () => {
    const next = sequence.shift();

    if (!next) {
      throw new Error('Unexpected fetch call');
    }

    if (next instanceof Error) {
      throw next;
    }

    return next;
  });
}

function healthyDeploymentResponses() {
  return [
    htmlResponse(createHomeHtml(), 200, securityHeaders()),
    htmlResponse(
      createArticleHtml({
        heroSrc: '/images/uno.jpg',
        ogImage: 'https://noticiencias.com/images/uno.jpg',
      })
    ),
    new Response('image uno', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
    htmlResponse(
      createArticleHtml({
        heroSrc: '/images/dos.jpg',
        ogImage: 'https://noticiencias.com/images/dos.jpg',
      })
    ),
    new Response('image dos', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
    htmlResponse(
      createArticleHtml({
        heroSrc: '/images/tres.jpg',
        ogImage: 'https://noticiencias.com/images/tres.jpg',
      })
    ),
    new Response('image tres', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
    htmlResponse(`
      <!doctype html>
      <html>
        <head><title>Noticiencias | Buscar</title></head>
        <body>
          <main><h1>Buscador</h1></main>
          <script type="module" src="/_astro/ClientRouter.js"></script>
        </body>
      </html>
    `),
    jsonResponse(validSearchArtifact({ '0': { title: 'Uno', url: '/ciencia/uno/' } })),
    new Response('<rss><channel><title>Noticiencias</title></channel></rss>', {
      status: 200,
      headers: { 'content-type': 'application/xml; charset=utf-8' },
    }),
  ];
}

describe('Post-deploy deploy checker', () => {
  it('accepts the required live security headers on the custom domain', () => {
    expect(() =>
      verifySecurityHeaders(securityHeaders(), { targetUrl: 'https://noticiencias.com/' })
    ).not.toThrow();
  });

  it('rejects missing custom-domain security headers before route checks continue', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, {
        ...securityHeaders({
          'strict-transport-security': 'max-age=0; includeSubDomains; preload',
        }),
        server: 'cloudflare',
      }),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Security header verification failed/);
  });

  it('passes on an immediate healthy deployment', async () => {
    silentLogger.info.mockClear();
    const fetchImpl = mockFetchSequence(healthyDeploymentResponses());

    const result = await runPostDeployCheck('https://noticiencias.com/', {
      deletedRoutes: [],
      mode: 'hybrid',
      fetchImpl,
      retryDelaysMs: [0],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result.success).toBe(true);
    expect(result.warnings).toEqual([]);
    expect(fetchImpl).toHaveBeenCalledTimes(10);
    expect(silentLogger.info.mock.calls.flat().join('\n')).not.toContain('Category Coverage');
  });

  it('retries a transient 503 and succeeds within the retry window', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse('temporary failure', 503),
      htmlResponse(createHomeHtml()),
    ]);

    const result = await probeUrl('https://noticiencias.com/', {
      mode: 'hybrid',
      fetchImpl,
      retryDelaysMs: [0, 1],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result.outcome).toBe('success');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('uses curl fallback to recover from a Cloudflare-style 403', async () => {
    const fetchImpl = mockFetchSequence([edgeBlockedResponse()]);
    const curlRunner = vi.fn(async () =>
      curlResult(createHomeHtml(), 200, { server: 'cloudflare' })
    );

    const result = await probeUrl('https://noticiencias.com/', {
      mode: 'hybrid',
      fetchImpl,
      curlRunner,
      retryDelaysMs: [0],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result.outcome).toBe('success');
    expect(curlRunner).toHaveBeenCalledTimes(1);
  });

  it('warns and passes in hybrid mode when Cloudflare-style 403 persists', async () => {
    const fetchImpl = mockFetchSequence([edgeBlockedResponse(), edgeBlockedResponse()]);
    const curlRunner = vi.fn(async () =>
      curlResult('<html>Attention Required</html>', 403, {
        server: 'cloudflare',
        'cf-ray': 'abc123',
      })
    );

    const result = await runPostDeployCheck('https://noticiencias.com/', {
      deletedRoutes: [],
      mode: 'hybrid',
      fetchImpl,
      curlRunner,
      retryDelaysMs: [0, 1],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result.success).toBe(true);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain('continuing in hybrid mode');
  });

  it('fails in strict-live mode when Cloudflare-style 403 persists', async () => {
    const fetchImpl = mockFetchSequence([edgeBlockedResponse(), edgeBlockedResponse()]);
    const curlRunner = vi.fn(async () =>
      curlResult('<html>Attention Required</html>', 403, {
        server: 'cloudflare',
        'cf-ray': 'abc123',
      })
    );

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        mode: 'strict-live',
        fetchImpl,
        curlRunner,
        retryDelaysMs: [0, 1],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Failed to fetch/);
  });

  it('fails on invalid homepage HTML invariants', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(
        '<html><head><title>Wrong Site</title></head><body><article>One</article></body></html>',
        200,
        securityHeaders()
      ),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Home title missing 'Noticiencias'/);
  });

  it('fails when search.json is invalid', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/uno.jpg',
          ogImage: 'https://noticiencias.com/images/uno.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/dos.jpg',
          ogImage: 'https://noticiencias.com/images/dos.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/tres.jpg',
          ogImage: 'https://noticiencias.com/images/tres.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(`
        <!doctype html>
        <html>
          <head><title>Noticiencias | Buscar</title></head>
          <body>
            <main><h1>Buscador</h1></main>
            <script type="module" src="/_astro/ClientRouter.js"></script>
          </body>
        </html>
      `),
      jsonResponse('not-an-artifact'),
      new Response('<rss><channel><title>Noticiencias</title></channel></rss>', {
        status: 200,
        headers: { 'content-type': 'application/xml; charset=utf-8' },
      }),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Search index is not a valid artifact object/);
  });

  it('fails when search.json is empty', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/uno.jpg',
          ogImage: 'https://noticiencias.com/images/uno.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/dos.jpg',
          ogImage: 'https://noticiencias.com/images/dos.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/tres.jpg',
          ogImage: 'https://noticiencias.com/images/tres.jpg',
        })
      ),
      new Response('ok', { status: 200, headers: { 'content-type': 'image/jpeg' } }),
      htmlResponse(`
        <!doctype html>
        <html>
          <head><title>Noticiencias | Buscar</title></head>
          <body>
            <main><h1>Buscador</h1></main>
            <script type="module" src="/_astro/ClientRouter.js"></script>
          </body>
        </html>
      `),
      jsonResponse(validSearchArtifact({})),
      new Response('<rss><channel><title>Noticiencias</title></channel></rss>', {
        status: 200,
        headers: { 'content-type': 'application/xml; charset=utf-8' },
      }),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Search index is empty/);
  });

  it('parses multiline curl header metadata without crashing', () => {
    const output = [
      '<html>ok</html>',
      '__NOTICIENCIAS_CURL_STATUS__:403',
      '__NOTICIENCIAS_CURL_HEADERS__:{',
      '"server":["cloudflare"],',
      '"cf-ray":["abc123-IAD"]',
      '}',
      '__NOTICIENCIAS_CURL_END__:1',
      '',
    ].join('\n');

    const parsed = parseCurlMetadata(output, {
      statusMarker: '__NOTICIENCIAS_CURL_STATUS__',
      headerMarker: '__NOTICIENCIAS_CURL_HEADERS__',
      endMarker: '__NOTICIENCIAS_CURL_END__',
    });

    expect(parsed.status).toBe(403);
    expect(parsed.body).toContain('<html>ok</html>');
    expect(parsed.headers).toEqual({
      server: ['cloudflare'],
      'cf-ray': ['abc123-IAD'],
    });
  });

  it('fails route verification when Rocket Loader is present', () => {
    expect(() =>
      verifyRouteHtml(`
        <!doctype html>
        <html>
          <head><title>Noticiencias | Buscar</title></head>
          <body>
            <script src="/cdn-cgi/scripts/7d0fa10a/cloudflare-static/rocket-loader.min.js"></script>
          </body>
        </html>
      `)
    ).toThrow(/Rocket Loader/);
  });

  it('fails route verification when Cloudflare rewrites script types', () => {
    const rewrittenType = `${['bc2a4c55', 'f1a56c2e', 'ad7e5e46'].join('')}-module`;

    expect(() =>
      verifyRouteHtml(`
        <!doctype html>
        <html>
          <head><title>Noticiencias | Buscar</title></head>
          <body>
            <script type="${rewrittenType}" src="/_astro/ClientRouter.js"></script>
          </body>
        </html>
      `)
    ).toThrow(/rewritten script types/);
  });

  it('loads deleted route smoke checks from disk', async () => {
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const tmpFile = path.join(
      fs.mkdtempSync(path.join(os.tmpdir(), 'noti-deleted-routes-')),
      'deleted-route-smoke-checks.json'
    );
    fs.writeFileSync(
      tmpFile,
      JSON.stringify(
        {
          routes: [{ path: '/ciencia/eliminado/', reason: 'Deleted article.' }],
        },
        null,
        2
      ),
      'utf8'
    );

    expect(readDeletedRouteSmokeChecks(tmpFile)).toEqual([
      { path: '/ciencia/eliminado/', reason: 'Deleted article.', file_name: '' },
    ]);
  });

  it('fails when a deleted route still returns 200 after deploy', async () => {
    const fetchImpl = mockFetchSequence([
      ...healthyDeploymentResponses(),
      htmlResponse('<html><head><title>Old deleted page</title></head><body>stale</body></html>'),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [{ path: '/ciencia/eliminado/' }],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Deleted route still resolves successfully/);
  });

  it.each([404, 410])(
    'accepts HTTP %s as evidence that a deleted route is unavailable',
    async (status) => {
      const fetchImpl = mockFetchSequence([
        ...healthyDeploymentResponses(),
        new Response('', { status }),
      ]);

      const result = await runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [{ path: '/ciencia/eliminado/' }],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      });

      expect(result).toEqual({ success: true, warnings: [] });
    }
  );

  it.each([401, 403])(
    'does not treat an unrelated HTTP %s as proof of deletion',
    async (status) => {
      const fetchImpl = mockFetchSequence([
        ...healthyDeploymentResponses(),
        new Response('denied', { status }),
      ]);

      await expect(
        runPostDeployCheck('https://noticiencias.com/', {
          deletedRoutes: [{ path: '/ciencia/eliminado/' }],
          mode: 'hybrid',
          fetchImpl,
          retryDelaysMs: [0],
          sleep: async () => {},
          logger: silentLogger,
        })
      ).rejects.toThrow(new RegExp(`Failed to verify deleted route: .*HTTP ${status}`));
    }
  );

  it('retries a transient curl result after an edge block and accepts a later 404', async () => {
    const fetchImpl = mockFetchSequence([
      ...healthyDeploymentResponses(),
      edgeBlockedResponse(),
      new Response('', { status: 404 }),
    ]);
    const curlRunner = vi.fn(async () => curlResult('temporary failure', 503));

    const result = await runPostDeployCheck('https://noticiencias.com/', {
      deletedRoutes: [{ path: '/ciencia/eliminado/' }],
      mode: 'hybrid',
      fetchImpl,
      curlRunner,
      retryDelaysMs: [0, 1],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result).toEqual({ success: true, warnings: [] });
    expect(curlRunner).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledTimes(12);
  });

  it('fails when curl stays transient after edge blocks exhaust deleted-route retries', async () => {
    const fetchImpl = mockFetchSequence([
      ...healthyDeploymentResponses(),
      edgeBlockedResponse(),
      edgeBlockedResponse(),
    ]);
    const curlRunner = vi.fn(async () => curlResult('temporary failure', 503));

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [{ path: '/ciencia/eliminado/' }],
        mode: 'hybrid',
        fetchImpl,
        curlRunner,
        retryDelaysMs: [0, 1],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/Failed to verify deleted route: .*HTTP 503/);
    expect(curlRunner).toHaveBeenCalledTimes(2);
  });

  it('keeps the hybrid warning when fetch and curl remain edge-blocked', async () => {
    const fetchImpl = mockFetchSequence([
      ...healthyDeploymentResponses(),
      edgeBlockedResponse(),
      edgeBlockedResponse(),
    ]);
    const curlRunner = vi.fn(async () =>
      curlResult('<html>Attention Required</html>', 403, { server: 'cloudflare', 'cf-ray': 'abc' })
    );

    const result = await runPostDeployCheck('https://noticiencias.com/', {
      deletedRoutes: [{ path: '/ciencia/eliminado/' }],
      mode: 'hybrid',
      fetchImpl,
      curlRunner,
      retryDelaysMs: [0, 1],
      sleep: async () => {},
      logger: silentLogger,
    });

    expect(result.success).toBe(true);
    expect(result.warnings).toHaveLength(1);
    expect(String(result.warnings[0])).toContain('remained blocked');
  });

  it('fails when an article hero is AVIF-only inside the article page', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(
        createArticleHtml({
          heroSrc: 'https://www.cdn.noticiencias.com/posts/example.avif',
          ogImage: 'https://noticiencias.com/images/uno.jpg',
          includeAvifSource: true,
        })
      ),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/missing a non-AVIF img fallback/);
  });

  it('fails when an article hero probe does not return 2xx', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/uno.jpg',
          ogImage: 'https://noticiencias.com/images/uno.jpg',
        })
      ),
      new Response('broken', { status: 404, headers: { 'content-type': 'text/plain' } }),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(
      /Failed to fetch https:\/\/noticiencias.com\/images\/uno.jpg: fetch HTTP 404/
    );
  });

  it.each([
    {
      description: 'HTML with a 200 response',
      response: () =>
        new Response('<html>not an image</html>', { headers: { 'content-type': 'text/html' } }),
      expected: /non-image Content-Type.*text\/html/,
    },
    {
      description: 'an absent Content-Type',
      response: () => {
        const response = new Response('not an image');
        response.headers.delete('content-type');
        return response;
      },
      expected: /non-image Content-Type.*missing/,
    },
    {
      description: 'an empty image body',
      response: () => new Response('', { headers: { 'content-type': 'image/jpeg' } }),
      expected: /empty body/,
    },
  ])('rejects an article hero response containing $description', async ({ response, expected }) => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(createArticleHtml({ heroSrc: '/images/uno.jpg' })),
      response(),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(expected);
  });

  it('validates the image returned by curl when curl resolves an edge-blocked hero probe', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(createArticleHtml({ heroSrc: '/images/uno.jpg' })),
      edgeBlockedResponse(),
    ]);
    const curlRunner = vi.fn(async () =>
      curlResult('<html>not an image</html>', 200, { 'content-type': 'text/html' })
    );

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        curlRunner,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/non-image Content-Type.*text\/html/);
    expect(curlRunner).toHaveBeenCalledTimes(1);
  });

  it('fails when article og:image falls back to the default placeholder', async () => {
    const fetchImpl = mockFetchSequence([
      htmlResponse(createHomeHtml(), 200, securityHeaders()),
      htmlResponse(
        createArticleHtml({
          heroSrc: '/images/uno.jpg',
          ogImage: 'https://noticiencias.com/images/default.png',
        })
      ),
    ]);

    await expect(
      runPostDeployCheck('https://noticiencias.com/', {
        deletedRoutes: [],
        mode: 'hybrid',
        fetchImpl,
        retryDelaysMs: [0],
        sleep: async () => {},
        logger: silentLogger,
      })
    ).rejects.toThrow(/og:image points at the default placeholder/);
  });
});
