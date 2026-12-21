/**
 * Validates editorial completeness for posts with schema_version >= 2.
 *
 * Schema v2 requires structured editorial enrichment fields:
 *   - summary_points (2-5 items)
 *   - glossary (≥1 item)
 *   - fact_check (≥1 item)
 *   - why_it_matters (0-3 items, no minimum — P0-06 / DEC-003)
 *   - confidence (present)
 *   - sources (≥1 item; role/doi coherence per P0-01)
 *   - evidence_subject_type / evidence_detail (P0-02)
 *   - institution / publication_status (P0-03)
 *   - reviewer_* / review_date (P0-09, optional but typed when present)
 *   - known_points / open_questions (P2-02, max 3 each)
 *   - corrected_at + correction_summary (P2-07, travel together)
 *   - requires_uncertainty_note / uncertainty_note
 *
 * Schema v1 posts are skipped — this is a progressive enforcement mechanism.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from './utils/frontmatter-parser.js';
import { globSync } from 'glob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');

/** Test seam: run the checker against a fixture repo (see tests/editorial-fields.test.ts). */
function repoRootFromArgs(argv = process.argv) {
  const flag = argv.find((arg) => arg.startsWith('--repoRoot='));
  return flag ? path.resolve(flag.slice('--repoRoot='.length)) : DEFAULT_REPO_ROOT;
}

const REPO_ROOT = repoRootFromArgs();
const CONTENT_DIR = path.resolve(REPO_ROOT, 'src/content/posts');
const MIN_SUMMARY_POINTS = 2;
const MAX_SUMMARY_POINTS = 5;
const MIN_GLOSSARY_ITEMS = 1;
const MIN_FACT_CHECK_ITEMS = 1;
const MAX_WHY_IT_MATTERS_ITEMS = 3;
const MIN_SOURCES = 1;

// Mirrors of the sealed schema enums (src/content.config.ts). Kept as data so
// the pre-publication gate and the zod schema cannot drift silently.
const EVIDENCE_SUBJECT_TYPES = new Set([
  'humans',
  'animals',
  'in_vitro',
  'computational',
  'observational',
  'experimental',
  'mixed',
  'unknown',
]);
const PUBLICATION_STATUSES = new Set(['peer_reviewed', 'preprint', 'conference', 'other']);
const SOURCE_ROLES = new Set(['primary', 'secondary']);
const DOI_PATTERN = /^10\.\d{4,}\/.+/;
// Matches unrendered inline LaTeX math (e.g. `$τ$`, `$\alpha$`, `$CO_2$`)
// without flagging normal currency values like `$500` or `$10 millones`.
const RAW_LATEX_PATTERN = /\$[^$\d\s][^$]{0,40}\$/;

function hasRawLatex(value) {
  return typeof value === 'string' && RAW_LATEX_PATTERN.test(value);
}

