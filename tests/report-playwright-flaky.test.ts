import { describe, expect, it } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { collectFlaky } from '../scripts/report-playwright-flaky.js';

const report = {
  stats: { expected: 2, flaky: 1, unexpected: 0, skipped: 0 },
  suites: [
    {
      title: 'menu.test.ts',
      file: 'menu.test.ts',
      specs: [
        {
          title: 'opens',
          file: 'menu.test.ts',
          tests: [
            { projectName: 'mobile-375', status: 'flaky' },
            { projectName: 'desktop-1280', status: 'expected' },
          ],
        },
      ],
      suites: [
        {
          title: 'nested',
          specs: [
            {
              title: 'closes',
              file: 'menu.test.ts',
              tests: [{ projectName: 'mobile-375', status: 'expected' }],
            },
          ],
        },
      ],
    },
  ],
};

const script = resolve('scripts/report-playwright-flaky.js');

describe('report-playwright-flaky (plan 039)', () => {
  it('lists only tests that passed on retry, with their project', () => {
    expect(collectFlaky(report)).toEqual(['menu.test.ts › opens [mobile-375]']);
  });

  it('annotates flaky tests without failing the job', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pw-flaky-'));
    const file = join(dir, 'e2e.json');
    writeFileSync(file, JSON.stringify(report));
    const result = spawnSync(process.execPath, [script, file], {
      encoding: 'utf8',
      env: { ...process.env, GITHUB_STEP_SUMMARY: '' },
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('::warning title=Flaky Playwright tests::1 test(s)');
  });

  it('fails when a report is missing', () => {
    const result = spawnSync(process.execPath, [script, '/nonexistent/e2e.json'], {
      encoding: 'utf8',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('cannot read');
  });
});
