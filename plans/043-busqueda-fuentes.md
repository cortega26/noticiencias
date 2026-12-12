# Plan 043 · Hacer verificable la búsqueda por fuente sin agrandar el presupuesto

## Estado y base

- IN_PROGRESS · P2 · Esfuerzo M · Riesgo Alto · Búsqueda
- Dependencias · Ninguna
- Planned at · `a1e841a9` · 2026-12-12 · noticiencias
- HEAD local al redactar · `4afc298d`. La evidencia corresponde a la revisión de main indicada arriba.
- Rama sugerida · `advisor/043-busqueda-fuentes`. Trabajar en una copia aislada. Sin commit, push, PR ni publicación sin autorización.

## Problema

El buscador ofrece buscar por fuente y categoría. Las referencias que solo aparecen en el frontmatter quedan fuera. El objetivo es encontrar artículos por títulos de fuentes citadas y categorías sin perjudicar búsquedas existentes. Coordinar con 039 si toca la misma ruta, sin esperar cambios ajenos.

## Estado actual y patrón que conservar

SearchInterface.astro:11 promete «Encuentra artículos por hallazgo, tema, categoría o fuente». src/pages/search.json.js:32–43 pasa `content: stripMarkdown(post.body)` y categories pero omite sources. src/utils/search-config.ts:15 usa `fields: ['title', 'description', 'content', 'tags']`. build-search-index.ts:94–123 separa store e índice. El patrón de tests/search-integration.test.ts:27–32 es `MiniSearch.loadJSON(JSON.stringify(artifact.index), MINI_SEARCH_OPTIONS)`. ADR-0015 documenta texto completo y 150 KiB gzip. El post de guepardos del 17-01-2026 contiene rewilding solo en sus fuentes.

## Alcance y control de cambios

Ejecutar primero `git merge-base --is-ancestor a1e841a9 HEAD` y exigir salida 0. Si la copia está atrasada, usar una base que contenga la revisión auditada y estos planes sin alterar trabajo local.

`git diff --stat a1e841a9..HEAD -- src/components/common/SearchInterface.astro src/pages/search.json.js src/utils/build-search-index.ts src/utils/search.ts src/utils/browser/search-card.ts tests/search-card.test.ts tests/search-integration.test.ts tests/search-content-budget.test.ts tests/playwright/search.test.ts`

Solo se pueden cambiar los archivos enumerados en ese comando, este plan y la fila correspondiente de `plans/README.md`. Comparar cualquier diferencia con los fragmentos anteriores. Si cambió el comportamiento de partida, detener y registrar la discrepancia.

## Paso 0 · Línea base

Leer AGENTS.md. Usar Node 24 y npm en una copia desechable sin credenciales de R2 ni webhook. Los archivos derivados del build no se incluyen en el cambio. Ejecutar en orden desde la raíz. Todos los comandos para el ejecutor son declarados, sin ejecución de estas suites durante la planificación.

- `npm ci` · declared · salida 0
- `npm run sync:hero-placeholders && npm run publish:image-derivatives` · declared · salida 0
- `npm run lint && npm run typecheck && npm run validate:content` · declared · salida 0
- `npm run build && npm run test:dist && npm run test:audit` · declared · salida 0
- `npm run check:search-budget` · declared · salida 0
- `npm run test:e2e -- tests/playwright/search.test.ts` · declared · salida 0
- `npm run test:audit -- tests/search-integration.test.ts tests/search-content-budget.test.ts tests/search-store-slim.test.ts` · declared · salida 0

Confirmar que se recogieron pruebas. Si falla la base, registrar comando y salida, detener sin mezclar reparaciones ajenas.

## Paso 1 · Pruebas de regresión

Mide el gzip inicial y registra los tres primeros resultados de diez consultas de títulos y temas existentes, elegidas antes del cambio. Añade casos con término exclusivo de fuente, categoría exclusiva, títulos duplicados, acentos y post legado sin sources. Verifica también el artefacto producido por la ruta real con rewilding y el enlace al post de guepardos. No simules las fuentes agregándolas al cuerpo de la muestra.

Ejecutar `npm run test:audit -- tests/search-integration.test.ts tests/search-content-budget.test.ts tests/search-store-slim.test.ts`. Debe fallar por la condición descrita, con los casos de control todavía verdes. Si la regresión no aparece, revisar la premisa antes de editar producción.

## Paso 2 · Cambio acotado

Prueba una variante que incorpore títulos únicos de fuentes y categorías como texto adicional de baja ponderación en content antes de normalizar. Usa la colección validada, sin serializar referencias en store ni cambiar el formato v3. Ajusta la frase a la capacidad exacta. Si excede el presupuesto o degrada las diez consultas, descarta esa variante y entrega únicamente texto veraz sobre título, tema y etiquetas con prueba de la interfaz. Registra la decisión y los dos tamaños en el plan. No dejes pruebas de una capacidad descartada.

Ejecutar `npm run test:audit -- tests/search-integration.test.ts tests/search-content-budget.test.ts tests/search-store-slim.test.ts`. Exigir salida 0 con los nuevos casos incluidos.

## Paso 3 · Aceptación y cierre

Ejecuta `npm run build && npm run check:search-budget` y `npm run test:e2e -- tests/playwright/search.test.ts`. Deben pasar. Para incorporar fuentes exige además resultado correcto en ambas consultas exclusivas, las diez referencias iniciales principales aún en el top 3, cuerpo íntegro y cero campos nuevos en store. Si solo cambia el texto, exige idéntico search.json en el mismo corpus y ausencia de promesas sin cobertura.

Comprobar /buscar/ a 375 y 1280 px con teclado, resultados navegables, consola sin errores, imágenes válidas y canonical correcto. Registrar capturas y tamaños.

Repetir los controles del paso 0 salvo instalación. Exigir salida 0, sin pruebas omitidas del flujo afectado.

- [x] Registrar la regresión observada con las pruebas del paso 1.
- [x] Aplicar el cambio del paso 2 y verificar la suite focalizada.
- [x] Adjuntar evidencia del paso 3 y de todos los controles finales.
- [x] Revisar el diff y actualizar el índice con el estado comprobado.

Verificar `git diff --check` sin errores, `git diff --name-only origin/main...HEAD` y `git status --short` dentro del alcance. Registrar evidencia local, CI y despliegue por separado. Mantener TODO hasta iniciar, IN_PROGRESS durante ejecución y DONE solo con los requisitos de cierre del repositorio.

## Límites y mantenimiento

No crear páginas de fuente, cambiar MiniSearch, subir el límite, recortar el cuerpo ni duplicar la normalización del plan 039. Detener si el índice inicial ya excede el presupuesto o cambia su versión. Revisar con corpus idéntico cuando crezca el catálogo. Detener si hacen falta cambios fuera del alcance o si la misma verificación falla dos veces tras intentar corregirla.

## Verificación local · 2026-12-12

El índice pasó de 83 452 a 89 871 bytes gzip sobre 80 artículos. Las diez primeras consultas de SEARCH_REGRESSION_CASES conservaron el primer resultado. La consulta rewilding pasó de cero resultados al artículo de guepardos. Se conservó la versión 3 sin almacenar fuentes en las tarjetas. A 375 y 1280 px se comprobó navegación con teclado, enlaces canónicos, imágenes, consola y recuento en singular. Las dos pruebas del singular fallaron antes y pasaron después.

La verificación conjunta cubrió 1111 pruebas Vitest, 126 pruebas de navegador y 22 de consentimiento. Para consentimiento se cambió solo el puerto local de 4322 a 4392. Pendiente de integración y CI remota.
