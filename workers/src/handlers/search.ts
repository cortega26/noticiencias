/**
 * GET /api/search — Edge search endpoint backed by the prebuilt MiniSearch v3
 * artifact at `/search.json?v=3`.
 *
 * Keeps search zero-dependency inside the Worker isolate, caches the parsed
 * index across requests with TTL + ETag revalidation, and mirrors the browser
 * normalization/boost contract so client-side and server-side search stay in
 * sync as the corpus scales.
 */

import { corsHeaders, errorResponse } from '../index';

const SEARCH_ARTIFACT_VERSION = 3;
const INDEX_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_QUERY_LENGTH = 200;
const MAX_QUERY_BODY_BYTES = 4096;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const ACCEPT_QUERY_HEADER = 'text/plain, application/json';

const FIELD_BOOST: Record<string, number> = {
  title: 20,
  description: 5,
  tags: 3,
  content: 1,
};

const SPANISH_STOP_WORDS = new Set([
  'a',
  'al',
  'ante',
  'bajo',
  'con',
  'contra',
  'cual',
  'cuando',
  'de',
  'del',
  'desde',
  'donde',
  'durante',
  'e',
  'el',
  'ella',
  'ellas',
  'ello',
  'ellos',
  'en',
  'entre',
  'esa',
  'esas',
  'ese',
  'eso',
  'esos',
  'esta',
  'estas',
  'este',
  'esto',
  'estos',
  'hacia',
  'hasta',
  'la',
  'las',
  'le',
  'les',
  'lo',
  'los',
  'me',
  'mi',
  'mis',
  'ni',
  'nos',
  'nuestra',
  'nuestras',
  'nuestro',
  'nuestros',
  'o',
  'os',
  'para',
  'pero',
  'por',
  'porque',
  'que',
  'quien',
  'quienes',
  'se',
  'si',
  'su',
  'sus',
  'te',
  'tu',
  'tus',
  'un',
  'una',
  'unas',
  'y',
]);

export interface SearchStoreEntry {
  title: string;
  url: string;
  description: string;
  tags?: string | string[];
  date?: string;
  series?: string;
}

interface SerializedMiniSearch {
  documentCount: number;
  documentIds: Record<string, string>;
  fieldIds: Record<string, number>;
  index: Array<[string, Record<string, Record<string, number>>]>;
}

export interface SearchArtifactPayload {
  version: number;
  index: SerializedMiniSearch;
  store: Record<string, SearchStoreEntry>;
}

interface ParsedIndex {
  documentCount: number;
  documentIds: Record<string, string>;
  fieldBoostById: Record<string, number>;
  postings: Array<[string, Record<string, Record<string, number>>]>;
  store: Record<string, SearchStoreEntry>;
  etag: string | null;
  fetchedAt: number;
}

let cachedIndex: ParsedIndex | null = null;

/** Test helper to isolate cache state across test cases. */
export function resetSearchCacheForTests(): void {
  cachedIndex = null;
}

/** Normalize Spanish/Latin text by stripping diacritics and lowercasing. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Tokenize a search query into normalized non-stopword terms. */
export function tokenizeQuery(query: string): string[] {
  const tokens = normalizeText(query)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0 && !SPANISH_STOP_WORDS.has(token));
  return [...new Set(tokens)];
}

function parseArtifact(payload: unknown, etag: string | null, now: number): ParsedIndex {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid search artifact payload');
  }
  const artifact = payload as Partial<SearchArtifactPayload>;
  if (
    artifact.version !== SEARCH_ARTIFACT_VERSION ||
    !artifact.index ||
    !artifact.store ||
    !Array.isArray(artifact.index.index) ||
    !artifact.index.documentIds ||
    !artifact.index.fieldIds
  ) {
    throw new Error('Unsupported or incomplete search artifact');
  }

  const fieldBoostById: Record<string, number> = {};
  for (const [fieldName, fieldId] of Object.entries(artifact.index.fieldIds)) {
    fieldBoostById[String(fieldId)] = FIELD_BOOST[fieldName] ?? 1;
  }

  return {
    documentCount: Math.max(1, Number(artifact.index.documentCount) || 1),
    documentIds: artifact.index.documentIds,
    fieldBoostById,
    postings: artifact.index.index,
    store: artifact.store,
    etag,
    fetchedAt: now,
  };
}

