// Pitidos de aviso hechos con el navegador (Web Audio): sin archivos de sonido que descargar.

/** Cada nota: [frecuencia en Hz (0 = silencio), duración en segundos]. */
type Patron = [number, number][];

export const SONIDOS = {
  /** Algo va mal (barra baja, un orgánulo parado): dos pitidos suaves. */
  aviso: [[740, 0.13], [0, 0.07], [740, 0.13]],
  /** Peligro de verdad (se deshace algo, la célula se rompe): tres pitidos que bajan. */
  peligro: [[880, 0.12], [0, 0.05], [740, 0.12], [0, 0.05], [587, 0.22]],
} satisfies Record<string, Patron>;

export type Sonido = keyof typeof SONIDOS;

let contexto: AudioContext | null = null;

export function sonar(sonido: Sonido, volumen = 0.18) {
  try {
    contexto ??= new AudioContext();
    if (contexto.state === "suspended") void contexto.resume();
    let t = contexto.currentTime + 0.02;
    for (const [hz, dur] of SONIDOS[sonido]) {
      if (hz > 0) {
        const osc = contexto.createOscillator();
        const gan = contexto.createGain();
        osc.type = "triangle";
        osc.frequency.value = hz;
        // Entrada y salida suaves para que no «chasquee».
        gan.gain.setValueAtTime(0, t);
        gan.gain.linearRampToValueAtTime(volumen, t + 0.015);
        gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gan).connect(contexto.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      }
      t += dur;
    }
  } catch {
    /* navegador sin sonido: no pasa nada */
  }
}
