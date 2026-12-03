---
title: Agentes de IA ya exploran arquitecturas para el próximo Gemini por su cuenta
schema_version: 2
date: 2026-11-25
author: Noticiencias AI
categories:
  - Tecnología
tags:
  - agente de inteligencia artificial
  - deepmind
  - gemini
  - auto mejora recursiva
  - inteligencia artificial general
excerpt: 'DeepMind usa agentes de IA para automatizar experimentos del próximo Gemini; Kavukcuoglu aclara: auto-mejora recursiva lejana y AGI requiere confianza social, no benchmarks.'
image: ~/assets/images/2026-11-25-ai-agents-now-control-part-of-deepmind-s-compute-for-gemini-experiments-but-recursive-self-improvement-remains-distant.png
image_alt: 'Ilustración generada con IA: Texto de razonamiento en monoespacio alimenta fichas de experimento; un dedo pulsa un botón azul «Approve» sobre la ficha superior.'
source_url: https://the-decoder.com/ai-agents-now-control-part-of-deepminds-compute-for-gemini-experiments-but-recursive-self-improvement-remains-distant/
refinery_id: '8527'
headlines_variants:
  question: ¿Hasta dónde llegan los agentes que diseñan el siguiente Gemini sin intervención humana?
  benefit: Por qué la delegación de experimentos a IA no nos acerca a la auto-mejora recursiva
summary_points:
  - Los agentes de IA gestionan una fracción de la capacidad de cómputo de Google DeepMind para diseñar y ejecutar experimentos de la próxima generación de Gemini.
  - 'Este cambio refleja una reorganización estratégica: DeepMind ha unificado sus equipos especializados bajo un único algoritmo de propósito general para ciencia y producto.'
  - La automatización cubre la exploración de hiperparámetros y arquitecturas, pero la decisión final sobre la arquitectura de cada versión de Gemini sigue siendo humana.
  - Como medida de seguridad, DeepMind no entrena la cadena de pensamiento de los agentes con refuerzo, manteniendo su razonamiento expuesto en lenguaje natural para revisión.
  - Kavukcuoglu advierte que la IA actual simula apariencias físicas sin comprender la causalidad subyacente, y que la auto-mejora recursiva completa sigue lejana.
glossary:
  - term: Chain of Thought (Cadena de pensamiento)
    definition: Secuencia de pasos de razonamiento intermedios que un modelo genera en lenguaje natural antes de producir una respuesta final o ejecutar una acción.
  - term: Auto-mejora recursiva
    definition: Escenario hipotético en el que un sistema de IA se reescribe y mejora a sí mismo de forma autónoma sin intervención humana, cerrando un bucle de reescritura, evaluación y despliegue.
  - term: Hiperparámetros
    definition: Parámetros de configuración externos al modelo que controlan el proceso de entrenamiento (por ejemplo, tasa de aprendizaje, tamaño de lote, arquitectura de red).
  - term: AGI (Inteligencia Artificial General)
    definition: 'En la definición de Kavukcuoglu, un contrato social: momento en que productos útiles de uso cotidiano ganan la confianza suficiente para que una persona les delegue decisiones del mismo modo que lo haría con un colega; no una puntuación en benchmarks.'
  - term: Compute
    definition: Capacidad de procesamiento computacional bruta (hardware, GPUs/TPUs, tiempo de cálculo) disponible para entrenar y evaluar modelos de IA.
fact_check:
  - label: Los agentes de IA controlan una parte del compute de DeepMind para experimentos de Gemini
    status: confirmed
  - label: DeepMind ha unificado equipos especializados (AlphaFold, fusión nuclear) bajo un solo algoritmo generalista
    status: confirmed
  - label: Cada generación de Gemini es un prototipo artesanal hecho a mano
    status: confirmed
  - label: La auto-mejora recursiva completa sigue lejana
    status: confirmed
  - label: DeepMind no entrena la cadena de pensamiento con refuerzo como medida de seguridad
    status: confirmed
  - label: La IA actual simula procesos físicos visualmente sin comprender la causalidad subyacente
    status: confirmed
  - label: Ningún benchmark existente captura la esencia de la inteligencia o la AGI
    status: confirmed
  - label: La AGI comienza cuando productos útiles ganan confianza para delegar decisiones como con un colega
    status: confirmed
why_it_matters:
  - La automatización de la exploración experimental acelera el ciclo de I+D en modelos de frontera, desplazando el rol humano de ejecución a supervisión estratégica.
  - La decisión de no ocultar la cadena de pensamiento establece un precedente de transparencia en sistemas de IA que toman acciones autónomas en entornos de alto valor.
  - El reconocimiento explícito de la brecha entre simulación visual y comprensión causal recalibra las expectativas sobre la proximidad de la AGI.
confidence: Moderada — artículo basado en declaraciones de una única fuente (VP de Investigación de DeepMind en pódcast interno) sin verificación independiente ni publicación revisada por pares; los límites y definiciones de AGI reflejan la visión de un actor interesado.
sources:
  - title: AI agents now control part of Deepmind's compute for Gemini experiments, but recursive self-improvement remains distant
    url: https://the-decoder.com/ai-agents-now-control-part-of-deepminds-compute-for-gemini-experiments-but-recursive-self-improvement-remains-distant/
    publisher: The Decoder
