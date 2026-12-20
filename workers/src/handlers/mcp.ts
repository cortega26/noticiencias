/**
 * Read-only Stateless Streamable HTTP MCP Server (`POST /mcp`).
 *
 * Exposes Noticiencias' Spanish science journalism corpus directly to MCP
 * clients (Claude, Cursor, VS Code, ChatGPT, etc.) without authentication or
 * external dependencies, backed by the existing edge MiniSearch index and
 * prebuilt `/llm-md/*.md` + `/llms.txt` artifacts.
 */

import { executeSearchQuery, formatAgentSearchMarkdown, readBoundedText } from './search';

export const MCP_SERVER_NAME = 'com.noticiencias/mcp';
export const MCP_SERVER_VERSION = '1.0.0';
export const MCP_SERVER_TITLE = 'Noticiencias Science Journalism MCP';
export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-03-26', '2025-06-18', '2025-11-25'] as const;

const DEFAULT_PROTOCOL_VERSION = '2025-06-18';
const MAX_MCP_BODY_BYTES = 32 * 1024;
const SITE_ORIGIN = 'https://noticiencias.com';
const ALLOWED_ARTICLE_HOSTS = new Set(['noticiencias.com', 'www.noticiencias.com']);

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface McpToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: {
    readOnlyHint: true;
    destructiveHint: false;
    idempotentHint: true;
    openWorldHint: false;
  };
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true as const,
  destructiveHint: false as const,
  idempotentHint: true as const,
  openWorldHint: false as const,
};

export const MCP_TOOLS: readonly McpToolDefinition[] = [
  {
    name: 'search_articles',
    title: 'Search Noticiencias articles',
    description:
      'Search Spanish-language science journalism on Noticiencias by keywords, optional tag, or editorial series. Returns ranked results with canonical URLs.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      additionalProperties: false,
      properties: {
        query: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
          description: 'Keywords or natural-language query in Spanish.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          default: 10,
          description: 'Maximum results to return (1-25, default 10).',
        },
        offset: {
          type: 'integer',
          minimum: 0,
          maximum: 10000,
          default: 0,
          description: 'Zero-based pagination offset.',
        },
        tag: {
          type: 'string',
          description: 'Optional tag filter (diacritic-insensitive).',
        },
        series: {
          type: 'string',
          description: 'Optional editorial series slug filter.',
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_article',
    title: 'Get structured Markdown article or trust page',
    description:
      'Fetch the structured Markdown representation of a Noticiencias article (with summary_points, why_it_matters, fact_check, confidence, uncertainty_note, glossary, and primary DOI sources) or institutional trust page (/nosotros/, /metodologia/, /transparencia/, /recursos/detector-de-hype/).',
    inputSchema: {
      type: 'object',
      required: ['path'],
      additionalProperties: false,
      properties: {
        path: {
          type: 'string',
          minLength: 1,
          maxLength: 500,
          description:
            'Canonical Noticiencias URL (https://noticiencias.com/...) or site-relative path (e.g. /ciencia/mi-articulo/ or /metodologia/).',
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'list_recent_articles',
    title: 'List recent articles and site overview',
    description:
      'Retrieve Noticiencias editorial overview, thematic sections, institutional links, and the 10 most recently published science articles.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {},
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

function mcpCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonRpcResult(id: string | number | null, result: unknown, status = 200): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...mcpCorsHeaders(),
    },
  });
}

function jsonRpcError(
  id: string | number | null,
  code: number,
  message: string,
  status = 200
): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      id,
      error: { code, message },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...mcpCorsHeaders(),
      },
    }
  );
}

function toolResult(text: string, isError = false): Record<string, unknown> {
  return {
    content: [{ type: 'text', text }],
    ...(isError ? { isError: true } : {}),
  };
}

/**
 * Validates and normalizes an article/page path to a safe relative path
 * (no leading/trailing slashes, no traversal, strictly on noticiencias.com).
 * Returns `null` for any external URL, traversal attempt, or malformed input.
 */
