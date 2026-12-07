import { describe, expect, it, vi } from 'vitest';

vi.mock('astrowind:config', () => ({
  I18N: { language: 'es' },
}));

import { getFormattedDate } from '../src/utils/date';

describe('getFormattedDate', () => {
  it('returns an empty string for a falsy date', () => {
    expect(getFormattedDate(undefined as unknown as Date)).toBe('');
  });

  it('formats the default (compact) variant', () => {
    const result = getFormattedDate(new Date('2026-01-15T00:00:00Z'));
    expect(result).toContain('2026');
  });

  it('formats the long variant', () => {
    const result = getFormattedDate(new Date('2026-01-15T00:00:00Z'), 'long');
    expect(result).toContain('2026');
    expect(result.length).toBeGreaterThan(
      getFormattedDate(new Date('2026-01-15T00:00:00Z')).length
    );
  });
});
