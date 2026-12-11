// Panel de la misión en curso: situación, puntos, pistas y botón de comprobar.
import type { FC } from "react";
import { rellenar } from "../motor/textos";
import type { Datos, Mision } from "../motor/tipos";

interface Props {
  datos: Datos;
  mision: Mision;
  puntos: number;
  /** Pistas pedidas (0 a 3). */
  pistas: number;
  cumplida: boolean;
  alPista: () => void;
  alComprobar: () => void;
  alSiguiente: () => void;
  /** Botón para ver la célula como ciudad (desde la segunda pista). */
  verVista?: { texto: string; alPulsar: () => void } | null;
}

/** Texto de la pista número «n» (1, 2 o 3). */
export function textoPista(datos: Datos, mision: Mision, n: number): string | null {
  const p = mision.pistas;
  if (n === 1) return p.vaga;
  if (n === 2) return p.ciudad;
  if (n >= 3) return p.textoIlumina ?? datos.juego.textos.pistaIlumina;
  return null;
}

export const PanelMision: FC<Props> = ({ datos, mision, puntos, pistas, cumplida, alPista, alComprobar, alSiguiente, verVista }) => {
  const t = datos.juego.textos;
  const pista = textoPista(datos, mision, pistas);
  return (
    <section className="panel-modo" aria-label={mision.titulo}>
      <div className="panel-cabecera">
        <span className="panel-icono" aria-hidden>{mision.icono}</span>
        <h2>{mision.titulo}</h2>
        <span className="puntos">🎯 {rellenar(t.puntos, { n: puntos })}</span>
      </div>
      <p className="panel-texto">{mision.entorno}</p>
      {pista && (
        <p className="panel-pista">
          💡 {pista}
          {verVista && pistas >= 2 && (
            <button className="enlace" onClick={verVista.alPulsar}>{verVista.texto}</button>
          )}
        </p>
      )}
      <div className="panel-botones">
        {cumplida ? (
          <button className="boton-principal" onClick={alSiguiente}>{t.siguienteMision}</button>
        ) : (
          <>
            <button className="boton-secundario" onClick={alPista} disabled={pistas >= 3}>
              💡 {t.pista} {pistas}/3
            </button>
            <button className="boton-principal" onClick={alComprobar}>{t.comprobar}</button>
          </>
        )}
      </div>
    </section>
  );
};
