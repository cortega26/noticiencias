import { describe, expect, it } from 'vitest';
import { loadDistArticle } from './helpers/load-dist-article';

describe('rendered image attribution', () => {
  it('labels a CC0 dedication and links the image source', () => {
    const $ = loadDistArticle(
      '2026-10-14-ia-crea-proteasas-desde-cero-conservando-solo-el-nucleo-catalitico'
    );
    const caption = $('figcaption').first();
    expect(
      caption
        .find('a')
        .map((_, a) => $(a).attr('href'))
        .get()
    ).toContain('https://www.rcsb.org/structure/9YNM');
    const dedication = caption.find('a[href="https://creativecommons.org/publicdomain/zero/1.0/"]');
    expect(dedication.text().trim()).toBe('Dedicación CC0');
    expect(dedication.attr('rel')).toBeUndefined();
  });

  it('keeps the license relation for CC BY images', () => {
    const $ = loadDistArticle(
      '2026-10-27-por-que-una-mujer-de-30-000-anos-obliga-a-reescribir-la-historia-genetica-de-europa'
    );
    const license = $('figcaption')
      .first()
      .find('a[href="https://creativecommons.org/licenses/by/4.0/"]');
    expect(license.text().trim()).toBe('Licencia');
    expect(license.attr('rel')).toContain('license');
  });
});
