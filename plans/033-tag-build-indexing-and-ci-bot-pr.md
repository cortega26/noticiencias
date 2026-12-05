# Plan 033: Pre-index posts by tag for static build/RSS and harden bot PR landing script

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- src/utils/blog.ts src/pages/temas/[tag]/rss.xml.ts scripts/ci-land-bot-pr.sh tests/blog.test.ts`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: perf / bug
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

1. **Repeated tag scans**: `getStaticPathsBlogTag` in `src/utils/blog.ts` and RSS generation in `src/pages/temas/[tag]/rss.xml.ts` rescan the `posts` array for every tag. Indexing tag posts once removes those route-specific rescans while preserving route output and post ordering. `getRelatedTopics` still scans posts per tag by design and remains outside this plan.
2. **Bot PR landing script edge case**: `scripts/ci-land-bot-pr.sh` only checks `grep -c $'\tfail'` and `grep -c $'\tpending'` on `gh pr checks --required`. If a required check is `cancel`, both counts are `0` and the script attempts `gh pr merge` instead of failing with an error annotation. Also, `2>/dev/null || true` silently masks `gh` CLI/API errors until the 15-minute loop times out.

## Current state

- `src/utils/blog.ts:441-467`:

```ts
export const getStaticPathsBlogTag = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogTagRouteEnabled) return [];

  const posts = await fetchPosts();
  const tags: Record<string, Taxonomy> = {};
  posts.map((post) => {
    if (Array.isArray(post.tags)) {
      post.tags.map((tag) => {
        tags[tag?.slug] = tag;
      });
    }
  });

  return Array.from(Object.keys(tags)).flatMap((tagSlug) => {
    const tagPosts = posts.filter(
      (post) => Array.isArray(post.tags) && post.tags.find((elem) => elem.slug === tagSlug)
    );
    const relatedTopics = getRelatedTopics(posts, tagSlug, 8);
    return paginate(tagPosts, {
      params: { tag: tagSlug, blog: TAG_BASE || undefined },
      pageSize: blogPostsPerPage,
      props: { tag: tags[tagSlug], tagPosts, relatedTopics },
    });
  });
};
```

- `src/pages/temas/[tag]/rss.xml.ts:6-30`:

```ts
export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await fetchPosts();
  const tags = new Map<string, string>();

  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      tags.set(tag.slug, tag.title);
    }
  }

  return [...tags.keys()].map((slug) => ({ params: { tag: slug } }));
};

