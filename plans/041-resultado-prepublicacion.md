# Plan 041 · Bloquear la publicación cuando falla un proceso de validación

## Estado y base

- IN_PROGRESS · P1 · Esfuerzo S · Riesgo Alto · Corrección
- Dependencias · Ninguna
- Planned at · `a1e841a9` · 2026-12-12 · noticiencias
- HEAD local al redactar · `4afc298d`. La evidencia corresponde a la revisión de main indicada arriba.
- Rama sugerida · `advisor/041-resultado-prepublicacion`. Trabajar en una copia aislada. Sin commit, push, PR ni publicación sin autorización.

## Problema

El despliegue de Pages ejecuta el control en .github/workflows/deploy.yml:44–46. Un proceso que termina con código 1 y entrega JSON con estado pass, error o unknown puede dejar avanzar la compilación. Se reprodujo con resultados simulados. No hay evidencia de un despliegue afectado.

## Estado actual y patrón que conservar

En scripts/pre-publish-gate.js:58–90, tras JSON.parse, solo `if (parsed.status === 'fail')` activa hasFailures. Las líneas 146–160 notifican y salen con 1 únicamente si hay fallos. El agregador admite warning en el log. tests/pre-publish-gate.test.ts:5–38 usa `runPrePublishChecks(checks, { runCheck })` con dobles que omiten el código de salida.

## Alcance y control de cambios

Ejecutar primero `git merge-base --is-ancestor a1e841a9 HEAD` y exigir salida 0. Si la copia está atrasada, usar una base que contenga la revisión auditada y estos planes sin alterar trabajo local.

`git diff --stat a1e841a9..HEAD -- scripts/pre-publish-gate.js tests/pre-publish-gate.test.ts`

Solo se pueden cambiar los archivos enumerados en ese comando, este plan y la fila correspondiente de `plans/README.md`. Comparar cualquier diferencia con los fragmentos anteriores. Si cambió el comportamiento de partida, detener y registrar la discrepancia.

## Paso 0 · Línea base

Leer AGENTS.md. Usar Node 24 y npm en una copia desechable sin credenciales de R2 ni webhook. Los archivos derivados del build no se incluyen en el cambio. Ejecutar en orden desde la raíz. Todos los comandos para el ejecutor son declarados, sin ejecución de estas suites durante la planificación.

- `npm ci` · declared · salida 0
- `npm run sync:hero-placeholders && npm run publish:image-derivatives` · declared · salida 0
- `npm run lint && npm run typecheck && npm run validate:content` · declared · salida 0
- `npm run build && npm run test:dist && npm run test:audit` · declared · salida 0
- `npm run test:audit -- tests/pre-publish-gate.test.ts` · declared · salida 0

Confirmar que se recogieron pruebas. Si falla la base, registrar comando y salida, detener sin mezclar reparaciones ajenas.

## Paso 1 · Pruebas de regresión

Actualiza los dobles de proceso para reflejar spawnSync. Parametriza código 0 con pass y warning válidos, fail con 0 y 1, error, estado desconocido o ausente, JSON nulo, código 1 con pass, señal con código null, error de arranque y salida ilegible. Combina fallo y éxito posterior para comprobar orden y acumulación.

Ejecutar `npm run test:audit -- tests/pre-publish-gate.test.ts`. Debe fallar por la condición descrita, con los casos de control todavía verdes. Si la regresión no aparece, revisar la premisa antes de editar producción.

## Paso 2 · Cambio acotado

En runPrePublishChecks acepta únicamente salida normal 0 sin señal ni error y un objeto con estado pass o warning. Mantén diagnósticos fail válidos y sus detalles aunque el proceso termine en 1. Convierte inconsistencias en un diagnóstico error con nombre del control y causa acotada, sin volcar el entorno. Conserva el recorrido completo y la forma de la notificación. Prueba el CLI en copia aislada con un doble local de un control que emita pass y termine en 1, sin red ni webhook configurado.

Ejecutar `npm run test:audit -- tests/pre-publish-gate.test.ts`. Exigir salida 0 con los nuevos casos incluidos.

## Paso 3 · Aceptación y cierre

El doble provoca salida 1, un diagnóstico de error y ningún anuncio de éxito. Con los nueve scripts originales y contenido válido, `env -u BACKEND_WEBHOOK_URL node scripts/pre-publish-gate.js` sale 0 en la copia aislada. El JSON conserva un resultado por control y las advertencias válidas siguen pasando.

Repetir los controles del paso 0 salvo instalación. Exigir salida 0, sin pruebas omitidas del flujo afectado.

- [x] Registrar la regresión observada con las pruebas del paso 1.
- [x] Aplicar el cambio del paso 2 y verificar la suite focalizada.
- [x] Adjuntar evidencia del paso 3 y de todos los controles finales.
- [x] Revisar el diff y actualizar el índice con el estado comprobado.

Verificar `git diff --check` sin errores, `git diff --name-only origin/main...HEAD` y `git status --short` dentro del alcance. Registrar evidencia local, CI y despliegue por separado. Mantener TODO hasta iniciar, IN_PROGRESS durante ejecución y DONE solo con los requisitos de cierre del repositorio.

## Límites y mantenimiento

No editar los nueve productores, el webhook ni deploy.yml. Detener si un productor real documenta otro estado exitoso o si la prueba CLI puede contactar un destino externo. Revisar la lista de estados al incorporar controles. Detener si hacen falta cambios fuera del alcance o si la misma verificación falla dos veces tras intentar corregirla.

## Verificación local · 2026-12-12

Siete regresiones fallaron antes. Pasaron los 13 casos después. Un proceso con pass y salida 1 bloqueó el CLI. Con los productores reales pasaron los nueve controles sin enviar webhooks.

La verificación conjunta cubrió 1111 pruebas Vitest, 126 pruebas de navegador y 22 de consentimiento. Para consentimiento se cambió solo el puerto local de 4322 a 4392. Pendiente de integración y CI remota.