async function loadIndex(originUrl: URL, now = Date.now()): Promise<ParsedIndex> {
  if (cachedIndex && now - cachedIndex.fetchedAt < INDEX_CACHE_TTL_MS) {
    return cachedIndex;
  }

  const artifactUrl = new URL(`/search.json?v=${SEARCH_ARTIFACT_VERSION}`, originUrl);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (cachedIndex?.etag) {
    headers['If-None-Match'] = cachedIndex.etag;
  }

  const response = await fetch(artifactUrl.toString(), { headers });
  if (response.status === 304 && cachedIndex) {
    cachedIndex = { ...cachedIndex, fetchedAt: now };
    return cachedIndex;
  }
  if (!response.ok) {
    if (cachedIndex) {
      return cachedIndex;
    }
    throw new Error(`Origin search index returned HTTP ${response.status}`);
  }

  const payload = await response.json();
  cachedIndex = parseArtifact(payload, response.headers.get('ETag'), now);
  return cachedIndex;
}

function entryHasTag(entry: SearchStoreEntry, normalizedTag: string): boolean {
  if (!entry.tags) return false;
  const list = Array.isArray(entry.tags) ? entry.tags : entry.tags.split(',').map((t) => t.trim());
  return list.some((tag) => normalizeText(tag) === normalizedTag);
}

function parseBoundedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number
): number | null {
  if (raw === null || raw === '') return fallback;
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number.parseInt(raw, 10);
  if (parsed < min || parsed > max) return null;
  return parsed;
}

export interface SearchHit {
  url: string;
  title: string;
  description: string;
  date?: string;
  tags?: string | string[];
  series?: string;
  score: number;
}

function queryParsedIndex(
  parsed: ParsedIndex,
  terms: string[],
  tagFilter: string | null,
  seriesFilter: string | null
): SearchHit[] {
  if (terms.length === 0) return [];

  const docScores = new Map<string, number>();
  const docMatchedTerms = new Map<string, number>();
  const normalizedTag = tagFilter ? normalizeText(tagFilter) : null;
  const normalizedSeries = seriesFilter ? normalizeText(seriesFilter) : null;

  for (const term of terms) {
    const matchedDocsForTerm = new Map<string, number>();

    for (const [indexedTerm, fieldMap] of parsed.postings) {
      let matchMultiplier = 0;
      if (indexedTerm === term) {
        matchMultiplier = 1;
      } else if (indexedTerm.startsWith(term)) {
        matchMultiplier = 0.7;
      } else {
        continue;
      }

      const uniqueDocs = new Set<string>();
      for (const docs of Object.values(fieldMap)) {
        for (const docNum of Object.keys(docs)) {
          uniqueDocs.add(docNum);
        }
      }
      const idf = Math.log(1 + parsed.documentCount / (1 + uniqueDocs.size));

      for (const [fieldId, docs] of Object.entries(fieldMap)) {
        const boost = parsed.fieldBoostById[fieldId] ?? 1;
        for (const [docNum, tf] of Object.entries(docs)) {
          const storeId = parsed.documentIds[docNum];
          if (!storeId) continue;
          const contribution = boost * (1 + Math.log(1 + tf)) * idf * matchMultiplier;
          const prev = matchedDocsForTerm.get(storeId) ?? 0;
          if (contribution > prev) {
            matchedDocsForTerm.set(storeId, contribution);
          }
        }
      }
    }

    for (const [storeId, termScore] of matchedDocsForTerm.entries()) {
      docScores.set(storeId, (docScores.get(storeId) ?? 0) + termScore);
      docMatchedTerms.set(storeId, (docMatchedTerms.get(storeId) ?? 0) + 1);
    }
  }

  const hits: SearchHit[] = [];
  for (const [storeId, rawScore] of docScores.entries()) {
    const entry = parsed.store[storeId];
    if (!entry) continue;
    if (normalizedTag && !entryHasTag(entry, normalizedTag)) continue;
    if (normalizedSeries && normalizeText(entry.series ?? '') !== normalizedSeries) continue;

    const coverage = (docMatchedTerms.get(storeId) ?? 1) / terms.length;
    const score = Math.round(rawScore * (0.5 + 0.5 * coverage) * 100) / 100;
    hits.push({
      url: entry.url,
      title: entry.title,
      description: entry.description,
      date: entry.date,
      tags: entry.tags,
      series: entry.series,
      score,
    });
  }

  hits.sort((a, b) => b.score - a.score || (b.date ?? '').localeCompare(a.date ?? ''));
  return hits;
}

export interface RawSearchParams {
  query: string;
  limit: string | null;
  offset: string | null;
  tag: string | null;
  series: string | null;
}

