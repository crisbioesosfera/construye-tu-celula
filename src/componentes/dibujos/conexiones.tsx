// Tramos que unen dos piezas en la ciudad o la fábrica (vías del retículo al centro de reparto,
// cinta hasta la zona de empaquetado). Se dibujan debajo de las piezas, de centro a centro.
import type { FC } from "react";
import { TINTA, tono } from "./comun";

type Punto = { x: number; y: number };
interface PropsConexion { desde: Punto; hasta: Punto; color: string; t: number }

/** Vía de tren: lecho de su color, traviesas y dos raíles. */
const Via: FC<PropsConexion> = ({ desde, hasta, color }) => {
  const d = `M${desde.x} ${desde.y} L${hasta.x} ${hasta.y}`;
  const traviesas = { strokeDasharray: "4 7", strokeLinecap: "butt" as const };
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={TINTA} strokeWidth={28} />
      <path d={d} stroke={tono(color, 0.35)} strokeWidth={23} />
      <path d={d} stroke="#8B5E3C" strokeWidth={21} {...traviesas} />
      <path d={d} stroke="#3E4451" strokeWidth={16} strokeLinecap="butt" />
      <path d={d} stroke={tono(color, 0.35)} strokeWidth={10} strokeLinecap="butt" />
      <path d={d} stroke="#8B5E3C" strokeWidth={10} {...traviesas} />
    </g>
  );
};

/** Cinta transportadora vista desde arriba: banda gris con rodillos que avanzan. */
const Cinta: FC<PropsConexion> = ({ desde, hasta, t }) => {
  const d = `M${desde.x} ${desde.y} L${hasta.x} ${hasta.y}`;
  return (
    <g fill="none">
      <path d={d} stroke={TINTA} strokeWidth={26} strokeLinecap="round" />
      <path d={d} stroke="#5A6170" strokeWidth={19} strokeLinecap="round" />
      <path d={d} stroke="#B9BEC7" strokeWidth={15} strokeDasharray="3 11" strokeDashoffset={-t * 30} />
    </g>
  );
};

// Los nombres tienen que coincidir con conexionesDisponibles (nombres.ts).
export const conexiones: Record<string, FC<PropsConexion>> = { vias: Via, cinta: Cinta };
