// Partículas que hacen que la célula parezca viva. Cada orgánulo dice en su JSON
// qué tipo de partículas produce («particulas»); aquí solo está cómo se dibuja cada tipo.
import type { FC } from "react";
import type { Organulo, TipoParticulas } from "../motor/tipos";
import { tono } from "./dibujos/comun";
import { ANILLO, ANILLO_LISO } from "./dibujos/nombres";
import { esAnillo } from "./envolver";
import { dibujos } from "./dibujos";
import { angulosPuertas, CENTRO, posicionPieza, puntoEnAngulo, type OpcionesBorde } from "./formaCelula";

const TINTA = "#14213D";
const frac = (x: number) => x - Math.floor(x);
/** Aparece y desaparece suavemente a lo largo del recorrido (p de 0 a 1). */
const visibilidad = (p: number) => Math.sin(p * Math.PI);

interface Props {
  organelos: Organulo[];
  /** Unidades activas de cada orgánulo. */
  activas: Record<string, number>;
  t: number;
  tipos: TipoParticulas[];
  /** Forma actual de la célula (para que los nutrientes crucen la membrana donde está). */
  forma: OpcionesBorde;
  arrugada: number;
  /** Proteínas atascadas junto a cada orgánulo de «transporte» sin destino (crece poco a poco). */
  atasco?: Record<string, number>;
  /** Cómo se ve cada pieza en la vista actual: medio largo del dibujo y si va girada. */
  formaPieza?: (o: Organulo) => FormaPieza;
}

export interface FormaPieza {
  largo: number;
  girar: boolean;
  /** Hay un tramo (vías, cinta) hasta el destino: lo que viaja va en fila por él, sin curvas. */
  conexion?: boolean;
  /** Dibujo que viaja en lugar de la partícula (camiones en vez de vesículas). */
  viajero?: { dibujo: string; color: string; tamano?: number };
}

interface PropsTipo { o: Organulo; n: number; t: number; arrugada: number }
type Punto = { x: number; y: number };

/** Sitios (ya balanceándose) de las unidades activas del orgánulo «id». */
function sitiosActivos(organelos: Organulo[], activas: Record<string, number>, id: string | undefined, t: number, arrugada: number): Punto[] {
  const d = id && organelos.find((o) => o.id === id);
  if (!d || !d.posiciones) return [];
  // Un anillo (retículo alrededor del núcleo): se llega a cualquier punto de él, no a su centro.
  if (esAnillo(d) && (activas[d.id] ?? 0) > 0) {
    const c = posicionPieza(d.posiciones[0], 0, t, arrugada);
    const r = ANILLO.medio * (d.tamano ?? 1);
    return Array.from({ length: 10 }, (_, k) => ({ x: c.x + Math.cos((k * Math.PI) / 5) * r, y: c.y + Math.sin((k * Math.PI) / 5) * r }));
  }
  return Array.from({ length: Math.min(activas[d.id] ?? 0, d.posiciones.length) }, (_, u) => posicionPieza(d.posiciones![u], u, t, arrugada));
}
const masCercano = (p: Punto, sitios: Punto[]) =>
  sitios.reduce((m, s) => (Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? s : m));

/** Cadenita de tres bolitas (una proteína). */
const Cadena = ({ x, y, giro, opacidad, escala = 1 }: { x: number; y: number; giro: number; opacidad: number; escala?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} opacity={opacidad}>
    {[-12, 0, 12].map((dx) => (
      <circle key={dx} cx={dx} r={6} fill="#5B8DEF" stroke={TINTA} strokeWidth={2.5} />
    ))}
  </g>
);

/** Proteínas que viajan de «desde» a «hasta» (con una pequeña curva), y entran al llegar. */
function Viaje({ desde, hasta, p, curva }: { desde: Punto; hasta: Punto; p: number; curva: number }) {
  const dx = hasta.x - desde.x, dy = hasta.y - desde.y;
  const largo = Math.hypot(dx, dy) || 1;
  const comba = Math.sin(p * Math.PI) * curva;
  const x = desde.x + dx * p - (dy / largo) * comba, y = desde.y + dy * p + (dx / largo) * comba;
  return <Cadena x={x} y={y} giro={(Math.atan2(dy, dx) * 180) / Math.PI} opacidad={Math.min(1, visibilidad(p) * 2)} escala={0.8} />;
}

