import { describe, expect, it } from 'vitest';
import { getReadingStats } from '../src/utils/reading-stats';

describe('getReadingStats (plan 038)', () => {
  it('counts prose words and rounds the minutes up', () => {
    const stats = getReadingStats('palabra '.repeat(450));
    expect(stats.words).toBe(450);
    expect(stats.minutes).toBe(3);
  });

  it('ignores Markdown syntax, link targets and code blocks', () => {
    const body = [
      '## Título',
      'Texto con [un enlace](https://example.com/una/ruta/larga) y **énfasis**.',
      '```js',
      'const ignorado = true;',
      '```',
    ].join('\n');
    expect(getReadingStats(body).words).toBe(7);
  });

  it('returns zero for an empty or missing body, so the UI hides it', () => {
    expect(getReadingStats('')).toEqual({ minutes: 0, words: 0 });
    expect(getReadingStats(undefined)).toEqual({ minutes: 0, words: 0 });
  });
});
