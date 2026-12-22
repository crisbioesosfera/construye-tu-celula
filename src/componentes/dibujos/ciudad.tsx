// Dibujos de la vista ciudad: cada orgánulo es un edificio (vistas.json).
// Mismo estilo que los orgánulos: planos, contorno grueso, una forma propia para cada uno.
// Centrados en (0, 0) y dentro de las medidas de nombres.ts. No se giran en la célula.
import type { FC } from "react";
import { BORDE, TINTA, tono, type PropsDibujo } from "./comun";

/** Núcleo → ayuntamiento: edificio con columnas, frontón, reloj y bandera. */
const Ayuntamiento: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-104} y={72} width={208} height={22} rx={4} fill={tono(color, 0.45)} stroke={TINTA} strokeWidth={5} />
    <rect x={-88} y={-18} width={176} height={90} fill={tono(color, 0.75)} stroke={TINTA} strokeWidth={BORDE} />
    {[-68, -42, 42, 68].map((x) => (
      <rect key={x} x={x - 8} y={-10} width={16} height={82} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
    ))}
    <path d="M-20 72 V32 a20 20 0 0 1 40 0 V72 Z" fill={color} stroke={TINTA} strokeWidth={4} />
    <path d="M-100 -18 L0 -78 L100 -18 Z" fill={color} stroke={TINTA} strokeWidth={BORDE} />
    <circle cx={0} cy={-40} r={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
    <path d="M0 -40 V-50 M0 -40 H8" stroke={TINTA} strokeWidth={3} strokeLinecap="round" />
    <path d="M0 -78 V-102" stroke={TINTA} strokeWidth={4} />
    <path d="M0 -102 L28 -95 L0 -88 Z" fill="#E5484D" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** ADN libre → planos tirados en la plaza: dos hojas de plano azul y un rollo. */
const Planos: FC<PropsDibujo> = ({ color }) => {
  const azul = tono(color, -0.1);
  return (
    <g strokeLinejoin="round">
      <g transform="rotate(-7)">
        <rect x={-92} y={-56} width={150} height={104} rx={5} fill={azul} stroke={TINTA} strokeWidth={5} />
        {[-30, -4, 22].map((y) => <path key={y} d={`M-84 ${y} H50`} stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />)}
        {[-55, -20, 15].map((x) => <path key={x} d={`M${x} -48 V40`} stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />)}
        <path d="M-66 28 V-6 L-36 -32 L-6 -6 V28 Z M-44 28 V8 H-28 V28" fill="none" stroke="#FFFFFF" strokeWidth={4} />
      </g>
      <g transform="translate(46 18) rotate(12)">
        <rect x={-34} y={-30} width={64} height={52} rx={4} fill={tono(azul, 0.15)} stroke={TINTA} strokeWidth={4} />
        <path d="M-22 10 H18 M-22 -2 H8 M-22 -14 H14" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
      </g>
      <rect x={30} y={42} width={78} height={22} rx={11} fill={tono(azul, 0.35)} stroke={TINTA} strokeWidth={4} />
      <ellipse cx={97} cy={53} rx={6} ry={11} fill={tono(azul, 0.6)} stroke={TINTA} strokeWidth={3} />
    </g>
  );
};

/** Ribosomas → fábricas: nave pequeña con tejado de dientes de sierra. */
const Taller: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-40} y={-6} width={80} height={46} fill={tono(color, 0.6)} stroke={TINTA} strokeWidth={4} />
    <path d="M-44 -4 V-34 L-17 -4 V-34 L10 -4 V-34 L40 -4 Z" fill={color} stroke={TINTA} strokeWidth={4} />
    <rect x={-12} y={14} width={24} height={26} fill={color} stroke={TINTA} strokeWidth={3} />
    <rect x={-33} y={4} width={14} height={12} fill="#FFFFFF" stroke={TINTA} strokeWidth={2.5} />
    <rect x={19} y={4} width={14} height={12} fill="#FFFFFF" stroke={TINTA} strokeWidth={2.5} />
  </g>
);

