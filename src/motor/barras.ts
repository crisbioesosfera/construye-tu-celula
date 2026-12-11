import { buscarCelula, estaPuesto, unidades, unidadesActivas, version } from "./reglas";
import type { Barra, Datos, EstadoCelula, NivelIndicador } from "./tipos";

export type ValoresBarras = Record<string, number>;

/**
 * Barras que tienen sentido en esta célula y este nivel: las que algún orgánulo
 * de la célula puede subir. (P. ej. «Limpieza» no sale en la animal hasta el nivel 2.)
 */
export function barrasVisibles(datos: Datos, tipoCelula: string, nivel: number): Barra[] {
  const organelos = datos.organelos
    .filter((o) => o.nivel <= nivel && o.celulas.includes(tipoCelula))
    .map((o) => version(datos, o.id, tipoCelula, nivel));
  return datos.juego.barras.filter((b) => organelos.some((o) => (o.barras[b.id] ?? 0) > 0));
}

/** Suma lo que aporta cada unidad activa. Cada barra va de 0 a 100. */
export function calcularBarras(
  datos: Datos,
  estado: EstadoCelula,
  ahora: number,
  /** Lo que aporta el entorno (p. ej. en una misión, el alimento que llega de las hojas). */
  aportes: Record<string, number> = {},
): ValoresBarras {
  const visibles = barrasVisibles(datos, estado.tipoCelula, estado.nivel);
  const valores: ValoresBarras = Object.fromEntries(visibles.map((b) => [b.id, 0]));
  for (const base of datos.organelos) {
    const o = version(datos, base.id, estado.tipoCelula, estado.nivel);
    let activas = unidadesActivas(datos, estado, o.id, ahora);
    // Reservas: lo que aportaba cada unidad quitada se va gastando poco a poco.
    const reserva = o.alQuitar.reserva;
    if (reserva && !estado.rota) {
      for (const desde of estado.reservas[o.id] ?? []) {
        activas += Math.max(0, 1 - (ahora - desde) / 1000 / reserva);
      }
    }
    if (!activas) continue;
    for (const [barra, porUnidad] of Object.entries(o.barras)) {
      if (barra in valores) valores[barra] += porUnidad * activas;
    }
  }
  for (const [barra, extra] of Object.entries(aportes)) if (barra in valores) valores[barra] += extra;
  for (const b of Object.keys(valores)) valores[b] = Math.max(0, Math.min(100, valores[b]));
  return valores;
}

/** Resumen en tres niveles; manda la barra más baja. */
export function calcularIndicador(datos: Datos, estado: EstadoCelula, valores: ValoresBarras): NivelIndicador {
  const membrana = datos.organelos.find((o) => o.capa === "contorno");
  if (estado.rota || (membrana && !estaPuesto(estado, membrana.id))) return "sinCelula";
  const { peligroPorDebajoDe, debilPorDebajoDe } = datos.juego.indicador;
  const minimo = Math.min(...Object.values(valores));
  if (minimo < peligroPorDebajoDe) return "peligro";
  if (minimo < debilPorDebajoDe) return "debil";
  return "bien";
}

/** De «minimo» a 1: velocidad y viveza de color de la célula según la barra de ritmo. */
export function calcularRitmo(datos: Datos, valores: ValoresBarras): number {
  const { barra, minimo } = datos.juego.ritmo;
  return minimo + (1 - minimo) * ((valores[barra] ?? 100) / 100);
}

/** ¿La célula está arrugada? (le falta lo que la mantiene hinchada, p. ej. la vacuola) */
export function estaArrugada(datos: Datos, estado: EstadoCelula, ahora: number): boolean {
  const c = buscarCelula(datos, estado.tipoCelula);
  return !!c.hinchadaPor && unidadesActivas(datos, estado, c.hinchadaPor, ahora) === 0;
}

/** ¿Tiene la forma rígida de su tipo? (p. ej. poligonal cuando hay pared) */
export function tieneFormaRigida(datos: Datos, estado: EstadoCelula, ahora: number): boolean {
  const c = buscarCelula(datos, estado.tipoCelula);
  return !!c.formaRigida && unidadesActivas(datos, estado, c.formaRigida.laDa, ahora) > 0;
}

export { unidades };
