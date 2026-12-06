---
title: Una IA aprende a formar imágenes mentales al resolver acertijos
schema_version: 2
date: 2026-11-11
author: Noticiencias AI
categories:
  - Tecnología
tags:
  - inteligencia artificial
  - razonamiento espacial
  - modelo multimodal
  - representacion visual
excerpt: Un estudio de Apple muestra que un modelo de IA crea representaciones visuales internas de pasos intermedios para resolver acertijos.
image: ~/assets/images/2026-11-11-do-multimodal-models-imagine-electric-sheep.png
image_alt: 'Ilustración generada con IA: Bodegón de un tangram de madera en su posición inicial bajo una lámina de vidrio con piezas translúcidas desplazadas que sugieren un paso intermedio.'
source_url: https://machinelearning.apple.com/research/multimodal-models-imagine-sheep
refinery_id: '9025'
headlines_variants:
  question: ¿Puede una IA visualizar mentalmente los pasos de un rompecabezas?
  benefit: Un estudio de Apple revela cómo los modelos simulan el espacio
summary_points:
  - Investigadores de Apple ajustaron el modelo de visión-lenguaje Qwen3.5 para resolver doce tareas de razonamiento espacial supervisando únicamente la predicción de acciones.
  - En las pruebas con este modelo, las activaciones internas codificaron información visual sobre los estados intermedios de los acertijos sin haber recibido entrenamiento explícito para generar imágenes.
  - La integración de dieciséis tokens visuales por paso en la cadena de razonamiento mejoró la tasa de resolución del modelo en estas tareas de laboratorio.
  - El modelo visual interno observado es imperfecto y los hallazgos se limitan a este modelo específico evaluado en acertijos bajo condiciones controladas.
glossary:
  - term: VLM (Vision-Language Model)
    definition: Modelo de inteligencia artificial diseñado para procesar, relacionar y razonar simultáneamente con datos visuales y texto.
  - term: Activaciones internas
    definition: Señales o valores numéricos que se generan en las capas intermedias de una red neuronal artificial mientras procesa información.
  - term: Tokens visuales
    definition: Unidades discretas de información que representan fragmentos o características de una imagen para que un modelo computacional pueda procesarlos.
fact_check:
  - label: El modelo Qwen3.5 codificó información visual de estados intermedios en doce tareas espaciales sin supervisión visual explícita
    status: confirmed
  - label: Integrar dieciséis tokens visuales por paso mejoró el desempeño del modelo en las tareas evaluadas
    status: confirmed
  - label: El modelo visual interno formado espontáneamente es imperfecto y suficiente solo para orientar decisiones aproximadas
    status: uncertain
  - label: El fenómeno de formación espontánea de representaciones visuales ocurre de igual forma en otros modelos multimodales o entornos reales complejos
    status: uncertain
why_it_matters:
  - Sugiere que los sistemas de inteligencia artificial pueden desarrollar representaciones espaciales internas como subproducto de aprender a actuar, sin necesidad de entrenamiento visual explícito.
  - Muestra que incorporar representaciones visuales compactas en la cadena de razonamiento puede incrementar la eficacia en la resolución de problemas espaciales.
confidence: Moderada — estudio presentado para conferencia (NeurIPS) con código público, pero restringido a un único modelo evaluado en doce tareas controladas de laboratorio.
sources:
  - title: Do Multimodal Models Imagine Electric Sheep?
    url: https://machinelearning.apple.com/research/multimodal-models-imagine-sheep
    publisher: Apple Machine Learning Research
    role: primary
requires_uncertainty_note: true
uncertainty_note: El modelo visual interno es imperfecto y hasta ahora solo se ha evaluado en doce tareas lógicas de laboratorio sobre un único sistema.
social:
  publish: true
  id: edec98ed45eb2918b3ec695783fa277ea89886c787869f87d7c35aa029135910
---

Cuando una persona intenta resolver un rompecabezas mentalmente, suele imaginar cómo encajarán las piezas antes de mover un solo dedo. Un estudio reciente de Apple Machine Learning Research muestra que algo parecido ocurre dentro de ciertos sistemas de inteligencia artificial (IA): al aprender a resolver acertijos espaciales, el modelo desarrolla representaciones visuales internas de los pasos intermedios, incluso sin haber recibido entrenamiento explícito para imaginar imágenes.

