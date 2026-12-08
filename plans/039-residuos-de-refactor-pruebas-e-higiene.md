# Plan 039: Residuos de refactor, leyes de AGENTS.md, pruebas e higiene

> **Instrucciones para el ejecutor**: sigue el plan por bloques (cada bloque puede ir en
> su propio PR). Si ocurre una condición STOP, detente e informa. Al terminar, actualiza
> la fila del plan en `plans/README.md`.
>
> **Drift check (ejecútalo primero)**: `git diff --stat c3676bcb..HEAD -- AGENTS.md src/layouts/PostLayout.astro src/components src/pages src/utils tests playwright.config.ts .github/workflows/content-guard.yml .gitignore`
> Si algún archivo cambió, compara las referencias con el código vivo; si no coinciden,
> trátalo como STOP.

## Estado

- **Prioridad**: P3 · **Esfuerzo**: M (cuatro bloques S)
- **Depende de**: 038 (comparte `blog.ts`, `ArticleRail.astro` y `date.ts`)
- **Categoría**: arquitectura / pruebas / higiene · **Planificado en**: `c3676bcb`, 2026-12-07
- [Informe](audit-2026-12-07.md), hallazgos 11–14

## Bloque A — leyes de `AGENTS.md` (normalización antes del render)

- **1.** `AGENTS.md:234`: reemplazar "deciding between `ds`, `template`, or `common`" por el mapa vigente (`ds`, `common`, layouts; ADR-0014).
- **2.** Atribución de imágenes: mover la búsqueda de `data/image-attributions.json` de `PostLayout.astro:19,30-33` a `getNormalizedPost` (LAW-F2/F6); el layout recibe el dato ya resuelto.
- **3.** `ArticleRail.astro:26-35`: borrar la copia de `sourceFallback` y usar la de `blog.ts:166-174` (si 038 ya eliminó la variante `sources`, este punto desaparece).
- **4.** `search.json.js:8,26,31`: construir el índice desde `fetchPosts()` (permalinks y tags normalizados); registrar `post.id` en vez de `post.slug`.
- **5.** `search-card.ts:38,102`: dejar de leer `doc.categories` (el índice v3 no lo guarda) o agregar el campo al índice si el presupuesto de `check:search-budget` lo permite; usar el formateador de `date.ts` en vez de un `Intl.DateTimeFormat('es')` por llamada.
- **6.** `dashboard.astro:72`: usar el formateador de `date.ts` con `timeZone` fijo.
- **7.** Rutas escritas a mano → helpers de permalink: `DailyDesk.astro:38,89,169,178`, `SectionFront.astro:64`, `HeaderSearch.astro:113`, `PostLayout.astro:185,193`, `temas/[tag]/[...page].astro:103`, `newsletter.astro:29`, `Analytics.astro:34`, `llms-full.txt.ts`.
- **8.** `set:html` sin comentario de fuente confiable (LAW-F7): `Button.astro:75`, `Footer.astro:68,98,118,128`. Agregar el comentario o pasar a texto si no hace falta HTML.
- **9.** `scripts/generate-metrics.js:172-181`: usar `src/utils/image-delivery-mode.js` en vez de releer el archivo.

## Bloque B — datos estructurados

- **10.** JSON-LD (`PostLayout.astro:68-70`): el logo del publisher apunta a `default.png`
  (2752×1536, 1.4 MB) declarado de 1200×628. Usar un logo liviano del publisher y declarar sus dimensiones reales (verificar los requisitos vigentes de Google para `publisher.logo` antes de elegir el tamaño).
  Validar con la prueba de JSON-LD existente.

## Bloque C — pruebas

- **11.** `tests/contract-sync.test.ts:95,243-266`: en CI pasa vacía. O se define
  `BACKEND_SCHEMA_PATH` en el paso `test:coverage` de `content-guard.yml:195` y se hace
  el sparse checkout del archivo de pruebas del backend, o los casos con dependencia del
  backend se convierten en `it.skipIf(...)` explícitos (visibles como omitidos) y la
  paridad queda a cargo del gate (`content-guard.yml:70-85`). Elegir lo segundo salvo
  que el dueño quiera la doble verificación.
- **12.** Borrar `tests/slug-uniqueness.test.ts` (tautológica).
- **13.** Pruebas que buscan texto en el código: `pagination-config.test.ts:13-47` y
  `quick-wins-regression.test.ts:86,99` → verificar el HTML de `dist/` o borrar;
  `compliance.test.ts:58` → borrar (lo cubre `workers/tests/markdown-negotiation.test.ts:235`).
- **14.** `site-integrity.test.ts:10-12`: usar `describe.skipIf(!existsSync('dist'))` en vez de lanzar al recolectar.
- **15.** Playwright: mantener `retries: 2` en CI, pero agregar un reporte de pruebas inestables
  (`reporter` con salida JSON y un paso que falle o anote si `flaky > 0`).

## Bloque D — higiene

- **16.** `git rm --cached public/CNAME .vscode/settings.json` solo si el despliegue no depende
  de `public/CNAME` (STOP si GitHub Pages lo necesita en el artefacto: en ese caso,
  quitarlo de `.gitignore`).
- **17.** `vendor/impeccable`: reproducir en un clon limpio. Si los symlinks
  `.agents/.claude/.hermes/.opencode/skills/impeccable` quedan colgando, documentar
  `git submodule update --init` en `CONTRIBUTING.md` o quitar el submódulo.
- **18.** Borrar `status/_/` (resto de husky; `core.hooksPath` es `.husky/_`).

## Comandos

| Propósito    | Comando                                                             | Esperado |
| ------------ | ------------------------------------------------------------------- | -------- |
| Lint y leyes | `npm run lint && npm run check:doc-drift`                           | exit 0   |
| Pruebas      | `npm run test:audit && CI=1 npm run test:e2e`                       | verde    |
| Build        | `npm run build && npm run test:dist && npm run check:search-budget` | exit 0   |
| Contrato     | `npm run check:contract-sync`                                       | exit 0   |

## Condiciones STOP

- Mover la atribución a la normalización exige un campo nuevo en el contrato sellado (`src/content.config.ts`): no se toca sin un plan coordinado con el Collector.
- Agregar categorías al índice de búsqueda supera el presupuesto del plan 014.
- GitHub Pages necesita `public/CNAME` en el artefacto.

## Criterios de cierre

- [ ] Bloques A–D cerrados o anotados con la razón para no hacerlos.
- [ ] `grep -rn "template" AGENTS.md` sin la frase retirada.
- [ ] Fila del plan actualizada.
