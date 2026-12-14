// La construcción guiada tiene que poder hacerse entera con los JSON reales: cada paso
// se puede poner (sus requisitos ya están) y al acabar cada nivel la célula está bien.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { poner } from "./acciones";
import { calcularBarras, calcularIndicador } from "./barras";
import { alPaso, cuantosPide, estadoGuiado, pasoHecho, pasosDe } from "./guiada";
import { validarDatos } from "../datos/validar";
import type { Datos } from "./tipos";

const leer = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), "utf8"));
const datos: Datos = {
  organelos: leer("organelos.json").organelos,
  celulas: leer("celulas.json").celulas,
  errores: leer("errores.json").errores,
  juego: leer("juego.json"),
  misiones: leer("misiones.json"),
  vistas: leer("vistas.json"),
  guiada: leer("guiada.json"),
};

describe("construcción guiada", () => {
  it("guiada.json no tiene errores", () => {
    expect(validarDatos(datos).filter((e) => e.startsWith("guiada"))).toEqual([]);
  });

  describe.each(Object.keys(datos.guiada!.celulas))("célula %s", (tipo) => {
    it("se puede hacer entera y cada nivel acaba con la célula bien", () => {
      const pasos = pasosDe(datos, tipo);
      let t = 1_000_000;
      let e = estadoGuiado(datos, tipo, 0, t);
      pasos.forEach((p, i) => {
        e = alPaso(datos, e, tipo, i);
        while (!pasoHecho(e, p)) {
          const r = poner(datos, e, p.organulo, (t += 1000));
          expect(r.ok, `paso ${i + 1} (${p.organulo}): ${r.ok ? "" : r.mensaje}`).toBe(true);
          if (r.ok) e = r.estado;
        }
        const finDeNivel = i === pasos.length - 1 || pasos[i + 1].nivel !== p.nivel;
        if (finDeNivel) {
          const despues = t + 30_000; // un rato después: nada se ha parado
          expect(calcularIndicador(datos, e, calcularBarras(datos, e, despues)), `al acabar el nivel ${p.nivel}`).toBe("bien");
        }
      });
    });

    it("se puede retomar a mitad", () => {
      const pasos = pasosDe(datos, tipo);
      const e = estadoGuiado(datos, tipo, 3, 0);
      pasos.slice(0, 3).forEach((p) => expect(e.unidades[p.organulo]).toBeGreaterThanOrEqual(cuantosPide(p)));
    });
  });
});
