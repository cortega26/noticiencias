# Operación editorial y crecimiento — 22 de octubre de 2026

**Posicionamiento:** ciencia con evidencia en español claro. Primeros portafolios: clima/ecología y espacio. Una unidad editorial sustantiva por semana: reparación o avance de guía; una pieza breve adicional solo si cabe sin reducir revisión. Sin presupuesto nuevo, campañas pagadas, envíos ni publicaciones sociales automáticas.

## Estado de la medición al 2026-12-03

| Fuente               | Evidencia y alcance                                                                                                                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Noticiencias público | GET de [Boletín](https://noticiencias.com/newsletter/) y [ads.txt](https://noticiencias.com/ads.txt) devuelven HTTP 200. El boletín ofrece RSS y carece de formulario de suscripción. El archivo incluye la entrada de Google esperada.       |
| Search Console y GA4 | **UNKNOWN** para las cifras actuales. El conector no devolvió propiedades accesibles durante esta revisión. Las cifras de octubre y noviembre conservan sus respectivos periodos históricos.                                                  |
| AdSense y cobros     | **UNKNOWN** para estado actual de la cuenta, último rastreo del archivo e ingresos. El GET solo acredita disponibilidad pública del archivo.                                                                                                  |
| Portadas             | El [registro visual](../../VISUAL_QUALITY_LOG.md) documenta la comprobación pública de los dos lotes de renovación. La aprobación visual, la revisión científica independiente y los términos de uso comercial requieren su propia evidencia. |

Con cada actualización registrar fuente, ventana, fecha de extracción y cobertura. Usar **UNKNOWN** para cifras sin evidencia vigente. En el seguimiento semanal, anotar la fuente que falta y la decisión que depende de ella. Para RER28 usar el [contrato de métricas](../../EDITORIAL_METRICS.md#3a-returning-engaged-readers-over-28-days-rer28-v1).

## Mapa inicial de oportunidades (histórico)

El snapshot aportado por la investigación del plan cubre 22-sep→19-oct: 22 clics, 169 impresiones, 18 clics de marca visibles. Esta rama no volvió a consultar GSC ni cuenta con una exportación de consultas; los 4 clics restantes **no se clasifican automáticamente como no-marca**. Consultas omitidas/anónimas deben quedar separadas. No se inventan volúmenes de demanda.

### Consulta de Search Console — 3 de noviembre de 2026

Consulta de solo lectura en la interfaz de la propiedad `sc-domain:noticiencias.com`. El informe de páginas indicaba **última actualización 22-oct-2026**, 82 páginas indexadas y 368 sin indexar: 260 con `noindex`, 48 con redirección, 16 con 404, 3 bloqueadas por robots, 40 rastreadas sin indexar y 1 descubierta sin indexar. Son clasificaciones de Google para todas las páginas conocidas, no un conteo de artículos fallidos ni una medición en tiempo real. La interfaz marca «Error» en la validación de `noindex`; esto no demuestra por sí solo que cada exclusión sea accidental.

En los primeros diez ejemplos de «rastreada, actualmente sin indexar» aparecieron las guías `/recursos/carbono-bosques-suelos/` y `/recursos/exoplanetas-atmosferas-biosignaturas/`, junto con ocho feeds `/temas/*/rss.xml`. La tabla mostraba rastreos individuales hasta el 24-oct, aunque el encabezado del informe indicaba actualización del 22-oct; conservar ambas fechas sin deducir el estado actual de cada URL. No se inspeccionaron los 40 ejemplos ni se solicitó validación o indexación.

**Cambio de alcance y despliegue — 2026-12-05:** el operador decidió conservar únicamente `/recursos/detector-de-hype/`. PR #471 retiró del código las dos rutas citadas aquí y Pages #683 desplegó el cambio. La portada pública enlaza solo al Detector, esa ruta carga, las dos rutas retiradas muestran la página 404 y el sitemap solo enumera el Detector entre los recursos. El run social #274 completó su dry-run de solo lectura con Publish y Reconcile omitidos; `SOCIAL_PUBLISH_ENABLED` se restauró a `true`. Las referencias siguientes documentan propuestas históricas, no tareas para publicar.

En Sitemaps, `https://noticiencias.com/sitemap-index.xml` figuraba enviado el 10-oct, leído por última vez el 24-oct, con estado «Correcto» y 102 páginas descubiertas; páginas descubiertas no equivale a páginas indexadas. La vista general mostraba «Sin datos» de Core Web Vitals para móvil y ordenador. Esos datos son un corte histórico anterior al despliegue y no describen la indexación actual ni cierran el gate operativo. El conector GSC Wizard devolvió `subscription_required`; la consulta anterior se hizo directamente en Search Console sin modificar su configuración.

| Familia                     | Evidencia de demanda actual                                           | Página/acción                                                      | Pregunta concreta a resolver                            |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| Marca Noticiencias          | 18 clics visibles en snapshot previo; pendiente refresco              | Portada y Nosotros                                                 | Qué publica el medio y cómo comprueba sus explicaciones |
| Carbono de bosques y suelos | Hipótesis editorial; sin volumen de consulta verificado               | `/recursos/carbono-bosques-suelos/` y enlaces desde bosques/hongos | Diferencia entre flujo, depósito y permanencia          |
| Exoplanetas y biosignaturas | Hipótesis editorial; sin volumen verificado                           | `/recursos/exoplanetas-atmosferas-biosignaturas/`                  | Qué demuestra una señal y qué falta para inferir vida   |
| Eclipse 2027                | Tema citado en plan anterior; consultas exactas no exportadas aquí    | Reparar artículo desde efemérides NASA antes de promoverlo         | Duración máxima frente a duración por lugar             |
| Meta/YouTube y tortuga      | Dos URLs sin indexar en fotografía histórica 18-oct; no estado actual | Revisar contenido/equivalencias y luego inspección GSC por titular | Valor propio frente a cobertura fuente                  |

Exportar consultas y páginas con mismas fechas/país/dispositivo antes de priorizar por búsqueda. Asociar cada consulta visible a una sola página que responda mejor; consolidación solo con equivalencia editorial, sin nuevos micrositios o páginas puerta. La ausencia de consultas no prueba ausencia de interés.

## Rutina con 4 horas por semana

| Tiempo | Resultado revisable                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------ |
| 2 h    | Contrastar afirmaciones materiales y aprobar titular/cuerpo/metadatos finales; el titular registra aprobación real |
| 1 h    | Reparar una prioridad del archivo o contribuir al explicador; dejar evidencia y asuntos abiertos                   |
| 30 min | Revisar un paquete de distribución y posibles contactos; enviar solo con autorización expresa                      |
| 30 min | Asentar métricas, correcciones, incidencias y próxima pregunta del lector                                          |

Hasta 8 h: dedicar capacidad adicional a guías y conversaciones con investigadores, sin inflar volumen. La aprobación humana se invalida si cambia el contenido final. Nunca registrar una revisión que no ocurrió.

## Scorecard semanal copiable

Ventana GSC: 28 d asentados, mismo desfase de cierre cada semana; GA 4: 7/28 d completos en America/Santiago. Copiar fechas exactas, fecha de extracción y enlace/exportación de evidencia. No comparar 7 d con 28 d ni interpretar variaciones porcentuales con conteos mínimos.

| Métrica                                        | Ventana/definición                                                       | Valor     | Evidencia/limitación                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------- |
| Fallos materiales detectados/abiertos/cerrados | Nuevos casos y stock pendiente, separados                                | UNKNOWN   | ID de corrección y verificación; ningún conteo implica aprobación               |
| Minutos de revisión humana                     | Trabajo realizado y registrado, sin estimación IA                        | UNKNOWN   | Responsable y versión revisada                                                  |
| Clics/impresiones no-marca visibles            | Excluir variantes de marca identificadas y clasificar consultas visibles | UNKNOWN   | Exportación GSC; anónimas/no reportadas aparte                                  |
| Clics de marca visibles / no clasificados      | Dos conteos separados                                                    | UNKNOWN   | No restar marca del total y llamar al resto no-marca                            |
| Segunda lectura                                | Sesiones consentidas con ≥2 artículos distintos                          | UNKNOWN   | Eventos disponibles y denominador; si no existe medición, UNKNOWN               |
| Clics a fuentes                                | Eventos consentidos de enlaces externos de evidencia                     | UNKNOWN   | No equiparar a lectura de fuente ni contabilizar sin instrumentación verificada |
| Lectores recurrentes comprometidos             | RER28 v1 del contrato de métricas, sesiones consentidas                  | UNKNOWN   | No representa visitantes que rechazaron analítica                               |
| Referidos y enlaces ganados                    | Sesiones referidas y nuevos enlaces verificados, separados               | UNKNOWN   | No sumar tráfico directo como referido                                          |
| Estado técnico/indexación                      | URLs revisadas y fallos concretos                                        | UNKNOWN   | No es umbral de aprobación AdSense                                              |
| Suscripciones confirmadas                      | Solo tras reactivación verificada del boletín                            | NO APLICA | Formularios ocultos mientras destino/confirmación no se prueben                 |

Consentimiento: no ampliar rastreo ni estimar usuarios no observados. Sin señal o exportación, consignar UNKNOWN, no cero. Cada lunes decidir una reparación prioritaria a partir de gravedad y utilidad, no solo clics.

## Paquetes para revisión, no publicados (estado por pieza)

El operador retiró las propuestas de Carbono y Exoplanetas el 2026-12-05;
se conservan abajo como registro histórico y no deben publicarse ni enlazarse.

| Pieza                  | Mensaje propuesto                                                                                                   | Límite que debe viajar con el enlace                                                                          | Visual/canonical                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Carbono (retirado)     | «¿Cuánto carbono recibe un bosque y cuánto permanece? Una comparación para no confundir flujos con almacenamiento.» | Los datos de regeneración no son una tasa universal ni una garantía de compensación.                          | Diagrama original `carbono-flujo-deposito.svg`; ruta retirada por decisión del operador el 2026-12-05            |
| Exoplanetas (retirado) | «Encontrar una molécula no resuelve si hay vida. Estas cuatro preguntas separan señal, atmósfera y explicación.»    | Modelos y mecanismos no biológicos siguen siendo necesarios; ejemplos fechados, no anuncio de descubrimiento. | Diagrama `exoplanetas-evidencia.svg`; ruta retirada por decisión del operador el 2026-12-05                      |
| Hongos                 | «Corregimos una confusión: transferir carbono a hongos no equivale a guardarlo permanentemente.»                    | La estimación global es incierta y temporal.                                                                  | Imagen generada identificada como ilustración; URL original conservada, solo promover versión corregida aprobada |
| Shanidar               | «Un agujero en un hueso permite una hipótesis de lanza; no identifica por sí solo arma, intención o agresor.»       | Cuidado social y deposición funeraria son interpretaciones.                                                   | Ilustración etiquetada; URL original conservada, revisión humana pendiente                                       |

Alt de cada diagrama en la guía. Al adaptar para cada red mantener la limitación incluso si obliga a acortar el gancho. RSS y enlaces desde artículos relacionados son canales propios disponibles; no se promete newsletter.

## Borradores de contacto — pendientes de autorización

**Destinatario propuesto: equipo de investigación de micorrizas (Hawkins/Field/Kiers), por su canal institucional público a verificar antes de envío.**

Asunto: Una pregunta sobre cómo explicar flujo y permanencia de carbono

Hola: estamos preparando en Noticiencias una guía en español que distingue la asignación anual de carbono al micelio de su permanencia en el suelo. Su síntesis de 2023 es una referencia central. ¿Qué medición considera más importante para evitar que el dato 13,12 Gt CO 2 e/año se interprete como almacenamiento permanente? Nos interesa incorporar una explicación atribuida, si desea participar; enviaríamos el pasaje y contexto antes de publicarlo. No contamos con su revisión ni aval hasta que lo confirme.

**Destinatario propuesto: equipo Webb de exoplanetas de NASA, mediante contacto institucional público a verificar.**

Asunto: Cómo explicar en español una señal atmosférica sin anunciar vida

Hola: a partir de la explicación de Colón y Stark de 2024 estamos preparando una guía que separa tránsito, espectro, molécula e interpretación biológica. ¿Qué observación adicional ayuda más a distinguir contaminación estelar y señal atmosférica en planetas pequeños? Buscamos una respuesta breve y atribuible, con los límites que considere necesarios. Compartiríamos la cita y contexto para comprobar su exactitud; el contacto no implica aval del medio.

**Comunidades:** preparar una explicación autosuficiente de una pregunta real y el esquema pertinente; comprobar reglas de cada comunidad antes de proponer compartir. No publicar enlaces repetidos ni fingir una recomendación espontánea. Ningún mensaje o correo se envió en esta tarea.
