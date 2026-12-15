# Brief D2 · README EN/ES, CHANGELOG y CONTRIBUTING para el lanzamiento v1.0.0

- **Rama:** `docs/readme-lanzamiento` · **Worktree:** `~/Desktop/Projects/worktrees/smart-alpr-docs-readme-lanzamiento`
- **Lee primero:** `AGENTS.md` (reglas obligatorias) y este brief completo.
- **Objetivo:** dejar la documentación pública al nivel de los demás proyectos de Yoner: `README.md` en inglés, `README.es.md` en español (mismo contenido), `CHANGELOG.md` y `CONTRIBUTING.md`, con datos verificados y **Yoner como único autor**.

## Contexto (por qué)

- **Referencia de estilo** (estilo NewPipe, sobrio): el README de `gestor-judicial` de Yoner. Su forma: bloque centrado con ícono (aquí `website/favicon.svg`, ancho 96), nombre en `<h2>`, frase en `<h4>`, tres insignias reales de shields.io (release, licencia, Python 3.12), selector `English · Español`, índice con enlaces a las secciones, enlaces Website · Changelog · Contact, línea "Current version: **1.0.0**". Luego secciones con títulos simples, sin emojis en los títulos.
- **El README actual exagera** y hay que corregirlo: quita "grado industrial", "SCADA", "Mantenimiento: Continuo", "Estado: Activo", el banner de capsule-render y cualquier insignia que no consulte un dato real. Nada de "en producción" ni "probado en campo" (AGENTS.md, alcance prohibido).
- **Autor único:** Yoner De Jesus Isaza Vides (Yoner Isaza). El compañero que figuraba como coautor se retiró del proyecto: **no lo nombres en ningún archivo**. Créditos académicos: Universidad de La Guajira, Ingeniería de Sistemas, asignatura Internet de las Cosas (Grupo A3), docente Eduardo Luis Sierra Fragozo, Riohacha, noviembre de 2026.
- **Datos verificados (úsalos tal cual, no inventes otros):**
  - Medición en 11 fotos reales (`website/js/datos.js`, `medicion`): pipeline anterior 0/11 (2,5–15,9 s por foto); pipeline actual **6/11**, 0,4–2,2 s por foto (media 1,2 s), en CPU.
  - Experimento de la altura del recorte (`docs/analisis_tecnico_A_E.md`, D.3): binaria anterior 0/11 · color ×3 4/11 · grises 120 px 3/11 · **grises 140 px 6/11 (elegida)** · grises 180 px 5/11 · 140 px + Otsu 4/11 · 140 px + adaptativo 3/11.
  - Fallan sobre todo: placas blancas de servicio público (WGL451, SJS444, WHK086 leída como RHK086), placa con un cable encima (AHB965) y escena sin lectura (EMY923).
  - Pruebas: 92 de Python (`pytest`) y 10 de la web (`node --test`). Linter: Ruff.
  - Stack (de `requirements.txt`): Python 3.12, OpenCV ≥ 4.10, EasyOCR ≥ 1.7.2, Ultralytics ≥ 8.3, NumPy 1.x, Streamlit ≥ 1.39, SQLite, Docker.
  - YOLO **no está entrenado todavía**: sin `models/best.pt` el detector usa el respaldo por bordes Sobel. El cuaderno de Colab (`notebooks/entrenamiento_y_metricas.ipynb`) sirve para entrenarlo. Dilo así.
  - Fotos de muestra: descargadas de internet, **fuente pendiente de citar**.
  - Licencia: MIT (`LICENSE`).
  - Web: https://smart-alpr-iot.vercel.app (se rediseña en paralelo; enlázala igual).
  - Cómo correrlo: `git clone https://github.com/y0ner/smart-alpr-iot`, `cd smart-alpr-iot && ./run.sh` (crea `.venv`, instala dependencias y abre Streamlit en `http://localhost:8501`), o `docker compose up -d`. Lee `run.sh`, `Dockerfile` y `docker-compose.yml` para no inventar pasos.
- **No hay binario descargable:** la release v1.0.0 lleva el código fuente. Explícalo en una nota (`> [!NOTE]`) como en gestor-judicial.

## Archivos permitidos

- `README.md` (reescribir, **en inglés**)
- `README.es.md` (**nuevo**, en español)
- `CHANGELOG.md` (**nuevo**, formato Keep a Changelog, en inglés)
- `CONTRIBUTING.md` (**nuevo**, en inglés)
- `docs/analisis_tecnico_A_E.md`: **solo** la línea de autores (línea 5): deja "Autor: Yoner De Jesus Isaza Vides — Riohacha, noviembre de 2026". Nada más en ese archivo.

