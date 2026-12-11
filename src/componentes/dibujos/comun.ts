// Lo que comparten todos los dibujos: tinta, grosor del contorno y ajuste de tonos.
export interface PropsDibujo {
  color: string;
}

export const TINTA = "#14213D";
export const BORDE = 6;

/** Aclara u oscurece un color #rrggbb (cantidad de -1 a 1). */
export function tono(hex: string, cantidad: number): string {
  const n = parseInt(hex.slice(1), 16);
  const canal = (c: number) =>
    Math.round(cantidad >= 0 ? c + (255 - c) * cantidad : c * (1 + cantidad));
  const r = canal((n >> 16) & 255), g = canal((n >> 8) & 255), b = canal(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
