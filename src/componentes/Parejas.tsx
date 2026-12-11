// Minijuego de parejas: tocar un orgánulo y luego su equivalente en la ciudad o la fábrica.
import { useState, type FC } from "react";
import { crearRonda, estrellasParejas } from "../motor/parejas";
import { buscar } from "../motor/reglas";
import { aMinuscula, rellenar } from "../motor/textos";
import type { Datos } from "../motor/tipos";
import { aspecto, buscarVista } from "../motor/vistas";
import { IconoOrganulo } from "./dibujos";
import { Pildoras } from "./Pildoras";
import { Tarjeta } from "./Tarjeta";

interface Props {
  datos: Datos;
  nivel: number;
  /** Vista con la que empezar (si es la célula, la primera de las otras). */
  vistaInicial: string;
  mostrar: (texto: string, tipo: "bien" | "error" | "info") => void;
}

type Lado = "izquierda" | "derecha";

export const Parejas: FC<Props> = ({ datos, nivel, vistaInicial, mostrar }) => {
  const t = datos.juego.textos;
  const otras = datos.vistas.vistas.slice(1);
  const [vista, setVista] = useState(otras.some((v) => v.id === vistaInicial) ? vistaInicial : otras[0].id);
  const [ronda, setRonda] = useState(() => crearRonda(datos, vista, nivel));
  const [elegido, setElegido] = useState<{ lado: Lado; id: string } | null>(null);
  const [hechas, setHechas] = useState<string[]>([]);
  const [fallos, setFallos] = useState(0);
  const [mal, setMal] = useState<string[]>([]);
  const [verFinal, setVerFinal] = useState(true);

  const nueva = (v = vista) => {
    setVista(v);
    setRonda(crearRonda(datos, v, nivel));
    setElegido(null);
    setHechas([]);
    setFallos(0);
    setVerFinal(true);
    mostrar(rellenar(t.parejasInstrucciones, { vista: aMinuscula(buscarVista(datos, v).nombre) }), "info");
  };

  /** El equivalente que se enseña (el ADN libre solo está en la bacteria: el de su versión). */
  const equivalenteDe = (id: string) => {
    const o = buscar(datos, id);
    return aspecto(datos, id, vista, o.celulas[0]);
  };

  const tocar = (lado: Lado, id: string) => {
    if (hechas.includes(id)) return;
    if (!elegido || elegido.lado === lado) {
      setElegido(elegido?.lado === lado && elegido.id === id ? null : { lado, id });
      return;
    }
    const [a, b] = [elegido.id, id];
    setElegido(null);
    if (a === b) {
      setHechas([...hechas, id]);
      const e = equivalenteDe(id);
      mostrar(rellenar(t.parejasBien, { organulo: aMinuscula(buscar(datos, id).nombre), equivalente: aMinuscula(e.nombre), texto: e.texto }), "bien");
    } else {
      setFallos(fallos + 1);
      setMal([`${elegido.lado}-${a}`, `${lado}-${b}`]);
      setTimeout(() => setMal([]), 450);
      mostrar(t.parejasMal, "error");
    }
  };

  const terminada = hechas.length === ronda.izquierda.length;
  const estrellas = estrellasParejas(datos, fallos);
  const v = buscarVista(datos, vista);

  const ficha = (lado: Lado, id: string) => {
    const hecha = hechas.includes(id);
    const a = lado === "izquierda" ? aspecto(datos, id, datos.vistas.vistas[0].id, buscar(datos, id).celulas[0]) : equivalenteDe(id);
    const clases = [
      "ficha-pareja",
      hecha && "hecha",
      elegido?.lado === lado && elegido.id === id && "seleccionado",
      mal.includes(`${lado}-${id}`) && "sacudida",
    ];
    return (
      <li key={id}>
        <button className={clases.filter(Boolean).join(" ")} onClick={() => tocar(lado, id)} aria-pressed={elegido?.id === id && elegido.lado === lado}>
          <IconoOrganulo dibujo={a.dibujo} color={a.color} tamano={52} />
          <span className="nombre">{a.nombre}</span>
          {hecha && <span className="numero" aria-hidden>{hechas.indexOf(id) + 1}</span>}
        </button>
      </li>
    );
  };

  return (
    <section className="parejas">
      <div className="parejas-cabecera">
        <Pildoras
          opciones={otras}
          actual={vista}
          etiqueta={t.elegirVista}
          alElegir={(id) => nueva(id)}
          variante="modos"
        />
        <span className="puntos">✗ {rellenar(t.parejasFallos, { n: fallos })}</span>
        <button className="boton-secundario" onClick={() => nueva()}>{t.otraRonda}</button>
      </div>
      <div className="parejas-tablero">
        <div>
          <h2>🔬 {t.parejasOrganulos}</h2>
          <ul>{ronda.izquierda.map((id) => ficha("izquierda", id))}</ul>
        </div>
        <div className="derecha">
          <h2>{v.icono} {v.nombre}</h2>
          <ul>{ronda.derecha.map((id) => ficha("derecha", id))}</ul>
        </div>
      </div>
      {terminada && verFinal && (
        <Tarjeta
          icono="🧩"
          titulo={t.parejasFin}
          variante="exito"
          textoCerrar={t.cerrar}
          alCerrar={() => setVerFinal(false)}
          botones={[{ texto: t.otraRonda, principal: true, alPulsar: () => nueva() }]}
        >
          <p className="estrellas" aria-label={`${estrellas} de 3 estrellas`}>
            {[1, 2, 3].map((i) => <span key={i} className={i <= estrellas ? "llena" : "vacia"}>★</span>)}
          </p>
          <p className="tarjeta-puntos">{rellenar(t.parejasFallos, { n: fallos })}</p>
        </Tarjeta>
      )}
    </section>
  );
};
