// Dibujos de los orgánulos, estilo libro de texto: planos, contorno grueso y
// una FORMA propia para cada uno (no solo un color), pensando en el daltonismo.
// Todos están centrados en (0, 0) y al tamaño que tienen dentro de la célula.
import type { FC } from "react";
import { BORDE, TINTA, tono, type PropsDibujo } from "./comun";
import { dibujosCiudad } from "./ciudad";
import { dibujosFabrica } from "./fabrica";
import { ANILLO, ANILLO_LISO, radiosDibujo } from "./nombres";

export { tono, type PropsDibujo };

/** Icono de la membrana (en la célula se dibuja como el borde). Doble línea = bicapa. */
const Membrana: FC<PropsDibujo> = ({ color }) => (
  <g>
    <circle r={78} fill="none" stroke={TINTA} strokeWidth={26} />
    <circle r={78} fill="none" stroke={color} strokeWidth={20} />
    <circle r={78} fill="none" stroke={tono(color, 0.6)} strokeWidth={5} />
  </g>
);

/** Icono del citoplasma: una gota de líquido con granitos. */
const Citoplasma: FC<PropsDibujo> = ({ color }) => (
  <g>
    <path
      d="M0 -88 C 30 -45 72 -5 72 28 C 72 68 38 90 0 90 C -38 90 -72 68 -72 28 C -72 -5 -30 -45 0 -88 Z"
      fill={color}
      stroke={TINTA}
      strokeWidth={BORDE}
      strokeLinejoin="round"
    />
    {[[-25, 20], [20, 40], [10, -10], [-10, 60], [35, 5]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={5} fill={tono(color, -0.35)} />
    ))}
  </g>
);

