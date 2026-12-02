# Ciclo autónomo de calidad visual

## Objetivo

Mejorar Noticiencias por iteraciones pequeñas y comparables. Cada iteración debe corregir un problema visible en el sitio y dejar evidencia de que la experiencia mejoró sin perjudicar lectura, accesibilidad, fidelidad editorial ni rendimiento.

El agente puede inspeccionar, priorizar y aplicar cambios locales reversibles sin pedir confirmación en cada paso. Conserva la versión actual como referencia y descarta una propuesta cuando no muestre una mejora clara. No publica, fusiona ni despliega cambios.

## Qué mide hoy el sitio

`npm run test:visual` recorre ocho rutas representativas en 375 × 812 y 1280 × 900. Comprueba errores de consola y página, imágenes rotas, canonical, desbordamiento horizontal, contenido y capturas vacías. Bloquea los scripts externos de analítica durante el smoke local para evitar tráfico de prueba y falsos errores CORS; rechaza el banner en su contexto aislado y deja las pruebas de consentimiento aparte. Puede guardar la vista de página y la imagen principal con `NOTICIENCIAS_VISUAL_DIR`.

Estas comprobaciones son una barrera técnica; **no puntúan composición, jerarquía, tipografía, calidad de una ilustración ni coherencia editorial**. Para evaluar una ruta concreta, `NOTICIENCIAS_VISUAL_ROUTES` permite sustituir la lista predeterminada por una o más rutas internas separadas por coma. Solo admite rutas del sitio, sin query ni fragmento. Si la variable no está definida, se mantienen las ocho rutas actuales.

Ejemplo para guardar las capturas de una ruta en ambos tamaños:

```bash
NOTICIENCIAS_VISUAL_PORT=4399 \
NOTICIENCIAS_VISUAL_ROUTES='/salud/2026-11-06-las-celulas-madre-de-tus-huesos-pueden-elegir-su-rol-para-repararse/' \
NOTICIENCIAS_VISUAL_DIR=/tmp/noticiencias-visual-before \
npm run test:visual
```

Elige un puerto libre si 4399 está ocupado. La prueba inicia y detiene su vista previa local; las capturas son del build local y no demuestran cómo se ve Producción.

## Una iteración

1. **Fijar el punto de partida.** Confirmar repositorio, rama y cambios existentes; preservar el trabajo local. Elegir una familia de página y una sola cuestión prioritaria: portada, artículo, listado, búsqueda, formulario o página institucional. No intentar rediseñar todo el sitio en una vuelta.
2. **Capturar el antes.** Construir el estado actual y guardar las capturas del área afectada a 375 × 812 y 1280 × 900. Revisar también tema claro u oscuro cuando el cambio afecte colores, contraste o estados del tema.
3. **Diagnosticar con evidencia.** Registrar ruta, tamaño, captura, elemento visible y efecto para el lector. Ordenar hallazgos: bloqueo de lectura o acceso; problema de jerarquía o comprensión; detalle de acabado. Atender primero el hallazgo de mayor impacto.
4. **Elegir una intervención.** Cambiar una causa por vez. Preferir el sistema visual existente salvo que haya evidencia de que no resuelve el problema. No cambiar estilos de portada, colores o tipografía solo por novedad.
5. **Comparar, no presumir.** Generar capturas después bajo las mismas condiciones y ponerlas junto al antes. Valorar cada punto como mejora clara, empate o retroceso en: adecuación editorial, jerarquía y lectura en miniatura, oficio visual, coherencia con la página, precisión y accesibilidad, respuesta al ancho móvil.
6. **Aceptar o descartar.** Conservar el cambio solo si mejora claramente el objetivo de la iteración y no retrocede en precisión, accesibilidad o lectura. Si el resultado es empate, empeora o sigue siendo dudoso tras dos direcciones distintas, conservar la versión actual y registrar que no hubo ganador.
7. **Verificar la página completa.** Ejecutar `npm run test:visual`; revisar a mano 375 px y 1280 px; comprobar consola, imágenes, canonical, desbordamiento, lectura y estados afectados. Ejecutar los checks requeridos por `AGENTS.md`; si se alteran interacciones, recorrer también el flujo afectado con Playwright.
8. **Dejar el resultado auditable.** Añadir una entrada a `docs/VISUAL_QUALITY_LOG.md` con el problema, decisión, evidencia antes/después, checks ejecutados y límites pendientes; incluir las capturas en el PR cuando exista. Para portadas generadas, conservar la anterior, el prompt exacto, la herramienta/modelo disponible, hashes, alt y la frontera entre ilustración y evidencia.

## Regla para portadas e ilustraciones

Primero extraer del artículo qué escena merece ilustrarse y qué incertidumbre debe seguir visible. Crear dos o tres direcciones de composición distintas; no cuatro variaciones de una única idea ni un estilo fijo anti-IA. Evaluar cada candidata dentro de la página y a 375 px junto a la portada actual. La ilustración solo gana si es más específica del tema, se entiende al tamaño de portada, mantiene el tono editorial y no convierte una hipótesis en observación. El modelo de `image_gen` puede no estar expuesto ni ser seleccionable; no atribuir una mejora o un fallo a un modelo sin evidencia.

Cada imagen debe respetar la procedencia, el texto alternativo y los límites científicos de `AGENTS.md`. La sustitución local conserva los bytes anteriores y el registro; aprobación de una dirección de marca o despliegue público queda fuera del ciclo autónomo.

## Cadencia y límites

Aplicar el ciclo en cada cambio visual. Para cobertura sostenida, revisar una familia por ciclo y rotar en este orden: portada, artículos, categorías y temas, búsqueda, formularios y páginas institucionales. Si aparece evidencia de mayor impacto en otra familia, atenderla primero y retomar la rotación después. El agente continúa mientras encuentre problemas concretos y cada cambio supere la comparación; se detiene al no hallar una mejora clara. Esta guía no crea por sí sola una tarea programada: `test:visual` es una herramienta local y sus capturas no sustituyen una verificación posterior a un despliegue real.
