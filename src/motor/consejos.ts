// Consejos según las barras: qué le falta a la célula y de qué orgánulo puede poner más.
// No sabe de biología: mira qué barras suben los orgánulos en los JSON.
import { barrasVisibles } from "./barras";
import { unidades, unidadesActivas, version } from "./reglas";
import { aMinuscula, rellenar, unirLista } from "./textos";
import type { Datos, EstadoCelula, Organulo } from "./tipos";

export type Gravedad = "peligro" | "debil";

/** Nombre en plural y en minúscula («aparatos de Golgi», «talleres»). */
export type NombrarPlural = (o: Organulo) => string;
export const pluralReal: NombrarPlural = (o) => aMinuscula(o.nombrePlural ?? o.nombre);

/** Cómo de baja está una barra (null si está bien). */
export function gravedad(datos: Datos, valor: number): Gravedad | null {
  const { peligroPorDebajoDe, debilPorDebajoDe } = datos.juego.indicador;
  return valor < peligroPorDebajoDe ? "peligro" : valor < debilPorDebajoDe ? "debil" : null;
}

/** Cómo se dice lo que falta en una barra baja («hay demasiada basura»). */
export function problemaDe(datos: Datos, barra: string, valor: number): string | null {
  const g = gravedad(datos, valor);
  const b = datos.juego.barras.find((x) => x.id === barra);
  return g && b?.siBaja ? b.siBaja[g] : null;
}

/**
 * Orgánulos de los que se puede poner más para subir una barra: ya hay alguno puesto,
 * todos funcionan (si están parados, poner más no arregla nada) y aún cabe otro.
 */
export function quePonerMas(datos: Datos, estado: EstadoCelula, barra: string, ahora: number): Organulo[] {
  return datos.organelos
    .filter((base) => base.celulas.includes(estado.tipoCelula) && base.nivel <= estado.nivel)
    .map((base) => version(datos, base.id, estado.tipoCelula, estado.nivel))
    .filter((o) => {
      const n = unidades(estado, o.id);
      return (o.barras[barra] ?? 0) > 0 && n > 0 && n < o.maxUnidades && unidadesActivas(datos, estado, o.id, ahora) === n;
    });
}

export interface Consejo {
  barra: string;
  gravedad: Gravedad;
  problema: string;
  organulos: Organulo[];
}

/** La barra visible más baja que tiene arreglo poniendo más de algo que ya está (o null). */
export function consejoBarras(datos: Datos, estado: EstadoCelula, valores: Record<string, number>, ahora: number): Consejo | null {
  const candidatas = barrasVisibles(datos, estado.tipoCelula, estado.nivel)
    .map((b) => ({ b, valor: valores[b.id] ?? 0 }))
    .sort((x, y) => x.valor - y.valor);
  for (const { b, valor } of candidatas) {
    const g = gravedad(datos, valor);
    const problema = problemaDe(datos, b.id, valor);
    if (!g || !problema) continue;
    const organulos = quePonerMas(datos, estado, b.id, ahora);
    if (organulos.length) return { barra: b.id, gravedad: g, problema, organulos };
  }
  return null;
}

/** «La célula está en peligro: hay demasiada basura. Añade más lisosomas.» */
export function mensajeConsejo(datos: Datos, c: Consejo, real: boolean, plural: NombrarPlural = pluralReal): string {
  const t = datos.juego.textos;
  const plantilla = c.gravedad === "peligro"
    ? (real ? t.barraPeligro : t.barraPeligroVista)
    : (real ? t.barraDebil : t.barraDebilVista);
  return rellenar(plantilla, { problema: c.problema, organulos: unirLista(c.organulos.map(plural)) });
}

/**
 * Mensaje al intentar poner una más cuando ya está el máximo: si lo que sube ese orgánulo
 * ya está bien, su «alMaximo» («No hace falta…»); si aún falta, que pruebe con otra cosa.
 * Devuelve null si no hay nada especial que decir (entonces vale el mensaje de siempre).
 */
export function mensajeMaximo(
  datos: Datos,
  o: Organulo,
  valores: Record<string, number>,
  opciones: { alMaximo?: string; real: boolean; plural?: NombrarPlural },
): string | null {
  const plural = opciones.plural ?? pluralReal;
  const baja = Object.keys(o.barras)
    .filter((b) => (o.barras[b] ?? 0) > 0)
    .map((b) => problemaDe(datos, b, valores[b] ?? 0))
    .find((p): p is string => !!p);
  if (baja)
    return rellenar(opciones.real ? datos.juego.textos.maximoFalta : datos.juego.textos.maximoFaltaVista, {
      nombre: plural(o),
      problema: baja,
    });
  return opciones.alMaximo ?? null;
}
