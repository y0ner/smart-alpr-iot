# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-15

### Added

- Streamlit console (`src/app.py`) with live monitoring (image, video, and camera), SQLite access log, and interactive A/B lab.
- OpenCV preprocessor (`src/preprocessor.py`) with crop margin, normalized height, grayscale output, bilateral filtering, Otsu and proportional adaptive thresholding, morphology, and deskewing.
- Colombian plate validator (`src/validator.py`) for `AAA000` (cars) and `AAA00A` (motorcycles) with positional OCR confusion correction.
- Sliding-window temporal voting buffer (`PlateVoterBuffer`: 4 matching readings out of 7 frames, 15 s cooldown).
- Local SQLite persistence layer (`db/schema.sql`, `src/db.py`) with entry/exit alternation and dwell-time calculation.
- Static bilingual ES/EN website (`website/`) with an interactive browser-side OpenCV.js lab, theme switcher, validator/voter demos, and 10 Node tests (#8).
- Google Colab notebook (`notebooks/entrenamiento_y_metricas.ipynb`) for real Ultralytics YOLO training and evaluation (#4).
- Measured A/B benchmark (`src/benchmark_ab.py`) against the labeled sample set (#2).
- Academic technical report in DOCX and PDF using the university template (#10) and MIT license (`LICENSE`, #12).
- Python test suite (92 pytest tests) and GitHub Actions CI workflow (`.github/workflows/ci.yml`) running Ruff and pytest.

### Changed

- Normalized plate crops to 140 px height and switched EasyOCR input from the previous binary mask to grayscale, improving exact matches on the 11 sample photos from `0/11` (2.5–15.9 s) to `6/11` (0.4–2.2 s, mean 1.2 s on CPU) (#5).
- Updated the Sobel fallback detector with heuristic scoring, non-maximum suppression (NMS), and early stopping (#3).
- Redesigned the static website to the "lab notebook" (`cuaderno de laboratorio`) layout.

### Fixed

- `#5`: Fixed crop scaling, OCR input format, and deskewing in `src/preprocessor.py`.
- `#6`: Scoped the voting buffer per session in `src/app.py` to prevent accidental cross-session access logs, switched metric cards to real state values, and ensured SQLite schema initialization even on an empty database file.
- `#7`: Pinned `pyarrow>=17.0,<22` in `requirements.txt` for compatibility with NumPy 1.x (resolving `st.dataframe` failure caused by pyarrow 26).
- `#9`: Added `website/.vercelignore` to exclude `.env*`, `.vercel`, and `tests`, and changed `og:image` in `website/index.html` to an absolute URL.
- `#12`: Replaced broken `file:///` links and unmeasured claims in `README.md` and `docs/analisis_tecnico_A_E.md` with relative links and measured results, and removed console claims not fulfilled by the code.

[1.0.0]: https://github.com/y0ner/smart-alpr-iot/releases/tag/v1.0.0
