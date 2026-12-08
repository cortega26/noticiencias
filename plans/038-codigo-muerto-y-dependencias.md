# Plan 038: Tiempo de lectura real y eliminación de código muerto

> **Instrucciones para el ejecutor**: sigue el plan paso a paso y ejecuta cada
> verificación antes de avanzar. Si ocurre una condición STOP, detente e informa; no
> improvises. Al terminar, actualiza la fila del plan en `plans/README.md`.
>
> **Drift check (ejecútalo primero)**: `git diff --stat c3676bcb..HEAD -- astro.config.mjs package.json src/utils src/types.d.ts src/styles src/components/ds/molecules/ArticleRail.astro src/pages/[...slug].astro src/layouts/PostLayout.astro workers/src scripts public tests/compliance.test.ts`
> Si algún archivo cambió, compara los extractos de "Estado actual" con el código vivo;
> si no coinciden, trátalo como STOP.

## Estado

- **Prioridad**: P2 · **Esfuerzo**: M · **Riesgo**: BAJO (con la prueba de referencias)
- **Depende de**: 035, para `/api/status` (se borra allí)
- **Categoría**: deuda técnica / rendimiento · **Planificado en**: `c3676bcb`, 2026-12-07
- [Informe](audit-2026-12-07.md), hallazgos 9 y 10

## Parte A — tiempo de lectura (decisión del dueño: registrar por defecto)

- Estado actual: `src/utils/frontmatter.ts:27,43,66` exporta plugins remark/rehype
  (tiempo de lectura, tablas responsivas, carga diferida de imágenes) que
  `astro.config.mjs` no registra; `blog.ts:248` lee `remarkPluginFrontmatter.readingTime`
  y `PostLayout.astro:151` ("min lectura") nunca aparece en `dist/` (0 coincidencias).
- Acción: registrar **solo** el plugin de tiempo de lectura en `markdown.remarkPlugins`.
  Las tablas ya se resuelven con `.prose table` (`src/assets/styles/tailwind.css:120`) y las
  imágenes con el pipeline existente, así que esos dos plugins y sus dependencias se borran.
- Verificación: `grep -c "min lectura" dist/**/index.html` > 0 en los artículos.
- STOP si el dueño prefiere borrar la función: entonces se borran el archivo, la rama de
  `PostLayout.astro:151`, el campo de `blog.ts:248` y las seis dependencias
  (`reading-time`, `mdast-util-to-string`, `unist-util-visit`, `unified`, `@types/hast`, `@types/mdast`).

## Parte B — eliminación (prueba de referencias por símbolo)

```bash
git grep -n "<símbolo>" -- src scripts workers tests .github package.json astro.config.mjs
```

| Símbolo o archivo                                                                                                                                                                                                    | Acción                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/styles/global.css`                                                                                                                                                                                              | borrar; corregir `docs/migration/LAYOUT_DECISIONS.md:15` y `docs/EDITORIAL_VOICE.md:225`         |
| Tipos de widget de `src/types.d.ts:170-350` (Widget, Headline, Hero, Pricing, Testimonials, Brands, Features, Steps, Faqs, Stats, Contact, Team, Form, Input, Textarea, Video…)                                      | borrar los que no tengan importadores; conservar `Post`, `Taxonomy`, `MetaData` y `CallToAction` |
| `blog.ts:285-288` (`blog*Robots`), `:328` `findPostsBySlugs`, `:343` `findPostsByIds`, `:358` `findLatestPosts`, `:366` `getStaticPathsBlogList`, `:375` `getStaticPathsBlogPost`                                    | borrar con sus flags `isBlog*RouteEnabled` si quedan sin uso                                     |
| Filtro `!post.draft` con `draft: false` fijo (`blog.ts:116,234,268`)                                                                                                                                                 | borrar                                                                                           |
| Rama `'relative'` y `relativeFormatter` de `date.ts:17,27-35`                                                                                                                                                        | borrar                                                                                           |
| `src/utils/directories.ts`, `images.ts:100 resolveImageUrl`, `image-derivatives.ts:142 resetImageDerivativeManifestCache`, `safeFs.ts:20 safeReadDir`, `series.ts:56 getSeriesDossier`                               | borrar si solo los usan pruebas (borrar también esas pruebas)                                    |
| Re-export de `getFormattedDate` en `utils.ts:2`                                                                                                                                                                      | borrar                                                                                           |
| Variante `'sources'` de `ArticleRail.astro:16,26-35,75`                                                                                                                                                              | borrar (las fuentes viven en `TrustPanel`)                                                       |
| Fallback `<Fragment set:html={post.content} />` de `[...slug].astro:28`                                                                                                                                              | borrar                                                                                           |
| `scripts/strip-legacy-source-footer.mjs`, `scripts/utils/match_urls.js` (y la dependencia `csv-parse`), `scripts/utils/extract_urls.py`                                                                              | borrar                                                                                           |
| `public/assets/images/hero-image.png` (5.5 MB) y su chequeo en `tests/compliance.test.ts:75`; `public/images/ai_coding_debate.png`; `public/assets/diagrams/carbono-flujo-deposito.svg`, `exoplanetas-evidencia.svg` | borrar tras buscar la ruta también en `src/content/` y `data/`                                   |
| `src/config.yaml:93` `newsletter_endpoint` y su lectura en `configBuilder.ts:149`                                                                                                                                    | borrar                                                                                           |
| `try/catch` alrededor de `import.meta.glob` (`images.ts:12-20`)                                                                                                                                                      | borrar el `try` (se evalúa en compilación)                                                       |

`scripts/site-audit.ts`, `scripts/broken-link-checker.js` y `scripts/dist-sanity.js` se
solapan: conservar `dist-sanity.js` (está en `verify:ci`) e incorporar lo que solo
hagan los otros dos; borrar el resto.

## Comandos

| Propósito      | Comando                                                             | Esperado  |
| -------------- | ------------------------------------------------------------------- | --------- |
| Alcanzabilidad | `npm run check:reachability`                                        | exit 0    |
| Pruebas        | `npm run test:audit`                                                | verde     |
| Build          | `npm run build && npm run test:dist && npm run check:search-budget` | exit 0    |
| Tipos          | `npm run typecheck`                                                 | 0 errores |
| Lint           | `npm run lint`                                                      | exit 0    |

## Condiciones STOP

- Un símbolo tiene referencias desde el Collector (buscar también en `../noticiencias_news_collector`).
- Un asset de `public/` aparece en frontmatter, en `data/` o en el contenido del Collector.

## Criterios de cierre

- [ ] "min lectura" visible en los artículos (o función eliminada por decisión del dueño).
- [ ] Cada fila de la tabla borrada o anotada con la referencia que la salvó.
- [ ] `npm ls csv-parse` → vacío.
- [ ] Fila del plan actualizada.
