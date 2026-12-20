import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readStaticPageMarkdown, readStaticPageText } from '~/utils/llms-static-page';

describe('readStaticPageText (plan 036)', () => {
  let pagesDir: string;

  beforeEach(() => {
    pagesDir = mkdtempSync(join(tmpdir(), 'noticiencias-pages-'));
  });

  afterEach(() => {
    rmSync(pagesDir, { recursive: true, force: true });
  });

  it('returns the page as plain text', () => {
    writeFileSync(join(pagesDir, 'nosotros.md'), '# Nosotros\n\nSomos **Noticiencias**.\n');

    const text = readStaticPageText('nosotros.md', pagesDir);

    expect(text).toContain('Somos Noticiencias');
    expect(text).not.toContain('**');
  });

  it('fails the build, naming the page, when a declared page is missing', () => {
    expect(() => readStaticPageText('metodologia.md', pagesDir)).toThrow(
      'llms-full.txt: static page src/pages/metodologia.md is missing'
    );
  });

  it('renders clean Markdown with title, canonical URL, and summary for /llm-md/', () => {
    writeFileSync(
      join(pagesDir, 'metodologia.md'),
      "---\ntitle: 'Metodología Editorial'\nexcerpt: 'Cómo verificamos.'\nlayout: ../layouts/MarkdownLayout.astro\n---\n\n## Proceso\n\nUsamos **fuentes**.\n"
    );

    const md = readStaticPageMarkdown(
      'metodologia.md',
      'https://noticiencias.com/metodologia/',
      pagesDir
    );

    expect(md).toContain('# Metodología Editorial');
    expect(md).toContain('URL: https://noticiencias.com/metodologia/');
    expect(md).toContain('> Cómo verificamos.');
    expect(md).toContain('## Proceso\n\nUsamos **fuentes**.');
    expect(md).not.toContain('MarkdownLayout.astro');
  });
});