/** Mitocondrias → central eléctrica: edificio con un rayo y torre de refrigeración. */
const Central: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-50} y={-4} width={62} height={44} fill={tono(color, 0.55)} stroke={TINTA} strokeWidth={4} />
    <path d="M-16 2 L-30 22 L-19 22 L-25 37 L-6 14 L-17 14 L-9 2 Z" fill="#F5B82E" stroke={TINTA} strokeWidth={2.5} />
    <path d="M14 40 C 22 12, 20 -6, 14 -24 L44 -24 C 38 -6, 36 12, 46 40 Z" fill={color} stroke={TINTA} strokeWidth={4} />
    <circle cx={24} cy={-32} r={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={2} />
    <circle cx={35} cy={-38} r={6} fill="#FFFFFF" stroke={TINTA} strokeWidth={2} />
  </g>
);

/** Cloroplastos → placas solares: un panel inclinado sobre un poste. */
const PlacasSolares: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-5} y={12} width={10} height={24} fill={TINTA} />
    <rect x={-24} y={32} width={48} height={8} rx={3} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={3} />
    <path d="M-58 14 L-38 -30 L58 -30 L38 14 Z" fill={tono(color, -0.4)} stroke={TINTA} strokeWidth={4} />
    <path d="M-48 -8 H48 M-6 -30 L-26 14 M26 -30 L6 14" stroke={tono(color, 0.55)} strokeWidth={2.5} />
    <path d="M-34 -24 L-40 -12" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Vacuola → depósito de agua: torre con un gran tanque lleno de agua. */
const Deposito: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    {[[-90, -112], [90, 112], [-35, -42], [35, 42]].map(([arriba, abajo], i) => (
      <path key={i} d={`M${arriba} 10 L${abajo} 118`} stroke={TINTA} strokeWidth={9} strokeLinecap="round" />
    ))}
    <path d="M-100 60 H100 M-80 100 L40 20 M80 100 L-40 20" stroke={TINTA} strokeWidth={4} />
    <rect x={-145} y={-95} width={290} height={112} rx={30} fill={tono(color, 0.55)} stroke={TINTA} strokeWidth={BORDE} />
    <path
      d="M-138 -40 q 23 -12 46 0 t 46 0 t 46 0 t 46 0 t 46 0 t 46 0 V-8 q 0 18 -24 18 H-114 q -24 0 -24 -18 Z"
      fill={color}
    />
    <rect x={-145} y={-95} width={290} height={112} rx={30} fill="none" stroke={TINTA} strokeWidth={BORDE} />
    <path d="M-150 -95 L0 -122 L150 -95 Z" fill={tono(color, -0.35)} stroke={TINTA} strokeWidth={5} />
    <path d="M-115 -78 V-52" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Membrana → muralla con puertas (icono; en la célula se dibuja como el borde). */
const Muralla: FC<PropsDibujo> = ({ color }) => {
  const almenas = Array.from({ length: 14 }, (_, i) => (i / 14) * 360);
  return (
    <g>
      {almenas.map((a) => (
        <rect key={a} x={-9} y={-92} width={18} height={18} fill={color} stroke={TINTA} strokeWidth={4} transform={`rotate(${a})`} />
      ))}
      <circle r={70} fill="none" stroke={TINTA} strokeWidth={30} />
      <circle r={70} fill="none" stroke={color} strokeWidth={24} />
      <path d="M-14 86 V64 a14 14 0 0 1 28 0 V86 Z" fill={TINTA} />
    </g>
  );
};

/** Pared → muralla de piedra (icono): marco grueso con juntas de piedra. */
const MurallaPiedra: FC<PropsDibujo> = ({ color }) => (
  <g>
    <rect x={-78} y={-70} width={156} height={140} rx={10} fill="none" stroke={TINTA} strokeWidth={36} />
    <rect x={-78} y={-70} width={156} height={140} rx={10} fill="none" stroke={color} strokeWidth={28} />
    <rect x={-78} y={-70} width={156} height={140} rx={10} fill="none" stroke={tono(color, -0.4)} strokeWidth={24} strokeDasharray="3 20" />
  </g>
);

