import * as fs from 'node:fs';
import * as path from 'node:path';
import { stripMarkdown } from '~/utils/build-search-index';

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

function readFrontmatterScalar(frontmatter: string, key: string): string | null {
  const prefix = `${key}:`;
  for (const line of frontmatter.split(/\r?\n/)) {
    if (!line.startsWith(prefix)) continue;
    const raw = line.slice(prefix.length).trim();
    if ((raw.startsWith("'") && raw.endsWith("'")) || (raw.startsWith('"') && raw.endsWith('"'))) {
      return raw.slice(1, -1).trim();
    }
    return raw || null;
  }
  return null;
}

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

/**
 * Clean Markdown representation of a static Markdown page under src/pages,
 * for Accept: text/markdown negotiation and MCP get_article under /llm-md/.
 */
export function readStaticPageMarkdown(
  filename: string,
  canonicalUrl: string,
  pagesDir: string = path.join(process.cwd(), 'src', 'pages')
): string {
  const fullPath = path.join(pagesDir, filename);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`llm-md: static page src/pages/${filename} is missing`);
  }
  const raw = fs.readFileSync(fullPath, 'utf-8');
  const match = raw.match(FRONTMATTER_RE);
  const frontmatter = match ? match[1] : '';
  const body = (match ? raw.slice(match[0].length) : raw).trim();

  const title = readFrontmatterScalar(frontmatter, 'title') ?? filename.replace(/\.md$/, '');
  const summary =
    readFrontmatterScalar(frontmatter, 'excerpt') ??
    readFrontmatterScalar(frontmatter, 'description');

  const lines = [`# ${title}`, '', `URL: ${canonicalUrl}`];
  if (summary) {
    lines.push('', `> ${summary}`);
  }
  if (body) {
    lines.push('', body);
  }
  return `${lines.join('\n')}\n`;
}