Los investigadores ajustaron un modelo de visión-lenguaje (VLM, del inglés _Vision-Language Model_) llamado Qwen3.5 para resolver doce tareas de razonamiento espacial, desde rompecabezas clásicos hasta juegos de lógica como _sokoban_ o _rush hour_. Aunque el equipo observó que estas "imágenes mentales" ayudan a mejorar el desempeño, la principal limitación es que el modelo visual del mundo que se forma sigue siendo imperfecto y solo se ha puesto a prueba en este conjunto específico de acertijos.

## El problema de actuar a ciegas

En la investigación sobre IA, una pregunta abierta es si los sistemas que procesan texto e imágenes realmente comprenden el espacio físico o si simplemente memorizan patrones estadísticos. Cuando un modelo resuelve un problema paso a paso, normalmente necesita ver el resultado de cada movimiento antes de decidir el siguiente.

El desafío aumenta cuando se le pide que planifique toda la secuencia de acciones desde el principio, sin recibir retroalimentación visual en el camino. A este enfoque se le conoce como predicción en lazo abierto: el sistema observa el estado inicial del tablero y debe enumerar todos los movimientos correctos de una sola vez. Para lograrlo, el modelo necesita anticipar mentalmente cómo cambia el escenario tras cada jugada.

## Cómo pusieron a prueba al modelo

Para averiguar qué ocurre dentro de la red neuronal durante este proceso, el equipo dirigido por Santhosh Kumar Ramakrishnan, Carl Vondrick, Raja Giryes, Philipp Krähenbühl y Vladlen Koltun entrenó al modelo Qwen3.5 en doce tareas visuales diversas. La lista incluyó ejercicios de tangram, rompecabezas tradicionales, rotación mental de objetos en 3D y los juegos de desplazamiento _sokoban_ y _rush hour_.

Los investigadores supervisaron al modelo únicamente para que predijera la secuencia correcta de acciones desde el estado inicial. En ningún momento le pidieron que dibujara o reconstruyera los pasos intermedios. Sin embargo, al analizar las activaciones internas del sistema después de cada acción predicha, comprobaron si esas señales contenían información visual sobre cómo había quedado el rompecabezas en ese instante.

## Qué encontraron dentro de la red

La observación principal fue que las activaciones internas del modelo codificaban información visual significativa sobre el estado intermedio del acertijo. En palabras de los propios autores, los modelos multimodales grandes desarrollan imágenes mentales al resolver rompecabezas espaciales, e incluso "imaginan ovejas cuando resuelven rompecabezas de ovejas".

A partir de esa observación, el equipo interpretó que un modelo visual del mundo comienza a formarse de manera espontánea, como un subproducto de aprender a elegir las acciones correctas. Para aprovechar este fenómeno, probaron dos técnicas destinadas a afinar y utilizar esas representaciones internas durante el razonamiento.

Al integrar apenas dieciséis _tokens_ visuales —las unidades básicas de procesamiento que maneja el sistema— por cada paso dentro de la cadena de pensamiento del modelo, la tasa promedio de resolución subió del 83 % al 89 %. Las ganancias más notables aparecieron en las tareas que exigen un mayor esfuerzo de razonamiento espacial, como los rompecabezas y la rotación mental en 3D.

## Límites y alcance del hallazgo

Aunque el aumento de precisión es claro, los autores señalan que el modelo visual del mundo que emerge de este proceso es imperfecto. El sistema no genera fotografías nítidas en su interior, sino representaciones aproximadas que le bastan para orientar sus decisiones.

Además, los resultados disponibles provienen del resumen del trabajo publicado para la conferencia NeurIPS y se circunscriben a un modelo concreto (Qwen3.5) evaluado en doce tareas de laboratorio. Queda por comprobar si este mismo comportamiento aparece en otros modelos multimodales o en entornos del mundo real mucho más complejos y ruidosos que un tablero de rompecabezas. El código del proyecto se publicó en `https://github.com/apple-aiml-research/ml-mental-imagery` para que otros grupos puedan replicar y examinar las pruebas.

## Qué significa para la inteligencia artificial

Este trabajo aporta evidencia de que la capacidad de simular visualmente el futuro no requiere necesariamente un entrenamiento dedicado a generar imágenes. Aprender a actuar sobre un entorno parece empujar al sistema a construir una representación interna de cómo funciona ese espacio.

Si técnicas tan ligeras como añadir dieciséis _tokens_ visuales por paso logran mejorar el razonamiento espacial, el siguiente paso será averiguar hasta dónde puede escalar esta estrategia: ¿bastarán estas imágenes mentales imperfectas para guiar a un sistema en tareas físicas reales, o se volverán insuficientes en cuanto el entorno deje de tener reglas tan limpias como las de un rompecabezas?

<!-- source_identity: source_id=apple_ml; source_name=Apple Machine Learning -->
