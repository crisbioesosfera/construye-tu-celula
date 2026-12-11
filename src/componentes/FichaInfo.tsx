// Ficha de información de un orgánulo (botón «i» de la bandeja).
// Usa el <dialog> del navegador: se cierra con Esc, con el botón o tocando fuera.
import { useEffect, useRef, type FC } from "react";
import { buscar, buscarCelula } from "../motor/reglas";
import { conArticulo, rellenar, unirLista } from "../motor/textos";
import type { Datos } from "../motor/tipos";
import { aspecto, buscarVista } from "../motor/vistas";
import { IconoOrganulo, tono } from "./dibujos";

interface Props {
  datos: Datos;
  id: string;
  /** Para los nombres de las vistas (la bacteria es un pueblo). */
  tipoCelula: string;
  alCerrar: () => void;
}

export const FichaInfo: FC<Props> = ({ datos, id, tipoCelula, alCerrar }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const o = buscar(datos, id);
  const t = datos.juego.textos;

  useEffect(() => {
    const dialogo = ref.current;
    // Sin cierre al desmontar: al quitarse de la página el diálogo desaparece solo,
    // y cerrarlo aquí dispararía onClose (React lo monta dos veces en desarrollo).
    if (dialogo && !dialogo.open) dialogo.showModal();
  }, []);

  const requisitos = o.requisitos.map((r) => conArticulo(buscar(datos, r)));

  return (
    <dialog
      ref={ref}
      className="ficha-info"
      aria-labelledby="ficha-titulo"
      onClose={alCerrar}
      onClick={(e) => e.target === ref.current && alCerrar()} // toque en el fondo oscuro
    >
      <div className="ficha-cabecera" style={{ background: tono(o.color, 0.72) }}>
        <span className="ficha-icono">
          <IconoOrganulo dibujo={o.dibujo} color={o.color} tamano={84} />
        </span>
        <h2 id="ficha-titulo">{o.nombre}</h2>
        <button className="ficha-cerrar" onClick={alCerrar} aria-label={t.cerrar} autoFocus>
          ✕
        </button>
      </div>
      <div className="ficha-cuerpo">
        <h3>{t.infoParaQue}</h3>
        <p className="ficha-texto">{o.texto}</p>
        {o.explicacion && (
          <>
            <h3>{t.infoMas}</h3>
            <p>{o.explicacion}</p>
          </>
        )}
        <p className="ficha-necesita">
          🔬 {rellenar(o.articulo.endsWith("s") ? t.infoCelulasPlural : t.infoCelulas, { lista: unirLista(o.celulas.map((c) => buscarCelula(datos, c).enPlural)) })}
        </p>
        {datos.vistas.vistas.length > 1 && (
          <>
            <h3>{t.fichaEquivalentes}</h3>
            <ul className="ficha-vistas">
              {datos.vistas.vistas.slice(1).map((v) => {
                const vista = buscarVista(datos, v.id, tipoCelula);
                const a = aspecto(datos, id, v.id, o.celulas.includes(tipoCelula) ? tipoCelula : o.celulas[0]);
                return (
                  <li key={v.id}>
                    <IconoOrganulo dibujo={a.dibujo} color={a.color} tamano={52} />
                    <span>
                      <strong>{vista.icono} {a.nombre}</strong>
                      <br />
                      {a.texto}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {requisitos.length > 0 && (
          <p className="ficha-necesita segunda">🔑 {rellenar(t.infoNecesita, { lista: unirLista(requisitos) })}</p>
        )}
      </div>
    </dialog>
  );
};
