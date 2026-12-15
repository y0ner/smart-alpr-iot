/**
 * Figura 1: gráfica de barras horizontal del experimento de altura y formato
 * de imagen para EasyOCR, alimentada desde experimentoAltura en datos.js.
 * La transformación de datos vive en construirFilasExperimento (sin DOM).
 */

import { experimentoAltura } from "./datos.js";
import { traducir } from "./textos.js";

/**
 * Construye las filas normalizadas para la Figura 1 a partir del experimento.
 */
export function construirFilasExperimento(datos = experimentoAltura) {
  const total = Number(datos?.total) > 0 ? Number(datos.total) : 0;
  const filas = Array.isArray(datos?.filas) ? datos.filas : [];

  return filas.map((fila) => {
    const aciertos = Number(fila.aciertos) || 0;
    const ratio = total > 0 ? (aciertos / total) * 100 : 0;
    const porcentaje = Math.max(0, Math.min(100, ratio));

    return {
      clave: fila.clave,
      aciertos,
      total,
      etiquetaValor: `${aciertos}/${total}`,
      porcentaje,
      segundosOcr: fila.segundosOcr,
      elegida: Boolean(fila.elegida)
    };
  });
}

/**
 * Renderiza la Figura 1 y sus textos dinámicos en el DOM.
 */
export function montarExperimento({ obtenerIdioma }) {
  const contenedor = document.getElementById("figura1-barras");
  const subEl = document.getElementById("figura1-sub");
  const notaEl = document.getElementById("figura1-nota");

  if (!contenedor) {
    return { repintar() {} };
  }

  function repintar() {
    const idioma = obtenerIdioma();
    const filas = construirFilasExperimento(experimentoAltura);

    if (subEl) {
      subEl.textContent = traducir(idioma, "experimento.sub", {
        n: filas.length,
        total: experimentoAltura.total
      });
    }

    if (notaEl) {
      notaEl.textContent = traducir(idioma, "experimento.nota", {
        fecha: experimentoAltura.fecha,
        total: experimentoAltura.total
      });
    }

    contenedor.replaceChildren();
    for (const fila of filas) {
      const item = document.createElement("div");
      item.className = fila.elegida ? "barra-fila elegida" : "barra-fila";
      item.setAttribute("role", "listitem");

      const etiqueta = document.createElement("div");
      etiqueta.className = "barra-etiqueta";
      etiqueta.textContent = traducir(idioma, `experimento.fila.${fila.clave}`);

      if (fila.elegida) {
        const marca = document.createElement("span");
        marca.className = "barra-marca";
        marca.textContent = traducir(idioma, "experimento.elegida");
        etiqueta.appendChild(marca);
      }

      const pista = document.createElement("div");
      pista.className = "barra-pista";
      pista.setAttribute("aria-hidden", "true");

      const relleno = document.createElement("div");
      relleno.className = "barra-relleno";
      if (fila.elegida) {
        relleno.classList.add("es-elegida");
      } else if (fila.aciertos === 0) {
        relleno.classList.add("es-cero");
      }
      relleno.style.width = `${fila.porcentaje.toFixed(1)}%`;
      pista.appendChild(relleno);

      const valorWrap = document.createElement("div");
      valorWrap.className = "barra-valores";

      const valor = document.createElement("span");
      valor.className = "barra-valor";
      valor.textContent = fila.etiquetaValor;

      const tiempo = document.createElement("span");
      tiempo.className = "barra-tiempo";
      tiempo.textContent = traducir(idioma, "experimento.ocr_seg", {
        s: fila.segundosOcr
      });

      valorWrap.append(valor, tiempo);
      item.append(etiqueta, pista, valorWrap);
      contenedor.appendChild(item);
    }
  }

  repintar();
  return { repintar };
}
