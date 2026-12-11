// Pruebas de misiones y células averiadas con los JSON reales: cada misión
// tiene que empezar sin cumplir y poder resolverse con su solución.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { poner, quitar } from "./acciones";
import { calcularBarras, calcularIndicador } from "./barras";
import {
  comprobarMision,
  crearAveria,
  elegirMision,
  estadoCon,
  estadoDeMision,
  estrellas,
  misionesDelNivel,
  reponer,
  restar,
  unidadesModelo,
} from "./misiones";
import { unidades } from "./reglas";
import type { Datos, EstadoCelula } from "./tipos";

const leer = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), "utf8"));
const datos: Datos = {
  organelos: leer("organelos.json").organelos,
  celulas: leer("celulas.json").celulas,
  errores: leer("errores.json").errores,
  juego: leer("juego.json"),
  misiones: leer("misiones.json"),
  vistas: leer("vistas.json"),
};
const T = 5_000_000;
const mision = (id: string) => datos.misiones.misiones.find((m) => m.id === id)!;

/** Aplica pasos: «+id» pone una unidad, «-id» quita una. Falla si algo se rechaza. */
function hacer(estado: EstadoCelula, pasos: string[]): EstadoCelula {
  for (const p of pasos) {
    const id = p.slice(1);
    if (p[0] === "-") {
      estado = quitar(datos, estado, id, T).estado;
      continue;
    }
    const r = poner(datos, estado, id, T);
    if (!r.ok) throw new Error(`${p}: ${r.mensaje}`);
    estado = r.estado;
  }
  return estado;
}
const veces = (n: number, id: string) => Array(n).fill(`+${id}`);

const soluciones: Record<string, string[]> = {
  alSol: [
    "+membrana", "+citoplasma", "+nucleo", "+vacuola",
    ...veces(3, "cloroplastos"), "+mitocondrias", "+ribosomas",
  ],
  atleta: veces(4, "mitocondrias"),
  sequia: ["+vacuola"],
  bajoTierra: Array(5).fill("-cloroplastos"),
  microbio: ["+membrana", "+citoplasma", "+adnLibre", "+ribosomas", "+ribosomas"],
  inspeccion: ["-pared"],
  mensajera: ["+reticulo", "+golgi", "+golgi", ...veces(3, "lisosomas")],
  basurero: veces(3, "lisosomas"),
};

