// Tarjeta a pantalla completa (presentar una misión, celebrar que se ha cumplido…).
// Usa el <dialog> del navegador: se cierra con Esc, con ✕ o tocando fuera.
import { useEffect, useRef, type FC, type ReactNode } from "react";

export interface BotonTarjeta {
  texto: string;
  alPulsar: () => void;
  principal?: boolean;
}

interface Props {
  icono: string;
  titulo: string;
  children: ReactNode;
  botones: BotonTarjeta[];
  textoCerrar: string;
  alCerrar: () => void;
  /** Variante de color (p. ej. «exito»). */
  variante?: string;
}

export const Tarjeta: FC<Props> = ({ icono, titulo, children, botones, textoCerrar, alCerrar, variante }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    // Sin cierre al desmontar (ver FichaInfo): al quitarse de la página desaparece solo.
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`tarjeta ${variante ?? ""}`}
      aria-labelledby="tarjeta-titulo"
      onClose={alCerrar}
      onClick={(e) => e.target === ref.current && alCerrar()}
    >
      <div className="tarjeta-cabecera">
        <span className="tarjeta-icono" aria-hidden>{icono}</span>
        <h2 id="tarjeta-titulo">{titulo}</h2>
        <button className="ficha-cerrar" onClick={alCerrar} aria-label={textoCerrar}>✕</button>
      </div>
      <div className="tarjeta-cuerpo">{children}</div>
      <div className="tarjeta-botones">
        {botones.map((b) => (
          <button
            key={b.texto}
            className={b.principal ? "boton-principal" : "boton-secundario"}
            onClick={b.alPulsar}
            autoFocus={b.principal}
          >
            {b.texto}
          </button>
        ))}
      </div>
    </dialog>
  );
};
