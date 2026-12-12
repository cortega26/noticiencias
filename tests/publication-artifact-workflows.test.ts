import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

interface WorkflowStep {
  name?: string;
  run?: string;
}

interface Workflow {
  on: Record<string, unknown>;
  permissions?: { contents?: string };
  jobs: Record<string, { steps: WorkflowStep[] }>;
}

function readWorkflow(filename: string): Workflow {
  const path = new URL(`../.github/workflows/${filename}`, import.meta.url);
  return load(readFileSync(path, 'utf8')) as Workflow;
}

describe('publication artifact workflows', () => {
  it('builds shared sidecars in Content Guard before validation', () => {
    const workflow = readWorkflow('content-guard.yml');
    const steps = workflow.jobs.validate.steps;
    const prepareIndex = steps.findIndex(
      (step) => step.name === 'Prepare generated content sidecars'
    );
    const lintIndex = steps.findIndex((step) => step.name?.includes('Lint'));

    expect(prepareIndex).toBeGreaterThanOrEqual(0);
    expect(lintIndex).toBeGreaterThan(prepareIndex);
    expect(steps[prepareIndex]?.run).toContain('npm run sync:hero-placeholders');
    expect(steps[prepareIndex]?.run).toContain('npm run publish:image-derivatives');
  });

  it('keeps sync-manifest as a read-only check with no branch push', () => {
    const workflow = readWorkflow('sync-image-derivatives-manifest.yml');
    const job = workflow.jobs['sync-manifest'];
    const commands = job.steps.map((step) => step.run ?? '').join('\n');

    expect(workflow.permissions?.contents).toBe('read');
    expect(job.steps.map((step) => step.name)).toEqual(
      expect.arrayContaining([
        'Generate image derivatives manifest',
        'Validate generated image derivatives manifest',
      ])
    );
    expect(commands).toContain('npm run publish:image-derivatives');
    expect(commands).toContain('npm run check:image-derivatives');
    expect(commands).not.toMatch(/git\s+(?:add|commit|push)\b/);
  });

  it('prepares hero sidecars locally on both article PRs and pushes', () => {
    const workflow = readWorkflow('hero-image-delivery.yml');
    expect(workflow.on).toHaveProperty('pull_request');
    expect(workflow.on).toHaveProperty('push');
    expect(workflow.permissions).toEqual({ contents: 'read' });
    const job = workflow.jobs['hero-delivery'];
    const commands = job.steps.flatMap((step) => step.run?.trim().split('\n') ?? []);
    const required = [
      'npm ci',
      'npm run sync:hero-placeholders',
      'npm run publish:image-derivatives',
      'npm run check:hero-images',
      'npm run check:published-sidecars',
      'npm run check:image-derivatives',
    ];
    expect(commands.filter((command) => required.includes(command))).toEqual(required);
    expect(JSON.stringify(workflow)).not.toMatch(/git\s+(?:add|commit|push|diff)\b|secrets\.R2_/);
  });
});