/** Citoplasma → calles y plazas (icono): un cruce de calles con árboles. */
const Calles: FC<PropsDibujo> = ({ color }) => (
  <g>
    <rect x={-82} y={-82} width={164} height={164} rx={22} fill={color} stroke={TINTA} strokeWidth={BORDE} />
    <path d="M-79 0 H79 M0 -79 V79" stroke="#8A8F99" strokeWidth={34} />
    <path d="M-79 0 H79 M0 -79 V79" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="12 10" />
    {[[-45, -45], [45, 45], [45, -45], [-45, 45]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={16} fill="#3FA34D" stroke={TINTA} strokeWidth={4} />
    ))}
    <rect x={-82} y={-82} width={164} height={164} rx={22} fill="none" stroke={TINTA} strokeWidth={BORDE} />
  </g>
);

/**
 * Retículo → vías de tren: unas vías que se pliegan en zigzag sobre sí mismas (como las
 * membranas del retículo), sobre un lecho de su color, con un tren de mercancías.
 */
const Vias: FC<PropsDibujo> = ({ color }) => {
  const d = "M-96 -42 H66 A21 21 0 0 1 66 0 H-66 A21 21 0 0 0 -66 42 H96";
  const traviesas = { strokeDasharray: "4 7", strokeLinecap: "butt" as const };
  const vagon = (x: number) => (
    <g key={x}>
      <rect x={x - 14} y={-52} width={28} height={14} rx={2} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={2.5} />
      {[x - 9, x + 1].map((cx) => <rect key={cx} x={cx} y={-60} width={9} height={8} fill="#E0B07A" stroke={TINTA} strokeWidth={1.5} />)}
      {[x - 8, x + 8].map((cx) => <circle key={cx} cx={cx} cy={-37} r={3.5} fill={TINTA} />)}
    </g>
  );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={d} fill="none" stroke={TINTA} strokeWidth={28} />
      <path d={d} fill="none" stroke={tono(color, 0.35)} strokeWidth={23} />
      <path d={d} fill="none" stroke="#8B5E3C" strokeWidth={21} {...traviesas} />
      <path d={d} fill="none" stroke="#3E4451" strokeWidth={16} />
      <path d={d} fill="none" stroke={tono(color, 0.35)} strokeWidth={10} />
      <path d={d} fill="none" stroke="#8B5E3C" strokeWidth={10} {...traviesas} />
      {/* Tren de mercancías en la vía de arriba: dos vagones con cajas y la locomotora. */}
      {vagon(-34)}
      {vagon(-2)}
      <g>
        <rect x={16} y={-56} width={30} height={18} rx={3} fill={color} stroke={TINTA} strokeWidth={2.5} />
        <rect x={34} y={-64} width={12} height={10} rx={2} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={2.5} />
        <rect x={20} y={-62} width={6} height={7} fill={TINTA} />
        <path d="M46 -40 L52 -38 L46 -36 Z" fill={TINTA} />
        {[24, 38].map((cx) => <circle key={cx} cx={cx} cy={-37} r={3.5} fill={TINTA} />)}
      </g>
    </g>
  );
};

/**
 * Golgi → centro de reparto: nave con la puerta abierta y estanterías llenas de cajas,
 * listas para salir.
 */
const CentroReparto: FC<PropsDibujo> = ({ color }) => {
  const caja = (x: number, y: number) => (
    <g key={`${x},${y}`}>
      <rect x={x} y={y} width={14} height={12} fill="#E0B07A" stroke={TINTA} strokeWidth={2} />
      <path d={`M${x + 7} ${y} V${y + 12}`} stroke={tono(color, -0.15)} strokeWidth={2.5} />
    </g>
  );
  return (
    <g strokeLinejoin="round">
      <rect x={-62} y={-20} width={124} height={70} fill={tono(color, 0.6)} stroke={TINTA} strokeWidth={5} />
      <path d="M-70 -18 Q0 -64 70 -18 Z" fill={color} stroke={TINTA} strokeWidth={5} />
      <path d="M-34 -31 Q0 -48 34 -31" fill="none" stroke={tono(color, -0.25)} strokeWidth={3} />
      <rect x={-44} y={-8} width={88} height={58} fill="#4A3F35" stroke={TINTA} strokeWidth={4} />
      {[10, 30].map((y) => <path key={y} d={`M-42 ${y} H42`} stroke="#B9BEC7" strokeWidth={3} />)}
      {[-40, -24, -8, 8, 24].map((x) => caja(x, -4))}
      {[-38, -22, -6, 10, 26].map((x) => caja(x, 16))}
      {[-40, -24, -8, 8, 24].map((x) => caja(x, 36))}
    </g>
  );
};

