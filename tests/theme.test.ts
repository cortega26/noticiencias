/**
 * Plan 037: the theme bootstrap is the only theme implementation and must
 * never throw when storage is blocked. The returned source is executed against
 * a fake `window` (same technique as the consent bootstrap in consent.test.ts).
 */
import { describe, expect, it } from 'vitest';
import {
  buildThemeBootstrap,
  THEME_STORAGE_KEY,
  type ThemeController,
} from '../src/utils/browser/theme';

type FakeInput = { checked: boolean };

interface FakeWindow {
  localStorage?: Pick<Storage, 'getItem' | 'setItem'>;
  matchMedia: (query: string) => { matches: boolean };
  document: {
    documentElement: { classList: DOMTokenListLike };
    querySelectorAll: (selector: string) => FakeInput[];
  };
  NoticienciasTheme?: ThemeController;
}

interface DOMTokenListLike {
  toggle(name: string, force?: boolean): boolean;
  contains(name: string): boolean;
}

function classList(): DOMTokenListLike {
  const names = new Set<string>();
  return {
    toggle(name, force) {
      const on = force ?? !names.has(name);
      if (on) names.add(name);
      else names.delete(name);
      return on;
    },
    contains: (name) => names.has(name),
  };
}

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function blockedStorage(win: FakeWindow) {
  Object.defineProperty(win, 'localStorage', {
    get() {
      throw new Error('SecurityError: access to localStorage is denied');
    },
  });
}

function makeWindow(options: { prefersDark?: boolean; stored?: string } = {}) {
  const inputs: FakeInput[] = [{ checked: false }];
  const win: FakeWindow = {
    localStorage: memoryStorage(
      options.stored === undefined ? {} : { [THEME_STORAGE_KEY]: options.stored }
    ),
    matchMedia: () => ({ matches: options.prefersDark ?? false }),
    document: {
      documentElement: { classList: classList() },
      querySelectorAll: () => inputs,
    },
  };
  return { win, inputs };
}

function boot(win: FakeWindow, configuredTheme?: string) {
  new Function('window', buildThemeBootstrap(configuredTheme))(win);
  return win.NoticienciasTheme as ThemeController;
}

function isDark(win: FakeWindow): boolean {
  return win.document.documentElement.classList.contains('dark');
}

describe('theme bootstrap (plan 037)', () => {
  it('falls back to the default without throwing when storage is blocked', () => {
    const { win } = makeWindow({ prefersDark: true });
    blockedStorage(win);

    const theme = boot(win, 'system');

    expect(theme.read()).toBeNull();
    expect(theme.write('light')).toBe(false);
    expect(isDark(win)).toBe(true);
    expect(() => theme.toggle()).not.toThrow();
    expect(isDark(win)).toBe(false);
  });

  it('treats a missing UI.theme as "system" instead of crashing', () => {
    const { win } = makeWindow({ prefersDark: false });
    const theme = boot(win, undefined);

    expect(theme.locked()).toBe(false);
    expect(theme.resolve()).toBe('light');
  });

  it('prefers a stored choice over config and the OS', () => {
    const { win, inputs } = makeWindow({ prefersDark: false, stored: 'dark' });
    boot(win, 'light');

    expect(isDark(win)).toBe(true);
    expect(inputs[0].checked).toBe(false);
  });

  it('ignores an invalid stored value', () => {
    const { win } = makeWindow({ prefersDark: true, stored: 'sepia' });
    expect(boot(win, 'system').resolve()).toBe('dark');
  });

  it('honours a :only lock over storage and refuses to toggle', () => {
    const { win } = makeWindow({ stored: 'dark' });
    const theme = boot(win, 'light:only');

    expect(theme.locked()).toBe(true);
    expect(isDark(win)).toBe(false);
    expect(theme.toggle()).toBeNull();
    expect(isDark(win)).toBe(false);
  });

  it('persists the toggled theme', () => {
    const { win } = makeWindow({ prefersDark: false });
    const theme = boot(win, 'system');

    expect(theme.toggle()).toBe('dark');
    expect(win.localStorage?.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('reuses the existing controller when the script runs again', () => {
    const { win } = makeWindow();
    const first = boot(win, 'system');
    expect(boot(win, 'system')).toBe(first);
  });
});
