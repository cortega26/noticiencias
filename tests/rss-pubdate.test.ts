import { describe, expect, it } from 'vitest';

import { parseGitAddedDates, resolveFeedPubDate } from '../src/utils/rss-dates';

describe('RSS site publication pubDate resolution', () => {
  it('parses git log --diff-filter=A output into normalized post keys', () => {
    const raw = [
      'COMMIT 2026-12-07T09:10:25-03:00',
      '',
      'src/content/posts/2026-11-16-dengue.md',
      'COMMIT 2026-12-06T21:54:18-03:00',
      '',
      'src/content/posts/2026-11-10-obesidad.md',
      'src/content/posts/refinery_manifest.json',
    ].join('\n');

    const map = parseGitAddedDates(raw);
    expect(map.size).toBe(2);
    expect(map.get('2026-11-16-dengue')?.toISOString()).toBe('2026-12-07T12:10:25.000Z');
    expect(map.get('2026-11-10-obesidad')?.toISOString()).toBe('2026-12-07T00:54:18.000Z');
  });

  it('uses git site-publication date when newer than frontmatter paper date', () => {
    const gitDates = new Map([['2026-11-16-dengue', new Date('2026-12-07T12:10:25.000Z')]]);
    const resolved = resolveFeedPubDate(
      { id: '2026-11-16-dengue.md', publishDate: new Date('2026-11-16T00:00:00.000Z') },
      gitDates
    );
    expect(resolved.toISOString()).toBe('2026-12-07T12:10:25.000Z');
  });

  it('falls back to frontmatter publishDate when git history has no newer date', () => {
    const gitDates = new Map([['2026-12-04-bacterias', new Date('2026-12-03T10:00:00.000Z')]]);
    const fallback = resolveFeedPubDate(
      { id: '2026-12-04-bacterias', publishDate: new Date('2026-12-04T00:00:00.000Z') },
      gitDates
    );
    expect(fallback.toISOString()).toBe('2026-12-04T00:00:00.000Z');

    const missing = resolveFeedPubDate(
      { id: '2026-12-07-untracked', publishDate: new Date('2026-12-07T00:00:00.000Z') },
      gitDates
    );
    expect(missing.toISOString()).toBe('2026-12-07T00:00:00.000Z');
  });
});
