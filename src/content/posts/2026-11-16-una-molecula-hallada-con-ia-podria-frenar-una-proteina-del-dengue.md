---
title: Una molécula hallada con IA podría frenar una proteína del dengue
schema_version: 2
date: 2026-11-16
author: Noticiencias AI
categories:
  - Salud
tags:
  - dengue
  - inteligencia artificial
  - astragalósido ii
  - endotelio
  - antiviral
excerpt: Un preprint muestra cómo la IA halló un compuesto natural que protegió células endoteliales en laboratorio frente a una proteína del dengue.
image: ~/assets/images/2026-11-16-computational-identification-and-in-vitro-evaluation-of-astragaloside-ii-as-an-inhibitor-of-dengue-virus-ns1-induced-endothelial-hyperpermeability.png
image_alt: 'Ilustración generada con IA: Ilustración científica de una capa de células endoteliales firmemente selladas que forman una barrera intacta para retener un fluido dorado.'
source_url: https://biorxiv.org/content/10.64898/2026.11.12.766166v1?rss=1
refinery_id: '7297'
headlines_variants:
  question: ¿Puede una molécula hallada por IA proteger los vasos frente al dengue?
  benefit: Qué logró frenar el astragalósido II frente al dengue en laboratorio
summary_points:
  - Investigadores utilizaron aprendizaje profundo y simulaciones computacionales para seleccionar el compuesto natural astragalósido II frente a la proteína NS1 del virus del dengue.
  - En cultivos de células endoteliales humanas (HMEC-1), el astragalósido II evitó la pérdida de resistencia eléctrica inducida por la proteína NS1 aislada sin mostrar toxicidad.
  - El mecanismo de protección sigue sin resolverse, ya que el compuesto no bloqueó sustancialmente la entrada de la proteína en las células cultivadas.
  - Los resultados son preliminares y provienen de un manuscrito en bioRxiv no revisado por pares, limitado a modelos in vitro sin pruebas con el virus completo ni en organismos vivos.
glossary:
  - term: Proteína no estructural 1 (NS1)
    definition: Proteína producida por el virus del dengue que deteriora la barrera de los vasos sanguíneos y favorece la fuga de plasma en casos graves.
  - term: Astragalósido II (ASII)
    definition: Compuesto de origen natural identificado mediante modelos computacionales como potencial protector celular frente a la NS1.
  - term: Acoplamiento molecular (docking)
    definition: Simulación digital que predice cómo se une o encaja una molécula pequeña en la estructura de una proteína.
  - term: Resistencia eléctrica transendotelial
    definition: Parámetro de laboratorio que mide la integridad y el sellado de una capa de células endoteliales mediante su oposición al paso de corriente eléctrica.
  - term: Preprint
    definition: Manuscrito científico publicado en un repositorio de acceso abierto antes de someterse a la revisión formal por pares de una revista académica.
fact_check:
  - label: El astragalósido II mantuvo la resistencia eléctrica en cultivos de células HMEC-1 expuestas a la proteína NS1
    status: confirmed
  - label: El compuesto no mostró toxicidad en las células endoteliales humanas dentro del rango de dosis evaluado
    status: confirmed
  - label: El astragalósido II protege la barrera endotelial mediante una vía alternativa independiente de bloquear la internalización de NS1
    status: confirmed
  - label: El compuesto previene la permeabilidad vascular durante una infección activa con el virus completo del dengue
    status: uncertain
why_it_matters:
  - Aporta una prueba de concepto preliminar para buscar fármacos dirigidos a frenar la fuga vascular en el dengue grave, condición que carece de antivirales aprobados.
  - Ilustra el uso de herramientas computacionales de aprendizaje profundo para acelerar el cribado inicial de moléculas de origen natural.
confidence: Moderada a baja — preprint preliminar no revisado por pares, restringido a simulaciones y ensayos in vitro en un solo tipo celular frente a una proteína aislada
sources:
  - title: Computational identification and in vitro evaluation of astragaloside II as an inhibitor of dengue virus NS1-induced endothelial hyperpermeability
    url: https://doi.org/10.64898/2026.11.12.766166
    publisher: bioRxiv
    role: primary
    doi: 10.64898/2026.11.12.766166
requires_uncertainty_note: true
uncertainty_note: El hallazgo proviene de un preprint preliminar no revisado por pares y se probó solo en células cultivadas con una proteína viral aislada, sin ensayos en animales ni en personas.
evidence_subject_type: in_vitro
evidence_detail: Cribado computacional y cultivos de células endoteliales humanas (HMEC-1) frente a proteína NS1 aislada, sin virus completo ni pruebas en animales o personas.
publication_status: preprint
institution: Universidad Mahidol (Tailandia)
known_points:
  - El astragalósido II mantuvo la resistencia eléctrica de células endoteliales humanas expuestas a la proteína NS1 sin toxicidad observada en el rango evaluado.
  - El compuesto no bloqueó de forma sustancial la entrada de NS1 en las células, apuntando a un mecanismo alternativo.
open_questions:
  - Cuál es el mecanismo exacto mediante el cual el compuesto protege la barrera endotelial.
  - Si el efecto se mantiene ante una infección con el virus completo del dengue, en modelos animales y en ensayos clínicos.
