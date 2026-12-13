// Pruebas del motor con los JSON reales: si alguien cambia los datos y rompe
// una regla básica, «npm test» lo avisa.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validarDatos } from "../datos/validar";
import { deshacerParadas, estadoInicial, poner, quitar } from "./acciones";
import { barrasVisibles, calcularBarras, calcularIndicador, estaArrugada, tieneFormaRigida } from "./barras";
import { consejoBarras, mensajeConsejo, mensajeMaximo } from "./consejos";
import { comprobarColocacion, necesarioQueFalta, situacionUnidad, unidadesActivas, version } from "./reglas";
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

const T0 = 1_000_000;

/** Pone varios orgánulos seguidos y falla si alguno se rechaza. */
function montar(ids: string[], tipo = "animal", ahora = T0, estado = estadoInicial(datos, T0, [], tipo)): EstadoCelula {
  for (const id of ids) {
    const r = poner(datos, estado, id, ahora);
    if (!r.ok) throw new Error(`No se pudo poner ${id}: ${r.mensaje}`);
    estado = r.estado;
  }
  return estado;
}

const completa = [
  "membrana", "citoplasma", "nucleo",
  ...Array(5).fill("ribosomas"),
  ...Array(5).fill("mitocondrias"),
];

describe("datos", () => {
  it("los JSON no tienen errores", () => {
    expect(validarDatos(datos)).toEqual([]);
  });
});

describe("colocación", () => {
  it("al empezar solo se puede poner la membrana", () => {
    const e = estadoInicial(datos, T0);
    const libres = datos.organelos.filter((o) => !comprobarColocacion(datos, e, o.id)).map((o) => o.id);
    expect(libres).toEqual(["membrana"]);
  });

  it("explica qué requisito falta", () => {
    const r = poner(datos, montar(["membrana"]), "nucleo", T0);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toBe("Primero necesitas el citoplasma: los orgánulos tienen que flotar en algo.");
  });

  it("respeta el máximo de unidades", () => {
    const e = montar(["membrana", "citoplasma", ...Array(5).fill("mitocondrias")]);
    const r = poner(datos, e, "mitocondrias", T0);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toContain("máximo de mitocondrias");
  });

  it("rechaza orgánulos que no son de este tipo de célula", () => {
    const e = { ...montar(["membrana", "citoplasma"]), tipoCelula: "bacteria" };
    expect(comprobarColocacion(datos, e, "nucleo")?.motivo).toBe("celulaIncorrecta");
  });
});

describe("barras", () => {
  it("la célula completa está viva y en forma", () => {
    const e = montar(completa);
    const b = calcularBarras(datos, e, T0);
    expect(b).toEqual({ integridad: 100, control: 100, energia: 100, alimento: 100, produccion: 100 });
    expect(calcularIndicador(datos, e, b)).toBe("bien");
  });

  it("sin célula no hay indicador de salud", () => {
    const e = estadoInicial(datos, T0);
    expect(calcularIndicador(datos, e, calcularBarras(datos, e, T0))).toBe("sinCelula");
  });

  it("más mitocondrias, más energía", () => {
    const e = montar(["membrana", "citoplasma", "nucleo", "mitocondrias", "mitocondrias"]);
    expect(calcularBarras(datos, e, T0).energia).toBe(40);
  });
});

