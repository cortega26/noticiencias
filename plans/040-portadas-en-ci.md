# Plan 040 · Validar portadas nuevas en cada ejecución de CI

## Estado y base

- IN_PROGRESS · P1 · Esfuerzo S · Riesgo Alto · CI
- Dependencias · Ninguna
- Planned at · `a1e841a9` · 2026-12-12 · noticiencias
- HEAD local al redactar · `4afc298d`. La evidencia corresponde a la revisión de main indicada arriba.
- Rama sugerida · `advisor/040-portadas-en-ci`. Trabajar en una copia aislada. Sin commit, push, PR ni publicación sin autorización.

## Problema

Una imagen local nueva puede hacer fallar un PR editorial válido y el push posterior. El contrato de docs/ARCHITECTURE.md:67–73 permite enviar solo Markdown y portada. Cada job tiene su propio checkout. Los archivos generados por Content Guard no llegan a Hero Image Delivery.

## Estado actual y patrón que conservar

En .github/workflows/hero-image-delivery.yml:38–53 se ejecuta `npm run check:image-derivatives` sin preparar el manifiesto. scripts/check-image-derivatives.js:21–31 rechaza una entrada ausente o un hash viejo. El mismo job exige un diff vacío tras sincronizar los placeholders. El patrón de .github/workflows/content-guard.yml:43–48 es `npm run sync:hero-placeholders` seguido de `npm run publish:image-derivatives`. tests/publication-artifact-workflows.test.ts:15–17 ya carga YAML con `load(readFileSync(path, 'utf8'))`.

## Alcance y control de cambios

Ejecutar primero `git merge-base --is-ancestor a1e841a9 HEAD` y exigir salida 0. Si la copia está atrasada, usar una base que contenga la revisión auditada y estos planes sin alterar trabajo local.

`git diff --stat a1e841a9..HEAD -- .github/workflows/hero-image-delivery.yml tests/publication-artifact-workflows.test.ts docs/ARCHITECTURE.md`

Solo se pueden cambiar los archivos enumerados en ese comando, este plan y la fila correspondiente de `plans/README.md`. Comparar cualquier diferencia con los fragmentos anteriores. Si cambió el comportamiento de partida, detener y registrar la discrepancia.

## Paso 0 · Línea base

Leer AGENTS.md. Usar Node 24 y npm en una copia desechable sin credenciales de R2 ni webhook. Los archivos derivados del build no se incluyen en el cambio. Ejecutar en orden desde la raíz. Todos los comandos para el ejecutor son declarados, sin ejecución de estas suites durante la planificación.

- `npm ci` · declared · salida 0
- `npm run sync:hero-placeholders && npm run publish:image-derivatives` · declared · salida 0
- `npm run lint && npm run typecheck && npm run validate:content` · declared · salida 0
- `npm run build && npm run test:dist && npm run test:audit` · declared · salida 0
- `npm run test:audit -- tests/publication-artifact-workflows.test.ts` · declared · salida 0

Confirmar que se recogieron pruebas. Si falla la base, registrar comando y salida, detener sin mezclar reparaciones ajenas.

## Paso 1 · Pruebas de regresión

Amplía readWorkflow en la prueba indicada. Comprueba el orden de comandos del job hero-delivery desde npm ci hasta las verificaciones de imágenes, sidecars y derivados. Exige permisos de lectura, ejecución en PR y push, ausencia de escrituras Git, credenciales R2 y comparaciones que obliguen al autor a versionar JSON generado. Conserva los casos de Content Guard y sync-manifest.

Ejecutar `npm run test:audit -- tests/publication-artifact-workflows.test.ts`. Debe fallar por la condición descrita, con los casos de control todavía verdes. Si la regresión no aparece, revisar la premisa antes de editar producción.

## Paso 2 · Cambio acotado

Prepara los dos archivos en el runner antes de validarlos. Sustituye la exigencia de diff limpio de la allowlist por validación de su resultado. Mantén las comprobaciones de alt, motivo del placeholder y entradas obsoletas. Documenta en ARCHITECTURE los tres jobs y qué comprueba cada uno. En un checkout desechable, sin credenciales, copia una portada local válida con otro nombre, apunta un artículo de prueba a ella y conserva el manifiesto inicial. Ejecuta los comandos del job en orden, luego altera solo el hash generado y repite solo la validación.

Ejecutar `npm run test:audit -- tests/publication-artifact-workflows.test.ts`. Exigir salida 0 con los nuevos casos incluidos.

## Paso 3 · Aceptación y cierre

Para la nueva portada la secuencia completa termina en 0. Con hash alterado, `npm run check:image-derivatives` termina en 1 y menciona el hash. Con alt ausente, `npm run check:hero-images` falla. `npm run check:doc-drift` pasa. Desecha las muestras antes de la validación completa.

Repetir los controles del paso 0 salvo instalación. Exigir salida 0, sin pruebas omitidas del flujo afectado.

- [x] Registrar la regresión observada con las pruebas del paso 1.
- [x] Aplicar el cambio del paso 2 y verificar la suite focalizada.
- [x] Adjuntar evidencia del paso 3 y de todos los controles finales.
- [x] Revisar el diff y actualizar el índice con el estado comprobado.

Verificar `git diff --check` sin errores, `git diff --name-only origin/main...HEAD` y `git status --short` dentro del alcance. Registrar evidencia local, CI y despliegue por separado. Mantener TODO hasta iniciar, IN_PROGRESS durante ejecución y DONE solo con los requisitos de cierre del repositorio.

## Límites y mantenimiento

No cambiar el Collector, las reglas de imágenes, el modo github, los permisos ni los artefactos versionados. Detener si la generación necesita red de escritura, elimina motivos manuales o vuelve imposible detectar entradas realmente huérfanas. Al añadir otro job, verificar el orden en su propio checkout. Detener si hacen falta cambios fuera del alcance o si la misma verificación falla dos veces tras intentar corregirla.

## Verificación local · 2026-12-12

Una portada local nueva reprodujo el rechazo por falta de entrada. Después pasó en el job simulado con 80 artículos. El hash alterado y la portada sin alt fallaron por sus respectivas causas. Pasaron 3 pruebas del workflow y check:doc-drift.

La verificación conjunta cubrió 1111 pruebas Vitest, 126 pruebas de navegador y 22 de consentimiento. Para consentimiento se cambió solo el puerto local de 4322 a 4392. Pendiente de integración y CI remota.

Al ejecutar el pipeline del Collector con el submódulo inicializado, ESLint intentó analizar código externo excluido del proyecto TypeScript. Se amplió el alcance a `eslint.config.mjs` para ignorar únicamente `vendor/impeccable/`. La API de ESLint confirmó que el script externo queda fuera y `src/utils/search.ts` sigue dentro. Pasaron lint, typecheck y validate:content con el submódulo instalado.
