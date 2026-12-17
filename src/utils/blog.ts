import type { Page, PaginateFunction } from 'astro';
import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Post, Taxonomy } from '~/types';
import { APP_BLOG } from 'astrowind:config';
import {
  cleanSlug,
  trimSlash,
  POST_PERMALINK_PATTERN,
  CATEGORY_BASE,
  TAG_BASE,
} from './permalinks';
import { getConfiguredCategoryTaxonomies } from './categorySections';
import { getRelatedTopics } from './hub';
import { MIN_TOPIC_HUB_POSTS } from './topics';
import { getReadingStats } from './reading-stats';
import { resolveSourcePublisher, resolveSourceTitle } from './source-publisher';
import { evidenceLabels, publicationChipLabels } from './evidence-labels';
import { loadPostGitAddedDates, resolveFeedPubDate } from './rss-dates';

const generatePermalink = async ({
  id,
  slug,
  publishDate,
  category,
}: {
  id: string;
  slug: string;
  publishDate: Date;
  category: string | undefined;
}) => {
  const year = String(publishDate.getUTCFullYear()).padStart(4, '0');
  const month = String(publishDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(publishDate.getUTCDate()).padStart(2, '0');
  const hour = String(publishDate.getUTCHours()).padStart(2, '0');
  const minute = String(publishDate.getUTCMinutes()).padStart(2, '0');
  const second = String(publishDate.getUTCSeconds()).padStart(2, '0');

  const permalink = POST_PERMALINK_PATTERN.replace('%slug%', slug)
    .replace('%id%', id)
    .replace('%category%', category ?? '')
    .replace('%year%', year)
    .replace('%month%', month)
    .replace('%day%', day)
    .replace('%hour%', hour)
    .replace('%minute%', minute)
    .replace('%second%', second);

  return permalink
    .split('/')
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');
};

export const resolvePostPermalink = async (post: CollectionEntry<'posts'>): Promise<string> => {
  const { id, data } = post;
  const rawCategories = Array.isArray(data.categories) ? data.categories : [];
  const rawCategory = rawCategories.length > 0 ? rawCategories[0] : undefined;
  // Astro 6 glob() loader does not expose slug; derive from id
  const effectiveSlug = id.replace(/\.(md|mdx)$/, '');
  const slug = cleanSlug(effectiveSlug);
  const publishDate = new Date(data.date ?? new Date());
  const category = rawCategory ? cleanSlug(rawCategory) : undefined;

  if (data.permalink) {
    return trimSlash(data.permalink);
  }
  return await generatePermalink({ id, slug, publishDate, category });
};

const getNormalizedPost = async (post: CollectionEntry<'posts'>): Promise<Post> => {
  const { id, data } = post;
  // Astro 6 glob() loader does not expose slug; derive from id
  const effectiveSlug = id.replace(/\.(md|mdx)$/, '');
  const { Content } = await render(post);
  const readingStats = getReadingStats(post.body);

  const {
    date: rawPublishDate = new Date(),
    title,
    excerpt,
    image,
    image_alt,
    categories: rawCategories = [],
    tags: rawTags = [],
    author,
    series,
    summary_points,
    uncertainty_note,
    glossary,
    why_it_matters,
    fact_check,
    sources,
    confidence,
    evidence_subject_type,
    evidence_detail,
    institution,
    publication_status,
    reviewer_name,
    reviewer_role,
    reviewer_profile_url,
    review_date,
    known_points,
    open_questions,
    corrected_at,
    correction_summary,
    featured,
    featured_rank,
    investigation,
    editorial_score,
    review_status,
    translation_method,
    source_url,
    refinery_id,
    requires_uncertainty_note,
  } = data;

  const rawCategory = undefined; // Schema does not have category
  const rawUpdateDate = corrected_at; // The schema's explicit revision date is corrected_at

  // FAIL-CLOSED: Critical Data Integrity Check
  if (!title) {
    throw new Error(`CRITICAL: Post ${id} has no title. Build aborted to prevent corrupt content.`);
  }

  const slug = cleanSlug(effectiveSlug); // cleanSlug(rawSlug.split('/').pop());
  if (!slug) {
    throw new Error(`CRITICAL: Post ${id} resulted in empty slug. Original: ${effectiveSlug}`);
  }
  const publishDate = new Date(rawPublishDate);
  const updateDate = rawUpdateDate ? new Date(rawUpdateDate) : undefined;

  const metadata = {};

  // Use rawCategory if exists, otherwise use first item from rawCategories
  const categoryString =
    rawCategory ??
    (Array.isArray(rawCategories) && rawCategories.length > 0 ? rawCategories[0] : undefined);

  const category = categoryString
    ? {
        slug: cleanSlug(categoryString),
        title: categoryString,
      }
    : undefined;

  const tags = Array.isArray(rawTags)
    ? rawTags.map((tag: string) => ({
        slug: cleanSlug(tag).toLowerCase(),
        title: tag,
      }))
    : [];

  // Plan 017 step 3: resolve layout-owned fallbacks once at normalization so
  // PostLayout reads fields instead of re-deriving them per render. Logic is
  // copied verbatim from PostLayout (displayAuthor regex, sourceFallback,
  // evidenceChips unknown/other suppression).
  const displayAuthor = /noticiencias\s+ai/i.test(author ?? '')
    ? 'Equipo Noticiencias'
    : author || 'Noticiencias';
  const isNoticienciasAi = /noticiencias\s+ai/i.test(author ?? '');
  // Upstream JSON-LD author typing: house/desk bylines render as Organization.
  const institutionalAuthor = ['Equipo Noticiencias', 'Noticiencias', 'Equipo Editorial'].includes(
    displayAuthor
  );
  const sourcePublisher = resolveSourcePublisher({ source_url });
  const sourceFallback =
    sources?.length || !source_url
      ? sources
      : [
          {
            title: resolveSourceTitle({ source_url }),
            url: source_url,
          },
        ];

  // P1-04: methodology chips (max 3). Unknown/other carry no information and
  // are omitted; legacy posts without evidence data render no chips.
  const evidenceChips: string[] = [
    ...(evidence_subject_type && evidence_subject_type !== 'unknown'
      ? [`Evidencia: ${evidenceLabels[evidence_subject_type]}`]
      : []),
    ...(publication_status && publication_status !== 'other'
      ? [publicationChipLabels[publication_status]]
      : []),
    ...(sourceFallback?.some((source) => source.role === 'primary') ? ['Fuente primaria'] : []),
  ].slice(0, 3);

  return {
    id: id,
    slug: slug,
    permalink: await resolvePostPermalink(post),

    publishDate: publishDate,
    updateDate: updateDate,

    title: title,
    excerpt: excerpt,
    image: image,
    image_alt: image_alt,

    category: category,
    tags: tags,
    author: author,
    series: series,
    summary_points,
    uncertainty_note,
    glossary,
    why_it_matters,
    fact_check,
    sources,
    confidence,
    evidence_subject_type,
    evidence_detail,
    institution,
    publication_status,
    reviewer_name,
    reviewer_role,
    reviewer_profile_url,
    review_date,
    known_points,
    open_questions,
    corrected_at,
    correction_summary,
    featured,
    featured_rank,
    investigation,
    editorial_score,
    review_status,
    translation_method,
    source_url,
    refinery_id,
    requires_uncertainty_note,

    metadata,

    displayAuthor,
    isNoticienciasAi,
    institutionalAuthor,
    sourcePublisher,
    sourceFallback,
    evidenceChips,

    Content: Content,
    // or 'content' in case you consume from API

    readingTime: readingStats.minutes,
    wordCount: readingStats.words,
  };
};

/** Bound the MDX render fan-out (plan 013): sequential chunks keep memory
 *  flat while preserving input order exactly (concat order == map order). */
const NORMALIZE_CHUNK_SIZE = 16;

/** Posts sharing this many identical git-add timestamps come from one
 *  bulk-import commit (e.g. the 2026-05-24 migration), not individual
 *  publications. */
const BULK_IMPORT_MIN_POSTS = 5;

const load = async function (): Promise<Post[]> {
  const posts = await getCollection('posts');
  const normalizedPosts: Post[] = [];
  for (let i = 0; i < posts.length; i += NORMALIZE_CHUNK_SIZE) {
    const chunk = await Promise.all(
      posts.slice(i, i + NORMALIZE_CHUNK_SIZE).map((post) => getNormalizedPost(post))
    );
    normalizedPosts.push(...chunk);
  }

  const tagPostCounts = new Map<string, number>();
  for (const post of normalizedPosts) {
    const seenSlugs = new Set<string>();
    for (const tag of post.tags ?? []) {
      if (seenSlugs.has(tag.slug)) continue;
      seenSlugs.add(tag.slug);
      tagPostCounts.set(tag.slug, (tagPostCounts.get(tag.slug) ?? 0) + 1);
    }
  }
  for (const post of normalizedPosts) {
    if (!post.tags) continue;
    post.tags = post.tags.map((tag) => ({
      ...tag,
      hasPage: (tagPostCounts.get(tag.slug) ?? 0) >= MIN_TOPIC_HUB_POSTS,
    }));
  }

  // Order by site publication (frontmatter vs git-add, as RSS does), not by
  // frontmatter alone: for legacy posts that date is the source's, so newly
  // published articles sank below older ones. Bulk-import timestamps are
  // ignored (see BULK_IMPORT_MIN_POSTS). `publishDate` stays untouched, so
  // display, JSON-LD and permalinks are unaffected; shallow clones without
  // git history fall back to frontmatter order.
  const gitAddedDates = loadPostGitAddedDates();
  const gitKey = (id: string) =>
    id
      .split('/')
      .pop()
      ?.replace(/\.(md|mdx)$/i, '') ?? id;
  const gitAddedCounts = new Map<number, number>();
  for (const post of normalizedPosts) {
    const added = gitAddedDates.get(gitKey(post.id));
    if (added) {
      gitAddedCounts.set(added.valueOf(), (gitAddedCounts.get(added.valueOf()) ?? 0) + 1);
    }
  }
  for (const post of normalizedPosts) {
    const added = gitAddedDates.get(gitKey(post.id));
    post.effectivePublishDate =
      added && (gitAddedCounts.get(added.valueOf()) ?? 0) >= BULK_IMPORT_MIN_POSTS
        ? post.publishDate
        : resolveFeedPubDate(post, gitAddedDates);
  }

  return normalizedPosts.sort(
    (a, b) =>
      (b.effectivePublishDate ?? b.publishDate).valueOf() -
        (a.effectivePublishDate ?? a.publishDate).valueOf() ||
      b.publishDate.valueOf() - a.publishDate.valueOf() ||
      a.id.localeCompare(b.id)
  );
};

let _posts: Array<Post> | undefined;
let _postsPromise: Promise<Array<Post>> | null = null;

/** */
export const isBlogEnabled = APP_BLOG.isEnabled;
export const isRelatedPostsEnabled = APP_BLOG.isRelatedPostsEnabled;
export const isBlogCategoryRouteEnabled = APP_BLOG.category.isEnabled;
export const isBlogTagRouteEnabled = APP_BLOG.tag.isEnabled;

export const blogPostsPerPage = APP_BLOG?.postsPerPage;

/** */
export const fetchPosts = async (): Promise<Array<Post>> => {
  if (_posts) return _posts;

  if (!_postsPromise) {
    _postsPromise = load()
      .then((loaded) => {
        // B-04 / F-0021: Fail-closed on duplicate permalinks
        const seen = new Map<string, string>();
        for (const post of loaded) {
          const existing = seen.get(post.permalink);
          if (existing) {
            throw new Error(
              `CRITICAL: Duplicate permalink "${post.permalink}" detected between ` +
                `post "${existing}" and post "${post.id}". Build aborted.`
            );
          }
          seen.set(post.permalink, post.id);
        }
        _posts = loaded;
        return loaded;
      })
      .catch((error) => {
        _postsPromise = null;
        throw error;
      });
  }

  return _postsPromise;
};

/** */
export const getStaticPathsBlogCategory = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogCategoryRouteEnabled) return [];

  const posts = await fetchPosts();
  const categories: Record<string, Taxonomy> = getConfiguredCategoryTaxonomies();
  posts.map((post) => {
    if (post.category?.slug) {
      categories[post.category?.slug] = post.category;
    }
  });

  return Array.from(Object.keys(categories)).flatMap((categorySlug) => {
    const categoryPosts = posts.filter(
      (post) => post.category?.slug && categorySlug === post.category?.slug
    );

    if (categoryPosts.length === 0) {
      const currentPath = `/${CATEGORY_BASE}/${categorySlug}/`;
      const emptyCategoryPage: Page<Post> = {
        data: [],
        start: 0,
        end: 0,
        total: 0,
        currentPage: 1,
        size: blogPostsPerPage,
        lastPage: 1,
        url: {
          current: currentPath,
          prev: undefined,
          next: undefined,
          first: undefined,
          last: undefined,
        },
      };

      return [
        {
          params: { category: categorySlug, page: undefined },
          props: {
            category: categories[categorySlug],
            page: emptyCategoryPage,
            categoryPosts: [],
          },
        },
      ];
    }

    return paginate(categoryPosts, {
      params: { category: categorySlug },
      pageSize: blogPostsPerPage,
      props: { category: categories[categorySlug], categoryPosts },
    });
  });
};