/** Núcleo: envoltura doble con poros, nucléolo y cromatina (el ADN). */
const Nucleo: FC<PropsDibujo> = ({ color }) => {
  const poros = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
  return (
    <g>
      <circle r={108} fill={tono(color, 0.55)} stroke={TINTA} strokeWidth={BORDE} />
      <circle r={96} fill="none" stroke={color} strokeWidth={5} />
      {poros.map((a, i) => (
        <circle key={i} cx={Math.cos(a) * 102} cy={Math.sin(a) * 102} r={5} fill="#FFFFFF" stroke={TINTA} strokeWidth={2} />
      ))}
      <path
        d="M-60 -30 q 15 -25 30 0 t 30 0 t 30 0 M-55 25 q 15 -22 30 0 t 30 0 M10 55 q 12 -18 24 0 t 24 0 M-40 -65 q 12 -16 24 0"
        fill="none"
        stroke={tono(color, -0.2)}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <circle cx={30} cy={-5} r={28} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** Mitocondria: cápsula alargada con crestas en zigzag dentro. */
const Mitocondria: FC<PropsDibujo> = ({ color }) => (
  <g>
    <rect x={-62} y={-32} width={124} height={64} rx={32} fill={color} stroke={TINTA} strokeWidth={BORDE} />
    <rect x={-50} y={-21} width={100} height={42} rx={21} fill={tono(color, 0.55)} stroke={tono(color, -0.25)} strokeWidth={3} />
    <path
      d="M-44 0 L-34 -17 L-24 15 L-12 -17 L0 15 L12 -17 L24 15 L34 -17 L44 0"
      fill="none"
      stroke={tono(color, -0.3)}
      strokeWidth={5}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </g>
);

/** Ribosomas: un grupito de bolitas dobles (subunidad grande + pequeña). */
const Ribosoma: FC<PropsDibujo> = ({ color }) => {
  const sitios = [[-30, -18], [8, -30], [34, 2], [-8, 12], [-34, 30], [20, 34]];
  return (
    <g>
      {sitios.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={11} fill={color} stroke={TINTA} strokeWidth={3} />
          <circle cx={9} cy={-8} r={7} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** Icono de la pared (en la célula se dibuja por fuera de la membrana): un marco grueso y cuadrado. */
const Pared: FC<PropsDibujo> = ({ color }) => (
  <g>
    <rect x={-80} y={-70} width={160} height={140} rx={22} fill="none" stroke={TINTA} strokeWidth={34} />
    <rect x={-80} y={-70} width={160} height={140} rx={22} fill="none" stroke={color} strokeWidth={26} />
    <rect x={-80} y={-70} width={160} height={140} rx={22} fill="none" stroke={tono(color, -0.3)} strokeWidth={4} strokeDasharray="14 10" />
  </g>
);

/** Cloroplasto: elipse verde con pilas de discos (tilacoides) dentro. */
const Cloroplasto: FC<PropsDibujo> = ({ color }) => {
  const pilas = [-38, -13, 12, 37];
  return (
    <g>
      <ellipse rx={66} ry={36} fill={color} stroke={TINTA} strokeWidth={BORDE} />
      <ellipse rx={55} ry={26} fill={tono(color, 0.45)} />
      <path d="M-50 4 C -25 -6, 25 14, 50 2" fill="none" stroke={tono(color, -0.25)} strokeWidth={3} />
      {pilas.map((x, i) => (
        <g key={i} transform={`translate(${x} ${i % 2 ? 4 : -2})`}>
          {[-10, -3, 4, 11].map((y) => (
            <rect key={y} x={-8} y={y - 3} width={16} height={6} rx={3} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={1.5} />
          ))}
        </g>
      ))}
    </g>
  );
};

/** Vacuola: gran bolsa de agua, transparente, con su membrana y unas burbujitas. */
const Vacuola: FC<PropsDibujo> = ({ color }) => (
  <g>
    <path
      d="M-170 -10 C -172 -90, -80 -122, 10 -118 C 110 -114, 178 -70, 176 6 C 174 84, 96 122, 0 120 C -100 118, -168 70, -170 -10 Z"
      fill={tono(color, 0.45)}
      fillOpacity={0.85}
      stroke={TINTA}
      strokeWidth={BORDE}
    />
    <path
      d="M-150 -10 C -150 -75, -75 -100, 10 -98 C 95 -95, 156 -58, 154 6"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={8}
      strokeLinecap="round"
      opacity={0.7}
    />
    {[[-60, 30, 12], [40, -30, 9], [90, 50, 14], [-20, 75, 8]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={tono(color, -0.25)} strokeWidth={3} />
    ))}
  </g>
);

/** ADN libre de la bacteria: un anillo enredado (cromosoma circular), sin envoltura. */
const Adn: FC<PropsDibujo> = ({ color }) => {
  const puntos = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const r = 1 + 0.22 * Math.sin(5 * a) + 0.12 * Math.sin(9 * a + 1);
    return `${(Math.cos(a) * 95 * r).toFixed(1)} ${(Math.sin(a) * 52 * r).toFixed(1)}`;
  });
  const d = `M${puntos.join(" L")} Z`;
  return (
    <g>
      <path d={d} fill="none" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={tono(color, 0.6)} strokeWidth={2} strokeDasharray="6 8" strokeLinejoin="round" />
    </g>
  );
};

/** Retículo endoplasmático rugoso: sacos aplanados y ondulados, con ribosomas pegados. */
const Reticulo: FC<PropsDibujo> = ({ color }) => {
  const saco = (y0: number, largo: number) => {
    const xs = Array.from({ length: 18 }, (_, i) => -largo + (i / 17) * largo * 2);
    const onda = (x: number) => y0 + 7 * Math.sin(x / 16 + y0);
    const arriba = xs.map((x) => `${x.toFixed(1)} ${(onda(x) - 7).toFixed(1)}`);
    const abajo = [...xs].reverse().map((x) => `${x.toFixed(1)} ${(onda(x) + 7).toFixed(1)}`);
    const bolitas = xs.filter((_, i) => i % 3 === 1).flatMap((x) => [[x, onda(x) - 12], [x + 8, onda(x + 8) + 12]]);
    return { d: `M${arriba.join(" L")} L${abajo.join(" L")} Z`, bolitas };
  };
  const sacos = [saco(-30, 82), saco(0, 88), saco(30, 78)];
  return (
    <g>
      {sacos.map((c, i) => (
        <path key={i} d={c.d} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      ))}
      {sacos.flatMap((c, i) =>
        c.bolitas.map(([x, y], j) => <circle key={`${i}-${j}`} cx={x} cy={y} r={4} fill="#2F5FC4" stroke={TINTA} strokeWidth={1.5} />),
      )}
    </g>
  );
};

/**
 * Retículo rugoso alrededor del núcleo: dos capas de sacos plegados cubiertos de ribosomas,
 * con una abertura hacia el Golgi (a la derecha, ángulo 0).
 */
const ReticuloNucleo: FC<PropsDibujo> = ({ color }) => {
  const grados = (a: number) => (a * Math.PI) / 180;
  const { abertura } = ANILLO;
  /** Saco curvo entre los ángulos a0 y a1, de grosor «g», con pliegues (radio que ondula). */
  const saco = (r: number, a0: number, a1: number, g: number, pliegues: number) => {
    const n = 60;
    const angs = Array.from({ length: n + 1 }, (_, i) => grados(a0 + ((a1 - a0) * i) / n));
    const radio = (a: number) => r + 4 * Math.sin(a * pliegues);
    const fuera = angs.map((a) => `${(Math.cos(a) * (radio(a) + g)).toFixed(1)} ${(Math.sin(a) * (radio(a) + g)).toFixed(1)}`);
    const dentro = [...angs].reverse().map((a) => `${(Math.cos(a) * (radio(a) - g)).toFixed(1)} ${(Math.sin(a) * (radio(a) - g)).toFixed(1)}`);
    const bolitas = angs.filter((_, i) => i % 3 === 1).map((a) => [Math.cos(a) * (radio(a) + g + 4), Math.sin(a) * (radio(a) + g + 4)]);
    return { d: `M${fuera.join(" L")} L${dentro.join(" L")} Z`, bolitas };
  };
  const rugoso = [saco(120, abertura, 360 - abertura, 6, 9), saco(135, abertura + 8, 360 - abertura - 8, 6, 11)];
  return (
    <g strokeLinejoin="round">
      {rugoso.map((s, i) => <path key={`r${i}`} d={s.d} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={4.5} />)}
      {rugoso.flatMap((s, i) =>
        s.bolitas.map(([x, y], j) => <circle key={`${i}-${j}`} cx={x} cy={y} r={3.6} fill="#2F5FC4" stroke={TINTA} strokeWidth={1.5} />),
      )}
    </g>
  );
};

/** Aparato de Golgi: pila de sacos curvados (como tortitas) y vesículas en los extremos. */
const Golgi: FC<PropsDibujo> = ({ color }) => {
  const sacos = [[-24, 60], [-8, 55], [8, 50], [24, 44]];
  return (
    <g strokeLinecap="round">
      {sacos.map(([y, l]) => (
        <g key={y}>
          <path d={`M${-l} ${y} Q0 ${y - 24} ${l} ${y}`} fill="none" stroke={TINTA} strokeWidth={16} />
          <path d={`M${-l} ${y} Q0 ${y - 24} ${l} ${y}`} fill="none" stroke={color} strokeWidth={10} />
        </g>
      ))}
      {[[-64, 16], [66, 8], [58, 34]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={7} fill={tono(color, 0.4)} stroke={TINTA} strokeWidth={3} />
      ))}
    </g>
  );
};

/** Lisosoma: bolsita redonda llena de enzimas que digieren. */
const Lisosoma: FC<PropsDibujo> = ({ color }) => (
  <g>
    <circle r={24} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={5} />
    {[[-8, -7], [7, -9], [10, 6], [-6, 9], [0, 0]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={4} fill={tono(color, -0.2)} />
    ))}
    <path d="M-14 -12 A 18 18 0 0 1 -2 -19" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </g>
);

