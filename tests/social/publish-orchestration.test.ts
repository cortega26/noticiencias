import { describe, expect, it, vi } from 'vitest';
import { DEPLOY_WORKFLOW_PATH, REQUIRED_DEPLOY_JOBS } from '../../scripts/social/github.js';
import { BUFFER_OUTCOME } from '../../scripts/social/providers/buffer.js';
import { encodeTid, type createBlueskyClient } from '../../scripts/social/providers/bluesky.js';
import { GENERATOR_VERSION } from '../../scripts/social/content.js';
import { runDistribution } from '../../scripts/social/publish.js';
import { loadState, recordIntent, recordReconciliation } from '../../scripts/social/state.js';

const repo = 'example/noticiencias';
const commit = 'a'.repeat(40);
const now = () => Date.parse('2026-11-23T12:00:00Z');
const platforms = ['facebook', 'x', 'linkedin'];
const articles = ['a', 'b'].map((slug, index) => ({
  collection_id: `ciencia/articulo-${slug}`,
  canonical_url: `https://noticiencias.com/ciencia/articulo-${slug}/`,
  title: `Artículo de prueba ${slug.toUpperCase()}`,
  description: 'Un resumen de prueba.',
  date: `2026-11-${20 + index}T12:00:00Z`,
  social: { id: slug.repeat(64), publish: true },
}));
const [first, second] = articles;
const rawManifest = JSON.stringify({
  schema_version: 1,
  provenance: {
    repository: repo,
    commit,
    run_id: '123',
    build_attempt: 1,
    workflow: 'Deploy to GitHub Pages',
  },
  articles,
});
const blueskyAccountKey = 'did:plc:example';
const blueskyMicros = now() * 1000;
const blueskyRkey = encodeTid(blueskyMicros, 3);
const blueskyCreatedAt = new Date(now()).toISOString();
const frozenBlueskyRecord = {
  $type: 'app.bsky.feed.post',
  text: 'Frozen Bluesky record for a safe retry.',
  createdAt: blueskyCreatedAt,
  langs: ['es'],
  facets: [],
};
const blueskyPayloadHash = 'b'.repeat(64);
const blueskyGeneratorVersion = GENERATOR_VERSION;

function memoryLedger() {
  let snapshot = JSON.stringify({
    schema_version: 1,
    initialized_at: new Date(now()).toISOString(),
    revision: 0,
    last_transition_nonce: null,
    last_allocated_bluesky_micros: 0,
    proven_deploys: {},
    articles: {},
  });
  let revision = 0;
  return {
    async createOrphanBranch() {
      throw new Error('The fixture ledger is already initialized');
    },
    async readBranchHead() {
      return { commitSha: String(revision) };
    },
    async readFileAtCommit(commitSha: string) {
      expect(commitSha).toBe(String(revision));
      return { contentText: snapshot, blobSha: String(revision) };
    },
    async putFile({
      expectedBlobSha,
      contentText,
    }: {
      expectedBlobSha: string;
      contentText: string;
    }) {
      expect(expectedBlobSha).toBe(String(revision));
      snapshot = contentText;
      revision += 1;
      return { commitSha: String(revision), blobSha: String(revision) };
    },
  };
}

function actionsResponse(url: string) {
  const completed = {
    run_attempt: 1,
    status: 'completed',
    conclusion: 'success',
    head_sha: commit,
  };
  if (new URL(url).pathname.endsWith('/jobs')) {
    const jobs = REQUIRED_DEPLOY_JOBS.map((name: string) => ({ ...completed, name }));
    return Response.json({ total_count: jobs.length, jobs });
  }
  return Response.json({
    ...completed,
    id: 123,
    head_branch: 'main',
    path: DEPLOY_WORKFLOW_PATH,
    event: 'push',
    repository: { full_name: repo },
    head_repository: { full_name: repo },
  });
}

const imageUrl = 'https://noticiencias.com/image.jpg';

