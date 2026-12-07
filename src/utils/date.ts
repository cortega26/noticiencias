import { I18N } from 'astrowind:config';

const compactFormatter: Intl.DateTimeFormat = new Intl.DateTimeFormat(I18N?.language, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const longFormatter: Intl.DateTimeFormat = new Intl.DateTimeFormat(I18N?.language, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

export const getFormattedDate = (date: Date, variant: 'compact' | 'long' = 'compact'): string => {
  if (!date) return '';

  if (variant === 'long') return longFormatter.format(date);

  return compactFormatter.format(date);
};