/** Rombo verde: un nutriente. */
const Rombo = ({ x, y, opacidad }: { x: number; y: number; opacidad: number }) => (
  <rect x={-9} y={-9} width={18} height={18} rx={3} transform={`translate(${x} ${y}) rotate(45)`}
    fill="#1FA971" stroke={TINTA} strokeWidth={3} opacity={opacidad} />
);

/**
 * Nutrientes (rombos verdes) que entran desde fuera. Si la membrana tiene puertas
 * (transportadores), solo entran por ellas: se acercan, esperan un poco en la puerta y pasan.
 */
function Nutrientes({ t, forma, puertas }: { t: number; forma: OpcionesBorde; puertas: number }) {
  if (!puertas)
    return (
      <g>
        {Array.from({ length: 7 }, (_, k) => {
          const a = (k / 7) * Math.PI * 2 + 0.3;
          const p = frac(t * 0.18 + k * 0.37);
          const [x, y] = puntoEnAngulo(a, 1.12 - p * 0.4, forma);
          return <Rombo key={k} x={x} y={y} opacidad={visibilidad(p)} />;
        })}
      </g>
    );
  const angulos = angulosPuertas(puertas);
  return (
    <g>
      {angulos.flatMap((a, i) =>
        [0, 1].map((j) => {
          const p = frac(t * 0.13 + i * 0.29 + j * 0.5);
          // Fuera → puerta (0-0.4), cruzando despacio (0.4-0.6), dentro (0.6-1), algo desviado.
          const escala = p < 0.4 ? 1.32 - (p / 0.4) * 0.32 : p < 0.6 ? 1 - ((p - 0.4) / 0.2) * 0.08 : 0.92 - ((p - 0.6) / 0.4) * 0.3;
          const desvio = p < 0.6 ? 0 : ((p - 0.6) / 0.4) * (j ? 0.12 : -0.12);
          const [x, y] = puntoEnAngulo(a + desvio, escala, forma);
          return <Rombo key={`${i}-${j}`} x={x} y={y} opacidad={visibilidad(p)} />;
        }),
      )}
    </g>
  );
}

/**
 * Difusión: moléculas pequeñas (oxígeno, dióxido de carbono) que cruzan la membrana por
 * cualquier sitio, hacia dentro y hacia fuera.
 */
