// Comprueba que las piezas de organelos.json caben dentro de cada célula sin tocar
// la membrana y sin montarse unas sobre otras, con la célula llena del todo.
// Si se añaden orgánulos en una fase nueva, esta prueba avisa de cualquier solape.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AjustesVistas, Organulo, TipoCelula } from "../motor/tipos";
import { ANILLO, ANILLO_LISO, medidasDibujo } from "./dibujos/nombres";
import { BALANCEO, CENTRO, MEDIO_GROSOR_MEMBRANA, ARRUGADA, radioSeguro } from "./formaCelula";

const leer = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), "utf8"));
const organelos: Organulo[] = leer("organelos.json").organelos;
const celulas: TipoCelula[] = leer("celulas.json").celulas;
const vistas: AjustesVistas = leer("vistas.json");
const escalaPiezas: Record<string, number> = leer("juego.json").escalaPiezas ?? {};

/** Escala de las piezas en un nivel (como escalaPiezas en el motor). */
const escalaDe = (nivel: number) =>
  escalaPiezas[Math.max(0, ...Object.keys(escalaPiezas).map(Number).filter((k) => k <= nivel))] ?? 1;
const niveles = [...new Set(organelos.map((o) => o.nivel))].sort((a, b) => a - b);

/** Hueco mínimo que queremos ver entre pieza y pieza, o entre pieza y membrana. */
const AIRE = 6;

interface Elipse { nombre: string; id: string; x: number; y: number; rx: number; ry: number; giro: number; rodea?: string }

/** Las piezas de una célula llena en un nivel. En las vistas ciudad y fábrica, con su dibujo y sin girar. */
function piezasDe(celula: string, vista: string | undefined, nivel: number): Elipse[] {
  const escala = escalaDe(nivel);
  return organelos
    .filter((o) => o.capa === "pieza" && o.celulas.includes(celula) && o.nivel <= nivel)
    .flatMap((base) => {
      const o = { ...base, ...base.porCelula?.[celula] } as Organulo;
      const e = vista ? vistas.equivalencias[o.id]?.[vista] : undefined;
      const m = medidasDibujo[e ? (e.porCelula?.[celula]?.dibujo ?? e.dibujo) : o.dibujo];
      const t = (o.tamano ?? 1) * escala;
      // En la vista célula, lo que envuelve a otra pieza (el retículo) es un círculo a su alrededor.
      if (!vista && o.envuelve) {
        const c = { ...organelos.find((x) => x.id === o.envuelve!.organulo)!, ...organelos.find((x) => x.id === o.envuelve!.organulo)!.porCelula?.[celula] } as Organulo;
        const p = c.posiciones![0], s = (c.tamano ?? 1) * escala;
        if (o.envuelve.dibujo === "reticuloLisoAnillo") {
          // Banda de tubos por fuera del rugoso, en el lado contrario a su abertura: la probamos
          // como una fila de círculos a lo largo del arco.
          const haciaId = o.envuelve.orientarHacia ?? o.rutaHacia;
          const d = organelos.find((x) => x.id === haciaId);
          const sitios = d && d.celulas.includes(celula) && d.nivel <= nivel ? ({ ...d, ...d.porCelula?.[celula] } as Organulo).posiciones ?? [] : [];
          const cerca = sitios.reduce<{ x: number; y: number } | null>((m, q) => (!m || Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? q : m), null);
          const g = cerca ? Math.atan2(cerca.y - p.y, cerca.x - p.x) : 0;
          const rm = ((ANILLO_LISO.interior + ANILLO_LISO.exterior) / 2) * s, rr = ((ANILLO_LISO.exterior - ANILLO_LISO.interior) / 2) * s;
          const angs = Array.from({ length: 13 }, (_, i) => ANILLO_LISO.desde + ((ANILLO_LISO.hasta - ANILLO_LISO.desde) * i) / 12);
          return angs.map((a) => ({
            nombre: `${o.id} (alrededor de ${c.id}, ${Math.round(a)}°)`, id: o.id, giro: 0, rx: rr, ry: rr, rodea: c.id,
            x: p.x + Math.cos(g + (a * Math.PI) / 180) * rm, y: p.y + Math.sin(g + (a * Math.PI) / 180) * rm,
          }));
        }
        const r = ANILLO.exterior * s;
        return [{ nombre: `${o.id} (alrededor de ${c.id})`, id: o.id, x: p.x, y: p.y, giro: 0, rx: r, ry: r, rodea: c.id }];
      }
      return (o.posiciones ?? []).slice(0, o.maxUnidades).map((p, i) => ({
        nombre: `${o.id} nº${i + 1}`, id: o.id, x: p.x, y: p.y, giro: e ? 0 : p.giro ?? 0, rx: m.rx * t, ry: m.ry * t,
      }));
    });
}

