/**
 * Theme preference (light/dark): the only implementation (plan 037).
 *
 * The bootstrap builder below returns the source of a classic script. ApplyColorMode
 * inlines it in `<head>` so the theme is applied before the first paint, which
 * a module script cannot do without a flash. The script publishes
 * `window.NoticienciasTheme`, and `BasicScripts` reuses it on every
 * ClientRouter swap and in the toggle button. That keeps one copy of the
 * resolution rule instead of two.
 *
 * Storage access is wrapped in try/catch: Safari's strict private mode, blocked
 * site data and some iframes throw on merely touching `localStorage`. An
 * uncaught throw here used to abort `BasicScripts` before the menu, share and
 * scroll handlers were bound. Same reasoning as `readConsent` in `./consent`.
 */

export const THEME_STORAGE_KEY = 'theme';

/** Theme used when `UI.theme` is not configured. */
export const DEFAULT_THEME = 'system';

export type ThemeName = 'light' | 'dark';

/** Shape published on `window` by the bootstrap script. */
export interface ThemeController {
  /** Stored preference, or null when unset, invalid or storage is blocked. */
  read(): ThemeName | null;
  /** Persists the preference; false when storage is unavailable. */
  write(theme: ThemeName): boolean;
  /** True for `light:only` / `dark:only`, where the reader cannot switch. */
  locked(): boolean;
  /** Theme to show, from config lock → stored choice → config → OS. */
  resolve(): ThemeName;
  apply(theme: ThemeName): void;
  /** resolve() + apply(); safe to call on every swap. */
  init(): void;
  /** Flips and persists the theme; returns null when locked. */
  toggle(): ThemeName | null;
}

declare global {
  interface Window {
    NoticienciasTheme?: ThemeController;
  }
}

/**
 * Body of the bootstrap script. Expects `DEFAULT_THEME` and `KEY` to be
 * declared before it (see buildThemeBootstrap). Kept as a module constant so
 * the builder stays a thin interpolation.
 */
const THEME_RUNTIME = `  function read() {
    try {
      var value = window.localStorage.getItem(KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch (e) {
      return null;
    }
  }
  function write(theme) {
    try {
      window.localStorage.setItem(KEY, theme);
      return true;
    } catch (e) {
      return false;
    }
  }
  function locked() {
    return DEFAULT_THEME.slice(-5) === ':only';
  }
  function resolve() {
    if (locked()) return DEFAULT_THEME.slice(0, -5) === 'dark' ? 'dark' : 'light';
    var stored = read();
    if (stored) return stored;
    if (DEFAULT_THEME === 'dark' || DEFAULT_THEME === 'light') return DEFAULT_THEME;
    var media = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    return media && media.matches ? 'dark' : 'light';
  }
  function apply(theme) {
    var doc = window.document;
    doc.documentElement.classList.toggle('dark', theme === 'dark');
    doc.querySelectorAll('[data-aw-toggle-color-scheme] > input').forEach(function (input) {
      input.checked = theme !== 'dark';
    });
  }
  function toggle() {
    if (locked()) return null;
    var next = window.document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    apply(next);
    write(next);
    return next;
  }
  var api = window.NoticienciasTheme || {
    read: read,
    write: write,
    locked: locked,
    resolve: resolve,
    apply: apply,
    init: function () {
      apply(resolve());
    },
    toggle: toggle,
  };
  window.NoticienciasTheme = api;
  api.init();
`;

export function buildThemeBootstrap(configuredTheme: string | undefined | null): string {
  const defaultTheme = configuredTheme || DEFAULT_THEME;
  return `(function () {
  var DEFAULT_THEME = ${JSON.stringify(defaultTheme)};
  var KEY = ${JSON.stringify(THEME_STORAGE_KEY)};
${THEME_RUNTIME}})();`;
}