requires_uncertainty_note: true
uncertainty_note: La automatización de experimentos por agentes es real hoy, pero la auto-mejora recursiva completa y la llegada de la AGI siguen siendo inciertas y sin métricas consensuadas.
social:
  publish: true
  id: 051729d53e7db58954cdfbcf1afb666ad4e3b8862c5a71c57cef9e23616fe52a
---

Los agentes que construyen al siguiente modelo ya no son una metáfora: en los clústeres de Google DeepMind, una fracción de la capacidad de cómputo la gestionan ahora sistemas de IA que diseñan y ejecutan experimentos para la próxima generación de Gemini. Lo cuenta Koray Kavukcuoglu, vicepresidente de Investigación y responsable del desarrollo de Gemini, en el pódcast interno de la compañía. Lo que describe no es un salto hacia la auto-mejora recursiva —ese escenario en el que un sistema se reescribe a sí mismo sin intervención humana—, sino un cambio de organización: el laboratorio ha dejado de mantener equipos separados para proyectos especializados como AlphaFold o la simulación de fusión nuclear y apuesta por un único algoritmo de propósito general que sirve tanto a la ciencia como al producto.

## El giro: un solo algoritmo para todo

Hasta hace poco, DeepMind funcionaba como una constelación de laboratorios especializados. AlphaFold resolvía el plegamiento de proteínas; otro grupo atacaba el control de plasma en reactores de fusión. Kavukcuoglu dice que esa fragmentación ha terminado. La apuesta actual es que una misma arquitectura generalista —la que impulsa a Gemini— pueda abordar ambos dominios. Cada generación de Gemini, matiza, sigue siendo "artesanal": un prototipo único, hecho a mano, mientras equipos paralelos ya trabajan en la siguiente. La novedad es que parte de la experimentación que antes requería ingenieros decidiendo qué probar y cuánto cómputo asignar, ahora la delegan en agentes que exploran el espacio de hiperparámetros y arquitecturas por su cuenta.

## Qué hacen (y qué no) esos agentes

Los agentes controlan una porción del _compute_ —la capacidad de procesamiento bruta— para lanzar entrenamientos, evaluar resultados y proponer variantes. Es, en la práctica, una automatización de la I+D: la máquina prueba hipótesis que antes probaban humanos. Pero Kavukcuoglu traza una línea roja: "estamos aún lejos de la auto-mejora recursiva completa". No hay un bucle cerrado donde el modelo se reescribe, se evalúa y se despliega sin supervisión. La decisión final de qué arquitectura se convierte en la siguiente versión Gemini sigue siendo humana.

## Una apuesta de seguridad: el pensamiento sin filtrar

Para que esa delegación no derive en opacidad, DeepMind tomó una decisión de diseño contracorriente: no entrenan la _cadena de pensamiento_ (_Chain of Thought_) de los agentes con refuerzo. En términos llanos: no premian al modelo por "pensar bien", sino solo por el resultado final. Así, el razonamiento interno —los pasos intermedios que el modelo escribe antes de actuar— queda expuesto en lenguaje natural, legible para los revisores antes de que el agente ejecute una acción. Es una ventana deliberada a la caja negra: si el agente planea algo indeseable, la intención se ve en crudo, sin que el entrenamiento la haya pulido para ocultarla.

## El límite que nadie sabe medir

Kavukcuoglu pone un ejemplo gráfico: los modelos actuales pueden renderizar flujos de fluidos o colisiones con una precisión visual que engaña al ojo, pero no comprenden la física subyacente. Saben cómo se ve, no por qué ocurre. Esa brecha —simular la apariencia sin dominar la causalidad— es, a su juicio, el obstáculo real hacia una inteligencia artificial general (AGI). Y advierte: ningún _benchmark_ existente captura esa esencia. No hay prueba que diga "aquí la máquina ya entiende".

Su definición de AGI escapa a la ingeniería de métricas: la inteligencia general no empieza cuando un modelo supera un examen, sino cuando productos útiles de uso cotidiano ganan la confianza suficiente para que una persona les delegue decisiones del mismo modo que lo haría con un colega. La AGI, en esa lectura, es un contrato social, no una puntuación.

## Queda la pregunta por el siguiente escalón

Hoy los agentes exploran el espacio de experimentos; los humanos eligen el camino. Mañana, si la brecha entre "simular" y "entender" empieza a cerrarse, la línea entre _asistente de investigación_ y _coinvestigador_ se difuminará. Lo que DeepMind muestra ahora no es el final de la supervisión humana, sino su desplazamiento: de decidir cada experimento a decidir qué agentes dejan correr. La auto-mejora recursiva sigue lejana, pero la automatización de la curiosidad científica ya tiene cuota de _compute_ asignada.

<!-- source_identity: source_id=the_decoder; source_name=The Decoder -->
