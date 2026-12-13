import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { pruneUnusedDistImages } from '../src/integration/pruneUnusedDistImages';

const tempDirs: string[] = [];

function makeTempDist(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'noticiencias-prune-dist-'));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, '_astro'), { recursive: true });
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('pruneUnusedDistImages', () => {
  it('removes unreferenced raster images while keeping referenced images and non-raster assets', () => {
    const distDir = makeTempDist();
    const astroDir = path.join(distDir, '_astro');

    fs.writeFileSync(path.join(astroDir, 'hero.abc_1.avif'), Buffer.alloc(1024));
    fs.writeFileSync(path.join(astroDir, 'hero.abc_fallback.webp'), Buffer.alloc(2048));
    fs.writeFileSync(path.join(astroDir, 'og.xyz.jpg'), Buffer.alloc(1500));
    fs.writeFileSync(path.join(astroDir, 'raw-source.abc.png'), Buffer.alloc(50_000));
    fs.writeFileSync(path.join(astroDir, 'orphan.def.webp'), Buffer.alloc(20_000));
    fs.writeFileSync(path.join(astroDir, 'bundle.123.js'), 'console.log("ok");');
    fs.writeFileSync(path.join(astroDir, 'styles.123.css'), 'body{color:#000}');
    fs.writeFileSync(path.join(astroDir, 'font.123.woff2'), Buffer.alloc(512));

    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<picture><source srcset="/_astro/hero.abc_1.avif 900w"><img src="/_astro/hero.abc_fallback.webp"></picture>' +
        '<meta property="og:image" content="https://noticiencias.com/_astro/og.xyz.jpg">'
    );

    const result = pruneUnusedDistImages(distDir);

    expect(result.removedFiles.sort()).toEqual(['orphan.def.webp', 'raw-source.abc.png']);
    expect(result.reclaimedBytes).toBe(70_000);
    expect(fs.existsSync(path.join(astroDir, 'raw-source.abc.png'))).toBe(false);
    expect(fs.existsSync(path.join(astroDir, 'orphan.def.webp'))).toBe(false);
    expect(fs.existsSync(path.join(astroDir, 'hero.abc_1.avif'))).toBe(true);
    expect(fs.existsSync(path.join(astroDir, 'hero.abc_fallback.webp'))).toBe(true);
    expect(fs.existsSync(path.join(astroDir, 'og.xyz.jpg'))).toBe(true);
    expect(fs.existsSync(path.join(astroDir, 'bundle.123.js'))).toBe(true);
    expect(fs.existsSync(path.join(astroDir, 'styles.123.css'))).toBe(true);
    expect(fs.existsSync(path.join(astroDir, 'font.123.woff2'))).toBe(true);
  });

  it('fails closed without deleting files when no /_astro/ references exist in dist', () => {
    const distDir = makeTempDist();
    const astroDir = path.join(distDir, '_astro');
    fs.writeFileSync(path.join(astroDir, 'raw-source.abc.png'), Buffer.alloc(4096));
    fs.writeFileSync(path.join(distDir, 'index.html'), '<html><body>empty</body></html>');

    const result = pruneUnusedDistImages(distDir);

    expect(result.removedFiles).toEqual([]);
    expect(fs.existsSync(path.join(astroDir, 'raw-source.abc.png'))).toBe(true);
  });
});