/** Puntos del borde de la elipse girada y agrandada «m» píxeles (y acercada al centro si se encoge). */
function borde(e: Elipse, m: number, escala = 1) {
  const g = (e.giro * Math.PI) / 180;
  const cx = CENTRO.x + (e.x - CENTRO.x) * escala, cy = CENTRO.y + (e.y - CENTRO.y) * escala;
  return Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const ex = Math.cos(a) * (e.rx + m), ey = Math.sin(a) * (e.ry + m);
    return [cx + ex * Math.cos(g) - ey * Math.sin(g), cy + ex * Math.sin(g) + ey * Math.cos(g)];
  });
}

function dentroDe(px: number, py: number, e: Elipse, m: number) {
  const g = (-e.giro * Math.PI) / 180;
  const dx = px - e.x, dy = py - e.y;
  const x = dx * Math.cos(g) - dy * Math.sin(g), y = dx * Math.sin(g) + dy * Math.cos(g);
  return (x / (e.rx + m)) ** 2 + (y / (e.ry + m)) ** 2 <= 1;
}

function cabe(e: Elipse, c: TipoCelula, arrugada: boolean) {
  const margen = BALANCEO + MEDIO_GROSOR_MEMBRANA + AIRE;
  return borde(e, margen, arrugada ? ARRUGADA.escala : 1).every(([x, y]) => {
    const a = Math.atan2(y - CENTRO.y, x - CENTRO.x);
    return Math.hypot(x - CENTRO.x, y - CENTRO.y) <= radioSeguro(a, c.formaRigida?.forma, arrugada);
  });
}

const casos = niveles.flatMap((n) =>
  celulas.flatMap((c) => [
    [`${c.id}, nivel ${n}`, c, undefined, n] as const,
    ...vistas.vistas.slice(1).map((v) => [`${c.id}, nivel ${n} (vista ${v.id})`, c, v.id, n] as const),
  ]),
);

describe.each(casos)("posiciones en la célula %s", (_, c, vista, nivel) => {
  const piezas = piezasDe(c.id, vista, nivel);

  it("ninguna toca la membrana (tenga o no pared)", () => {
    expect(piezas.filter((p) => !cabe(p, c, false)).map((p) => p.nombre)).toEqual([]);
  });

  if (c.hinchadaPor) {
    it("ninguna toca la membrana cuando se arruga (sin lo que la hincha)", () => {
      const quedan = piezas.filter((p) => p.id !== c.hinchadaPor);
      expect(quedan.filter((p) => !cabe(p, c, true)).map((p) => p.nombre)).toEqual([]);
    });
  }

  it("ninguna se monta sobre otra", () => {
    const m = BALANCEO + AIRE / 2;
    const solapes: string[] = [];
    piezas.forEach((a, i) =>
      piezas.slice(i + 1).forEach((b) => {
        if (a.rodea === b.id || b.rodea === a.id) return; // el anillo rodea a esa pieza a propósito
        if (a.rodea && a.rodea === b.rodea) return; // los dos anillos del retículo van pegados a propósito
        const choca = borde(a, m).some(([x, y]) => dentroDe(x, y, b, m)) || borde(b, m).some(([x, y]) => dentroDe(x, y, a, m));
        if (choca) solapes.push(`${a.nombre} con ${b.nombre}`);
      }),
    );
    expect(solapes).toEqual([]);
  });
});
