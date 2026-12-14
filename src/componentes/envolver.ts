// Piezas que, en la vista célula, se dibujan alrededor de otra (el retículo rodea el núcleo).
import type { Organulo } from "../motor/tipos";

/** ¿Es la versión en anillo de una pieza (ya colocada alrededor de otra)? */
export const esAnillo = (o: Organulo) => !!o.envuelve && o.dibujo === o.envuelve.dibujo;

/**
 * Si «o» envuelve a otro orgánulo que está puesto, devuelve una copia colocada en su centro,
 * con su tamaño, el dibujo en anillo y la abertura girada hacia el destino más cercano
 * (su «rutaHacia», si está puesto). Si no, null (se dibuja en su sitio de siempre).
 */
export function envolver(o: Organulo, organelos: Organulo[], unidades: Record<string, number>): Organulo | null {
  if (!o.envuelve) return null;
  const centro = organelos.find((x) => x.id === o.envuelve!.organulo);
  const p = centro?.posiciones?.[0];
  if (!centro || !p || !(unidades[centro.id] > 0)) return null;
  const haciaId = o.envuelve.orientarHacia ?? o.rutaHacia;
  const destino = haciaId ? organelos.find((x) => x.id === haciaId) : undefined;
  const sitios = (destino?.posiciones ?? []).slice(0, unidades[destino?.id ?? ""] ?? 0);
  const cerca = sitios.reduce<{ x: number; y: number } | null>(
    (m, s) => (!m || Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? s : m),
    null,
  );
  const giro = cerca ? (Math.atan2(cerca.y - p.y, cerca.x - p.x) * 180) / Math.PI : 0;
  return { ...o, dibujo: o.envuelve.dibujo, tamano: centro.tamano ?? 1, maxUnidades: 1, posiciones: [{ x: p.x, y: p.y, giro }] };
}
