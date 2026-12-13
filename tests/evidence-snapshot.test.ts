import fs from 'node:fs';
import path from 'node:path';

import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';

import { loadDistArticle } from './helpers/load-dist-article';

const distDir = path.join(__dirname, '..', 'dist');

describe('Phase 4 editorial identity: EvidenceSnapshot and card evidence cues', () => {
  it('renders Estado de la evidencia with knowns, open questions, and hype-detector link on richly annotated posts', () => {
    const $ = loadDistArticle(
      '2026-09-20-el-plomo-en-la-tinta-lee-los-rollos-del-vesubio-sin-abrirlos'
    );

    const snapshot = $('[data-evidence-snapshot]');
    expect(snapshot.length).toBe(1);
    expect(snapshot.find('h2').text()).toContain('Estado de la evidencia');
    expect(snapshot.text()).toContain('Tipo de evidencia');
    expect(snapshot.text()).toContain('experimento de laboratorio');
    expect(snapshot.text()).toContain('revisada por pares');
    expect(snapshot.text()).toContain('1 fuente primaria (con DOI)');
    expect(snapshot.text()).toContain('Lo que muestra el estudio');
    expect(snapshot.text()).toContain('Qué todavía no prueba');
    expect(snapshot.find('a[href="/recursos/detector-de-hype/"]').length).toBe(1);
    // Must not duplicate the TrustPanel anchor link (P0-07 invariant).
    expect(snapshot.find('a[href="#fuentes-y-limites"]').length).toBe(0);
    expect($('a[href="#fuentes-y-limites"]').length).toBe(1);
  });

  it('does not invent evidence_subject_type when frontmatter omits it', () => {
    const $ = loadDistArticle(
      '2026-02-16-un-ingrediente-inesperado-puede-hacer-el-pan-mucho-mas-saludable'
    );

    const snapshot = $('[data-evidence-snapshot]');
    expect(snapshot.length).toBe(1);
    expect(snapshot.text()).not.toContain('Tipo de evidencia');
    expect(snapshot.text()).toContain('1 fuente primaria (con DOI)');
  });

  it('surfaces detector-de-hype guidance inside TrustPanel', () => {
    const $ = loadDistArticle(
      '2026-09-20-el-plomo-en-la-tinta-lee-los-rollos-del-vesubio-sin-abrirlos'
    );

    expect($('#fuentes-y-limites a[href="/recursos/detector-de-hype/"]').length).toBe(1);
  });

  it('shows evidence signals on homepage cards without adding a lead figcaption', () => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const $ = load(html);

    expect($('ul[aria-label="Señales de evidencia"]').length).toBeGreaterThan(0);
    expect(
      $('section[aria-label="Historia principal"] figure').first().find('figcaption').length
    ).toBe(0);
  });
});
