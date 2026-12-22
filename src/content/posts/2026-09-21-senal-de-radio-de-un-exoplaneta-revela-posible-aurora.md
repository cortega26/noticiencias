---
title: Una señal de radio localizada en Beta Pictoris b apunta a una posible aurora
schema_version: 2
date: 2026-09-21
author: Redacción de Noticiencias
permalink: 'ciencia/2026-09-21-senal-de-radio-de-un-exoplaneta-revela-posible-aurora'
categories:
  - Astronomía
tags:
  - exoplaneta
  - ondas de radio
  - meerkat
  - beta pictoris
excerpt: Un preprint basado en observaciones de MeerKAT localiza emisiones de radio en Beta Pictoris b y propone un origen auroral; la interpretación aún debe confirmarse.
image: '~/assets/images/2026-12-02-beta-pictoris-possible-aurora.png'
image_alt: 'Dos vistas conceptuales de un planeta gaseoso genérico: una sin brillo polar y otra con un arco tenue e incompleto; no es una observación directa.'
source_url: https://arxiv.org/abs/2609.16720
refinery_id: '2955'
headlines_variants:
  question: ¿Qué revela la señal de radio localizada en Beta Pictoris b?
  benefit: Cómo una señal de MeerKAT permite estudiar el campo magnético de un exoplaneta
summary_points:
  - El equipo de Ortiz Ceballos, Berger y Cendes observó el sistema Beta Pictoris con MeerKAT en cuatro épocas entre 2025 y 2026.
  - La posición de la emisión de radio coincide con Beta Pictoris b y se distingue de la estrella anfitriona en el análisis astrométrico del equipo.
  - Las ráfagas variables y muy polarizadas son interpretadas como emisión máser ciclotrónica asociada con una posible aurora.
  - Si la emisión observada hasta 3,5 GHz corresponde a la frecuencia ciclotrónica fundamental, el campo local en la región emisora sería de al menos 1,25 kilogauss.
glossary:
  - term: MeerKAT
    definition: Conjunto de radiotelescopios en Sudáfrica usado para observar el sistema Beta Pictoris en las bandas L y S.
  - term: polarización circular
    definition: Propiedad de una onda cuyo campo eléctrico rota mientras avanza; su intensidad puede ayudar a distinguir mecanismos de emisión de radio.
  - term: máser ciclotrónico de electrones
    definition: Mecanismo de emisión coherente de radio producido por electrones que se mueven en un campo magnético; su frecuencia depende de la intensidad local de ese campo.
  - term: preprint
    definition: Versión de un trabajo científico compartida públicamente fuera de la publicación formal de una revista; su estado de revisión depende de cada trabajo.
fact_check:
  - label: El equipo observó Beta Pictoris con el conjunto MeerKAT, no con otro radiotelescopio.
    status: confirmed
  - label: Los autores localizaron la fuente de radio en la posición de Beta Pictoris b y la separaron de la estrella anfitriona en su análisis con incertidumbres sistemáticas.
    status: confirmed
  - label: La hipótesis de una emisión auroral y la estimación del campo dependen de la interpretación física de las ráfagas observadas.
    status: uncertain
  - label: El estudio está disponible como preprint en arXiv y sus resultados aún requieren evaluación independiente.
    status: confirmed
why_it_matters:
  - La localización astrométrica de una señal de radio puede ayudar a estudiar el magnetismo de un planeta fuera del Sistema Solar.
  - Separar una señal planetaria de la emisión de su estrella es un paso necesario para interpretar futuras observaciones de exoplanetas.
confidence: 'Moderada: la señal y su localización son resultados observacionales del preprint; el origen auroral y el campo magnético se infieren mediante un modelo de emisión.'
requires_uncertainty_note: true
uncertainty_note: El equipo interpreta las ráfagas polarizadas como emisión auroral, pero esa explicación y la intensidad del campo dependen del mecanismo propuesto. El trabajo sigue siendo un preprint.
publication_status: preprint
evidence_subject_type: observational
evidence_detail: Observaciones de radio de Beta Pictoris con MeerKAT y análisis astrométrico de la fuente.
known_points:
  - Se detectó emisión de radio en la posición de Beta Pictoris b en observaciones con MeerKAT.
  - El análisis del equipo distingue esa posición de la estrella anfitriona y del planeta Beta Pictoris c.
  - Las ráfagas muestran alta polarización circular y variabilidad rápida.
open_questions:
  - ¿Se confirmará con nuevas observaciones la modulación de las ráfagas al ritmo de rotación del planeta?
  - ¿La emisión corresponde al máser ciclotrónico propuesto y qué geometría tiene el campo magnético?
  - ¿Se mantendrán las conclusiones después de la revisión por pares?
