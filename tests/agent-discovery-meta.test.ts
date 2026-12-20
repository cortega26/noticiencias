import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

describe('Search for Agents metadata in CommonMeta.astro', () => {
  const commonMetaPath = path.join(__dirname, '../src/components/common/CommonMeta.astro');
  const source = fs.readFileSync(commonMetaPath, 'utf-8');

  it('declares agent:endpoint, agent:method, agent:instructions, and agent:documentation', () => {
    expect(source).toContain('name="agent:endpoint"');
    expect(source).toContain('/.well-known/search?q={query}');
    expect(source).toContain('name="agent:method"');
    expect(source).toContain('name="agent:instructions"');
    expect(source).toContain('name="agent:documentation"');
    expect(source).toContain('/openapi.json');
  });
});