/**
 * Transportador de membrana: una proteína que atraviesa la membrana con un canal en medio.
 * Dibujado tumbado: el eje x va de fuera (x < 0) a dentro (x > 0) de la célula.
 */
const Transportador: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    {[-1, 1].map((lado) => (
      <rect key={lado} x={-24} y={lado < 0 ? -21 : 5} width={48} height={16} rx={8}
        fill={color} stroke={TINTA} strokeWidth={3.5} />
    ))}
    <path d="M-24 0 H24" stroke={tono(color, 0.7)} strokeWidth={2} strokeDasharray="4 4" />
  </g>
);


/**
 * Retículo liso en anillo: continúa el rugoso por fuera, en el lado contrario a su abertura.
 * Dos tubos ondulados unidos por ramas, del mismo estilo que el rugoso pero sin ribosomas.
 */
const ReticuloLisoAnillo: FC<PropsDibujo> = ({ color }) => {
  const { tubos, desde, hasta } = ANILLO_LISO;
  const rad = (a: number) => (a * Math.PI) / 180;
  const punto = (r: number, a: number) => `${(Math.cos(rad(a)) * r).toFixed(1)} ${(Math.sin(rad(a)) * r).toFixed(1)}`;
  const tubo = (r: number, a0: number, a1: number, ondas: number) => {
    const n = 40;
    return "M" + Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n;
      return punto(r + 5 * Math.sin(rad(a) * ondas), a);
    }).join(" L");
  };
  // Ramas que unen el tubo de dentro con el de fuera, y el de dentro con el rugoso (es continuo con él).
  const ramas = [138, 175, 212].map((a) => `M${punto(tubos[0] - 14, a)} Q${punto((tubos[0] + tubos[1]) / 2, a + 8)} ${punto(tubos[1], a + 4)}`);
  const d = [tubo(tubos[0], desde, hasta, 14), tubo(tubos[1], desde + 10, hasta - 10, 17), ...ramas].join(" ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={TINTA} strokeWidth={17} />
      <path d={d} stroke={color} strokeWidth={11} />
      <path d={d} stroke={tono(color, 0.55)} strokeWidth={3.5} />
    </g>
  );
};

