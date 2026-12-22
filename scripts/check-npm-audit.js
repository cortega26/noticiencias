/**
 * Fail-closed npm audit gate for CI (`npm run check:audit`).
 *
 * 1. Production dependencies (`npm audit --omit=dev --audit-level=low --json`)
 *    have ZERO exceptions — any vulnerability fails immediately.
 * 2. Development dependencies (`npm audit --include=dev --json`) fail on any
 *    low+ advisory unless it appears in `DEV_AUDIT_ALLOWLIST` with a matching
 *    package name AND has not passed its explicit `expiresOn` date.
 */

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CHEERIO_DOMUTILS_REASON =
  'Dev-only cheerio@1.2.0 / cheerio-select@2.1.0 calls DomUtils.isTag, removed in domutils@4.x; production svgo is overridden to css-select@7.0.0 (domutils@4.1.2). Remove once cheerio-select supports domutils@4.';

/** @type {readonly { ghsa: string; package: string; expiresOn: string; reason: string }[]} */
export const DEV_AUDIT_ALLOWLIST = [
  {
    ghsa: 'GHSA-42h4-gpjh-8xhf',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
  {
    ghsa: 'GHSA-qx47-vpjg-465w',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
  {
    ghsa: 'GHSA-f3vc-4w2g-4762',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
  {
    ghsa: 'GHSA-5pwf-qwq7-cwxj',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
  {
    ghsa: 'GHSA-pvqx-4ghw-x6gp',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
  {
    ghsa: 'GHSA-67qx-9g9r-35qr',
    package: 'domutils',
    expiresOn: '2027-01-22',
    reason: CHEERIO_DOMUTILS_REASON,
  },
];

export function extractGhsaId(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(/GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}/i);
  return match ? match[0] : null;
}

/**
 * Evaluate an npm audit v2 JSON report against an explicit, time-bounded allowlist.
 *
 * @param {unknown} report
 * @param {{ allowlist?: typeof DEV_AUDIT_ALLOWLIST; todayIso?: string }} [options]
 */
export function evaluateAuditReport(report, options = {}) {
  const allowlist = options.allowlist ?? [];
  const todayIso = options.todayIso ?? new Date().toISOString().slice(0, 10);

  if (!report || typeof report !== 'object') {
    return {
      ok: false,
      errors: ['Malformed npm audit JSON report.'],
      allowed: [],
      staleAllowlist: [],
    };
  }

  if ('error' in report && report.error) {
    const summary = report.error.summary ?? report.error.code ?? 'Unknown npm audit error';
    return {
      ok: false,
      errors: [`npm audit failed: ${summary}`],
      allowed: [],
      staleAllowlist: [],
    };
  }

  const vulnerabilities =
    'vulnerabilities' in report &&
    report.vulnerabilities &&
    typeof report.vulnerabilities === 'object'
      ? report.vulnerabilities
      : null;

  if (!vulnerabilities) {
    return {
      ok: false,
      errors: ['npm audit JSON report missing vulnerabilities object.'],
      allowed: [],
      staleAllowlist: [],
    };
  }

  const allowByKey = new Map(allowlist.map((entry) => [`${entry.package}:${entry.ghsa}`, entry]));
  const matchedKeys = new Set();
  const errors = [];
  const allowed = [];
  let advisoryCount = 0;

  for (const [pkgName, entry] of Object.entries(vulnerabilities)) {
    const via = Array.isArray(entry?.via) ? entry.via : [];
    for (const item of via) {
      if (typeof item === 'string') {
        if (!(item in vulnerabilities)) {
          errors.push(`${pkgName}: unresolved transitive advisory reference "${item}"`);
        }
        continue;
      }

      advisoryCount += 1;
      const advisoryPkg = item?.name ?? pkgName;
      const ghsa = extractGhsaId(item?.url);
      const key = ghsa ? `${advisoryPkg}:${ghsa}` : null;
      const match = key ? allowByKey.get(key) : undefined;

      if (!match) {
        errors.push(
          `${advisoryPkg} (${item?.severity ?? 'unknown'}): ${ghsa ?? item?.url ?? 'unknown advisory'} — ${item?.title ?? 'no title'}`
        );
        continue;
      }

      if (todayIso > match.expiresOn) {
        errors.push(
          `${advisoryPkg}: allowlisted ${match.ghsa} expired on ${match.expiresOn} (today ${todayIso})`
        );
        continue;
      }

      matchedKeys.add(key);
      allowed.push({
        package: advisoryPkg,
        ghsa: match.ghsa,
        severity: item?.severity ?? 'unknown',
        expiresOn: match.expiresOn,
      });
    }
  }

  const totalReported = Object.keys(vulnerabilities).length;
  if (totalReported > 0 && advisoryCount === 0 && errors.length === 0) {
    errors.push(
      `npm audit reported ${totalReported} vulnerable package(s) without concrete advisory entries.`
    );
  }

  const staleAllowlist = allowlist
    .filter((entry) => !matchedKeys.has(`${entry.package}:${entry.ghsa}`))
    .map((entry) => `${entry.package}:${entry.ghsa}`);

  return {
    ok: errors.length === 0,
    errors,
    allowed,
    staleAllowlist,
  };
}

function runNpmAuditJson(args) {
  const result = spawnSync('npm', ['audit', ...args, '--json'], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });

  if (result.error) {
    throw new Error(`Failed to execute npm audit: ${result.error.message}`);
  }

  const stdout = (result.stdout || '').trim();
  if (!stdout) {
    const stderr = (result.stderr || '').trim();
    throw new Error(`npm audit ${args.join(' ')} produced no JSON output: ${stderr}`);
  }

  return JSON.parse(stdout);
}

function main() {
  const prodReport = runNpmAuditJson(['--omit=dev', '--audit-level=low']);
  const prodEval = evaluateAuditReport(prodReport, { allowlist: [] });
  if (!prodEval.ok) {
    console.error('[check:audit] Production dependency vulnerabilities found:');
    for (const err of prodEval.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const allReport = runNpmAuditJson(['--include=dev', '--audit-level=low']);
  const allEval = evaluateAuditReport(allReport, { allowlist: DEV_AUDIT_ALLOWLIST });

  if (!allEval.ok) {
    console.error('[check:audit] Unallowlisted or expired vulnerabilities found:');
    for (const err of allEval.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  if (allEval.allowed.length > 0) {
    console.log(
      `[check:audit] OK — 0 production vulnerabilities; ${allEval.allowed.length} allowlisted dev-only advisory(ies) active (expires ${allEval.allowed[0].expiresOn}).`
    );
  } else {
    console.log('[check:audit] OK — 0 vulnerabilities across production and development.');
  }

  if (allEval.staleAllowlist.length > 0) {
    console.log(
      `[check:audit] Note: stale allowlist entry(ies) can now be removed: ${allEval.staleAllowlist.join(', ')}`
    );
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    main();
  } catch (error) {
    console.error(`[check:audit] ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
