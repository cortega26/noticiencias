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
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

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

export async function handleSearch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawQuery = (url.searchParams.get('q') ?? '').trim();

  if (!rawQuery) {
    return errorResponse('El parámetro "q" es obligatorio.', 400);
  }
  if (rawQuery.length > MAX_QUERY_LENGTH) {
    return errorResponse(`La consulta supera el máximo de ${MAX_QUERY_LENGTH} caracteres.`, 400);
  }

  const limit = parseBoundedInt(url.searchParams.get('limit'), DEFAULT_LIMIT, 1, MAX_LIMIT);
  if (limit === null) {
    return errorResponse(`El parámetro "limit" debe estar entre 1 y ${MAX_LIMIT}.`, 400);
  }

  const offset = parseBoundedInt(url.searchParams.get('offset'), 0, 0, 10_000);
  if (offset === null) {
    return errorResponse('El parámetro "offset" debe ser un entero no negativo.', 400);
  }

  const tagFilter = (url.searchParams.get('tag') ?? '').trim() || null;
  const seriesFilter = (url.searchParams.get('series') ?? '').trim() || null;

  let parsed: ParsedIndex;
  try {
    parsed = await loadIndex(url);
  } catch (error) {
    console.error('[search] failed to load origin search index', error);
    return errorResponse('El índice de búsqueda no está disponible temporalmente.', 503);
  }

  const terms = tokenizeQuery(rawQuery);
  const allHits = queryParsedIndex(parsed, terms, tagFilter, seriesFilter);
  const results = allHits.slice(offset, offset + limit);

  return new Response(
    JSON.stringify({
      query: rawQuery,
      total: allHits.length,
      limit,
      offset,
      results,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        ...corsHeaders(),
      },
    }
  );
}
