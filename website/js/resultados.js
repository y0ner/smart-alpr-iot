/**
 * Renderiza portada (KPIs), tira de etapas (Antes / Después), cifras, Tabla 1
 * y galería de muestras directamente desde website/js/datos.js sin cifras fijas.
 */

import { etapas, medicion, muestras } from "./datos.js";
import { traducir } from "./textos.js";

function formatearDecimal(valor, idioma, decimales = 2) {
  const texto = Number(valor).toFixed(decimales);
  return idioma === "es" ? texto.replace(".", ",") : texto;
}

function formatearRangoSegundos(minSeg, maxSeg, idioma) {
  const minTxt = formatearDecimal(minSeg, idioma, 1);
  const maxTxt = formatearDecimal(maxSeg, idioma, 1);
  return `${minTxt}–${maxTxt}`;
}

function crearCeldaResultado(valor, real, idioma) {
  const td = document.createElement("td");
  if (valor === null || valor === undefined) {
    td.className = "pend";
    td.textContent = traducir(idioma, "resultados.sin_lectura");
    return td;
  }
  const acierto = valor === real;
  td.className = acierto ? "mono si" : "mono no";
  const marca = traducir(idioma, acierto ? "resultados.marca_bien" : "resultados.marca_mal");
  td.textContent = `${valor} · ${marca}`;
  return td;
}

function crearCeldaEstado(valor, real, idioma) {
  const td = document.createElement("td");
  if (valor === null || valor === undefined) {
    td.className = "res-falla";
    td.textContent = traducir(idioma, "resultados.estado_sin_lectura");
    return td;
  }
  if (valor === real) {
    td.className = "res-ok";
    td.textContent = traducir(idioma, "resultados.estado_correcta");
    return td;
  }
  td.className = "res-falla";
  td.textContent = traducir(idioma, "resultados.estado_falla");
  return td;
}

function crearTarjetaCifra(etiqueta, valorPrincipal, sufijo, descripcion, claseValor = "") {
  const div = document.createElement("div");
  div.className = "cifra";

  const spanEtiq = document.createElement("span");
  spanEtiq.className = "etiqueta";
  spanEtiq.textContent = etiqueta;

  const spanValor = document.createElement("span");
  spanValor.className = claseValor ? `valor ${claseValor}` : "valor";
  spanValor.append(document.createTextNode(String(valorPrincipal)));
  if (sufijo) {
    const small = document.createElement("small");
    small.textContent = sufijo;
    spanValor.append(small);
  }

  const p = document.createElement("p");
  p.textContent = descripcion;

  div.append(spanEtiq, spanValor, p);
  return div;
}

/**
 * Conecta la portada, las etapas, los resultados y la galería con datos.js.
 */
