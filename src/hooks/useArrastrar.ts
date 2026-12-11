import { useCallback, useEffect, useRef, useState } from "react";

/** De dónde sale lo que se arrastra: la bandeja (para poner) o la célula (para quitar). */
export type Origen = "bandeja" | "celula";

export interface Arrastre {
  id: string;
  origen: Origen;
  x: number;
  y: number;
  sobreCelula: boolean;
}

interface Opciones {
  /** Se suelta algo arrastrado. */
  alSoltar: (id: string, origen: Origen, sobreCelula: boolean) => void;
  /** Toque o clic sin arrastrar. */
  alTocar: (id: string, origen: Origen) => void;
}

/** Distancia (px) a partir de la cual un toque se convierte en arrastre. */
const UMBRAL = 10;

const estaSobreCelula = (x: number, y: number) =>
  document.elementsFromPoint(x, y).some((el) => el.closest("[data-zona='celula']"));

/**
 * Un único sistema para ratón, dedo y pizarra digital (Pointer Events):
 * si el puntero se mueve es un arrastre; si no, es un toque.
 */
export function useArrastrar({ alSoltar, alTocar }: Opciones) {
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);
  const opciones = useRef({ alSoltar, alTocar });
  opciones.current = { alSoltar, alTocar };
  const limpiar = useRef<() => void>(() => {});

  useEffect(() => () => limpiar.current(), []);

  const empezar = useCallback((e: React.PointerEvent, id: string, origen: Origen) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const inicio = { x: e.clientX, y: e.clientY };
    let arrastrando = false;

    const mover = (ev: PointerEvent) => {
      if (!arrastrando && Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) < UMBRAL) return;
      arrastrando = true;
      setArrastre({ id, origen, x: ev.clientX, y: ev.clientY, sobreCelula: estaSobreCelula(ev.clientX, ev.clientY) });
    };
    const soltar = (ev: PointerEvent) => {
      limpiar.current();
      setArrastre(null);
      if (arrastrando) opciones.current.alSoltar(id, origen, estaSobreCelula(ev.clientX, ev.clientY));
      else opciones.current.alTocar(id, origen);
    };
    const cancelar = () => {
      limpiar.current();
      setArrastre(null);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", cancelar);
    limpiar.current = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", cancelar);
    };
  }, []);

  return { arrastre, empezar };
}
