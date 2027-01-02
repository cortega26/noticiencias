import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

interface Step {
  name: string;
  run: string;
  if?: string;
  'continue-on-error'?: boolean;
}

function workflow(file: string) {
  return load(readFileSync(`.github/workflows/${file}`, 'utf8')) as {
    on: { schedule: { cron: string }[] };
    jobs: { check: { steps: Step[] } };
  };
}

describe('Bot Health Watchdog', () => {
  const { steps } = workflow('bot-health.yml').jobs.check;
  const freshness = steps.find((step) => step.name === 'Check bot workflow freshness')!;
  const readiness = steps.find((step) => step.name === 'Check backend readiness')!;

  it('monitors only existing scheduled workflows with their respective age limits', () => {
    const targets = [...freshness.run.matchAll(/^check_fresh "([^"]+)" (\d+)/gm)].map(
      ([, file, hours]) => [file, Number(hours)]
    );
    expect(targets).toEqual([
      ['image-delivery-quota.yml', 30],
      ['sync-contract-snapshot.yml', 192],
    ]);
    for (const [file] of targets)
      expect(workflow(String(file)).on.schedule.length).toBeGreaterThan(0);
  });

  it('checks readiness even after a freshness failure and alerts on either failure', () => {
    expect(readiness.if).toBe('!cancelled()');
    for (const step of [freshness, readiness]) expect(step['continue-on-error']).toBeFalsy();
    const notify = steps.find((step) => step.name === 'Notify on watchdog failure')!;
    expect(notify.if).toBe('failure()');
    expect(steps.indexOf(notify)).toBeGreaterThan(steps.indexOf(readiness));
  });

  it.each([200, 503])('handles readiness HTTP %i without network access', (status) => {
    const result = spawnSync('bash', ['-c', `curl() { echo ${status}; }\n${readiness.run}`]);
    expect(result.status).toBe(status === 200 ? 0 : 1);
  });
});
