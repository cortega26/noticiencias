# Plan 042 · Emitir fechas y sección de artículos en Open Graph

## Estado y base

- IN_PROGRESS · P2 · Esfuerzo S · Riesgo Alto · Metadatos
- Dependencias · Ninguna
- Planned at · `a1e841a9` · 2026-12-12 · noticiencias
- HEAD local al redactar · `4afc298d`. La evidencia corresponde a la revisión de main indicada arriba.
- Rama sugerida · `advisor/042-open-graph-articulos`. Trabajar en una copia aislada. Sin commit, push, PR ni publicación sin autorización.

## Problema

El layout calcula fechas editoriales y sección, pero los consumidores de Open Graph no las reciben. El cambio es acotado al generador común y conserva el JSON-LD y los enlaces canónicos.

## Estado actual y patrón que conservar

src/layouts/PostLayout.astro:54–60 entrega `'article:published_time': post.publishDate.toISOString()`, modified_time con fallback a publishDate y section opcional. src/components/common/Metadata.astro:71–72 llama a `buildHead({ ...seoProps, openGraph: adaptedOpenGraph })`. OpenGraph en seo.ts:19–29 omite las claves ya tipadas en src/types.d.ts:147–149. En buildHead.ts:95 el patrón es `if (og.type) push({ tag: 'meta', attrs: { property: 'og:type', content: og.type } });`.

## Alcance y control de cambios

Ejecutar primero `git merge-base --is-ancestor a1e841a9 HEAD` y exigir salida 0. Si la copia está atrasada, usar una base que contenga la revisión auditada y estos planes sin alterar trabajo local.

`git diff --stat a1e841a9..HEAD -- src/components/common/seo.ts src/components/common/buildHead.ts tests/metadata-assembly.test.ts`

Solo se pueden cambiar los archivos enumerados en ese comando, este plan y la fila correspondiente de `plans/README.md`. Comparar cualquier diferencia con los fragmentos anteriores. Si cambió el comportamiento de partida, detener y registrar la discrepancia.

## Paso 0 · Línea base

Leer AGENTS.md. Usar Node 24 y npm en una copia desechable sin credenciales de R2 ni webhook. Los archivos derivados del build no se incluyen en el cambio. Ejecutar en orden desde la raíz. Todos los comandos para el ejecutor son declarados, sin ejecución de estas suites durante la planificación.

- `npm ci` · declared · salida 0
- `npm run sync:hero-placeholders && npm run publish:image-derivatives` · declared · salida 0
- `npm run lint && npm run typecheck && npm run validate:content` · declared · salida 0
- `npm run build && npm run test:dist && npm run test:audit` · declared · salida 0
- `npm run test:audit -- tests/metadata-assembly.test.ts tests/social/metadata.test.ts` · declared · salida 0

Confirmar que se recogieron pruebas. Si falla la base, registrar comando y salida, detener sin mezclar reparaciones ajenas.

## Paso 1 · Pruebas de regresión

En tests/metadata-assembly.test.ts usa buildHead y los mocks de configuración existentes. Exige una etiqueta por propiedad para un artículo completo, fechas iguales permitidas, sección omitida si falta o está en blanco y cero propiedades article para website aunque lleguen valores residuales. Comprueba que no cambian canonical, og:type y Twitter.

Ejecutar `npm run test:audit -- tests/metadata-assembly.test.ts tests/social/metadata.test.ts`. Debe fallar por la condición descrita, con los casos de control todavía verdes. Si la regresión no aparece, revisar la premisa antes de editar producción.

## Paso 2 · Cambio acotado

Declara las tres propiedades opcionales con sus claves literales en OpenGraph. Emite solo las presentes para og.type article, por la misma ruta de etiquetas tipadas. Conserva los valores ISO recibidos sin recalcular fechas. Tras el build, inspecciona el HTML de un artículo con sección, uno sin modificación y la portada. Compara con los datos normalizados de cada artículo.

Ejecutar `npm run test:audit -- tests/metadata-assembly.test.ts tests/social/metadata.test.ts`. Exigir salida 0 con los nuevos casos incluidos.

## Paso 3 · Aceptación y cierre

Tras `npm run build`, `rg -l 'property="article:published_time"' dist -g '*.html'` devuelve artículos y `rg 'property="article:' dist/index.html` devuelve 1 sin resultados. Las pruebas cuentan una sola etiqueta por valor y ninguna con undefined, null o cadena vacía.

Repetir los controles del paso 0 salvo instalación. Exigir salida 0, sin pruebas omitidas del flujo afectado.

- [x] Registrar la regresión observada con las pruebas del paso 1.
- [x] Aplicar el cambio del paso 2 y verificar la suite focalizada.
- [x] Adjuntar evidencia del paso 3 y de todos los controles finales.
- [x] Revisar el diff y actualizar el índice con el estado comprobado.

Verificar `git diff --check` sin errores, `git diff --name-only origin/main...HEAD` y `git status --short` dentro del alcance. Registrar evidencia local, CI y despliegue por separado. Mantener TODO hasta iniciar, IN_PROGRESS durante ejecución y DONE solo con los requisitos de cierre del repositorio.

## Límites y mantenimiento

No cambiar el esquema, el layout, las fechas de contenido, el JSON-LD ni añadir etiquetas manuales por ruta. Detener si la adaptación de imágenes ya descarta estos campos antes de buildHead. Mantener alineados los dos tipos OpenGraph. Detener si hacen falta cambios fuera del alcance o si la misma verificación falla dos veces tras intentar corregirla.

## Verificación local · 2026-12-12

Tres regresiones fallaron antes. Pasaron 19 pruebas de metadatos. En 459 páginas del build, los 80 artículos tienen ambas fechas y sección, 20 con fechas iguales. Ninguna página ajena a artículos emitió propiedades article.

La verificación conjunta cubrió 1111 pruebas Vitest, 126 pruebas de navegador y 22 de consentimiento. Para consentimiento se cambió solo el puerto local de 4322 a 4392. Pendiente de integración y CI remota.
