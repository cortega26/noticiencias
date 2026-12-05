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

PR #471 retira también los enlaces activos a esas rutas en el código. Los
informes fechados que las mencionan conservan su valor como evidencia
histórica. El despliegue público está pendiente de una vía segura que no
active el publisher social.

Una ampliación futura requiere una nueva decisión explícita del operador y
un alcance propio antes de redactar o publicar páginas adicionales.
