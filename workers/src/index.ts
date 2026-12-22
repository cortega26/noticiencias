/**
 * noticiencias-api — Cloudflare Worker
 *
 * Handles interactive endpoints under /api/*:
 *   POST /api/report  — form submission from reportar-problema page
 *   GET  /api/search  — edge full-text search over prebuilt /search.json
 *   GET  /api/health  — health check
 *
 * Handles agent & API discovery endpoints at the edge:
 *   POST      /mcp                                            — Read-only Streamable HTTP MCP
 *   GET       /mcp/server-card                                — SEP-2127 MCP Server Card
 *   GET/QUERY /.well-known/search                             — Search for Agents (Markdown)
 *   GET       /.well-known/api-catalog                        — RFC 9727 API Catalog
 *   GET       /openapi.json                                   — OpenAPI 3.1 spec
 *   GET       /.well-known/ai-catalog.json                    — ARD 1.0 capability manifest
 *   GET       /.well-known/agent-skills/index.json            — Agent Skills Discovery v0.2.0
 *   GET       /.well-known/agent-skills/noticiencias-research/SKILL.md
 *
 * Every /api/* handler runs inside a try/catch (plan 035): an unexpected
 * error answers 500 JSON with CORS, so the form can show a real message
 * instead of an opaque network error. A known route called with another
 * method answers 405 with `Allow`.
 *
 * Also performs Accept-based Markdown negotiation for `/` (serving `/llms.txt`
 * with Search-for-Agents YAML frontmatter) and eligible article pages (serving
 * `/llm-md/<same path>.md`, see docs/adr/0008-markdown-for-agents.md), plus
 * RFC 8288 `Link` discovery headers on `/`. Every other request passes straight
 * through to GitHub Pages, unchanged.
 */

import {
  HOMEPAGE_LINK_ENTRIES,
  HOMEPAGE_MARKDOWN_FRONTMATTER,
  handleAgentDiscovery,
} from './handlers/agentDiscovery';
import { handleMcp } from './handlers/mcp';
import { handleReport } from './handlers/report';
import { handleAgentSearch, handleSearch } from './handlers/search';
import { handleHealth } from './handlers/status';
import { prefersMarkdown } from './utils/accept';

/**
 * Adds `Accept` to a response's Vary header without destroying whatever
 * the origin already sent — GitHub Pages/Fastly sends `Vary:
 * Accept-Encoding` on every response (confirmed live), and a bare
 * `headers.set('Vary', 'Accept')` would silently discard that.
 */
function addVaryAccept(headers: Headers): void {
  const existing = headers.get('Vary');
  if (!existing) {
    headers.set('Vary', 'Accept');
    return;
  }
  const values = existing.split(',').map((v) => v.trim());
  if (!values.some((v) => v.toLowerCase() === 'accept')) {
    headers.set('Vary', `${existing}, Accept`);
  }
}

function isRssFeedPath(pathname: string): boolean {
  return (
    pathname === '/rss.xml' || (pathname.startsWith('/temas/') && pathname.endsWith('/rss.xml'))
  );
}

function addHomepageLinkHeaders(headers: Headers): void {
  headers.append('Link', HOMEPAGE_LINK_ENTRIES.join(', '));
}

