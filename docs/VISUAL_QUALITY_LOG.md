# Registro de iteraciones visuales

Una entrada por ciclo completado. Registrar también los empates y retrocesos para no repetirlos como si fueran progreso.

## 2026-12-02 — portada de una noticia retirada

- **Resultado:** la exploración visual de una portada sobre una estrella fue desplazada cuando la auditoría editorial retiró la nota de la rama principal antes de preparar este PR. No se incluye la nueva portada ni su recibo en esta entrega; el artículo y su imagen no se reintroducen.
- **Límite:** una propuesta visual local para contenido retirado no es una mejora vigente del sitio.

## 2026-12-02 — tres portadas científicas activas

- **Rutas y tamaños:** artículo sobre ADN antiguo de tortuga, células madre esqueléticas y microestructuras óseas debatidas, a 375 × 812 y 1280 × 900.
- **Problemas observados:** la foto de tortuga no acreditaba claramente la relación entre el animal y los especímenes; la imagen anterior del fósil mostraba glóbulos rojos definidos pese a la interpretación debatida; la imagen anterior de células madre se sustituyó por una composición más específica que mantiene visible el carácter preliminar.
- **Decisiones:** se eligió un grabado de tortuga con un fragmento apartado y sin conectores; un grabado óseo con la forma rojiza parcialmente oculta por minerales; y un grabado celular con trazos discontinuos hacia formas de hueso y cartílago. Las tres candidatas finales son originales, conceptuales y no representan especímenes ni datos observados.
- **Evidencia:** smoke dirigido de los tres artículos: 6 de 6 combinaciones ruta/viewport aprobadas. Capturas móviles y de escritorio en [`docs/visual-evidence/2026-12-02/`](visual-evidence/2026-12-02/); recibos con prompts, hashes y límites en `docs/image-rights/`.
- **Límites:** no hay aprobación del titular, revisión científica independiente ni despliegue o comprobación en producción. Las portadas de notas retiradas por la auditoría editorial quedan fuera de este cambio.

## 2026-12-02 — tema con una sola historia

- **Rutas y tamaños:** `/categorias/tecnologia/` y `/temas/materia-oscura/`, a 375 × 812 y 1280 × 900.
- **Problema observado:** el tema con una sola historia usaba la fila compacta: miniatura de 96 px en móvil y columna de texto estrecha, aunque el resultado único puede ocupar el espacio principal de la página.
- **Iteración:** en capturas comparables, se cambió a la variante `lead` solo cuando `page.total === 1`; los temas con varias historias mantienen la variante `row`. La categoría de control no cambió.
- **Decisión:** conservar el cambio. En móvil, la imagen pasa a ancho completo y el titular y la fuente disponen de más espacio; en escritorio, imagen y texto forman una entrada destacada. El control de categoría conserva su jerarquía anterior.
- **Evidencia:** comparación antes/después archivada en [`docs/visual-evidence/2026-12-02/`](visual-evidence/2026-12-02/), a móvil y escritorio. El smoke dirigido de esta ruta y reporte pasó sus 4 combinaciones; el smoke completo pasó 16.
- **Límites:** la comparación manual cubre un tema de una historia y una categoría de control; las páginas temáticas con varias historias conservan su diseño y requieren una futura inspección visual representativa. No hay despliegue ni verificación en Producción.

## 2026-12-02 — búsqueda, estado inicial

- **Rutas y tamaños:** `/buscar/`, a 375 × 812 y 1280 × 900.
- **Problema observado:** no apareció un problema concreto de jerarquía, lectura o ajuste entre anchos. El espacio bajo el formulario deja aire antes del pie, sin ocultar instrucciones ni contenido necesario.
- **Iteración:** se revisaron las capturas existentes y no se introdujo una propuesta cosmética sin una mejora clara.
- **Decisión:** conservar la versión actual. En escritorio, el campo y el botón forman una fila proporcionada; en móvil, el botón ocupa el ancho y el orden sigue siendo evidente.
- **Evidencia:** smoke visual completo: 16 combinaciones de ruta/viewport aprobadas en la ejecución registrada para esta rama.
- **Límites:** la revisión manual se centró en el estado inicial sin consulta; no se rediseñaron los resultados ni se hizo despliegue o comprobación en Producción.

## 2026-12-02 — formulario de reporte más visible

