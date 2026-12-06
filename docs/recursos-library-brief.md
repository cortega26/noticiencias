# Recursos de Noticiencias — decisión de alcance

> **Estado:** decisión aprobada por el operador el 2026-12-05.
> **Alcance vigente:** conservar una sola página de recursos:
> `/recursos/detector-de-hype/`.
> **Fuera de alcance:** las guías de carbono y exoplanetas y cualquier nueva
> página, hub o expansión de la biblioteca.

Esta decisión reemplaza la propuesta anterior de crear una biblioteca de
varias guías. El plan 005 queda rechazado para ese objetivo. Sus bosquejos y
métricas propuestos ya no constituyen trabajo autorizado.

## Página que permanece

- Fuente: `src/pages/recursos/detector-de-hype.md`.
- Propósito: ayudar a distinguir una afirmación científica, la evidencia que
  la respalda y las conclusiones que todavía no se pueden sostener.
- Superficies activas: portada, menú «Más», página «Acerca de» y rutas LLM.

## Páginas retiradas

- `src/pages/recursos/carbono-bosques-suelos.md`.
- `src/pages/recursos/exoplanetas-atmosferas-biosignaturas.md`.

PR #471 retiró también los enlaces activos a esas rutas en el código. Pages
run #683 desplegó el cambio el 2026-12-05. La portada pública enlaza solo al
Detector de hype; esa ruta carga; las dos rutas retiradas muestran la página
404; y el sitemap enumera únicamente el Detector bajo `/recursos/`. El run
social #274 terminó su dry-run de solo lectura con Publish y Reconcile
omitidos, y `SOCIAL_PUBLISH_ENABLED` quedó restaurado a `true`. Los informes
fechados que mencionan las guías retiradas conservan su valor como evidencia
histórica.

Una ampliación futura requiere una nueva decisión explícita del operador y
un alcance propio antes de redactar o publicar páginas adicionales.
