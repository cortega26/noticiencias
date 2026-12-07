import * as fs from 'node:fs';
import * as path from 'node:path';
import { stripMarkdown } from '~/utils/build-search-index';

/**
 * Plain text of a static Markdown page under src/pages, for llms-full.txt.
 *
 * Plan 036: every page llms-full.txt declares is part of its contract, so a
 * missing page fails the build instead of silently dropping its section.
 */
export function readStaticPageText(
  filename: string,
  pagesDir: string = path.join(process.cwd(), 'src', 'pages')
): string {
  const fullPath = path.join(pagesDir, filename);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`llms-full.txt: static page src/pages/${filename} is missing`);
  }
  return stripMarkdown(fs.readFileSync(fullPath, 'utf-8'));
}
