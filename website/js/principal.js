/**
 * Punto de entrada de módulos ES del sitio estático.
 */

import { montarExperimento } from "./experimento.js";
import { iniciarIdioma } from "./idioma.js";
import { montarLaboratorio } from "./laboratorio.js";
import { montarResultados } from "./resultados.js";
import { iniciarTema } from "./tema.js";
import { traducir } from "./textos.js";
import { montarValidador } from "./validador.js";
import { montarVotacion } from "./votacion.js";

function iniciarMenuMovil() {
  const nav = document.querySelector(".nav");
  const boton = document.getElementById("btn-menu");
  const panel = document.getElementById("nav-links");
  if (!nav || !boton || !panel) return;

  nav.classList.add("menu-listo");

  function fijarAbierto(abierto) {
    nav.classList.toggle("menu-abierto", abierto);
    boton.setAttribute("aria-expanded", String(abierto));
  }

  boton.addEventListener("click", () => {
    const abierto = boton.getAttribute("aria-expanded") === "true";
    fijarAbierto(!abierto);
  });

  panel.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => fijarAbierto(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
      fijarAbierto(false);
      boton.focus();
    }
  });
}

function iniciarBotonCopiar(obtenerIdioma) {
  const boton = document.getElementById("btn-copiar");
  const codigo = document.getElementById("cmd-reproducir");
  const estado = document.getElementById("copiar-estado");
  if (!boton || !codigo || !estado) return { repintar() {} };

  let ultimoEstado = null;

  function pintarEstado() {
    if (!ultimoEstado) {
      estado.textContent = "";
      estado.className = "copiar-estado";
      return;
    }
    const clave = ultimoEstado === "ok" ? "correr.copiado" : "correr.copiar_error";
    estado.textContent = traducir(obtenerIdioma(), clave);
    estado.className = ultimoEstado === "ok" ? "copiar-estado ok" : "copiar-estado mal";
  }

  boton.addEventListener("click", async () => {
    const texto = codigo.textContent || "";
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Portapapeles no disponible");
      }
      await navigator.clipboard.writeText(texto);
      ultimoEstado = "ok";
    } catch {
      ultimoEstado = "error";
    }
    pintarEstado();
  });

  return { repintar: pintarEstado };
}

const suscriptoresIdioma = [];

const gestorIdioma = iniciarIdioma(() => {
  for (const fn of suscriptoresIdioma) {
    fn();
  }
});

const gestorTema = iniciarTema(gestorIdioma.obtenerIdioma);
suscriptoresIdioma.push(() => gestorTema.actualizarEtiqueta());

iniciarMenuMovil();

if (document.getElementById("figura1-barras")) {
  const exp = montarExperimento({ obtenerIdioma: gestorIdioma.obtenerIdioma });
  suscriptoresIdioma.push(() => exp.repintar());
}

if (document.getElementById("etapas-grid") || document.getElementById("portada-kpi")) {
  const res = montarResultados({ obtenerIdioma: gestorIdioma.obtenerIdioma });
  suscriptoresIdioma.push(() => res.repintar());
}

if (document.getElementById("lectura")) {
  const val = montarValidador({ obtenerIdioma: gestorIdioma.obtenerIdioma });
  suscriptoresIdioma.push(() => val.repintar());

  if (document.getElementById("slots")) {
    const vot = montarVotacion({
      obtenerIdioma: gestorIdioma.obtenerIdioma,
      obtenerPlacaActual: val.obtenerPlacaActual
    });
    suscriptoresIdioma.push(() => vot.repintar());
  }
}

if (document.getElementById("lab-visor")) {
  const lab = montarLaboratorio({ obtenerIdioma: gestorIdioma.obtenerIdioma });
  suscriptoresIdioma.push(() => lab.repintar());
}

const gestorCopiar = iniciarBotonCopiar(gestorIdioma.obtenerIdioma);
suscriptoresIdioma.push(() => gestorCopiar.repintar());
