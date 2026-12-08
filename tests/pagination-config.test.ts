/**
 * Plan 044 / plan 039: the blog archive paginates with the configured
 * `apps.blog.postsPerPage`, checked on the built HTML rather than by grepping
 * the route source (which a rename or refactor could satisfy while the
 * rendered page drifts).
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { load } from 'cheerio';

const root = process.cwd();
const config = loadYaml(readFileSync(resolve(root, 'src/config.yaml'), 'utf-8')) as {
  apps: { blog: { postsPerPage: number } };
};
const postsPerPage = config.apps.blog.postsPerPage;

function archiveCards(page: string): number {
  const file = resolve(root, 'dist', page, 'index.html');
  if (!existsSync(file)) {
    throw new Error(`${file} not found. Run npm run build first.`);
  }
  return load(readFileSync(file, 'utf-8'))('main article').length;
}

describe('blog archive pagination (plan 044)', () => {
  it('configures a positive page size', () => {
    expect(Number.isInteger(postsPerPage) && postsPerPage > 0).toBe(true);
  });

  it('renders exactly postsPerPage cards on a full archive page', () => {
    expect(archiveCards('blog')).toBe(postsPerPage);
    expect(archiveCards('blog/2')).toBe(postsPerPage);
  });
});
