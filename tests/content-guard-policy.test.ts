import { describe, expect, it } from 'vitest';
import { editorialOnly, temporaryProbesOnly } from '../scripts/content-guard-policy.js';

describe('Content Guard', () => {
  const post = 'src/content/posts/2026-12-31-news.md';
  it('isolates only editorial changes', () => {
    expect(editorialOnly([post, 'src/assets/images/news.jpg'])).toBe(true);
    expect(editorialOnly([])).toBe(false);
    for (const file of [
      'workers/package-lock.json',
      'package.json',
      'src/content/posts/story.mdx',
      'src/assets/images/logo.svg',
      '.github/workflows/content-guard.yml',
    ]) {
      expect(editorialOnly([post, file])).toBe(false);
    }
  });

  const report = (...codes: number[]) =>
    [
      '| 🚫 Errors     | ' + codes.length + '     |',
      ...codes.map(
        (code) => '* [' + code + '] [https://example.org/](https://example.org/) | Failed'
      ),
    ].join('\n');
  it('warns only when every external probe is inconclusive', () => {
    expect(temporaryProbesOnly(report(403, 429, 503))).toBe(true);
    for (const code of [400, 404, 410]) expect(temporaryProbesOnly(report(503, code))).toBe(false);
    expect(temporaryProbesOnly(report(403).replace('https:', 'file:'))).toBe(false);
    expect(temporaryProbesOnly(report(403).replace('1', '2'))).toBe(false);
    expect(temporaryProbesOnly('')).toBe(false);
  });
});