sources:
  - title: Discovery of radio emission from the exoplanet β Pictoris b
    url: https://arxiv.org/abs/2609.16720
    publisher: arXiv
    date: '2026-09-15'
    role: primary
    doi: 10.48550/arXiv.2609.16720
  - title: Astronomers detected radio signals coming from an exoplanet for the first time
    url: https://www.livescience.com/space/exoplanets/astronomers-detected-radio-signals-coming-from-an-exoplanet-for-the-first-time-spoiler-alert-its-not-aliens
    publisher: Live Science
    date: '2026-09-23'
    role: secondary
corrected_at: '2026-11-02'
correction_summary: La primera versión atribuyó las observaciones al VLA; el estudio utilizó MeerKAT. Se añadieron límites de disponibilidad de datos y código y se precisó cómo interpretar las significancias astrométricas.
social:
  publish: true
  id: 4b7613427d6403c072d8a80d249f7085bc3c3df96104f340860293d36a67ea46
---

**Corrección, 2 de noviembre de 2026.** Precisamos que los valores de 4,4 y 4,8 sigmas son significancias equivalentes calculadas por los autores bajo su modelo estadístico, no distancias angulares medidas directamente en una dimensión.

## Una señal separada de la estrella

Beta Pictoris b es un planeta gigante joven que orbita la estrella Beta Pictoris. El equipo de Kevin N. Ortiz Ceballos, Edo Berger y Yvette Cendes presenta observaciones de radio realizadas con MeerKAT, un conjunto de antenas situado en Sudáfrica. El [artículo científico](https://arxiv.org/abs/2609.16720v1) está disponible como preprint en arXiv desde el 15 de septiembre de 2026.

Las observaciones abarcan cuatro épocas entre febrero de 2025 y mayo de 2026, en las bandas L y S, entre 0,856 y 3,5 gigahercios. El reto no era solo detectar una fuente de radio en el sistema: también había que establecer si su posición correspondía a la estrella, a uno de sus planetas o a una fuente de fondo.

Para comparar esas posibilidades, los autores ajustaron la posición de la señal usando fuentes de referencia vinculadas al marco astrométrico de Gaia y un calibrador con posición medida por interferometría de larga base. Con las incertidumbres instrumentales y sistemáticas incluidas, la posición coincide con la posición calculada de Beta Pictoris b. Bajo su modelo de errores, el equipo expresa la incompatibilidad con la estrella anfitriona y con Beta Pictoris c como significancias equivalentes de 4,4 y 4,8 sigmas, respectivamente. Estas cifras resumen una comparación estadística de posiciones, no una distancia angular medida en una sola dimensión. La localización por sí sola no muestra directamente una aurora en la atmósfera.

## Por qué proponen un origen auroral

En dos de las épocas, la señal presentó ráfagas rápidas con entre 40 % y 70 % de polarización circular. Los autores sostienen que esa combinación de variabilidad, polarización y brillo favorece una emisión coherente conocida como máser ciclotrónico de electrones. En planetas, un proceso de ese tipo puede estar asociado con partículas aceleradas por campos magnéticos y con emisiones aurorales.

La señal alcanzó el límite superior de la banda observada, 3,5 gigahercios. Si corresponde a la frecuencia ciclotrónica fundamental, esa frecuencia implica un campo de al menos 1,25 kilogauss en la zona donde se produjo la emisión. Es una inferencia condicionada por el mecanismo propuesto y describe el campo local en la región emisora; no equivale a medir directamente toda la estructura magnética del planeta.

## Qué falta por confirmar

La posición de la fuente y las características de las ráfagas sostienen la interpretación del equipo. La versión consultada figura en arXiv como enviada a una revista, sin que ello acredite una revisión por pares completada. Además, la separación de aproximadamente ocho horas entre algunas ráfagas podría ser compatible con la rotación estimada de Beta Pictoris b, pero no establece por sí sola una periodicidad. Más seguimiento en radio ayudaría a comprobar esa modulación y a precisar la geometría del campo.

En la versión consultada, los autores indican que algunos bloques de datos podrían seguir bajo un período de exclusividad y que el código de registro astrométrico se facilitará al publicarse el trabajo. Eso limita lo que puede darse por disponible para una reproducción externa inmediata; no demuestra que todos los datos estén cerrados.

La posible aurora es, por tanto, una explicación física de los datos que el equipo considera consistente con las observaciones. La señal localizada, su polarización y la estimación magnética son resultados del estudio; la confirmación del mecanismo y sus implicaciones depende de nuevas observaciones y de la revisión del preprint.

Una [cobertura de Live Science](https://www.livescience.com/space/exoplanets/astronomers-detected-radio-signals-coming-from-an-exoplanet-for-the-first-time-spoiler-alert-its-not-aliens) recoge también la opinión de la astrónoma Suzanne Aigrain sobre el interés de futuras mediciones magnéticas en planetas más pequeños. Esa entrevista pertenece a Live Science; no prueba que Beta Pictoris b sea habitable.

<!-- source_identity: source_id=arxiv; source_name=arXiv preprint -->
