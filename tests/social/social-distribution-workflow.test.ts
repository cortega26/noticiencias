import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

type Job = {
  if?: string;
  needs?: string;
  permissions?: Record<string, string>;
  steps?: Array<{ name?: string; env?: Record<string, string>; run?: string }>;
};

type Workflow = {
  on: {
    schedule?: Array<{ cron: string }>;
    workflow_dispatch?: { inputs?: { mode?: { default?: string; options?: string[] } } };
  };
  jobs: Record<string, Job>;
};

const workflow = load(
  readFileSync(new URL('../../.github/workflows/social-distribution.yml', import.meta.url), 'utf8')
) as Workflow;

const publishStep = workflow.jobs.publish.steps?.find((s) =>
  s.run?.includes('publish.js --execute')
);

describe('social-distribution workflow (paced automatic publishing)', () => {
  it('schedules an hourly heartbeat and exposes dispatch modes including doctor', () => {
    expect(workflow.on.schedule).toEqual([{ cron: '17 * * * *' }]);
    expect(workflow.on.workflow_dispatch?.inputs?.mode?.default).toBe('dry-run');
    expect(workflow.on.workflow_dispatch?.inputs?.mode?.options).toEqual([
      'dry-run',
      'reconcile',
      'publish',
      'doctor',
    ]);
  });

  it('has no workflow_run trigger (article deploys must not burst the backlog)', () => {
    expect(Object.keys(workflow.on)).toEqual(['schedule', 'workflow_dispatch']);
  });

  it('publishes on schedule only when SOCIAL_PUBLISH_ENABLED is true', () => {
    const condition = workflow.jobs.publish.if ?? '';
    expect(condition).toContain("vars.SOCIAL_PUBLISH_ENABLED == 'true'");
    expect(condition).toContain("github.event_name == 'schedule'");
    expect(condition).toContain("inputs.mode == 'publish'");
  });

  it('caps the publish run at one new article with a 180-minute cooldown and keeps write scope only there', () => {
    expect(String(publishStep?.env?.SOCIAL_MAX_NEW_ARTICLES_PER_RUN)).toBe('1');
    expect(String(publishStep?.env?.SOCIAL_MIN_NEW_ARTICLE_INTERVAL_MINUTES)).toBe('180');
    expect(workflow.jobs.publish.permissions?.contents).toBe('write');
    expect(workflow.jobs['dry-run'].permissions?.contents).toBe('read');
    expect(workflow.jobs.doctor.permissions?.contents).toBe('read');
  });

  it('keeps dry-run scheduled, excludes it for doctor, and gates doctor to manual dispatch', () => {
    const dryRun = workflow.jobs['dry-run'].if ?? '';
    expect(dryRun).toContain("github.event_name == 'schedule'");
    expect(dryRun).toContain("inputs.mode != 'doctor'");
    expect(workflow.jobs.doctor.if).toContain("inputs.mode == 'doctor'");
    expect(workflow.jobs.doctor.if).toContain("github.event_name == 'workflow_dispatch'");
  });
});
