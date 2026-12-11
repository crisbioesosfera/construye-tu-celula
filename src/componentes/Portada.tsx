// Pantalla de inicio: título, una frase y el botón para empezar. Alrededor flotan los
// dibujos de los orgánulos del juego (salen de organelos.json, no hay nada fijo aquí).
import type { FC } from "react";
import type { Datos } from "../motor/tipos";
import { IconoOrganulo } from "./dibujos";

interface Props {
  datos: Datos;
  alEmpezar: () => void;
}

/** Sitios alrededor del título (en % de la pantalla) para los orgánulos que flotan. */
const SITIOS = [
  [12, 18], [86, 16], [7, 52], [92, 50], [16, 84], [84, 84], [32, 8], [68, 7], [30, 92], [70, 92],
];

export const Portada: FC<Props> = ({ datos, alEmpezar }) => {
  const p = datos.juego.portada!;
  const piezas = datos.organelos.filter((o) => o.capa === "pieza").slice(0, SITIOS.length);
  return (
    <main className="portada">
      <div className="portada-fondo" aria-hidden>
        {piezas.map((o, i) => (
          <span
            key={o.id}
            className="portada-organulo"
            style={{ left: `${SITIOS[i][0]}%`, top: `${SITIOS[i][1]}%`, animationDelay: `${-i * 0.9}s` }}
          >
            <IconoOrganulo dibujo={o.dibujo} color={o.color} tamano={96} />
          </span>
        ))}
      </div>
      <div className="portada-centro">
        <h1 className="portada-titulo">
          {p.titulo.map((parte, i) => (
            <span key={i} className={i === p.titulo.length - 1 ? "resalte" : undefined}>{parte}</span>
          ))}
        </h1>
        <p className="portada-subtitulo">{p.subtitulo}</p>
        <p className="portada-texto">{p.texto}</p>
        <button className="boton-principal portada-boton" onClick={alEmpezar} autoFocus>
          {p.boton} →
        </button>
      </div>
      {p.pie && <p className="portada-pie">{p.pie}</p>}
    </main>
  );
};