export function montarResultados({ obtenerIdioma }) {
  const portadaTituloMarca = document.getElementById("portada-titulo-marca");
  const portadaKpi = document.getElementById("portada-kpi");
  const portadaAntes = document.getElementById("portada-antes");
  const portadaDespues = document.getElementById("portada-despues");
  const portadaKpiPie = document.getElementById("portada-kpi-pie");

  const gridEtapas = document.getElementById("etapas-grid");
  const btnAntes = document.getElementById("btn-etapas-antes");
  const btnDespues = document.getElementById("btn-etapas-despues");
  const avisoHuecas = document.getElementById("aviso-letras-huecas");

  const resultadosTitulo = document.getElementById("resultados-titulo");
  const cifrasEl = document.getElementById("cifras-res");
  const tablaEl = document.getElementById("tabla-res");
  const pieEl = document.getElementById("pie-resultados");

  const galeriaTitulo = document.getElementById("galeria-titulo");
  const galeriaEl = document.getElementById("galeria-muestras");

  let modoEtapas = "antes";
  const tieneDespues = Array.isArray(etapas.despues) && etapas.despues.length > 0;

  function pintarPortada(idioma) {
    const base = medicion.antes;
    const actual = medicion.despues || base;
    const antesTxt = `${base.aciertosConPre}/${base.total}`;
    const despuesTxt = `${actual.aciertosConPre}/${actual.total}`;

    if (portadaTituloMarca) {
      portadaTituloMarca.textContent = traducir(idioma, "portada.titulo_marca", {
        aciertos: actual.aciertosConPre,
        total: actual.total
      });
    }
    if (portadaAntes) portadaAntes.textContent = antesTxt;
    if (portadaDespues) portadaDespues.textContent = despuesTxt;
    if (portadaKpi) {
      portadaKpi.setAttribute(
        "aria-label",
        traducir(idioma, "portada.kpi_aria", { antes: antesTxt, despues: despuesTxt })
      );
    }
    if (portadaKpiPie) {
      portadaKpiPie.textContent = traducir(idioma, "portada.kpi_pie", { total: actual.total });
    }
  }

  function pintarEtapas(idioma) {
    if (!gridEtapas || !btnAntes || !btnDespues) return;
    if (!tieneDespues && modoEtapas === "despues") {
      modoEtapas = "antes";
    }

    btnAntes.classList.toggle("activo", modoEtapas === "antes");
    btnAntes.setAttribute("aria-pressed", String(modoEtapas === "antes"));
    btnAntes.textContent = traducir(idioma, "etapas.btn_antes");

    const claveBtnDespues = tieneDespues ? "etapas.btn_despues" : "etapas.btn_despues_pend";
    btnDespues.disabled = !tieneDespues;
    btnDespues.classList.toggle("activo", modoEtapas === "despues");
    btnDespues.setAttribute("aria-pressed", String(modoEtapas === "despues"));
    btnDespues.setAttribute("data-i18n", claveBtnDespues);
    btnDespues.textContent = traducir(idioma, claveBtnDespues);

    if (avisoHuecas) {
      avisoHuecas.hidden = modoEtapas !== "antes";
    }

    const lista = etapas[modoEtapas] || [];
    gridEtapas.replaceChildren();

    lista.forEach((etapa, indice) => {
      const figure = document.createElement("figure");
      figure.className = "etapa";

      const cajaImg = document.createElement("div");
      cajaImg.className = etapa.clave === "captura" ? "etapa-img escena" : "etapa-img";

      const img = document.createElement("img");
      img.src = etapa.img;
      img.alt =
        etapa.alt?.[idioma] ??
        etapa.alt?.es ??
        traducir(idioma, `etapas.item.${etapa.clave}.alt`);
      img.width = etapa.ancho;
      img.height = etapa.alto;
      img.loading = "lazy";
      cajaImg.appendChild(img);

      const cap = document.createElement("figcaption");

      const num = document.createElement("span");
      num.className = "etapa-num";
      num.textContent = String(indice + 1).padStart(2, "0");

      const h3 = document.createElement("h3");
      h3.textContent =
        etapa.titulo?.[idioma] ??
        etapa.titulo?.es ??
        traducir(idioma, `etapas.item.${etapa.clave}.titulo`);

      const param = document.createElement("span");
      param.className = "param";
      param.textContent = etapa.param?.[idioma] ?? etapa.param?.es ?? "";

      const que = document.createElement("span");
      que.className = "que";
      que.textContent =
        etapa.que?.[idioma] ??
        etapa.que?.es ??
        traducir(idioma, `etapas.item.${etapa.clave}.que`);

      cap.append(num, h3, param, que);
      figure.append(cajaImg, cap);
      gridEtapas.appendChild(figure);
    });
  }

  function pintarResultados(idioma) {
    if (!cifrasEl || !tablaEl || !pieEl) return;
    const base = medicion.antes;
    const despues = medicion.despues;
    const actual = despues || base;

    if (resultadosTitulo) {
      resultadosTitulo.textContent = traducir(idioma, "resultados.titulo", { n: base.total });
    }

    const conAntes = (texto, valorAntes) =>
      despues ? `${texto} ${traducir(idioma, "resultados.cifra_antes", { v: valorAntes })}` : texto;

    cifrasEl.replaceChildren();
    const clasePre = actual.aciertosConPre === 0 ? "mal-t" : "acento-t";
    cifrasEl.appendChild(
      crearTarjetaCifra(
        traducir(idioma, "resultados.cifra_pre_t"),
        actual.aciertosConPre,
        ` / ${actual.total}`,
        conAntes(traducir(idioma, "resultados.cifra_pre_d"), `${base.aciertosConPre}/${base.total}`),
        clasePre
      )
    );
    cifrasEl.appendChild(
      crearTarjetaCifra(
        traducir(idioma, "resultados.cifra_sin_t"),
        actual.aciertosSinPre,
        ` / ${actual.total}`,
        conAntes(traducir(idioma, "resultados.cifra_sin_d"), `${base.aciertosSinPre}/${base.total}`)
      )
    );
    cifrasEl.appendChild(
      crearTarjetaCifra(
        traducir(idioma, "resultados.cifra_tiempo_t"),
        formatearRangoSegundos(actual.segundosMin, actual.segundosMax, idioma),
        " s",
        conAntes(
          traducir(idioma, "resultados.cifra_tiempo_d"),
          `${formatearRangoSegundos(base.segundosMin, base.segundosMax, idioma)} s`
        )
      )
    );

    const esRespaldo = actual.detector === "respaldo";
    cifrasEl.appendChild(
      crearTarjetaCifra(
        traducir(idioma, "resultados.cifra_det_t"),
        traducir(idioma, esRespaldo ? "resultados.cifra_det_sobel" : "resultados.cifra_det_yolo"),
        "",
        traducir(idioma, esRespaldo ? "resultados.cifra_det_d_sobel" : "resultados.cifra_det_d_yolo")
      )
    );

    const mapaDespues = new Map();
    if (despues && Array.isArray(despues.filas)) {
      for (const f of despues.filas) {
        mapaDespues.set(f.archivo, f);
      }
    }

    tablaEl.replaceChildren();
    for (const fila of base.filas) {
      const tr = document.createElement("tr");

      const thArchivo = document.createElement("th");
      thArchivo.scope = "row";
      thArchivo.className = "col-foto";
      thArchivo.textContent = fila.archivo;

      const tdReal = document.createElement("td");
      tdReal.className = "mono";
      tdReal.textContent = fila.placa;

      const tdSin = crearCeldaResultado(fila.sinPre, fila.placa, idioma);
      const tdCon = crearCeldaResultado(fila.conPre, fila.placa, idioma);

      const filaD = mapaDespues.get(fila.archivo);
      const tdDespues = document.createElement("td");
      tdDespues.className = "mono";
      if (!despues) {
        tdDespues.className = "pend";
        tdDespues.textContent = traducir(idioma, "resultados.pendiente");
      } else if (filaD && filaD.conPre !== null && filaD.conPre !== undefined) {
        tdDespues.textContent = filaD.conPre;
      } else {
        tdDespues.className = "pend";
        tdDespues.textContent = "—";
      }

      const tdTiempo = document.createElement("td");
      tdTiempo.className = "mono col-tiempo";
      if (filaD && typeof filaD.ms === "number" && Number.isFinite(filaD.ms)) {
        tdTiempo.textContent = `${formatearDecimal(filaD.ms / 1000, idioma, 2)} s`;
      } else {
        tdTiempo.textContent = "—";
      }

      const tdEstado = crearCeldaEstado(filaD ? filaD.conPre : null, fila.placa, idioma);

      tr.append(thArchivo, tdReal, tdSin, tdCon, tdDespues, tdTiempo, tdEstado);
      tablaEl.appendChild(tr);
    }

    pieEl.textContent = despues
      ? traducir(idioma, "resultados.pie_despues", { fecha: base.fecha, fechaD: despues.fecha, total: base.total })
      : traducir(idioma, "resultados.pie", { fecha: base.fecha, total: base.total });
  }

  function pintarGaleria(idioma) {
    if (!galeriaEl) return;
    if (galeriaTitulo) {
      galeriaTitulo.textContent = traducir(idioma, "resultados.galeria_titulo", { n: muestras.length });
    }

    galeriaEl.replaceChildren();
    for (const m of muestras) {
      const figure = document.createElement("figure");
      figure.className = "muestra-card";

      const marco = document.createElement("div");
      marco.className = "muestra-marco";

      const img = document.createElement("img");
      img.src = m.img;
      img.alt = traducir(idioma, "resultados.muestra_alt", { archivo: m.archivo, placa: m.placa });
      img.width = m.ancho;
      img.height = m.alto;
      img.loading = "lazy";
      marco.appendChild(img);

      const cap = document.createElement("figcaption");
      const placaEl = document.createElement("span");
      placaEl.className = "mono muestra-placa";
      placaEl.textContent = m.placa;

      const archEl = document.createElement("span");
      archEl.className = "muestra-archivo";
      archEl.textContent = m.archivo;

      cap.append(placaEl, archEl);
      figure.append(marco, cap);
      galeriaEl.appendChild(figure);
    }
  }

  function repintar() {
    const idioma = obtenerIdioma();
    pintarPortada(idioma);
    pintarEtapas(idioma);
    pintarResultados(idioma);
    pintarGaleria(idioma);
  }

  if (btnAntes) {
    btnAntes.addEventListener("click", () => {
      modoEtapas = "antes";
      pintarEtapas(obtenerIdioma());
    });
  }

  if (btnDespues) {
    btnDespues.addEventListener("click", () => {
      if (!tieneDespues) return;
      modoEtapas = "despues";
      pintarEtapas(obtenerIdioma());
    });
  }

  repintar();

  return { repintar };
}
