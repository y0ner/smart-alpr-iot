<div align="center">
  <img src="website/favicon.svg" width="96" alt="Smart ALPR IoT icon" />
  <h2>Smart ALPR IoT</h2>
  <h4>Local Colombian license plate reading with computer vision, OCR, and SQLite access logging</h4>
  <p>
    <a href="https://github.com/y0ner/smart-alpr-iot/releases/tag/v1.0.0"><img src="https://img.shields.io/github/v/release/y0ner/smart-alpr-iot" alt="Release" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/smart-alpr-iot" alt="License" /></a>
    <a href="https://www.python.org/downloads/release/python-3120/"><img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&amp;logoColor=white" alt="Python 3.12" /></a>
  </p>
  <p><b>English</b> · <a href="README.es.md">Español</a></p>
  <p>
    <a href="#screenshots">Screenshots</a> ·
    <a href="#what-it-does">What it does</a> ·
    <a href="#how-it-works">How it works</a> ·
    <a href="#results">Results</a> ·
    <a href="#run-it">Run it</a> ·
    <a href="#train-yolo">Train YOLO</a> ·
    <a href="#project-structure">Structure</a> ·
    <a href="#privacy">Privacy</a> ·
    <a href="#roadmap">Roadmap</a> ·
    <a href="#contributing">Contributing</a> ·
    <a href="#credits">Credits</a> ·
    <a href="#license">License</a>
  </p>
  <p>
    <a href="https://smart-alpr-iot.vercel.app">Website</a> ·
    <a href="CHANGELOG.md">Changelog</a> ·
    <a href="https://github.com/y0ner/smart-alpr-iot/issues">Contact</a>
  </p>
  <p>Current version: <b>1.0.0</b></p>
</div>

