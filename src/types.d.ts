import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import type { HTMLAttributes, ImageMetadata } from 'astro/types';

export interface Post {
  /** A unique ID number that identifies a post. */
  id: string;

  /** A post’s unique slug – part of the post’s URL based on its name, i.e. a post called “My Sample Page” has a slug “my-sample-page”. */
  slug: string;

  /**  */
  permalink: string;

  /**  */
  publishDate: Date;
  /** Site-publication date used only for ordering: max of frontmatter and git
   *  add date (bulk-import commits excluded), as in RSS. `publishDate` above
   *  stays the frontmatter date for display/JSON-LD/permalinks. */
  effectivePublishDate?: Date;
  /**  */
  updateDate?: Date;

  /**  */
  title: string;
  /** Optional summary of post content. */
  excerpt?: string;
  /**  */
  image?: ImageMetadata | string;
  /** Accessible description for the post image. */
  image_alt?: string;

  /**  */
  category?: Taxonomy;
  /**  */
  tags?: Taxonomy[];
  /**  */
  author?: string;

  /**  */
  metadata?: MetaData;

  /**  */
  Content?: AstroComponentFactory;

  /**  */
  readingTime?: number;

  /** Words in the Markdown body, for the article JSON-LD `wordCount`. */
  wordCount?: number;

  /** Noticiencias extensions */
  series?: string;
  summary_points?: string[];
  uncertainty_note?: string;
  glossary?: { term: string; definition: string }[];
  why_it_matters?: string[];
  fact_check?: { label: string; status: string }[];
  institution?: string;
  publication_status?: 'peer_reviewed' | 'preprint' | 'conference' | 'other';
  reviewer_name?: string;
  reviewer_role?: string;
  reviewer_profile_url?: string;
  review_date?: string;
  known_points?: string[];
  open_questions?: string[];
  corrected_at?: string;
  correction_summary?: string;
  evidence_subject_type?:
    | 'humans'
    | 'animals'
    | 'in_vitro'
    | 'computational'
    | 'observational'
    | 'experimental'
    | 'mixed'
    | 'unknown';
  evidence_detail?: string;
  sources?: {
    title: string;
    url: string;
    publisher?: string;
    date?: string;
    role?: 'primary' | 'secondary';
    doi?: string;
  }[];
  source_url?: string;
  refinery_id?: string;
  confidence?: string;
  /** Resolved view-model fields (plan 017): computed once in
   *  `getNormalizedPost`, read by layouts — never re-derived per render. */
  displayAuthor: string;
  isNoticienciasAi: boolean;
  institutionalAuthor: boolean;
  sourcePublisher: string | null;
  sourceFallback:
    | {
        title: string;
        url: string;
        publisher?: string;
        date?: string;
        role?: 'primary' | 'secondary';
        doi?: string;
      }[]
    | undefined;
  evidenceChips: string[];
  featured?: boolean;
  featured_rank?: number;
  investigation?: boolean;
  requires_uncertainty_note?: boolean;
  editorial_score?: number;
  review_status?: string;
  translation_method?: string;
}

export interface Taxonomy {
  slug: string;
  title: string;
  hasPage?: boolean;
}

export interface MetaData {
  title?: string;
  ignoreTitleTemplate?: boolean;

  canonical?: string;

  robots?: MetaDataRobots;

  description?: string;

  openGraph?: MetaDataOpenGraph;
  twitter?: MetaDataTwitter;
}

export interface MetaDataRobots {
  index?: boolean;
  follow?: boolean;
}

export interface MetaDataImage {
  url: string;
  width?: number;
  height?: number;
}

export interface MetaDataOpenGraph {
  url?: string;
  siteName?: string;
  images?: MetaDataImage[];
  locale?: string;
  type?: string;
  'article:published_time'?: string;
  'article:modified_time'?: string;
  'article:section'?: string;
}

export interface MetaDataTwitter {
  handle?: string;
  site?: string;
  cardType?: string;
  creator?: string;
}

// COMPONENTS
export interface CallToAction extends Omit<HTMLAttributes<'a'>, 'slot'> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'link';
  text?: string;
  icon?: string;
  classes?: Record<string, string>;
  type?: 'button' | 'submit' | 'reset';
}
