import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';

const cases = [
  [
    'tecnologia',
    '2026-08-26-por-que-tu-sensor-de-glucosa-podria-estar-revelando-mas-de-lo-que-crees',
    'Salud',
  ],
  [
    'tecnologia',
    '2026-10-05-como-una-alga-que-busca-luz-controla-el-cerebro-de-un-mamifero',
    'Biología',
  ],
  [
    'tecnologia',
    '2026-10-12-las-redes-invisibles-que-estan-revitalizando-los-bosques-lluviosos',
    'Biología',
  ],
  [
    'tecnologia',
    '2026-10-12-simulacion-de-guerra-mostro-efecto-inesperado-al-enfriar-la-tierra',
    'Ciencia',
  ],
  [
    'tecnologia',
    '2026-10-24-un-modelo-explica-una-nube-marciana-de-1-600-km-con-fisica-teorica-nunca-observada',
    'Astronomía',
  ],
  [
    'tecnologia',
    '2026-10-28-el-oceano-austral-invierte-30-anos-de-enfrescamiento-en-solo-una-decada',
    'Ciencia',
  ],
  [
    'ciencia',
    '2026-11-03-solo-uno-de-ocho-ninos-incas-sacrificados-tenia-harmina-el-ritual-no-era-uniforme',
    'Arqueología',
  ],
  ['tecnologia', '2026-12-15-el-pacifico-artico-ya-sufre-acidez-corrosiva-generalizada', 'Ciencia'],
  [
    'tecnologia',
    '2026-12-20-un-sondeo-cosmico-de-20-anos-apunta-a-grietas-en-el-modelo-del-universo',
    'Astronomía',
  ],
];

describe('editorial categorization preserves published URLs', () => {
  it.each(cases)(
    '/%s/%s/ remains at its existing canonical and reports its corrected section',
    (routePrefix, slug, section) => {
      const path = `/${routePrefix}/${slug}/`;
      const $ = load(readFileSync(join(process.cwd(), 'dist', path, 'index.html'), 'utf8'));
      expect($('link[rel="canonical"]').attr('href')).toBe(`https://noticiencias.com${path}`);
      const article = $('script[type="application/ld+json"]')
        .map((_, el) => JSON.parse($(el).text()))
        .get()
        .find((schema) => schema['@type'] === 'NewsArticle');
      expect(article.articleSection).toBe(section);
      expect(Array.isArray(article.keywords)).toBe(true);
      expect(article.keywords.length).toBeGreaterThan(0);
      expect(Array.isArray(article.citation)).toBe(true);
      expect(article.citation.length).toBeGreaterThan(0);
      expect(readFileSync(join(process.cwd(), 'dist/sitemap-0.xml'), 'utf8')).toContain(
        `https://noticiencias.com${path}`
      );
    }
  );
});

describe('thin category archives stay noindex and out of the sitemap', () => {
  const sitemap = () => readFileSync(join(process.cwd(), 'dist/sitemap-0.xml'), 'utf8');

  it.each(['fisica', 'quimica', 'editorial', 'matematica'])(
    '/categorias/%s/ emits noindex and is omitted from the sitemap',
    (slug) => {
      const path = `/categorias/${slug}/`;
      const $ = load(readFileSync(join(process.cwd(), 'dist', path, 'index.html'), 'utf8'));
      expect($('meta[name="robots"]').attr('content')).toContain('noindex');
      expect(sitemap()).not.toContain(`https://noticiencias.com${path}`);
    }
  );

  it.each(['ciencia', 'tecnologia', 'salud', 'biologia', 'astronomia', 'arqueologia'])(
    '/categorias/%s/ stays indexable and listed in the sitemap',
    (slug) => {
      const path = `/categorias/${slug}/`;
      const $ = load(readFileSync(join(process.cwd(), 'dist', path, 'index.html'), 'utf8'));
      expect($('meta[name="robots"]').attr('content')).not.toContain('noindex');
      expect(sitemap()).toContain(`https://noticiencias.com${path}`);
    }
  );
});
