#!/usr/bin/env node
/**
 * pre-publish-gate.js
 *
 * Publication gate: runs all content validation checks before build.
 * If any check fails, collects diagnostics, notifies backend, and blocks deployment.
 *
 * Usage:
 *   node scripts/pre-publish-gate.js
 *
 * This is the CI entry point called before npm run build in deploy.yml.
 * It aggregates diagnostics from all checks and optionally notifies the backend.
 */

import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

// ---------------------------------------------------------------------------
// Checks to run (in order, fail-fast)
// ---------------------------------------------------------------------------

const CHECKS = [
  { name: 'frontmatter-dates', script: 'check-frontmatter-dates.js', label: 'Frontmatter dates' },
  { name: 'hero-images', script: 'check-hero-images.js', label: 'Hero images' },
  { name: 'image-alt', script: 'check-image-alt.js', label: 'Image alt text' },
  {
    name: 'image-attributions',
    script: 'check-image-attributions.js',
    label: 'Image attributions',
  },
  { name: 'slug-quality', script: 'check-slug-quality.js', label: 'Slug quality' },
  { name: 'image-extensions', script: 'check-image-file-extensions.js', label: 'Image extensions' },
  { name: 'content-quality', script: 'check-content-quality.js', label: 'Content quality' },
  { name: 'tags', script: 'check-tags.js', label: 'Tag taxonomy' },
  { name: 'editorial-fields', script: 'check-editorial-fields.js', label: 'Editorial fields' },
];

function runSubprocessCheck(check) {
  const scriptPath = resolve(__dirname, check.script);
  return spawnSync('node', [scriptPath, '--json'], {
    cwd: REPO_ROOT,
    timeout: 30000,
    encoding: 'utf-8',
  });
}

export function runPrePublishChecks(checks, { runCheck }) {
  const diagnostics = [];
  let hasFailures = false;

  for (const check of checks) {
    try {
      const result = runCheck(check);

      if (result.error) {
        diagnostics.push({
          check: check.name,
          status: 'error',
          filesCount: 0,
          errors: [{ file: '', message: `Script error: ${result.error.message}` }],
        });
        hasFailures = true;
        continue;
      }

      let parsed;
      const stdout = String(result.stdout ?? '').trim();
      try {
        parsed = JSON.parse(stdout);
      } catch {
        diagnostics.push({
          check: check.name,
          status: 'error',
          filesCount: 0,
          errors: [{ file: '', message: `Failed to parse output: ${stdout.slice(0, 200)}` }],
        });
        hasFailures = true;
        continue;
      }

      if (parsed?.status === 'fail') {
        // Keep the producer's file-level errors even on a nonzero exit.
        diagnostics.push(parsed);
        hasFailures = true;
      } else if (
        result.status === 0 &&
        !result.signal &&
        (parsed?.status === 'pass' || parsed?.status === 'warning')
      ) {
        diagnostics.push(parsed);
      } else {
        const reason = result.signal || `exit ${result.status}`;
        diagnostics.push({
          check: check.name,
          status: 'error',
          filesCount: 0,
          errors: [{ file: '', message: `Invalid check result (${reason})` }],
        });
        hasFailures = true;
      }
    } catch (err) {
      diagnostics.push({
        check: check.name,
        status: 'error',
        filesCount: 0,
        errors: [{ file: '', message: `Unexpected error: ${err.message}` }],
      });
      hasFailures = true;
    }
  }

  return { diagnostics, hasFailures };
}

function writeDiagnostics(diagnostics) {
  // Write aggregated diagnostics for backend notification.
  const dataDir = resolve(REPO_ROOT, 'data');
  try {
    mkdirSync(dataDir, { recursive: true });
  } catch {
    // Directory already exists
  }

  const payloadPath = resolve(dataDir, 'pre-publish-diagnostics.json');
  writeFileSync(payloadPath, JSON.stringify(diagnostics, null, 2));
  return payloadPath;
}

function logCheckResults(diagnostics) {
  console.log(`\n[pre-publish-gate] Ran ${CHECKS.length} checks:`);
  for (const d of diagnostics) {
    const icon = d.status === 'pass' ? '✅' : d.status === 'warning' ? '⚠️' : '❌';
    const errorCount = d.errors ? d.errors.length : 0;
    const detail = d.status === 'pass' ? '' : ` (${errorCount} issue(s))`;
    console.log(`  ${icon} ${d.check}${detail}`);
  }
}

function notifyBackend(payloadPath) {
  const webhookUrl = process.env.BACKEND_WEBHOOK_URL;
  if (!webhookUrl) return;

  console.log(`[pre-publish-gate] Notifying backend at ${webhookUrl}...`);
  spawnSync(
    'node',
    [resolve(__dirname, 'backend-notify.js'), '--status=fail', `--payload-file=${payloadPath}`],
    {
      cwd: REPO_ROOT,
      timeout: 15000,
      encoding: 'utf-8',
      stdio: 'inherit',
    }
  );
}

function main() {
  const { diagnostics, hasFailures } = runPrePublishChecks(CHECKS, {
    runCheck: runSubprocessCheck,
  });
  const payloadPath = writeDiagnostics(diagnostics);
  logCheckResults(diagnostics);

  if (hasFailures) {
    console.error(`\n[pre-publish-gate] GATE FAILED — blocking deployment.`);
    console.error(`[pre-publish-gate] Diagnostics written to: ${payloadPath}`);
    notifyBackend(payloadPath);
    process.exit(1);
  }

  console.log(`\n[pre-publish-gate] ALL CHECKS PASSED — proceeding to build.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
