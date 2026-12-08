# Plan 036: Monitoreo y scripts que pueden fallar

> **Instrucciones para el ejecutor**: sigue el plan paso a paso y ejecuta cada
> verificación antes de avanzar. Si ocurre una condición STOP, detente e informa; no
> improvises. Al terminar, actualiza la fila del plan en `plans/README.md`.
>
> **Drift check (ejecútalo primero)**: `git diff --stat c3676bcb..HEAD -- scripts/check-content-staleness.js scripts/generate-metrics.js scripts/backend-notify.js scripts/r2-image-quota-guard.js scripts/social/publish.js scripts/utils/publication-ids.js scripts/post-publish-callback.js src/integration/index.ts src/pages/llms-full.txt.ts .github/workflows`
> Si algún archivo cambió, compara los extractos de "Estado actual" con el código vivo;
> si no coinciden, trátalo como STOP.

## Estado

- **Prioridad**: P1 · **Esfuerzo**: M · **Riesgo**: BAJO–MEDIO (cambia el resultado de jobs de CI)
- **Depende de**: ninguno · **Categoría**: sad paths / observabilidad
- **Planificado en**: `c3676bcb`, 2026-12-07 · [Informe](audit-2026-12-07.md), hallazgos 4–6 y 8

## Por qué importa

Varias alarmas están escritas de forma que no pueden sonar, y varios scripts de despliegue
pueden colgarse hasta 6 horas o fallar sin decir por qué. Un control que nunca falla da
una falsa sensación de seguridad.

## Estado actual

- `scripts/check-content-staleness.js:42-44`: `const ageMs = now - statSync(filePath).mtimeMs;` → en un checkout nuevo todos los archivos son de hoy. `:28`: `parseInt(...)` sin validar.
- `scripts/generate-metrics.js:182-197`: `let missingDerivatives = 0;` nunca se recalcula; `collectDerivativesHealth` (`:290-298`) depende de ese valor.
- `generate-metrics.js:148-158`: `last_validation` lee `data/pre-publish-diagnostics.json`, que solo existe dentro del job de despliegue; los `catch {}` de `:156,179,191` ocultan un JSON corrupto.
- `fetch` sin `signal`: `backend-notify.js:227`, `r2-image-quota-guard.js:134`, `social/publish.js:1219` (además sin `res.ok` antes de `validateManifest`).
- Jobs sin `timeout-minutes`: `deploy.yml:22,84`, `deploy-worker.yml:18,42`, `image-delivery-quota.yml:33`, `sync-image-derivatives-manifest.yml:15`.
- `scripts/utils/publication-ids.js:123-130`: cualquier error → `MISSING_CONFIG_ERROR`.
- `scripts/post-publish-callback.js:43-48`: `countArticles` devuelve 0 ante un error; `:133`: `main()` sin `.catch`.
- `src/integration/index.ts:79-126`: reescritura de `public/robots.txt` con flag `a+` dentro de un `catch {}` vacío; `public/robots.txt:42` ya declara el sitemap.
- `src/pages/llms-full.txt.ts:10-20`: `readStaticPage` devuelve `''` si falta la página.

## Decisiones

1. La antigüedad se calcula con `review_date ?? corrected_at ?? date` del frontmatter (mismos campos
   que el esquema sellado; no se cambia el contrato). Un umbral inválido → exit 2 con mensaje.
2. `missing_derivatives` se calcula comparando las imágenes referenciadas por los posts
   con las entradas del manifiesto, reutilizando la lógica de `scripts/check-image-derivatives.js`
   (no se reimplementa). `last_validation` se elimina de las métricas commiteadas o se
   publica como artefacto del job de despliegue; se elige lo primero salvo que el
   dashboard lo consuma (STOP).
3. Los `catch {}` de `generate-metrics.js` registran la ruta y el error con `console.warn`
   y marcan la métrica como `unknown`, no como 0.
4. Todo `fetch` de scripts usa `AbortSignal.timeout(15_000)` (o el valor existente del
   script, si hay uno documentado). `social/publish.js` verifica `res.ok`.
5. Cada job listado recibe un `timeout-minutes` realista (duración p95 de las últimas
   corridas × 2, mínimo 10).
6. `publication-ids.js` conserva la causa (`{ cause }`) y distingue configuración faltante de error de red.
7. `post-publish-callback.js`: `countArticles` propaga el error; `main().catch(...)` marca
   `process.exitCode = 1` con un mensaje que aclara que Pages ya se desplegó.
8. Se elimina la reescritura de `robots.txt` de la integración (la línea ya está en `public/`).
9. `llms-full.txt` falla el build si falta una página estática declarada.

## Pruebas

- Staleness: un post con `date` de hace 400 días y `mtime` de hoy → aparece como envejecido.
- Métricas: manifiesto sin una imagen referenciada → `missing_derivatives: 1` y salud `warning`.
- `publication-ids`: un error de red no produce `MISSING_CONFIG_ERROR`.
- `post-publish-callback`: un `throw` en `main` deja `exitCode = 1`.
- `llms-full`: página ausente → error de build con su nombre.

## Comandos

| Propósito          | Comando                                                                              | Esperado                        |
| ------------------ | ------------------------------------------------------------------------------------ | ------------------------------- |
| Unitarias          | `npm run test:audit`                                                                 | verde                           |
| Staleness real     | `node scripts/check-content-staleness.js --json` en un clon nuevo                    | lista posts con más de 180 días |
| Build              | `npm run build && npm run test:dist`                                                 | exit 0                          |
| Lint               | `npm run lint`                                                                       | exit 0                          |
| Duraciones de jobs | `gh run list --workflow deploy.yml --limit 20 --json databaseId,createdAt,updatedAt` | para fijar `timeout-minutes`    |

## Condiciones STOP

- El dashboard del admin o algún reporte consume `last_validation` de `data/metrics/pipeline-metrics.json`.
- La alerta de antigüedad, una vez corregida, abriría decenas de issues: acordar el umbral con el dueño antes de fusionar.

## Criterios de cierre

- [ ] Las cinco pruebas nuevas pasan y fallaban antes.
- [ ] `grep -n "mtimeMs" scripts/check-content-staleness.js` → 0.
- [ ] Todos los jobs listados tienen `timeout-minutes`.
- [ ] Fila del plan actualizada.