/** Lo que sale del Golgi → camión de reparto, con una caja dibujada en el lateral. */
const Camion: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-29} y={-17} width={38} height={27} rx={4} fill={color} stroke={TINTA} strokeWidth={3.5} />
    <rect x={-17} y={-9} width={14} height={12} fill={tono(color, 0.5)} stroke={TINTA} strokeWidth={2} />
    <path d="M-10 -9 V3" stroke={TINTA} strokeWidth={2} />
    <path d="M9 -10 H20 L28 0 V10 H9 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={3.5} />
    {[-18, 18].map((x) => <circle key={x} cx={x} cy={12} r={6.5} fill={TINTA} />)}
  </g>
);

/** Lisosomas → cubo de basura con ruedas: tapa, asa y el símbolo de reciclar. */
const CuboBasura: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <path d="M-15 -12 L-12 17 H12 L15 -12 Z" fill={color} stroke={TINTA} strokeWidth={3.5} />
    <path d="M-7 -6 L-6 11 M0 -6 V11 M7 -6 L6 11" stroke={tono(color, -0.3)} strokeWidth={2.2} strokeLinecap="round" />
    <rect x={-19} y={-19} width={38} height={8} rx={3} fill={tono(color, -0.15)} stroke={TINTA} strokeWidth={3.5} />
    <path d="M-5 -19 V-23 H5 V-19" fill="none" stroke={TINTA} strokeWidth={3} />
    {[-9, 9].map((x) => <circle key={x} cx={x} cy={19} r={4} fill={TINTA} />)}
  </g>
);

/** Membrana → aduana: caseta con tejado y barrera a rayas. */
const Aduana: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-22} y={-10} width={24} height={26} fill="#FFFFFF" stroke={TINTA} strokeWidth={3.5} />
    <path d="M-27 -10 L-10 -24 L7 -10 Z" fill={color} stroke={TINTA} strokeWidth={3.5} />
    <rect x={-17} y={-4} width={14} height={9} fill="#DDE9FF" stroke={TINTA} strokeWidth={2} />
    <rect x={4} y={2} width={28} height={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={2.5} />
    {[9, 21].map((x) => <rect key={x} x={x} y={2} width={6} height={7} fill="#E5484D" />)}
    <circle cx={4} cy={5.5} r={4} fill={TINTA} />
  </g>
);


/** Retículo liso → refinería: depósitos redondos, tuberías y chimenea. Hace aceites y limpia tóxicos. */
const Refineria: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={18} y={-46} width={14} height={50} fill={tono(color, -0.2)} stroke={TINTA} strokeWidth={3.5} />
    <path d="M25 -46 c-6 -8 6 -10 0 -18" fill="none" stroke="#9AA0AA" strokeWidth={5} strokeLinecap="round" />
    <path d="M-34 6 H40 M-6 -10 V6" fill="none" stroke={TINTA} strokeWidth={8} />
    <path d="M-34 6 H40 M-6 -10 V6" fill="none" stroke="#B9BEC7" strokeWidth={4} />
    <rect x={-54} y={-26} width={40} height={58} rx={18} fill={color} stroke={TINTA} strokeWidth={4} />
    <rect x={-2} y={-6} width={52} height={40} rx={14} fill={tono(color, 0.3)} stroke={TINTA} strokeWidth={4} />
    <path d="M-54 0 H-14 M-2 14 H50" stroke={tono(color, -0.3)} strokeWidth={3} />
    <path d="M18 18 c0 -8 8 -8 8 0 c0 6 -8 6 -8 0" fill="#F5B82E" stroke={TINTA} strokeWidth={2} />
  </g>
);

