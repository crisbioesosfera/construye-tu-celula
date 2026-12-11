// Botones para elegir qué célula se monta. Cada una guarda su propio progreso.
import type { FC } from "react";
import type { Datos } from "../motor/tipos";
import { Pildoras } from "./Pildoras";

interface Props {
  datos: Datos;
  actual: string;
  /** Mientras la célula se rompe no se puede cambiar. */
  bloqueado: boolean;
  alElegir: (tipo: string) => void;
}

export const SelectorCelula: FC<Props> = ({ datos, actual, bloqueado, alElegir }) => (
  <Pildoras
    opciones={datos.celulas}
    actual={actual}
    etiqueta={datos.juego.textos.cambiarCelula}
    bloqueado={bloqueado}
    alElegir={alElegir}
  />
);