describe("al quitar", () => {
  it("sin membrana la célula se rompe y se vacía", () => {
    const r = quitar(datos, montar(completa), "membrana", T0);
    expect(r.rompe).toBe(true);
    expect(r.estado.unidades).toEqual({});
    expect(r.estado.rota?.unidades.nucleo).toBe(1);
  });

  it("sin citoplasma los demás se apagan pero no desaparecen, y vuelven al reponerlo", () => {
    const e = montar(completa);
    const sin = quitar(datos, e, "citoplasma", T0);
    expect(sin.estado.unidades.mitocondrias).toBe(5);
    expect(unidadesActivas(datos, sin.estado, "mitocondrias", T0)).toBe(0);
    expect(situacionUnidad(datos, sin.estado, "nucleo", 0, T0)).toBe("apagado");
    expect(sin.mensaje).toContain("Se apagan el núcleo, los ribosomas y las mitocondrias");

    const otraVez = poner(datos, sin.estado, "citoplasma", T0);
    expect(otraVez.ok && unidadesActivas(datos, otraVez.estado, "mitocondrias", T0)).toBe(5);
    expect(otraVez.mensaje).toContain("vuelve a funcionar");
  });

  it("sin núcleo todo funciona unos segundos y luego se va parando", () => {
    const e = montar(completa);
    const sin = quitar(datos, e, "nucleo", T0).estado;
    const s = (segundos: number) => T0 + segundos * 1000;
    expect(calcularBarras(datos, sin, s(1)).energia).toBe(100);
    expect(calcularBarras(datos, sin, s(6)).energia).toBeLessThan(100);
    expect(calcularBarras(datos, sin, s(6)).energia).toBeGreaterThan(0);
    expect(calcularBarras(datos, sin, s(30))).toMatchObject({ energia: 0, produccion: 0, control: 0 });
    expect(situacionUnidad(datos, sin, "mitocondrias", 0, s(30))).toBe("parado");

    // Al reponer el núcleo vuelven a funcionar.
    const r = poner(datos, sin, "nucleo", s(30));
    expect(r.ok && calcularBarras(datos, r.estado, s(30)).energia).toBe(100);
  });

  it("si se ponen mitocondrias antes que el núcleo, se paran por falta de instrucciones", () => {
    const e = montar(["membrana", "citoplasma", "mitocondrias"]);
    expect(unidadesActivas(datos, e, "mitocondrias", T0 + 1000)).toBe(1);
    expect(unidadesActivas(datos, e, "mitocondrias", T0 + 20_000)).toBe(0);
  });

  it("quitar una de varias unidades lo dice, sin números", () => {
    const e = montar(["membrana", "citoplasma", "mitocondrias", "mitocondrias"]);
    expect(quitar(datos, e, "mitocondrias", T0).mensaje).toBe("Has quitado una unidad de mitocondrias.");
  });
});

const veces = (n: number, id: string) => Array(n).fill(id);
const vegetalCompleta = [
  "membrana", "pared", "citoplasma", "nucleo", "vacuola",
  ...veces(5, "cloroplastos"), ...veces(3, "mitocondrias"), ...veces(3, "ribosomas"),
];
const bacteriaCompleta = ["membrana", "pared", "citoplasma", "adnLibre", ...veces(5, "ribosomas")];

describe("célula vegetal", () => {
  it("completa está viva y en forma, con la barra de limpieza", () => {
    const e = montar(vegetalCompleta, "vegetal");
    const b = calcularBarras(datos, e, T0);
    expect(b).toEqual({ integridad: 100, control: 100, energia: 100, alimento: 100, produccion: 100, limpieza: 100 });
    expect(calcularIndicador(datos, e, b)).toBe("bien");
  });

  it("la animal no tiene barra de limpieza en el nivel 1", () => {
    expect(barrasVisibles(datos, "animal", 1).map((b) => b.id)).not.toContain("limpieza");
  });

  it("sin pared es menos resistente y no tiene forma rígida", () => {
    const e = montar(vegetalCompleta.filter((id) => id !== "pared"), "vegetal");
    expect(calcularBarras(datos, e, T0).integridad).toBe(70);
    expect(tieneFormaRigida(datos, e, T0)).toBe(false);
    expect(tieneFormaRigida(datos, montar(vegetalCompleta, "vegetal"), T0)).toBe(true);
  });

  it("sin vacuola se arruga", () => {
    const e = montar(vegetalCompleta, "vegetal");
    expect(estaArrugada(datos, e, T0)).toBe(false);
    expect(estaArrugada(datos, quitar(datos, e, "vacuola", T0).estado, T0)).toBe(true);
  });

  it("el alimento de los cloroplastos se gasta poco a poco al quitarlos", () => {
    let e = montar(vegetalCompleta, "vegetal");
    for (let i = 0; i < 5; i++) e = quitar(datos, e, "cloroplastos", T0).estado;
    const alimento = (s: number) => calcularBarras(datos, e, T0 + s * 1000).alimento;
    expect(alimento(0)).toBe(100);
    expect(alimento(6)).toBeCloseTo(50);
    expect(alimento(13)).toBe(0);
  });

  it("trampa: quitar las mitocondrias porque ya hay cloroplastos", () => {
    let e = montar(vegetalCompleta, "vegetal");
    let r = quitar(datos, e, "mitocondrias", T0);
    for (let i = 0; i < 2; i++) r = quitar(datos, (e = r.estado), "mitocondrias", T0);
    expect(r.mensaje).toContain("Las plantas también necesitan mitocondrias");
    expect(calcularBarras(datos, r.estado, T0).energia).toBe(0);
  });

  it("rechaza el ADN libre con su explicación", () => {
    const r = poner(datos, montar(["membrana", "citoplasma"], "vegetal"), "adnLibre", T0);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toContain("dentro del núcleo");
  });
});

