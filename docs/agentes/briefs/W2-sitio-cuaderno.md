# Brief W2 · Rediseño del sitio: "Cuaderno de laboratorio"

- **Rama:** `feat/sitio-cuaderno` · **Worktree:** `~/Desktop/Projects/worktrees/smart-alpr-feat-sitio-cuaderno`
- **Lee primero:** `AGENTS.md` (reglas obligatorias) y este brief completo.
- **Objetivo:** cambiar el aspecto del sitio `website/` al diseño aprobado "Cuaderno de laboratorio" (claro, tipo informe abierto) **sin perder ninguna función**: validador, votación, antes/después, laboratorio OpenCV.js, idioma ES/EN y tema.

## Contexto (por qué)

- **Diseño aprobado por Yoner el 2026-12-15 (respétalo, no lo reinventes):** `docs/diseno/propuesta-b-cuaderno.html`. Ábrelo con un navegador o léelo: todos los estilos están en línea. Es una maqueta estática: los números y textos de ahí son los correctos, pero en el sitio deben salir de `datos.js` y `textos.js` como hoy.
- El sitio actual (W1) funciona y tiene pruebas. Este brief **cambia el diseño y el orden de las secciones**, no la lógica. Conserva los módulos `validador.js`, `votacion.js`, `laboratorio.js`, `idioma.js`, `tema.js` y sus `id` en el HTML (los buscan con `getElementById`; mira `principal.js`, `resultados.js`, `laboratorio.js`, `validador.js`, `votacion.js`, `tema.js`, `idioma.js`). Si cambias un `id`, cambia también el JS que lo usa.
- **Autor único:** Yoner Isaza. No debe aparecer ningún otro autor en el sitio.
- **Datos que mantiene el jefe (solo lectura):** `website/js/datos.js` (incluye ahora `experimentoAltura`, con las 7 configuraciones medidas el 2026-11-27), `website/img/**`, `website/vendor/**`.

### Tokens del diseño (de la maqueta)

| Token | Claro (por defecto) | Oscuro (tema oscuro) |
|---|---|---|
| Fondo | `#FFFFFF` con cuadrícula `#EEF0F3` de 32 px (dos `linear-gradient` de 1 px) | `#0E1116` con cuadrícula `#171B22` |
| Superficie (tarjetas) | `#FFFFFF`, borde `#D5D9DF`, radio 12 px | `#151920`, borde `#2A2F38` |
| Tinta / secundaria | `#111418` / `#3B4250`; etiquetas `#5A6170` | `#F4F5F7` / `#B4BAC4`; etiquetas `#9AA1AD` |
| Acento (enlaces, barra elegida, "Correcta") | `#1F4FD1` | `#8FB0FF` |
| Fallo | `#C2410C` | `#FB923C` |
| Resaltador (marcador amarillo, números de paso) | `#F2B705` | `#F2B705` |
| Franja "Método" | fondo `#111418`, texto `#F4F5F7` (igual en ambos temas) | |

Tipografías: **Space Grotesk** (títulos, 500–700), **Inter** (texto), **JetBrains Mono** (etiquetas "FIGURA 1", placas, código). Botones en píldora (`border-radius: 999px`). La tarjeta "0/11 → 6/11" lleva borde de 1 px negro y sombra dura `6px 6px 0 #111418` (en oscuro: borde `#F4F5F7` y sombra `6px 6px 0 #000`). Sin degradados decorativos, sin emojis.

## Archivos permitidos

- `website/index.html`
- `website/css/estilos.css`
- `website/js/textos.js`, `website/js/resultados.js`, `website/js/principal.js`, `website/js/tema.js`, `website/js/idioma.js`
- `website/js/validador.js`, `website/js/votacion.js`, `website/js/laboratorio.js` (**solo** si hace falta adaptar `id` o clases; la lógica no cambia)
- `website/js/experimento.js` (**nuevo**, la Figura 1)
- `website/tests/*.test.mjs`, `website/tests/index.js`
- `website/404.html`, `website/favicon.svg`

Solo lectura: `website/js/datos.js`, `website/img/**`, `website/vendor/**`, `website/vercel.json`, todo lo que está fuera de `website/`.

## Qué hacer

