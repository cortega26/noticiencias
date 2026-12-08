#!/usr/bin/env node
/**
 * Reports Playwright tests that failed first and passed on retry (plan 039).
 *
 * CI keeps `retries: 2` so an infrastructure hiccup does not block a merge,
 * but a test that only passes on retry is a real defect waiting to happen.
 * This turns `stats.flaky` from the JSON reporter into a GitHub warning
 * annotation and a job-summary section, so it is seen instead of absorbed.
 *
 * Usage: node scripts/report-playwright-flaky.js <report.json> [...]
 * Exit: 0 after reporting (flaky tests do not fail the job), 1 when a report
 * is missing or unreadable (the suite did not produce what CI relies on).
 */
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function flakyInSpec(spec, fallbackFile) {
  const file = spec.file ?? fallbackFile ?? '';
  return (spec.tests ?? [])
    .filter((test) => test.status === 'flaky')
    .map((test) => `${file} › ${spec.title} [${test.projectName}]`);
}

function flakyInSuite(suite) {
  const own = (suite.specs ?? []).flatMap((spec) => flakyInSpec(spec, suite.file));
  const nested = (suite.suites ?? []).flatMap(flakyInSuite);
  return [...own, ...nested];
}

/** Collects "file › title [project]" for every test whose outcome is flaky. */
export function collectFlaky(report) {
  return (report.suites ?? []).flatMap(flakyInSuite);
}

function main(files) {
  if (files.length === 0) {
    console.error('Usage: report-playwright-flaky.js <report.json> [...]');
    return 1;
  }
  const flaky = [];
  for (const file of files) {
    let report;
    try {
      report = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      console.error(`[playwright-flaky] cannot read ${file}: ${error.message}`);
      return 1;
    }
    flaky.push(...collectFlaky(report));
  }

  if (flaky.length === 0) {
    console.log(`[playwright-flaky] no flaky tests in ${files.length} report(s).`);
    return 0;
  }

  console.log(
    `::warning title=Flaky Playwright tests::${flaky.length} test(s) passed only on retry`
  );
  for (const name of flaky) console.log(`  - ${name}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### Flaky Playwright tests (${flaky.length})\n\n${flaky.map((n) => `- ${n}`).join('\n')}\n`
    );
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