function isAbsoluteUrl(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isBoundedString(value, min, max) {
  return typeof value === 'string' && value.length >= min && value.length <= max;
}

function validateSourceRole(slug, source, index, errors) {
  if (typeof source !== 'object' || source === null) return false;
  if (source.role !== undefined && !SOURCE_ROLES.has(source.role)) {
    errors.push(`${slug}: sources[${index}].role inválido (${source.role})`);
  }
  return true;
}

function validateSourceDoi(slug, source, index, errors) {
  if (source.doi === undefined) return;
  if (typeof source.doi !== 'string' || !DOI_PATTERN.test(source.doi)) {
    errors.push(`${slug}: sources[${index}].doi debe tener formato 10.xxxx/...`);
  }
  if (source.role !== 'primary') {
    errors.push(`${slug}: sources[${index}] con doi debe declarar role: primary`);
  }
}

function collectEditorialDiagnostics() {
  const files = globSync('*.md', { cwd: CONTENT_DIR, absolute: true });
  const diagnostics = { errors: [], warnings: [], filesCount: files.length, v2Count: 0 };

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const { data: fm } = matter(raw);
    const slug = path.basename(filePath);

    // Only enforce for schema_version >= 2
    if (!fm.schema_version || fm.schema_version < 2) {
      continue;
    }

    diagnostics.v2Count++;

    if (hasRawLatex(fm.title)) {
      diagnostics.errors.push(`${slug}: title contiene delimitadores LaTeX sin renderizar ($...$)`);
    }
    if (hasRawLatex(fm.excerpt)) {
      diagnostics.errors.push(
        `${slug}: excerpt contiene delimitadores LaTeX sin renderizar ($...$)`
      );
    }

    // summary_points
    if (!fm.summary_points) {
      diagnostics.errors.push(`${slug}: falta summary_points (requerido para schema_version >= 2)`);
    } else if (!Array.isArray(fm.summary_points)) {
      diagnostics.errors.push(`${slug}: summary_points debe ser un array`);
    } else {
      const count = fm.summary_points.length;
      if (count < MIN_SUMMARY_POINTS || count > MAX_SUMMARY_POINTS) {
        diagnostics.errors.push(
          `${slug}: summary_points tiene ${count} ítems (mín ${MIN_SUMMARY_POINTS}, máx ${MAX_SUMMARY_POINTS})`
        );
      }
      const emptyItems = fm.summary_points.filter(
        (s) => typeof s !== 'string' || s.trim().length === 0
      );
      if (emptyItems.length > 0) {
        diagnostics.errors.push(
          `${slug}: summary_points contiene ${emptyItems.length} ítem(s) vacío(s)`
        );
      }
    }

    // glossary
    if (!fm.glossary) {
      diagnostics.errors.push(`${slug}: falta glossary (requerido para schema_version >= 2)`);
    } else if (!Array.isArray(fm.glossary)) {
      diagnostics.errors.push(`${slug}: glossary debe ser un array`);
    } else if (fm.glossary.length < MIN_GLOSSARY_ITEMS) {
      diagnostics.errors.push(
        `${slug}: glossary tiene ${fm.glossary.length} ítems (mín ${MIN_GLOSSARY_ITEMS})`
      );
    } else {
      const invalidItems = fm.glossary.filter(
        (g) =>
          typeof g !== 'object' ||
          !g.term ||
          typeof g.term !== 'string' ||
          !g.definition ||
          typeof g.definition !== 'string'
      );
      if (invalidItems.length > 0) {
        diagnostics.errors.push(
          `${slug}: glossary contiene ${invalidItems.length} ítem(s) sin term/definition válidos`
        );
      }
    }

    // fact_check
    if (!fm.fact_check) {
      diagnostics.errors.push(`${slug}: falta fact_check (requerido para schema_version >= 2)`);
    } else if (!Array.isArray(fm.fact_check)) {
      diagnostics.errors.push(`${slug}: fact_check debe ser un array`);
    } else if (fm.fact_check.length < MIN_FACT_CHECK_ITEMS) {
      diagnostics.errors.push(
        `${slug}: fact_check tiene ${fm.fact_check.length} ítems (mín ${MIN_FACT_CHECK_ITEMS})`
      );
    } else {
      const invalidItems = fm.fact_check.filter(
        (f) =>
          typeof f !== 'object' ||
          !f.label ||
          typeof f.label !== 'string' ||
          !f.status ||
          typeof f.status !== 'string'
      );
      if (invalidItems.length > 0) {
        diagnostics.errors.push(
          `${slug}: fact_check contiene ${invalidItems.length} ítem(s) sin label/status válidos`
        );
      }
    }

    // why_it_matters (P0-06 / DEC-003): 0-3 items, absence is valid.
    if (!fm.why_it_matters) {
      // No minimum: omitting an implication beats fabricating one.
    } else if (!Array.isArray(fm.why_it_matters)) {
      diagnostics.errors.push(`${slug}: why_it_matters debe ser un array`);
    } else if (fm.why_it_matters.length > MAX_WHY_IT_MATTERS_ITEMS) {
      diagnostics.errors.push(
        `${slug}: why_it_matters tiene ${fm.why_it_matters.length} ítems (máx ${MAX_WHY_IT_MATTERS_ITEMS})`
      );
    } else {
      const emptyItems = fm.why_it_matters.filter(
        (s) => typeof s !== 'string' || s.trim().length === 0
      );
      if (emptyItems.length > 0) {
        diagnostics.errors.push(
          `${slug}: why_it_matters contiene ${emptyItems.length} ítem(s) vacío(s)`
        );
      }
    }

    // confidence
    if (!fm.confidence) {
      diagnostics.errors.push(`${slug}: falta confidence (requerido para schema_version >= 2)`);
    } else if (typeof fm.confidence !== 'string') {
      diagnostics.errors.push(`${slug}: confidence debe ser un string`);
    }

    // sources
    if (!fm.sources) {
      diagnostics.errors.push(`${slug}: falta sources (requerido para schema_version >= 2)`);
    } else if (!Array.isArray(fm.sources)) {
      diagnostics.errors.push(`${slug}: sources debe ser un array`);
    } else if (fm.sources.length < MIN_SOURCES) {
      diagnostics.errors.push(
        `${slug}: sources tiene ${fm.sources.length} ítems (mín ${MIN_SOURCES})`
      );
    } else {
      const invalidItems = fm.sources.filter(
        (s) =>
          typeof s !== 'object' ||
          s === null ||
          !s.title ||
          typeof s.title !== 'string' ||
          !s.url ||
          typeof s.url !== 'string' ||
          !isAbsoluteUrl(s.url)
      );
      if (invalidItems.length > 0) {
        diagnostics.errors.push(
          `${slug}: sources contiene ${invalidItems.length} ítem(s) sin title/url válidos`
        );
      }

      // P0-01: role/doi coherence (mirrors the schema superRefine).
      fm.sources.forEach((source, index) => {
        validateSourceRole(slug, source, index, diagnostics.errors);
        validateSourceDoi(slug, source, index, diagnostics.errors);
        if (source && hasRawLatex(source.title)) {
          diagnostics.errors.push(
            `${slug}: sources[${index}].title contiene delimitadores LaTeX sin renderizar ($...$)`
          );
        }
      });

      if (!fm.sources.some((source) => source && source.role === 'primary')) {
        diagnostics.errors.push(
          `${slug}: sources debe incluir al menos una fuente con role: primary`
        );
      }
    }

    // P0-02: evidence model
    if (
      fm.evidence_subject_type !== undefined &&
      !EVIDENCE_SUBJECT_TYPES.has(fm.evidence_subject_type)
    ) {
      diagnostics.errors.push(
        `${slug}: evidence_subject_type inválido (${fm.evidence_subject_type})`
      );
    }
    if (fm.evidence_detail !== undefined && !isBoundedString(fm.evidence_detail, 1, 280)) {
      diagnostics.errors.push(`${slug}: evidence_detail debe ser string de 1-280 caracteres`);
    }

    // P0-03: institution / publication_status
    if (fm.institution !== undefined && !isBoundedString(fm.institution, 1, 160)) {
      diagnostics.errors.push(`${slug}: institution debe ser string de 1-160 caracteres`);
    }
    if (fm.publication_status !== undefined && !PUBLICATION_STATUSES.has(fm.publication_status)) {
      diagnostics.errors.push(`${slug}: publication_status inválido (${fm.publication_status})`);
    }

    // P0-09: reviewer metadata is optional but typed when present.
    if (fm.reviewer_name !== undefined && !isBoundedString(fm.reviewer_name, 1, 120)) {
      diagnostics.errors.push(`${slug}: reviewer_name debe ser string de 1-120 caracteres`);
    }
    if (fm.reviewer_role !== undefined && !isBoundedString(fm.reviewer_role, 1, 120)) {
      diagnostics.errors.push(`${slug}: reviewer_role debe ser string de 1-120 caracteres`);
    }
    if (fm.reviewer_profile_url !== undefined && !isAbsoluteUrl(fm.reviewer_profile_url)) {
      diagnostics.errors.push(`${slug}: reviewer_profile_url debe ser una URL válida`);
    }
    if (fm.review_date !== undefined && !isIsoDate(fm.review_date)) {
      diagnostics.errors.push(`${slug}: review_date debe tener formato YYYY-MM-DD`);
    }

    // P2-02: known_points / open_questions (0-3, non-empty strings)
    for (const key of ['known_points', 'open_questions']) {
      const value = fm[key];
      if (value === undefined) continue;
      if (!Array.isArray(value)) {
        diagnostics.errors.push(`${slug}: ${key} debe ser un array`);
      } else if (value.length > 3) {
        diagnostics.errors.push(`${slug}: ${key} tiene ${value.length} ítems (máx 3)`);
      } else if (value.some((item) => typeof item !== 'string' || item.trim().length === 0)) {
        diagnostics.errors.push(`${slug}: ${key} contiene ítem(s) vacío(s)`);
      }
    }

    // P2-07: corrections travel together
    if (!!fm.corrected_at !== !!fm.correction_summary) {
      diagnostics.errors.push(`${slug}: corrected_at y correction_summary deben declararse juntos`);
    }
    if (fm.corrected_at !== undefined && !isIsoDate(fm.corrected_at)) {
      diagnostics.errors.push(`${slug}: corrected_at debe tener formato YYYY-MM-DD`);
    }
    if (fm.correction_summary !== undefined && !isBoundedString(fm.correction_summary, 1, 500)) {
      diagnostics.errors.push(`${slug}: correction_summary debe ser string de 1-500 caracteres`);
    }

    // Uncertainty flags
    if (
      fm.requires_uncertainty_note !== undefined &&
      typeof fm.requires_uncertainty_note !== 'boolean'
    ) {
      diagnostics.errors.push(`${slug}: requires_uncertainty_note debe ser boolean`);
    }
    if (
      fm.uncertainty_note !== undefined &&
      (typeof fm.uncertainty_note !== 'string' || fm.uncertainty_note.trim().length === 0)
    ) {
      diagnostics.errors.push(`${slug}: uncertainty_note debe ser un string no vacío`);
    }
  }

  return diagnostics;
}

