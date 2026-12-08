/**
 * Plan 036: the staleness alert measures an article's age from its
 * frontmatter, never from the file mtime (a fresh CI checkout stamps every
 * file with today's date, so an mtime-based alert could never fire).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = resolve('scripts/check-content-staleness.js');
const DAY_MS = 24 * 60 * 60 * 1000;

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString().slice(0, 10);
}

function run(root: string, args: string[] = ['--json']) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    env: { ...process.env, STALENESS_ROOT: root },
    encoding: 'utf-8',
    timeout: 30_000,
  });
}

describe('check-content-staleness', () => {
  let root: string;
  let postsDir: string;

  function writePost(name: string, frontmatter: Record<string, string>) {
    const lines = Object.entries(frontmatter).map(([k, v]) => `${k}: ${v}`);
    // Written now: the file mtime is always "today".
    writeFileSync(join(postsDir, name), ['---', ...lines, '---', '', 'Body'].join('\n'));
  }

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'noticiencias-staleness-'));
    postsDir = join(root, 'src', 'content', 'posts');
    mkdirSync(postsDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('flags a post dated 400 days ago even though its file was written today', () => {
    writePost('old.md', { title: 'Old', date: isoDaysAgo(400) });
    for (let i = 0; i < 4; i += 1) writePost(`fresh-${i}.md`, { title: 'F', date: isoDaysAgo(5) });

    const result = run(root);
    const report = JSON.parse(result.stdout);

    expect(result.status).toBe(0); // 1 of 5 stale: under the 20% ceiling
    expect(report.stale_count).toBe(1);
    expect(report.stale_articles[0].slug).toBe('old');
    expect(report.stale_articles[0].age_days).toBeGreaterThanOrEqual(399);
  });

  it('measures from review_date, then corrected_at, before the publication date', () => {
    writePost('reviewed.md', { title: 'R', date: isoDaysAgo(400), review_date: isoDaysAgo(10) });
    writePost('corrected.md', {
      title: 'C',
      date: isoDaysAgo(400),
      corrected_at: isoDaysAgo(20),
    });

    const report = JSON.parse(run(root).stdout);

    expect(report.stale_count).toBe(0);
  });

  it('fails when an article has no readable date', () => {
    writePost('undated.md', { title: 'No date' });

    const result = run(root);

    expect(result.status).toBe(1);
    expect(JSON.parse(result.stdout).unreadable_articles).toEqual(['undated']);
  });

  it('rejects an invalid threshold with exit 2', () => {
    const result = run(root, ['--threshold-days=abc']);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('invalid --threshold-days');
  });
});