## Qué hacer

1. **README.md (EN) y README.es.md (ES)** con estas secciones, en este orden:
   1. Cabecera centrada (ver Contexto) y la nota de "sin binario".
   2. **Screenshots / Capturas:** primero `docs/screenshots/feature-graphic.png` (ancho 820) y después, en parejas de 410 px: `docs/screenshots/web/1.png` (portada del sitio), `web/2.png` (Figura 1: altura del recorte), `web/3.png` (tabla de las 11 fotos), `web/4.png` (laboratorio OpenCV.js), `docs/screenshots/consola/1.png` (consola: monitoreo en tiempo real), `consola/2.png` (consola: registro de entradas y salidas), `consola/3.png` (consola: laboratorio A/B). Las imágenes las pone el jefe después; usa exactamente esas rutas y `alt` descriptivos.
   3. **What it does / Qué hace:** 4–6 viñetas cortas en lenguaje claro (detecta, limpia, lee, corrige el formato colombiano AAA000 / AAA00A, vota 4 de 7 cuadros con 15 s de espera, guarda entrada/salida y permanencia en SQLite).
   4. **How it works / Cómo funciona:** el diagrama `mermaid` del README actual, simplificado (sin palabras infladas).
   5. **Results / Resultados:** tabla del experimento de altura y tabla resumida de las 11 fotos (placa real, lectura, bien/mal), con la frase de qué falla y por qué. Enlaza `docs/analisis_tecnico_A_E.md`.
   6. **Run it / Cómo correrlo:** `./run.sh`, Docker, pruebas (`.venv/bin/python -m pytest -q tests`, `node --test website/tests/*.test.mjs`) y el sitio local (`cd website && python3 -m http.server 8000`).
   7. **Train YOLO / Entrenar YOLO:** botón de Colab (el actual) y qué produce (`models/best.pt`).
   8. **Project structure / Estructura:** árbol corto y real (`git ls-files` para comprobarlo); no muestres `.agents/`.
   9. **Privacy / Privacidad:** todo corre en local; ninguna imagen ni placa sale del equipo; el sitio procesa las fotos en el navegador.
   10. **Roadmap / Pendientes:** entrenar YOLO, mejorar placas blancas, citar la fuente de las fotos.
   11. **Contributing**, **Credits / Créditos** (académicos, de arriba) y **License** (MIT, Copyright (c) 2026 Yoner De Jesus Isaza Vides).
2. **CHANGELOG.md:** `## [1.0.0] - 2026-12-15` con Added (consola Streamlit, preprocesador, validador, votación, SQLite, sitio ES/EN con laboratorio OpenCV.js, cuaderno de Colab, benchmark), Changed (recorte a 140 px y OCR sobre grises: 0/11 → 6/11; rediseño del sitio "cuaderno de laboratorio"), Fixed (lo que diga `git log --oneline` de los PR #5–#13, sin inventar). Enlace de comparación al final.
3. **CONTRIBUTING.md:** cómo preparar el entorno, ramas (`dev` de integración, `main` estable), commits `tipo(ámbito): descripción`, correr Ruff y las pruebas antes del PR, reglas de datos (no tocar `data/samples/` ni `verdad.csv`; ninguna cifra sin medición) y cómo reportar un fallo. Breve.
4. Comprueba cada enlace relativo (que el archivo exista) y cada anchor del índice.

## Criterios de aceptación

- [ ] `grep -rni "kerlon\|causado" README.md README.es.md CHANGELOG.md CONTRIBUTING.md docs/analisis_tecnico_A_E.md` no devuelve nada.
- [ ] `grep -niE "industrial|scada|grado industrial|mantenimiento continuo|capsule-render|production-ready|en producción" README.md README.es.md` no devuelve nada.
- [ ] `grep -nP "[\x{1F300}-\x{1FAFF}]" README.md README.es.md CHANGELOG.md CONTRIBUTING.md` no devuelve nada.
- [ ] Las cifras 0/11, 6/11, 0,4–2,2 s, 92 y 10 aparecen y coinciden con este brief; ninguna otra cifra de precisión.
- [ ] `git diff --stat dev` solo muestra los archivos permitidos (y en `docs/analisis_tecnico_A_E.md` una sola línea).
- [ ] Ambos README tienen las mismas secciones en el mismo orden y el selector de idioma enlaza al otro.

## Qué se probará (lo hace el jefe)

Vista del README en GitHub (claro y oscuro), enlaces y anchors, y que las capturas aparezcan cuando el jefe las suba.