1. **Orden de secciones** (como la maqueta, con los `id` indicados):
   1. Barra: "Smart ALPR IoT / informe abierto", enlaces Medición (`#medicion`), Método (`#metodo`), Resultados (`#resultados`), Pruébalo (`#pruebalo`), Laboratorio (`#laboratorio`), Reproducir (`#correr`), botón de idioma `ES / EN` y botón de tema. En 360 px los enlaces se envuelven o se ocultan tras un botón "Menú" accesible (`aria-expanded`); nada de desbordamiento horizontal.
   2. **Portada** (`#inicio`): etiqueta "Experimento 01 · Lectura de placas colombianas · v1.0.0", título con el resaltador amarillo en "6 de 11", tarjeta "0/11 → 6/11" (los dos números salen de `medicion.antes` y `medicion.despues` de `datos.js`), párrafo y botones "Reproducir el experimento" (`#correr`) y "Código en GitHub".
   3. **Figura 1** (`#medicion`): gráfica de barras horizontal hecha con HTML/CSS (sin librerías) desde `experimentoAltura` en `js/experimento.js`: una fila por configuración, ancho = aciertos/total, la `elegida` en el acento y las demás en tono suave, valor "6/11" al final y, en texto pequeño, los segundos de OCR del lote. Etiquetas de cada `clave` en `textos.js` (ES/EN). Debajo, las dos figuras "Antes / Después" del umbral (`img/etapas/antes/05-umbral.webp` y `img/etapas/despues/05-umbral.webp`) con sus pies: "Antes: bloque fijo de 19 px sobre un recorte de unos 900 px de alto; las letras quedan huecas y el OCR no lee nada." / "Después: recorte a 140 px y bloque proporcional a la altura: los trazos quedan llenos. El OCR recibe la imagen en grises."
   4. **Método** (`#metodo`, franja oscura): los 10 pasos de la maqueta en una cuadrícula que no deje huecos (por ejemplo 2 columnas × 5 filas en escritorio, 1 columna en celular). Debajo, la tira de etapas **Antes · Después** que ya existe (`etapas-grid`, `btn-etapas-antes`, `btn-etapas-despues`, `aviso-letras-huecas`), con el estilo de la franja oscura.
   5. **Tabla 1** (`#resultados`): la tabla de las 11 fotos que ya genera `resultados.js` (`tabla-res`), con el estilo de la maqueta (líneas de 1 px, cabecera y cierre con línea de 2 px, placas en monoespaciada, "Correcta" en acento y "Falla" en naranja con texto, no solo color). Añade la columna **Tiempo** con `ms` de `medicion.despues.filas` en segundos con coma decimal en ES y punto en EN. Arriba, las cifras (`cifras-res`). Debajo, una galería de las 11 muestras (`img/muestras/`, lista en `muestras` de `datos.js`) con `object-fit: contain` sobre fondo neutro para que la placa no quede cortada, y su pie con la placa real.
   6. **Pruébalo** (`#pruebalo`): el validador y la votación que ya existen, en dos tarjetas con el estilo del cuaderno.
   7. **Laboratorio** (`#laboratorio`): el laboratorio OpenCV.js que ya existe, con el estilo del cuaderno. No cambies su lógica.
   8. **Lo que falta** (tarjeta): "Entrenar YOLO con el cuaderno de Colab", "Mejorar las placas blancas de servicio público", "Citar la fuente de las 11 fotos de muestra".
   9. **Reproducir** (`#correr`): tarjeta con borde de 2 px como la maqueta: botones "Descargar v1.0.0" (`https://github.com/y0ner/smart-alpr-iot/releases/latest`) y "Abrir en Colab" (`https://colab.research.google.com/github/y0ner/smart-alpr-iot/blob/main/notebooks/entrenamiento_y_metricas.ipynb`); bloque de código con `git clone https://github.com/y0ner/smart-alpr-iot`, `cd smart-alpr-iot && ./run.sh` y `docker compose up`, con un botón **Copiar** (`navigator.clipboard.writeText`, con `try/catch` y mensaje visible si falla). Ficha: Python 3.12 o Docker · Licencia MIT · 92 pruebas de Python y 10 de la web.
   10. **Pie:** "Yoner Isaza · Ingeniería de Sistemas, Universidad de La Guajira", docente Eduardo Sierra Fragozo, asignatura Internet de las Cosas, licencia MIT, enlace a GitHub y "fotos de muestra descargadas de internet; fuente pendiente de citar".
2. **Idiomas:** todo texto nuevo pasa por `textos.js` (`data-i18n` / `data-i18n-attr`), con un inglés natural. Borra las claves que ya no se usen.
3. **Tema:** claro por defecto; el botón sigue alternando sistema / oscuro / claro con los tokens de la tabla.
4. **Accesibilidad:** foco visible, contraste AA (incluidas las etiquetas pequeñas), `alt` en todas las imágenes, `width`/`height` en cada `<img>` y en el CSS base `img{max-width:100%;height:auto}`. La tabla va dentro de una caja con `overflow-x:auto`. `prefers-reduced-motion` respetado.
5. **Metadatos:** conserva los actuales (`og:*`, `twitter:card`, `theme-color` → `#FFFFFF`) y actualiza `description` a la frase de la portada. `404.html` con el estilo nuevo.
6. **Pruebas:** las tres actuales siguen en verde. Agrega `website/tests/experimento.test.mjs`: la función que arma las filas de la Figura 1 (sepárala del DOM) devuelve 7 filas, la elegida es `grises_140` con 6/11 y los anchos van de 0 a 100 %. Añádela a `tests/index.js`.

## Criterios de aceptación

- [ ] `node --test website/tests/*.test.mjs` en verde (Node 22 no acepta el directorio).
- [ ] `grep -rni "kerlon\|causado" website/` no devuelve nada.
- [ ] `grep -rnP "✓|✗|[\x{1F300}-\x{1FAFF}]" website/index.html website/js website/css` no devuelve nada.
- [ ] `git diff --stat dev` no toca `website/js/datos.js`, `website/img/`, `website/vendor/`, `website/vercel.json` ni nada fuera de `website/` (salvo tus commits en los archivos permitidos).
- [ ] `grep -rn "https://" website/js website/index.html` solo muestra Google Fonts, GitHub y Colab.
- [ ] Cada `getElementById("…")` de `website/js/*.js` tiene su `id` en `index.html` (compruébalo con un `grep`).
- [ ] Ningún número de resultados escrito a mano en `index.html`: 0/11, 6/11, tiempos y tabla salen de `datos.js`.

## Qué se probará en el entorno real (lo hace el jefe y luego Yoner)

`cd website && python3 -m http.server 8000`; en 360, 412 y 1366 px de ancho: cambiar idioma y tema, revisar la Figura 1 y la tabla, probar el validador y la votación, cargar OpenCV.js y mover el bloque del umbral, copiar el comando.
