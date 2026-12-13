import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:assets', () => ({
  getImage: vi.fn(),
}));

import { getBreakpoints } from '../src/utils/images-optimization';

describe('getBreakpoints', () => {
  it('bounds constrained layout breakpoints to caller-declared widths and intrinsic image width', () => {
    // PostLayout hero: width=1280, widths=[480, 900, 1280, 1600], source=1536px wide.
    // Must not synthesize upscaled 2560w or 1600w variants beyond the source width.
    const heroBreakpoints = [
      ...new Set(
        getBreakpoints({
          width: 1280,
          breakpoints: [480, 900, 1280, 1600],
          layout: 'constrained',
          intrinsicWidth: 1536,
        })
      ),
    ].sort((a, b) => a - b);

    expect(heroBreakpoints).toEqual([480, 900, 1280]);
  });

  it('preserves 320w and 640w row-thumbnail breakpoints for ArticleCard', () => {
    const cardBreakpoints = [
      ...new Set(
        getBreakpoints({
          width: 640,
          breakpoints: [320, 640, 900, 1200],
          layout: 'constrained',
          intrinsicWidth: 1536,
        })
      ),
    ].sort((a, b) => a - b);

    expect(cardBreakpoints).toEqual([320, 640, 900, 1200]);
  });

  it('never upscales lead card beyond explicit max width 1200w', () => {
    const leadBreakpoints = [
      ...new Set(
        getBreakpoints({
          width: 1200,
          breakpoints: [320, 640, 900, 1200],
          layout: 'constrained',
          intrinsicWidth: 2048,
        })
      ),
    ].sort((a, b) => a - b);

    expect(leadBreakpoints).toEqual([320, 640, 900, 1200]);
  });

  it('falls back to intrinsic width if all requested widths exceed the source image', () => {
    const smallSource = getBreakpoints({
      width: 640,
      breakpoints: [480, 900],
      layout: 'constrained',
      intrinsicWidth: 300,
    });

    expect(smallSource).toEqual([300]);
  });
});
