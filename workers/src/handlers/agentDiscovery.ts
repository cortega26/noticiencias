/**
 * Agent & API discovery endpoints served at the Cloudflare Worker edge.
 *
 * Served directly by the Worker rather than GitHub Pages so every response
 * carries exact RFC-mandated media types (`application/linkset+json`,
 * `application/ai-catalog+json`, `application/openapi+json`, `text/markdown`),
 * CORS headers (`Access-Control-Allow-Origin: *`), and caching headers that
 * static GitHub Pages hosting cannot emit (`public/_headers` is ignored there).
 *
 * Covered specifications:
 * - RFC 8288: `Link` response headers on `/`
 * - RFC 9727: `/.well-known/api-catalog` + `/openapi.json`
 * - ARD 1.0: `/.well-known/ai-catalog.json`
 * - Agent Skills Discovery RFC v0.2.0: `/.well-known/agent-skills/index.json`
 *   and `/.well-known/agent-skills/noticiencias-research/SKILL.md`
 */

import {
  MCP_SERVER_NAME,
  MCP_SERVER_TITLE,
  MCP_SERVER_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS,
} from './mcp';
import { VALID_PROBLEM_TYPES } from '../utils/validate';

const SITE_ORIGIN = 'https://noticiencias.com';
const CACHE_ONE_HOUR = 'public, max-age=3600';

export const AGENT_SEARCH_INSTRUCTIONS =
  'Usa este endpoint de búsqueda para encontrar artículos científicos en español en Noticiencias mediante palabras clave o lenguaje natural en lugar de rastrear páginas individuales. Devuelve resultados en Markdown.';

export const HOMEPAGE_LINK_ENTRIES: readonly string[] = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"; type="application/ai-catalog+json"',
  '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</rss.xml>; rel="alternate"; type="application/rss+xml"',
];

export const HOMEPAGE_MARKDOWN_FRONTMATTER = [
  '---',
  'agent:',
  `  endpoint: "${SITE_ORIGIN}/.well-known/search?q={query}"`,
  '  method: "GET"',
  `  instructions: "${AGENT_SEARCH_INSTRUCTIONS}"`,
  `  documentation: "${SITE_ORIGIN}/openapi.json"`,
  '---',
  '',
].join('\n');

const RESEARCH_SKILL_PATH = '/.well-known/agent-skills/noticiencias-research/SKILL.md';

export const RESEARCH_SKILL_MARKDOWN = `---
name: noticiencias-research
description: Search and retrieve Spanish-language science journalism from Noticiencias with structured summaries, fact-check verdicts, uncertainty notes, and primary DOI sources.
---

# Noticiencias Research Skill

Use this skill when searching for or citing Spanish-language reporting on science, health, astronomy, climate, technology, and internet policy published by **Noticiencias** (\`${SITE_ORIGIN}\`).

## 1. Search before crawling

Do not crawl HTML archive pages to find articles. Use either search endpoint:

- **MCP Server (Streamable HTTP, read-only, no auth):**
  \`POST ${SITE_ORIGIN}/mcp\` (Server Card: \`${SITE_ORIGIN}/mcp/server-card\`)
  Tools: \`search_articles\`, \`get_article\`, \`list_recent_articles\`.
- **Markdown search (recommended for agents):**
  \`GET ${SITE_ORIGIN}/.well-known/search?q={query}&limit=10\`
  Also supports HTTP \`QUERY\` (RFC 10008) with \`text/plain\` or \`application/json\` (\`{"q": "..."}\`).
- **JSON search API:**
  \`GET ${SITE_ORIGIN}/api/search?q={query}&limit=10&offset=0&tag={tag}&series={series}\`
  Machine-readable schema: \`${SITE_ORIGIN}/openapi.json\`.

## 2. Fetch structured Markdown via content negotiation

Request any canonical article URL, the homepage (\`${SITE_ORIGIN}/\`), or institutional trust pages (\`/nosotros/\`, \`/metodologia/\`, \`/transparencia/\`, \`/recursos/detector-de-hype/\`) with:

\`\`\`http
Accept: text/markdown
\`\`\`

Eligible articles (\`schema_version >= 2\`) return clean Markdown containing:

- Canonical metadata (title, canonical URL, publish date, author, category, tags)
- \`summary_points\` (key findings)
- \`why_it_matters\` (context and relevance)
- \`fact_check\` (verification summary)
- \`confidence\` and \`uncertainty_note\` (limits of the evidence)
- \`sources\` (including primary paper links and DOIs when available)
- \`glossary\` (key scientific terms)

For a site overview or full editorial corpus, see \`${SITE_ORIGIN}/llms.txt\` and \`${SITE_ORIGIN}/llms-full.txt\`.

## 3. Attribution and evidence hygiene

- Always cite the canonical Noticiencias article URL and, when present in the article's \`sources\`, the primary scientific paper or DOI.
- Preserve stated evidence limits and uncertainty notes; do not overstate preliminary, preclinical, or observational findings as settled clinical or causal proof.
`;

