import assert from "node:assert/strict";
import test from "node:test";
import { experimentoAltura } from "../js/datos.js";
import { construirFilasExperimento } from "../js/experimento.js";
import { TEXTOS } from "../js/textos.js";

test("construirFilasExperimento devuelve 7 filas con grises_140 (6/11) elegida y anchos en 0..100", () => {
  const filas = construirFilasExperimento(experimentoAltura);

  assert.equal(filas.length, 7);

  const elegidas = filas.filter((f) => f.elegida);
  assert.equal(elegidas.length, 1);
  assert.equal(elegidas[0].clave, "grises_140");
  assert.equal(elegidas[0].aciertos, 6);
  assert.equal(elegidas[0].total, 11);
  assert.equal(elegidas[0].etiquetaValor, "6/11");

  for (const fila of filas) {
    assert.ok(fila.porcentaje >= 0 && fila.porcentaje <= 100, `porcentaje fuera de rango en ${fila.clave}`);
    assert.equal(fila.porcentaje, (fila.aciertos / fila.total) * 100);
    assert.ok(Number.isFinite(fila.segundosOcr) && fila.segundosOcr > 0);
  }
});

test("cada configuración de experimentoAltura tiene etiqueta en es y en", () => {
  for (const fila of experimentoAltura.filas) {
    const clave = `experimento.fila.${fila.clave}`;
    assert.ok(Object.hasOwn(TEXTOS.es, clave), `falta ${clave} en es`);
    assert.ok(Object.hasOwn(TEXTOS.en, clave), `falta ${clave} en en`);
    assert.ok(TEXTOS.es[clave].trim().length > 0);
    assert.ok(TEXTOS.en[clave].trim().length > 0);
  }
});

test("construirFilasExperimento acota porcentajes y maneja total igual a cero", () => {
  const vacio = construirFilasExperimento({
    total: 0,
    filas: [{ clave: "prueba", aciertos: 3, segundosOcr: 10, elegida: false }]
  });
  assert.equal(vacio[0].porcentaje, 0);
  assert.equal(vacio[0].etiquetaValor, "3/0");

  const tope = construirFilasExperimento({
    total: 5,
    filas: [{ clave: "exceso", aciertos: 8, segundosOcr: 10, elegida: true }]
  });
  assert.equal(tope[0].porcentaje, 100);
  assert.equal(tope[0].elegida, true);
});
