// Formas de la célula, como en los libros de texto:
// - «redondeada»: la animal (y cualquier célula sin pared): irregular y flexible, «respira».
// - «poligonal»: la vegetal con pared, casi rectangular y rígida.
// - «bacilo»: la bacteria con pared, en forma de bastón.
// Coordenadas del escenario: viewBox 0 0 1000 750, centro (500, 375).
// Sin importaciones, para poder usarlo también desde scripts de Node.

export type Forma = "redondeada" | "poligonal" | "bacilo";

export const ESCENARIO = { ancho: 1000, alto: 750 };
/** Parte del escenario que se ve: la célula y los nutrientes que entran, sin márgenes vacíos. */
export const VISTA = { x: 35, y: 35, ancho: 930, alto: 680 };
export const CENTRO = { x: 500, y: 375 };
/** Semiejes de la célula redondeada. */
export const RADIOS = { x: 400, y: 290 };
/** Medidas de las formas rígidas. */
const POLIGONO = { x: 405, y: 292, exponente: 5 };
const BACILO = { mitadRecta: 225, radio: 178 };

type Punto = [number, number];

/** Cuánto se ondula el borde (fracción del radio). */
const ONDAS = [0.035, 0.022, 0.03];
/** Las formas rígidas se ondulan mucho menos. */
const FLEXIBILIDAD: Record<Forma, number> = { redondeada: 1, poligonal: 0.2, bacilo: 0.2 };
/** Lo más que puede encogerse el borde redondeado hacia dentro (fracción del radio). */
export const ENCOGIMIENTO_MAXIMO = ONDAS.reduce((a, b) => a + b, 0);
/** Célula arrugada (sin vacuola): cuánto encoge y cuánto se arruga el borde. */
export const ARRUGADA = { escala: 0.86, arrugas: 0.03 };
/** Medio grosor de la membrana dibujada (lo que invade hacia dentro). */
export const MEDIO_GROSOR_MEMBRANA = 13;
/** Separación entre la membrana y el centro de la pared. */
export const SEPARACION_PARED = 26;
/** Lo que se balancea cada pieza a cada lado (ver posicionPieza). */
export const BALANCEO = 5;

/** Distancia del centro al borde, en el ángulo «a», sin ondulación. */
export function radioBase(forma: Forma, a: number): number {
  const c = Math.cos(a), s = Math.sin(a);
  switch (forma) {
    case "redondeada":
      return 1 / Math.sqrt((c / RADIOS.x) ** 2 + (s / RADIOS.y) ** 2);
    case "poligonal": {
      const n = POLIGONO.exponente;
      const r = Math.pow(Math.abs(c / POLIGONO.x) ** n + Math.abs(s / POLIGONO.y) ** n, -1 / n);
      return r * (1 + 0.018 * Math.sin(3 * a + 1)); // algo irregular, como las células de verdad
    }
    case "bacilo": {
      const { mitadRecta: L, radio: R } = BACILO;
      if (Math.abs(s) > 1e-6) {
        const t = R / Math.abs(s);
        if (Math.abs(t * c) <= L) return t; // lado recto
      }
      const cx = L * Math.sign(c || 1); // extremo redondeado
      const b = c * cx;
      return b + Math.sqrt(b * b - cx * cx + R * R);
    }
  }
}

const ondulacion = (a: number, t: number) =>
  ONDAS[0] * Math.sin(3 * a + t * 0.7) + ONDAS[1] * Math.sin(5 * a - t * 0.5 + 1) + ONDAS[2] * Math.sin(2 * a + 0.6);

export interface OpcionesBorde {
  /** Forma rígida de la célula y cuánto la tiene (0 = redondeada, 1 = del todo rígida). */
  forma?: Forma;
  rigidez?: number;
  /** 0 = hinchada, 1 = del todo arrugada. */
  arrugada?: number;
  /** Píxeles hacia fuera (para dibujar la pared por fuera de la membrana). */
  hacia?: number;
  cuantos?: number;
}