social:
  publish: true
  id: 7fc645aa86a28a0368b045d3b41300867cd8e3e6a8aeac7a6117c00f431a53df
---

Cuando el dengue se vuelve grave, el mayor peligro no suele ser la fiebre, sino que los vasos sanguíneos empiezan a perder líquido. Una proteína del propio virus, llamada proteína no estructural 1 (NS1), daña el revestimiento interno de esos vasos y provoca que el plasma se escape hacia los tejidos. Aunque se sabe que bloquear esa proteína podría evitar el deterioro, hoy no existe ningún antiviral aprobado para lograrlo.

Un equipo de investigadores liderado por Chanati Jantrachotechatchawan, de la Universidad Mahidol en Tailandia, usó inteligencia artificial para buscar moléculas naturales capaces de frenar ese daño. En un estudio preliminar publicado en el repositorio bioRxiv, los científicos identificaron un compuesto llamado astragalósido II (ASII) que logró proteger células humanas en el laboratorio frente al efecto de la NS1. Sin embargo, se trata de un _preprint_ —un manuscrito que aún no ha pasado por revisión por pares independiente— y los resultados solo se han observado en cultivos celulares, por lo que todavía están lejos de poder aplicarse en pacientes.

## Un filtro digital para buscar entre compuestos naturales

Para no probar cientos de sustancias a ciegas en el laboratorio, el equipo diseñó un modelo de aprendizaje profundo (_deep learning_), una técnica en la que un algoritmo aprende a detectar patrones complejos en grandes volúmenes de datos. En este caso, el sistema analizó huellas químicas de moléculas y secuencias de proteínas para predecir qué compuestos podrían acoplarse a la NS1 de los cuatro serotipos del virus del dengue.

Según los autores, su modelo superó a una herramienta de referencia llamada DeepConv-DTI al evaluar su sensibilidad (_recall_) y su puntuación F1 (_F1-score_), dos métricas que miden qué tan bien acierta un algoritmo sin dejar casos fuera. Con esa herramienta, filtraron 177 compuestos naturales y seleccionaron al ASII como el candidato más prometedor. Luego simularon por computadora cómo encajaría esa molécula en la estructura de la proteína viral mediante una técnica conocida como acoplamiento molecular (_docking_).

## Qué ocurrió en las células humanas

El siguiente paso fue comprobar si la predicción digital funcionaba en la realidad biológica, al menos en condiciones controladas _in vitro_ (en placas de laboratorio). Los investigadores trabajaron con células endoteliales microvasculares humanas (HMEC-1), que sirven como modelo del tejido que recubre los vasos sanguíneos por dentro.

Para medir si esa barrera celular seguía intacta, registraron su resistencia eléctrica transendotelial: cuanto más firme y sellada está la capa de células, mayor es la resistencia al paso de corriente. Al exponer las células a la proteína NS1 del dengue, esa resistencia relativa cayó a 0.56, lo que confirma que la barrera se volvió mucho más permeable. En cambio, cuando aplicaron ASII en dosis de entre 10 y 30 microgramos por mililitro, la resistencia se mantuvo cerca de los niveles normales de control y no se detectó toxicidad en las células.

## Un mecanismo que todavía no cierra

Aunque el efecto protector fue claro en el cultivo celular, el estudio dejó una incógnita importante sobre cómo actúa exactamente el compuesto. Los científicos comprobaron que el ASII no impidió que la proteína NS1 entrara dentro de las células.

También realizaron un ensayo por inmunoadsorción ligado a enzimas —una prueba bioquímica que mide si dos moléculas se unen entre sí— para ver si el ASII bloqueaba el contacto entre la NS1 y el heparán sulfato, una molécula de la superficie celular que el virus suele aprovechar. El compuesto sí redujo esa unión a medida que aumentaba la dosis, pero en las concentraciones que protegieron a las células esa inhibición fue apenas del 8 % al 26 %. Esa diferencia sugiere que el ASII podría estar protegiendo la barrera celular por otra vía que aún no se conoce.

## Alcance real y lo que falta por demostrar

Los propios autores subrayan que este trabajo es apenas un primer paso. Al tratarse de un estudio en fase preliminar sin revisión por pares, sus conclusiones podrían ajustarse cuando otros especialistas evalúen los datos en detalle.

Además, el equipo no midió si el ASII se une de forma directa a la proteína NS1, ni probó el compuesto en células infectadas con el virus completo del dengue, sino únicamente frente a la proteína aislada. Tampoco se evaluó su efecto en otros tipos de células endoteliales, ni existen todavía pruebas en animales o en seres humanos.

Si futuros experimentos confirman que el astragalósido II funciona también frente a la infección real y logran explicar cómo sella la barrera de los vasos sanguíneos sin bloquear la entrada de la proteína viral, este compuesto podría convertirse en un candidato para investigar terapias contra el dengue grave. Por ahora, la pregunta sigue abierta: falta comprobar si lo que protegió a una capa de células en el laboratorio puede sostenerse dentro de un organismo vivo.

Fuente: [bioRxiv](https://doi.org/10.64898/2026.11.12.766166)

<!-- source_identity: source_id=biorxiv; source_name=bioRxiv -->