describe("célula animal: errores típicos", () => {
  it("rechaza el cloroplasto con el mensaje de errores.json", () => {
    const r = poner(datos, montar(["membrana", "citoplasma"]), "cloroplastos", T0);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toBe("Las células animales no hacen la fotosíntesis. Su alimento llega desde fuera.");
  });

  it("rechaza la pared", () => {
    expect(poner(datos, montar(["membrana"]), "pared", T0).mensaje).toContain("no tienen pared");
  });

  it("el candado va antes que el rechazo (no delata lo que no va en la célula)", () => {
    expect(comprobarColocacion(datos, montar(["membrana"]), "cloroplastos")?.motivo).toBe("requisito");
  });
});

describe("bacteria", () => {
  it("completa está viva y en forma: su membrana da energía y su ADN, instrucciones", () => {
    const e = montar(bacteriaCompleta, "bacteria");
    const b = calcularBarras(datos, e, T0 + 30_000);
    expect(b).toEqual({ integridad: 100, control: 100, energia: 100, alimento: 100, produccion: 100 });
    expect(calcularIndicador(datos, e, b)).toBe("bien");
  });

  it("los ribosomas funcionan con el ADN libre, sin núcleo", () => {
    const e = montar(bacteriaCompleta, "bacteria");
    expect(unidadesActivas(datos, e, "ribosomas", T0 + 30_000)).toBe(5);
  });

  it("sin ADN, los ribosomas se paran y avisa del ADN (no del núcleo)", () => {
    const e = quitar(datos, montar(bacteriaCompleta, "bacteria"), "adnLibre", T0).estado;
    expect(unidadesActivas(datos, e, "ribosomas", T0 + 30_000)).toBe(0);
    expect(necesarioQueFalta(datos, e)?.id).toBe("adnLibre");
  });

  it("rechaza núcleo, mitocondrias y cloroplastos", () => {
    const e = montar(["membrana", "citoplasma"], "bacteria");
    expect(poner(datos, e, "nucleo", T0).mensaje).toContain("no tienen núcleo");
    expect(poner(datos, e, "mitocondrias", T0).mensaje).toContain("sin orgánulos con membrana");
    expect(poner(datos, e, "cloroplastos", T0).mensaje).toContain("no tienen cloroplastos");
  });
});

describe("nivel 2", () => {
  const nivel2 = (tipo: string) => estadoInicial(datos, T0, [], tipo, 2);

  it("el retículo necesita núcleo y ribosomas; el Golgi, el retículo; los lisosomas, el Golgi", () => {
    const e = montar(["membrana", "citoplasma", "nucleo"], "animal", T0, nivel2("animal"));
    expect(comprobarColocacion(datos, e, "reticulo")).toMatchObject({ motivo: "requisito" });
    const conRibo = montar(["ribosomas", "reticulo", "golgi", "lisosomas"], "animal", T0, e);
    expect(unidadesActivas(datos, conRibo, "lisosomas", T0)).toBe(1);
  });

  it("sin Golgi, la Producción se queda en «débil»; con él, llega a «bien»", () => {
    const base = ["membrana", "citoplasma", "nucleo", ...Array(5).fill("ribosomas"), ...Array(5).fill("mitocondrias"), "reticulo"];
    const sinGolgi = montar(base, "animal", T0, nivel2("animal"));
    const p = calcularBarras(datos, sinGolgi, T0).produccion;
    expect(p).toBeGreaterThanOrEqual(25);
    expect(p).toBeLessThan(60);
    const conGolgi = montar(["golgi", "golgi"], "animal", T0, sinGolgi);
    expect(calcularBarras(datos, conGolgi, T0).produccion).toBe(100);
  });

  it("en el nivel 2 la célula animal tiene barra de Limpieza (la suben los lisosomas)", () => {
    expect(barrasVisibles(datos, "animal", 1).map((b) => b.id)).not.toContain("limpieza");
    expect(barrasVisibles(datos, "animal", 2).map((b) => b.id)).toContain("limpieza");
  });

  it("la bacteria no cambia en el nivel 2", () => {
    const b = montar(["membrana", "citoplasma", "adnLibre", ...Array(5).fill("ribosomas")], "bacteria", T0, nivel2("bacteria"));
    expect(calcularBarras(datos, b, T0).produccion).toBe(100);
  });

  it("los lisosomas no van en la vegetal ni el Golgi en la bacteria", () => {
    const vegetal = montar(["membrana", "pared", "citoplasma", "nucleo", "ribosomas", "reticulo", "golgi"], "vegetal", T0, nivel2("vegetal"));
    expect(comprobarColocacion(datos, vegetal, "lisosomas")).toMatchObject({ motivo: "celulaIncorrecta" });
    const bacteria = montar(["membrana", "citoplasma", "adnLibre", "ribosomas"], "bacteria", T0, nivel2("bacteria"));
    expect(comprobarColocacion(datos, bacteria, "reticulo")).toMatchObject({ motivo: "celulaIncorrecta" });
  });
});

