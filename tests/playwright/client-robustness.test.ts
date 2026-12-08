/**
 * Plan 037: the client keeps working when storage is blocked or JS is off.
 *
 * - Safari strict private mode and blocked site data throw on any access to
 *   `localStorage`. The theme code used to read it unguarded, which aborted
 *   BasicScripts before the mobile menu handlers were bound.
 * - Without JS the footer must still be visible: its fade-in only starts hidden
 *   once the IntersectionObserver marks it `no-intersect`.
 */
import { test, expect } from './fixtures';

test.describe('blocked localStorage', () => {
  test('mobile menu opens and closes without page errors', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    // Registered after the fixture's consent seed, so that seed still runs.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    });
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const toggle = page.locator('[data-aw-toggle-menu]');
    const nav = page.locator('#main-navigation');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();

    expect(pageErrors, pageErrors.join('; ')).toEqual([]);
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('footer content is visible at desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // No scrolling needed: without JS nothing observes the footer, so its
    // fade-in (fill-mode both) runs immediately and must end fully opaque.
    const content = page.locator('footer > div.max-w-7xl');
    await expect
      .poll(() => content.evaluate((el) => Number(getComputedStyle(el).opacity)))
      .toBeGreaterThan(0.99);
  });
});
