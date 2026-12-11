// Panel de la célula averiada: qué célula es, cuántos faltan y la racha.
import type { FC } from "react";
import { rellenar } from "../motor/textos";
import type { TipoCelula, Datos } from "../motor/tipos";

interface Props {
  datos: Datos;
  celula: TipoCelula;
  cuantos: number;
  /** Si ya se ha terminado (reparada o rendida). */
  terminada: boolean;
  racha: number;
  mejorRacha: number;
  alRendirse: () => void;
  alOtra: () => void;
}

export const PanelAveria: FC<Props> = ({ datos, celula, cuantos, terminada, racha, mejorRacha, alRendirse, alOtra }) => {
  const t = datos.juego.textos;
  return (
    <section className="panel-modo averia">
      <div className="panel-cabecera">
        <span className="panel-icono" aria-hidden>🔧</span>
        <h2>{rellenar(t.averiadaTitulo, { celula: celula.nombre })}</h2>
        <span className="puntos" title={rellenar(t.mejorRacha, { n: mejorRacha })}>
          🔥 {rellenar(t.racha, { n: racha })}
        </span>
      </div>
      <p className="panel-texto">{cuantos > 1 ? t.averiadaDos : t.averiadaUno}</p>
      <div className="panel-botones">
        {!terminada && <button className="boton-secundario" onClick={alRendirse}>{t.meRindo}</button>}
        <button className={terminada ? "boton-principal" : "boton-secundario"} onClick={alOtra}>{t.otraCelula}</button>
      </div>
    </section>
  );
};
