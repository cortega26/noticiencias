# Plan 035: Worker de reportes y formulario: errores claros y origen verificado

> **Instrucciones para el ejecutor**: sigue el plan paso a paso y ejecuta cada
> verificación antes de avanzar. Si ocurre una condición STOP, detente e informa; no
> improvises. Al terminar, actualiza la fila del plan en `plans/README.md`.
>
> **Drift check (ejecútalo primero)**: `git diff --stat c3676bcb..HEAD -- workers/src/index.ts workers/src/handlers/report.ts workers/src/handlers/status.ts workers/src/utils/validate.ts workers/wrangler.toml src/components/common/ReportForm.astro`
> Si algún archivo cambió, compara los extractos de "Estado actual" con el código vivo;
> si no coinciden, trátalo como STOP.

## Estado

- **Prioridad**: P1 · **Esfuerzo**: S–M · **Riesgo**: MEDIO (cambia respuestas del Worker en producción)
- **Depende de**: ninguno · **Categoría**: sad paths / seguridad
- **Planificado en**: `c3676bcb`, 2026-12-07 · [Informe](audit-2026-12-07.md), hallazgos 1–3 y parte del 10

## Por qué importa

El formulario de reportes es la vía de los lectores para señalar errores. Hoy muestra un
mensaje duplicado, acepta envíos desde cualquier sitio y, si algo inesperado lanza, la
respuesta no tiene CORS y el formulario solo ve un error de red.

## Estado actual

- `workers/src/handlers/report.ts:47-50`: `return errorResponse(\`Datos inválidos: ${validation.errors.join('; ')}\`, 422);`
- `src/components/common/ReportForm.astro:444-448`: `errorMsg.textContent = errorBody?.error ? \`Datos inválidos: ${errorBody.error}\` : ...`
- `report.ts:24-45`: lee el cuerpo y hace `JSON.parse` sin mirar `Content-Type` ni `Origin`. CORS permite solo `https://noticiencias.com` (`index.ts:153`), pero un POST simple (`text/plain`) no hace preflight.
- `index.ts:47-49`: `if (pathname === '/api/report' && method === 'POST') return handleReport(request, env);` sin `try/catch`; `ctx.passThroughOnException()` aparece recién en `:81`.
- `index.ts:72-74`: cualquier otro método en `/api/*` → 404.
- `index.ts:57-59` y `handlers/status.ts:16-25`: `/api/status` lee `STATUS_KV`, cuyo binding está comentado (`wrangler.toml:36`); siempre responde `unknown` y nada lo consume.
- `utils/validate.ts:114,122`: los mensajes 422 repiten claves y valores enviados por el cliente, sin límite de longitud.

## Decisiones

1. El prefijo "Datos inválidos:" lo pone solo el Worker; el cliente muestra `errorBody.error` tal cual.
2. `/api/report` exige `Content-Type: application/json` (si no → 415) y un `Origin` igual a
   `https://noticiencias.com`, o ausente solo cuando `CF-Connecting-IP` falta en
   desarrollo local (si no → 403). Ambos chequeos van antes de leer el cuerpo y antes del limitador.
3. Cada handler de `/api/*` se envuelve en un `try/catch` que registra el error y devuelve
   500 JSON con CORS. Un método no permitido en una ruta conocida → 405 con `Allow`.
4. Se elimina `/api/status` (handler, ruta, tipo `STATUS_KV` y comentario de `wrangler.toml`).
   Si el dueño lo quiere conservar, es STOP.
5. Los mensajes 422 recortan cada clave o valor a 64 caracteres y no superan 5 errores.

## Pruebas

- Worker (`workers/tests/report.handler.test.ts`, `fetch-boundary.test.ts`): 415 por
  `text/plain`; 403 por `Origin` ajeno; 405 por `GET /api/report`; 500 con CORS cuando
  `env.REPORT_BUCKET.put` lanza un error no previsto; R2 falla y el email responde
  no-2xx → 503 con el código de fase existente; 422 con clave de 10 000 caracteres → mensaje acotado.
- Playwright (`tests/playwright/report-form.test.ts`): el mock del 422 usa el cuerpo real
  del Worker y la página muestra un solo "Datos inválidos:".

## Comandos

| Propósito          | Comando                                                                          | Esperado |
| ------------------ | -------------------------------------------------------------------------------- | -------- |
| Pruebas del Worker | `cd workers && npm test && npm run typecheck`                                    | verde    |
| Formulario         | `npm run build && CI=1 npx playwright test tests/playwright/report-form.test.ts` | verde    |
| Lint               | `npm run lint`                                                                   | exit 0   |

## Condiciones STOP

- Algún cliente legítimo (app, script del Collector, `scripts/`) envía reportes sin `Origin` o con otro `Content-Type`: buscarlo en ambos repos antes de cambiar.
- El dueño quiere conservar `/api/status`.

## Criterios de cierre

- [ ] Pruebas nuevas en verde; cobertura del Worker sin bajar del umbral.
- [ ] `grep -rn "Datos inválidos" src/components` → 0.
- [ ] `grep -rn "api/status\|STATUS_KV" workers/src` → 0.
- [ ] Despliegue del Worker solo con la autorización del dueño (`deploy-worker.yml`).
- [ ] Fila del plan actualizada.
