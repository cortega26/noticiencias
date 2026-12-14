# Registro puntual de derechos de imagen

## Hosts científicos con licencia abierta habilitados en el backend (`REMOTE_IMAGE_ALLOWLIST`) — 13 de diciembre de 2026

El descargador automático del backend (`news_collector/logic/workflows/image_handler.py`) bloquea por defecto las imágenes de medios y terceros. Únicamente los cuatro hosts institucionales con política uniforme de dominio público o licencia abierta explícita están incluidos en `REMOTE_IMAGE_ALLOWLIST`, sujetos igualmente a atribución en `image_alt` y revisión editorial:

- `images-assets.nasa.gov` y `photojournal.jpl.nasa.gov` — [NASA Image and Media Usage Guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/): obras del gobierno federal estadounidense generalmente libres de derechos para uso editorial informativo con crédito institucional y sin implicar respaldo.
- `cdn.eso.org` — [European Southern Observatory Copyright](https://www.eso.org/public/outreach/copyright/): imágenes científicas y de prensa distribuidas por defecto bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) con atribución a ESO.
- `www.noaa.gov` — [NOAA Image Credits & Public Domain Policy](https://www.noaa.gov/disclaimer): material producido por NOAA (agencia federal de EE. UU.) en dominio público salvo aviso expreso de terceros.

No se habilitan hosts heterogéneos donde conviven licencias restrictivas o usos no comerciales (como medios comerciales, agregadores o repositorios mixtos); esas imágenes siguen bloqueándose y derivándose a brief editorial o generación conceptual.

## Términos públicos de Anthropic: alcance de la consulta — 1 de noviembre de 2026

El [centro legal de Anthropic](https://www.anthropic.com/legal) distingue los términos para uso individual de Claude Free, Pro y Max de los aplicables a Claude API y Claude for Work; indica que Claude Code queda sujeto a los términos de la modalidad utilizada. En su [centro de transparencia](https://www.anthropic.com/transparency/voluntary-commitments), Anthropic señala que sus términos de consumo y comerciales reconocen al cliente derechos sobre sus outputs. Esto aporta contexto para los lotes de ilustraciones vectoriales documentados más abajo, pero **no identifica la cuenta, modalidad, contrato o términos aplicables cuando se generó cada archivo**. Tampoco acredita exclusividad, derechos de terceros o aprobación visual. Esos extremos continúan pendientes de comprobación antes de considerar cerrada la procedencia de cada lote.

Al cotejar las rutas de los dos lotes del 18 de octubre con el frontmatter local de los artículos, las ocho ilustraciones de esas tablas siguen referenciadas como portada: robot humanoide, canal de Panamá, Elias 2-24 b, papiros de Herculano, Beta Pictoris b, optogenética, bosques secundarios y geoingeniería solar. El cotejo identifica el alcance local; no prueba el estado público ni resuelve por sí mismo los términos aplicables.

## Calibración de pantalla con colorímetro — 1 de noviembre de 2026

Fotografía de Friedrich Haag de un sensor SpyderX durante una calibración en 2020, publicada como obra propia en [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:001_2020_05_07_Sensor.jpg) bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Archivo local `src/assets/images/2026-10-29-calibracion-color-friedrich-haag.jpg`, copia del original de 2878 × 1737; SHA-256 `61a616e928a09bb1e9dc121ac9b264c09160d87973e8681f5ddf076e4df4b861`. La presentación recorta la imagen; la leyenda identifica al autor, la licencia y el recorte y enlaza fuente y licencia en la versión local. La foto es contexto sobre calibración y no representa Apple CMF 2026. La fotografía dejó de ser portada activa al renovarse el artículo el 3 de diciembre de 2026; su origen, licencia y hash se conservan como registro histórico. Se retiró del índice activo de atribuciones porque ya no la usa un artículo publicado.

## Estructura Dokki_15, entrada 9YNM — 1 de noviembre de 2026

Representación exportada desde el visor 3D de [RCSB PDB, entrada 9YNM](https://www.rcsb.org/structure/9YNM), estructura cristalográfica de la proteasa diseñada Dokki_15 depositada por Bera, Choi, Kang, Nguyen y Baker. La entrada corresponde al trabajo de cisteína citado en la nota; la estructura fue determinada por difracción de rayos X, no es una fotografía de la reacción. Se exportó en PNG a 1920 × 1080, sin recorte automático, con la vista predeterminada del visor y componentes visibles. Archivo local `src/assets/images/2026-10-14-proteasa-dokki-9ynm-rcsb.png`; SHA-256 `4a4f86fc6aa7f4bf34a7cc040a5f36fddc20d093c3d2e789635b8bb5644f3e80`. Las [políticas de RCSB PDB](https://www.rcsb.org/pages/usage-policy) indican que las imágenes moleculares de las páginas de estructura comparten la dedicación CC0 1.0 de los datos y recomiendan acreditar el banco y los autores; la [política de citación](https://www.rcsb.org/pages/policies) incluye capturas de esas vistas. La leyenda y el artículo identifican la entrada y a los autores. Revisión editorial y despliegue pendientes.

## Entrada de Isturitz y Oxocelhaya — 1 de noviembre de 2026

Fotografía de Michel Bakni, tomada en 2024 y publicada como obra propia en [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:The_entery_of_Isturitz_and_Oxocelhaya_caves_(2024).jpg>) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Archivo local `src/assets/images/2026-10-27-isturitz-entrada-michel-bakni.jpg`, copia del original de 4080 × 3060; SHA-256 `fce51648a02a1a55abdebccacac3b781d37c1220dace6833665f4abf64f28522`. La portada se recorta en la presentación; la leyenda identifica autor, licencia y recorte, y enlaza fuente y licencia en la versión local. La imagen muestra la entrada actual, no a la persona ni la muestra estudiada. Revisión editorial y despliegue pendientes.

## Complejo judicial de Santa Fe — 1 de noviembre de 2026

Fotografía de AllenS del complejo judicial Steve Herrera en Santa Fe, Nuevo México, tomada en 2009 y publicada como obra propia en [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Santa_Fe_New_Mexico_Judicial_Complex.jpg). El autor la liberó al dominio público mundialmente según la ficha. Archivo local `src/assets/images/2026-03-27-complejo-judicial-santa-fe-allens.jpg`, copia del original de 2880 × 2160; SHA-256 `6c3d85105aa90a3495273f11a4e4e31ad5e6113f77d28c5748d9064d000f2f16`. Es una imagen histórica de contexto: no documenta las audiencias de 2026 ni acredita la ubicación actual de las oficinas del tribunal. Revisión editorial y despliegue pendientes.

## Starship, quinto vuelo — 1 de noviembre de 2026

Fotografía de Steve Jurvetson del 13 de octubre de 2024, publicada en [Flickr](https://flickr.com/photos/44124348109@N01/54063834163) y [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:SpaceX_Ignition_(54063834163).jpg>) bajo [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/); Commons registra una comprobación de la licencia de Flickr. Archivo local `src/assets/images/2026-05-23-starship-vuelo-5-jurvetson.jpg`, copia del original de 3648 × 2631; SHA-256 `55eb3ede440514f632dfbf9a465acfe222126fcba690aacbdb9b7cf39a901220`. La portada se recorta en la presentación; la leyenda identifica título, autor, licencia y recorte, aclara que muestra el vuelo 5 y enlaza fuente y licencia en la versión local. La fotografía dejó de ser portada activa al renovarse el artículo el 3 de diciembre de 2026; su origen, licencia y hash se conservan como registro histórico. Se retiró del índice activo de atribuciones porque ya no la usa un artículo publicado.

## Esquema del experimento ANAIS-112 — 1 de noviembre de 2026

Ilustración del equipo ANAIS publicada en [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Artistic_view_of_the_ANAIS-112_set_up.jpg) bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). El archivo coincide byte a byte con el [original publicado por el proyecto ANAIS](https://gifna.unizar.es/anais/wp-content/uploads/2017/05/ANAIS112_2.jpg): `src/assets/images/2026-04-06-anais-112-equipo.jpg`, SHA-256 `a232ee9508c68d51f3f95cb44055ffeb6e99e22f88b4229002f6e2a9f01288b0`. La ficha de Commons no verifica independientemente la identidad del usuario que incorporó la licencia; una versión del mismo esquema sin el logotipo figura en la [publicación del equipo de 2019](https://doi.org/10.1140/epjc/s10052-019-6697-4), distribuida bajo CC BY 4.0. La leyenda identifica la ilustración y el recorte automático; el artículo enlaza la ficha y la licencia. La ilustración dejó de ser portada activa al renovarse el artículo el 3 de diciembre de 2026; su origen, licencia, hashes y límites permanecen documentados aquí y en el recibo de renovación. Se retiró del índice activo de atribuciones porque ya no la usa un artículo publicado.

## Abell 2813 desde Hubble — 1 de noviembre de 2026

Imagen de archivo publicada por [NASA](https://science.nasa.gov/image-detail/light-bends-from-the-beyond/), acreditada a NASA, ESA y D. Cole. Archivo local `src/assets/images/2026-01-28-abell-2813-hubble-nasa.jpg`; SHA-256 `6eed3efff4f3079e2822b9d09b74269d137b0d92c82650533993ad5f7d5ea7de`. Las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) permiten generalmente el uso editorial informativo, con atribución y sin sugerir respaldo; no se identificó advertencia de copyright de terceros en la ficha. Muestra arcos de lente gravitacional fuerte, no los datos del análisis DES de lentes débiles; la leyenda aclara esta diferencia. Aprobación visual y despliegue pendientes.

## Campo ultraprofundo de Hubble — 1 de noviembre de 2026

Imagen de archivo publicada por [NASA](https://science.nasa.gov/asset/hubble/hubble-ultra-deep-field/), acreditada a NASA, ESA, S. Beckwith y el equipo HUDF (STScI), y B. Mobasher (STScI). Archivo local `src/assets/images/2026-01-31-hubble-ultra-deep-field-nasa.jpg`, descargado de la variante JPEG de 3100 × 3100; SHA-256 `1541fe079103ad565a64663351ec8e0343b7f299c5fcf73a491bf6df36cc1783`. Las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) permiten generalmente el uso editorial informativo de su contenido, con atribución y sin sugerir respaldo; no se identificó advertencia de copyright de terceros en la ficha. La imagen ofrece contexto de galaxias y no representa datos de DES. El crédito y esa diferencia se indican en la leyenda; aprobación visual y despliegue pendientes.

## Dirigible conceptual para HAPS — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; no muestra un vehículo ni un vuelo real. El [recibo](./image-rights/2026-11-01-haps-airship-concept.json) conserva prompt, original y hashes. Sustituye localmente una imagen sin procedencia acreditada en los registros consultados. Aprobación visual, revisión independiente y despliegue pendientes.

## Placa de vidrio conceptual — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; no muestra un dispositivo ni datos experimentales. El [recibo](./image-rights/2026-11-01-glass-storage-concept.json) conserva prompt, original y hashes. Sustituye localmente una imagen sin procedencia acreditada en los registros consultados. Aprobación visual, revisión independiente y despliegue pendientes.

## Tortuga gigante: ilustración conceptual v1 — sustituida el 2 de diciembre de 2026

Primera ilustración generada desde texto, sin imágenes de referencia. Mostraba una tortuga genérica, un fragmento óseo y ramas evolutivas; no representaba los cinco especímenes, una muestra ni un resultado científico. Su [recibo](./image-rights/2026-12-02-galapagos-tortoise-dna-concept.json) conserva prompt, original y hashes. Fue reemplazada localmente por la versión v2 de grabado descrita al final de este registro; el PNG y su recibo anteriores se conservan.

## Tortuga gigante: portada anterior, fotografía de archivo CC0 — 1 de noviembre de 2026

Fotografía publicada como obra propia por Thecodemachine en [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Galapagos_Tortoise_Closeup.jpg), con [dedicación CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). El archivo local `src/assets/images/2026-08-26-galapagos-tortoise-commons-cc0.jpg` corresponde a la variante de 1280 × 720 descargada desde Commons; SHA-256 `bae534e3dd940999876b7b260a61789e63707fbffb99176e43b2aa563c7ff3d2`. En la portada anterior, la leyenda indicaba que no se había identificado relación entre el animal y las muestras y daba el crédito de Commons. La aprobación visual y la comprobación pública de aquella portada no se completaron antes de sustituirla; el archivo queda conservado para trazabilidad.

**Procedencia por aclarar (3 de noviembre):** la ficha de Commons identifica a Thecodemachine como autor y aportante de una obra propia, mientras que sus metadatos EXIF muestran «Matthew Sabins» en el campo de autor y dejan vacío el de titular de derechos. No se ha comprobado si ambos nombres corresponden a la misma persona ni quién tenía autoridad para realizar la dedicación. La discrepancia no demuestra por sí sola que CC0 sea inválido, pero requiere revisión independiente antes de dar por cerrados los derechos de esta portada.

La misma combinación de usuario y nombre en EXIF aparece en [otra fotografía de tortuga](https://commons.wikimedia.org/wiki/File:Lazy_Galapagos_Tortoise.jpg) y en una [fotografía de gorilas](https://commons.wikimedia.org/wiki/File:Gorilla_Family.jpg) atribuidas por sus fichas a Thecodemachine. La [galería estadounidense de finalistas de Wiki Science Competition 2023](https://commons.wikimedia.org/wiki/Commons:Wiki_Science_Competition_2023/Winners/United_States) también atribuye a ese usuario un conjunto de animales de Uganda. Esto aporta contexto sobre el conjunto de cargas, pero no confirma la identidad ni acredita por sí mismo la titularidad de la fotografía usada aquí. La fotografía anterior se conserva en el repositorio; dejó de ser la portada local el 2 de diciembre. La discrepancia de autoría descrita aquí corresponde a esa foto y no se traslada a la nueva ilustración generada.

## Microestructura en hueso fósil: ilustración conceptual v1 — sustituida el 2 de diciembre de 2026

La primera portada generada desde texto mostraba una sección ósea genérica y una estructura ovalada rojiza parcialmente tapada por cristales minerales. No representaba una muestra real ni demostraba que la estructura fuera un glóbulo rojo. El [recibo v1](./image-rights/2026-12-02-dinosaur-bone-microstructure-uncertainty.json) conserva el prompt, PNG original, hashes y límites; la herramienta no expuso el modelo concreto. El activo de 1672 × 941, SHA-256 `a430837ff9b5cd5486541206c4b01ba7170cf0d6bc7b0c3ab4ce4094078edf16`, se conserva en `src/assets/images/2026-11-06-dinosaur-bone-microstructure-uncertainty.png`. Se reemplazó localmente por el grabado v2 descrito más adelante, que mantiene ambigua la interpretación debatida.

### Portada anterior — 6 de noviembre de 2026

El archivo anterior `src/assets/images/2026-11-06-this-may-be-the-best-evidence-yet-that-dinosaur-blood-can-fossilize.png` (1672 × 941; SHA-256 `0a51b22ab6bfcab9710b428e646e6e100b27058b3f70ffba4700c3b060614cee`) era una ilustración generada con IA, según su texto alternativo. No localicé un recibo de generación para esos bytes en los registros consultados. La escena mostraba óvalos rojos definidos dentro de cristales, lo que podía leerse como identificación confirmada. Se conserva el archivo anterior; dejó de ser la portada local el 2 de diciembre. Aprobación visual de la nueva portada, revisión científica independiente y despliegue siguen pendientes.

## Faro de ficción — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; representa un faro imaginario, no un lugar real. El [recibo](./image-rights/2026-11-01-lighthouse-fiction-concept.json) conserva prompt, original y hashes. Sustituye localmente una imagen cuya procedencia no se acreditó en los registros consultados. Aprobación visual, revisión independiente y despliegue pendientes.

## Electridos: formas conceptuales — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; no representa una estructura científica ni una muestra real. El [recibo](./image-rights/2026-11-01-electride-concept.json) conserva prompt, original y hashes. Sustituye localmente una imagen cuya procedencia no se acreditó en los registros consultados. Aprobación visual, revisión independiente y despliegue pendientes.

## Galápagos desde Aqua/MODIS — 1 de noviembre de 2026

Imagen de archivo del 8 de octubre de 2016 publicada por [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/the-galapagos-archipelago-89367/), atribuida a NASA/Jeff Schmaltz, LANCE/EOSDIS Rapid Response. Archivo local `src/assets/images/2026-08-27-galapagos-modis-nasa.jpg`, descargado sin conversión de la imagen publicada; SHA-256 `47f5e66c094a2ad2a19ad5f30dca1a80a23f4fb254c4f64ba6a240063132797b`. Las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) permiten generalmente el uso editorial informativo de sus imágenes, con atribución y sin sugerir respaldo; no se identificó una advertencia de copyright de terceros en esta ficha. La imagen aporta contexto geográfico; no muestra los corales ni los datos del estudio. Aprobación visual y despliegue pendientes.

## Hielo del mar de Bellingshausen: NASA IceBridge — 1 de noviembre de 2026

Imagen de archivo del 5 de noviembre de 2014 publicada por [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/sea-ice-in-the-bellingshausen-sea-86721/), con crédito a IceBridge/DMS y NASA DAAC en el NSIDC. Archivo local `src/assets/images/2026-10-28-bellingshausen-icebridge-nasa.jpg`, descargado sin conversión desde la imagen publicada; SHA-256 `481c453d492d641c27bece3ad763db4c85c5442eaabdab4edb1c18e6b510cb18`. NASA permite generalmente el uso editorial informativo de su contenido, con atribución y sin sugerir respaldo, según sus [directrices](https://www.nasa.gov/nasa-brand-center/images-and-media/); no se identificó una advertencia de copyright de terceros en esta ficha. La imagen ilustra hielo marino, no las observaciones ni el resultado del estudio de salinidad. Despliegue y revisión visual del titular pendientes.

## Estrella conceptual para M31-2014-DS1 — 1 de noviembre de 2026

Ilustración generada con IA desde texto y sin imágenes de referencia; no es una observación ni un modelo científico de la estrella. El [recibo](./image-rights/2026-11-01-fading-star-concept.json) conserva prompt, original y hashes. Sustituye localmente una imagen cuya autorización no se ha acreditado. Aprobación visual, revisión independiente y despliegue pendientes.

## Lasca conceptual para Xigou — 1 de noviembre de 2026

Ilustración generada con IA desde texto y sin imágenes de referencia; no representa un objeto de Xigou. El [recibo](./image-rights/2026-11-01-xigou-stone-concept.json) conserva prompt, original y hashes. Sustituye localmente una ilustración cuya autorización de reutilización no se ha acreditado. Aprobación visual, revisión independiente y despliegue pendientes.

## Guepardo y cueva conceptuales — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; no representa un animal ni una cueva del estudio. El [recibo](./image-rights/2026-11-01-cheetah-cave-concept.json) conserva el prompt, original y hashes. Sustituye localmente una imagen cuya autorización de reutilización no se ha acreditado. Aprobación visual, revisión independiente y despliegue pendientes.

## Bombilla conceptual para la nota sobre Edison — 1 de noviembre de 2026

Ilustración generada con IA desde texto, sin imágenes de referencia; no es fotografía ni reconstrucción de un aparato histórico o del experimento. El [recibo](./image-rights/2026-11-01-edison-bulb-concept.json) conserva el prompt, original y hashes. Sustituye localmente una imagen cuya cadena exacta de transformación y situación fuera de EE. UU. siguen sin acreditarse. Aprobación visual del titular, revisión editorial y despliegue pendientes.

## Rotación de asteroides: ilustración conceptual original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto sin imágenes de referencia. El cuerpo es genérico y no representa una observación o reconstrucción de 2025 MN45; la leyenda identifica su carácter y origen. El [recibo](./image-rights/2026-10-31-asteroid-rotation-concept.json) conserva prompt, original y hashes. Sustitución local de una imagen sin permiso de reutilización documentado; aprobación visual del titular y publicación pendientes.

## Objeto transneptuniano: ilustración conceptual original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto sin imágenes de referencia. Representa un observatorio y un cielo imaginarios, no Rubin ni una observación de 2026 ED138; la leyenda identifica su carácter y origen. El [recibo](./image-rights/2026-10-31-distant-object-concept.json) conserva prompt, original y hashes. Sustitución local; aprobación visual del titular y publicación pendientes.

## Esports: ilustración conceptual original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto sin imágenes de referencia. Muestra un espacio de juego genérico y vacío; no representa a un jugador, una lesión ni un diagnóstico real. La leyenda identifica su origen. El [recibo](./image-rights/2026-10-31-esports-survey-concept.json) conserva prompt, original y hashes; no acredita revisión científica ni derechos exclusivos. Sustitución local de una fotografía sin permiso de reutilización documentado; aprobación visual del titular y despliegue pendientes.

## Sarampión: ilustración conceptual original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto sin imágenes de referencia. Presenta una escena sanitaria genérica, no una vacuna o campaña real; la leyenda identifica su carácter conceptual y su origen. El [recibo](./image-rights/2026-10-31-measles-vaccination-concept.json) conserva prompt, original y hashes; no acredita revisión científica ni derechos exclusivos. Sustitución local de una fotografía sin permiso de reutilización documentado; aprobación visual del titular y despliegue pendientes.

## Riesgo de cáncer: ilustración abstracta original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto y sin imágenes de referencia. Las esferas son elementos abstractos y no representan células ni proporciones de casos; la leyenda lo aclara y declara su origen. El [recibo](./image-rights/2026-10-31-cancer-risk-concept.json) registra prompt, original y hashes; no acredita revisión científica ni derechos exclusivos. Sustitución local de una imagen sin permiso de reutilización documentado; aprobación visual del titular y despliegue pendientes.

## Pan de girasol: ilustración conceptual original — 31 de octubre de 2026

Ilustración generada con `image_gen` a partir de texto sin imágenes de referencia. Presenta pan y semillas de manera conceptual; no muestra las formulaciones del ensayo ni prueba efectos nutricionales. La leyenda identifica su origen. El [recibo](./image-rights/2026-10-31-sunflower-bread-concept.json) registra prompt, original y hashes; no acredita revisión científica ni derechos exclusivos. Sustitución local de una imagen sin permiso de reutilización documentado; aprobación visual del titular y despliegue pendientes.

## Censo oceánico: ilustración conceptual original — 31 de octubre de 2026

Portada generada con `image_gen` a partir de texto sin imágenes de referencia. Representa un gusano marino imaginario y no una especie identificada ni una observación real; la leyenda indica su origen. El [recibo](./image-rights/2026-10-31-ocean-census-concept.json) conserva prompt, original y hashes; no acredita revisión científica ni derechos exclusivos. Reemplazo local de una imagen sin permiso de reutilización documentado; aprobación visual del titular y despliegue pendientes.

## Tormenta sobre Milán: fotografía NASA — 31 de octubre de 2026

- [NASA](https://www.nasa.gov/image-article/lightning-from-above/) identifica la fotografía de archivo tomada desde la Estación Espacial Internacional el 1 de julio de 2025 y la acredita a NASA/Nichole Ayers. No representa el impacto de una persona.
- [Archivo original](https://www.nasa.gov/wp-content/uploads/2026/01/iss073e0532039orig.jpg), conservado sin modificar en `src/assets/images/2026-08-10-lightning-milan-nasa.jpg`; SHA-256 `7b5507c0f8186440812509b263203995317084d6f0f9273aac8ca9d0172ac768`.
- Uso editorial factual con crédito, conforme a las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/), sin sugerir respaldo institucional. Sustitución local; revisión visual y publicación pendientes.

## GlucoFM: ilustración conceptual original — 31 de octubre de 2026

La portada se generó con `image_gen` a partir de texto y sin imágenes de referencia. Representa de manera conceptual un sensor genérico y señales abstractas; no muestra un dispositivo específico, datos reales ni prueba de eficacia clínica. La leyenda la identifica como generada con IA. El [recibo](./image-rights/2026-10-31-glucofm-concept.json) conserva prompt, original y hashes; no acredita exclusividad ni revisión científica. Reemplaza localmente una figura del material del desarrollador cuya autorización de reutilización no estaba documentada. Revisión visual del titular y despliegue pendientes.

## Eclipse solar de 2024: imagen de archivo para la guía de 2027 — 31 de octubre de 2026

- [NASA Science](https://science.nasa.gov/solar-system/skywatching/april-8-total-solar-eclipse-through-the-eyes-of-nasa/) acredita a NASA/Keegan Barber esta fotografía del eclipse total observado en Dallas el 8 de abril de 2024. Es una imagen de archivo y su leyenda la fecha expresamente; no pretende representar el eclipse futuro de 2027.
- [Variante de 1536 píxeles](https://science.nasa.gov/wp-content/uploads/2024/04/nhq202404080101large.jpg?w=1536), copiada sin cambios al activo `src/assets/images/2026-08-28-total-eclipse-2024-nasa.jpg`, 1536 × 1024, SHA-256 `bd6ad7813caf3d7e414fe002bd27c9b89a1efb0299a85fdb989c0948a4d7b3b6`. Astro produce derivados para la entrega.
- Uso editorial factual con crédito, conforme a las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/); no implica respaldo de NASA. Sustitución local; presentación y publicación pública pendientes.

## Teghaza 001: sección del meteorito publicada por NASA/JPL — 31 de octubre de 2026

- [Ficha NASA Photojournal PIA26801](https://science.nasa.gov/photojournal/slice-of-martian-meteorite-teghaza-001/) identifica esta sección microscópica de Teghaza 001 utilizada en el análisis y la acredita a NASA/JPL-Caltech. La ficha se publicó el 29 de octubre de 2026.
- [JPEG original](https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia26/pia26801/PIA26801.jpg): activo local `src/assets/images/2026-10-29-teghaza-001-section-nasa.jpg`, 3139 × 2424 píxeles, SHA-256 `5e0064a5bb9963defb4507ebe87eb60ee68d606d8d9cb71aabc6f70d77c93a4c`, idéntico a la descarga. Astro genera derivados y puede recortar su presentación; la descripción identifica la vista como sección microscópica.
- [Política de uso de NASA/JPL](https://www.jpl.nasa.gov/jpl-image-use-policy/): se acredita a NASA/JPL-Caltech y se utiliza en contexto editorial factual sin insinuar respaldo. No se confunde con la fotografía de la roca completa de la noticia de JPL, acreditada a un tercero. Sustitución local, presentación y despliegue público por verificar.

## Artemis II: fotografía real del sobrevuelo lunar — 31 de octubre de 2026

Se reemplaza localmente una ilustración de procedencia no documentada por una fotografía del 6 de abril de 2026 tomada durante el sobrevuelo de Artemis II. La imagen es posterior a la fecha original de la noticia; el artículo ya incorpora una actualización sobre el vuelo.

- [Ficha de la fotografía Earthset](https://www.nasa.gov/image-article/earthset/), crédito NASA. [Archivo descargado](https://www.nasa.gov/wp-content/uploads/2026/04/art002e009288orig-1.jpg?w=2048) desde el servidor de NASA; el parámetro solicita la variante de 2048 píxeles.
- Activo local: `src/assets/images/2026-01-18-artemis-ii-earthset-nasa.jpg`, JPEG de 2048 × 1365, SHA-256 `52d3c4e45d465d80f67a67af0b1c82aa3be5106257d61c47d332589c9c478c6c`. Coincide byte por byte con la variante descargada; Astro genera sus propios derivados para servirla.
- Uso editorial factual con atribución, sujeto a las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) y sin sugerir respaldo institucional. No se atribuye a NASA la ilustración anterior. Revisión de presentación y despliegue pendientes.

## Artemis II: fotografía de lanzamiento utilizada en la nota de comunicación láser — 31 de octubre de 2026

- Activo: `src/assets/images/2026-04-02-lincoln-laboratory-laser-communications-terminal-launches-on-historic-artemis-ii-moon-mission.jpg`, SHA-256 `eef630d43925d53f1709030211652904083e6fa66f0b622a34fda7afc9b359fe`, 2000 × 1333 píxeles.
- [MIT News](https://news.mit.edu/2026/lincoln-laboratory-laser-communications-terminal-launches-artemis-ii-0402) publica la misma escena y acredita la fotografía a Joel Kowsky/NASA. El archivo local también identifica a NASA/Joel Kowsky en EXIF. La [imagen de MIT](https://news.mit.edu/sites/default/files/images/202604/artemis-ii-launch-nasa-00_0.jpg) tiene las mismas dimensiones y SHA-256 `24de16f4d562e1a1433c8c4569e069ed8e8db9c4d2ff73f13ee91d6e38d1bac4`: los archivos no son idénticos, aunque su diferencia media por canal es inferior a 0,16 en una escala de 0 a 255. No se conoce el historial exacto de transformación.
- Las [directrices de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) permiten en general el uso editorial factual con atribución y sin insinuar respaldo. Se añade crédito visible al texto alternativo de esta portada. Esta comprobación corresponde al uso editorial de esta fotografía, no a usos publicitarios o promocionales ni a otros activos.
- Estado: atribución y evidencia preparadas localmente; falta verificación tras publicación. No se modifica el recuento histórico del snapshot de producción.
- Comprobación repetida el 1 de noviembre: el archivo local conserva el hash indicado y la variante de MIT mantiene el suyo; ambos miden 2000 × 1333. La diferencia absoluta media entre los 7.998.000 canales RGB decodificados fue 0,130 sobre 255. La semejanza y el crédito apoyan la identificación de la escena, pero no establecen cómo se transformó el archivo local.

## Ilustración conceptual de interferometría — 31 de octubre de 2026

Generada con `image_gen` desde texto, sin imágenes de referencia. Es una representación conceptual, no una fotografía ni una reconstrucción validada del experimento; se identifica como tal en el texto alternativo. El [recibo](./image-rights/2026-10-31-quantum-interferometry.json) registra prompt, originales, hashes y límites; no certifica derechos exclusivos ni revisión científica. Reemplaza localmente una imagen de procedencia no verificada. Aprobación visual del titular y despliegue pendientes.

## Imágenes de portada v2: reemplazo del 28-10-2026

Tres ilustraciones nuevas, generadas con la herramienta integrada `image_gen` de Codex a partir del director de arte v2 del backend (plan 202), solo desde texto y sin imágenes de referencia. El propietario aprobó la dirección visual el 27-10-2026 en una comparación de cuatro artículos. La de Marte se regeneró para corregir la forma del volcán: Arsia Mons es un volcán escudo, no un cono. La imagen de Shanidar A se trata en la sección siguiente.

Son ilustraciones conceptuales generadas con IA, identificadas así en su texto alternativo. No documentan especímenes, lugares ni resultados observados. Originales nativos en `docs/image-rights/originals/2026-10-28-*.png`; exportación WebP de calidad 90 con Sharp, 1672 × 941 px, sin redimensionar. [Recibo con prompt íntegro, dirección de arte y hashes](./image-rights/2026-10-28-hero-images-v2.json). Es un registro del agente, no una certificación del proveedor ni una revisión científica.

| Artículo                                          | Activo nuevo                                                            | SHA-256                                                            | Reemplaza                                                                                                             |
| ------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| como-el-parasito-de-la-malaria-atraviesa-el-globu | `src/assets/images/2026-10-23-malaria-merozoite-invasion-original.webp` | `07964cd8589a2b196420d2539a9c55db8a9376a0d25386861da8608c5e8e5017` | `src/assets/images/2026-10-23-malaria-parasite-caught-in-the-act-of-breaking-and-entering.png`                        |
| un-modelo-explica-una-nube-marciana-de-1-600-km-c | `src/assets/images/2026-10-24-arsia-mons-elongated-cloud-original.webp` | `caaf524384a619ed2a04e4cbc8d975ffb088487672713bd1166315e4b110f193` | `src/assets/images/2026-10-24-un-modelo-explica-una-nube-marciana-de-1-600-km-con-fisica-teorica-nunca-observada.png` |
| pelos-diminutos-la-clave-inesperada-para-la-super | `src/assets/images/2026-09-20-coral-cilia-vortices-original.webp`       | `c65dfe80367b1794855c35e1d804126adffaba3f0c24aa6dc1053ba1929e2c75` | `src/assets/images/2026-09-20-coral-cilia-flow-original.webp`                                                         |

## Shanidar A: imagen v2 por decisión del propietario (28-10-2026)

El propietario eligió la imagen v2 del director de arte (backend, plan 202) en lugar de la ilustración genérica del 24-10-2026, después de que se le advirtiera que reproduce la perforación en estilo fotográfico. Se generó con `image_gen` de Codex solo desde texto, sin imágenes de referencia. Es una recreación generada con IA, no una fotografía del fósil Shanidar A ni evidencia documental, y el texto alternativo lo dice expresamente.

- Original nativo: `docs/image-rights/originals/2026-10-28-shanidar-scapula-perforation.png`; SHA-256 `05233d9594dd222b4f45c8a02201d9b7842407ff5a666a41437b3f306f9cc407`.
- Exportación: `src/assets/images/2026-10-17-shanidar-scapula-perforation-original.webp`; SHA-256 `83e68712de62c8d26183941a2ff472d44a01cab649df890817a42cd2484d11cc`; 1672 × 941 px, WebP calidad 90, sin redimensionar.
- Reemplaza `src/assets/images/2026-10-17-shanidar-scapula-study-original.webp` (SHA-256 `483809951141cd6521d35f09cd360453b5a73271e235629a881830959572f500`), que se conserva en el historial Git junto con su original de 24-10-2026.
- [Recibo con prompt íntegro, dirección de arte y hashes](./image-rights/2026-10-28-shanidar-hero-v2.json).

## Shanidar A: reemplazo preparado el 24-10-2026

Se generó una nueva ilustración conceptual con la herramienta integrada `image_gen` de Codex, desde texto y sin imágenes de referencia. Muestra una escápula genérica y una lupa; no reproduce el fósil de Shanidar A, su lesión ni un ataque. No contiene un arma supuestamente recuperada. El artículo la identifica expresamente como ilustración conceptual generada con IA.

- Original nativo conservado: `docs/image-rights/originals/2026-10-24-shanidar-scapula-study.png`; SHA-256 `537da1d10c65beb0fa541562e8f8a8f47608191fc19709fd50e42dd71ccd2284`.
- Exportación para el artículo: `src/assets/images/2026-10-17-shanidar-scapula-study-original.webp`; SHA-256 `483809951141cd6521d35f09cd360453b5a73271e235629a881830959572f500`; 1672 × 941 px, WebP calidad 90, sin redimensionado.
- [Recibo de generación registrado en esta tarea](./image-rights/2026-10-24-shanidar-image-generation.json): prompt íntegro, herramienta, archivo devuelto, hashes, dimensiones, conversión y límites. Es un registro del agente, no una certificación firmada del proveedor ni una revisión científica.
- La imagen anterior, de procedencia no acreditada, deja de ser una dependencia del artículo y del manifest en esta rama; sus bytes y SHA-256 se conservan en el historial Git y en el recibo. No se ejecutó ningún borrado de R2 ni purga de CDN.

**Estado:** preparado para revisión visual del titular, sin despliegue. La procedencia del nuevo output está documentada; no se afirma exclusividad de derechos ni validación anatómica. La publicación y la pertinencia final siguen pendientes.

Fecha de actualización: 2026-10-19. Este registro cubre 19 alternativas generadas para artículos. Diez exportaciones vectoriales se sustituyen ahora por imágenes raster detalladas. Esta renovación está preparada en el repositorio; no acredita su despliegue ni una aprobación de AdSense. No certifica derechos para el resto del catálogo.

## Renovación de calidad del 19-10-2026

Se sustituyen las dos ilustraciones vectoriales de MicroMasters y automatización, más las ocho de los PR #304 y #306. Las nueve ilustraciones raster anteriores del 12-10 permanecen sin cambios. Las diez nuevas imágenes se generaron con la herramienta integrada `image_gen` de Codex, a partir de descripciones específicas de cada artículo, sin imágenes de referencia ni activos de terceros como entrada en la generación inicial. El encuadre del robot se ajustó después usando únicamente su propia imagen generada.

Son recreaciones editoriales e interpretaciones artísticas generadas con IA. No documentan personas, lugares, eventos, especímenes ni resultados observados. Cada artículo incorpora un crédito visible y un texto alternativo descriptivo que lo aclara. No se atribuyen a las imágenes licencias de fotografías anteriores ni se garantiza exclusividad.

Las salidas tienen resolución nativa de 1536 × 1024 px (3:2), sin ampliación, exportadas con Sharp a WebP de calidad 90 y esfuerzo 6. Se conservan las rutas de los artículos y de los activos; cambian los hashes y los derivados. El modo de entrega continúa siendo `github`: regenerar el manifiesto no acredita cargas ni disponibilidad en R2. Los SVG anteriores se conservan como historial, **no son la fuente de los nuevos WebP**.

| Artículo                      | Activo actual                                                             | SHA-256 del WebP actual                                            |
| ----------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| MicroMasters y logística      | `src/assets/images/2026-01-15-micromasters-learning-original.webp`        | `4bc1fe4140556eadfa1fbd82957d3214c3c98e14d7abda91f148797eb996f2d6` |
| Automatización y salarios     | `src/assets/images/2026-05-07-automation-wages-original.webp`             | `e39e18aa75363d6a5dd9e46014442c315ba36374bfb95cecfa581ae7a69e96dd` |
| Regeneración de bosques       | `src/assets/images/2026-10-12-secondary-forest-recovery-original.webp`    | `d303612d65976fbae551c56b8867f5ba0c17baba753493e5a068316a31eaf703` |
| Simulaciones de geoingeniería | `src/assets/images/2026-10-12-solar-geoengineering-wargame-original.webp` | `dd5d038bd4bfad8fef48763140810cd202e94a96639658380bbf1060f87e5c19` |
| Optogenética                  | `src/assets/images/2026-10-05-optogenetics-light-neuron-original.webp`    | `b69e8b2c407cd7eca6ff14db51a9ff7bcb1fc7efb03db93c2e4bede8b75111e7` |
| Papiros y tomografía          | `src/assets/images/2026-09-20-vesuvius-scroll-xray-original.webp`         | `f6183187cb566e983ec05474dfac2e6c8d6dade418788370209e2b723057cdd4` |
| Beta Pictoris b y auroras     | `src/assets/images/2026-09-21-exoplanet-radio-aurora-original.webp`       | `b2a84f95b01d0461bf49a01814893ef89b9e19d2d4f4e0067c3e46aa04f96c99` |
| Planeta joven Elias 2-24 b    | `src/assets/images/2026-09-17-young-planet-disk-gap-original.webp`        | `a000b1fdb5acd079d5d3dabbd9351f54b91e024a0dccfcf49b6ec1627665aa62` |
| Canal de Panamá               | `src/assets/images/2026-09-10-panama-canal-el-nino-original.webp`         | `d2b10ba238f0c43b3dbba2ae0abb53fead45c3439ef88a668eb2ae2713d5d153` |
| Robot bípedo                  | `src/assets/images/2026-09-05-humanoid-robot-sprint-original.webp`        | `aaa00049493e2330d8e2d15ea3c0a9b674e773507c426787898bddc06c6655b3` |

Los [prompts completos y datos de procedencia](./image-rights/quality-refresh-2026-10-19.json) registran el hash del PNG generado, el hash de la exportación anterior y el actual, dimensiones, parámetros de exportación, texto alternativo y crédito. La [comparación antes/después](./image-rights/quality-refresh-2026-10-19.webp) reúne los diez cambios.

## Activos retirados

- **Artículo del 15-01-2026 sobre el MicroMasters.** El [perfil de MIT News](https://news.mit.edu/2026/how-online-mit-course-supply-chain-management-sparked-new-career-0115) identifica la fotografía con el crédito «Photo: Emma Perakis». Sus [términos de uso](https://news.mit.edu/terms-of-use) ofrecen las imágenes descargables bajo CC BY-NC-ND para uso no comercial. No había autorización comercial separada documentada en este repositorio. Se retiraron el JPEG local y su entrada del manifiesto; ya no quedan derivados de esta fotografía en el repositorio ni en el manifiesto activo. Los cuatro objetos R2 autorizados también se eliminaron y sus URL exactas devolvieron 404 tras la purga verificada (ver sección de limpieza).
- **Artículo del 07-05-2026 sobre automatización.** El [artículo de MIT News](https://news.mit.edu/2026/study-firms-often-use-automation-control-certain-workers-wages-0507) acredita la imagen «MIT News; iStock». Esa atribución no acredita una licencia comercial de iStock y no se encontró una autorización separada en el repositorio. Se retiraron el JPEG local y su entrada del manifest; no se conserva ningún recorte ni derivado.

## Versiones anteriores y nueve imágenes raster conservadas

Las subsecciones siguientes conservan la procedencia y los hashes de sus respectivas fechas. Las dos imágenes MIT y los ocho WebP vectoriales del 18-10 se reemplazaron por los activos actuales de la tabla anterior; sus afirmaciones de fuente SVG y estado de publicación son históricas. Las nueve imágenes raster del 12-10 siguen vigentes.

### Artículo del 15-01-2026

- **Activo:** `src/assets/images/2026-01-15-micromasters-learning-original.webp`.
- **Autoría y origen:** ilustración vectorial generada con Codex para Noticiencias en esta tarea. Su fuente editable es `docs/image-rights/originals/2026-01-15-micromasters-learning.svg`; no se reutilizó una fotografía, logo, textura ni otro activo de terceros.
- **Uso permitido:** la solicitud del usuario del 09-10-2026 autoriza una alternativa original apta para el uso comercial del sitio. Los [términos de OpenAI](https://openai.com/policies/terms-of-use/) reconocen que, entre OpenAI y el usuario y hasta donde permite la ley, el usuario es propietario del output. No se invoca una licencia de terceros ni se afirma exclusividad o registro de copyright.
- **Exportación:** WebP de 1500 × 1000 px mediante Sharp. SHA-256: `084503a98dab624a254c1c6fee5ba582212da3e27ad9cc0c065feb00ad15849e`; hash del manifest: `084503a98dab624a`.

### Artículo del 07-05-2026

- **Activo:** `src/assets/images/2026-05-07-automation-wages-original.webp`.
- **Autoría y origen:** ilustración vectorial generada con Codex para Noticiencias en esta tarea. Su fuente editable es `docs/image-rights/originals/2026-05-07-automation-wages.svg`; no se reutilizó una fotografía, logo, textura ni otro activo de terceros.
- **Uso permitido:** la solicitud del usuario del 09-10-2026 autoriza una alternativa original apta para el uso comercial del sitio. Los [términos de OpenAI](https://openai.com/policies/terms-of-use/) reconocen que, entre OpenAI y el usuario y hasta donde permite la ley, el usuario es propietario del output. No se invoca una licencia de terceros ni se afirma exclusividad o registro de copyright.
- **Exportación:** WebP de 1500 × 1000 px mediante Sharp. SHA-256: `ea8092d810938de16524c163f4578bf835a756e9114f7b26952fb1f496269f74`; hash del manifest: `ea8092d810938de1`.

### Nueve ilustraciones editoriales generadas el 12-10-2026

Las siguientes imágenes se generaron desde descripciones textuales para Noticiencias, sin imágenes de referencia, fotografías, logotipos ni otros archivos de terceros como entrada. Son ilustraciones editoriales; no representan fotografías documentales, mapas científicos exactos ni reconstrucciones verificadas de especímenes. Se registran como outputs generados, no como garantía de exclusividad o de ausencia de reclamaciones de terceros.

Los [términos de OpenAI](https://openai.com/policies/terms-of-use/) indican que, entre OpenAI y el usuario y en la medida permitida por la ley, el usuario posee el output y OpenAI cede los derechos que tenga sobre él. También advierten que outputs similares pueden producirse para otras personas y excluyen garantías, incluida la de no infracción. Este registro no reemplaza una evaluación legal ni acredita derechos sobre elementos que pudieran estar protegidos por ley.

| Artículo                                          | Activo                                                                       | Exportación          | SHA-256                                                            |
| ------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------ |
| Guardería y microbioma (25-01-2026)               | `src/assets/images/2026-01-25-daycare-microbiome-original.webp`              | WebP, 1500 × 1000 px | `df003ed69203434e038e3f001c243afcb05e481901866f9ebbdb159987fbfe99` |
| Cilios de coral (20-09-2026)                      | `src/assets/images/2026-09-20-coral-cilia-flow-original.webp`                | WebP, 1500 × 1000 px | `71e6404b1ecafade94f7dc39d38c00249b86bff4d8451c4779816f55dd7562ff` |
| Holografía AdS/CFT (25-09-2026)                   | `src/assets/images/2026-09-25-ads-cft-holography-original.webp`              | WebP, 1500 × 1000 px | `5d1c09daf53b0abd535e33c8323992401a1f28e0c66871bd8405de6619da8956` |
| Sensor Piezo1 (27-01-2026)                        | `src/assets/images/2026-01-27-piezo1-mechanosensor-original.webp`            | WebP, 1500 × 1000 px | `8370243a7b55904a6748da217d62f21c03912dcdcea7d81411209e7c770ef431` |
| Arpones de hueso de Brasil (23-01-2026)           | `src/assets/images/2026-01-23-brazil-bone-harpoon-original.webp`             | WebP, 1500 × 1000 px | `f85131c1de76b688f68fe205afe4a4e97e2b3b8b07aec3b7057cb958123b8a1d` |
| Microesferas de alginato (18-09-2026)             | `src/assets/images/2026-09-18-pancreatic-islet-alginate-beads-original.webp` | WebP, 1500 × 1000 px | `22e763a61c85c9adf605b75fa5072d145a0003ad1305150acdb0ad4d68d87c43` |
| Ataque a Hugging Face (12-08-2026)                | `src/assets/images/2026-08-12-ai-sandbox-package-registry-original.webp`     | WebP, 1500 × 1000 px | `09db4079b24e295673256fa38d885ce6d01b03eb8e09a46443d7a411df45ecf9` |
| Inyección indirecta de prompts (24-04-2026)       | `src/assets/images/2026-04-24-indirect-prompt-injection-original.webp`       | WebP, 1500 × 1000 px | `ee2ffb4ce0234ac10523e427166023daed0eace65d548d7e4249fec462d14da6` |
| Mapa GRACE de almacenamiento de agua (23-09-2026) | `src/assets/images/2026-09-23-grace-water-storage-original.webp`             | WebP, 1500 × 1000 px | `4d805f6f0ab6f543829c5ba275e7b9d544a570af6f479bedd0dd2d1d853aa905` |

Las solicitudes del usuario del 12-10-2026 autorizaron reemplazar estas nueve imágenes para preparar el sitio para una posible monetización. Los seis reemplazos anteriores se desplegaron y verificaron en producción; estas tres nuevas ilustraciones están registradas y pendientes de publicación. El inventario completo y las 31 imágenes aún sin revisión individual están en [Inventario de imágenes del 12-10-2026](./image-rights-inventory-2026-10-12.md).

### Cuatro ilustraciones vectoriales originales del 18-10-2026

Se generaron con Claude Code desde descripciones textuales, sin imágenes de referencia, fotografías, logotipos ni otros archivos de terceros como entrada. Cada fuente editable es un SVG en `docs/image-rights/originals/`; el activo publicado es su exportación WebP de 1500 × 1000 px mediante Sharp. Son ilustraciones esquemáticas: no representan fotografías documentales, datos reales ni reconstrucciones verificadas. Se registran como outputs generados, no como garantía de exclusividad o de ausencia de reclamaciones de terceros; este registro no reemplaza una evaluación legal. Pendiente de confirmación del titular: que los términos vigentes de Anthropic para la cuenta usada permiten el uso comercial del output.

| Artículo                         | Activo                                                                    | Fuente editable                                                           | SHA-256                                                            |
| -------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Bosques secundarios (12-10-2026) | `src/assets/images/2026-10-12-secondary-forest-recovery-original.webp`    | `docs/image-rights/originals/2026-10-12-secondary-forest-recovery.svg`    | `78166607e59afcf65e6d063e25f204465c97d30ae67a062075bb7aad8f0cf736` |
| Geoingeniería solar (12-10-2026) | `src/assets/images/2026-10-12-solar-geoengineering-wargame-original.webp` | `docs/image-rights/originals/2026-10-12-solar-geoengineering-wargame.svg` | `01348051686cab4bd560a8156216424319d1784c41c507dde1af3b37fafe994a` |
| Optogenética (05-10-2026)        | `src/assets/images/2026-10-05-optogenetics-light-neuron-original.webp`    | `docs/image-rights/originals/2026-10-05-optogenetics-light-neuron.svg`    | `b338efdffc7f7610f98d20c19b46aa078bcfe65612bb9c38f1dfbbacea28dc39` |
| Rollos del Vesubio (20-09-2026)  | `src/assets/images/2026-09-20-vesuvius-scroll-xray-original.webp`         | `docs/image-rights/originals/2026-09-20-vesuvius-scroll-xray.svg`         | `d85083e18866b1644ca26f41e361742864dbb0bcdaa427e8acbb53ebd01b408c` |

Imágenes anteriores retiradas del repositorio el 18-10-2026 (siguen en el historial de git). Las cuatro habían sido descargadas por el pipeline desde la nota de la fuente, sin licencia de reutilización registrada en este repositorio (procedencia `UNVERIFIED`; no es una conclusión de infracción):

- **Bosques secundarios:** retrato de la persona perfilada en la nota de [MIT Technology Review](https://technologyreview.com/2026/10/12/1145745/daisy-dent-ecologist-revealing-invisible-networks-revive-rainforests/), sin relación con los dos estudios que resume el artículo.
- **Geoingeniería solar:** GIF de la nota de [WIRED](https://wired.com/story/they-war-gamed-dimming-the-sun-it-went-even-worse-than-you-think/).
- **Optogenética:** fotografía de la nota de [Ars Technica](https://arstechnica.com/science/2026/10/controlling-the-brain-with-light-earns-a-physiology-nobel/).
- **Rollos del Vesubio:** fotografía de la nota de [SciTechDaily](https://scitechdaily.com/mount-vesuvius-buried-these-scrolls-for-2000-years-now-scientists-may-read-them/).

### Cuatro ilustraciones vectoriales originales adicionales del 18-10-2026 (lote B)

Mismas condiciones que el lote anterior: generadas con Claude Code desde descripciones textuales, sin imágenes de referencia ni activos de terceros; fuente editable en `docs/image-rights/originals/`; exportación WebP de 1500 × 1000 px mediante Sharp; ilustraciones esquemáticas, no fotografías documentales ni datos reales; sin garantía de exclusividad. La confirmación de los términos de Anthropic sigue pendiente del titular.

| Artículo                                  | Activo                                                              | Fuente editable                                                     | SHA-256                                                            |
| ----------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Radio y aurora en Beta Pictoris b (21-09) | `src/assets/images/2026-09-21-exoplanet-radio-aurora-original.webp` | `docs/image-rights/originals/2026-09-21-exoplanet-radio-aurora.svg` | `bc2841280edd6fc194f8688f0bb6692a4a3848365ee2d49e116f81e096b360b9` |
| Elias 2-24 b, planeta joven (17-09)       | `src/assets/images/2026-09-17-young-planet-disk-gap-original.webp`  | `docs/image-rights/originals/2026-09-17-young-planet-disk-gap.svg`  | `2efbc4ed41107775ebb91304643959f8894c6b15fe9a8fa773ea2fd0f78eb2ae` |
| El Niño y el canal de Panamá (10-09)      | `src/assets/images/2026-09-10-panama-canal-el-nino-original.webp`   | `docs/image-rights/originals/2026-09-10-panama-canal-el-nino.svg`   | `6eba124879562fbd029bd88ebc177987e29776469ea6c606f87e94d92e3dfe29` |
| Robot humanoide y Usain Bolt (05-09)      | `src/assets/images/2026-09-05-humanoid-robot-sprint-original.webp`  | `docs/image-rights/originals/2026-09-05-humanoid-robot-sprint.svg`  | `c12b1e8cb124880a10dce8a43ffc51a338d86ebd6ed428f9f930539fbf7393e1` |

Las cuatro imágenes anteriores se retiraron del repositorio el 18-10-2026 (siguen en el historial de git). Sus nombres de archivo correspondían a títulos de notas periodísticas, es decir, las había descargado el pipeline desde la fuente, y no hay licencia de reutilización registrada en este repositorio (procedencia `UNVERIFIED`; no es una conclusión de infracción). La de la nota del robot humanoide procedía de [Live Science](https://livescience.com/technology/robotics/faster-than-usain-bolt-heres-all-the-records-robot-athletes-broke-at-this-years-world-humanoid-robot-games-in-china).

## Riesgos concretos de procedencia de cinco imágenes reemplazadas

Estos datos describen la procedencia y permisos de las imágenes que usaban antes esos artículos; no son una conclusión de infracción. Los artículos ahora apuntan a las ilustraciones nuevas registradas arriba. El estado `UNVERIFIED` corresponde a los activos anteriores, no a una licencia demostrada para ellos. La lista exacta de los 18 artículos no está registrada en los PR ni en los documentos activos, así que esta comprobación se limita a los cinco riesgos identificables en los PR editoriales #246, #247, #252, #253 y #254.

- **Guardería/microbioma (25-01-2026):** [Scientific American](https://www.scientificamerican.com/article/babies-who-attend-daycare-share-good-germs-too/) acredita la imagen anterior a StockPlanets/Getty Images. No hay licencia independiente de Noticiencias registrada aquí: procedencia `UNVERIFIED`; referencia sustituida por `2026-01-25-daycare-microbiome-original.webp`.
- **Cilios de coral (20-09-2026):** [WIRED](https://www.wired.com/story/tiny-hairs-that-help-corals-breathe-may-malfunction-in-warming-oceans/) identifica la imagen anterior como cortesía de Quanta; la [versión de Quanta](https://www.quantamagazine.org/corals-spin-tiny-vortices-to-get-oxygen-but-not-if-its-too-hot-20260805/) la acredita a Cesar Pacharres, coloreada por Quanta. El artículo científico relacionado indica CC BY-NC, pero no se documentó una licencia comercial para la imagen de Quanta: procedencia `UNVERIFIED`; referencia sustituida por `2026-09-20-coral-cilia-flow-original.webp`.
- **Holografía (25-09-2026):** [Quanta Magazine](https://www.quantamagazine.org/gravity-seems-holographic-what-does-that-mean-for-reality-20260925/) acredita la imagen anterior a Ada Zejun Shen; no hay permiso separado de reutilización registrado: procedencia `UNVERIFIED`; referencia sustituida por `2026-09-25-ads-cft-holography-original.webp`.
- **Piezo1 (27-01-2026):** [ScienceDaily](https://www.sciencedaily.com/releases/2026/01/260127010149.htm) acredita la imagen anterior como Shutterstock; no hay licencia independiente de Noticiencias registrada aquí: procedencia `UNVERIFIED`; referencia sustituida por `2026-01-27-piezo1-mechanosensor-original.webp`.
- **Arpones (23-01-2026):** [Live Science](https://www.livescience.com/archaeology/some-of-the-oldest-harpoons-ever-found-reveal-indigenous-people-in-brazil-were-hunting-whales-5-000-years-ago) acredita la fotografía anterior al Museu Arqueológico de Sambaquis de Joinville. Esa línea no expresa una licencia para Noticiencias: procedencia `UNVERIFIED`; referencia sustituida por `2026-01-23-brazil-bone-harpoon-original.webp`. La licencia CC BY-NC-ND de [Nature Communications](https://www.nature.com/articles/s41467-025-67530-w) se refiere a sus imágenes incluidas allí; no se atribuye automáticamente a la fotografía del museo.

Las referencias locales anteriores ya se cambiaron por alternativas documentadas y se verificaron en producción tras su despliegue. La sustitución no otorga derechos sobre los activos anteriores. Las nuevas referencias de los artículos de microesferas, seguridad de IA, inyección de prompts y almacenamiento de agua están registradas localmente; sus imágenes públicas podrán confirmarse después de publicar cada cambio pendiente.

Las declaraciones públicas de financiación se actualizaron posteriormente en el PR #256. La activación futura de anuncios debe mantener alineados consentimiento, privacidad y política editorial.

## Limpieza de cuatro derivados CDN: completada

El usuario autorizó expresamente el 9 de octubre de 2026 eliminar **solo** cuatro objetos R2 de la fotografía MIT del 15 de enero, hash histórico `5121406c65027caa`, anchos 400, 900, 1400 y 1500 px, además de purgar sus cuatro URL exactas. No autorizó borrar otros objetos ni ejecutar purgas amplias.

La limpieza acotada se completó posteriormente: se eliminaron esos cuatro objetos y, tras purgar sus URL exactas, las cuatro respondieron **HTTP 404** en producción el 12 de octubre de 2026. No se borraron otros objetos ni se ejecutaron purgas amplias. Los nombres de clave y las URL históricas constan en el historial de ejecución; no quedan como acciones pendientes.

## Tortuga gigante: grabado editorial v2 — 2 de diciembre de 2026

Segunda versión generada con `image_gen` integrado en Codex tras comparar cuatro variantes del prompt y revisar la composición en móvil. Una tortuga genérica en grabado de tinta ocupa el primer plano; un pequeño fragmento óseo aparece aparte, sin líneas que los conecten. No representa ninguno de los cinco especímenes, una muestra del estudio ni un árbol filogenético. PNG de 1672 × 941 en `src/assets/images/2026-08-26-galapagos-tortoise-lineage-print-v2.png`; SHA-256 `7661cdd716892c74390318dd707ae0da70e672d7fea52d0bc0f3e1d57bae4bcf`. Se conservan tanto el archivo original como el activo del sitio. El [recibo v2](./image-rights/2026-12-02-galapagos-tortoise-lineage-print-v2.json) contiene el prompt de la variante elegida, las revisiones puntuales, hashes y límites. La revisión local en el artículo a 375 y 1280 px pasó; el modelo concreto no está expuesto por la herramienta. Aprobación del titular, revisión científica independiente y despliegue pendientes.

## Posible sangre fósil: grabado de microestructura v2 — 2 de diciembre de 2026

Segunda versión generada con `image_gen` integrado en Codex tras comparar cuatro variantes. Un corte óseo conceptual contiene una forma rojiza irregular parcialmente oculta por facetas minerales angulares; el dibujo no identifica una célula, reproduce un fósil ni confirma sangre. PNG de 1672 × 941 en `src/assets/images/2026-11-06-dinosaur-bone-uncertainty-print-v2.png`; SHA-256 `30340016eb3cdec56287d82f283916725495fc89447e1e0425190b287a88ef40`. El [recibo v2](./image-rights/2026-12-02-dinosaur-bone-uncertainty-print-v2.json) conserva la variante seleccionada, el ajuste de su contorno, ambos prompts, hashes y límites de evidencia. La revisión local en el artículo a 375 y 1280 px pasó; el modelo concreto no está expuesto por la herramienta. Aprobación del titular, revisión científica independiente y despliegue pendientes.

## Células madre esqueléticas: grabado editorial v2 — 2 de diciembre de 2026

Ilustración conceptual original generada desde texto, sin imágenes de referencia. Un grabado muestra una forma celular en una cavidad ósea y trazos discontinuos que se aproximan a formas de hueso y cartílago; no representa células observadas, una muestra real ni una ruta regenerativa probada. PNG de 1672 × 941 en `src/assets/images/2026-11-06-skeletal-stem-cell-state-print-v2.png`; SHA-256 `051bd5af6d41c867144ae08f7788f62c296e633aabdc889d289952711447402e`. El [recibo v2](./image-rights/2026-12-02-skeletal-stem-cell-state-print-v2.json) conserva el prompt exacto, el original, los hashes y los límites de evidencia. La portada anterior `src/assets/images/2026-11-06-a-dynamic-stem-cell-state-links-environmental-cues-to-skeletal-and-regenerative-fates.png` se conserva y dejó de ser la referencia local el 2 de diciembre; su SHA-256 es `b5ccd2f4c4db564a35e6c3f30adf6dff8d334a3d4dbda6266c37ba7a637fa3b7`. La revisión local en el artículo a 375 y 1280 px pasó; el modelo concreto no está expuesto por la herramienta. Aprobación visual, revisión científica independiente y despliegue pendientes.

## Renovación de cinco portadas activas — 2 de diciembre de 2026

Las cinco ilustraciones se generaron desde texto con `OpenAI imagegen (Codex built-in image_gen.imagegen)`, sin imágenes de referencia. Cada original PNG conservado en `docs/image-rights/originals/` coincide byte a byte con el activo de `src/assets/images/` (1672 × 941 px). Los recibos contienen el prompt exacto, los hashes, el activo anterior, las candidatas y su selección, y los límites científicos. El modelo concreto no está expuesto por la herramienta.

### Capacocha y harmina

Escena editorial inventada de ocho sobres de papel para muestras; cada uno contiene una fibra oscura y solo uno incluye además una pequeña pieza curva de tono ocre. No representa momias, restos humanos, artefactos, lugares ni muestras reales. El texto alternativo aclara que no son muestras arqueológicas. Activo `src/assets/images/2026-12-02-inca-hair-nail-samples-concept.png`, SHA-256 `a4ecfca62338a1032d4b27a2804ba8a688496878c94121d120cce595c646f71d`. [Recibo y prompt íntegro](./image-rights/2026-12-02-inca-hair-nail-samples-concept.json).

### Implante experimental de glucosa

Esquema conceptual de un corte de piel junto a una cápsula porosa con gotas de color. No es un plano del dispositivo, un implante humano, un resultado clínico ni evidencia de eficacia en personas. Activo `src/assets/images/2026-12-02-diabetes-glucose-implant-concept.png`, SHA-256 `4db6a75562c5040d3abf169983ca794a5bbcc0d0144f85c82bf995ad15dd3b63`. [Recibo y prompt íntegro](./image-rights/2026-12-02-diabetes-glucose-implant-concept.json).

### Diversidad de insectos de Madagascar

Grabado de historia natural con un escarabajo protagonista y una avispa parasitoide secundaria de formas genéricas, entre hojas y hojarasca. No identifica especies ni representa ejemplares, lugares o resultados del muestreo; el trabajo citado es un preprint. Activo `src/assets/images/2026-12-02-madagascar-insect-diversity-print.png`, SHA-256 `a48e7af0a8c66c1eae645b1595d1cc465186fc59422bcaa29b8ca78563350af9`. [Recibo y prompt íntegro](./image-rights/2026-12-02-madagascar-insect-diversity-print.json).

### Microglía, AhR y amiloide

Grabado conceptual de una célula ramificada junto a una placa irregular, con puntos y un trayecto discontinuo que se detiene antes de alcanzarla. No es micrografía, mapa anatómico, mecanismo medido ni causalidad probada; el artículo describe investigación principalmente en ratones y un preprint. Activo `src/assets/images/2026-12-02-microglial-ahr-amyloid-concept-print.png`, SHA-256 `bc6fad38cd2f7eec0ae1501ff5968480dcb3977b924147ba22808a08625fb70a`. [Recibo y prompt íntegro](./image-rights/2026-12-02-microglial-ahr-amyloid-concept-print.json).

### Trayectorias de resistencia a la malaria

Diagrama editorial conceptual en el que tres trazos de igual peso parten de un motivo celular y divergen hacia formas genéricas. Los trazos no son un recuento de linajes, micrografía, aislados, mutaciones, proporciones ni filogenia observada; el artículo resume inferencias genómicas de un preprint. Activo `src/assets/images/2026-12-02-malaria-multiple-trajectories-concept-print.png`, SHA-256 `fb049fad109fc7690c6d8a9b73c719ae3a636f25745e9e85d57c50c4f9b30845`. [Recibo y prompt íntegro](./image-rights/2026-12-02-malaria-multiple-trajectories-concept-print.json).

En todos los casos la referencia anterior se conserva en el repositorio y deja de ser la imagen activa de su artículo; que no hubiera una coincidencia exacta de recibo no demuestra infracción. Los recibos mantienen `visual_owner_approval: pending` e `independent_scientific_review: not_performed`. Al generarse estaban sin desplegar; después, PR #457 integró las cinco portadas y su despliegue público fue verificado el 3 de diciembre de 2026. Las páginas y las imágenes principales respondieron HTTP 200; las URL y los resultados por portada constan en los recibos.

## Auditoría visual de otras 17 portadas activas — 2 de diciembre de 2026

Comparación de las 67 portadas activas de la colección: las 17 filas siguientes corresponden a renovaciones adicionales a las cinco registradas arriba. Las otras 45 portadas se conservaron porque la inspección de contacto no mostró una mejora clara que justificara sustituirlas. Cada recibo conserva el prompt exacto, el PNG original, el activo previo y su hash; no se usaron imágenes de referencia. El modelo concreto no está expuesto por la herramienta.

| Artículo                                                                                            | PNG activo                                                                 | SHA-256                                                            | Recibo                                                                                     |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| AdS/CFT: qué propone la holografía y qué sigue abierto                                              | `src/assets/images/2026-12-02-ads-cft-boundary-paper-sculpture.png`        | `89c824c5b627d7b43e9cb6c65ab69b8503d9c2d3ca26623a5070ffaa7f537446` | [prompt y límites](./image-rights/2026-12-02-ads-cft-boundary-paper-sculpture.json)        |
| Microesferas de alginato protegen células productoras de insulina durante el cultivo en biorreactor | `src/assets/images/2026-12-02-alginate-islet-microbead-cutaway-print.png`  | `c86f1084a649ec3f45b8f7ad423281bd284dbf481709b674fd78726b24093c4b` | [prompt y límites](./image-rights/2026-12-02-alginate-islet-microbead-cutaway-print.json)  |
| Un modelo propone cómo podría formarse una nube de 1.600 km en Marte                                | `src/assets/images/2026-12-02-arsia-mons-cloud-hypothesis-print.png`       | `8bd7cbc23113ee44c62b1130e03569837f979c659b106d7f9b029bb86c635e54` | [prompt y límites](./image-rights/2026-12-02-arsia-mons-cloud-hypothesis-print.json)       |
| Un estudio atribuye el 38 % de los casos estimados de cáncer de 2022 a riesgos modificables         | `src/assets/images/2026-12-02-cancer-risk-exposure-study-print.png`        | `deb7c6a60aadc8a9e23f9c05156c55605db9abed3c7a8521b9e45c8d88bc75c4` | [prompt y límites](./image-rights/2026-12-02-cancer-risk-exposure-study-print.json)        |
| El calor agudo alteró la coordinación ciliar de un coral en laboratorio                             | `src/assets/images/2026-12-02-coral-cilia-heat-coordination-print.png`     | `320d3b6da3218033f4418c9916c2f2c39381be76cefafcf48c914feeda418b2f` | [prompt y límites](./image-rights/2026-12-02-coral-cilia-heat-coordination-print.json)     |
| Cómo compartían cepas bacterianas los bebés de tres guarderías                                      | `src/assets/images/2026-12-02-daycare-microbiome-sharing-print.png`        | `b35238fcb5a5948004ebe91d260ac407dbd8461e3c2e7b23dc705a520ac764be` | [prompt y límites](./image-rights/2026-12-02-daycare-microbiome-sharing-print.json)        |
| Electridos: electrones en cavidades y una hipótesis sobre el núcleo terrestre                       | `src/assets/images/2026-12-02-electride-crystal-cavities-print.png`        | `c8cc743ed3f4c288dec84c8ae5a47178bf7c77148f3cc5ae1fd17294bbbb637b` | [prompt y límites](./image-rights/2026-12-02-electride-crystal-cavities-print.json)        |
| Google analiza instrucciones dirigidas a asistentes de IA en páginas web                            | `src/assets/images/2026-12-02-indirect-prompt-injection-cutaway-print.png` | `88f48025175535a8a987f29c94ae1be0bb7d998b07599cc2e8a7d5af55cfa417` | [prompt y límites](./image-rights/2026-12-02-indirect-prompt-injection-cutaway-print.json) |
| Cómo el parásito de la malaria entra en los glóbulos rojos                                          | `src/assets/images/2026-12-02-malaria-red-cell-portal-print.png`           | `48124a739a82873665547ea324d0c59a133d38f5da6272f1a6abf0aa53d41050` | [prompt y límites](./image-rights/2026-12-02-malaria-red-cell-portal-print.json)           |
| Muse Glimmer: IA de 30 B que cabe en una sola GPU                                                   | `src/assets/images/2026-12-02-muse-glimmer-single-gpu-print.png`           | `934518578e2d9833820525bbf4a1da3b15c960a27c4996567d4cdc9f6a27fc0d` | [prompt y límites](./image-rights/2026-12-02-muse-glimmer-single-gpu-print.json)           |
| De Moltbot a OpenClaw: qué permisos necesita un asistente de IA                                     | `src/assets/images/2026-12-02-openclaw-scoped-permissions-print.png`       | `d78f2ebeb5e34977213bf2316fe03b85591e2632e7f0d0081d24a5e6f3c96c4d` | [prompt y límites](./image-rights/2026-12-02-openclaw-scoped-permissions-print.json)       |
| Cómo la proteína de un alga permitió encender neuronas con luz, la base de un Nobel                 | `src/assets/images/2026-12-02-optogenetics-light-neuron-print.png`         | `2a8addf0244c90f81aa4effe06a8279ff4bc3b51a95768b4b0d8aae15494efa6` | [prompt y límites](./image-rights/2026-12-02-optogenetics-light-neuron-print.json)         |
| Piezo1 y la respuesta ósea al movimiento: qué mostró un estudio preclínico                          | `src/assets/images/2026-12-02-piezo1-bone-mechanosensor-print.png`         | `ddb70924f4da00a3d913ff26362447a15e342085e2f2faf8a311d0e12dae0e6d` | [prompt y límites](./image-rights/2026-12-02-piezo1-bone-mechanosensor-print.json)         |
| Project Silica: qué respalda la estimación de 10.000 años de datos en vidrio                        | `src/assets/images/2026-12-02-project-silica-glass-data-print.png`         | `fb8ff58f21b6041c5a296b4bdbaf547cf87a9a8332195225ebfdc5c66cf7332b` | [prompt y límites](./image-rights/2026-12-02-project-silica-glass-data-print.json)         |
| Interferencia cuántica en nanopartículas de miles de átomos de sodio                                | `src/assets/images/2026-12-02-quantum-interferometry-print.png`            | `5431632b3e6605d0536739741ce4b6e6ee655de3dc20cee10e662a1f8e5d9235` | [prompt y límites](./image-rights/2026-12-02-quantum-interferometry-print.json)            |
| Tres simulaciones sobre geoingeniería solar no alcanzaron un acuerdo                                | `src/assets/images/2026-12-02-solar-geoengineering-no-consensus-paper.png` | `be6e10da00a458b325c020ff4f6a22e883f3a2333e9e6818409e8a43c9190b89` | [prompt y límites](./image-rights/2026-12-02-solar-geoengineering-no-consensus-paper.json) |
| Qué es el vibe coding y qué aporta Claude Code                                                      | `src/assets/images/2026-12-02-vibe-coding-prototype-print.png`             | `7f7e817c27e6dc2249a2705836718eedadbe5fe454c7f87b7bde7189ef17ec84` | [prompt y límites](./image-rights/2026-12-02-vibe-coding-prototype-print.json)             |

Dos salidas de generación llegaron con una dimensión de 1671 × 941 o 1672 × 940 px; para el PNG activo se añadió un píxel copiando el borde, sin escalar el contenido. El original y el PNG final, sus dimensiones y hashes quedan diferenciados en los recibos. Ninguna coincidencia de hash implica licencia, exactitud científica o aprobación. La revisión de las composiciones a tamaño de página, la aprobación visual y el despliegue se documentan por separado.

PR #457 fusionó las 17 renovaciones adicionales en `main` como `d49df17`. El despliegue de Pages pasó en [workflow #671](https://github.com/cortega26/noticiencias/actions/runs/47013555063); el smoke de producción pasó y las 17 páginas y sus imágenes principales respondieron HTTP 200, con el texto alternativo presente. Cada recibo registra la página, la imagen y el resultado. La inspección visual a 375 × 812 y 1280 × 900 corresponde a capturas de la compilación local; no se hicieron capturas visuales desde Producción. La aprobación visual del titular sigue pendiente y no se hizo revisión científica independiente.

## Renovación de portadas científicas: lote autónomo — 3 de diciembre de 2026

La auditoría cubrió las 67 entradas activas con imagen. De ellas, 22 ya se habían renovado en PR #457 y tres portadas v2 se habían revisado en PR #456; este lote aceptó 32 reemplazos nuevos. Una propuesta de Rubin se descartó porque el punto de luz no se distinguía en miniatura. Diez entradas conservan su portada actual: ocho porque no apareció una mejora clara, Rubin por el rechazo de su propuesta y Bienvenidos por ser el logotipo institucional. Resultado acumulado: 57 portadas renovadas y 10 conservadas de 67.

Todas las propuestas aceptadas se generaron desde texto, sin imágenes de referencia, con la herramienta integrada `image_gen` de Codex; se compararon dos o tres candidatas por artículo. El modelo concreto no se expone en la respuesta de la herramienta. Cada recibo registra el prompt exacto, la comparación, el PNG original y sus hashes, el activo sustituido y el límite científico/editorial. Las referencias anteriores permanecen en el historial Git. Los recibos no demuestran exclusividad, exactitud científica ni aprobación visual del titular.

| Artículo                                                                                               | Portada activa                                                       | SHA-256                                                            | Recibo                                                                                    |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Cómo modelos de OpenAI comprometieron Hugging Face durante pruebas de seguridad                        | `src/assets/images/2026-12-02-ai-evaluation-boundary.png`            | `e1855491f7df66bd9c2a7fa737182249ec1db1de4074e3fef9854759e745cd91` | [prompt y límites](./docs/image-rights/2026-12-02-ai-evaluation-boundary.json)            |
| Una estrella de Andrómeda se apagó; su posible colapso sigue en debate                                 | `src/assets/images/2026-12-02-andromeda-fading-star-debate.png`      | `e76dfc40cf58be790125f24cb10dbfffbd43603d99f687781214798ca06c6f23` | [prompt y límites](./docs/image-rights/2026-12-02-andromeda-fading-star-debate.json)      |
| Artemis II: qué hizo la primera misión tripulada a la Luna desde 1972                                  | `src/assets/images/2026-12-02-artemis-ii-lunar-flyby.png`            | `9231248c35ff77f5e454a110e69a62c02c554285ff99b1cb39f5a8da21506135` | [prompt y límites](./docs/image-rights/2026-12-02-artemis-ii-lunar-flyby.json)            |
| Comunicación láser: más datos y video para las misiones lunares tripuladas                             | `src/assets/images/2026-12-02-artemis-ii-optical-link.png`           | `c9e5be91fff2344686cb7f5056000ea120ebd0a180ab73156648dc6e4ae03515` | [prompt y límites](./docs/image-rights/2026-12-02-artemis-ii-optical-link.json)           |
| Estudio: la automatización explica 52 % del aumento de desigualdad entre grupos en EE. UU. (1980–2016) | `src/assets/images/2026-12-02-automation-task-distribution.png`      | `9b03d0d506c939bd815f36d88080193232b5790f27bc0162a85b84f1c7a8ad53` | [prompt y límites](./docs/image-rights/2026-12-02-automation-task-distribution.json)      |
| Una señal de radio localizada en Beta Pictoris b apunta a una posible aurora                           | `src/assets/images/2026-12-02-beta-pictoris-possible-aurora.png`     | `0adc25857cff0a442d939a9b1cd83642e0d1cec70709379a48e0284ad3539515` | [prompt y límites](./docs/image-rights/2026-12-02-beta-pictoris-possible-aurora.json)     |
| Arpones de hueso en Brasil apuntan a la caza de ballenas hace casi 5.000 años                          | `src/assets/images/2026-12-02-brazil-whale-bone-inference.png`       | `7681e7dcf7159d05dc2980ae74ba8cc7ffbab80d95549a1fe21ae63ed5df4667` | [prompt y límites](./docs/image-rights/2026-12-02-brazil-whale-bone-inference.json)       |
| Una recreación de filamentos de carbono plantea una pregunta sobre el grafeno y Edison                 | `src/assets/images/2026-12-02-carbon-filament-graphene-question.png` | `2936ea873e091469888111924abcc347fd001f92dadc4f949bf497c9dd5d8fd5` | [prompt y límites](./docs/image-rights/2026-12-02-carbon-filament-graphene-question.json) |
| El ADN antiguo de guepardos revela dos linajes históricos en Arabia                                    | `src/assets/images/2026-12-02-cheetah-two-lineages.png`              | `bc3115754eca95a0a83c8fb3b6adb1fcbe980690184992629fc4d4de1ea5c926` | [prompt y límites](./docs/image-rights/2026-12-02-cheetah-two-lineages.json)              |
| Nuevos experimentos desafían la afirmación sobre la detección de materia oscura                        | `src/assets/images/2026-12-02-dark-matter-detector-comparison.png`   | `53ea50e93b95b55180ccc820b4614a11fc39779dcd9482bde132bec9aa2fe3b0` | [prompt y límites](./docs/image-rights/2026-12-02-dark-matter-detector-comparison.json)   |
| El universo podría ser menos «grumoso» de lo que predice el modelo estándar                            | `src/assets/images/2026-12-02-des-less-lumpy-comparison.png`         | `96807332057993065b7327febf24a4098a63f18c16fc002385d16c25ffb01107` | [prompt y límites](./docs/image-rights/2026-12-02-des-less-lumpy-comparison.json)         |
| 669 millones de objetos en el cielo: ¿cuáles sirven para medir la energía oscura?                      | `src/assets/images/2026-12-02-des-survey-catalog-sample.png`         | `32d7931a0eaa6170178dc131d40456d1359744ad82c80ba2aeeaed2f662d1fdb` | [prompt y límites](./docs/image-rights/2026-12-02-des-survey-catalog-sample.json)         |
| Un rojo no es igual para todos: qué propone Apple para calibrar el color                               | `src/assets/images/2026-12-02-display-color-matching.png`            | `fbd15e27c5807c730aae82d142bf7ef2460e478d87d2d879f32e658c127dee63` | [prompt y límites](./docs/image-rights/2026-12-02-display-color-matching.json)            |
| El eclipse de 2027 durará más de seis minutos… si estás en el lugar justo                              | `src/assets/images/2026-12-02-eclipse-totality-track-diagram.png`    | `d5f92c920b4209953b48544bf487397dca8a5cbfe0ea6737d682bbd244c30586` | [prompt y límites](./docs/image-rights/2026-12-02-eclipse-totality-track-diagram.json)    |
| Elias 2-24 b, un planeta joven detectado dentro de un disco de gas y polvo                             | `src/assets/images/2026-12-02-elias-planet-candidate-point.png`      | `86d828af9fccf77908569b4f6cc5ef4195ebb9f76f243e447761eb79a457507b` | [prompt y límites](./docs/image-rights/2026-12-02-elias-planet-candidate-point.json)      |
| Salud y esports: qué pueden decir las encuestas y qué no                                               | `src/assets/images/2026-12-02-esports-survey-method.png`             | `95280ad6411838ca1dae2fa93832a43889f96707b27b41bb9e492bef1b510420` | [prompt y límites](./docs/image-rights/2026-12-02-esports-survey-method.json)             |
| Un asteroide de 700 metros rota cada 1,88 minutos, más rápido de lo esperado                           | `src/assets/images/2026-12-02-fast-asteroid-rotation.png`            | `11eaadec0f28cbeec83906e1693cf786d3f8b4528168f11aa9a872ea204a225e` | [prompt y límites](./docs/image-rights/2026-12-02-fast-asteroid-rotation.json)            |
| Los corales de Galápagos registran cambios en la variabilidad de El Niño                               | `src/assets/images/2026-12-02-galapagos-coral-growth-bands.png`      | `55bcb020bba0816fc002e494152af4f1f9a70c231d71438e79126fd0c13e4800` | [prompt y límites](./docs/image-rights/2026-12-02-galapagos-coral-growth-bands.json)      |
| La IA de Google que aprende a leer los sensores de glucosa: qué logra y qué no                         | `src/assets/images/2026-12-02-glucose-signal-patterns.png`           | `90d6b7ee8bc2ed173edcdf72a9db80db257662fa886ffff07af432cde640c08c` | [prompt y límites](./docs/image-rights/2026-12-02-glucose-signal-patterns.json)           |
| Dirigibles y drones estratosféricos buscan llevar internet a zonas remotas                             | `src/assets/images/2026-12-02-high-altitude-platform.png`            | `d13e6a4f4b48a32a6a14b138bfe104fdbceeaa9103188216d349c6197ae0b461` | [prompt y límites](./docs/image-rights/2026-12-02-high-altitude-platform.json)            |
| ¿Qué efectos tiene un rayo sin rasguños visibles?                                                      | `src/assets/images/2026-12-02-lightning-hidden-effects.png`          | `8a320adf08d6b481e6aac2cefcf5d7ddb886f107b3d09c969d81faa66f2d6933` | [prompt y límites](./docs/image-rights/2026-12-02-lightning-hidden-effects.json)          |
| Un censo oceánico informa 1.121 especies marinas desconocidas en un año                                | `src/assets/images/2026-12-02-marine-glass-sponge-worm.png`          | `92838aa5dc64658637a239298f23a78bda4ebc315b257d2bdf11a45c060b8bcd` | [prompt y límites](./docs/image-rights/2026-12-02-marine-glass-sponge-worm.json)          |
| Sarampión: por qué las brechas de vacunación favorecen nuevos brotes                                   | `src/assets/images/2026-12-02-measles-coverage-gap.png`              | `9b57bf50d9773a0427d51932fc36a53e9a48397e520060ae5dfb693477947a66` | [prompt y límites](./docs/image-rights/2026-12-02-measles-coverage-gap.json)              |
| Del MicroMasters del MIT a una maestría: el recorrido de Kevin Power                                   | `src/assets/images/2026-12-02-micromasters-course-path.png`          | `af629dbe33f1a651392365868186865734d1b2e0b8287fcefffbf0015dd191b0` | [prompt y límites](./docs/image-rights/2026-12-02-micromasters-course-path.json)          |
| El plomo ayuda a leer una réplica de papiro carbonizado sin abrirla                                    | `src/assets/images/2026-12-02-papyrus-lead-ink-test.png`             | `f951c1332fa516bcf4edc5d478f1c9dff20b21191eda88afe9146a41a6b217dc` | [prompt y límites](./docs/image-rights/2026-12-02-papyrus-lead-ink-test.json)             |
| Elias y los faros: por qué cuatro modelos de IA repiten historias parecidas                            | `src/assets/images/2026-12-02-recurring-lighthouse-stories.png`      | `46594172921c8f350d9cdc8a924d721461b5d07f3d392529d4047d5dfd5165e1` | [prompt y límites](./docs/image-rights/2026-12-02-recurring-lighthouse-stories.json)      |
| ¿Un robot humanoide corrió más rápido que Usain Bolt?                                                  | `src/assets/images/2026-12-02-robot-and-athlete-separate-tracks.png` | `76233f31a4361169f667ee781ad480743245b741c015195f02ba65c4ed7104fa` | [prompt y límites](./docs/image-rights/2026-12-02-robot-and-athlete-separate-tracks.json) |
| Una capa del océano austral se vuelve más salada tras la pérdida de hielo antártico                    | `src/assets/images/2026-12-02-southern-ocean-salinity-layers.png`    | `4ce1db7e316c95f2324961446f2224fd8c83e128d369682dff3fa822041266a7` | [prompt y límites](./docs/image-rights/2026-12-02-southern-ocean-salinity-layers.json)    |
| Starship amerizó tras su vuelo de prueba, pero el propulsor no completó el regreso                     | `src/assets/images/2026-12-02-starship-two-stage-outcome.png`        | `0a941ae24883e3a9fa5db6b77906d5eba659adf0b525d893c836b5fe38746593` | [prompt y límites](./docs/image-rights/2026-12-02-starship-two-stage-outcome.json)        |
| Harina de semilla de girasol: qué mostró un estudio sobre el pan                                       | `src/assets/images/2026-12-02-sunflower-bread-study.png`             | `cf650ceb23eac9b849ababc0e97cc423d5c6d6402c8aef13507ea459e1e9d544` | [prompt y límites](./docs/image-rights/2026-12-02-sunflower-bread-study.json)             |
| Meta y YouTube ante dos veredictos: qué resolvieron los tribunales                                     | `src/assets/images/2026-12-02-two-platform-court-cases.png`          | `cf8b405e1b03046924c8ab11bf3c07834d240a5019acde3f26ac95b3ad3642e5` | [prompt y límites](./docs/image-rights/2026-12-02-two-platform-court-cases.json)          |
| Xigou: indicios de herramientas de piedra con mango en la China prehistórica                           | `src/assets/images/2026-12-02-xigou-possible-hafting.png`            | `6751c2284066ab1a1952a07c0d39b3781900d6fe009bd1e12f403a074c880980` | [prompt y límites](./docs/image-rights/2026-12-02-xigou-possible-hafting.json)            |

La candidata descartada de Rubin se conserva solo en su recibo y archivo original; no se referencia desde el artículo ni se incluye como activo del sitio. La revisión visual del titular y la revisión científica independiente siguen pendientes. El [registro visual](VISUAL_QUALITY_LOG.md) documenta el despliegue de PR #459 y HTTP 200 para las 32 páginas y sus imágenes principales. El canonical, el texto alternativo y la ruta de imagen coincidieron con el build fusionado.
