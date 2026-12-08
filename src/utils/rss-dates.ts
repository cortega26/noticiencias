import { execFileSync } from 'node:child_process';
import path from 'node:path';

const COMMIT_PREFIX = 'COMMIT ';
let cachedGitAddedDates: Map<string, Date> | null = null;

function normalizePostKey(value: string): string {
  const base = path.posix.basename(value.replaceAll('\\', '/'));
  return base.replace(/\.mdx?$/i, '');
}

/** Parse `git log --diff-filter=A --name-only --format="COMMIT %cI"` output into post key -> Date. */
export function parseGitAddedDates(output: string): Map<string, Date> {
  const dates = new Map<string, Date>();
  let currentDate: Date | null = null;

  for (const rawLine of output.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith(COMMIT_PREFIX)) {
      const parsed = new Date(line.slice(COMMIT_PREFIX.length).trim());
      currentDate = Number.isNaN(parsed.valueOf()) ? null : parsed;
      continue;
    }
    if (!currentDate || !/\.mdx?$/i.test(line)) continue;
    const key = normalizePostKey(line);
    if (key && !dates.has(key)) {
      dates.set(key, currentDate);
    }
  }

  return dates;
}

/** Load site publication timestamps from git history (skipped on shallow clones). */
export function loadPostGitAddedDates(): Map<string, Date> {
  if (cachedGitAddedDates) return cachedGitAddedDates;
  try {
    const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (shallow === 'true') {
      cachedGitAddedDates = new Map();
      return cachedGitAddedDates;
    }
    const output = execFileSync(
      'git',
      [
        'log',
        '--diff-filter=A',
        '--no-renames',
        '--name-only',
        '--format=COMMIT %cI',
        '--',
        'src/content/posts/',
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 10 * 1024 * 1024 }
    );
    cachedGitAddedDates = parseGitAddedDates(output);
  } catch {
    cachedGitAddedDates = new Map();
  }
  return cachedGitAddedDates;
}

/**
 * Use the site publication timestamp (git add date) for RSS `<pubDate>` when it is newer than
 * the source/editorial frontmatter date, so RSS consumers (e.g. Buffer) see newly published posts
 * at the top of the feed even when the source paper predates publication.
 */
export function resolveFeedPubDate(
  post: { id: string; publishDate: Date },
  gitAddedDates: ReadonlyMap<string, Date>
): Date {
  const added = gitAddedDates.get(normalizePostKey(post.id));
  if (added && added.valueOf() > post.publishDate.valueOf()) {
    return added;
  }
  return post.publishDate;
}