export function normalizeNoticienciasPath(rawPath: string): string | null {
  const trimmed = rawPath.trim();
  if (!trimmed || /[\u0000-\u001f\\]/.test(trimmed)) return null;

  let pathname: string;
  if (/^https?:\/\//i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!ALLOWED_ARTICLE_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    if (parsed.username || parsed.password) return null;
    pathname = parsed.pathname;
  } else if (trimmed.startsWith('//')) {
    return null;
  } else {
    const withoutQuery = trimmed.split(/[?#]/, 1)[0];
    pathname = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const segments = decoded.split('/').filter(Boolean);
  if (segments.length === 0) return null;
  if (segments.some((seg) => seg === '.' || seg === '..' || seg.includes('\\'))) return null;
  if (segments[0] === 'llm-md' || segments[0] === 'api' || segments[0] === '.well-known') {
    return null;
  }

  return segments.join('/');
}

function negotiateProtocolVersion(requested: unknown): string {
  if (
    typeof requested === 'string' &&
    (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
  ) {
    return requested;
  }
  return DEFAULT_PROTOCOL_VERSION;
}

function optionalStringArg(args: Record<string, unknown>, key: string): string | null {
  const value = args[key];
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return null;
}

async function runToolCall(
  originUrl: URL,
  name: string,
  args: Record<string, unknown>
): Promise<{ ok: true; payload: Record<string, unknown> } | { ok: false; message: string }> {
  if (name === 'search_articles') {
    const query = typeof args.query === 'string' ? args.query : '';
    if (!query.trim()) {
      return {
        ok: true,
        payload: toolResult('Parameter "query" must be a non-empty string.', true),
      };
    }
    const rawLimit = optionalStringArg(args, 'limit');
    if (
      rawLimit !== null &&
      (!/^\d+$/.test(rawLimit) || Number(rawLimit) < 1 || Number(rawLimit) > 25)
    ) {
      return {
        ok: true,
        payload: toolResult('Parameter "limit" must be an integer between 1 and 25.', true),
      };
    }
    const outcome = await executeSearchQuery(originUrl, {
      query,
      limit: rawLimit,
      offset: optionalStringArg(args, 'offset'),
      tag: optionalStringArg(args, 'tag'),
      series: optionalStringArg(args, 'series'),
    });
    if (!outcome.ok) {
      return { ok: true, payload: toolResult(outcome.message, true) };
    }
    return {
      ok: true,
      payload: toolResult(formatAgentSearchMarkdown(originUrl.origin || SITE_ORIGIN, outcome.data)),
    };
  }

  if (name === 'get_article') {
    const rawPath = typeof args.path === 'string' ? args.path : '';
    const cleanPath = normalizeNoticienciasPath(rawPath);
    if (!cleanPath) {
      return {
        ok: true,
        payload: toolResult(
          'Invalid "path": expected a canonical https://noticiencias.com/... URL or site-relative article/page path.',
          true
        ),
      };
    }
    const artifactUrl = new URL(`/llm-md/${cleanPath}.md`, originUrl);
    const response = await fetch(artifactUrl.toString(), {
      headers: { Accept: 'text/markdown, text/plain' },
    });
    if (!response.ok) {
      return {
        ok: true,
        payload: toolResult(
          `No structured Markdown artifact found for "/${cleanPath}/" (HTTP ${response.status}). Use search_articles or list_recent_articles to discover valid paths.`,
          true
        ),
      };
    }
    const markdown = await response.text();
    return { ok: true, payload: toolResult(markdown) };
  }

  if (name === 'list_recent_articles') {
    const llmsUrl = new URL('/llms.txt', originUrl);
    const response = await fetch(llmsUrl.toString(), {
      headers: { Accept: 'text/plain, text/markdown' },
    });
    if (!response.ok) {
      return {
        ok: true,
        payload: toolResult(
          `Unable to load recent articles index (HTTP ${response.status}).`,
          true
        ),
      };
    }
    return { ok: true, payload: toolResult(await response.text()) };
  }

  return { ok: false, message: `Unknown tool: ${name}` };
}

function isValidJsonRpcRequest(value: unknown): value is JsonRpcRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  if (obj.jsonrpc !== '2.0' || typeof obj.method !== 'string' || !obj.method) return false;
  if (
    obj.id !== undefined &&
    obj.id !== null &&
    typeof obj.id !== 'string' &&
    typeof obj.id !== 'number'
  ) {
    return false;
  }
  if (obj.params !== undefined && (typeof obj.params !== 'object' || Array.isArray(obj.params))) {
    return false;
  }
  return true;
}

async function dispatchJsonRpc(originUrl: URL, rpc: JsonRpcRequest): Promise<Response> {
  // JSON-RPC notifications (no `id`) receive 202 Accepted with no body.
  if (rpc.id === undefined) {
    return new Response(null, { status: 202, headers: mcpCorsHeaders() });
  }

  const id = rpc.id;
  const params = rpc.params ?? {};

  switch (rpc.method) {
    case 'initialize': {
      const protocolVersion = negotiateProtocolVersion(params.protocolVersion);
      return jsonRpcResult(id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: MCP_SERVER_NAME,
          version: MCP_SERVER_VERSION,
          title: MCP_SERVER_TITLE,
        },
      });
    }
    case 'ping':
      return jsonRpcResult(id, {});
    case 'tools/list':
      return jsonRpcResult(id, { tools: MCP_TOOLS });
    case 'tools/call': {
      const toolName = typeof params.name === 'string' ? params.name : '';
      const rawArgs = params.arguments;
      if (!toolName) {
        return jsonRpcError(id, -32602, 'Invalid params: "name" is required.');
      }
      if (
        rawArgs !== undefined &&
        (!rawArgs || typeof rawArgs !== 'object' || Array.isArray(rawArgs))
      ) {
        return jsonRpcError(id, -32602, 'Invalid params: "arguments" must be an object.');
      }
      const outcome = await runToolCall(
        originUrl,
        toolName,
        (rawArgs as Record<string, unknown> | undefined) ?? {}
      );
      if (!outcome.ok) {
        return jsonRpcError(id, -32602, outcome.message);
      }
      return jsonRpcResult(id, outcome.payload);
    }
    default:
      return jsonRpcError(id, -32601, `Method not found: ${rpc.method}`);
  }
}

export async function handleMcp(request: Request): Promise<Response> {
  const method = request.method;

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: mcpCorsHeaders() });
  }

  if (method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        Allow: 'POST, OPTIONS',
        ...mcpCorsHeaders(),
      },
    });
  }

  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return jsonRpcError(null, -32700, 'Content-Type must be application/json.', 415);
  }

  const rawBody = await readBoundedText(request, MAX_MCP_BODY_BYTES);
  if (rawBody === null) {
    return jsonRpcError(null, -32600, 'Request body exceeds 32 KiB limit.', 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonRpcError(null, -32700, 'Parse error: invalid JSON.', 400);
  }

  if (!isValidJsonRpcRequest(parsed)) {
    return jsonRpcError(null, -32600, 'Invalid JSON-RPC 2.0 request.', 400);
  }

  try {
    return await dispatchJsonRpc(new URL(request.url), parsed);
  } catch (error) {
    console.error('[mcp] unhandled error', error);
    return jsonRpcError(parsed.id ?? null, -32603, 'Internal server error.', 500);
  }
}
