// Pitidos de aviso hechos con el navegador (Web Audio): sin archivos de sonido que descargar.

/** Cada nota: [frecuencia en Hz (0 = silencio), duración en segundos]. */
type Patron = [number, number][];

export const SONIDOS = {
  /** Algo va mal (barra baja, un orgánulo parado): dos pitidos suaves. */
  aviso: [[740, 0.13], [0, 0.07], [740, 0.13]],
  /** Peligro de verdad (se deshace algo, la célula se rompe): tres pitidos que bajan. */
  peligro: [[880, 0.12], [0, 0.05], [740, 0.12], [0, 0.05], [587, 0.22]],
  /** Poner una pieza: un «plin» corto que sube. */
  poner: [[1047, 0.06], [1568, 0.16]],
  /** Quitar una pieza: un «blip» que baja. */
  quitar: [[784, 0.06], [523, 0.12]],
  /** Equivocarse (pieza que no va, falta algo antes): un «bop-bop» grave y suave, nada de castigo. */
  error: [[330, 0.08], [0, 0.03], [262, 0.14]],
  /** Paso de la guía terminado: arpegio alegre. */
  logro: [[784, 0.09], [988, 0.09], [1175, 0.09], [1568, 0.28]],
} satisfies Record<string, Patron>;

/** Timbre de cada sonido: los de piezas, redondos (seno); los avisos, más llamativos (triángulo). */
const ONDA: Partial<Record<keyof typeof SONIDOS, OscillatorType>> = { poner: "sine", quitar: "sine", logro: "sine", error: "sine" };
/** Volumen relativo (los de piezas suenan muchas veces: más bajitos). */
const VOLUMEN: Partial<Record<keyof typeof SONIDOS, number>> = { poner: 0.8, quitar: 0.7, error: 0.9 };
/** Sonidos que cambian un pelín de tono cada vez, para que poner 5 seguidas no suene a máquina. */
const VARIA: Partial<Record<keyof typeof SONIDOS, boolean>> = { poner: true };

export type Sonido = keyof typeof SONIDOS;

let contexto: AudioContext | null = null;

export function sonar(sonido: Sonido, volumen = 0.18) {
  try {
    contexto ??= new AudioContext();
    if (contexto.state === "suspended") void contexto.resume();
    let t = contexto.currentTime + 0.02;
    const tono = VARIA[sonido] ? 0.94 + Math.random() * 0.12 : 1;
    const vol = volumen * (VOLUMEN[sonido] ?? 1);
    for (const [hz, dur] of SONIDOS[sonido]) {
      if (hz > 0) {
        const osc = contexto.createOscillator();
        const gan = contexto.createGain();
        osc.type = ONDA[sonido] ?? "triangle";
        osc.frequency.value = hz * tono;
        // Entrada y salida suaves para que no «chasquee».
        gan.gain.setValueAtTime(0, t);
        gan.gain.linearRampToValueAtTime(vol, t + 0.015);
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
