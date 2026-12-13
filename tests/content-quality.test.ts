import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { collectContentQualityDiagnostics } from '../scripts/utils/content-quality.js';

const tempDirs: string[] = [];

function makeRepo(): string {
  const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'noti-content-quality-'));
  tempDirs.push(repoRoot);
  fs.mkdirSync(path.join(repoRoot, 'src', 'content', 'posts'), { recursive: true });
  return repoRoot;
}

function writePost(repoRoot: string, filename: string, body: string): void {
  fs.writeFileSync(
    path.join(repoRoot, 'src', 'content', 'posts', filename),
    `---
title: Una noticia de prueba con título suficientemente descriptivo
schema_version: 2
excerpt: A sufficiently long excerpt for testing content quality.
author: Noticiencias
date: 2026-04-02
categories:
  - Ciencia
tags:
  - prueba
image: "~/assets/images/default.png"
image_alt: "Imagen descriptiva para una noticia de prueba"
source_url: "https://example.com/source"
---

${body}
`,
    'utf8'
  );
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('content quality diagnostics', () => {
  it.each([
    '_Imagen de portada: ilustración conceptual generada con IA; no es una fotografía del fósil de Shanidar A ni una reconstrucción de su lesión._',
    'Imagen de portada: ilustración generada con IA.',
    '**Imagen de portada:** recreación editorial generada con IA.',
    '*IMAGEN DE\nPORTADA: ilustración generada con IA.*',
  ])('rejects a hero disclosure repeated in article prose: %s', (note) => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-repeated-caption.md',
      `${note}\n\n## Hallazgo\n\nTexto del artículo.`
    );

    expect(collectContentQualityDiagnostics({ repoRoot }).errors).toEqual(
      expect.arrayContaining([expect.stringContaining('hero-caption-in-body')])
    );
  });

  it('allows AI disclosure in image_alt and discussion of AI in the article', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-caption-only.md',
      `## Cómo se evalúan las imágenes generadas con IA

Los investigadores compararon imágenes generadas con inteligencia artificial con fotografías del estudio. Examinaron qué detalles podían reconocer los participantes y qué errores se repetían en las respuestas. La comparación describe el conjunto evaluado y no permite atribuir el resultado a todas las herramientas disponibles ni a todos sus posibles usos.

El equipo distinguió los resultados observados de las interpretaciones propuestas. La muestra y las condiciones de la prueba limitan el alcance de las conclusiones y deberán tenerse en cuenta antes de comparar estos datos con otros trabajos.

La investigación plantea preguntas sobre cómo comunicar el origen de las imágenes y cómo estudiar la comprensión de los lectores. Estas preguntas requieren evidencia adicional y no quedan resueltas por una única prueba.`
    );
    const file = path.join(repoRoot, 'src', 'content', 'posts', '2026-04-02-caption-only.md');
    fs.writeFileSync(
      file,
      fs
        .readFileSync(file, 'utf8')
        .replace(
          'Imagen descriptiva para una noticia de prueba',
          'Ilustración conceptual generada con IA; no reproduce un hallazgo real.'
        )
    );

    expect(collectContentQualityDiagnostics({ repoRoot, minWords: 80 }).errors).toEqual([]);
  });

  it('rejects placeholder-style stub articles', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-bad.md',
      `## Fuga del Código Fuente Completo de Claude Code CLI

El contenido fuente proporcionado para este artículo es ilegible y corrupto, impidiendo la elaboración de un texto que cumpla con los estándares de rigor científico.

Fuente original: [https://example.com/source](https://example.com/source)
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('blocked content-quality pattern detected'),
        expect.stringContaining('article body is too thin'),
      ])
    );
  });

  it('accepts real published article bodies with source footer', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-good.md',
      `## Un error de empaquetado expone el interior de Claude Code

Anthropic publicó una versión del paquete de Claude Code para npm que incluía un archivo source map. Ese archivo permitió reconstruir casi todo el código TypeScript de la herramienta, algo especialmente sensible porque Claude Code se ha vuelto una de las interfaces más visibles para programar con modelos de IA en la terminal.

La filtración no expuso datos de clientes ni credenciales, según la propia empresa, pero sí abrió una ventana inusual a la arquitectura interna del producto. Investigadores y desarrolladores empezaron a revisar de inmediato módulos relacionados con memoria, verificación de contexto y herramientas conectadas al flujo de trabajo del agente.

El episodio muestra un riesgo operativo clásico en software moderno: un error de empaquetado puede convertir metadatos útiles para depurar en una fuga masiva de propiedad intelectual. También deja a potenciales atacantes con más pistas para estudiar la superficie de seguridad del producto y buscar puntos débiles en sus guardrails.

Fuente original: [https://example.com/source](https://example.com/source)
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot, minWords: 80 });

    expect(diagnostics.errors).toEqual([]);
  });

  it('accepts body headings that start at H2 and descend one level at a time', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-valid-headings.md',
      `## Apertura

Un hallazgo reciente abre una nueva línea de investigación sobre el comportamiento de materiales complejos y explica por qué el fenómeno sorprendió incluso a especialistas del área. La observación inicial ayuda a ubicar el problema antes de entrar en los detalles técnicos del estudio.

### Qué hicieron los investigadores

El equipo reunió evidencia experimental durante varios meses y comparó sus resultados con trabajos previos para distinguir con claridad entre observaciones sólidas, hipótesis intermedias y conclusiones más tentativas.

## Contexto científico

El resultado se conecta con preguntas de largo plazo en el campo y ofrece una explicación más robusta de un patrón que antes parecía contradictorio con la teoría dominante.
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot, minWords: 80 });

    expect(diagnostics.errors).toEqual([]);
  });

  it('rejects a first body heading that starts at H3', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-bad-first-h3.md',
      `### Apertura

Este artículo contiene suficiente texto para pasar el mínimo narrativo, pero su primera cabecera del cuerpo empieza demasiado abajo y crea un salto de jerarquía que dificulta la navegación del documento para tecnologías de asistencia y lectores humanos.

Este segundo párrafo mantiene el cuerpo con longitud suficiente para que la validación de headings sea el motivo principal del fallo en lugar de una detección por texto demasiado breve.
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([expect.stringContaining('skips from H1 to H3')])
    );
  });

  it('rejects body headings that use H1', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-bad-h1.md',
      `# Apertura duplicada

El cuerpo repite un H1 aunque la página ya renderiza el título principal en el encabezado compartido. Eso rompe la jerarquía esperada del artículo y complica la experiencia de lectura estructurada.

El resto del contenido existe solo para asegurar que el diagnóstico relevante sea el de heading inválido y no un problema secundario de longitud mínima.
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([expect.stringContaining('must not use H1')])
    );
  });

  it('rejects later heading jumps larger than one level', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-bad-jump.md',
      `## Apertura

El artículo comienza correctamente con una sección de segundo nivel y desarrolla el contexto necesario para entender el estudio antes de entrar en una subsección más específica del análisis principal.

#### Hallazgo demasiado profundo

Ese subtítulo baja dos niveles de golpe sin pasar por un H3 intermedio, lo que genera una estructura confusa para asistentes de navegación y para el índice de contenidos derivado del documento.
`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([expect.stringContaining('skips from H2 to H4')])
    );
  });

  it('rejects weak editorial frontmatter', () => {
    const repoRoot = makeRepo();
    fs.writeFileSync(
      path.join(repoRoot, 'src', 'content', 'posts', '2026-04-02-weak-frontmatter.md'),
      `---
title: Test
schema_version: 2
excerpt: A sufficiently long excerpt for testing content quality.
author: Noticiencias
date: 2026-04-02
categories: []
tags: []
image: "~/assets/images/default.png"
image_alt: "Imagen editorial de Placeholder"
source_url: "not a url"
---

## Apertura

Este artículo contiene suficiente texto para que la validación editorial de frontmatter sea el centro del diagnóstico, con un cuerpo narrativo que evita activar las reglas de contenido demasiado delgado.

El segundo párrafo agrega contexto, precisión y longitud suficiente para mantener separadas las fallas de metadatos editoriales de las fallas de estructura o densidad del contenido publicado.
`,
      'utf8'
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('title length must be between'),
        expect.stringContaining('categories must contain exactly one'),
        expect.stringContaining('tags must contain at least one'),
        expect.stringContaining('source_url must be an absolute http(s) URL'),
        expect.stringContaining('blocked image_alt pattern detected'),
      ])
    );
  });

  it('accepts original editorial without external source_url', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-editorial.md',
      `## Opinión y principios

Una columna editorial presenta las decisiones propias del medio y explica qué condiciones debe cumplir su trabajo. No es una traducción de una nota ajena y no requiere inventar una fuente externa que simule trabajo periodístico de terceros.

El artículo distingue entre una opinión editorial y las noticias basadas en investigaciones, señala sus principios públicos y enlaza los documentos propios cuando son pertinentes.

Los criterios de participación, los canales para reportar errores y los compromisos del medio quedan visibles para los lectores. Cuando una pieza no responde a una investigación de terceros, la transparencia exige reconocer su carácter original en vez de señalar una fuente externa inventada.`
    );
    const file = path.join(repoRoot, 'src', 'content', 'posts', '2026-04-02-editorial.md');
    let text = fs.readFileSync(file, 'utf8');
    text = text.replace('  - Ciencia', '  - Editorial');
    text = text.replace('source_url: "https://example.com/source"\n', '');
    fs.writeFileSync(file, text);
    const result = collectContentQualityDiagnostics({ repoRoot, minWords: 80 });
    expect(result.errors).toEqual([]);
  });

  it('still rejects missing source_url for a reported science article', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-04-02-source-required.md',
      `## Una prueba con fuentes

La publicación de ciencia cita una investigación de terceros y debe proporcionar un enlace externo válido para que cualquiera compruebe el contexto y sus resultados sin depender solamente de un resumen de la noticia.

El segundo párrafo desarrolla los métodos y las limitaciones del estudio y ofrece información suficiente para que los controles restantes no distraigan del requisito de atribución a la fuente externa.`
    );
    const file = path.join(repoRoot, 'src', 'content', 'posts', '2026-04-02-source-required.md');
    const text = fs
      .readFileSync(file, 'utf8')
      .replace('source_url: "https://example.com/source"\n', '');
    fs.writeFileSync(file, text);
    const result = collectContentQualityDiagnostics({ repoRoot });
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('source_url must be an absolute http(s) URL'),
      ])
    );
  });

  it('rejects invalid Hub V1 editorial metadata when present', () => {
    const repoRoot = makeRepo();
    fs.writeFileSync(
      path.join(repoRoot, 'src', 'content', 'posts', '2026-04-02-bad-hub-metadata.md'),
      `---
title: Una noticia de prueba con metadatos del hub incompletos
schema_version: 2
excerpt: A sufficiently long excerpt for testing content quality.
author: Noticiencias
date: 2026-04-02
categories:
  - Ciencia
tags:
  - prueba
image: "~/assets/images/default.png"
image_alt: "Imagen descriptiva para una noticia de prueba"
source_url: "https://example.com/source"
featured: true
summary_points:
  - ""
glossary:
  - term: ""
    definition: ""
sources:
  - title: "Fuente"
    url: "not a url"
---

## Apertura

Este artículo contiene suficiente texto narrativo para que las fallas de metadatos del hub sean fáciles de aislar durante la validación automatizada.

El segundo párrafo agrega contexto, longitud y una estructura normal para evitar que la prueba falle por motivos no relacionados con los nuevos campos editoriales.
`,
      'utf8'
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });

    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('featured_rank must be a positive integer'),
        expect.stringContaining('summary_points must contain 2 to 5'),
        expect.stringContaining('glossary entries must include'),
        expect.stringContaining('sources must use absolute http(s) URLs'),
      ])
    );
  });

  it('rejects articles below the 300-word substance floor even with multiple paragraphs', () => {
    const repoRoot = makeRepo();
    writePost(
      repoRoot,
      '2026-12-04-short-stub.md',
      `## Contexto

Un texto muy breve sobre un experimento preliminar en laboratorio.

## Resultados

El segundo párrafo sigue siendo demasiado corto para ser un artículo completo.

## Cierre

El tercer párrafo tampoco alcanza el umbral mínimo editorial.`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });
    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([expect.stringContaining('article body is too thin for publication')])
    );
  });

  it('rejects amputated H2 closing sections and abrupt endings', () => {
    const repoRoot = makeRepo();
    const richParagraph =
      'Los satélites de observación terrestre registraron cambios notables en los bosques tropicales durante la sequía prolongada y permitieron contrastar la caída de la fotosíntesis con los incendios en turberas secas mediante sensores independientes. '.repeat(
        6
      );
    writePost(
      repoRoot,
      '2026-12-09-amputated.md',
      `## Cómo funcionó el experimento

${richParagraph}

## Qué queda fuera del alcance

Aunque el trabajo demuestra que es posible predecir percepciones olfativas en este modelo, conviene mantener la cautela`
    );

    const diagnostics = collectContentQualityDiagnostics({ repoRoot });
    expect(diagnostics.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('appears truncated or under-developed'),
        expect.stringContaining('ends abruptly without terminal punctuation'),
      ])
    );
  });
});