function prependTextPrefix(
  prefix: string,
  body: ReadableStream<Uint8Array> | null
): ReadableStream<Uint8Array> {
  const prefixBytes = new TextEncoder().encode(prefix);
  if (!body) {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(prefixBytes);
        controller.close();
      },
    });
  }

  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let prefixSent = false;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (!prefixSent) {
        prefixSent = true;
        controller.enqueue(prefixBytes);
        return;
      }
      if (!reader) {
        reader = body.getReader();
      }
      const { done, value } = await reader.read();
      if (done) {
        reader.releaseLock();
        reader = null;
        controller.close();
        return;
      }
      controller.enqueue(value);
    },
    async cancel(reason) {
      if (reader) {
        await reader.cancel(reason);
        reader.releaseLock();
        reader = null;
      } else {
        await body.cancel(reason);
      }
    },
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (pathname.startsWith('/api/')) {
      return routeApi(request, env, pathname, method);
    }

    if (pathname === '/mcp') {
      return handleMcp(request);
    }

    if (pathname === '/.well-known/search') {
      return handleAgentSearch(request);
    }

    const discoveryResponse = await handleAgentDiscovery(pathname, method);
    if (discoveryResponse) {
      return discoveryResponse;
    }

    // Recursion guard: the artifact namespace and llms.txt are never negotiated.
    if (pathname.startsWith('/llm-md/') || pathname === '/llms.txt') {
      return fetch(request);
    }

    const isHomepage = pathname === '/';

    // Supplementary platform-level net for a genuinely uncaught exception
    // below; the explicit try/catch is the primary defense (see ADR).
    ctx.passThroughOnException();
    try {
      if (method === 'GET' && prefersMarkdown(request.headers.get('Accept'))) {
        // Canonical article URLs carry a trailing slash (site.trailingSlash
        // is enabled), but the generated artifact path never does — strip
        // it before appending .md, or every real request would miss.
        const trimmedPath = pathname.replace(/\/+$/, '');
        const markdownUrl = isHomepage
          ? new URL('/llms.txt', url)
          : new URL(`/llm-md${trimmedPath}.md`, url);
        const markdownResponse = await fetch(markdownUrl);
        if (markdownResponse.ok) {
          const responseBody = isHomepage
            ? prependTextPrefix(HOMEPAGE_MARKDOWN_FRONTMATTER, markdownResponse.body)
            : markdownResponse.body;
          const response = new Response(responseBody, markdownResponse);
          if (isHomepage) {
            // Length and ETag from origin no longer match once frontmatter is prepended.
            response.headers.delete('Content-Length');
            response.headers.delete('ETag');
            addHomepageLinkHeaders(response.headers);
          }
          response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
          addVaryAccept(response.headers);
          return response;
        }
        // No artifact for this path (non-article page, v1 post, or not
        // built) — fall through to the ordinary HTML passthrough below.
      }
    } catch {
      // Explicit application-level fail-open — never surface an error to
      // the client; serve the normal HTML response instead.
    }

    const originResponse = await fetch(request);

    // RSS XML feeds cannot carry HTML `<meta name="robots">` tags; emitting
    // `X-Robots-Tag: noindex, nofollow` at the edge keeps `/rss.xml` and
    // `/temas/*/rss.xml` out of Google Search Console's "Crawled - currently
    // not indexed" bucket without blocking RSS readers.
    if (isRssFeedPath(pathname)) {
      const rssResponse = new Response(originResponse.body, originResponse);
      rssResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return rssResponse;
    }

    // RFC 9110 §12.5.5: only the HTML representation actually varies by
    // Accept (it has a Markdown counterpart); non-HTML assets (images,
    // CSS, JS, RSS, sitemap, JSON, ...) never do, so leave them untouched
    // — no reason to touch their headers, including the origin's own
    // `Vary: Accept-Encoding`.
    if (!(originResponse.headers.get('Content-Type') ?? '').includes('text/html')) {
      return originResponse;
    }

    const response = new Response(originResponse.body, originResponse);
    addVaryAccept(response.headers);
    if (isHomepage) {
      addHomepageLinkHeaders(response.headers);
    }
    // Plan 019: enforceable framing control at the edge. <meta> CSP cannot
    // carry frame-ancestors (ignored by browsers) and X-Frame-Options via
    // meta is unsupported; public/_headers is not applied on Pages. The
    // Worker passthrough is the enforcement point for HTML responses.
    // Meta tag in CommonMeta.astro stays as fallback; non-HTML assets are
    // returned untouched above.
    response.headers.set('X-Frame-Options', 'SAMEORIGIN');
    return response;
  },
};

// ---------------------------------------------------------------------------
// /api/* routing
// ---------------------------------------------------------------------------

type ApiHandler = (request: Request, env: Env) => Promise<Response>;

const API_ROUTES: Record<string, Partial<Record<string, ApiHandler>>> = {
  '/api/report': { POST: handleReport },
  '/api/search': { GET: (request) => handleSearch(request) },
  '/api/health': { GET: (_request, env) => handleHealth(env) },
};

async function routeApi(
  request: Request,
  env: Env,
  pathname: string,
  method: string
): Promise<Response> {
  // CORS preflight for /api/* routes
  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  const route = API_ROUTES[pathname];
  if (!route) {
    // Unknown /api/* path — keep the 404 contract rather than falling
    // through to the origin passthrough.
    return new Response('Not Found', { status: 404 });
  }

  const handler = route[method];
  if (!handler) {
    const response = errorResponse('Método no permitido', 405);
    response.headers.set('Allow', [...Object.keys(route), 'OPTIONS'].join(', '));
    return response;
  }

  try {
    return await handler(request, env);
  } catch (error) {
    console.error(`[api] unhandled error path=${pathname}`, error);
    return errorResponse('Error interno del servidor. Intente nuevamente más tarde.', 500);
  }
}

// ---------------------------------------------------------------------------
// Environment bindings
// ---------------------------------------------------------------------------

export interface Env {
  ENVIRONMENT: string;
  // R2 bucket for storing form submissions (optional)
  REPORT_BUCKET?: R2Bucket;
  // KV namespace for report-endpoint rate limiting + idempotency (optional)
  RATE_LIMIT_KV?: KVNamespace;
  // Email service API key (optional — SendGrid, Mailgun, etc.)
  EMAIL_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_TO?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': 'https://noticiencias.com',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(),
    },
  });
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}