> [!NOTE]
> **No downloadable binary:** release `v1.0.0` distributes the source code only. Run it locally with `./run.sh` or Docker Compose (see [Run it](#run-it)).

## Screenshots

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Smart ALPR IoT feature graphic summarizing the pipeline and measured results" />
</p>

<p align="center">
  <img src="docs/screenshots/web/1.png" width="410" alt="Website overview page" />
  <img src="docs/screenshots/web/2.png" width="410" alt="Figure 1: crop height and format experiment chart on the website" />
</p>

<p align="center">
  <img src="docs/screenshots/web/3.png" width="410" alt="Measured results table for the 11 sample photos on the website" />
  <img src="docs/screenshots/web/4.png" width="410" alt="Interactive OpenCV.js preprocessing lab on the website" />
</p>

<p align="center">
  <img src="docs/screenshots/consola/1.png" width="410" alt="Streamlit console: live monitoring view" />
  <img src="docs/screenshots/consola/2.png" width="410" alt="Streamlit console: entry and exit access log view" />
</p>

<p align="center">
  <img src="docs/screenshots/consola/3.png" width="410" alt="Streamlit console: A/B benchmark lab view" />
</p>

## What it does

- **Detects** license plate regions using Ultralytics YOLO when `models/best.pt` is present; without those weights, it falls back to Sobel edge gradients and contour filtering.
- **Cleans** each crop by adding a margin, normalizing height to 140 px, and converting to grayscale for OCR (while also computing bilateral filtering, Otsu and proportional adaptive thresholding, morphology, and deskewing for visual inspection).
- **Reads** plate characters locally on CPU with EasyOCR.
- **Corrects** common OCR confusions to match Colombian plate formats: `AAA000` for cars and `AAA00A` for motorcycles.
- **Votes** across video frames with a sliding window (4 matching readings out of 7 frames) and a 15 s cooldown per plate to suppress transient errors and duplicate logs.
- **Logs** vehicle entries, exits, and dwell time in a local SQLite database (`db/schema.sql`), exposed through a Streamlit console with live monitoring, access log, and A/B benchmark lab views.

## How it works

```mermaid
flowchart TD
    Input["Image, video, or camera frame"] --> Detect["Plate detection (YOLO best.pt or Sobel fallback)"]
    Detect --> Crop["Crop with margin + normalize height to 140 px"]
    Crop --> Gray["Grayscale conversion (OCR input)"]
    Gray --> OCR["EasyOCR text extraction"]
    OCR --> Validate["Colombian format validator (AAA000 / AAA00A)"]
    Validate --> Vote["Temporal voting (4 of 7 frames, 15 s cooldown)"]
    Vote --> DB["Local SQLite database (vehicles + accesses)"]
    DB --> UI["Streamlit console (monitoring, access log, A/B lab)"]
```

For inspection and diagnostics, `src/preprocessor.py` also generates the intermediate bilateral filter, Otsu, proportional adaptive threshold, morphological opening/closing, and deskewed views used in the Streamlit console and the browser-based OpenCV.js lab.

## Results

All measurements below were run on CPU over the **11 real photos** in `data/samples/placas_de_prueba/` (9 distinct Colombian plates; three photos show the same vehicle). The photos were downloaded from the internet (**source pending citation**) and do not form an independent test set. Because YOLO is **not trained yet** (no `models/best.pt`), every measurement uses the Sobel edge fallback detector.

- **Previous pipeline (2026-11-27):** **0/11** exact matches, 2.5–15.9 s per photo.
- **Current pipeline (2026-11-28):** **6/11** exact matches, **0.4–2.2 s** per photo (mean **1.2 s**).

### Crop height and OCR format experiment

Same detector boxes from 2026-11-27, changing only the image passed to EasyOCR:

| Image sent to EasyOCR | Exact matches | Total OCR time |
|---|---|---|
| Previous binary output (adaptive + morphology) | 0/11 | 125 s |
| Color crop (3x upscale) | 4/11 | 137 s |
| Grayscale 120 px | 3/11 | 36 s |
| **Grayscale 140 px (chosen)** | **6/11** | **34 s** |
| Grayscale 180 px | 5/11 | 52 s |
| Grayscale 140 px + Otsu | 4/11 | 23 s |
| Grayscale 140 px + proportional adaptive | 3/11 | 23 s |

### Per-photo summary (current pipeline, 2026-11-28)

Results with the current preprocessed grayscale input (reproducible with `python -m src.benchmark_ab`):

| Photo | True plate | Reading | Result |
|---|---|---|---|
| `placa_bogota_AGH430.jpg` | `AGH430` | `AGH430` | Pass |
| `placa_bogota_AGH430_b.jpg` | `AGH430` | `AGH430` | Pass |
| `placa_bogota_AGH430_c.jpg` | `AGH430` | `AGH430` | Pass |
| `placa_bogota_AHB965.jpg` | `AHB965` | `STFC` | Fail |
| `placa_cartagena_WGL451.jpg` | `WGL451` | `LOC10A` | Fail |
| `placa_dosquebradas_SJS444.jpg` | `SJS444` | `ISU544` | Fail |
| `placa_itagui_TKI033.jpg` | `TKI033` | `TKI033` | Pass |
| `placa_medellin_WHK086.jpg` | `WHK086` | `RHK086` | Fail |
| `placa_popayan_EMY923.jpg` | `EMY923` | *(no reading)* | Fail |
| `placa_sevilla_NOJ122.jpg` | `NOJ122` | `NOJ122` | Pass |
| `placa_sonson_LFB645.jpg` | `LFB645` | `LFB645` | Pass |

Failures happen mostly on white public-service plates (`WGL451`, `SJS444`, and `WHK086` read as `RHK086`), a plate with a cable across it (`AHB965`), and a scene with no reading (`EMY923`). See the full technical breakdown in [docs/analisis_tecnico_A_E.md](docs/analisis_tecnico_A_E.md) (in Spanish).

## Run it

**Stack** (from `requirements.txt`): Python 3.12, OpenCV >= 4.10, EasyOCR >= 1.7.2, Ultralytics >= 8.3, NumPy 1.x (`>=1.26,<2.0`), Streamlit >= 1.39, SQLite, and Docker.

### Local launch

```bash
git clone https://github.com/y0ner/smart-alpr-iot
cd smart-alpr-iot && ./run.sh
```

On the first run, `run.sh` creates `.venv`, installs dependencies from `requirements.txt`, ensures the `data/raw`, `data/processed`, `data/samples`, `db`, and `models` directories exist, and starts Streamlit at `http://localhost:8501`.

### Docker Compose

```bash
docker compose up -d
```

Docker builds the image from `Dockerfile` (`python:3.12-slim`), runs container `smart_alpr_iot_console` on port `8501`, checks `/_stcore/health`, and mounts `./data`, `./db`, and `./models` so records and weights persist. Stop it with `docker compose down`.

### Tests, linter, and scripts

The repository includes **92 Python tests** (`pytest`) and **10 website tests** (`node --test`), checked with Ruff:

```bash
.venv/bin/ruff check src tests
.venv/bin/python -m pytest -q tests
node --test website/tests/*.test.mjs
```

Additional analysis scripts:

```bash
.venv/bin/python -m src.benchmark_ab
.venv/bin/python src/math_proof.py
```

### Local website

The public site is hosted at [smart-alpr-iot.vercel.app](https://smart-alpr-iot.vercel.app). To preview it locally:

```bash
cd website && python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Train YOLO

YOLO is **not trained yet**. Without `models/best.pt`, `src/detector.py` automatically falls back to Sobel edge gradients and contour filtering.

To train a detector on your own labeled dataset using a GPU in Google Colab:

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/y0ner/smart-alpr-iot/blob/main/notebooks/entrenamiento_y_metricas.ipynb)

The notebook (`notebooks/entrenamiento_y_metricas.ipynb`) trains Ultralytics YOLO, evaluates it on the validation split, and exports the weights file **`models/best.pt`**. Place `best.pt` inside the local `models/` directory so the pipeline loads YOLO instead of the Sobel fallback.

## Project structure

```text
smart-alpr-iot/
├── .github/                          # PR template and CI workflow (Ruff + pytest)
├── data/
│   ├── processed/                    # Saved captures of logged readings
│   ├── raw/                          # Input videos or images
│   └── samples/
│       └── placas_de_prueba/         # 11 sample photos and verdad.csv labels
├── db/
│   └── schema.sql                    # SQLite relational schema
├── docs/
│   ├── analisis_tecnico_A_E.md       # Technical analysis (sections A-E)
│   ├── ficha_cliente.md              # Academic problem context
│   ├── diseno/                       # Website design mockups
│   └── informe/                      # University report (DOCX and PDF)
├── models/                           # Place trained YOLO weights (best.pt) here
├── notebooks/
│   └── entrenamiento_y_metricas.ipynb
├── src/
│   ├── app.py                        # Streamlit console
│   ├── benchmark_ab.py               # Measured A/B benchmark script
│   ├── config.py                     # Centralized paths and hyperparameters
│   ├── db.py                         # SQLite access layer and dwell time
│   ├── detector.py                   # YOLO / Sobel fallback + EasyOCR pipeline
│   ├── math_proof.py                 # 3x3 Sobel convolution check vs. OpenCV
│   ├── preprocessor.py               # Normalization, grayscale, and inspection stages
│   └── validator.py                  # Colombian format validator and voting buffer
├── tests/                            # 92 pytest tests
├── website/                          # Static ES/EN site with OpenCV.js lab (10 Node tests)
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

## Privacy

- All detection, OCR, validation, and logging in the Python app run locally on your machine. No images, plates, or access records are sent to external OCR APIs, analytics, or telemetry services.
- Saved captures and the SQLite database stay inside `data/processed/` and `db/` (or the corresponding bind-mounted directories under Docker Compose).
- On the static website, `opencv-4.10.0.js` is served from the site itself and loaded only when you request it; uploaded images are processed directly in your browser without leaving your device.

## Roadmap

- Train YOLO weights (`models/best.pt`) with the Colab notebook and measure detection on labeled local data.
- Improve OCR accuracy on white public-service plates.
- Cite the original source of the 11 downloaded sample photos.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for environment setup, branch rules (`dev` for integration, `main` for stable releases), commit conventions, data rules, and required checks before opening a pull request.

## Credits

- **Author:** Yoner De Jesus Isaza Vides (Yoner Isaza)
- **Institution:** Universidad de La Guajira — Ingeniería de Sistemas
- **Course:** Internet de las Cosas (Grupo A3)
- **Instructor:** Eduardo Luis Sierra Fragozo
- **Location and date:** Riohacha, November 2026
- **Sample photos:** downloaded from the internet; source pending citation.

## License

MIT License — see [LICENSE](LICENSE).

Copyright (c) 2026 Yoner De Jesus Isaza Vides.