// ---------------------------------------------------------------------------
// Main (CLI entry point)
// ---------------------------------------------------------------------------

const diagnostics = collectEditorialDiagnostics();
const jsonMode = process.argv.includes('--json');
const hasErrors = diagnostics.errors.length > 0;

if (jsonMode) {
  console.log(
    JSON.stringify({
      check: 'editorial-fields',
      status: hasErrors ? 'fail' : 'pass',
      filesCount: diagnostics.filesCount,
      v2Count: diagnostics.v2Count,
      errors: diagnostics.errors.map((e) => {
        const colonIdx = e.indexOf(': ');
        return colonIdx > 0
          ? { file: e.slice(0, colonIdx), message: e.slice(colonIdx + 2) }
          : { file: '', message: e };
      }),
    })
  );
  process.exit(hasErrors ? 1 : 0);
}

if (diagnostics.v2Count === 0) {
  console.log(`[editorial-fields] No hay artículos con schema_version >= 2. Nada que validar.`);
  process.exit(0);
}

if (hasErrors) {
  console.error(
    `[editorial-fields] ${diagnostics.errors.length} error(es) en ${diagnostics.v2Count} artículo(s) v2:`
  );
  for (const error of diagnostics.errors) {
    console.error(`  ❌ ${error}`);
  }

  console.error(`\n[editorial-fields] Bloqueando build. Corrige los campos faltantes.`);
  process.exit(1);
}

console.log(`[editorial-fields] OK — ${diagnostics.v2Count} artículo(s) v2 validados sin errores.`);
