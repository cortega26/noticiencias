import { describe, expect, it } from 'vitest';

import {
  DEV_AUDIT_ALLOWLIST,
  evaluateAuditReport,
  extractGhsaId,
} from '../scripts/check-npm-audit.js';

function makeReport(vulnerabilities: Record<string, unknown>) {
  return {
    auditReportVersion: 2,
    vulnerabilities,
  };
}

describe('check-npm-audit', () => {
  it('extracts GHSA identifiers from GitHub advisory URLs', () => {
    expect(extractGhsaId('https://github.com/advisories/GHSA-42h4-gpjh-8xhf')).toBe(
      'GHSA-42h4-gpjh-8xhf'
    );
    expect(extractGhsaId('https://example.com/no-advisory')).toBeNull();
  });

  it('passes when no vulnerabilities exist', () => {
    const result = evaluateAuditReport(makeReport({}), {
      allowlist: [],
      todayIso: '2026-12-22',
    });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('allows matching non-expired dev-only advisories and transitive wrappers', () => {
    const result = evaluateAuditReport(
      makeReport({
        cheerio: { name: 'cheerio', via: ['domutils'] },
        domutils: {
          name: 'domutils',
          via: [
            {
              name: 'domutils',
              severity: 'high',
              title: 'removeSubsets CPU',
              url: 'https://github.com/advisories/GHSA-42h4-gpjh-8xhf',
            },
          ],
        },
      }),
      {
        allowlist: DEV_AUDIT_ALLOWLIST,
        todayIso: '2026-12-22',
      }
    );

    expect(result.ok).toBe(true);
    expect(result.allowed).toHaveLength(1);
    expect(result.allowed[0].ghsa).toBe('GHSA-42h4-gpjh-8xhf');
  });

  it('fails when an allowlisted advisory has expired', () => {
    const result = evaluateAuditReport(
      makeReport({
        domutils: {
          name: 'domutils',
          via: [
            {
              name: 'domutils',
              severity: 'high',
              title: 'removeSubsets CPU',
              url: 'https://github.com/advisories/GHSA-42h4-gpjh-8xhf',
            },
          ],
        },
      }),
      {
        allowlist: DEV_AUDIT_ALLOWLIST,
        todayIso: '2027-01-23',
      }
    );

    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('expired on 2027-01-22');
  });

  it('fails when any unallowlisted advisory is present alongside allowlisted ones', () => {
    const result = evaluateAuditReport(
      makeReport({
        domutils: {
          name: 'domutils',
          via: [
            {
              name: 'domutils',
              severity: 'high',
              title: 'removeSubsets CPU',
              url: 'https://github.com/advisories/GHSA-42h4-gpjh-8xhf',
            },
          ],
        },
        otherpkg: {
          name: 'otherpkg',
          via: [
            {
              name: 'otherpkg',
              severity: 'moderate',
              title: 'Other issue',
              url: 'https://github.com/advisories/GHSA-aaaa-bbbb-cccc',
            },
          ],
        },
      }),
      {
        allowlist: DEV_AUDIT_ALLOWLIST,
        todayIso: '2026-12-22',
      }
    );

    expect(result.ok).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('GHSA-aaaa-bbbb-cccc');
  });

  it('fails when an allowlisted GHSA appears under a different package', () => {
    const result = evaluateAuditReport(
      makeReport({
        'not-domutils': {
          name: 'not-domutils',
          via: [
            {
              name: 'not-domutils',
              severity: 'high',
              title: 'Spoofed package',
              url: 'https://github.com/advisories/GHSA-42h4-gpjh-8xhf',
            },
          ],
        },
      }),
      {
        allowlist: DEV_AUDIT_ALLOWLIST,
        todayIso: '2026-12-22',
      }
    );

    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('not-domutils');
  });

  it('fails closed on npm audit error payloads', () => {
    const result = evaluateAuditReport(
      { error: { code: 'ENOTFOUND', summary: 'registry unreachable' } },
      { allowlist: DEV_AUDIT_ALLOWLIST, todayIso: '2026-12-22' }
    );

    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('registry unreachable');
  });
});