/** Retículo liso: red de tubos ramificados, sin ribosomas. */
const ReticuloLiso: FC<PropsDibujo> = ({ color }) => {
  const d = "M-60 -14 C-40 -34 -20 -30 -6 -14 C8 2 26 4 40 -12 C50 -24 58 -26 62 -22 M-6 -14 C-14 6 -8 22 8 30 C22 36 40 30 52 20 M-54 22 C-40 6 -28 10 -14 2 M26 4 C30 -10 24 -26 14 -34";
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={TINTA} strokeWidth={20} />
      <path d={d} stroke={color} strokeWidth={13} />
      <path d={d} stroke={tono(color, 0.55)} strokeWidth={4} />
    </g>
  );
};

/** Peroxisoma: bolsita con un cristal de enzimas en el centro. */
const Peroxisoma: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <circle r={22} fill={tono(color, 0.45)} stroke={TINTA} strokeWidth={5} />
    <path d="M0 -10 L10 0 L0 10 L-10 0 Z" fill={tono(color, -0.25)} stroke={TINTA} strokeWidth={2.5} />
    <path d="M-13 -11 A 17 17 0 0 1 -2 -17" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Centrosoma: dos centriolos (cilindros de tubos) en ángulo recto, dentro de un halo. */
const Centrosoma: FC<PropsDibujo> = ({ color }) => {
  const centriolo = (x: number, y: number, w: number, h: number, k: string) => (
    <g key={k}>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={color} stroke={TINTA} strokeWidth={4} />
      {w > h
        ? [1, 2, 3].map((i) => <path key={i} d={`M${x + (w * i) / 4} ${y + 3} V${y + h - 3}`} stroke={tono(color, -0.35)} strokeWidth={2.5} />)
        : [1, 2, 3].map((i) => <path key={i} d={`M${x + 3} ${y + (h * i) / 4} H${x + w - 3}`} stroke={tono(color, -0.35)} strokeWidth={2.5} />)}
    </g>
  );
  return (
    <g>
      <circle r={32} fill={tono(color, 0.7)} stroke={tono(color, 0.2)} strokeWidth={3} strokeDasharray="5 5" />
      {centriolo(-24, -18, 32, 14, "a")}
      {centriolo(4, -10, 14, 32, "b")}
    </g>
  );
};