export const GET: APIRoute = async (context) => {
  const tagSlug = context.params.tag ?? '';
  const posts = await fetchPosts();
  const tagged = posts.filter((post) => post.tags?.some((tag) => tag.slug === tagSlug));
  const tagTitle = tagged[0]?.tags?.find((tag) => tag.slug === tagSlug)?.title ?? tagSlug;
```

- `scripts/ci-land-bot-pr.sh:30-47`:

```bash
for i in $(seq 1 90); do
  CHECKS=$(gh pr checks "$BRANCH" --required 2>/dev/null || true)
  if [ -n "$CHECKS" ]; then
    FAILED=$(printf '%s\n' "$CHECKS" | grep -c $'\tfail' || true)
    PENDING=$(printf '%s\n' "$CHECKS" | grep -c $'\tpending' || true)
    if [ "$FAILED" -gt 0 ]; then
      echo "::error::PR checks failed for ${BRANCH}."
      printf '%s\n' "$CHECKS"
      exit 1
    fi
    if [ "$PENDING" -eq 0 ]; then
      gh pr merge "$BRANCH" --merge --delete-branch
      echo "PR ${BRANCH} merged onto main."
      exit 0
    fi
  fi
  sleep 10
done
```

- `vitest.config.ts:106` enforces coverage floors on `src/utils/blog.ts` (statements ≥71.91, branches ≥50.61, functions ≥51.72, lines ≥75.91).

## Commands you will need

| Purpose        | Command                                                    | Provenance | Expected on success |
| -------------- | ---------------------------------------------------------- | ---------- | ------------------- |
| Lint           | `npm run lint`                                             | executed   | exit 0              |
| Typecheck      | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`             | executed   | exit 0              |
| Blog tests     | `npx vitest run tests/blog.test.ts`                        | executed   | all pass            |
| Shell syntax   | `bash -n scripts/ci-land-bot-pr.sh`                        | executed   | exit 0              |
| Build & sanity | `npm run build && npm run test:dist && npm run test:audit` | executed   | all pass            |

## Scope

**In scope**:

- `src/utils/blog.ts`
- `src/pages/temas/[tag]/rss.xml.ts`
- `scripts/ci-land-bot-pr.sh`
- `tests/blog.test.ts`

**Out of scope**:

- Do NOT change tag URLs, pagination sizes, RSS XML format, or `robots: { index: false }` on `/temas/[tag]/`.
- Do NOT change `getRelatedTopics` ranking semantics or `scripts/ci-land-bot-pr.sh` CLI arguments (`<branch> <pr-title>`).

## Git workflow

- Branch: `advisor/033-tag-build-indexing-and-ci-bot-pr`
- Commit style: conventional commits (e.g. `perf(blog): index posts by tag once and harden bot PR check loop`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run `npm run lint`, `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`, and `npx vitest run tests/blog.test.ts`.

**Verify**: all exit 0.

### Step 1: Pre-index posts by tag in `src/utils/blog.ts` and `src/pages/temas/[tag]/rss.xml.ts`

1. In `src/utils/blog.ts` inside `getStaticPathsBlogTag`:
   - Build `tagsBySlug = new Map<string, Taxonomy>()` and `postsByTag = new Map<string, Post[]>()` in a single pass over `posts` (preserving post order and deduplicating if a post ever repeated the same tag slug).
   - Iterate `tagsBySlug.entries()` and read `postsByTag.get(tagSlug) ?? []` instead of calling `posts.filter(...)` per tag.
2. In `src/pages/temas/[tag]/rss.xml.ts`:
   - In `getStaticPaths`, group posts into `postsByTag = new Map<string, { title: string; posts: Post[] }>()` in a single pass over `posts` (preserving order and deduplicating per post) and pass `props: { tagTitle: entry.title, tagged: entry.posts }` to each static path.
   - In `GET`, read `context.props.tagged` and `context.props.tagTitle` (falling back to the existing lookup only if `props` is absent in a unit-test call).

**Verify**: `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck && npx vitest run tests/blog.test.ts` → exit 0.

### Step 2: Harden `scripts/ci-land-bot-pr.sh` check-state handling

In `scripts/ci-land-bot-pr.sh:30-47`:

1. Capture `gh pr checks "$BRANCH" --required` status/stderr cleanly (log a diagnostic warning if `gh` exits non-zero with empty stdout instead of silently discarding stderr, while still retrying transient polling errors when checks are not yet registered). Note: `gh pr checks` returns exit code `8` when checks are pending and `1` when checks fail, so do NOT fail on non-zero exit alone — inspect stdout states first.
2. Count terminal non-passing states using `grep -cE $'\t(fail|cancel)'` (not just `\tfail`) so cancelled required checks fail immediately with `::error::PR checks failed or cancelled for ${BRANCH}.` instead of attempting `gh pr merge`.
3. Only merge when `FAILED -eq 0 && PENDING -eq 0` AND at least one `\tpass` line is present (guarding against unexpected output formats).

**Verify**: `bash -n scripts/ci-land-bot-pr.sh` → exit 0.

### Step 3: Add tests and run full verification

1. In `tests/blog.test.ts`, add/extend tests verifying `getStaticPathsBlogTag` groups multiple posts per tag in descending date order without duplicates even if a post lists a duplicate tag slug.
2. Run:

```bash
npm run lint && npm run build && npm run test:dist && npm run test:audit
```

**Verify**: all commands exit 0; `src/utils/blog.ts` coverage meets or exceeds its floors in `vitest.config.ts:106`.

## Test plan

- File: `tests/blog.test.ts` (following existing `getStaticPathsBlog*` test patterns).
- Cases:
  - `getStaticPathsBlogTag` preserves post order per tag and deduplicates duplicate tag slugs on a single post.
- Shell verification: `bash -n scripts/ci-land-bot-pr.sh` + verify `grep -E` pattern handles `pass`, `fail`, `cancel`, `pending` tab-delimited fixtures.

## Done criteria

- [x] `src/utils/blog.ts` `getStaticPathsBlogTag` uses a single-pass `Map` instead of `posts.filter(...)` inside the tag loop
- [x] `src/pages/temas/[tag]/rss.xml.ts` passes grouped posts via `getStaticPaths` `props`
- [x] `scripts/ci-land-bot-pr.sh` fails loudly on `\tcancel` as well as `\tfail` and passes `bash -n`
- [x] `npm run lint && ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` exits 0
- [x] `npm run build && npm run test:dist && npm run test:audit` exits 0
- [x] `git diff --name-only 3b10d2d1...HEAD` lists only the four in-scope code/test files
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- `Astro` `APIRoute` (`GET` in `src/pages/temas/[tag]/rss.xml.ts`) does not receive `context.props` from `getStaticPaths` in Astro 7.4.12 (verify with `npm run build && npm run test:dist`).
- Any built `/temas/<tag>/rss.xml` or `/temas/<tag>/index.html` route disappears or changes item order.

## Maintenance notes

- If `getRelatedTopics` in `src/utils/blog.ts` becomes a build bottleneck as the corpus scales past 500 posts, it can reuse the same `postsByTag` map.
- **Deferred:** Adding a dedicated shell unit-test harness (bats/shunit2) for `scripts/ci-land-bot-pr.sh` — not worth adding a new test framework for one 50-line script.
