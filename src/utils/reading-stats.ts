import getReadingTime from 'reading-time';
import { stripMarkdown } from './build-search-index';

export interface ReadingStats {
  /** Whole minutes, rounded up; 0 for an empty body (the UI then hides it). */
  minutes: number;
  words: number;
}

/**
 * Reading time and word count from a post's raw Markdown body (plan 038).
 *
 * Computed during normalization rather than as a remark plugin: Astro 7 renders
 * Markdown with Sätteri, which does not run `markdown.remarkPlugins`, and
 * switching the whole site to the unified processor only for this would change
 * every article's rendering pipeline.
 */
export function getReadingStats(body: string | undefined): ReadingStats {
  const stats = getReadingTime(stripMarkdown(body ?? ''));
  return { minutes: Math.ceil(stats.minutes), words: stats.words };
}