- **Rutas y tamaños:** `/reportar-problema/`, a 375 × 812 y 1280 × 900.
- **Problema observado:** en móvil, varias listas informativas empujaban el formulario fuera de la primera vista; en escritorio, el bloque inicial dejaba vacía la mitad derecha.
- **Iteración:** el formulario pasó a la segunda columna junto a la explicación de qué ocurre tras un reporte. En móvil, queda debajo de esa explicación y de la promesa de privacidad. La primera captura detectó además que el texto inicial del selector se cortaba; se acortó a «Selecciona el tipo de problema», sin cambiar opciones ni lógica.
- **Decisión:** conservar la disposición. El selector ya aparece antes de las listas de criterios en móvil y el formulario aprovecha el espacio de escritorio, manteniendo visible el contexto de privacidad.
- **Evidencia:** comparación antes/después archivada en [`docs/visual-evidence/2026-12-02/`](visual-evidence/2026-12-02/), a móvil y escritorio. El smoke dirigido de esta ruta y el formulario pasó sus 4 combinaciones; el smoke completo pasó 16.
- **Límites:** no se cambió el flujo de envío; la comprobación fue local, sin despliegue ni validación en Producción.

## 2026-12-02 — revisión institucional, sin cambio

- **Rutas y tamaños:** `/nosotros/`, `/metodologia/`, `/transparencia/`, `/privacidad/`, `/terminos/`, `/newsletter/` y `/recursos/detector-de-hype/`, a 375 × 812 y 1280 × 900.
- **Problema observado:** no apareció un fallo concreto de lectura, jerarquía o adaptación. Los títulos y el ancho de texto sostienen una lectura continua; RSS ofrece dos acciones claras y el pie queda después del contenido.
- **Iteración:** no se propuso un rediseño sin evidencia de mejora.
- **Decisión:** conservar las páginas actuales.
- **Evidencia:** smoke dirigido: 14 combinaciones de ruta/viewport aprobadas en la revisión local.
- **Límites:** revisión visual local de las primeras vistas en ambos anchos; no hubo despliegue ni comprobación en Producción.

## Validación anterior de la rama aislada — cambios previos

`npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm run build`, `npm run test:dist`, `npm run test:audit` y `npm run test:visual` pasaron sobre el `main` actualizado. El build generó 397 páginas; `test:dist` verificó 419 archivos; Vitest pasó 101 archivos y 1052 pruebas; el smoke general pasó 16 combinaciones de ruta/viewport. Los cambios visuales también pasaron los 4 checks dirigidos de formulario/listado y los 6 de artículos. Sin despliegue ni comprobación en Producción.

## 2026-12-02 — auditoría y renovación de 22 portadas

- **Alcance:** comparación de las 67 portadas activas en hojas de contacto; 22 se renovaron cuando la imagen previa no comunicaba bien el ángulo, presentaba como observado algo inferido o no tenía una relación visual suficientemente clara con el artículo. Las otras 45 se conservaron al no encontrar una mejora concreta.
- **Decisiones:** las nuevas ilustraciones usan diagramas o escenas editoriales conceptuales y hacen visible la incertidumbre en los artículos preliminares o modelados. Las alternativas iniciales con elementos ajenos al texto o detalles que sugerían evidencia directa se rechazaron. Los recibos registran cada prompt, hash, activo anterior y límite de representación.
- **Revisión de página:** las 22 rutas se comprobaron a 375 × 812 y 1280 × 900; 44 de 44 combinaciones del smoke visual pasaron. Las hojas antes/después para las 67 portadas y capturas de las páginas y sus imágenes principales están en [`docs/visual-evidence/2026-12-02/all-article-covers/`](visual-evidence/2026-12-02/all-article-covers/).
- **Validación:** `npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm run publish:image-derivatives`, `npm run build`, `npm run test:dist` y `npm run test:audit` pasaron. El build generó 397 páginas y 874 variantes; `test:dist` verificó 419 archivos; Vitest pasó 101 archivos y 1052 pruebas, con 3 omitidas. La publicación de derivados quedó en modo `github-local-only`, sin subir objetos a R2.
- **Estado y límites:** PR #457 se fusionó en `main` como `d49df17ab91cbdac0b0cd299b7716ed087557294`; el workflow Deploy to GitHub Pages #671 terminó con éxito. `npm run test:deploy -- https://noticiencias.com` pasó. Además, las 22 páginas públicas y sus 22 imágenes principales respondieron HTTP 200, y el texto alternativo de cada portada coincide con su recibo. No se hizo una captura visual desde Producción; las capturas de móvil y escritorio son de la compilación local. La aprobación visual del titular sigue pendiente y no se hizo revisión científica independiente.

## 2026-12-03 — segunda pasada de portadas de artículos

