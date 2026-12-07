/**
 * Validation for the report-form Worker API.
 *
 * Hand-rolled (no Zod dependency — Workers run best with zero deps).
 * This is the authoritative contract; the frontend's payload builder
 * (src/utils/reportPayload.ts in the Astro repo) maps UI values into this
 * shape, but never duplicates these rules.
 */

export interface ReportPayload {
  problem_type: string;
  article_url?: string;
  description?: string;
  content_snippet?: string;
  evidence_url?: string;
  tech_browser?: string;
  tech_os?: string;
  reporter_email?: string;
}

// Matches the six options in ReportForm.astro's #problem-type select exactly.
export const VALID_PROBLEM_TYPES = [
  'content_factual',
  'content_source',
  'content_interpretation',
  'content_translation',
  'technical_site',
  'technical_visual',
];

const ALLOWED_KEYS = new Set<string>([
  'problem_type',
  'article_url',
  'description',
  'content_snippet',
  'evidence_url',
  'tech_browser',
  'tech_os',
  'reporter_email',
]);

// Per-field max lengths — bounds abuse (huge payloads) without constraining
// legitimate reports. Enforced on top of the handler's overall body-size cap.
const MAX_LENGTHS: Partial<Record<keyof ReportPayload, number>> = {
  article_url: 2000,
  description: 5000,
  content_snippet: 2000,
  evidence_url: 2000,
  tech_browser: 200,
  tech_os: 200,
  reporter_email: 320, // RFC 5321 max mailbox length
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function isNoticienciasHost(hostname: string): boolean {
  // Dot-boundary match: "noticiencias.com" or "*.noticiencias.com" only —
  // NOT lookalikes like "evilnoticiencias.com".
  return hostname === 'noticiencias.com' || hostname.endsWith('.noticiencias.com');
}

function parseReportUrl(value: string): { url: URL; authority: string } {
  // Validate the original authority before WHATWG normalization. The
  // Collector reads the original string with Python's urlsplit.
  const text = value.replace(/^[ \t\r\n\f\v]+|[ \t\r\n\f\v]+$/g, '');
  const authority = /^https?:\/\/([^/?#]+)/i.exec(text)?.[1];
  if (!authority || /[\p{White_Space}\p{Cc}\\]/u.test(text)) {
    throw new TypeError('Expected an absolute HTTP(S) URL');
  }

  // Python rejects authority characters that normalize into URL delimiters.
  const withoutDelimiters = authority.replace(/[@:#?]/g, '');
  if (/[/?#@:]/.test(withoutDelimiters.normalize('NFKC'))) {
    throw new TypeError('Ambiguous URL authority');
  }
  return { url: new URL(text), authority };
}

function validateOptionalString(
  data: Record<string, unknown>,
  field: keyof ReportPayload,
  label: string,
  errors: string[]
): string | undefined {
  const value = data[field];
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (typeof value !== 'string') {
    errors.push(`${label} debe ser texto`);
    return undefined;
  }
  const maxLength = MAX_LENGTHS[field];
  if (maxLength && value.length > maxLength) {
    errors.push(`${label} excede el límite de ${maxLength} caracteres`);
  }
  return value;
}

// Plan 035: 422 messages echo client input, so each echoed key or value is
// clipped and the list is capped; a hostile payload cannot inflate the reply.
const MAX_ECHO_LENGTH = 64;
const MAX_ERRORS = 5;

function clip(value: string): string {
  return value.length > MAX_ECHO_LENGTH ? `${value.slice(0, MAX_ECHO_LENGTH)}…` : value;
}

export function validateReportPayload(body: unknown): ValidationResult {
  const result = collectReportErrors(body);
  return result.valid ? result : { valid: false, errors: result.errors.slice(0, MAX_ERRORS) };
}

function checkUnknownKeys(data: Record<string, unknown>, errors: string[]): void {
  for (const key of Object.keys(data)) {
    if (!ALLOWED_KEYS.has(key)) {
      errors.push(`Campo no permitido: ${clip(key)}`);
    }
  }
}

function checkProblemType(data: Record<string, unknown>, errors: string[]): void {
  if (!data.problem_type || typeof data.problem_type !== 'string') {
    errors.push('Tipo de problema es requerido');
  } else if (!VALID_PROBLEM_TYPES.includes(data.problem_type)) {
    errors.push(`Tipo de problema inválido: ${clip(data.problem_type)}`);
  }
}

/** Optional, but when present it must point at noticiencias.com. */
function checkArticleUrl(data: Record<string, unknown>, errors: string[]): void {
  const articleUrl = validateOptionalString(data, 'article_url', 'URL del artículo', errors);
  if (articleUrl === undefined) return;
  try {
    const { url, authority } = parseReportUrl(articleUrl);
    const rawHost = authority.slice(authority.lastIndexOf('@') + 1).split(':')[0];
    if (!isNoticienciasHost(url.hostname) || !isNoticienciasHost(rawHost.toLowerCase())) {
      errors.push('URL del artículo debe ser de noticiencias.com');
    }
  } catch {
    errors.push('URL del artículo no es válida');
  }
}

/** Optional, but when present it must be an absolute HTTP(S) URL. */
function checkEvidenceUrl(data: Record<string, unknown>, errors: string[]): void {
  const evidenceUrl = validateOptionalString(data, 'evidence_url', 'URL de evidencia', errors);
  if (evidenceUrl === undefined) return;
  try {
    parseReportUrl(evidenceUrl);
  } catch {
    errors.push('URL de evidencia no es válida');
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkReporterEmail(data: Record<string, unknown>, errors: string[]): void {
  const email = validateOptionalString(data, 'reporter_email', 'Correo electrónico', errors);
  if (email !== undefined && !EMAIL_RE.test(email)) {
    errors.push('Correo electrónico no es válido');
  }
}

function collectReportErrors(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['El cuerpo de la solicitud debe ser un objeto JSON'] };
  }

  const data = body as Record<string, unknown>;
  const errors: string[] = [];

  checkUnknownKeys(data, errors);
  checkProblemType(data, errors);
  checkArticleUrl(data, errors);
  validateOptionalString(data, 'description', 'Descripción', errors);
  validateOptionalString(data, 'content_snippet', 'Fragmento de contenido', errors);
  validateOptionalString(data, 'tech_browser', 'Navegador', errors);
  validateOptionalString(data, 'tech_os', 'Sistema operativo', errors);
  checkEvidenceUrl(data, errors);
  checkReporterEmail(data, errors);

  return { valid: errors.length === 0, errors };
}