/** Peroxisomas → bidón de residuos tóxicos, con su señal de peligro. */
const BidonToxico: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round">
    <rect x={-18} y={-22} width={36} height={46} rx={6} fill={color} stroke={TINTA} strokeWidth={4} />
    <path d="M-18 -10 H18 M-18 12 H18" stroke={tono(color, -0.3)} strokeWidth={3} />
    <path d="M0 -6 L9 9 H-9 Z" fill="#F5D33A" stroke={TINTA} strokeWidth={2.5} />
    <path d="M0 -1 V4" stroke={TINTA} strokeWidth={2} />
  </g>
);

/** Centrosoma → grúa: organiza la estructura (las vigas) y ayuda a repartirlo todo. */
const Grua: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <rect x={-30} y={34} width={30} height={12} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={3.5} />
    <path d="M-15 34 V-36 M-42 -36 H44 M-15 -48 L-42 -36 M-15 -48 L40 -36" fill="none" stroke={TINTA} strokeWidth={10} />
    <path d="M-15 34 V-36 M-42 -36 H44 M-15 -48 L-42 -36 M-15 -48 L40 -36" fill="none" stroke={color} strokeWidth={5} />
    <path d="M-15 30 L-9 22 L-15 14 L-9 6 L-15 -2 L-9 -10 L-15 -18 L-9 -26" fill="none" stroke={TINTA} strokeWidth={2} />
    <path d="M30 -36 V2" stroke={TINTA} strokeWidth={2.5} />
    <rect x={22} y={2} width={16} height={12} fill="#B9BEC7" stroke={TINTA} strokeWidth={3} />
    <rect x={-44} y={-42} width={10} height={14} fill={tono(color, -0.3)} stroke={TINTA} strokeWidth={2.5} />
  </g>
);

/** Citoesqueleto → estructura de vigas metálicas (icono). */
const Vigas: FC<PropsDibujo> = ({ color }) => (
  <g fill="none" strokeLinecap="square">
    <path d="M-80 -60 L80 60 M80 -60 L-80 60 M-80 0 H80 M0 -60 V60" stroke={color} strokeWidth={5} />
    <path d="M-80 -60 H80 V60 H-80 Z M-80 0 H80 M0 -60 V60" stroke={TINTA} strokeWidth={14} />
    <path d="M-80 -60 H80 V60 H-80 Z M-80 0 H80 M0 -60 V60" stroke={color} strokeWidth={8} />
  </g>
);

/**
 * Flagelo → hélice: un eje que sale del borde (x = -60) con una hélice al final, para
 * que la ciudad o la fábrica puedan moverse.
 */
const Helice: FC<PropsDibujo> = ({ color }) => (
  <g strokeLinejoin="round" className="gira-helice">
    <rect x={-60} y={-6} width={86} height={12} fill="#B9BEC7" stroke={TINTA} strokeWidth={3.5} />
    <path d="M30 0 C24 -14 30 -36 42 -38 C50 -30 42 -10 30 0 Z M30 0 C24 14 30 36 42 38 C50 30 42 10 30 0 Z" fill={color} stroke={TINTA} strokeWidth={3.5} />
    <circle cx={30} cy={0} r={9} fill={tono(color, -0.25)} stroke={TINTA} strokeWidth={3.5} />
  </g>
);

export const dibujosCiudad: Record<string, FC<PropsDibujo>> = {
  refineria: Refineria,
  bidonToxico: BidonToxico,
  grua: Grua,
  vigas: Vigas,
  helice: Helice,
  ayuntamiento: Ayuntamiento,
  planos: Planos,
  taller: Taller,
  central: Central,
  placasSolares: PlacasSolares,
  deposito: Deposito,
  muralla: Muralla,
  murallaPiedra: MurallaPiedra,
  calles: Calles,
  vias: Vias,
  aduana: Aduana,
  centroReparto: CentroReparto,
  camion: Camion,
  cuboBasura: CuboBasura,
};