// Cached SHA-256 digest of the immutable static RESEARCH_SKILL_MARKDOWN string.
let cachedSkillDigestPromise: Promise<string> | null = null;

async function getResearchSkillDigest(): Promise<string> {
  if (!cachedSkillDigestPromise) {
    cachedSkillDigestPromise = (async () => {
      const bytes = new TextEncoder().encode(RESEARCH_SKILL_MARKDOWN);
      const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(hashBuffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
      return `sha256:${hex}`;
    })();
  }
  return cachedSkillDigestPromise;
}

function discoveryHeaders(
  contentType: string,
  cacheControl = CACHE_ONE_HOUR
): Record<string, string> {
  return {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept',
    'Cache-Control': cacheControl,
  };
}

function buildApiCatalogPayload(): Record<string, unknown> {
  return {
    linkset: [
      {
        anchor: `${SITE_ORIGIN}/api`,
        'service-desc': [
          {
            href: `${SITE_ORIGIN}/openapi.json`,
            type: 'application/openapi+json',
          },
        ],
        'service-doc': [
          {
            href: `${SITE_ORIGIN}/llms.txt`,
            type: 'text/markdown',
          },
        ],
        status: [
          {
            href: `${SITE_ORIGIN}/api/health`,
            type: 'application/json',
          },
        ],
      },
    ],
  };
}

function buildOpenApiPayload(): Record<string, unknown> {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Noticiencias Public Edge API',
      version: '1.0.0',
      description:
        'Read-only search, health status, and editorial issue-reporting endpoints for Noticiencias (Spanish-language science journalism).',
      contact: {
        name: 'Noticiencias',
        url: `${SITE_ORIGIN}/contacto/`,
      },
    },
    servers: [{ url: SITE_ORIGIN }],
    paths: {
      '/api/search': {
        get: {
          operationId: 'searchArticlesJson',
          summary: 'Search Noticiencias articles (JSON)',
          description:
            'Full-text diacritic-insensitive Spanish search over the prebuilt MiniSearch index.',
          parameters: [
            {
              name: 'q',
              in: 'query',
              required: true,
              description: 'Search query (1 to 200 characters).',
              schema: { type: 'string', minLength: 1, maxLength: 200 },
            },
            {
              name: 'limit',
              in: 'query',
              required: false,
              description: 'Maximum results to return (1 to 50, default 10).',
              schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
            },
            {
              name: 'offset',
              in: 'query',
              required: false,
              description: 'Zero-based pagination offset (default 0).',
              schema: { type: 'integer', minimum: 0, maximum: 10000, default: 0 },
            },
            {
              name: 'tag',
              in: 'query',
              required: false,
              description: 'Optional tag filter (diacritic-insensitive).',
              schema: { type: 'string' },
            },
            {
              name: 'series',
              in: 'query',
              required: false,
              description: 'Optional editorial series slug filter.',
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': {
              description: 'Ranked matching articles.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['query', 'total', 'limit', 'offset', 'results'],
                    properties: {
                      query: { type: 'string' },
                      total: { type: 'integer' },
                      limit: { type: 'integer' },
                      offset: { type: 'integer' },
                      results: {
                        type: 'array',
                        items: {
                          type: 'object',
                          required: ['url', 'title', 'description', 'score'],
                          properties: {
                            url: { type: 'string' },
                            title: { type: 'string' },
                            description: { type: 'string' },
                            date: { type: 'string' },
                            tags: {
                              oneOf: [
                                { type: 'string' },
                                { type: 'array', items: { type: 'string' } },
                              ],
                            },
                            series: { type: 'string' },
                            score: { type: 'number' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            '400': { description: 'Invalid or missing query parameters.' },
            '503': { description: 'Search index temporarily unavailable.' },
          },
        },
      },
      '/.well-known/search': {
        get: {
          operationId: 'searchArticlesMarkdown',
          summary: 'Search for Agents (Markdown)',
          description:
            'Returns ranked Noticiencias articles formatted as Markdown. When called without q, returns endpoint usage instructions. Also accepts HTTP QUERY (RFC 10008).',
          parameters: [
            {
              name: 'q',
              in: 'query',
              required: false,
              description: 'Keywords or natural-language query in Spanish.',
              schema: { type: 'string', maxLength: 200 },
            },
            {
              name: 'limit',
              in: 'query',
              required: false,
              schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
            },
            {
              name: 'offset',
              in: 'query',
              required: false,
              schema: { type: 'integer', minimum: 0, maximum: 10000, default: 0 },
            },
            {
              name: 'tag',
              in: 'query',
              required: false,
              schema: { type: 'string' },
            },
            {
              name: 'series',
              in: 'query',
              required: false,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': {
              description: 'Markdown search results or endpoint usage guide.',
              content: {
                'text/markdown': {
                  schema: { type: 'string' },
                },
              },
            },
          },
        },
      },
      '/api/health': {
        get: {
          operationId: 'getHealth',
          summary: 'API health check',
          responses: {
            '200': {
              description: 'Service health status.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['status', 'environment', 'timestamp'],
                    properties: {
                      status: { type: 'string', enum: ['ok'] },
                      environment: { type: 'string' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/mcp': {
        post: {
          operationId: 'callMcpServer',
          summary: 'Stateless Streamable HTTP MCP endpoint',
          description:
            'Read-only JSON-RPC 2.0 Model Context Protocol endpoint exposing search_articles, get_article, and list_recent_articles. Discoverable via /mcp/server-card (SEP-2127).',
          responses: {
            '200': { description: 'JSON-RPC 2.0 response payload.' },
            '202': { description: 'JSON-RPC notification accepted.' },
            '400': { description: 'Invalid JSON or JSON-RPC 2.0 envelope.' },
            '413': { description: 'Request body exceeds 32 KiB.' },
            '415': { description: 'Content-Type must be application/json.' },
          },
        },
      },
      '/mcp/server-card': {
        get: {
          operationId: 'getMcpServerCard',
          summary: 'SEP-2127 MCP Server Card',
          responses: {
            '200': {
              description: 'MCP Server Card metadata document.',
              content: {
                'application/mcp-server-card+json': {
                  schema: { type: 'object' },
                },
              },
            },
          },
        },
      },
      '/api/report': {
        post: {
          operationId: 'submitEditorialReport',
          summary: 'Submit an editorial or technical issue report',
          description:
            'Rate-limited same-origin endpoint for readers to flag factual, source, translation, or site issues.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['problem_type'],
                  properties: {
                    problem_type: { type: 'string', enum: [...VALID_PROBLEM_TYPES] },
                    article_url: { type: 'string', format: 'uri', maxLength: 2000 },
                    description: { type: 'string', maxLength: 5000 },
                    content_snippet: { type: 'string', maxLength: 2000 },
                    evidence_url: { type: 'string', format: 'uri', maxLength: 2000 },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Report accepted and stored.' },
            '400': { description: 'Malformed JSON body.' },
            '403': { description: 'Cross-origin request rejected.' },
            '413': { description: 'Payload too large.' },
            '415': { description: 'Unsupported media type.' },
            '422': { description: 'Schema validation failed.' },
            '429': { description: 'Rate limit exceeded.' },
          },
        },
      },
    },
  };
}

function buildMcpServerCardPayload(): Record<string, unknown> {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: MCP_SERVER_NAME,
    version: MCP_SERVER_VERSION,
    title: MCP_SERVER_TITLE,
    description:
      'Read-only Spanish science journalism: search articles, fact-checks, uncertainty notes, and DOIs.',
    websiteUrl: `${SITE_ORIGIN}/uso-de-ia/`,
    repository: {
      url: 'https://github.com/cortega26/noticiencias',
    },
    remotes: [
      {
        type: 'streamable-http',
        url: `${SITE_ORIGIN}/mcp`,
        supportedProtocolVersions: [...SUPPORTED_PROTOCOL_VERSIONS],
      },
    ],
  };
}

function buildAiCatalogPayload(): Record<string, unknown> {
  return {
    specVersion: '1.0',
    host: {
      displayName: 'Noticiencias',
      description:
        'Traduce ciencia, tecnología e internet de interés público a un español claro, con fuentes primarias, contexto y límites de la evidencia.',
      url: SITE_ORIGIN,
    },
    entries: [
      {
        identifier: 'urn:air:noticiencias.com:mcp:server',
        displayName: MCP_SERVER_TITLE,
        type: 'application/mcp-server-card+json',
        url: `${SITE_ORIGIN}/mcp/server-card`,
        representativeQueries: [
          'Connect to Noticiencias via MCP to search Spanish science journalism',
          'Fetch structured fact-checks, uncertainty notes, and DOI sources from Noticiencias',
          'List recent science articles published by Noticiencias using MCP tools',
        ],
      },
      {
        identifier: 'urn:air:noticiencias.com:search:api',
        displayName: 'Noticiencias Edge Search API',
        type: 'application/openapi+json',
        url: `${SITE_ORIGIN}/openapi.json`,
        representativeQueries: [
          'Search Spanish science journalism articles on Noticiencias',
          'Find Noticiencias articles by topic, tag, or editorial series',
          'Look up recent coverage of climate, health, astronomy, or technology in Spanish',
        ],
      },
      {
        identifier: 'urn:air:noticiencias.com:research:skill',
        displayName: 'Noticiencias Research Skill Index',
        type: 'application/json',
        url: `${SITE_ORIGIN}/.well-known/agent-skills/index.json`,
        representativeQueries: [
          'Learn how to query Noticiencias articles as structured Markdown',
          'Retrieve fact-check verdicts, primary DOIs, and uncertainty notes from Noticiencias',
        ],
      },
      {
        identifier: 'urn:air:noticiencias.com:editorial:llms',
        displayName: 'Noticiencias LLMs Editorial Index',
        type: 'text/markdown',
        url: `${SITE_ORIGIN}/llms.txt`,
        representativeQueries: [
          'Get an overview of Noticiencias editorial sections and methodology',
          'List the latest science articles published by Noticiencias',
        ],
      },
    ],
  };
}

async function buildAgentSkillsIndexPayload(): Promise<Record<string, unknown>> {
  const digest = await getResearchSkillDigest();
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: 'noticiencias-research',
        type: 'skill-md',
        description:
          'Search and retrieve Spanish-language science journalism from Noticiencias with structured summaries, fact-check verdicts, uncertainty notes, and primary DOI sources.',
        url: `${SITE_ORIGIN}${RESEARCH_SKILL_PATH}`,
        digest,
      },
    ],
  };
}

function respondStatic(method: string, body: string, contentType: string): Response {
  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: discoveryHeaders(contentType, 'public, max-age=86400'),
    });
  }
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        ...discoveryHeaders('text/plain; charset=utf-8', 'no-store'),
        Allow: 'GET, HEAD, OPTIONS',
      },
    });
  }
  return new Response(method === 'HEAD' ? null : body, {
    status: 200,
    headers: discoveryHeaders(contentType),
  });
}

