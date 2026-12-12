import { describe, expect, it, vi } from 'vitest';

import { runPrePublishChecks } from '../scripts/pre-publish-gate.js';

describe('runPrePublishChecks', () => {
  it('returns diagnostics for all passing checks', () => {
    const checks = [{ name: 'dates' }, { name: 'tags' }];
    const runCheck = vi.fn((check) => ({
      status: 0,
      stdout: JSON.stringify({
        check: check.name,
        status: 'pass',
        filesCount: 0,
        errors: [],
      }),
    }));

    const result = runPrePublishChecks(checks, { runCheck });

    expect(result).toEqual({
      diagnostics: [
        { check: 'dates', status: 'pass', filesCount: 0, errors: [] },
        { check: 'tags', status: 'pass', filesCount: 0, errors: [] },
      ],
      hasFailures: false,
    });
    expect(runCheck).toHaveBeenCalledTimes(checks.length);
  });

  it('marks a failed check and retains its diagnostics', () => {
    const diagnostic = {
      check: 'tags',
      status: 'fail',
      filesCount: 1,
      errors: [{ file: 'post.md', message: 'invalid tag' }],
    };
    function runCheck() {
      return { status: 1, stdout: JSON.stringify(diagnostic) };
    }

    const result = runPrePublishChecks([{ name: 'tags' }], { runCheck });

    expect(result).toEqual({ diagnostics: [diagnostic], hasFailures: true });
  });

  it('records malformed JSON output as an error', () => {
    const result = runPrePublishChecks([{ name: 'images' }], {
      runCheck: () => ({ status: 0, stdout: 'not json' }),
    });

    expect(result.hasFailures).toBe(true);
    expect(result.diagnostics).toEqual([
      {
        check: 'images',
        status: 'error',
        filesCount: 0,
        errors: [{ file: '', message: 'Failed to parse output: not json' }],
      },
    ]);
  });

  it('records a spawn error as an error', () => {
    const result = runPrePublishChecks([{ name: 'frontmatter' }], {
      runCheck: () => ({ error: new Error('spawn timed out'), stdout: '' }),
    });

    expect(result.hasFailures).toBe(true);
    expect(result.diagnostics).toEqual([
      {
        check: 'frontmatter',
        status: 'error',
        filesCount: 0,
        errors: [{ file: '', message: 'Script error: spawn timed out' }],
      },
    ]);
  });

  it.each([
    { status: 1, stdout: '{"status":"pass"}' },
    { status: 1, stdout: '{"status":"warning"}' },
    { status: null, signal: 'SIGTERM', stdout: '{"status":"pass"}' },
    { status: 0, stdout: '{"status":"error"}' },
    { status: 0, stdout: '{"status":"unknown"}' },
    { status: 0, stdout: '{}' },
    { status: 0, stdout: 'null' },
  ])('blocks inconsistent output and keeps later diagnostics for %j', (processResult) => {
    const warning = {
      check: 'tags',
      status: 'warning',
      filesCount: 1,
      errors: [],
    };
    const result = runPrePublishChecks([{ name: 'dates' }, { name: 'tags' }], {
      runCheck: vi
        .fn()
        .mockReturnValueOnce(processResult)
        .mockReturnValueOnce({
          status: 0,
          stdout: JSON.stringify(warning),
        }),
    });
    expect(result.hasFailures).toBe(true);
    expect(result.diagnostics).toEqual([
      expect.objectContaining({ check: 'dates', status: 'error' }),
      warning,
    ]);
  });

  it.each(['warning', 'fail'])('honors %s on normal exit', (status) => {
    const diagnostic = { check: 'tags', status, filesCount: 1, errors: [] };
    const result = runPrePublishChecks([{ name: 'tags' }], {
      runCheck: () => ({ status: 0, stdout: JSON.stringify(diagnostic) }),
    });
    expect(result).toEqual({
      diagnostics: [diagnostic],
      hasFailures: status === 'fail',
    });
  });
});
