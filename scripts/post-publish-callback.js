#!/usr/bin/env node
/**
 * post-publish-callback.js
 *
 * Sends a "deploy complete" notification to the backend after successful deployment.
 *
 * Usage:
 *   node scripts/post-publish-callback.js [deploy_url]
 *
 * Environment:
 *   BACKEND_WEBHOOK_URL — backend webhook endpoint (optional; skips notification if not set)
 *   BACKEND_WEBHOOK_TOKEN — sent as "Authorization: Bearer <token>" when set
 *   GITHUB_SHA, GITHUB_REF_NAME, GITHUB_RUN_ID — injected by GitHub Actions
 *   GITHUB_BASE_SHA — commit before this deploy's push range (used to bound
 *     which posts' refinery_id values become publication_ids)
 *
 * Calls backend-notify.js's buildEnvelope/sendWebhookNotification directly
 * (in-process) rather than writing a payload file and spawning it as a
 * subprocess — that file-based indirection is what previously produced a
 * double-nested envelope (this script's own full envelope, re-wrapped as
 * a single `diagnostics` element by the other script's file-not-array
 * fallback). Calling the exported functions directly makes that bug class
 * structurally impossible.
 */

import { readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildEnvelope, sendWebhookNotification } from './backend-notify.js';
import { getChangedPostAttemptRefs, getChangedPostRefineryIds } from './utils/publication-ids.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

const deployUrl = process.argv[2] || process.env.DEPLOY_URL || '';
const webhookUrl = process.env.BACKEND_WEBHOOK_URL;
// CI uploads this artifact when a delivery fails; the path lives in RUNNER_TEMP so it never dirties the checkout.
const failureArtifactPath =
  process.env.BACKEND_NOTIFY_ARTIFACT_PATH ||
  join(process.env.RUNNER_TEMP || __dirname, 'backend-notify-failure.json');

// Plan 036: an unreadable posts directory is an error, not "0 articles".
function countArticles() {
  const postsDir = resolve(REPO_ROOT, 'src', 'content', 'posts');
  return readdirSync(postsDir).filter((f) => f.endsWith('.md') || f.endsWith('.mdx')).length;
}

async function main() {
  const articleCount = countArticles();
  const sha = process.env.GITHUB_SHA || 'unknown';
  const baseSha = process.env.GITHUB_BASE_SHA || '';

  const publicationIds =
    baseSha && sha !== 'unknown'
      ? getChangedPostRefineryIds({ baseSha, headSha: sha, repoRoot: REPO_ROOT })
      : [];
  const publicationAttemptRefs =
    baseSha && sha !== 'unknown'
      ? await getChangedPostAttemptRefs({
          baseSha,
          headSha: sha,
          repoRoot: REPO_ROOT,
          repository: process.env.GITHUB_REPOSITORY,
          branch: process.env.GITHUB_REF_NAME,
          token: process.env.GITHUB_TOKEN,
          apiUrl: process.env.GITHUB_API_URL,
        })
      : [];

  if (!baseSha) {
    console.warn(
      '[post-publish-callback] GITHUB_BASE_SHA not set — cannot bound the changed-post ' +
        'set for this deploy. publication_ids will be empty, so the backend will not ' +
        'transition any article to completed for this callback.'
    );
  }

  console.log(`[post-publish-callback] Deploy complete. ${articleCount} articles published.`);
  if (deployUrl) {
    console.log(`[post-publish-callback] Deploy URL: ${deployUrl}`);
  }
  console.log(
    `[post-publish-callback] ${publicationIds.length} publication_ids derived from this deploy's changed posts.`
  );
  console.log(
    `[post-publish-callback] ${publicationAttemptRefs.length} exact publication attempt reference(s) resolved.`
  );

  if (!webhookUrl) {
    console.log('[post-publish-callback] BACKEND_WEBHOOK_URL not set. Skipping notification.');
    return;
  }

  const diagnostic = {
    check: 'deploy',
    status: 'pass',
    article_count: articleCount,
    deploy_url: deployUrl,
  };

  const payload = buildEnvelope({
    event: 'publish_complete',
    status: 'success',
    diagnostics: diagnostic,
    publicationIds,
    publicationAttemptRefs,
    githubEnv: process.env,
  });

  console.log('[post-publish-callback] Notifying backend...');
  const result = await sendWebhookNotification({
    webhookUrl,
    webhookToken: process.env.BACKEND_WEBHOOK_TOKEN,
    payload,
    failureArtifactPath,
  });

  if (!result.ok) {
    const artifact = result.artifactWritten
      ? `Diagnostic artifact saved to ${failureArtifactPath}.`
      : 'Diagnostic artifact unavailable.';
    console.warn(
      `[post-publish-callback] Backend notification failed after ${result.attempts ?? 1} ` +
        `attempt(s) but the deploy was successful. ${artifact}`
    );
  }
}

/**
 * Plan 036: a failure here must fail the step loudly, while making clear
 * that GitHub Pages was already deployed — only the notification is missing.
 */
function runCli(run = main) {
  return run().catch((error) => {
    console.error(
      '[post-publish-callback] Callback failed; GitHub Pages was already deployed, ' +
        'only the backend notification is missing:',
      error
    );
    process.exitCode = 1;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runCli();
}

export { main, runCli };
