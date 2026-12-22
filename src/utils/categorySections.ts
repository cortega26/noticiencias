export type { CategorySection } from './taxonomy-copy';
export {
  configuredCategorySections,
  getCategorySection,
  getCategoryColors,
  getConfiguredCategoryTaxonomies,
} from './taxonomy-copy';

/** Minimum posts required before a category archive is indexed and listed in the sitemap. */
export const MIN_INDEXABLE_CATEGORY_POSTS = 4;

// Copy lives in the interim taxonomy-copy module until the publication
// contract carries the field (DEC-023/LAW-F1). This file delegates;
// exports stable (no importer changes).
