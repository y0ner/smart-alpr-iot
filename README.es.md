<div align="center">
  <img src="website/favicon.svg" width="96" alt="Ícono de Smart ALPR IoT" />
  <h2>Smart ALPR IoT</h2>
  <h4>Lectura local de placas vehiculares colombianas con visión artificial, OCR y registro en SQLite</h4>
  <p>
    <a href="https://github.com/y0ner/smart-alpr-iot/releases/tag/v1.0.0"><img src="https://img.shields.io/github/v/release/y0ner/smart-alpr-iot" alt="Versión" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/smart-alpr-iot" alt="Licencia" /></a>
    <a href="https://www.python.org/downloads/release/python-3120/"><img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&amp;logoColor=white" alt="Python 3.12" /></a>
  </p>
  <p><a href="README.md">English</a> · <b>Español</b></p>
  <p>
    <a href="#capturas">Capturas</a> ·
    <a href="#qué-hace">Qué hace</a> ·
    <a href="#cómo-funciona">Cómo funciona</a> ·
    <a href="#resultados">Resultados</a> ·
    <a href="#cómo-correrlo">Cómo correrlo</a> ·
    <a href="#entrenar-yolo">Entrenar YOLO</a> ·
    <a href="#estructura">Estructura</a> ·
    <a href="#privacidad">Privacidad</a> ·
    <a href="#pendientes">Pendientes</a> ·
    <a href="#contribuir">Contribuir</a> ·
    <a href="#créditos">Créditos</a> ·
    <a href="#licencia">Licencia</a>
  </p>
  <p>
    <a href="https://smart-alpr-iot.vercel.app">Sitio web</a> ·
    <a href="CHANGELOG.md">Changelog</a> ·
    <a href="https://github.com/y0ner/smart-alpr-iot/issues">Contacto</a>
  </p>
  <p>Versión actual: <b>1.0.0</b></p>
</div>