describe("orgánulos parados que se deshacen", () => {
  const conTodo = () => montar(["membrana", "citoplasma", "nucleo", ...Array(5).fill("ribosomas"), ...Array(3).fill("mitocondrias")], "animal", T0);
  const sinNucleo = () => quitar(datos, conTodo(), "nucleo", T0).estado;
  const espera = datos.juego.paradas.segundosHastaDeshacerse!;

  it("mientras parpadean siguen ahí; al rato se deshacen de una en una", () => {
    let e = sinNucleo();
    // Recién parada la primera, aún no se deshace nada.
    expect(deshacerParadas(datos, e, T0 + 6000).deshechos).toEqual([]);
    // Mucho después, todos los ribosomas y las mitocondrias se han deshecho.
    for (let s = 1; s <= 60; s++) e = deshacerParadas(datos, e, T0 + s * 1000).estado;
    expect(e.unidades.ribosomas).toBeUndefined();
    expect(e.unidades.mitocondrias).toBeUndefined();
    expect(e.unidades.citoplasma).toBe(1);
  });

  it("al deshacerse una unidad, las que funcionaban no se paran antes de tiempo", () => {
    let e = sinNucleo();
    let activasAntes = 5;
    for (let s = 1; s <= 30; s++) {
      const ahora = T0 + s * 1000;
      const conParadas = unidadesActivas(datos, e, "ribosomas", ahora);
      e = deshacerParadas(datos, e, ahora).estado;
      // Deshacer solo quita unidades paradas: las activas son las mismas.
      expect(unidadesActivas(datos, e, "ribosomas", ahora)).toBe(conParadas);
      expect(conParadas).toBeLessThanOrEqual(activasAntes);
      activasAntes = conParadas;
    }
  });

  it("si vuelve el núcleo antes de tiempo, no se deshace nada más", () => {
    let e = deshacerParadas(datos, sinNucleo(), T0 + (5 + espera) * 1000).estado;
    const quedan = e.unidades.ribosomas;
    const r = poner(datos, e, "nucleo", T0 + 12_000);
    if (!r.ok) throw new Error(r.mensaje);
    const luego = deshacerParadas(datos, r.estado, T0 + 120_000).estado;
    expect(luego.unidades.ribosomas).toBe(quedan);
    expect(unidadesActivas(datos, luego, "ribosomas", T0 + 120_000)).toBe(quedan);
  });
});

describe("consejos: «Añade más…» y «No hace falta más…»", () => {
  const nivel2 = estadoInicial(datos, T0, [], "animal", 2);
  const base = ["membrana", "citoplasma", "nucleo", ...Array(5).fill("ribosomas"), ...Array(5).fill("mitocondrias"), "reticulo", "golgi", "golgi"];

  it("con un solo lisosoma, aconseja añadir más lisosomas", () => {
    const e = montar([...base, "lisosomas"], "animal", T0, nivel2);
    const c = consejoBarras(datos, e, calcularBarras(datos, e, T0), T0);
    expect(c?.barra).toBe("limpieza");
    expect(mensajeConsejo(datos, c!, true)).toContain("Añade más lisosomas");
  });

  it("sin ningún lisosoma no da la pista (solo aconseja más de lo que ya está)", () => {
    const e = montar(base, "animal", T0, nivel2);
    expect(consejoBarras(datos, e, calcularBarras(datos, e, T0), T0)).toBeNull();
  });

  it("al máximo y con la barra bien: «No hace falta añadir más…»", () => {
    const e = montar([...base, ...Array(4).fill("lisosomas")], "animal", T0, nivel2);
    const o = datos.organelos.find((x) => x.id === "lisosomas")!;
    expect(mensajeMaximo(datos, o, calcularBarras(datos, e, T0), { alMaximo: o.alMaximo, real: true })).toBe(o.alMaximo);
  });

  it("al máximo pero aún falta: que pruebe con otro orgánulo", () => {
    const e = montar(["membrana", "citoplasma", "nucleo", ...Array(5).fill("ribosomas")], "animal", T0, nivel2);
    const o = version(datos, "ribosomas", "animal", 2);
    const m = mensajeMaximo(datos, o, calcularBarras(datos, e, T0), { alMaximo: o.alMaximo, real: true });
    expect(m).toContain("prueba con otro orgánulo");
    expect(m).toContain("ribosomas");
  });
});
