import { cleanSlug } from './permalinks';
import { getSeriesDescription } from './taxonomy-copy';
import type { Post } from '~/types';

export interface SeriesDossier {
  name: string;
  slug: string;
  description: string;
  count: number;
  latestDate: Date;
  /** Earliest post in the series: the "empieza aquí" starting point. */
  firstPost: Post;
  /** Series posts in reading order (oldest → newest). */
  posts: Post[];
}

// Series copy lives in the interim taxonomy-copy module until the
// publication contract carries a `series_description` field (LAW-F1 sealed;
// see DEC-023). This file delegates to getSeriesDescription; exports stable.

function byOldest(a: Post, b: Post): number {
  return a.publishDate.valueOf() - b.publishDate.valueOf();
}

export interface SeriesNavigation {
  name: string;
  slug: string;
  part: number;
  total: number;
  prev?: Pick<Post, 'title' | 'permalink'>;
  next?: Pick<Post, 'title' | 'permalink'>;
}

export function buildSeriesNavMap(posts: Post[]): Map<string, SeriesNavigation> {
  const navById = new Map<string, SeriesNavigation>();
  for (const dossier of buildSeriesDossiers(posts)) {
    const total = dossier.posts.length;
    dossier.posts.forEach((post, index) => {
      const prevPost = index > 0 ? dossier.posts[index - 1] : undefined;
      const nextPost = index < total - 1 ? dossier.posts[index + 1] : undefined;
      navById.set(post.id, {
        name: dossier.name,
        slug: dossier.slug,
        part: index + 1,
        total,
        prev: prevPost ? { title: prevPost.title, permalink: prevPost.permalink } : undefined,
        next: nextPost ? { title: nextPost.title, permalink: nextPost.permalink } : undefined,
      });
    });
  }
  return navById;
}

export function buildSeriesDossiers(posts: Post[]): SeriesDossier[] {
  const grouped = new Map<string, Post[]>();

  for (const post of posts) {
    if (!post.series) continue;
    const group = grouped.get(post.series);
    if (group) group.push(post);
    else grouped.set(post.series, [post]);
  }

  return [...grouped.entries()]
    .map(([name, seriesPosts]) => {
      const ordered = [...seriesPosts].sort(byOldest);
      return {
        name,
        slug: cleanSlug(name),
        description: getSeriesDescription(name),
        count: ordered.length,
        latestDate: ordered[ordered.length - 1].publishDate,
        firstPost: ordered[0],
        posts: ordered,
      };
    })
    .sort(
      (a, b) =>
        b.count - a.count ||
        b.latestDate.valueOf() - a.latestDate.valueOf() ||
        a.name.localeCompare(b.name, 'es')
    );
}