> [!NOTE]
> **Sin binario descargable:** la release `v1.0.0` distribuye únicamente el código fuente. Se ejecuta en local con `./run.sh` o Docker Compose (ver [Cómo correrlo](#cómo-correrlo)).

## Capturas

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Gráfico de presentación de Smart ALPR IoT con el pipeline y los resultados medidos" />
</p>

<p align="center">
  <img src="docs/screenshots/web/1.png" width="410" alt="Portada del sitio web" />
  <img src="docs/screenshots/web/2.png" width="410" alt="Figura 1: experimento de la altura del recorte en el sitio web" />
</p>

<p align="center">
  <img src="docs/screenshots/web/3.png" width="410" alt="Tabla de las 11 fotos medidas en el sitio web" />
  <img src="docs/screenshots/web/4.png" width="410" alt="Laboratorio interactivo OpenCV.js en el sitio web" />
</p>

<p align="center">
  <img src="docs/screenshots/consola/1.png" width="410" alt="Consola Streamlit: monitoreo en tiempo real" />
  <img src="docs/screenshots/consola/2.png" width="410" alt="Consola Streamlit: registro de entradas y salidas" />
</p>

<p align="center">
  <img src="docs/screenshots/consola/3.png" width="410" alt="Consola Streamlit: laboratorio A/B" />
</p>

## Qué hace

- **Detecta** regiones candidatas de placas con Ultralytics YOLO cuando existe `models/best.pt`; sin esos pesos, usa el respaldo por bordes Sobel y filtrado de contornos.
- **Limpia** cada recorte añadiendo margen, normalizando la altura a 140 px y convirtiendo a escala de grises para el OCR (además calcula filtro bilateral, Otsu, umbral adaptativo proporcional, morfología y enderezado para inspección visual).
- **Lee** los caracteres de la placa en local sobre CPU con EasyOCR.
- **Corrige** confusiones habituales del OCR para ajustarse al formato colombiano: `AAA000` para carros y `AAA00A` para motos.
- **Vota** entre cuadros de video con una ventana deslizante (4 lecturas coincidentes de 7 cuadros) y 15 s de espera por placa para evitar errores transitorios y registros duplicados.
- **Guarda** entradas, salidas y tiempo de permanencia en una base SQLite local (`db/schema.sql`), visibles desde una consola Streamlit con monitoreo, registro de accesos y laboratorio A/B.

## Cómo funciona

```mermaid
flowchart TD
    Input["Imagen, video o cuadro de cámara"] --> Detect["Detección de placa (YOLO best.pt o respaldo Sobel)"]
    Detect --> Crop["Recorte con margen + altura normalizada a 140 px"]
    Crop --> Gray["Escala de grises (entrada de EasyOCR)"]
    Gray --> OCR["Lectura de texto con EasyOCR"]
    OCR --> Validate["Validador colombiano (AAA000 / AAA00A)"]
    Validate --> Vote["Votación temporal (4 de 7 cuadros, 15 s de espera)"]
    Vote --> DB["Base SQLite local (vehículos + accesos)"]
    DB --> UI["Consola Streamlit (monitoreo, accesos, laboratorio A/B)"]
```

Para inspección y diagnóstico, `src/preprocessor.py` también genera las etapas intermedias de filtro bilateral, Otsu, umbral adaptativo proporcional, morfología de apertura/cierre y enderezado que se muestran en la consola Streamlit y en el laboratorio OpenCV.js del sitio.

## Resultados

Todas las mediciones se hicieron en CPU sobre las **11 fotos reales** de `data/samples/placas_de_prueba/` (9 placas colombianas distintas; tres fotos corresponden al mismo vehículo). Las fotos fueron descargadas de internet (**fuente pendiente de citar**) y no constituyen un conjunto de prueba independiente. Como YOLO **no está entrenado todavía** (no hay `models/best.pt`), todas las mediciones usan el detector de respaldo por bordes Sobel.

- **Pipeline anterior (2026-11-27):** **0/11** aciertos exactos, 2,5–15,9 s por foto.
- **Pipeline actual (2026-11-28):** **6/11** aciertos exactos, **0,4–2,2 s** por foto (media **1,2 s**).

### Experimento de la altura del recorte

Mismas cajas del detector del 2026-11-27, cambiando únicamente la imagen entregada a EasyOCR:

| Imagen entregada a EasyOCR | Aciertos exactos | Tiempo total OCR |
|---|---|---|
| Salida binaria anterior (adaptativo + morfología) | 0/11 | 125 s |
| Recorte ×3 en color | 4/11 | 137 s |
| Grises a 120 px | 3/11 | 36 s |
| **Grises a 140 px (elegida)** | **6/11** | **34 s** |
| Grises a 180 px | 5/11 | 52 s |
| Grises a 140 px + Otsu | 4/11 | 23 s |
| Grises a 140 px + adaptativo proporcional | 3/11 | 23 s |

### Resumen de las 11 fotos (pipeline actual, 2026-11-28)

Resultados con la entrada actual en grises preprocesada (reproducible con `python -m src.benchmark_ab`):

| Foto | Placa real | Lectura | Resultado |
|---|---|---|---|
| `placa_bogota_AGH430.jpg` | `AGH430` | `AGH430` | Bien |
| `placa_bogota_AGH430_b.jpg` | `AGH430` | `AGH430` | Bien |
| `placa_bogota_AGH430_c.jpg` | `AGH430` | `AGH430` | Bien |
| `placa_bogota_AHB965.jpg` | `AHB965` | `STFC` | Falla |
| `placa_cartagena_WGL451.jpg` | `WGL451` | `LOC10A` | Falla |
| `placa_dosquebradas_SJS444.jpg` | `SJS444` | `ISU544` | Falla |
| `placa_itagui_TKI033.jpg` | `TKI033` | `TKI033` | Bien |
| `placa_medellin_WHK086.jpg` | `WHK086` | `RHK086` | Falla |
| `placa_popayan_EMY923.jpg` | `EMY923` | *(sin lectura)* | Falla |
| `placa_sevilla_NOJ122.jpg` | `NOJ122` | `NOJ122` | Bien |
| `placa_sonson_LFB645.jpg` | `LFB645` | `LFB645` | Bien |

Fallan sobre todo las placas blancas de servicio público (`WGL451`, `SJS444`, y `WHK086` leída como `RHK086`), una placa con un cable encima (`AHB965`) y una escena sin lectura (`EMY923`). El detalle técnico completo está en [docs/analisis_tecnico_A_E.md](docs/analisis_tecnico_A_E.md).

## Cómo correrlo

**Tecnologías** (de `requirements.txt`): Python 3.12, OpenCV >= 4.10, EasyOCR >= 1.7.2, Ultralytics >= 8.3, NumPy 1.x (`>=1.26,<2.0`), Streamlit >= 1.39, SQLite y Docker.

### Ejecución local

```bash
git clone https://github.com/y0ner/smart-alpr-iot
cd smart-alpr-iot && ./run.sh
```

La primera vez, `run.sh` crea `.venv`, instala las dependencias de `requirements.txt`, asegura los directorios `data/raw`, `data/processed`, `data/samples`, `db` y `models`, y abre Streamlit en `http://localhost:8501`.

### Docker Compose

```bash
docker compose up -d
```

Docker construye la imagen a partir de `Dockerfile` (`python:3.12-slim`), inicia el contenedor `smart_alpr_iot_console` en el puerto `8501`, verifica `/_stcore/health` y monta `./data`, `./db` y `./models` para conservar registros y pesos. Para detenerlo: `docker compose down`.

### Pruebas, linter y scripts

El repositorio tiene **92 pruebas de Python** (`pytest`) y **10 pruebas de la web** (`node --test`), revisadas con Ruff:

```bash
.venv/bin/ruff check src tests
.venv/bin/python -m pytest -q tests
node --test website/tests/*.test.mjs
```

Scripts de análisis:

```bash
.venv/bin/python -m src.benchmark_ab
.venv/bin/python src/math_proof.py
```

### Sitio web local

El sitio público está en [smart-alpr-iot.vercel.app](https://smart-alpr-iot.vercel.app). Para abrirlo en local:

```bash
cd website && python3 -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Entrenar YOLO

YOLO **no está entrenado todavía**. Sin `models/best.pt`, `src/detector.py` usa automáticamente el respaldo por bordes Sobel y filtrado de contornos.

Para entrenarlo con un conjunto de datos etiquetado en una GPU de Google Colab:

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/y0ner/smart-alpr-iot/blob/main/notebooks/entrenamiento_y_metricas.ipynb)

El cuaderno (`notebooks/entrenamiento_y_metricas.ipynb`) entrena Ultralytics YOLO, evalúa el modelo sobre el conjunto de validación y genera **`models/best.pt`**. Coloca `best.pt` en la carpeta local `models/` para que el sistema use YOLO en lugar del respaldo Sobel.

## Estructura

```text
smart-alpr-iot/
├── .github/                          # Plantilla de PR y flujo de CI (Ruff + pytest)
├── data/
│   ├── processed/                    # Capturas guardadas de lecturas registradas
│   ├── raw/                          # Videos o imágenes de entrada
│   └── samples/
│       └── placas_de_prueba/         # 11 fotos de muestra y etiquetas verdad.csv
├── db/
│   └── schema.sql                    # Esquema relacional SQLite
├── docs/
│   ├── analisis_tecnico_A_E.md       # Análisis técnico (secciones A-E)
│   ├── ficha_cliente.md              # Contexto académico del problema
│   ├── diseno/                       # Maquetas aprobadas del sitio web
│   └── informe/                      # Informe académico (DOCX y PDF)
├── models/                           # Pesos YOLO entrenados (best.pt)
├── notebooks/
│   └── entrenamiento_y_metricas.ipynb
├── src/
│   ├── app.py                        # Consola Streamlit
│   ├── benchmark_ab.py               # Benchmark A/B medido
│   ├── config.py                     # Rutas e hiperparámetros centralizados
│   ├── db.py                         # Capa SQLite y cálculo de permanencia
│   ├── detector.py                   # YOLO / respaldo Sobel + EasyOCR
│   ├── math_proof.py                 # Verificación Sobel 3x3 frente a OpenCV
│   ├── preprocessor.py               # Normalización, grises y etapas de inspección
│   └── validator.py                  # Validador colombiano y búfer de votación
├── tests/                            # 92 pruebas con pytest
├── website/                          # Sitio estático ES/EN con laboratorio OpenCV.js (10 pruebas Node)
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── run.sh
├── AGENTS.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── README.es.md
```

## Privacidad

- Todo el procesamiento de la aplicación Python (detección, OCR, validación y registro) corre en local. Ninguna imagen, placa ni registro de acceso sale hacia APIs externas de OCR, analítica ni telemetría.
- Las capturas y la base SQLite permanecen en `data/processed/` y `db/` (o en los volúmenes montados al usar Docker Compose).
- En el sitio web estático, `opencv-4.10.0.js` se sirve desde el propio sitio y solo se descarga cuando el visitante lo solicita; las fotos subidas se procesan en el navegador sin enviarse a ningún servidor.

## Pendientes

- Entrenar YOLO (`models/best.pt`) con el cuaderno de Colab y medir la detección con datos locales etiquetados.
- Mejorar la lectura en placas blancas de servicio público.
- Citar la fuente original de las 11 fotos de muestra descargadas de internet.

## Contribuir

Las contribuciones son bienvenidas. Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para preparar el entorno, las reglas de ramas (`dev` de integración, `main` estable), el formato de commits, las reglas de datos y las verificaciones previas a cada PR.

## Créditos

- **Autor:** Yoner De Jesus Isaza Vides (Yoner Isaza)
- **Institución:** Universidad de La Guajira — Ingeniería de Sistemas
- **Asignatura:** Internet de las Cosas (Grupo A3)
- **Docente:** Eduardo Luis Sierra Fragozo
- **Lugar y fecha:** Riohacha, noviembre de 2026
- **Fotos de muestra:** descargadas de internet; fuente pendiente de citar.

## Licencia

Licencia MIT — ver [LICENSE](LICENSE).

Copyright (c) 2026 Yoner De Jesus Isaza Vides.
