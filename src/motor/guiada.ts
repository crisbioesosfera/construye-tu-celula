// Construcción guiada: el juego va pidiendo los orgánulos uno a uno (guiada.json).
// Como el resto del motor, no sabe biología: solo sigue la lista de pasos.
import { cambiarNivel } from "./acciones";
import { estadoCon } from "./misiones";
import { unidades } from "./reglas";
import type { Datos, EstadoCelula, PasoGuiado } from "./tipos";

export const pasosDe = (datos: Datos, tipo: string): PasoGuiado[] => datos.guiada?.celulas[tipo]?.pasos ?? [];

/** Unidades que pide un paso. */
export const cuantosPide = (p: PasoGuiado) => p.cuantos ?? 1;

/** ¿Está hecho el paso? (hay al menos las unidades que pide) */
export const pasoHecho = (estado: EstadoCelula, p: PasoGuiado) => unidades(estado, p.organulo) >= cuantosPide(p);

/** Nivel en el que se juega el paso «i» (tras el último, el del último). */
export function nivelDelPaso(datos: Datos, tipo: string, i: number): number {
  const pasos = pasosDe(datos, tipo);
  return pasos[Math.min(i, pasos.length - 1)]?.nivel ?? datos.juego.nivelInicial;
}

/** Célula con todo lo pedido en los pasos anteriores a «i» (para retomar la guía donde se dejó). */
export function estadoGuiado(datos: Datos, tipo: string, i: number, ahora: number, descubiertos: string[] = []): EstadoCelula {
  const hechas: Record<string, number> = {};
  for (const p of pasosDe(datos, tipo).slice(0, i)) hechas[p.organulo] = Math.max(hechas[p.organulo] ?? 0, cuantosPide(p));
  const e = estadoCon(datos, tipo, hechas, ahora, descubiertos, nivelDelPaso(datos, tipo, i));
  return i === 0 ? { ...e, colocadoEn: {} } : e;
}

/** Al pasar al paso «i»: si cambia de nivel, la célula sube con todo lo que tiene. */
export function alPaso(datos: Datos, estado: EstadoCelula, tipo: string, i: number): EstadoCelula {
  const n = nivelDelPaso(datos, tipo, i);
  return n === estado.nivel ? estado : cambiarNivel(datos, estado, n);
}
