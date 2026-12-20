import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { fetchPosts } from '~/utils/blog';
import { getPermalink, getCanonical } from '~/utils/permalinks';
import { serializePostToMarkdown } from '~/utils/markdownArticle';
import { readStaticPageMarkdown } from '~/utils/llms-static-page';
import type { Post } from '~/types';

/**
 * Backing artifact namespace for the Markdown-for-agents negotiation
 * Worker (see docs/adr/0008-markdown-for-agents.md) and MCP get_article.
 * Not linked from the site, excluded from the sitemap (astro.config.mjs)
 * and disallowed in robots.txt — this is not a second canonical URL.
 *
 * Named without a leading underscore: Astro treats `_`-prefixed
 * paths/files under src/pages/ as private and never routes them, which
 * would silently produce zero artifacts (confirmed by an empty build
 * output under the original `_markdown` name).
 *
 * Covers schema_version >= 2 posts plus institutional trust/editorial pages.
 */
const INSTITUTIONAL_PAGES: ReadonlyArray<{ slug: string; filename: string; route: string }> = [
  { slug: 'nosotros', filename: 'nosotros.md', route: '/nosotros/' },
  { slug: 'metodologia', filename: 'metodologia.md', route: '/metodologia/' },
  { slug: 'transparencia', filename: 'transparencia.md', route: '/transparencia/' },
  {
    slug: 'recursos/detector-de-hype',
    filename: 'recursos/detector-de-hype.md',
    route: '/recursos/detector-de-hype/',
  },
];

type Props =
  | { kind: 'post'; post: Post; rawBody: string }
  | { kind: 'static'; filename: string; route: string };

export const getStaticPaths: GetStaticPaths = async () => {
  const [posts, rawPosts] = await Promise.all([fetchPosts(), getCollection('posts')]);
  const eligibleIds = new Set(
    rawPosts.filter((p) => (p.data.schema_version ?? 1) >= 2).map((p) => p.id)
  );
  const bodyById = new Map(rawPosts.map((p) => [p.id, p.body ?? '']));

  const postPaths = posts
    .filter((post) => eligibleIds.has(post.id))
    .map((post) => ({
      params: { slug: post.permalink?.replace(/^\/|\/$/g, '') },
      props: { kind: 'post' as const, post, rawBody: bodyById.get(post.id) ?? '' },
    }));

  const staticPaths = INSTITUTIONAL_PAGES.map(({ slug, filename, route }) => ({
    params: { slug },
    props: { kind: 'static' as const, filename, route },
  }));

  return [...postPaths, ...staticPaths];
};

export const GET: APIRoute<Props> = async ({ props }) => {
  const output =
    props.kind === 'post'
      ? serializePostToMarkdown(
          props.post,
          props.rawBody,
          String(getCanonical(getPermalink(props.post.permalink, 'post')))
        )
      : readStaticPageMarkdown(props.filename, String(getCanonical(getPermalink(props.route))));

  return new Response(output, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