function publicArticleResponse(url: string) {
  if (url === imageUrl) {
    return new Response(
      Uint8Array.of(0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1),
      {
        headers: { 'content-type': 'image/jpeg' },
      }
    );
  }
  const article = articles.find((item) => item.canonical_url === url);
  if (!article) throw new Error(`Unexpected article URL ${url}`);
  return new Response(
    `<link rel="canonical" href="${article.canonical_url}">
     <meta property="og:url" content="${article.canonical_url}">
     <meta property="og:title" content="${article.title}">
     <meta property="og:description" content="${article.description}">
     <meta property="og:image" content="${imageUrl}">`,
    { headers: { 'content-type': 'text/html' } }
  );
}

type PublishResult = import('../../scripts/social/providers/buffer.js').PublishResult;
type PublishInput = {
  channelId: string;
  post: { canonical_url: string };
};
type Scenario = {
  firstOutcome?: PublishResult['outcome'];
  selectors?: { articleId?: string; platform?: string };
  cap?: number;
  manifestChanged?: boolean;
  failFirst?: boolean;
  minIntervalMs?: number;
  nowFn?: () => number;
  stateStore?: ReturnType<typeof memoryLedger>;
  schema?: { ok: boolean; reason?: string; missing?: Record<string, string[]> };
};

function bufferFixture(
  create: (input: PublishInput) => Promise<PublishResult>,
  schema: { ok: boolean; reason?: string; missing?: Record<string, string[]> } = { ok: true }
) {
  const unexpectedCall = async () => {
    throw new Error('Unexpected Buffer call in the candidate fixture');
  };
  return {
    create,
    get: unexpectedCall,
    list: unexpectedCall,
    reconcile: unexpectedCall,
    discoverOrganizations: unexpectedCall,
    discoverChannels: unexpectedCall,
    inspectChannels: unexpectedCall,
    checkSchema: async () => schema,
  };
}

async function runScenario({
  firstOutcome = BUFFER_OUTCOME.PUBLISHED,
  selectors,
  cap = 2,
  manifestChanged = false,
  failFirst = false,
  minIntervalMs = 0,
  nowFn = now,
  stateStore: providedStateStore,
  schema,
}: Scenario = {}) {
  const fetchManifest = vi.fn(async () => rawManifest).mockResolvedValueOnce(rawManifest);
  if (manifestChanged) fetchManifest.mockResolvedValueOnce(`${rawManifest}\n`);
  const fetchImpl = vi.fn(async (url: string) => {
    if (failFirst && url === first.canonical_url) {
      return new Response('missing', { status: 404 });
    }
    return publicArticleResponse(url);
  });
  const create = vi
    .fn(
      async ({ channelId, post }: PublishInput): Promise<PublishResult> => ({
        outcome: BUFFER_OUTCOME.PUBLISHED,
        providerId: `${channelId}:${post.canonical_url}`,
        evidence: {},
      })
    )
    .mockImplementationOnce(async () => ({
      outcome: firstOutcome,
      providerId: 'first-id',
      evidence: {},
    }));
  const stateStore = providedStateStore ?? memoryLedger();

  const summary = await runDistribution({
    mode: 'publish',
    trustedContext: true,
    selectors,
    config: {
      publishEnabled: true,
      enabledPlatforms: platforms,
      platformAccounts: { facebook: 'channel-fb', x: 'channel-x', linkedin: 'channel-li' },
      repository: repo,
      defaultBranch: 'main',
      maxNewArticlesPerRun: cap,
      minNewArticleIntervalMs: minIntervalMs,
      pollDelaysMs: [],
    },
    session: { runId: '456', attempt: 1 },
    now: nowFn,
    rng: () => 0,
    sleep: async () => {},
    fetchManifest,
    fetchImpl,
    githubDeps: { fetchImpl: async (url: string) => actionsResponse(url) },
    stateStore,
    bufferClient: bufferFixture(create, schema),
  });
  expect(summary.trust).toBe('verified');
  const sends = create.mock.calls.map(([{ channelId, post }]) => [post.canonical_url, channelId]);
  const verified = fetchImpl.mock.calls.map(([url]) => url).filter((url) => url !== imageUrl);
  return { summary, sends, verified, stateStore };
}