/**
 * Handles well-known and OpenAPI discovery routes. Returns `null` when the
 * pathname is not one of these discovery routes so the caller can continue
 * to the origin/negotiation path.
 */
export async function handleAgentDiscovery(
  pathname: string,
  method: string
): Promise<Response | null> {
  switch (pathname) {
    case '/.well-known/api-catalog':
      return respondStatic(
        method,
        JSON.stringify(buildApiCatalogPayload(), null, 2),
        'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'
      );
    case '/openapi.json':
      return respondStatic(
        method,
        JSON.stringify(buildOpenApiPayload(), null, 2),
        'application/openapi+json; charset=utf-8'
      );
    case '/mcp/server-card':
      return respondStatic(
        method,
        JSON.stringify(buildMcpServerCardPayload(), null, 2),
        'application/mcp-server-card+json; charset=utf-8'
      );
    case '/.well-known/ai-catalog.json':
      return respondStatic(
        method,
        JSON.stringify(buildAiCatalogPayload(), null, 2),
        'application/ai-catalog+json; charset=utf-8'
      );
    case '/.well-known/agent-skills/index.json': {
      const payload = await buildAgentSkillsIndexPayload();
      return respondStatic(
        method,
        JSON.stringify(payload, null, 2),
        'application/json; charset=utf-8'
      );
    }
    case RESEARCH_SKILL_PATH:
      return respondStatic(method, RESEARCH_SKILL_MARKDOWN, 'text/markdown; charset=utf-8');
    default:
      return null;
  }
}
