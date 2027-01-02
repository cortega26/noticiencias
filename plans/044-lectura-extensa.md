# Plan 044 · Lectura de artículos extensos

P1 · M · Riesgo alto si se modifica la interfaz. Base local eddf9d10, 2026-12-31. Depende de ejemplos del plan 274 del collector. Entregar dictamen al plan 280 antes de un piloto visible.

## Decisión

Comprobar primero si el lector puede orientarse, retomar una sección y localizar evidencia en la página actual. Conservar el diseño cuando cumpla. No cambiar la duración estimada, el contrato de posts, el contenido publicado ni añadir seguimiento. No importar contratos internos del collector.

## Alcance y tareas

- [ ] Preparar en una copia aislada ejemplos locales de 600, 1500, 2500 y 4000 palabras con encabezados repetidos, tildes, enlaces, citas, imágenes y una variante sin subtítulos. No incluirlos en el catálogo publicado.
- [ ] Revisar la ruta de artículo, src/layouts/PostLayout.astro y src/utils/reading-stats.ts. Medir lectura, ancho de línea, salto a fuentes, desbordamientos y navegación por teclado. Guardar resultados y capturas antes y después.
- [ ] Si cuesta localizar secciones, probar un índice estático con enlaces a los ID reales de los h2 renderizados. La ruta entrega encabezados tipados, el layout compone y un componente de src/components/ds/ presenta si se justifica. Umbral experimental de ocho minutos y tres h2. Omitir si no hay destinos. Sin analizar Markdown en el layout ni generar slugs paralelos.
- [ ] Comparar 7 y 8 minutos con dos y tres títulos. Cada enlace resuelve a un único destino visible bajo la cabecera, incluso tras volver atrás. Comprobar orden de encabezados, foco, contraste y funcionamiento sin JavaScript. Sin barra de progreso ni dependencias nuevas en este ensayo.
- [ ] Registrar conservar o modificar, motivo y límites de la evidencia. Actualizar plans/README.md y docs/BACKLOG.md.

## Aceptación

Automatizar los casos de frontera con Vitest y la navegación con Playwright si se modifica la interfaz. Verificar manualmente a 375 y 1280 px, sin errores de consola, recortes, imágenes rotas ni cambios de canonical, autoría, atribución o fuentes. Mantener accesibles las notas breves. Probar también un artículo real sin modificar.

Para cambios de interfaz ejecutar npm run lint, npm run typecheck, npm run validate:content, npm run build, npm run test:dist, npm run test:audit y npm run test:e2e en entorno local aislado. Si falla, conservar el diseño anterior y documentar el bloqueo. No desplegar.
