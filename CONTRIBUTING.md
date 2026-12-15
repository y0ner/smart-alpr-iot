# Contributing

Thanks for contributing to **Smart ALPR IoT**. Keep changes focused, measured, and easy to review.

## Environment setup

```bash
git clone https://github.com/y0ner/smart-alpr-iot
cd smart-alpr-iot
git checkout dev
./run.sh
```

To install dependencies manually without starting Streamlit:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

Node.js is also needed to run the website tests under `website/tests/`.

## Branches and commits

- **`dev`**: integration branch. Open pull requests against `dev`.
- **`main`**: stable branch. Updated only after manual testing on `dev`.
- Use one focused branch per task (do not mix unrelated changes).
- Write commit messages in Spanish using `tipo(ámbito): descripción`, for example:
  - `fix(preprocessor): normaliza la altura del recorte`
  - `docs(readme): corrige enlaces relativos`

## Checks before opening a PR

Run these checks locally before submitting your pull request:

```bash
.venv/bin/ruff check src tests
.venv/bin/python -m pytest -q tests
node --test website/tests/*.test.mjs
```

CI (`.github/workflows/ci.yml`) runs Ruff and `pytest` on pull requests and pushes to `dev` and `main`. Do not run `ruff format` over whole files, as it creates noisy diffs.

## Data, code, and measurement rules

- Do not modify `data/samples/` or `data/samples/placas_de_prueba/verdad.csv`.
- Do not commit generated SQLite databases (`db/smart_alpr.db`), captured images, or private datasets.
- Never include accuracy, latency, CER, or confidence figures unless they come from a real measurement on labeled data. Mark anything unmeasured as unmeasured.
- Keep hyperparameters and thresholds in `src/config.py`.
- Never send images, plates, or access logs to external OCR, analytics, or telemetry services.
- Keep comments, docstrings, user-facing strings, and commit messages in Spanish to match the codebase.

## Reporting bugs

Open an issue at [github.com/y0ner/smart-alpr-iot/issues](https://github.com/y0ner/smart-alpr-iot/issues) with:

- Operating system and Python version.
- Command executed (for example `./run.sh`, `docker compose up -d`, or `python -m src.benchmark_ab`).
- Whether trained YOLO weights (`models/best.pt`) were present or the Sobel fallback ran.
- Steps to reproduce, expected behavior, and actual error output.
- No personal data or private vehicle captures attached.
