import { describe, expect, it } from 'vitest';

import {
  configuredCategorySections,
  getCategoryColors,
  getConfiguredCategoryTaxonomies,
} from '../src/utils/categorySections';

describe('configured category sections', () => {
  it('keeps all 10 canonical public sections (matching backend taxonomy) available as stable taxonomies', () => {
    const taxonomies = getConfiguredCategoryTaxonomies();
    const slugs = configuredCategorySections.map((section) => section.slug);

    expect(slugs).toEqual(
      expect.arrayContaining([
        'ciencia',
        'astronomia',
        'salud',
        'tecnologia',
        'editorial',
        'fisica',
        'quimica',
        'matematica',
        'biologia',
        'arqueologia',
      ])
    );
    expect(taxonomies.editorial).toEqual({
      slug: 'editorial',
      title: 'Editorial',
    });
    expect(taxonomies.tecnologia).toEqual({
      slug: 'tecnologia',
      title: 'Tecnología',
    });
    expect(taxonomies.matematica).toEqual({
      slug: 'matematica',
      title: 'Matemática',
    });
  });

  it('returns Tailwind badge classes for every configured category', () => {
    for (const section of configuredCategorySections) {
      const color = getCategoryColors(section.slug);
      expect(color).toBe(section.color);
      expect(color).toMatch(/^bg-.* text-.* hover:/);
    }
  });

  it('returns null for an unmapped category slug', () => {
    expect(getCategoryColors('no-such-category')).toBeNull();
  });
});
