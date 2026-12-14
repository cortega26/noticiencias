import type { APIRoute, GetStaticPaths } from 'astro';

import { fetchPosts } from '~/utils/blog';
import type { Post } from '~/types';
import { buildFeed } from '~/utils/rss';
import { MIN_TOPIC_HUB_POSTS } from '~/utils/topics';

interface TagFeedProps {
  [key: string]: unknown;
  tagTitle: string;
  tagged: Post[];
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await fetchPosts();
  const postsByTag = new Map<string, TagFeedProps>();

  for (const post of posts) {
    const seenTagSlugs = new Set<string>();
    for (const tag of post.tags ?? []) {
      let entry = postsByTag.get(tag.slug);
      if (!entry) {
        entry = { tagTitle: tag.title, tagged: [] };
        postsByTag.set(tag.slug, entry);
      }
      if (seenTagSlugs.has(tag.slug)) continue;
      seenTagSlugs.add(tag.slug);
      entry.tagged.push(post);
    }
  }

  return [...postsByTag]
    .filter(([, props]) => props.tagged.length >= MIN_TOPIC_HUB_POSTS)
    .map(([slug, props]) => ({ params: { tag: slug }, props }));
};

export const GET: APIRoute<TagFeedProps> = async (context) => {
  const tagSlug = context.params.tag ?? '';
  const tagged =
    context.props?.tagged ??
    (await fetchPosts()).filter((post) => post.tags?.some((tag) => tag.slug === tagSlug));
  const tagTitle =
    context.props?.tagTitle ??
    tagged[0]?.tags?.find((tag) => tag.slug === tagSlug)?.title ??
    tagSlug;

  return buildFeed(context, {
    title: `Noticiencias — ${tagTitle}`,
    description: `Historias de Noticiencias sobre ${tagTitle}.`,
    posts: tagged,
  });
};