async function seedAmbiguousBlueskyLedger() {
  const stateStore = memoryLedger();
  const reserved = await recordIntent({
    store: stateStore,
    session: { runId: 'seed', attempt: 1 },
    article: {
      social_id: first.social.id,
      collection_id: first.collection_id,
      canonical_url: first.canonical_url,
    },
    platform: 'bluesky',
    destination: { account_key: blueskyAccountKey },
    payload: {
      frozenPayload: frozenBlueskyRecord,
      payloadHash: blueskyPayloadHash,
      generatorVersion: blueskyGeneratorVersion,
      rkey: blueskyRkey,
      createdAt: blueskyCreatedAt,
      blueskyMicros,
    },
    now,
  });
  expect(reserved.outcome).toBe('applied');

  await recordReconciliation({
    store: stateStore,
    session: { runId: 'seed-reconciliation', attempt: 1 },
    socialId: first.social.id,
    platform: 'bluesky',
    intentId: reserved.intentId as string,
    kind: 'recover-abandoned',
    ownerLiveness: 'finished',
    resolution: { actor: 'test', reason: 'seed an ambiguous Bluesky attempt' },
    now,
  });

  const { state } = await loadState({ store: stateStore });
  expect(state.articles[first.social.id]?.platforms.bluesky).toMatchObject({
    status: 'AMBIGUOUS',
    rkey: blueskyRkey,
    created_at: blueskyCreatedAt,
    frozen_payload: frozenBlueskyRecord,
  });
  return stateStore;
}

async function runBlueskyRetryScenario({ manifestChanged = false } = {}) {
  const stateStore = await seedAmbiguousBlueskyLedger();
  const fetchManifest = vi.fn(async () => rawManifest).mockResolvedValueOnce(rawManifest);
  if (manifestChanged) fetchManifest.mockResolvedValueOnce(`${rawManifest}\n`);
  const fetchImpl = vi.fn(async (url: string) => publicArticleResponse(url));
  const uri = `at://${blueskyAccountKey}/app.bsky.feed.post/${blueskyRkey}`;
  const reconcile = vi.fn(async () => ({
    decision: 'retry-safe' as const,
    proposal: {
      action: 'reissue-same-record' as const,
      rkey: blueskyRkey,
      record: frozenBlueskyRecord,
    },
    evidence: { read: { state: 'absent' } },
  }));
  const putRecord = vi.fn(async () => ({
    outcome: 'confirmed' as const,
    uri,
    cid: 'bafy-retry-confirmed',
    evidence: { phase: 'put', status: 200 },
  }));
  const create = vi.fn(async () => ({
    outcome: BUFFER_OUTCOME.PUBLISHED,
    providerId: 'unexpected-buffer-send',
    evidence: { phase: 'create' },
  }));

  // This orchestration scenario exercises only reconciliation and putRecord.
  const blueskyClient = { reconcile, putRecord } as unknown as ReturnType<
    typeof createBlueskyClient
  >;
  const summary = await runDistribution({
    mode: 'publish',
    trustedContext: true,
    selectors: { articleId: first.social.id, platform: 'bluesky' },
    config: {
      publishEnabled: true,
      enabledPlatforms: ['bluesky'],
      platformAccounts: { bluesky: blueskyAccountKey },
      repository: repo,
      defaultBranch: 'main',
      maxNewArticlesPerRun: 2,
      pollDelaysMs: [],
    },
    session: { runId: '456', attempt: 1 },
    now,
    rng: () => 0,
    sleep: async () => {},
    fetchManifest,
    fetchImpl,
    githubDeps: { fetchImpl: async (url: string) => actionsResponse(url) },
    stateStore,
    bufferClient: bufferFixture(create),
    blueskyClient,
  });
  expect(summary.trust).toBe('verified');
  return { summary, stateStore, reconcile, putRecord, create, uri };
}

