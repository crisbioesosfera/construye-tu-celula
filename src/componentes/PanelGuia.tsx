// Panel de la construcción guiada: qué toca poner ahora, cuántos lleva y el botón de seguir.
import type { FC } from "react";
import { IconoOrganulo } from "./dibujos";
import { rellenar } from "../motor/textos";
import type { Datos, Organulo } from "../motor/tipos";
import type { Aspecto } from "../motor/vistas";

interface Props {
  datos: Datos;
  /** Número de paso (desde 1) y total. */
  paso: number;
  total: number;
  nivel: number;
  /** Orgánulo que se pide (no en el final). */
  organulo?: Organulo;
  /** Unidades puestas y pedidas (si pide más de una). */
  llevas?: { n: number; de: number };
  /** En la ciudad o la fábrica: lo que es ese orgánulo en esa vista, para compararlos. */
  equivalente?: { vista: { icono: string; nombre: string }; aspecto: Aspecto };
  texto: string;
  fase: "pide" | "hecho" | "final";
  alSiguiente: () => void;
  alOtra: () => void;
}

export const PanelGuia: FC<Props> = ({ datos, paso, total, nivel, organulo, equivalente, llevas, texto, fase, alSiguiente, alOtra }) => {
  const t = datos.juego.textos;
  return (
    <section className={`panel-modo guia ${fase}`} aria-live="polite">
      {organulo && fase !== "final" ? (
        <span className="guia-icono" aria-hidden><IconoOrganulo dibujo={organulo.dibujo} color={organulo.color} tamano={34} /></span>
      ) : (
        <span className="guia-icono" aria-hidden>🏆</span>
      )}
      <div className="panel-cabecera">
        <h2>{fase === "final" ? t.guiadaFinTitulo : rellenar(t.guiadaPaso, { n: paso, total })}</h2>
        <span className="guia-nivel">{"⭐".repeat(nivel)} {rellenar(t.nivel, { n: nivel })}</span>
        {llevas && fase === "pide" && <span className="guia-llevas">{rellenar(t.guiadaLlevas, llevas)}</span>}
      </div>
      {equivalente && organulo && fase !== "final" && (
        <p className="guia-equivale">
          <IconoOrganulo dibujo={organulo.dibujo} color={organulo.color} tamano={26} />
          <b>{organulo.nombre}</b>
          <span aria-hidden>=</span>
          <IconoOrganulo dibujo={equivalente.aspecto.dibujo} color={equivalente.aspecto.color} tamano={26} />
          <b>{equivalente.aspecto.nombre}</b>
          <span className="guia-equivale-vista">{rellenar(datos.juego.textos.guiadaEnVista, { vista: `${equivalente.vista.icono} ${equivalente.vista.nombre.toLowerCase()}` })}</span>
        </p>
      )}
      {equivalente?.aspecto.simil && organulo && fase !== "final" && (
        <p className="guia-simil">{equivalente.vista.icono} {equivalente.aspecto.simil}</p>
      )}
      <p className="panel-texto">{texto}</p>
      <div className="panel-botones">
        {fase === "hecho" && <button className="boton-principal" onClick={alSiguiente}>{t.guiadaSiguiente} →</button>}
        {fase === "final" && <button className="boton-principal" onClick={alOtra}>{t.guiadaOtra}</button>}
      </div>
    </section>
  );
};
