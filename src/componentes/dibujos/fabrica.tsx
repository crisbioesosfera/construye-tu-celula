// Dibujos de la vista fábrica: cada orgánulo es una máquina o una zona (vistas.json).
// Mismo estilo que los orgánulos. Centrados en (0, 0) y dentro de las medidas de nombres.ts.
import type { FC } from "react";
import { BORDE, TINTA, tono, type PropsDibujo } from "./comun";

/** Núcleo → despacho de dirección: mesa con ordenador, silla y manuales. */
const Despacho: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-74} y={-56} width={58} height={76} rx={14} fill={tono(color, -0.2)} stroke={TINTA} strokeWidth={5} />
    <rect x={-104} y={14} width={208} height={18} rx={5} fill={tono(color, 0.55)} stroke={TINTA} strokeWidth={5} />
    <rect x={-96} y={32} width={64} height={64} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={5} />
    <path d="M-96 53 H-32 M-96 74 H-32" stroke={TINTA} strokeWidth={4} />
    {[43, 64, 85].map((y) => <circle key={y} cx={-64} cy={y} r={3.5} fill={TINTA} />)}
    <rect x={82} y={32} width={14} height={64} fill={tono(color, 0.35)} stroke={TINTA} strokeWidth={5} />
    <rect x={40} y={-6} width={14} height={22} fill={TINTA} />
    <rect x={0} y={-72} width={94} height={66} rx={6} fill={color} stroke={TINTA} strokeWidth={5} />
    <rect x={9} y={-63} width={76} height={48} rx={3} fill="#DDE9FF" />
    <path d="M18 -50 H60 M18 -38 H72 M18 -26 H50" stroke={tono(color, -0.1)} strokeWidth={4} strokeLinecap="round" />
    <rect x={-100} y={2} width={52} height={12} fill="#F5B82E" stroke={TINTA} strokeWidth={3} />
    <rect x={-96} y={-10} width={46} height={12} fill="#E5484D" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** ADN libre → manuales sobre la mesa: una pila de manuales y uno abierto. */