describe("misiones", () => {
  it("todas las misiones tienen solución de prueba", () => {
    expect(Object.keys(soluciones).sort()).toEqual(datos.misiones.misiones.map((m) => m.id).sort());
  });

  for (const [id, pasos] of Object.entries(soluciones)) {
    it(`«${id}» empieza sin cumplir y se resuelve`, () => {
      const m = mision(id);
      const inicio = estadoDeMision(datos, m, m.nivel, T);
      expect(comprobarMision(datos, m, inicio, T).cumplida).toBe(false);
      const final = hacer(inicio, pasos);
      expect(comprobarMision(datos, m, final, T)).toEqual({ cumplida: true, fallos: [] });
    });
  }

  // En el nivel 2 también salen las misiones del nivel 1 (con la célula del nivel 2).
  for (const [id, pasos] of Object.entries(soluciones)) {
    it(`«${id}» también se resuelve jugando en el nivel 2`, () => {
      const m = mision(id);
      const inicio = estadoDeMision(datos, m, 2, T);
      expect(comprobarMision(datos, m, inicio, T).cumplida).toBe(false);
      // En el nivel 2 cada ribosoma suma menos Producción: «Al sol» necesita uno más.
      const fin = hacer(inicio, id === "alSol" ? [...pasos, "+ribosomas"] : pasos);
      expect(comprobarMision(datos, m, fin, T)).toEqual({ cumplida: true, fallos: [] });
    });
  }

  it("al sol: sin mitocondrias, avisa de que las plantas también las necesitan", () => {
    const m = mision("alSol");
    const sinMito = hacer(estadoDeMision(datos, m, 1, T), soluciones.alSol.filter((p) => p !== "+mitocondrias"));
    // El primer aviso que se lee es el de las mitocondrias.
    expect(comprobarMision(datos, m, sinMito, T).fallos[0]).toBe(m.objetivo[1].siFalla);
  });

  it("bajo tierra: el alimento llega de las hojas, aunque no haya cloroplastos", () => {
    const m = mision("bajoTierra");
    const final = hacer(estadoDeMision(datos, m, 1, T), soluciones.bajoTierra);
    const luego = T + 60_000; // cuando ya se han gastado las reservas
    expect(calcularBarras(datos, final, luego, m.aportes).alimento).toBe(100);
    expect(calcularBarras(datos, final, luego).alimento).toBe(0);
  });

  it("inspección: la célula empieza con el intruso puesto", () => {
    const e = estadoDeMision(datos, mision("inspeccion"), 1, T);
    expect(unidades(e, "pared")).toBe(1);
    expect(unidades(e, "mitocondrias")).toBe(5);
  });

  it("la atleta empieza con una sola mitocondria", () => {
    expect(unidades(estadoDeMision(datos, mision("atleta"), 1, T), "mitocondrias")).toBe(1);
  });

  it("no repite las misiones recientes", () => {
    const todas = misionesDelNivel(datos, 1).map((m) => m.id);
    const recientes = todas.slice(0, -1);
    for (const a of [0, 0.5, 0.99]) expect(elegirMision(datos, 1, recientes, () => a).id).toBe(todas.at(-1));
    // Si ya han salido todas, cualquiera menos la última.
    for (const a of [0, 0.5, 0.99]) expect(elegirMision(datos, 1, todas, () => a).id).not.toBe(todas.at(-1));
  });

  it("puntos y estrellas", () => {
    expect(restar(datos, 100, 10)).toBe(90);
    expect(restar(datos, 12, 10)).toBe(datos.misiones.puntuacion.minimo);
    expect(estrellas(datos, 100)).toBe(3);
    expect(estrellas(datos, 80)).toBe(2);
    expect(estrellas(datos, 60)).toBe(1);
    expect(estrellas(datos, 20)).toBe(0);
  });
});

describe("célula averiada", () => {
  it("el modelo completo de cada célula está bien, en los dos niveles", () => {
    for (const nivel of [1, 2])
      for (const tipo of datos.misiones.averiada.celulas) {
        const e = estadoCon(datos, tipo, unidadesModelo(datos, tipo, nivel), T, [], nivel);
        expect(calcularIndicador(datos, e, calcularBarras(datos, e, T)), `${tipo} nivel ${nivel}`).toBe("bien");
      }
  });

  it("en el nivel 2, a una célula averiada le puede faltar el retículo, el Golgi o los lisosomas", () => {
    let semilla = 3;
    const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    const vistos = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const { faltan, estado } = crearAveria(datos, 2, 0, T, azar);
      faltan.forEach((f) => vistos.add(f));
      const arreglada = reponer(datos, estado, faltan[0], T);
      expect(calcularIndicador(datos, arreglada, calcularBarras(datos, arreglada, T))).toBe("bien");
    }
    for (const id of ["reticulo", "golgi", "lisosomas"]) expect(vistos.has(id), id).toBe(true);
  });

  it("le falta un orgánulo que va en esa célula, y se nota", () => {
    let semilla = 0;
    const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 60; i++) {
      const { tipo, faltan, estado } = crearAveria(datos, 1, 0, T, azar);
      expect(faltan).toHaveLength(1);
      const id = faltan[0];
      expect(datos.organelos.find((o) => o.id === id)!.celulas).toContain(tipo);
      expect(unidades(estado, id)).toBe(0);
      // Al reponerlo, la célula vuelve a estar bien.
      const arreglada = reponer(datos, estado, id, T);
      expect(calcularIndicador(datos, arreglada, calcularBarras(datos, arreglada, T))).toBe("bien");
    }
  });

  it("con racha, a veces faltan dos distintos", () => {
    const azar = (() => {
      const v = [0.1, 0.2, 0.0, 0.9];
      let i = 0;
      return () => v[i++ % v.length];
    })();
    const { faltan } = crearAveria(datos, 1, datos.misiones.averiada.dosDesdeRacha, T, azar);
    expect(faltan).toHaveLength(2);
    expect(new Set(faltan).size).toBe(2);
  });
});
