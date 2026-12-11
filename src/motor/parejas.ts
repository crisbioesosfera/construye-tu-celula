// Minijuego de parejas: unir cada orgánulo con su equivalente (edificio o máquina).
import type { Datos } from "./tipos";

/** Orgánulos del nivel que tienen equivalente en esa vista. */
export const conEquivalente = (datos: Datos, vista: string, nivel: number) =>
  datos.organelos.filter((o) => o.nivel <= nivel && datos.vistas.equivalencias[o.id]?.[vista]).map((o) => o.id);

function barajar<T>(lista: T[], azar: () => number): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Una ronda: unos cuantos orgánulos al azar, y sus equivalentes en otro orden. */
export function crearRonda(datos: Datos, vista: string, nivel: number, azar = Math.random) {
  const elegidos = barajar(conEquivalente(datos, vista, nivel), azar).slice(0, datos.vistas.parejas.porRonda);
  let derecha = barajar(elegidos, azar);
  // Que no salgan todas enfrente de su pareja.
  if (derecha.length > 1 && derecha.every((id, i) => id === elegidos[i])) derecha = [...derecha.slice(1), derecha[0]];
  return { izquierda: elegidos, derecha };
}

export function estrellasParejas(datos: Datos, fallos: number): number {
  const [tres, dos] = datos.vistas.parejas.estrellasSiFallos;
  return fallos <= tres ? 3 : fallos <= dos ? 2 : 1;
}
