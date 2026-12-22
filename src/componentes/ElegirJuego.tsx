// Pantalla para elegir a qué jugar (los modos) y, si hay más de uno desbloqueado, el nivel.
// Genérica: recibe las opciones ya preparadas.
import type { FC, ReactNode } from "react";
import { Pildoras, type OpcionPildora } from "./Pildoras";

export interface OpcionJuego {
  id: string;
  icono: string;
  nombre: string;
  texto: string;
  /** Dato pequeño debajo (estrellas, récord…). */
  extra?: string;
  /** Etiqueta de grupo bajo el nombre (p. ej. «Eucariota · con núcleo»). */
  etiqueta?: { texto: string; detalle?: string; color?: string };
}

interface Props {
  titulo: string;
  opciones: OpcionJuego[];
  /** El último modo usado (se marca). */
  ultimo?: string;
  textoUltimo: string;
  alElegir: (id: string) => void;
  /** Selector de nivel, si hay más de uno. */
  niveles?: { opciones: OpcionPildora[]; actual: string; etiqueta: string; alElegir: (id: string) => void };
  cabecera?: ReactNode;
}

export const ElegirJuego: FC<Props> = ({ titulo, opciones, ultimo, textoUltimo, alElegir, niveles, cabecera }) => (
  <main className="elegir-juego">
    {cabecera}
    <h2 className="elegir-titulo">{titulo}</h2>
    {niveles && niveles.opciones.length > 1 && (
      <Pildoras opciones={niveles.opciones} actual={niveles.actual} etiqueta={niveles.etiqueta} alElegir={niveles.alElegir} variante="niveles" />
    )}
    <ul className="tarjetas-juego">
      {opciones.map((o) => (
        <li key={o.id}>
          <button className={`tarjeta-juego ${o.id === ultimo ? "ultima" : ""}`} onClick={() => alElegir(o.id)}>
            {o.id === ultimo && <span className="etiqueta-ultima">{textoUltimo}</span>}
            <span className="tarjeta-juego-icono" aria-hidden>{o.icono}</span>
            <strong>{o.nombre}</strong>
            {o.etiqueta && (
              <span className="tarjeta-juego-etiqueta" style={o.etiqueta.color ? { background: o.etiqueta.color } : undefined}>
                {o.etiqueta.texto}
                {o.etiqueta.detalle && <span className="tarjeta-juego-etiqueta-detalle"> · {o.etiqueta.detalle}</span>}
              </span>
            )}
            <span className="tarjeta-juego-texto">{o.texto}</span>
            {o.extra && <span className="tarjeta-juego-extra">{o.extra}</span>}
          </button>
        </li>
      ))}
    </ul>
  </main>
);