const Manuales: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-92} y={22} width={170} height={26} rx={4} fill={color} stroke={TINTA} strokeWidth={5} />
    <rect x={-80} y={-4} width={160} height={26} rx={4} fill="#F5B82E" stroke={TINTA} strokeWidth={5} />
    <rect x={-100} y={-30} width={150} height={26} rx={4} fill="#E5484D" stroke={TINTA} strokeWidth={5} />
    {[[-78, 35], [-66, 9], [-86, -17]].map(([x, y]) => (
      <path key={y} d={`M${x} ${y} H${x + 50}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
    ))}
    <path
      d="M30 -40 Q -8 -60 -46 -50 V-34 Q -8 -44 30 -26 Q 68 -44 106 -34 V-50 Q 68 -60 30 -40 Z"
      fill="#FFFFFF"
      stroke={TINTA}
      strokeWidth={4}
    />
    <path d="M30 -40 V-26" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** Ribosomas → máquina de montaje: un brazo robot montando una pieza. */
const Montaje: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <rect x={-40} y={26} width={54} height={16} rx={4} fill={tono(color, 0.4)} stroke={TINTA} strokeWidth={4} />
    <path d="M-14 22 L6 -16 L32 -6" fill="none" stroke={TINTA} strokeWidth={18} />
    <path d="M-14 22 L6 -16 L32 -6" fill="none" stroke={color} strokeWidth={11} />
    <circle cx={-14} cy={22} r={9} fill={tono(color, 0.5)} stroke={TINTA} strokeWidth={3.5} />
    <circle cx={6} cy={-16} r={8} fill={tono(color, 0.5)} stroke={TINTA} strokeWidth={3.5} />
    <path d="M32 -6 L42 -14 M32 -6 L42 2" stroke={TINTA} strokeWidth={4} />
    <rect x={28} y={14} width={16} height={16} rx={2} fill={tono(color, -0.2)} stroke={TINTA} strokeWidth={3} />
  </g>
);

/** Mitocondrias → generador: caja con aletas y un gran rayo. */
const Generador: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-44} y={30} width={14} height={10} fill={TINTA} />
    <rect x={30} y={30} width={14} height={10} fill={TINTA} />
    <rect x={-50} y={-30} width={100} height={62} rx={8} fill={tono(color, 0.5)} stroke={TINTA} strokeWidth={4} />
    {[-38, -28, -18, -8].map((x) => <path key={x} d={`M${x} -20 V22`} stroke={tono(color, -0.3)} strokeWidth={4} strokeLinecap="round" />)}
    <circle cx={22} cy={1} r={20} fill={color} stroke={TINTA} strokeWidth={4} />
    <path d="M26 -14 L12 4 L22 4 L16 17 L32 -2 L22 -2 Z" fill="#F5B82E" stroke={TINTA} strokeWidth={2.5} />
  </g>
);

/** Cloroplastos → paneles solares: dos paneles sobre un tejado plano. */
const PanelesSolares: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-60} y={22} width={120} height={16} rx={3} fill="#B9BEC7" stroke={TINTA} strokeWidth={3.5} />
    {[-30, 30].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-2 22 V8" stroke={TINTA} strokeWidth={5} />
        <path d="M-28 12 L-16 -28 L28 -28 L16 12 Z" fill={tono(color, -0.4)} stroke={TINTA} strokeWidth={3.5} />
        <path d="M-22 -8 H22 M6 -28 L-6 12" stroke={tono(color, 0.55)} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);

/** Vacuola → almacén: nave con persiana, cajas y bidones de agua. */
const Almacen: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-150} y={-50} width={300} height={162} fill={tono(color, 0.55)} stroke={TINTA} strokeWidth={BORDE} />
    <path d="M-162 -44 L0 -114 L162 -44 Z" fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={5} />
    <rect x={-56} y={4} width={112} height={108} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
    {[22, 40, 58, 76, 94].map((y) => <path key={y} d={`M-56 ${y} H56`} stroke={tono(color, -0.25)} strokeWidth={4} />)}
    {[[-136, 62], [-96, 62], [-116, 20]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={38} height={40} fill="#E0B07A" stroke={TINTA} strokeWidth={4} />
    ))}
    {[82, 118].map((x) => (
      <g key={x}>
        <rect x={x - 16} y={50} width={32} height={60} rx={6} fill={color} stroke={TINTA} strokeWidth={4} />
        <path d={`M${x - 16} 70 H${x + 16} M${x - 16} 90 H${x + 16}`} stroke={TINTA} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** Membrana → valla con control de accesos (icono). */
const Valla: FC<PropsDibujo> = ({ color }) => {
  const postes = Array.from({ length: 18 }, (_, i) => (i / 18) * 360);
  return (
    <g>
      <circle r={72} fill="none" stroke={TINTA} strokeWidth={12} />
      <circle r={72} fill="none" stroke={color} strokeWidth={6} />
      {postes.map((a) => (
        <rect key={a} x={-5} y={-88} width={10} height={32} rx={3} fill={color} stroke={TINTA} strokeWidth={3.5} transform={`rotate(${a})`} />
      ))}
      <rect x={-22} y={60} width={44} height={22} rx={4} fill="#F5B82E" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** Pared → muro reforzado (icono): marco gris con rayas. */
const MuroReforzado: FC<PropsDibujo> = ({ color }) => (
  <g>
    <rect x={-78} y={-70} width={156} height={140} rx={8} fill="none" stroke={TINTA} strokeWidth={36} />
    <rect x={-78} y={-70} width={156} height={140} rx={8} fill="none" stroke={color} strokeWidth={28} />
    <rect x={-78} y={-70} width={156} height={140} rx={8} fill="none" stroke={tono(color, -0.4)} strokeWidth={24} strokeDasharray="3 20" />
  </g>
);

/** Citoplasma → nave de trabajo (icono): la fachada de una nave con chimenea. */
const Nave: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={44} y={-84} width={22} height={60} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={5} />
    <rect x={-86} y={-20} width={172} height={96} fill={color} stroke={TINTA} strokeWidth={BORDE} />
    <path d="M-90 -18 V-56 L-46 -18 V-56 L-2 -18 V-56 L42 -18 V-56 L86 -18 Z" fill={tono(color, -0.2)} stroke={TINTA} strokeWidth={5} />
    <rect x={-22} y={20} width={44} height={56} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
    <rect x={-70} y={0} width={30} height={24} fill="#DDE9FF" stroke={TINTA} strokeWidth={3.5} />
    <rect x={40} y={0} width={30} height={24} fill="#DDE9FF" stroke={TINTA} strokeWidth={3.5} />
  </g>
);

/** Color de las máquinas de montaje (como los ribosomas). */
const MONTAJE = "#2F5FC4";

/** Retículo → cinta transportadora larga, con cajas encima y máquinas de montaje detrás. */
const Cinta: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    {/* Detrás, las máquinas de montaje (ribosomas pegados al retículo rugoso) trabajando sobre la cinta. */}
    {[-82, 16, 66].map((x) => (
      <g key={`m${x}`} strokeLinecap="round">
        <path d={`M${x} 0 L${x + 4} -40 L${x + 24} -28`} fill="none" stroke={TINTA} strokeWidth={11} />
        <path d={`M${x} 0 L${x + 4} -40 L${x + 24} -28`} fill="none" stroke={MONTAJE} strokeWidth={6} />
        <circle cx={x + 4} cy={-40} r={5} fill={tono(MONTAJE, 0.5)} stroke={TINTA} strokeWidth={2.5} />
        <path d={`M${x + 24} -28 L${x + 30} -20 M${x + 24} -28 L${x + 31} -31`} stroke={TINTA} strokeWidth={3} />
      </g>
    ))}
    {[-112, -38, 38, 112].map((x) => <rect key={x} x={x - 5} y={12} width={10} height={30} fill={TINTA} />)}
    <rect x={-136} y={-4} width={272} height={20} rx={10} fill="#5A6170" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: 10 }, (_, k) => -124 + k * 27.5).map((x) => (
      <circle key={x} cx={x} cy={6} r={5} fill="#B9BEC7" stroke={TINTA} strokeWidth={2} />
    ))}
    {[[-118, color], [-20, tono(color, -0.2)], [118, color]].map(([x, c]) => (
      <rect key={x as number} x={(x as number) - 16} y={-34} width={32} height={30} rx={3} fill={c as string} stroke={TINTA} strokeWidth={3.5} />
    ))}
  </g>
);

/** Golgi → zona de empaquetado y envíos: cajas precintadas listas para salir. */
const Empaquetado: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    {[[-48, 6], [-8, 6], [-28, -32]].map(([x, y]) => (
      <g key={`${x}${y}`}>
        <rect x={x} y={y} width={40} height={38} fill="#E0B07A" stroke={TINTA} strokeWidth={4} />
        <path d={`M${x + 20} ${y} V${y + 38}`} stroke={color} strokeWidth={6} />
      </g>
    ))}
    <path d="M38 8 H58 M50 0 L60 8 L50 16" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
    <rect x={36} y={22} width={26} height={22} fill={color} stroke={TINTA} strokeWidth={3.5} />
  </g>
);

/** Lisosomas → equipo de reciclaje: un contenedor con el símbolo de reciclar. */
const Reciclaje: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <path d="M-19 -12 H19 L15 27 H-15 Z" fill={color} stroke={TINTA} strokeWidth={3.5} />
    <rect x={-23} y={-21} width={46} height={9} rx={3} fill={tono(color, -0.25)} stroke={TINTA} strokeWidth={3.5} />
    <path d="M0 -4 L8 10 H-8 Z" fill="none" stroke="#FFFFFF" strokeWidth={3} />
    <path d="M-3 18 H6" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** Membrana → barrera de acceso: poste con brazo a rayas amarillas y negras. */
const Barrera: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-26} y={-14} width={16} height={30} rx={3} fill={color} stroke={TINTA} strokeWidth={3.5} />
    <rect x={-23} y={-9} width={10} height={7} fill="#DDE9FF" stroke={TINTA} strokeWidth={2} />
    <rect x={-10} y={-2} width={38} height={8} fill="#F5B82E" stroke={TINTA} strokeWidth={2.5} />
    {[-2, 10, 22].map((x) => <rect key={x} x={x} y={-2} width={5} height={8} fill={TINTA} />)}
  </g>
);


/** Retículo liso → línea de aceites y filtros: depósito de aceite, tubería y filtro. */
const LineaFiltros: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <path d="M-20 4 H22" stroke={TINTA} strokeWidth={10} />
    <path d="M-20 4 H22" stroke="#B9BEC7" strokeWidth={5} />
    <rect x={-56} y={-30} width={40} height={60} rx={8} fill={color} stroke={TINTA} strokeWidth={4} />
    <path d="M-48 -12 H-24" stroke={tono(color, -0.3)} strokeWidth={3} />
    <path d="M-36 2 c-7 10 7 10 0 0 Z" fill="#F5B82E" stroke={TINTA} strokeWidth={2} />
    <path d="M18 -26 H54 L44 0 V26 H28 V0 Z" fill={tono(color, 0.4)} stroke={TINTA} strokeWidth={4} />
    <path d="M24 -16 H48 M28 -8 H44" stroke={tono(color, -0.25)} strokeWidth={2.5} />
  </g>
);

export const dibujosFabrica: Record<string, FC<PropsDibujo>> = {
  lineaFiltros: LineaFiltros,
  despacho: Despacho,
  manuales: Manuales,
  montaje: Montaje,
  generador: Generador,
  panelesSolares: PanelesSolares,
  almacen: Almacen,
  valla: Valla,
  muroReforzado: MuroReforzado,
  nave: Nave,
  cinta: Cinta,
  barrera: Barrera,
  empaquetado: Empaquetado,
  reciclaje: Reciclaje,
};
