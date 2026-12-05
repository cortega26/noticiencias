import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSearchArtifact } from '../src/utils/build-search-index';
import { SEARCH_ARTIFACT_VERSION } from '../src/utils/search-config';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('search index cache revalidation', () => {
  it('revalidates search.json once per document session instead of force-caching it', async () => {
    const artifact = buildSearchArtifact([
      {
        title: 'Search cache test',
        url: '/search-cache-test/',
        description: 'Search index fixture.',
        content: 'Cache revalidation fixture content.',
      },
    ]);
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => artifact }));
    vi.stubGlobal('fetch', fetchMock);

    const { loadIndex } = await import('../src/utils/browser/search-index');
    await Promise.all([loadIndex(), loadIndex()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(`/search.json?v=${SEARCH_ARTIFACT_VERSION}`, {
      cache: 'no-cache',
    });
    expect(fetchMock).not.toHaveBeenCalledWith(expect.any(String), { cache: 'force-cache' });
  });
});
