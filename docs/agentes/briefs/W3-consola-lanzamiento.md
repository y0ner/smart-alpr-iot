# Brief W3 · Consola Streamlit lista para la v1.0.0

- **Rama:** `fix/consola-lanzamiento` · **Worktree:** `~/Desktop/Projects/worktrees/smart-alpr-fix-consola-lanzamiento`
- **Lee primero:** `AGENTS.md` (reglas obligatorias) y este brief completo.
- **Objetivo:** que la consola muestre la versión 1.0.0, use textos claros sin exagerar y que el panel de tiempos dibujado sobre la imagen no tape las fotos pequeñas. La lógica de detección, OCR, validación, votación y base de datos **no cambia**.

## Contexto (por qué)

Las capturas de la consola para el README (2026-12-15) mostraron:

1. **Versión vieja:** la cabecera dice `v0.1.0` (`src/__init__.py:6`). El lanzamiento es la `1.0.0`.
2. **Textos inflados** que AGENTS.md prohíbe ("misión crítica", "SCADA", "telemetría" donde solo hay tiempos): `src/app.py:362` "SMART ALPR IOT • CONSOLA DE TELEMETRÍA Y ACCESO VIAL", `:365` "Terminal Perimetral: …", `:482` "Visor Perimetral con Telemetría Activa", `:474-476` "+ Telemetría de Latencias", `:612` "Telemetría y Accesos Registrados por Consenso", `:707` "Visor Perimetral de Cámara Local en Vivo", `:1061` page_title "Smart ALPR IoT | Telemetría Vial", `:1081` "Panel de Control SCADA", y la línea 3 del docstring del módulo.
3. **Panel de tiempos tapa la imagen:** `src/detector.py:517-535` dibuja un rectángulo fijo de 510 px de ancho con letra 0,45. En un recorte pequeño (p. ej. `placa_bogota_AGH430.jpg`, unos 200 px de ancho) el panel cubre la placa y, al escalar la imagen en la consola, se ve enorme.
4. **Tabla de historial** (`src/app.py:955-975`): muestra la columna `ruta_captura` llena de `None` y los encabezados en minúscula técnica.

## Archivos permitidos

- `src/__init__.py`
- `src/app.py`
- `src/detector.py` (**solo** el bloque del panel de tiempos y las etiquetas de las cajas, líneas ~490-535)
- `tests/test_app.py`, `tests/test_detector.py`

## Qué hacer

1. `__version__ = "1.0.0"`.
2. **Textos** (solo los visibles y los docstrings citados; los nombres de funciones y clases CSS no cambian):
   - cabecera: "Smart ALPR IoT · Consola de acceso" y debajo "Riohacha, La Guajira · Universidad de La Guajira";
   - page_title: "Smart ALPR IoT · Consola de acceso";
   - barra lateral: "Consola de acceso" en vez de "Panel de Control SCADA";
   - "Visor Perimetral con Telemetría Activa" → "Imagen procesada"; "Visor Perimetral de Cámara Local en Vivo" → "Cámara en vivo"; "Telemetría y Accesos Registrados por Consenso" → "Lecturas y accesos registrados (4 de 7 cuadros)";
   - pie de la imagen: "Detección YOLO · tiempos por etapa" / "Detección por bordes (sin pesos YOLO) · tiempos por etapa";
   - `grep -rniE "scada|misión crítica|telemetr|perimetral" src/app.py` no debe devolver nada visible al usuario (quedan permitidos solo nombres de funciones o variables internas que ya existan; no las renombres).
3. **Panel de tiempos proporcional** (`src/detector.py`): calcula la escala de letra a partir del ancho del cuadro (`escala = min(0.45, ancho / 1200)`, mínimo 0.3), mide el texto con `cv2.getTextSize` y dibuja el rectángulo del tamaño del texto (más 6 px de margen). Si el cuadro mide menos de 360 px de ancho, **no** dibujes el panel (la consola ya muestra la latencia en texto debajo). Las etiquetas de las cajas usan la misma escala. Los números para estos límites (1200, 0.45, 0.3, 360) van como constantes en `src/config.py`… **pero `config.py` no está en tu lista:** el jefe ya decidió que vivan como constantes de módulo con nombre en mayúsculas al inicio de `src/detector.py` (excepción explícita a la regla 6 para este brief), con un comentario que diga por qué.
4. **Tabla de historial:** quita `ruta_captura`; usa `column_config` de Streamlit para encabezados "ID", "Placa", "Tipo", "Sentido", "Confianza" (formato porcentaje, p. ej. `st.column_config.NumberColumn(format="percent")` si la versión instalada lo admite; revisa `.venv/lib/python3.12/site-packages/streamlit/elements/lib/column_types.py` antes de usarlo) y "Momento".
5. **Pruebas:**
   - `tests/test_app.py`: sigue pasando (usa `__version__`); agrega una que verifique que el HTML de la cabecera no contiene "SCADA" ni "TELEMETR".
   - `tests/test_detector.py`: agrega una prueba que dibuje el panel sobre un cuadro de 200×100 (no se dibuja: el cuadro queda igual) y otro de 1280×720 (sí se dibuja: algún píxel del rectángulo cambia y el rectángulo no pasa de la mitad del ancho).

## Criterios de aceptación

- [ ] `.venv/bin/ruff check src tests` sin problemas.
- [ ] `.venv/bin/python -m pytest -q tests/test_app.py tests/test_detector.py` lo corre el **jefe** (cargan EasyOCR); tú solo Ruff.
- [ ] `grep -n '"0.1.0"' src/__init__.py` no devuelve nada.
- [ ] `grep -rniE "scada|misión crítica|telemetría vial|perimetral" src/app.py` no devuelve nada.
- [ ] `git diff --stat` solo muestra los archivos permitidos; en `src/detector.py` solo el bloque del panel y las etiquetas.

## Qué se probará en el entorno real (lo hace el jefe y luego Yoner)

`./run.sh`: en "Placas reales" elegir `placa_bogota_AGH430.jpg` (recorte pequeño: sin panel) y `placa_bogota_AGH430_b.jpg` (panel pequeño en la esquina); en "02" revisar la tabla; la cabecera dice v1.0.0.
