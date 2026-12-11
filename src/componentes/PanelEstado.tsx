// Barras de estado e indicador general. Los nombres, iconos y colores vienen de juego.json.
import type { FC } from "react";
import type { ValoresBarras } from "../motor/barras";
import type { Barra, Datos, NivelIndicador } from "../motor/tipos";

const SIMBOLO: Record<NivelIndicador, string> = { sinCelula: "○", bien: "✔", debil: "!", peligro: "✖" };

export const Indicador: FC<{ datos: Datos; nivel: NivelIndicador }> = ({ datos, nivel }) => (
  <div className={`indicador ${nivel}`} role="status">
    <span className="simbolo" aria-hidden>{SIMBOLO[nivel]}</span>
    {datos.juego.indicador.textos[nivel]}
  </div>
);

export const BarrasEstado: FC<{ barras: Barra[]; valores: ValoresBarras }> = ({ barras, valores }) => (
  <ul className="barras">
    {barras.map((b) => {
      const v = Math.round(valores[b.id] ?? 0);
      return (
        <li key={b.id} title={`${b.nombre}: ${v}%. ${b.descripcion}`}>
          <div className="barra-titulo">
            <span className="barra-icono" aria-hidden>{b.icono}</span> {b.nombre}
            <span className="barra-valor">{v}%</span>
          </div>
          <div className="barra-fondo" role="meter" aria-label={b.nombre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}>
            <div className="barra-relleno" style={{ width: `${v}%`, background: b.color }} />
          </div>
        </li>
      );
    })}
  </ul>
);
