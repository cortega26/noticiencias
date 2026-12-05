# Plan 029: Harden Worker Accept q=0 negotiation and outbound email fetch timeout

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- workers/src/utils/accept.ts workers/src/handlers/report.ts workers/tests/accept.test.ts workers/tests/report.handler.test.ts`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none (sequence before `plans/030-worker-vitest-plugin-migration.md` to avoid concurrent edits in `workers/`)
- **Category**: bug
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

Two small correctness/reliability defects remain in the Cloudflare Worker (`workers/src/`):

1. `prefersMarkdown('text/markdown;q=0')` returns `true` instead of `false`. Under RFC 9110 §12.4.2, `q=0` explicitly marks a media type as _not acceptable_. Because `matchQuality(entries, 'text', 'html')` returns `{ q: 0, specificity: -1 }` when `text/html` is absent, `markdown.q >= html.q` evaluates `0 >= 0` → `true` and serves Markdown when the client explicitly refused it.
2. `sendEmail()` in `workers/src/handlers/report.ts` calls `fetch('https://api.sendgrid.com/v3/mail/send', ...)` with no timeout. A hung SendGrid connection can stall `POST /api/report` until the Worker hits its wall-clock limit, even after the report has already been stored durably in R2.

## Current state

- `workers/src/utils/accept.ts:78-87`:

```ts
export function prefersMarkdown(acceptHeader: string | null): boolean {
  const entries = parseAccept(acceptHeader);
  if (entries.length === 0) return false;

  const markdown = matchQuality(entries, 'text', 'markdown');
  if (markdown.specificity < 1) return false;

  const html = matchQuality(entries, 'text', 'html');
  return markdown.q >= html.q;
}
```

- `workers/src/handlers/report.ts:229-249`:

```ts
async function sendEmail(env: Env, body: string): Promise<void> {
  // Generic email dispatch via fetch to a mail service API.
  // Replace with SendGrid, Mailgun, Resend, or your preferred provider.
  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.EMAIL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: env.EMAIL_TO }] }],
      from: { email: env.EMAIL_FROM },
      subject: `[Noticiencias] Nuevo reporte: ${body.split('\n')[0]}`,
      content: [{ type: 'text/plain', value: body }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Email API returned ${response.status}`);
  }
}
```

- `workers/tests/accept.test.ts` — 17 unit tests for `prefersMarkdown`.
- `workers/tests/report.handler.test.ts` — 20 tests for `handleReport` (including R2/email fallback behavior).
- ADR-0008 constraint: ties with positive quality (`text/markdown;q=0.8, text/html;q=0.8`) MUST still return `true`; bare `*/*` and ordinary browser headers MUST return `false`.

## Commands you will need

| Purpose           | Command                               | Provenance | Expected on success                    |
| ----------------- | ------------------------------------- | ---------- | -------------------------------------- |
| Worker typecheck  | `cd workers && npm run typecheck`     | executed   | exit 0, no errors                      |
| Worker tests      | `cd workers && npm test`              | executed   | 5 files, all tests pass                |
| Worker coverage   | `cd workers && npm run test:coverage` | declared   | exit 0, meets thresholds (80/80/70/80) |
| Root format check | `npm run format:check`                | executed   | exit 0                                 |

## Scope

**In scope**:

- `workers/src/utils/accept.ts`
- `workers/src/handlers/report.ts`
- `workers/tests/accept.test.ts`
- `workers/tests/report.handler.test.ts`

**Out of scope**:

- Do NOT change `workers/package.json` or `workers/vitest.config.ts` (covered by Plan 030).
- Do NOT alter the `/api/report` validation schema or R2/KV receipt contract (covered by Plan 021).

## Git workflow

- Branch: `advisor/029-worker-http-and-email-hardening`
- Commit style: conventional commits (e.g. `fix(worker): reject q=0 markdown accept and bound email fetch timeout`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run `cd workers && npm run typecheck && npm test`.

**Verify**: exit 0, 5 test files, 93 tests pass.

### Step 1: Reject `q <= 0` in `workers/src/utils/accept.ts`

Update line 83 of `workers/src/utils/accept.ts`:

```ts
const markdown = matchQuality(entries, 'text', 'markdown');
if (markdown.specificity < 1 || markdown.q <= 0) return false;
```

Add tests in `workers/tests/accept.test.ts`:

- `prefersMarkdown('text/markdown;q=0')` → `false`
- `prefersMarkdown('text/markdown;q=0, */*;q=0')` → `false`
- `prefersMarkdown('text/*;q=0')` → `false`
- Verify existing positive-tie test (`text/markdown;q=0.8, text/html;q=0.8` → `true`) still passes.

**Verify**: `cd workers && npm test -- tests/accept.test.ts` → all tests pass (including 3 new tests).

### Step 2: Add bounded timeout to `sendEmail` in `workers/src/handlers/report.ts`

1. Define `const EMAIL_FETCH_TIMEOUT_MS = 5_000;` near the top constants in `workers/src/handlers/report.ts`.
2. Pass `signal: AbortSignal.timeout(EMAIL_FETCH_TIMEOUT_MS)` to the `fetch('https://api.sendgrid.com/v3/mail/send', { ... })` options in `sendEmail()`.
3. In `workers/tests/report.handler.test.ts`, add a test verifying that:
   - `sendEmail` passes an `AbortSignal` in the `fetch` init object, and
   - if `fetch` rejects with an abort/timeout error while R2 succeeds, `handleReport` still returns `201` with the report receipt (and logs `phase=email_delivery failed`).

**Verify**: `cd workers && npm run typecheck && npm run test:coverage` → exit 0, all tests pass, coverage thresholds met.

### Step 3: Check formatting

Run `npm run format:check` from repo root.

**Verify**: exit 0.

## Test plan

- `workers/tests/accept.test.ts`: add 3 cases for zero-weighted `text/markdown;q=0`, `text/markdown;q=0, */*;q=0`, and `text/*;q=0`.
- `workers/tests/report.handler.test.ts`: add test verifying `AbortSignal` is passed to outbound email `fetch` and timeout rejection degrades cleanly when R2 succeeds.
- Verification: `cd workers && npm run test:coverage` → all tests pass and coverage floors (lines ≥80, functions ≥80, branches ≥70, statements ≥80) hold.

## Done criteria

- [x] `cd workers && npm run typecheck` exits 0
- [x] `cd workers && npm run test:coverage` exits 0 with new tests in `accept.test.ts` and `report.handler.test.ts` passing
- [x] `npm run format:check` exits 0
- [x] The isolated plan commit changes only in-scope files.
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- `workers/src/utils/accept.ts` or `workers/src/handlers/report.ts` does not match the excerpts in "Current state".
- `AbortSignal.timeout` is unsupported in the configured Cloudflare `compatibility_date` inside `workers/wrangler.toml` (if so, report the compatibility date rather than changing `wrangler.toml` silently).

## Maintenance notes

- `prefersMarkdown` must remain consistent with `docs/adr/0008-markdown-for-agents.md` (positive q-value ties still prefer Markdown).
- **Deferred:** Moving `EMAIL_FETCH_TIMEOUT_MS` to a Wrangler env var — nothing justifies configuration surface area unless email latency varies in production.
