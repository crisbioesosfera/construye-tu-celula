// Vistas ciudad y fábrica: cada parte de la célula tiene un «equivalente» en vistas.json.
// El motor no sabe qué es un ayuntamiento: solo busca lo que dicen los datos.
import { version } from "./reglas";
import type { Articulo, Datos, Equivalente, Organulo, Vista } from "./tipos";

/** La vista «de verdad» (la célula) es la primera de vistas.json. */
export const vistaReal = (datos: Datos) => datos.vistas.vistas[0].id;
export const esVistaReal = (datos: Datos, vista: string) => vista === vistaReal(datos);

/** Una vista, con su nombre e icono para este tipo de célula (p. ej. «Pueblo» en la bacteria). */
export function buscarVista(datos: Datos, id: string, tipoCelula?: string): Vista {
  const v = datos.vistas.vistas.find((x) => x.id === id) ?? datos.vistas.vistas[0];
  const cambio = tipoCelula ? v.porCelula?.[tipoCelula] : undefined;
  return cambio ? { ...v, ...cambio } : v;
}

/** Equivalente de un orgánulo en una vista (null en la vista real o si no lo hay). */
/** Las puertas del borde de un orgánulo (transportadores, aduanas, barreras…) en una vista. */
export function puertasEn(datos: Datos, organulo: Organulo, vista: string, tipoCelula?: string) {
  if (!organulo.puertas) return null;
  const e = esVistaReal(datos, vista) ? null : equivalente(datos, organulo.id, vista, tipoCelula);
  return { ...organulo.puertas, ...e?.puertas, cuantas: organulo.puertas.cuantas ?? 1 };
}

export function equivalente(datos: Datos, organulo: string, vista: string, tipoCelula?: string): Equivalente | null {
  const e = datos.vistas.equivalencias[organulo]?.[vista];
  if (!e) return null;
  const cambio = tipoCelula ? e.porCelula?.[tipoCelula] : undefined;
  return cambio ? { ...e, ...cambio } : e;
}

/** Cómo se ve y se llama un orgánulo en una vista: el equivalente o, si no hay, el propio orgánulo. */
export interface Aspecto {
  id: string;
  articulo: Articulo;
  nombre: string;
  dibujo: string;
  color: string;
  texto: string;
  /** Símil de la vista (construcción guiada), si lo hay. */
  simil?: string;
  /** true si es el orgánulo de verdad (en la vista real, o porque no tiene equivalente). */
  real: boolean;
}

export function aspecto(datos: Datos, organulo: string, vista: string, tipoCelula: string): Aspecto {
  const o = version(datos, organulo, tipoCelula);
  const e = equivalente(datos, organulo, vista, tipoCelula);
  if (!e) return { id: o.id, articulo: o.articulo, nombre: o.nombre, dibujo: o.dibujo, color: o.color, texto: o.texto, real: true };
  return { id: o.id, articulo: e.articulo, nombre: e.nombre, dibujo: e.dibujo, color: e.color, texto: e.texto, simil: e.simil, real: false };
}

/** Las otras vistas de un orgánulo («🔬 Mitocondrias · 🏭 Generadores»), para tooltips. */
export function enOtrasVistas(datos: Datos, organulo: string, vista: string, tipoCelula: string): string {
  return datos.vistas.vistas
    .filter((v) => v.id !== vista)
    .map((v) => `${buscarVista(datos, v.id, tipoCelula).icono} ${aspecto(datos, organulo, v.id, tipoCelula).nombre}`)
    .join(" · ");
}