function Difusion({ t, forma }: { t: number; forma: OpcionesBorde }) {
  return (
    <g>
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + 0.05;
        const p = frac(t * 0.16 + k * 0.43);
        const entra = k % 2 === 0;
        const escala = entra ? 1.22 - p * 0.42 : 0.8 + p * 0.42;
        const [x, y] = puntoEnAngulo(a, escala, forma);
        // Oxígeno: dos bolitas rojas. Dióxido de carbono: una gris entre dos rojas.
        const bolas = k % 4 < 2 ? [[-5, "#E5484D"], [5, "#E5484D"]] : [[-9, "#E5484D"], [0, "#5A6170"], [9, "#E5484D"]];
        return (
          <g key={k} transform={`translate(${x} ${y}) rotate(${k * 37 + t * 20})`} opacity={visibilidad(p) * 0.9}>
            {bolas.map(([dx, c]) => <circle key={dx as number} cx={dx as number} r={5} fill={c as string} stroke={TINTA} strokeWidth={1.8} />)}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Proteínas: cadenitas de tres bolitas que salen de cada ribosoma activo. Si su destino
 * («rutaHacia», p. ej. el retículo) está funcionando, viajan hasta él.
 */
function Proteinas({ o, n, t, arrugada, destinos }: PropsTipo & { destinos: Punto[] }) {
  const sale = [];
  for (let u = 0; u < n; u++) {
    const base = posicionPieza(o.posiciones![u], u, t, arrugada);
    if (destinos.length) {
      const hasta = masCercano(base, destinos);
      for (let j = 0; j < 2; j++)
        sale.push(<Viaje key={`${u}-${j}`} desde={base} hasta={hasta} p={frac(t * 0.3 + u * 0.29 + j * 0.5)} curva={j ? 18 : -18} />);
      continue;
    }
    for (let j = 0; j < 2; j++) {
      const a = u * 2.1 + j * 3.3 + 0.5;
      const p = frac(t * 0.35 + u * 0.29 + j * 0.5);
      const d = (40 + p * 110) * (o.tamano ?? 1);
      const x = base.x + Math.cos(a) * d, y = base.y + Math.sin(a) * d;
      sale.push(<Cadena key={`${u}-${j}`} x={x} y={y} giro={(a * 180) / Math.PI + p * 90} opacidad={visibilidad(p)} />);
    }
  }
  return <g>{sale}</g>;
}

/**
 * Proteínas que viajan desde «desde» a todos los destinos (p. ej. a cada aparato de Golgi), no solo
 * al más cercano: 3 por destino, repartidas en el tiempo para que lleguen sin parar a todos.
 */
function viajesA(desde: Punto, destinos: Punto[], t: number, curva: number, clave: string) {
  const orden = [...destinos].sort((a, b) => Math.hypot(a.x - desde.x, a.y - desde.y) - Math.hypot(b.x - desde.x, b.y - desde.y));
  const total = 3 * orden.length;
  return Array.from({ length: total }, (_, j) => (
    <Viaje key={`${clave}${j}`} desde={desde} hasta={orden[j % orden.length]} p={frac(t * 0.28 + j / total)}
      curva={((j % 3) - 1) * curva} />
  ));
}

/**
 * Transporte (retículo): las proteínas recorren el orgánulo y viajan a su destino
 * (el Golgi). Si no hay destino, se quedan atascadas y se amontonan a su lado.
 */
function Transporte({ o, n, t, arrugada, destinos, atasco, forma }: PropsTipo & { destinos: Punto[]; atasco: number; forma?: FormaPieza }) {
  const cosas = [];
  if (esAnillo(o) && n > 0) return <TransporteAnillo o={o} t={t} arrugada={arrugada} destinos={destinos} atasco={atasco} />;
  for (let u = 0; u < n; u++) {
    const base = posicionPieza(o.posiciones![u], u, t, arrugada);
    const ancho = 70 * (o.tamano ?? 1);
    // Por dentro del retículo, de un extremo al otro (en la ciudad y la fábrica no va girado).
    const g = forma && !forma.girar ? 0 : ((o.posiciones![u].giro ?? 0) * Math.PI) / 180;
    const largo = (forma?.largo ?? 70) * (o.tamano ?? 1);
    for (let j = 0; j < 3; j++) {
      const p = frac(t * 0.25 + j / 3);
      const d = (p - 0.5) * 2 * ancho, lado = (j - 1) * 22 * (o.tamano ?? 1);
      cosas.push(
        <Cadena key={`r${u}-${j}`} x={base.x + Math.cos(g) * d - Math.sin(g) * lado} y={base.y + Math.sin(g) * d + Math.cos(g) * lado}
          giro={(g * 180) / Math.PI} opacidad={visibilidad(p)} escala={0.7} />,
      );
    }
    if (destinos.length) {
      cosas.push(...viajesA(base, destinos, t, forma?.conexion ? 0 : 20, `v${u}-`));
    } else {
      // Proteínas atascadas: se amontonan a lo largo de la pieza (una fila, luego otra encima)
      // y tiemblan un poco. Cuanto más larga la pieza (p. ej. la cinta), más caben por fila.
      const porFila = Math.max(3, Math.floor((largo * 1.7) / 30));
      for (let k = 0; k < Math.floor(atasco); k++) {
        const fila = Math.floor(k / porFila), col = k % porFila;
        const d = (col - (porFila - 1) / 2) * 30 + (fila % 2) * 15, alto = -14 - fila * 13;
        cosas.push(
          <Cadena key={`a${u}-${k}`} x={base.x + Math.cos(g) * d - Math.sin(g) * alto + Math.sin(t * 3 + k) * 1.5}
            y={base.y + Math.sin(g) * d + Math.cos(g) * alto} giro={(g * 180) / Math.PI + Math.sin(t * 2 + k) * 8} opacidad={1} escala={0.75} />,
        );
      }
    }
  }
  return <g>{cosas}</g>;
}

/**
 * Transporte en un anillo (retículo alrededor del núcleo): las proteínas dan la vuelta por dentro
 * de los sacos y salen por la abertura hacia el destino; si no lo hay, se amontonan en la abertura.
 */
function TransporteAnillo({ o, t, arrugada, destinos, atasco }: { o: Organulo; t: number; arrugada: number; destinos: Punto[]; atasco: number }) {
  const p = posicionPieza(o.posiciones![0], 0, t, arrugada);
  const s = o.tamano ?? 1, r = ANILLO.medio * s;
  const g = (p.giro * Math.PI) / 180, ab = (ANILLO.abertura * Math.PI) / 180;
  const cosas = [];
  for (let j = 0; j < 4; j++) {
    const q = frac(t * 0.12 + j / 4);
    // De un extremo del anillo hacia la abertura, por los dos lados.
    const a = g + (j % 2 ? 1 : -1) * (Math.PI - (Math.PI - ab) * q);
    cosas.push(<Cadena key={`r${j}`} x={p.x + Math.cos(a) * r} y={p.y + Math.sin(a) * r} giro={(a * 180) / Math.PI + 90} opacidad={visibilidad(q)} escala={0.7} />);
  }
  const salida = { x: p.x + Math.cos(g) * r, y: p.y + Math.sin(g) * r };
  if (destinos.length) {
    cosas.push(...viajesA(salida, destinos, t, 14, "v"));
  } else {
    for (let k = 0; k < Math.floor(atasco); k++) {
      const a = k * 2.4 + 1, rr = 10 + 6 * Math.sqrt(k);
      cosas.push(
        <Cadena key={`a${k}`} x={salida.x + Math.cos(g) * 18 + Math.cos(a) * rr + Math.sin(t * 3 + k) * 1.5}
          y={salida.y + Math.sin(g) * 18 + Math.sin(a) * rr} giro={k * 47 + Math.sin(t * 2 + k) * 6} opacidad={1} escala={0.75} />,
      );
    }
  }
  return <g>{cosas}</g>;
}

/** Avance suavizado (arranca y frena despacio). */
const suave = (x: number) => x * x * (3 - 2 * x);
/** Tramo «x» dentro de [a, b], de 0 a 1. */
const tramo = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

/**
 * Envío (Golgi): exocitosis. Cada vesícula viaja hasta la membrana, se funde con ella (se aplana
 * y se abre) y suelta su contenido (proteínas) fuera de la célula. «parte»: lo de dentro de la
 * célula (recortado por la membrana) o lo que sale fuera.
 */
function Envio({ o, n, t, arrugada, forma, parte, viajero }: PropsTipo & { forma: OpcionesBorde; parte: "dentro" | "fuera"; viajero?: FormaPieza["viajero"] }) {
  const Viajero = viajero ? dibujos[viajero.dibujo]?.Dibujo : undefined;
  const cosas = [];
  const borde = { ...forma, arrugada };
  for (let u = 0; u < n; u++) {
    const base = posicionPieza(o.posiciones![u], u, t, arrugada);
    const haciaFuera = Math.atan2(base.y - CENTRO.y, base.x - CENTRO.x);
    for (let j = 0; j < 2; j++) {
      const p = frac(t * 0.16 + u * 0.37 + j * 0.5);
      const a = haciaFuera + (j ? 0.35 : -0.35);
      const giro = (a * 180) / Math.PI;
      const [ix, iy] = puntoEnAngulo(a, 0.9, borde);
      const [mx, my] = puntoEnAngulo(a, 1, borde);
      if (parte === "dentro") {
        // 1) viaja hasta justo dentro de la membrana; 2) entra en ella y se aplana (se funde).
        const viaje = suave(tramo(p, 0, 0.62)), funde = tramo(p, 0.62, 0.8);
        if (p >= 0.8) continue;
        const x = base.x + (ix - base.x) * viaje + (mx - ix) * funde, y = base.y + (iy - base.y) * viaje + (my - iy) * funde;
        if (Viajero && viajero) {
          // Un camión que va hacia la muralla o la valla, mirando hacia donde va (sin ponerse boca abajo),
          // y que se encoge al llegar, como si saliera por ella.
          const volteo = Math.cos(a) < 0 ? -1 : 1, e = (viajero.tamano ?? 0.6) * (1 - funde * 0.6);
          cosas.push(
            <g key={`${u}-${j}`} transform={`translate(${x} ${y}) rotate(${giro}) scale(${e} ${e * volteo})`}
              opacity={Math.min(1, p * 8) * (1 - funde)}>
              <Viajero color={viajero.color} />
            </g>,
          );
          continue;
        }
        cosas.push(
          <g key={`${u}-${j}`} transform={`translate(${x} ${y}) rotate(${giro}) scale(${1 - funde * 0.7} ${1 + funde * 0.8})`}
            opacity={Math.min(1, p * 8)}>
            <circle r={12} fill={tono(o.color, 0.55)} stroke={TINTA} strokeWidth={3} />
            <circle r={4.5} fill="#5B8DEF" />
          </g>,
        );
      } else if (p >= 0.74) {
        // 3) la membrana se abre (la vesícula ya es parte de ella) y el contenido sale y se aleja.
        const abre = tramo(p, 0.74, 0.86), sale = suave(tramo(p, 0.78, 1));
        const ancho = 16 * Math.sin(Math.min(1, abre) * Math.PI * 0.5) * (1 - tramo(p, 0.9, 1));
        cosas.push(
          <g key={`${u}-${j}`}>
            <path d={`M ${mx - Math.sin(a) * ancho} ${my + Math.cos(a) * ancho} Q ${mx + Math.cos(a) * 9} ${my + Math.sin(a) * 9} ${mx + Math.sin(a) * ancho} ${my - Math.cos(a) * ancho}`}
              fill="none" stroke={tono(o.color, 0.55)} strokeWidth={5} strokeLinecap="round" opacity={1 - tramo(p, 0.9, 1)} />
            {[-1, 1].map((k) => (
              <circle key={k} cx={mx + Math.cos(a + k * 0.25) * (6 + sale * 55)} cy={my + Math.sin(a + k * 0.25) * (6 + sale * 55)}
                r={4.5} fill="#5B8DEF" stroke={TINTA} strokeWidth={2} opacity={sale > 0 ? 1 - tramo(p, 0.85, 1) : 0} />
            ))}
          </g>,
        );
      }
    }
  }
  return <g>{cosas}</g>;
}

/**
 * Lípidos (retículo liso): gotitas amarillas que salen del orgánulo, viajan hasta el punto de la
 * membrana más cercano y se unen a ella (se aplanan y desaparecen dentro de la línea).
 */
function Lipidos({ o, n, t, arrugada, forma }: PropsTipo & { forma: OpcionesBorde }) {
  const gotas: React.ReactElement[] = [];
  const borde = { ...forma, arrugada };
  // En anillo (alrededor del rugoso), las gotitas salen de varios puntos de sus tubos.
  const salidas = (u: number) => {
    const base = posicionPieza(o.posiciones![u], u, t, arrugada);
    if (!esAnillo(o)) return [base];
    const s = o.tamano ?? 1, g = (base.giro * Math.PI) / 180;
    return [140, 180, 220].map((a) => {
      const r = ANILLO_LISO.tubos[1] * s, ang = g + (a * Math.PI) / 180;
      return { x: base.x + Math.cos(ang) * r, y: base.y + Math.sin(ang) * r, giro: base.giro };
    });
  };
  const origenes = Array.from({ length: n }, (_, u) => salidas(u)).flat();
  const porOrigen = origenes.length > 1 ? 2 : 4;
  origenes.forEach((base, u) => {
    const haciaFuera = Math.atan2(base.y - CENTRO.y, base.x - CENTRO.x);
    for (let j = 0; j < porOrigen; j++) {
      const p = frac(t * 0.2 + u * 0.29 + j / porOrigen);
      const a = haciaFuera + (j - (porOrigen - 1) / 2) * 0.28;
      const [mx, my] = puntoEnAngulo(a, 0.985, borde);
      const viaje = suave(tramo(p, 0, 0.8)), une = tramo(p, 0.8, 1);
      const x = base.x + (mx - base.x) * viaje, y = base.y + (my - base.y) * viaje;
      gotas.push(
        <g key={`${u}-${j}`} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI}) scale(${1 - une * 0.6} ${1 + une * 0.9})`}
          opacity={Math.min(1, p * 6) * (1 - une)}>
          <ellipse rx={8.5} ry={10} fill="#F7D154" stroke={TINTA} strokeWidth={2.5} />
          <ellipse cx={-2.5} cy={-3.5} rx={2.4} ry={3.2} fill="#FFF6C8" />
        </g>,
      );
    }
  });
  return <g>{gotas}</g>;
}

/** Chispas alrededor de cada unidad activa: rayos (energía) o hexágonos (glucosa). */
function Chispas({ o, n, t, arrugada, forma }: PropsTipo & { forma: "rayo" | "hexagono" }) {
  const chispas = [];
  const rayo = "M3 -16 L-7 2 L1 2 L-3 16 L8 -3 L0 -3 Z";
  const hexagono = "M0 -13 L11 -6.5 L11 6.5 L0 13 L-11 6.5 L-11 -6.5 Z";
  for (let u = 0; u < n; u++) {
    const base = posicionPieza(o.posiciones![u], u, t, arrugada);
    for (let j = 0; j < 2; j++) {
      const p = frac(t * (forma === "rayo" ? 0.6 : 0.35) + u * 0.41 + j * 0.5);
      const a = u * 1.3 + j * Math.PI + 0.8;
      const d = (75 + p * (forma === "rayo" ? 35 : 60)) * (o.tamano ?? 1);
      chispas.push(
        <path
          key={`${u}-${j}`}
          d={forma === "rayo" ? rayo : hexagono}
          transform={`translate(${base.x + Math.cos(a) * d} ${base.y + Math.sin(a) * d}) scale(${0.9 + 0.4 * visibilidad(p)})`}
          fill={forma === "rayo" ? "#F5B82E" : "#FFE27A"}
          stroke={TINTA} strokeWidth={2.5} strokeLinejoin="round"
          opacity={visibilidad(p)}
        />,
      );
    }
  }
  return <g>{chispas}</g>;
}

export const Particulas: FC<Props> = ({ organelos, activas, t, tipos, forma, arrugada, atasco = {}, formaPieza }) => (
  <g pointerEvents="none">
  {/* Lo que sale de la célula (exocitosis): fuera del recorte. */}
  {tipos.includes("envio") &&
    organelos.map((o) =>
      o.particulas === "envio" && activas[o.id] ? (
        <Envio key={`fuera-${o.id}`} o={o} n={activas[o.id]} t={t} arrugada={arrugada} forma={forma} parte="fuera" />
      ) : null,
    )}
  {/* Las de dentro se recortan con la forma de la célula para que no se salgan. */}
  <g clipPath={tipos.includes("nutrientes") ? undefined : "url(#interior)"}>
    {organelos.map((o) => {
      const n = activas[o.id] ?? 0;
      if (!n || !o.particulas || !tipos.includes(o.particulas)) return null;
      const props = { o, n, t, arrugada };
      const destinos = () => sitiosActivos(organelos, activas, o.rutaHacia, t, arrugada);
      switch (o.particulas) {
        case "nutrientes":
          return (
            <g key={o.id}>
              {o.puertas && <Difusion t={t} forma={{ ...forma, arrugada }} />}
              <Nutrientes t={t} forma={{ ...forma, arrugada }} puertas={o.puertas?.cuantas ?? 0} />
            </g>
          );
        case "proteinas": return <Proteinas key={o.id} {...props} destinos={destinos()} />;
        case "transporte": return <Transporte key={o.id} {...props} destinos={destinos()} atasco={atasco[o.id] ?? 0} forma={formaPieza?.(o)} />;
        case "envio": return <Envio key={o.id} {...props} forma={forma} parte="dentro" viajero={formaPieza?.(o).viajero} />;
        case "lipidos": return <Lipidos key={o.id} {...props} forma={forma} />;
        case "energia": return <Chispas key={o.id} {...props} forma="rayo" />;
        case "glucosa": return <Chispas key={o.id} {...props} forma="hexagono" />;
      }
    })}
  </g>
  </g>
);