export interface SearchQueryResult {
  query: string;
  total: number;
  limit: number;
  offset: number;
  results: SearchHit[];
}

export type SearchExecutionResult =
  | { ok: true; data: SearchQueryResult }
  | { ok: false; status: number; message: string };

export async function executeSearchQuery(
  originUrl: URL,
  params: RawSearchParams
): Promise<SearchExecutionResult> {
  const rawQuery = params.query.trim();

  if (!rawQuery) {
    return { ok: false, status: 400, message: 'El parámetro "q" es obligatorio.' };
  }
  if (rawQuery.length > MAX_QUERY_LENGTH) {
    return {
      ok: false,
      status: 400,
      message: `La consulta supera el máximo de ${MAX_QUERY_LENGTH} caracteres.`,
    };
  }

  const limit = parseBoundedInt(params.limit, DEFAULT_LIMIT, 1, MAX_LIMIT);
  if (limit === null) {
    return {
      ok: false,
      status: 400,
      message: `El parámetro "limit" debe estar entre 1 y ${MAX_LIMIT}.`,
    };
  }

  const offset = parseBoundedInt(params.offset, 0, 0, 10_000);
  if (offset === null) {
    return {
      ok: false,
      status: 400,
      message: 'El parámetro "offset" debe ser un entero no negativo.',
    };
  }

  const tagFilter = (params.tag ?? '').trim() || null;
  const seriesFilter = (params.series ?? '').trim() || null;

  let parsed: ParsedIndex;
  try {
    parsed = await loadIndex(originUrl);
  } catch (error) {
    console.error('[search] failed to load origin search index', error);
    return {
      ok: false,
      status: 503,
      message: 'El índice de búsqueda no está disponible temporalmente.',
    };
  }

  const terms = tokenizeQuery(rawQuery);
  const allHits = queryParsedIndex(parsed, terms, tagFilter, seriesFilter);
  const results = allHits.slice(offset, offset + limit);

  return {
    ok: true,
    data: {
      query: rawQuery,
      total: allHits.length,
      limit,
      offset,
      results,
    },
  };
}

function searchParamsFromUrl(url: URL): RawSearchParams {
  return {
    query: url.searchParams.get('q') ?? '',
    limit: url.searchParams.get('limit'),
    offset: url.searchParams.get('offset'),
    tag: url.searchParams.get('tag'),
    series: url.searchParams.get('series'),
  };
}

export async function handleSearch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const outcome = await executeSearchQuery(url, searchParamsFromUrl(url));
  if (!outcome.ok) {
    return errorResponse(outcome.message, outcome.status);
  }

  return new Response(JSON.stringify(outcome.data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      ...corsHeaders(),
    },
  });
}

// ---------------------------------------------------------------------------
// Search for Agents — GET / QUERY /.well-known/search (Markdown)
// ---------------------------------------------------------------------------

function agentSearchHeaders(cacheControl = 'public, max-age=300'): Record<string, string> {
  return {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Accept-Query': ACCEPT_QUERY_HEADER,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, QUERY, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Cache-Control': cacheControl,
  };
}

