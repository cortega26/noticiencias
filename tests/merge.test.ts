import { describe, expect, it } from 'vitest';
import { deepMerge } from '../src/utils/merge';

describe('deepMerge', () => {
  it('merges nested plain objects while ignoring undefined overrides', () => {
    const merged = deepMerge(
      {
        title: 'Default',
        robots: { index: true, follow: true },
        openGraph: { type: 'website', images: [{ url: 'a.jpg' }] },
      },
      {
        title: undefined,
        robots: { index: false },
        openGraph: { images: [] },
      }
    );

    expect(merged).toEqual({
      title: 'Default',
      robots: { index: false, follow: true },
      openGraph: { type: 'website', images: [] },
    });
  });

  it('ignores prototype-pollution keys', () => {
    const payload = JSON.parse('{"__proto__":{"polluted":true},"safe":1}');
    const merged = deepMerge({ safe: 0 }, payload);
    expect(merged.safe).toBe(1);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