/** Citoesqueleto (icono): fibras largas que se cruzan dentro de la célula. */
const Citoesqueleto: FC<PropsDibujo> = ({ color }) => (
  <g fill="none" strokeLinecap="round">
    <ellipse rx={88} ry={72} fill="#E8F3FA" stroke={TINTA} strokeWidth={BORDE} />
    {["M-80 -20 Q-10 -60 78 -10", "M-60 50 Q0 -20 70 40", "M-30 -66 Q10 0 -10 70", "M30 -64 Q-20 10 40 66", "M-84 16 Q0 20 84 8"].map((d, i) => (
      <g key={i}>
        <path d={d} stroke={TINTA} strokeWidth={i % 2 ? 6 : 9} />
        <path d={d} stroke={color} strokeWidth={i % 2 ? 3 : 5} />
      </g>
    ))}
  </g>
);

/**
 * Flagelo: cola larga y ondulada. Va tumbado: sale del borde de la célula por la izquierda
 * (x = -95) y se aleja hacia la derecha (hacia fuera).
 */
const Flagelo: FC<PropsDibujo> = ({ color }) => {
  const d = "M-92 0 C-70 -22 -50 -22 -30 0 C-10 22 10 22 30 0 C50 -22 70 -22 90 -4";
  return (
    <g fill="none" strokeLinecap="round" className="ondea">
      <path d={d} stroke={TINTA} strokeWidth={17} />
      <path d={d} stroke={color} strokeWidth={10} />
      <circle cx={-90} cy={0} r={9} fill={tono(color, -0.2)} stroke={TINTA} strokeWidth={3.5} />
    </g>
  );
};

/** Componente de cada dibujo. Su radio está en nombres.ts (radiosDibujo). */
const componentes: Record<string, FC<PropsDibujo>> = {
  membrana: Membrana,
  citoplasma: Citoplasma,
  nucleo: Nucleo,
  ribosoma: Ribosoma,
  mitocondria: Mitocondria,
  pared: Pared,
  cloroplasto: Cloroplasto,
  vacuola: Vacuola,
  adn: Adn,
  reticulo: Reticulo,
  reticuloNucleo: ReticuloNucleo,
  reticuloLisoAnillo: ReticuloLisoAnillo,
  transportador: Transportador,
  golgi: Golgi,
  lisosoma: Lisosoma,
  reticuloLiso: ReticuloLiso,
  peroxisoma: Peroxisoma,
  centrosoma: Centrosoma,
  citoesqueleto: Citoesqueleto,
  flagelo: Flagelo,
  ...dibujosCiudad,
  ...dibujosFabrica,
};

export const dibujos: Record<string, { Dibujo: FC<PropsDibujo>; radio: number }> = Object.fromEntries(
  Object.entries(componentes).map(([nombre, Dibujo]) => [nombre, { Dibujo, radio: radiosDibujo[nombre] ?? 100 }]),
);

/** Dibujo suelto en su propio SVG (bandeja, pieza que se arrastra…). */
export const IconoOrganulo: FC<{ dibujo: string; color: string; tamano?: number }> = ({ dibujo, color, tamano = 64 }) => {
  const d = dibujos[dibujo];
  if (!d) return null;
  const r = d.radio;
  return (
    <svg width={tamano} height={tamano} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} aria-hidden>
      <d.Dibujo color={color} />
    </svg>
  );
};
