// Grupo de botones «píldora» para elegir una opción (tipo de célula, modo de juego…).
// Cada opción lleva icono y nombre, no solo color.
import type { FC } from "react";

export interface OpcionPildora {
  id: string;
  icono: string;
  nombre: string;
}

interface Props {
  opciones: OpcionPildora[];
  actual: string;
  /** Nombre del grupo para lectores de pantalla. */
  etiqueta: string;
  /** Si es true, solo se puede pulsar la opción actual. */
  bloqueado?: boolean;
  alElegir: (id: string) => void;
  /** Variante de estilo (p. ej. «modos»). */
  variante?: string;
}

export const Pildoras: FC<Props> = ({ opciones, actual, etiqueta, bloqueado = false, alElegir, variante }) => (
  <div className={`pildoras ${variante ?? ""}`} role="group" aria-label={etiqueta}>
    {opciones.map((o) => (
      <button
        key={o.id}
        className={o.id === actual ? "elegida" : ""}
        aria-pressed={o.id === actual}
        disabled={bloqueado && o.id !== actual}
        onClick={() => alElegir(o.id)}
      >
        <span aria-hidden>{o.icono}</span> {o.nombre}
      </button>
    ))}
  </div>
);