/** Radio del borde en el ángulo «a» y el instante «t». */
export function radioBorde(a: number, t: number, o: OpcionesBorde = {}): number {
  const k = o.rigidez ?? 0;
  const forma = o.forma ?? "redondeada";
  const ond = ondulacion(a, t);
  const blando = radioBase("redondeada", a) * (1 + ond);
  const rigido = radioBase(forma, a) * (1 + FLEXIBILIDAD[forma] * ond);
  let r = blando + (rigido - blando) * k;
  const arr = o.arrugada ?? 0;
  if (arr > 0) {
    const escala = 1 + (ARRUGADA.escala - 1) * arr;
    r *= escala * (1 + arr * ARRUGADA.arrugas * Math.sin(9 * a + t * 0.4));
  }
  return r + (o.hacia ?? 0);
}

/** Puntos del borde en el instante t. */
/** Ángulos de las puertas del borde (transportadores), repartidas por igual. */
export const angulosPuertas = (n: number) => Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2 + 0.35);

/**
 * Punto del borde en el ángulo «a» (con la ondulación de ese momento) y hacia dónde
 * mira hacia fuera, en grados.
 */
export function puntoDelBorde(a: number, t: number, o: OpcionesBorde = {}) {
  const punto = (b: number) => {
    const r = radioBorde(b, t, o);
    return [CENTRO.x + r * Math.cos(b), CENTRO.y + r * Math.sin(b)];
  };
  const [x, y] = punto(a);
  const [x1, y1] = punto(a - 0.02), [x2, y2] = punto(a + 0.02);
  // Normal hacia fuera: la tangente girada 90°.
  const haciaFuera = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
  return { x, y, haciaFuera };
}

export function puntosBorde(t: number, o: OpcionesBorde = {}): Punto[] {
  const cuantos = o.cuantos ?? 64;
  return Array.from({ length: cuantos }, (_, i) => {
    const a = (i / cuantos) * Math.PI * 2;
    const r = radioBorde(a, t, o);
    return [CENTRO.x + r * Math.cos(a), CENTRO.y + r * Math.sin(a)];
  });
}

/** Punto a lo largo de un radio: escala 1 = sobre el borde, <1 dentro, >1 fuera. */
export function puntoEnAngulo(a: number, escala: number, o: OpcionesBorde = {}): Punto {
  const r = radioBorde(a, 0, o) * escala;
  return [CENTRO.x + r * Math.cos(a), CENTRO.y + r * Math.sin(a)];
}

/**
 * Radio interior seguro en el ángulo «a»: lo más dentro que llega el borde en
 * cualquier momento, con o sin pared (y arrugada, si se pide). Lo usan las pruebas.
 */
export function radioSeguro(a: number, forma: Forma | undefined, arrugada = false): number {
  let r = radioBase("redondeada", a) * (1 - ENCOGIMIENTO_MAXIMO);
  if (forma) r = Math.min(r, radioBase(forma, a) * (1 - FLEXIBILIDAD[forma] * ENCOGIMIENTO_MAXIMO));
  if (arrugada) r *= ARRUGADA.escala * (1 - ARRUGADA.arrugas);
  return r;
}

/** Curva suave que pasa por los puntos (Catmull-Rom convertido a Bézier). */
export function curvaSuave(p: Punto[], cerrada = true): string {
  const n = p.length;
  const en = (i: number) => p[cerrada ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  const tramos = cerrada ? n : n - 1;
  for (let i = 0; i < tramos; i++) {
    const [p0, p1, p2, p3] = [en(i - 1), en(i), en(i + 1), en(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return cerrada ? d + " Z" : d;
}

/** Números pseudoaleatorios repetibles (para que los granitos no salten de sitio). */
export function aleatorio(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Sitio de una pieza en el instante t: su posición de los datos más un balanceo suave (flota).
 * Si la célula está arrugada, las piezas se juntan hacia el centro con ella.
 */
export function posicionPieza(p: { x: number; y: number; giro?: number }, indice: number, t: number, arrugada = 0) {
  const escala = 1 + (ARRUGADA.escala - 1) * arrugada;
  return {
    x: CENTRO.x + (p.x - CENTRO.x) * escala + BALANCEO * Math.sin(t * 0.8 + indice * 1.7),
    y: CENTRO.y + (p.y - CENTRO.y) * escala + (BALANCEO - 1) * Math.cos(t * 0.6 + indice * 2.3),
    giro: (p.giro ?? 0) + 4 * Math.sin(t * 0.5 + indice),
  };
}