/** */
export const getStaticPathsBlogTag = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogTagRouteEnabled) return [];

  const posts = await fetchPosts();
  const tagsBySlug = new Map<string, Taxonomy>();
  const postsByTag = new Map<string, Post[]>();
  for (const post of posts) {
    const seenTagSlugs = new Set<string>();
    for (const tag of post.tags ?? []) {
      tagsBySlug.set(tag.slug, tag);
      if (seenTagSlugs.has(tag.slug)) continue;
      seenTagSlugs.add(tag.slug);

      const tagPosts = postsByTag.get(tag.slug) ?? [];
      tagPosts.push(post);
      postsByTag.set(tag.slug, tagPosts);
    }
  }

  return Array.from(tagsBySlug.entries()).flatMap(([tagSlug, tag]) => {
    const tagPosts = postsByTag.get(tagSlug) ?? [];
    if (tagPosts.length < MIN_TOPIC_HUB_POSTS) return [];
    // Computed once per tag here so tag pages derive from props instead of
    // re-fetching the collection and re-scanning it per page (plan 013).
    const relatedTopics = getRelatedTopics(posts, tagSlug, 8);
    return paginate(tagPosts, {
      params: { tag: tagSlug, blog: TAG_BASE || undefined },
      pageSize: blogPostsPerPage,
      props: { tag, tagPosts, relatedTopics },
    });
  });
};
