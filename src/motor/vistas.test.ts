// Pruebas de las vistas ciudad y fábrica y del minijuego de parejas, con los JSON reales.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conEquivalente, crearRonda, estrellasParejas } from "./parejas";
import type { Datos } from "./tipos";
import { aspecto, buscarVista, enOtrasVistas, equivalente } from "./vistas";

const leer = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), "utf8"));
const datos: Datos = {
  organelos: leer("organelos.json").organelos,
  celulas: leer("celulas.json").celulas,
  errores: leer("errores.json").errores,
  juego: leer("juego.json"),
  misiones: leer("misiones.json"),
  vistas: leer("vistas.json"),
};
const otras = datos.vistas.vistas.slice(1).map((v) => v.id);

describe("vistas", () => {
  it("en la vista real se ve el orgánulo; en las otras, su equivalente", () => {
    expect(aspecto(datos, "mitocondrias", "celula", "animal")).toMatchObject({ nombre: "Mitocondrias", real: true });
    expect(aspecto(datos, "mitocondrias", "ciudad", "animal")).toMatchObject({ nombre: "Centrales eléctricas", real: false });
    expect(equivalente(datos, "mitocondrias", "celula")).toBeNull();
  });

  it("la bacteria es un pueblo y un taller", () => {
    expect(buscarVista(datos, "ciudad", "bacteria").nombre).toBe("Pueblo");
    expect(buscarVista(datos, "ciudad", "animal").nombre).toBe("Ciudad");
    expect(buscarVista(datos, "fabrica", "bacteria").nombre).toBe("Taller");
  });

  it("dentro de cada vista no hay dos nombres iguales (las parejas no pueden ser ambiguas)", () => {
    for (const v of otras) {
      const nombres = datos.organelos.map((o) => aspecto(datos, o.id, v, o.celulas[0]).nombre);
      expect(new Set(nombres).size).toBe(nombres.length);
    }
  });

  it("el tooltip enseña las otras dos vistas", () => {
    expect(enOtrasVistas(datos, "nucleo", "ciudad", "animal")).toBe("🔬 Núcleo · 🏭 Despacho de dirección");
  });
});

describe("parejas", () => {
  it("cada ronda tiene orgánulos distintos y las mismas parejas a los dos lados", () => {
    let semilla = 1;
    const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    for (const v of otras) {
      for (let i = 0; i < 30; i++) {
        const { izquierda, derecha } = crearRonda(datos, v, 1, azar);
        expect(izquierda).toHaveLength(Math.min(datos.vistas.parejas.porRonda, conEquivalente(datos, v, 1).length));
        expect(new Set(izquierda).size).toBe(izquierda.length);
        expect([...derecha].sort()).toEqual([...izquierda].sort());
        expect(derecha.every((id, j) => id === izquierda[j])).toBe(false);
      }
    }
  });

  it("estrellas según los fallos", () => {
    expect(estrellasParejas(datos, 0)).toBe(3);
    expect(estrellasParejas(datos, 2)).toBe(2);
    expect(estrellasParejas(datos, 5)).toBe(1);
  });
});