function sanitizeInlineMarkdown(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatTags(tags: string | string[] | undefined): string | null {
  if (!tags) return null;
  const list = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
  const cleaned = list.map((t) => sanitizeInlineMarkdown(t)).filter(Boolean);
  return cleaned.length > 0 ? cleaned.join(', ') : null;
}

export function formatAgentSearchMarkdown(origin: string, result: SearchQueryResult): string {
  const safeQuery = sanitizeInlineMarkdown(result.query);
  const lines: string[] = [
    `# Search results for: "${safeQuery}"`,
    '',
    `Found ${result.total} result(s) (showing ${result.results.length}, offset ${result.offset}). Request any canonical article URL with \`Accept: text/markdown\` to retrieve the full structured article with summary points, fact-check verdict, uncertainty limits, and primary sources.`,
    '',
  ];

  if (result.results.length === 0) {
    lines.push('No matching articles were found on Noticiencias.');
    return `${lines.join('\n')}\n`;
  }

  for (const hit of result.results) {
    const absoluteUrl = new URL(hit.url, origin).toString();
    const title = sanitizeInlineMarkdown(hit.title);
    const description = sanitizeInlineMarkdown(hit.description);
    lines.push(`## [${title}](${absoluteUrl}) (score: ${hit.score.toFixed(2)})`);
    lines.push(`- **URL:** ${absoluteUrl}`);
    if (hit.date) lines.push(`- **Date:** ${sanitizeInlineMarkdown(hit.date)}`);
    const tags = formatTags(hit.tags);
    if (tags) lines.push(`- **Tags:** ${tags}`);
    if (hit.series) lines.push(`- **Series:** ${sanitizeInlineMarkdown(hit.series)}`);
    if (description) {
      lines.push('');
      lines.push(description);
    }
    lines.push('');
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

function formatAgentSearchHelp(origin: string): string {
  return [
    '# Search results',
    '',
    'Noticiencias Search for Agents endpoint. Query Spanish-language science journalism without crawling individual pages.',
    '',
    '## Usage',
    '',
    `- **GET:** \`${origin}/.well-known/search?q={query}&limit=10\``,
    `- **QUERY (RFC 10008):** send \`text/plain\` body or JSON \`{"q": "{query}", "limit": 10}\` to \`${origin}/.well-known/search\``,
    `- **Optional filters:** \`limit\` (1-50), \`offset\` (>= 0), \`tag\`, \`series\``,
    `- **JSON API:** \`${origin}/api/search?q={query}\` (described in \`${origin}/openapi.json\`)`,
    '',
  ].join('\n');
}

export async function readBoundedText(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(combined);
}

function coerceOptionalParam(value: unknown, fallback: string | null): string | null {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return fallback;
}

async function parseQueryMethodParams(
  request: Request,
  url: URL
): Promise<{ ok: true; params: RawSearchParams } | { ok: false; status: number; message: string }> {
  const rawBody = await readBoundedText(request, MAX_QUERY_BODY_BYTES);
  if (rawBody === null) {
    return {
      ok: false,
      status: 413,
      message: `El cuerpo de la consulta supera el máximo de ${MAX_QUERY_BODY_BYTES} bytes.`,
    };
  }

  const fallback = searchParamsFromUrl(url);
  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();

  if (contentType.includes('application/json')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return { ok: false, status: 400, message: 'Cuerpo JSON inválido.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, message: 'El cuerpo JSON debe ser un objeto.' };
    }
    const bodyObj = parsed as Record<string, unknown>;
    return {
      ok: true,
      params: {
        query: typeof bodyObj.q === 'string' ? bodyObj.q : fallback.query,
        limit: coerceOptionalParam(bodyObj.limit, fallback.limit),
        offset: coerceOptionalParam(bodyObj.offset, fallback.offset),
        tag: coerceOptionalParam(bodyObj.tag, fallback.tag),
        series: coerceOptionalParam(bodyObj.series, fallback.series),
      },
    };
  }

  return {
    ok: true,
    params: {
      ...fallback,
      query: rawBody.trim() || fallback.query,
    },
  };
}

export async function handleAgentSearch(request: Request): Promise<Response> {
  const method = request.method;
  const url = new URL(request.url);
  const origin = url.origin;

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: agentSearchHeaders('public, max-age=86400'),
    });
  }

  if (method !== 'GET' && method !== 'HEAD' && method !== 'QUERY') {
    return new Response('# Error\n\nMethod not allowed. Use GET or QUERY.\n', {
      status: 405,
      headers: {
        ...agentSearchHeaders('no-store'),
        Allow: 'GET, HEAD, QUERY, OPTIONS',
      },
    });
  }

  let params: RawSearchParams;
  if (method === 'QUERY') {
    const parsed = await parseQueryMethodParams(request, url);
    if (!parsed.ok) {
      return new Response(`# Search results\n\nError: ${parsed.message}\n`, {
        status: parsed.status,
        headers: agentSearchHeaders('no-store'),
      });
    }
    params = parsed.params;
  } else {
    params = searchParamsFromUrl(url);
    if (!params.query.trim()) {
      const help = formatAgentSearchHelp(origin);
      return new Response(method === 'HEAD' ? null : help, {
        status: 200,
        headers: agentSearchHeaders('public, max-age=3600'),
      });
    }
  }

  const outcome = await executeSearchQuery(url, params);
  if (!outcome.ok) {
    return new Response(`# Search results\n\nError: ${outcome.message}\n`, {
      status: outcome.status,
      headers: agentSearchHeaders('no-store'),
    });
  }

  const markdown = formatAgentSearchMarkdown(origin, outcome.data);
  return new Response(method === 'HEAD' ? null : markdown, {
    status: 200,
    headers: agentSearchHeaders('public, max-age=300'),
  });
}