- **Alcance:** se revisaron las 67 portadas activas. En este lote se compararon 33 intentos de renovación con sus imágenes previas; 32 mostraron una mejora clara de relación editorial, lectura o precisión y se aceptaron. La propuesta de Rubin se rechazó porque el objeto no se distingue en miniatura; se mantuvo la portada anterior del observatorio. Las otras nueve imágenes no cambiaron: ocho no tenían una mejora concreta y la de Bienvenidos es el logotipo institucional. Sumadas las 22 renovaciones de PR #457 y las tres portadas v2 de PR #456, quedan 57 portadas renovadas y 10 conservadas.
- **Comparación manual:** cada candidata aceptada se revisó junto a la portada anterior; cuatro hojas de contacto están en [`comparison-01..04.jpg`](visual-evidence/2026-12-03/all-article-covers/). Las composiciones se mantuvieron específicas del artículo, conservaron visible la incertidumbre cuando correspondía y evitaron presentar una ilustración como observación directa. La excepción de Rubin quedó registrada en su recibo y no se incorporó al sitio.
- **Revisión de página:** las 32 rutas se comprobaron a 375 × 812 y 1280 × 900; el smoke aprobó las 64 combinaciones, sin imágenes rotas, errores de consola o página, canonicals inválidos ni desbordamiento horizontal. Capturas comparables por ruta y tamaño, y el listado de rutas, están en [`all-article-covers/`](visual-evidence/2026-12-03/all-article-covers/).
- **Validación local:** `npm run publish:image-derivatives` completó 67 fuentes en modo `github-local-only` y no subió objetos a R2; `npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm run build`, `npm run test:dist`, `npm run test:audit` y `npm run test:visual` pasaron. El build produjo 397 páginas y 874 variantes; `test:dist` verificó 419 archivos; Vitest pasó 101 archivos y 1.052 pruebas.
- **Verificación pública:** PR #459 se fusionó como `fbe22a5e484e76ef2a0eebc1690c90cbe05996c8`. Los workflows Content Guard #47037470242, Hero Image Delivery #47037467077 y Deploy to GitHub Pages #47037466342 pasaron. `npm run test:deploy -- https://noticiencias.com` pasó; las 32 rutas modificadas y sus 32 imágenes principales respondieron HTTP 200, y el canonical, el `alt` y la ruta de imagen coincidieron con el build fusionado. Se actualizaron los recibos de las 32 imágenes aceptadas; el intento rechazado de Rubin conserva su estado.
- **Límites:** las 32 ilustraciones aceptadas se generaron con `image_gen` desde texto, sin imágenes de referencia; se compararon dos o tres candidatas por artículo y la respuesta no expone el modelo empleado. Los recibos guardan los prompts y hashes. No hubo revisión científica independiente ni aprobación visual del titular. La comprobación de producción fue HTTP y no incluyó capturas visuales desde el sitio público; las capturas de móvil y escritorio son del build local.

## 2026-12-05 — cierre y verificación pública del Plan 020

- **Rutas y tamaños:** home, artículo con panel de fuentes, y `/newsletter/`; 375 × 812 y 1280 × 900. Home inspeccionada en claro y oscuro; la portada móvil incluye además la guía aprobada Detector de hype.
- **Resultado:** la portada muestra una sola guía en `/recursos/`; el artículo mantiene límites visibles sin atribuir revisión científica independiente; la página de newsletter ofrece RSS y archivo sin formulario de correo ni promesa de suscripción. No se encontró desbordamiento horizontal.
- **Teclado y metadatos:** Tab llega al enlace para saltar contenido y a los controles del sitio; Enter abre y cierra el menú móvil. Canonical y título únicos comprobados en home, newsletter, categoría, tema, privacidad, metodología, transparencia, guía aprobada y un artículo representativo.
- **Evidencia visual pública:** [home móvil claro](visual-evidence/2026-12-05/plan-020/home-mobile-light.png), [home móvil oscuro](visual-evidence/2026-12-05/plan-020/home-mobile-dark.png), [guía en home móvil oscuro](visual-evidence/2026-12-05/plan-020/home-guide-mobile-dark.png), [home escritorio claro](visual-evidence/2026-12-05/plan-020/home-desktop-light.png), [home escritorio oscuro](visual-evidence/2026-12-05/plan-020/home-desktop-dark.png), [panel móvil claro](visual-evidence/2026-12-05/plan-020/source-panel-mobile-light.png), [panel escritorio oscuro](visual-evidence/2026-12-05/plan-020/source-panel-desktop-dark.png) y [newsletter móvil claro](visual-evidence/2026-12-05/plan-020/newsletter-mobile-light.png).
- **Validación:** smoke visual local, 16 de 16 combinaciones de ruta y viewport; producción en `https://noticiencias.com`, con home, 3 artículos e imágenes, búsqueda, índice de 68 resultados y RSS en HTTP 200, y 3 rutas retiradas en HTTP 404. Los gates completos y los recuentos están en [`plans/020-adsense-reader-experience.md`](../plans/020-adsense-reader-experience.md).
- **Decisión y límites:** cerrar la verificación de experiencia del lector. El muestreo visual no equivale a revisar factual o científicamente cada artículo; aprobación, entrega e ingresos de AdSense siguen sin verificar. La ingestión de GA4 continúa en el Plan 009.