describe('social publish candidate orchestration', () => {
  it('stops only the paused channel and sends the other candidates in order', async () => {
    const { sends, summary } = await runScenario({ firstOutcome: BUFFER_OUTCOME.CHANNEL_BLOCKED });
    expect(sends).toEqual([
      [first.canonical_url, 'channel-fb'],
      [first.canonical_url, 'channel-x'],
      [first.canonical_url, 'channel-li'],
      [second.canonical_url, 'channel-x'],
      [second.canonical_url, 'channel-li'],
    ]);
    expect(summary.sent).toMatchObject(
      ['ACCEPTED', 'PUBLISHED', 'PUBLISHED', 'PUBLISHED', 'PUBLISHED'].map((result) => ({ result }))
    );
  });

  it('charges the budget only for the selected article and counts it once across channels', async () => {
    const { sends, verified, summary } = await runScenario({
      cap: 1,
      selectors: { articleId: second.social.id, platform: 'all' },
    });
    expect(verified).toEqual([second.canonical_url]);
    expect(sends).toEqual([
      [second.canonical_url, 'channel-fb'],
      [second.canonical_url, 'channel-x'],
      [second.canonical_url, 'channel-li'],
    ]);
    expect(summary.deferred_new_article_budget).toBe(0);
  });

  it('defers the next article once the eligible-article cap is reached', async () => {
    const { sends, verified, summary } = await runScenario({
      cap: 1,
      selectors: { platform: 'x' },
    });
    expect(sends).toEqual([[first.canonical_url, 'channel-x']]);
    expect(verified).toEqual([first.canonical_url]);
    expect(summary.deferred_new_article_budget).toBe(1);
  });

  it('stops the entire run on provider authentication failure', async () => {
    const { sends, verified, summary } = await runScenario({
      firstOutcome: BUFFER_OUTCOME.AUTH_INVALID,
    });
    expect(sends).toEqual([[first.canonical_url, 'channel-fb']]);
    expect(verified).toEqual([first.canonical_url]);
    expect(summary.warnings).toContain('auth-invalid');
    expect(summary).toHaveProperty('exit_code', 1);
  });

  it('stops before any send when the verified manifest changes', async () => {
    const { sends, verified, summary } = await runScenario({ manifestChanged: true });
    expect(sends).toEqual([]);
    expect(verified).toEqual([first.canonical_url]);
    expect(summary.sent).toEqual([
      { social_id: first.social.id, platform: 'facebook', result: 'MANIFEST_CHANGED' },
    ]);
  });

  it('routes a retry-safe Bluesky entry through putRecord with its frozen key and record', async () => {
    const { summary, stateStore, reconcile, putRecord, create, uri } =
      await runBlueskyRetryScenario();

    expect(reconcile).toHaveBeenCalledWith({
      rkey: blueskyRkey,
      frozenRecord: frozenBlueskyRecord,
    });
    expect(create).not.toHaveBeenCalled();
    expect(putRecord).toHaveBeenCalledTimes(1);
    expect(putRecord).toHaveBeenCalledWith({ rkey: blueskyRkey, record: frozenBlueskyRecord });
    expect(summary.reconciliation).toContainEqual({
      social_id: first.social.id,
      platform: 'bluesky',
      result: 'RETRY_PROPOSED',
    });
    expect(summary.sent).toContainEqual(
      expect.objectContaining({
        social_id: first.social.id,
        platform: 'bluesky',
        result: 'PUBLISHED',
      })
    );

    const { state } = await loadState({ store: stateStore });
    expect(state.articles[first.social.id]?.platforms.bluesky).toMatchObject({
      status: 'PUBLISHED',
      rkey: blueskyRkey,
      created_at: blueskyCreatedAt,
      provider_id: uri,
      uri,
      cid: 'bafy-retry-confirmed',
    });
    expect(state.articles[first.social.id]?.platforms.bluesky).not.toHaveProperty('frozen_payload');
  });

  it('releases a safe Bluesky retry reservation when the manifest changes', async () => {
    const { summary, stateStore, putRecord, create } = await runBlueskyRetryScenario({
      manifestChanged: true,
    });

    expect(summary.sent).toContainEqual({
      social_id: first.social.id,
      platform: 'bluesky',
      result: 'MANIFEST_CHANGED',
    });
    expect(putRecord).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();

    const { state } = await loadState({ store: stateStore });
    expect(state.articles[first.social.id]?.platforms.bluesky).toBeUndefined();
  });

  it('does not let a CHECK_FAILED article consume the per-run budget or block later articles', async () => {
    const { sends, verified, summary } = await runScenario({
      cap: 1,
      failFirst: true,
    });
    expect(sends).toEqual([
      [second.canonical_url, 'channel-fb'],
      [second.canonical_url, 'channel-x'],
      [second.canonical_url, 'channel-li'],
    ]);
    expect(verified).toEqual([first.canonical_url, second.canonical_url]);
    expect(summary.sent).toContainEqual(
      expect.objectContaining({
        social_id: first.social.id,
        platform: 'facebook',
        result: 'CHECK_FAILED',
      })
    );
    expect(summary.deferred_new_article_budget).toBe(0);
    expect(summary).toHaveProperty('exit_code', 1);
  });

  it('enforces the new-article cooldown within a run even when the cap is higher', async () => {
    const { sends, verified, summary } = await runScenario({
      cap: 2,
      minIntervalMs: 180 * 60_000,
    });
    expect(sends).toEqual([
      [first.canonical_url, 'channel-fb'],
      [first.canonical_url, 'channel-x'],
      [first.canonical_url, 'channel-li'],
    ]);
    expect(verified).toEqual([first.canonical_url]);
    expect(summary.deferred_new_article_cooldown).toBe(3);
    expect(summary.deferred_new_article_budget).toBe(0);
  });

  it('enforces the cooldown from the ledger timestamp across runs', async () => {
    const firstRun = await runScenario({ cap: 1 });
    expect(firstRun.sends).toHaveLength(3);
    const insideCooldown = await runScenario({
      cap: 2,
      minIntervalMs: 180 * 60_000,
      nowFn: () => now() + 60 * 60_000,
      stateStore: firstRun.stateStore,
    });
    expect(insideCooldown.sends).toEqual([]);
    expect(insideCooldown.summary.deferred_new_article_cooldown).toBe(3);
    const afterCooldown = await runScenario({
      cap: 2,
      minIntervalMs: 180 * 60_000,
      nowFn: () => now() + 181 * 60_000,
      stateStore: firstRun.stateStore,
    });
    expect(afterCooldown.sends).toEqual([
      [second.canonical_url, 'channel-fb'],
      [second.canonical_url, 'channel-x'],
      [second.canonical_url, 'channel-li'],
    ]);
  });

  it('dry-run reads the real ledger and verifies each pending article once', async () => {
    const firstRun = await runScenario({ cap: 1 });
    const fetchImpl = vi.fn(async (url: string) => publicArticleResponse(url));
    const summary = await runDistribution({
      mode: 'dry-run',
      trustedContext: false,
      config: {
        publishEnabled: true,
        enabledPlatforms: platforms,
        platformAccounts: { facebook: 'channel-fb', x: 'channel-x', linkedin: 'channel-li' },
        repository: repo,
        defaultBranch: 'main',
        maxNewArticlesPerRun: 1,
        pollDelaysMs: [],
      },
      session: { runId: 'dry', attempt: 1 },
      now,
      fetchManifest: async () => rawManifest,
      fetchImpl,
      githubDeps: { fetchImpl: async (url: string) => actionsResponse(url) },
      stateStore: firstRun.stateStore,
    });
    expect(summary.state_source).toBe('ledger');
    const rows = summary.sent as unknown as Array<{
      collection_id: string;
      would_publish: boolean;
    }>;
    expect(rows).toHaveLength(3);
    expect(rows.every((row) => row.collection_id === second.collection_id)).toBe(true);
    expect(rows.every((row) => row.would_publish === true)).toBe(true);
    const fetched = fetchImpl.mock.calls.map(([url]) => url).filter((url) => url !== imageUrl);
    expect(fetched).toEqual([second.canonical_url]);
  });

  it('halts before any send when the Buffer schema preflight fails', async () => {
    const { sends, summary } = await runScenario({
      cap: 1,
      schema: { ok: false, reason: 'schema drift', missing: { assetInput: ['document'] } },
    });
    expect(sends).toEqual([]);
    expect(summary.warnings).toContain('BUFFER_SCHEMA_INCOMPATIBLE');
    expect(summary).toHaveProperty('exit_code', 1);
    expect(summary).toHaveProperty('buffer_schema.ok', false);
  });

  it('fails closed when publish is enabled without any enabled platform', async () => {
    await expect(
      runDistribution({
        mode: 'dry-run',
        trustedContext: false,
        config: {
          publishEnabled: true,
          enabledPlatforms: [],
          platformAccounts: {},
          repository: repo,
          defaultBranch: 'main',
        },
        session: { runId: 'config', attempt: 1 },
        fetchManifest: async () => rawManifest,
      })
    ).rejects.toThrow(/enabledPlatforms/);
  });
});
