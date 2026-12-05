# Backlog de Noticiencias (frontend)

Estado: vivo
Última reconciliación parcial: 2026-12-03 (prioridades, medición, boletín y portadas). Las demás entradas mantienen la fecha de su evidencia.
Backend: [`docs/BACKLOG.md` del colector](https://github.com/cortega26/noticiencias_news_collector/blob/main/docs/BACKLOG.md)

Este es el único lugar donde se registra **qué falta por hacer** en este repositorio. Los ítems del pipeline editorial que dependen del backend se enlazan, no se repiten.

## Reglas

- **Solo trabajo abierto.** Al cerrar un ítem, se quita de aquí y la evidencia queda en el registro que corresponda (no en este archivo).
- **No sustituye a los registros de evidencia.** Se enlazan y se mantienen donde están: [AdSense LEDGER.md](products/adsense-2026-10/LEDGER.md), los IMPLEMENTATION_LEDGER.md de cada programa y el [`plans/README.md`](../plans/README.md).
- **Cada estado lleva fecha y fuente.** Si dos fuentes se contradicen, se escribe «por verificar»; no se adivina.
- **Dueño:** _Titular_ (decide, aprueba, tiene las cuentas) o _Agente_ (implementa y deja evidencia).
- **Prioridad:** trabajar en calidad editorial, medición de audiencia y autonomía operativa según los objetivos del sitio. El gate de AdSense (§1) condiciona la re-solicitud. El diagnóstico y la línea base del Plan 010 pueden avanzar en paralelo. La [estrategia de largo plazo](strategy/2026-12-02-long-term-operating-strategy.md) sigue marcada como propuesta.
- **Archivo:** los backlogs cerrados y la lista de acciones del operador del 23-sep están en [`archive/backlogs/`](archive/backlogs/).

## 1. Preparación editorial y gate de AdSense

Último estado documentado del reloj de observación: **NO INICIADO** ([LEDGER](products/adsense-2026-10/LEDGER.md), §4 y §5d). Cuando se cumplan G1–G5 y se verifiquen en producción, siguen **4 semanas estables** con evidencia semanal ([GROWTH_OPERATIONS.md](products/adsense-2026-10/GROWTH_OPERATIONS.md)) y **una sola re-solicitud**, que pulsa el titular.

No son requisitos y no deben usarse como metas: 2,5 posts/semana, 8 semanas de constancia, 30 artículos, puntuación ≥8, 95 % de indexación (LEDGER §4).

| #   | Ítem                                                                                                                                                 | Dueño                                                | Estado (fecha)                                                                                                                                                                                                                                  | Se cierra cuando                                                                                                                                                 | Fuente                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | Reevaluar el catálogo vivo y registrar la revisión factual humana de cada artículo. Los retiros y las consolidaciones requieren autorización.        | Titular (revisión, ~4 h/sem) y Agente (reparaciones) | El inventario visual de diciembre cubrió 67 portadas. El triage de 52 artículos de octubre y las 60 fichas locales de noviembre son cortes históricos. Revisar el catálogo público actual y acreditar la aprobación factual.                    | Cada artículo con revisión registrada, o retirado/consolidado con autorización, y ningún fallo material abierto. Un fallo no se compensa con una puntuación alta | LEDGER §3 y §5d; [CONTENT_TRIAGE.md](products/adsense-2026-10/CONTENT_TRIAGE.md); [EDITORIAL_EVIDENCE.md](products/adsense-2026-10/EDITORIAL_EVIDENCE.md) |
| G2  | Cadena editorial: comparación vieja/nueva con un candidato real y aceptación humana semántica; prueba real del crítico con un proveedor autorizado   | Titular (credenciales y aceptación) y Agente         | Plan 191 del backend en PARCIAL; candidatos anteriores retenidos; sin ejecución satisfactoria acreditada (24-oct)                                                                                                                               | Ejecución aceptada y registrada; plan 191 en DONE. El trabajo vive en el backend                                                                                 | LEDGER §5d; [backlog del backend](https://github.com/cortega26/noticiencias_news_collector/blob/main/docs/BACKLOG.md)                                     |
| G3  | Procedencia o sustitución de las portadas con procedencia sin resolver                                                                               | Agente (recibos) y Titular (aprobación visual)       | El registro visual de diciembre documenta 67 portadas auditadas (57 renovadas y 10 conservadas) y comprobación pública de los lotes. Quedan por conciliar los derechos de activos conservados, los términos comerciales y la aprobación visual. | 0 pendientes: cada portada con recibo de procedencia o reemplazada. Ninguna fuente no verificada se da por autorizada                                            | [Registro de derechos](image-rights-register.md) y [registro visual](VISUAL_QUALITY_LOG.md)                                                               |
| G4  | Navegación, metadatos, autoría y promesas del boletín acordes con el comportamiento real; sin inventar revisores humanos ni ocultar asistencia de IA | Agente                                               | El 2026-12-03 el GET público de /newsletter/ devolvió HTTP 200, con enlaces RSS y sin formulario de boletín. Autoría y otras superficies siguen por verificar.                                                                                  | Verificación estricta en producción sin discrepancias entre texto y comportamiento                                                                               | LEDGER §5c; [`plans/020-adsense-reader-experience.md`](../plans/020-adsense-reader-experience.md)                                                         |
| G5  | Checks de producción: rutas, imágenes, canonicals, accesibilidad y regresiones                                                                       | Agente                                               | Smoke de producción y comprobaciones HTTP registrados para los lotes #457 y #459. La evidencia de octubre se conserva en el LEDGER. Comprobar los cambios que queden de G1–G4.                                                                  | Repetir tras cualquier cambio de producto que provenga de G1–G4                                                                                                  | [Registro visual](VISUAL_QUALITY_LOG.md) y LEDGER §5c                                                                                                     |

## 2. Depende del titular

Decisiones y acciones que solo puede ejecutar quien tiene las cuentas o la autoridad editorial.

**Del gate de AdSense (18-oct y 24-oct):**

- [ ] Dedicar las horas de revisión factual de G1 y registrar la aprobación real. No se registra una revisión que no ocurrió.
- [ ] Autorizar o descartar cualquier lista de retiros (hay 6 candidatos propuestos el 18-oct en CONTENT_TRIAGE.md; la reevaluación del 22-oct está en curso).
- [ ] Aprobar visualmente el reemplazo de la portada de Shanidar (el PR #351 ya está fusionado: **por verificar** si la aprobación ocurrió).
- [ ] Confirmar los términos de uso comercial de las ilustraciones generadas (SVG y PNG de generación de imágenes).
- [ ] Verificar el panel de AdSense y el estado de rastreo de ads.txt antes de re-solicitar. El rechazo y la discrepancia de octubre/noviembre son históricos ([LEDGER](products/adsense-2026-10/LEDGER.md), §8). El 2026-12-03 el archivo público devolvió HTTP 200 con la entrada de Google esperada. El estado de cuenta y los ingresos actuales siguen sin verificar.
- [ ] GA4: revisar Google Signals y los vínculos con Google Ads. La política de privacidad declara que están desactivados y hay envíos a `www.google.com/g/collect` (LEDGER §5d). No ampliar el CSP.
- [ ] `public/robots.txt`: `facebookexternalhit` es el rastreador de vistas previas, no de entrenamiento; valorar `meta-externalagent` (LEDGER del 18-oct, **por verificar**).
- [ ] Buttondown: indicar el handle público válido. Ya no bloquea (los formularios están retirados); solo hace falta para reactivar el boletín con destino y doble confirmación probados.

**Acciones de operador heredadas** (lista del 23-sep, archivada en [`archive/backlogs/OPERATOR_PENDING.md`](archive/backlogs/OPERATOR_PENDING.md) con pasos y verificación; **sin reverificar desde esa fecha**):

- [ ] GA4: crear las 12 dimensiones personalizadas y marcar el evento clave (FU-022).
- [ ] Verificación posterior al despliegue de GA4 y Consent Mode, plan 009 ([`ANALYTICS_OPERATOR_CHECKLIST.md`](ANALYTICS_OPERATOR_CHECKLIST.md)).
- [ ] Transform Rule de CSP en Cloudflare (FU-017).
- [ ] Primer informe periódico de crecimiento (`transparencia.md:27`).
- [ ] Plan 048: decisión del registry de enriquecimiento al llegar a ≥200 registros (eran 44 el 23-sep). El trabajo está en el backend.
- [ ] Benchmark LLM con ranking ciego, cuando responda el endpoint de GLM o al ejecutar el plan 084 del backend.
- [ ] FU-024, conversión confirmada del boletín: **depende de que el boletín se reactive**; hoy no aplica.
- [ ] Decisiones de producto: plan 006 (social, premisa invertida), plan 005 (biblioteca de recursos), notificación a lectores de correcciones, feedback de rendimiento social a curaduría.

## 3. Programas y planes abiertos

| Programa o plan                                                                                                             | Estado (fecha y fuente)                                                                                                                                                                         | Siguiente paso                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| SEO 2026-10 ([backlog](products/seo-2026-10/BACKLOG.md), [ledger](products/seo-2026-10/IMPLEMENTATION_LEDGER.md))           | SEO-01 a SEO-15 en NOT_STARTED, estado PLAN_PROPOSED (10-oct). Después se fusionaron #302 y #303, que tocan SEO técnico; **estado actual por verificar**                                        | Reconciliar el ledger con `main` y refrescar Search Console antes de priorizar por demanda                               |
| Auditoría 2026-09 ([backlog](products/audit-2026-09/BACKLOG.md), [ledger](products/audit-2026-09/IMPLEMENTATION_LEDGER.md)) | Waves 2 a 8 en DONE. Waves 0 y 1 constan en REVIEW, y P0-10 y P2-07 también; el ledger de cierre de deuda del 23-sep no los menciona: **por verificar** si ya se fusionaron                     | Confirmar contra `main` y cerrar o fusionar lo que quede en REVIEW                                                       |
| Plan 005, biblioteca de recursos (`plans/005-recursos-library-spike.md`)                                                    | TODO (23-sep)                                                                                                                                                                                   | Decisión del titular (§2). Las dos guías de `/recursos/` ya existen desde #345                                           |
| Plan 006, graduación social (`plans/006-social-graduation-spike.md`)                                                        | BLOCKED: premisa invertida, el flag está en `true` desde el 14-sep (23-sep)                                                                                                                     | Decisión del titular (§2)                                                                                                |
| Plan 009, GA4 y Consent Mode                                                                                                | IN PROGRESS: construido y habilitado el 18-sep; falta la verificación posterior al despliegue (plans/README)                                                                                    | Acción de operador (§2)                                                                                                  |
| [Plan 010, crecimiento medible y monetización](../plans/010-measurable-growth-monetization-system.md)                       | TODO. [RER28 v1](EDITORIAL_METRICS.md#3a-returning-engaged-readers-over-28-days-rer28-v1) definido, sin valor observado.                                                                        | Completar línea base y conciliar el informe 006 del plano de control.                                                    |
| Planes 010 a 019 de la octava pasada (lockfile, UTC, hardening, etc.)                                                       | Constan DONE el 11-oct; el 010 y el 011 dicen «unmerged»: **por verificar** si llegaron a `main`                                                                                                | Comprobar contra `main`                                                                                                  |
| Auditoría profunda 2026-11-22 ([informe](../plans/audit-2026-11-22.md), [índice](../plans/README.md))                       | Planes 021–027 implementados; el 025 se validó localmente en clon aislado (`6abbeca1`) y su parche está en el checkout WIP. Sin merge ni prueba pública; `astro preview` no inició el servidor. | Integrar por el flujo de PR y ejecutar `test:deploy` en una preview; luego priorizar los hallazgos restantes del informe |
| Auditoría profunda 2026-12-04 ([índice](../plans/README.md))                                                                | Planes 028–034 validados localmente (`9924171c`, `aa15eae0`, `776941ce`, `5533daca`, `3b10d2d1`, `2570e444`, `eac6564c`); sin merge ni despliegue.                                              | Revisar integración por PR y luego verificar el estado público, cuando se autorice                                       |
| Plan 020, experiencia de lectura para AdSense                                                                               | Cabecera: «implementación, verificación independiente pendiente». Su contenido se integró en #346: **por verificar** el estado                                                                  | Actualizar la cabecera del plan y cerrar                                                                                 |

**Issues abiertos:** [#233](https://github.com/cortega26/noticiencias/issues/233) (experimento de cadencia de publicación) y [#234](https://github.com/cortega26/noticiencias/issues/234) (Discover Reality Lab). Su progreso se registra en las propias issues.

## 4. Deuda menor heredada (sin verificar)

Pendientes de handoffs antiguos de imágenes (jun-2026). Ninguno bloquea nada y ninguno se reverificó:

- [ ] Directivas `eslint-disable` sin uso en `scripts/check-frontmatter-dates.js`.
- [ ] Seis archivos `.jpg` etiquetados como tales pero con datos WebP.
- [ ] Valorar `<picture>` para un respaldo explícito AVIF y WebP.
- [ ] Reprocesar artículos antiguos de la base de datos del backend para obtener imágenes correctas.
- [ ] Dimensiones de `default.png` en `src/content/posts/2026-02-12-bienvenidos.md`. Pierde sentido si ese post se retira (propuesto en CONTENT_TRIAGE.md).

Detalle y contexto en [`archive/backlogs/`](archive/backlogs/).
