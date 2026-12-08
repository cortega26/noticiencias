# Plan 037: El cliente funciona con almacenamiento bloqueado y sin JS

> **Instrucciones para el ejecutor**: sigue el plan paso a paso y ejecuta cada
> verificación antes de avanzar. Si ocurre una condición STOP, detente e informa; no
> improvises. Al terminar, actualiza la fila del plan en `plans/README.md`.
>
> **Drift check (ejecútalo primero)**: `git diff --stat c3676bcb..HEAD -- src/components/ds/templates/BasicScripts.astro src/components/common/ApplyColorMode.astro src/components/ds/organisms/Footer.astro src/utils/browser`
> Si algún archivo cambió, compara los extractos de "Estado actual" con el código vivo;
> si no coinciden, trátalo como STOP.

## Estado

- **Prioridad**: P2 · **Esfuerzo**: S · **Riesgo**: BAJO
- **Depende de**: ninguno · **Categoría**: robustez del cliente / accesibilidad
- **Planificado en**: `c3676bcb`, 2026-12-07 · [Informe](audit-2026-12-07.md), hallazgo 7

## Por qué importa

Safari en modo privado estricto, algunos navegadores con bloqueo de cookies de terceros
y ciertos iframes lanzan al acceder a `localStorage`. Si eso ocurre, `BasicScripts` corta
la ejecución y el lector se queda sin menú en móvil. `consent.ts:40` ya documenta y
resuelve el mismo problema para el consentimiento.

## Estado actual

- `BasicScripts.astro:17-30`: `initTheme` lee `localStorage.theme` y `'theme' in localStorage` sin `try/catch`; los handlers del menú, compartir y scroll se registran después.
- `ApplyColorMode.astro:6-33`: copia casi idéntica de `applyTheme`/`initTheme`, con valor por defecto `UI.theme || 'system'` en vez de `UI.theme` (si `UI.theme` no está definido, `BasicScripts` lanza en `defaultTheme.endsWith`).
- `Footer.astro:50`: el contenido del pie tiene `motion-safe:md:opacity-0` y solo aparece cuando el `IntersectionObserver` agrega `intersect:animate-fade`.

## Decisiones

1. Un helper `readThemePreference()` / `writeThemePreference()` en `src/utils/browser/`
   (ubicación que exige `AGENTS.md`) con `try/catch`, reutilizando el patrón de `consent.ts`.
2. `BasicScripts` y `ApplyColorMode` comparten ese helper y el mismo valor por defecto
   (`UI.theme ?? 'system'`). `ApplyColorMode` es inline y bloquea el render: el helper se
   incorpora con `define:vars` o como import de script procesado, lo que mantenga el tema
   aplicado antes del primer pintado (verificar sin parpadeo).
3. El registro de handlers del menú y compartir no depende del éxito de `initTheme`
   (se ejecutan en bloques independientes).
4. El pie es visible por defecto: la clase de opacidad cero solo se agrega desde JS
   (`html.js` o equivalente), o se envuelve en `@media (scripting: enabled)`.

## Pruebas

- Playwright: con `localStorage` reemplazado por un getter que lanza
  (`page.addInitScript`), el menú móvil abre y cierra a 375 px.
- Playwright: con `javaScriptEnabled: false` a 1280 px, el pie es visible (`opacity` distinto de 0).
- Unitaria del helper: lectura y escritura que lanzan → valor por defecto sin excepción.

## Comandos

| Propósito | Comando                                  | Esperado              |
| --------- | ---------------------------------------- | --------------------- |
| Unitarias | `npm run test:audit`                     | verde                 |
| E2E       | `npm run build && CI=1 npm run test:e2e` | verde                 |
| Visual    | `npm run test:visual`                    | sin parpadeo del tema |
| Lint      | `npm run lint`                           | exit 0                |

## Condiciones STOP

- Mover la lógica a un script procesado produce parpadeo del tema oscuro en la primera carga.

## Criterios de cierre

- [ ] Una sola implementación de lectura del tema.
- [ ] Las tres pruebas nuevas en verde.
- [ ] Fila del plan actualizada.
