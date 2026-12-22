// La célula grande, en corte como en los libros de texto. Dibuja lo que dice el motor;
// no decide nada: solo avisa de toques y arrastres.
import { useMemo, useRef, type FC } from "react";
import { barrasVisibles, calcularBarras, estaArrugada, tieneFormaRigida } from "../motor/barras";
import { buscarCelula, estaPuesto, segundosParaDeshacerse, situacionUnidad, unidadesActivas, version } from "../motor/reglas";
import type { Datos, EstadoCelula, Organulo } from "../motor/tipos";
import { aMinuscula, rellenar } from "../motor/textos";
import { aspecto, enOtrasVistas, equivalente, puertasEn, vistaReal } from "../motor/vistas";
import { useReloj } from "../hooks/useReloj";
import type { Origen } from "../hooks/useArrastrar";
import { dibujos, tono } from "./dibujos";
import { medidasDibujo } from "./dibujos/nombres";
import { conexiones } from "./dibujos/conexiones";
import { envolver } from "./envolver";
import {
  aleatorio, angulosPuertas, CENTRO, curvaSuave, puntoDelBorde, posicionPieza, puntosBorde, RADIOS, SEPARACION_PARED, VISTA, type OpcionesBorde,
} from "./formaCelula";
import { Particulas } from "./Particulas";

/** Máximo de proteínas atascadas por unidad de «transporte» sin destino. */
const MAX_ATASCO = 24;

const TINTA = "#14213D";

interface Props {
  datos: Datos;
  estado: EstadoCelula;
  /** De 0 a 1: velocidad y viveza (según la energía). */
  ritmo: number;
  /** Se está arrastrando algo desde la bandeja (para resaltar la célula). */
  recibiendo: boolean;
  /** Se está arrastrando esta pieza fuera de la célula. */
  sacando: string | null;
  sacudida: boolean;
  /** Destello de luz al subir la energía: identificador de cada destello (o null). Brillan los
   *  orgánulos que dan esa energía (los que suman a la barra de ritmo, p. ej. las mitocondrias). */
  destello?: number | null;
  empezarArrastre: (e: React.PointerEvent, id: string, origen: Origen) => void;
  alTocarCelula: () => void;
  /** Vista en la que se dibuja (célula, ciudad, fábrica…). */
  vista: string;
  /** Si las unidades paradas se deshacen al rato (para animar sus últimos momentos). */
  seDeshacen?: boolean;
  /** Si se está revelando: desde cuándo y desde qué vista (cada pieza se transforma en la de verdad). */
  revelacion?: { desde: number; de: string } | null;
}

/** Revelación: segundos entre pieza y pieza, y lo que tarda cada una en transformarse. */
const PASO = 0.28;
const TRANSFORMA = 0.7;
/** Lo que dura la revelación entera con «piezas» piezas, en milisegundos. */
export const duracionRevelacion = (piezas: number) => (PASO * Math.max(0, piezas - 1) + TRANSFORMA + 0.5) * 1000;
/** Segundos que dura la animación de deshacerse (al final del parpadeo). */
const DESHACERSE = 0.8;
const entre01 = (x: number) => Math.max(0, Math.min(1, x));

/** Granitos del citoplasma, siempre en el mismo sitio. */
const GRANITOS = (() => {
  const azar = aleatorio(7);
  return Array.from({ length: 70 }, () => {
    const a = azar() * Math.PI * 2, r = Math.sqrt(azar()) * 0.95;
    return [CENTRO.x + Math.cos(a) * RADIOS.x * r, CENTRO.y + Math.sin(a) * RADIOS.y * r, 2 + azar() * 3];
  });
})();

/** Manchas de residuos: como mucho cuántas, y en qué sitios (siempre los mismos). */
const MAX_MANCHAS = 14;
const MANCHAS = (() => {
  const azar = aleatorio(11);
  return Array.from({ length: MAX_MANCHAS }, () => {
    const a = azar() * Math.PI * 2, r = 0.25 + Math.sqrt(azar()) * 0.55;
    const puntas = Array.from({ length: 9 }, (_, i) => {
      const b = (i / 9) * Math.PI * 2, rr = 13 + azar() * 9;
      return `${(Math.cos(b) * rr).toFixed(1)} ${(Math.sin(b) * rr).toFixed(1)}`;
    });
    return { x: CENTRO.x + Math.cos(a) * RADIOS.x * r, y: CENTRO.y + Math.sin(a) * RADIOS.y * r, d: `M${puntas.join(" L")} Z`, giro: azar() * 360 };
  });
})();

/** Una mancha de residuos (aparece poco a poco: «cuanto» de 0 a 1). */
const Mancha = ({ m, cuanto, t, k }: { m: (typeof MANCHAS)[number]; cuanto: number; t: number; k: number }) => (
  <g transform={`translate(${m.x} ${m.y + Math.sin(t * 0.7 + k) * 2}) rotate(${m.giro}) scale(${0.4 + 0.6 * cuanto})`} opacity={cuanto}>
    <path d={m.d} fill="#8A6B3E" stroke="#4A3920" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={-4} cy={-3} r={3.5} fill="#4A3920" />
    <circle cx={6} cy={4} r={2.5} fill="#4A3920" />
  </g>
);

/** Lo que ocupa una pieza (para dibujar primero las grandes, como la vacuola). */
const area = (o: Organulo) => {
  const m = medidasDibujo[o.dibujo];
  return m ? m.rx * m.ry * (o.tamano ?? 1) ** 2 : 0;
};

interface AspectoPieza { dibujo: string; color: string; girar: boolean; titulo?: string }

function Pieza({ o, a, indice, t, arrugada, clase, alPulsar, opacidad = 1, escala = 1 }: {
  o: Organulo; a: AspectoPieza; indice: number; t: number; arrugada: number; clase: string;
  alPulsar?: (e: React.PointerEvent) => void; opacidad?: number; escala?: number;
}) {
  const D = dibujos[a.dibujo]?.Dibujo;
  if (!D || !o.posiciones?.[indice] || opacidad <= 0) return null;
  const p = posicionPieza(o.posiciones[indice], indice, t, arrugada);
  // Los edificios y las máquinas no se giran (se verían tumbados); solo se balancean un poco.
  const giro = a.girar ? p.giro : (p.giro - (o.posiciones[indice].giro ?? 0)) * 0.5;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${giro}) scale(${(o.tamano ?? 1) * escala})`}
      className={clase} onPointerDown={alPulsar} opacity={opacidad}>
      {a.titulo && <title>{a.titulo}</title>}
      <D color={a.color} />
    </g>
  );
}

/**
 * Puertas fijas del borde (transportadores de membrana, aduanas, barreras). En la célula
 * atraviesan la membrana; en la ciudad y la fábrica van de pie sobre la muralla o la valla.
 */
function PuertasBorde({ dibujo, color, nombre, cuantas, girar, t, forma, tamano = 1 }: {
  dibujo: string; color: string; nombre: string; cuantas: number; girar: boolean; t: number; forma: OpcionesBorde; tamano?: number;
}) {
  const D = dibujos[dibujo]?.Dibujo;
  if (!D) return null;
  return (
    <g className="puertas" pointerEvents="visiblePainted">
      {angulosPuertas(cuantas).map((a, i) => {
        const p = puntoDelBorde(a, t, forma);
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${girar ? p.haciaFuera + 180 : 0}) scale(${tamano})`}>
            <title>{nombre}</title>
            <D color={color} />
          </g>
        );
      })}
    </g>
  );
}

/** Borde de la célula: doble línea (bicapa), discontinua (pared), almenas, postes o ladrillos. */
function Trazo({ d, color, grosor, linea }: { d: string; color: string; grosor: number; linea?: string }) {
  return (
    <g pointerEvents="none">
      {linea === "almenas" && (
        <>
          <path d={d} fill="none" stroke={TINTA} strokeWidth={grosor + 26} strokeDasharray="22 14" strokeDashoffset={2} />
          <path d={d} fill="none" stroke={color} strokeWidth={grosor + 19} strokeDasharray="18 18" />
        </>
      )}
      {linea === "postes" && (
        <>
          <path d={d} fill="none" stroke={TINTA} strokeWidth={grosor + 22} strokeDasharray="13 27" strokeDashoffset={2} />
          <path d={d} fill="none" stroke={color} strokeWidth={grosor + 15} strokeDasharray="9 31" />
        </>
      )}
      <path d={d} fill="none" stroke={TINTA} strokeWidth={linea === "postes" ? grosor * 0.5 + 7 : grosor + 7} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={linea === "postes" ? grosor * 0.5 : grosor} strokeLinejoin="round" />
      {linea === "fina" && <path d={d} fill="none" stroke={tono(color, 0.6)} strokeWidth={5} />}
      {linea === "discontinua" && <path d={d} fill="none" stroke={tono(color, -0.3)} strokeWidth={4} strokeDasharray="16 12" />}
      {linea === "ladrillos" && <path d={d} fill="none" stroke={tono(color, -0.35)} strokeWidth={grosor - 6} strokeDasharray="3 24" />}
      {linea === "almenas" && <path d={d} fill="none" stroke={tono(color, -0.25)} strokeWidth={3} />}
    </g>
  );
}

/** Patrones que se dibujan encima de otro fondo, sin rellenar (p. ej. el citoesqueleto). */
const SOLO_TRAZO = new Set(["fibras", "vigas"]);

/** Red de fibras del citoesqueleto: unas líneas largas que cruzan la célula y se mueven un poco. */
const FIBRAS = Array.from({ length: 16 }, (_, i) => {
  const r = aleatorio(i * 7 + 3);
  r(); const a = ((i * 0.618 + r() * 0.3) % 1) * Math.PI, x = CENTRO.x + (r() - 0.5) * 760, y = CENTRO.y + (r() - 0.5) * 520;
  return { x, y, dx: Math.cos(a) * 520, dy: Math.sin(a) * 520, curva: (r() - 0.5) * 140, fase: r() * 6 };
});

/** Dibujo del suelo dentro de la célula: granitos (citoplasma), calles, baldosas, fibras o vigas. */
function Patron({ patron, color, t, desordenado = false }: { patron: string; color: string; t: number; desordenado?: boolean }) {
  if (patron === "fibras") {
    // Desordenadas (sin quien las organice, p. ej. sin centrosoma): más cortas, rotas,
    // torcidas y temblando, cada una hacia un lado.
    return (
      <g fill="none" strokeLinecap="round" opacity={0.45}>
        {FIBRAS.map((f, i) => {
          const giro = desordenado ? 0.9 * Math.sin(t * 1.7 + f.fase * 3) : 0;
          const largo = desordenado ? 0.45 : 1;
          const dx = (f.dx * Math.cos(giro) - f.dy * Math.sin(giro)) * largo;
          const dy = (f.dx * Math.sin(giro) + f.dy * Math.cos(giro)) * largo;
          const c = f.curva * (desordenado ? 3 * Math.sin(t * 2.3 + f.fase) : 1 + 0.15 * Math.sin(t * 0.6 + f.fase));
          const d = `M${f.x - dx} ${f.y - dy} Q${f.x - dy * c / 520} ${f.y + dx * c / 520} ${f.x + dx} ${f.y + dy}`;
          return <path key={i} d={d} stroke={color} strokeWidth={i % 3 ? 2.5 : 5} strokeDasharray={desordenado ? "26 18" : undefined} />;
        })}
      </g>
    );
  }
  if (patron === "vigas") {
    const d = [
      ...Array.from({ length: 6 }, (_, i) => `M${CENTRO.x - 450 + i * 180} 0 V800`),
      ...Array.from({ length: 5 }, (_, i) => `M0 ${CENTRO.y - 360 + i * 180} H1000`),
    ].join(" ");
    const cruces = Array.from({ length: 5 }, (_, i) => CENTRO.x - 450 + i * 180).flatMap((x) =>
      Array.from({ length: 4 }, (_, j) => CENTRO.y - 360 + j * 180).map((y) => `M${x} ${y} L${x + 180} ${y + 180} M${x + 180} ${y} L${x} ${y + 180}`));
    return (
      <g fill="none" opacity={0.5} strokeDasharray={desordenado ? "60 30" : undefined}
        transform={desordenado ? `rotate(${4 * Math.sin(t * 1.8)} ${CENTRO.x} ${CENTRO.y}) skewX(${6 * Math.sin(t * 1.3)})` : undefined}>
        <path d={cruces.join(" ")} stroke={color} strokeWidth={2.5} />
        <path d={d} stroke={TINTA} strokeWidth={9} />
        <path d={d} stroke={color} strokeWidth={5} />
      </g>
    );
  }
  if (patron === "calles") {
    const horizontales = [CENTRO.y - 140, CENTRO.y + 125];
    const verticales = [CENTRO.x - 190, CENTRO.x + 10, CENTRO.x + 210];
    const d = [
      ...horizontales.map((y) => `M0 ${y} H1000`),
      ...verticales.map((x) => `M${x} 0 V800`),
    ].join(" ");
    return (
      <g>
        <path d={d} stroke="#A9A59A" strokeWidth={40} />
        <path d={d} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="18 14" />
      </g>
    );
  }
  if (patron === "baldosas") {
    const d = [
      ...Array.from({ length: 12 }, (_, i) => `M${i * 85} 0 V800`),
      ...Array.from({ length: 10 }, (_, i) => `M0 ${i * 85} H1000`),
    ].join(" ");
    return (
      <g>
        <path d={d} stroke={tono(color, -0.15)} strokeWidth={4} />
        <path d={`M0 ${CENTRO.y + 210} H1000 M0 ${CENTRO.y - 215} H1000`} stroke="#F5B82E" strokeWidth={10} strokeDasharray="30 20" />
      </g>
    );
  }
  return (
    <g>
      {GRANITOS.map(([x, y, r], i) => (
        <circle key={i} cx={x + 3 * Math.sin(t + i)} cy={y + 3 * Math.cos(t * 0.8 + i)} r={r} fill={tono(color, -0.3)} />
      ))}
    </g>
  );
}

/** Animación de la célula rota: la membrana se parte y todo se desparrama y cae. */
function CelulaRota({ datos, estado, rota, ahora, forma, aspectoDe }: {
  datos: Datos; estado: EstadoCelula; rota: NonNullable<EstadoCelula["rota"]>; ahora: number; forma: OpcionesBorde;
  aspectoDe: (o: Organulo) => AspectoPieza;
}) {
  const e = Math.max(0, (ahora - rota.desde) / 1000);
  const membrana = datos.organelos.find((o) => o.capa === "contorno")!;
  const pared = datos.organelos.find((o) => o.capa === "exterior" && rota.unidades[o.id]);
  const trozos = 8;
  const borde = curvaSuave(puntosBorde(0, forma));
  const caer = (x: number, y: number, i: number, v = 1.3) =>
    `translate(${(x - CENTRO.x) * e * v} ${(y - CENTRO.y) * e * v + 380 * e * e}) rotate(${e * 55 * (i % 2 ? 1 : -1)} ${x} ${y})`;

  const anillo = (opciones: OpcionesBorde, color: string, grosor: number, clave: string) => {
    const puntos = puntosBorde(0, { ...opciones, cuantos: 64 });
    const porTrozo = puntos.length / trozos;
    return Array.from({ length: trozos }, (_, i) => {
      const trozo = puntos.slice(i * porTrozo, (i + 1) * porTrozo + 1);
      if (i === trozos - 1) trozo.push(puntos[0]);
      const medio = trozo[Math.floor(trozo.length / 2)];
      const d = curvaSuave(trozo, false);
      return (
        <g key={`${clave}${i}`} opacity={Math.max(0, 1 - e / 2.2)} transform={caer(medio[0], medio[1], i, 0.7)}>
          <path d={d} fill="none" stroke={TINTA} strokeWidth={grosor + 7} strokeLinecap="round" />
          <path d={d} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" />
        </g>
      );
    });
  };

  return (
    <g pointerEvents="none">
      {datos.organelos.filter((o) => o.capa === "fondo" && rota.unidades[o.id]).map((o) => (
        <path key={o.id} d={borde} fill={aspectoDe(o).color}
          transform={`translate(${CENTRO.x} ${CENTRO.y + 200 * e * e}) scale(${1 + e * 0.5}) translate(${-CENTRO.x} ${-CENTRO.y})`}
          opacity={Math.max(0, 1 - e / 1.2)} />
      ))}
      {datos.organelos.filter((o) => o.capa === "pieza").flatMap((base) => {
        const o = version(datos, base.id, estado.tipoCelula);
        return Array.from({ length: rota.unidades[o.id] ?? 0 }, (_, u) => {
          const p = o.posiciones![u];
          return (
            <g key={`${o.id}-${u}`} opacity={Math.max(0, 1 - e / 2.4)} transform={caer(p.x, p.y, u)}>
              <Pieza o={o} a={aspectoDe(o)} indice={u} t={0} arrugada={0} clase="pieza" />
            </g>
          );
        });
      })}
      {anillo(forma, aspectoDe(membrana).color, 19, "m")}
      {pared && anillo({ ...forma, hacia: SEPARACION_PARED }, aspectoDe(pared).color, 26, "p")}
    </g>
  );
}

export const Celula: FC<Props> = ({
  datos, estado, ritmo, recibiendo, sacando, sacudida, destello = null, empezarArrastre, alTocarCelula, vista, revelacion, seDeshacen = false,
}) => {
  const { t, ahora } = useReloj(ritmo);
  const tipo = buscarCelula(datos, estado.tipoCelula);
  const v = (o: Organulo) => version(datos, o.id, estado.tipoCelula, estado.nivel);
  const membrana = datos.organelos.find((o) => o.capa === "contorno")!;
  const pared = datos.organelos.find((o) => o.capa === "exterior" && estaPuesto(estado, o.id));
  const fondos = datos.organelos.filter((o) => o.capa === "fondo");
  const apendices = datos.organelos.filter((o) => o.capa === "apendice").map(v);
  const piezas = datos.organelos.filter((o) => o.capa === "pieza").map(v).sort((a, b) => area(b) - area(a));
  const hayCelula = estaPuesto(estado, membrana.id);

  // La forma cambia poco a poco (al poner la pared, al quitar la vacuola…), no de golpe.
  const suave = useRef({ rigidez: 0, arrugada: 0 });
  const objetivo = {
    rigidez: tieneFormaRigida(datos, estado, ahora) ? 1 : 0,
    arrugada: hayCelula && estaArrugada(datos, estado, ahora) ? 1 : 0,
  };
  suave.current.rigidez += (objetivo.rigidez - suave.current.rigidez) * 0.1;
  suave.current.arrugada += (objetivo.arrugada - suave.current.arrugada) * 0.06;
  const { rigidez, arrugada } = suave.current;
  const forma: OpcionesBorde = { forma: tipo.formaRigida?.forma, rigidez };

  const activas = useMemo(
    () => Object.fromEntries(datos.organelos.map((o) => [o.id, unidadesActivas(datos, estado, o.id, ahora)])),
    [datos, estado, ahora],
  );
  const borde = curvaSuave(puntosBorde(t, { ...forma, arrugada }));

  // Lo que se acumula poco a poco: proteínas atascadas (sin destino) y manchas de residuos
  // (cuando la barra de suciedad, p. ej. Limpieza, está baja). Suben despacio y bajan rápido.
  const acumulado = useRef({ t, atasco: {} as Record<string, number>, manchas: 0 });
  const dt = Math.max(0, Math.min(0.2, t - acumulado.current.t));
  acumulado.current.t = t;
  const organulosAhora = useMemo(() => datos.organelos.map(v), [datos, estado.tipoCelula, estado.nivel]); // eslint-disable-line react-hooks/exhaustive-deps
  for (const o of organulosAhora) {
    if (o.particulas !== "transporte") continue;
    const atascado = (activas[o.id] ?? 0) > 0 && !(o.rutaHacia && activas[o.rutaHacia]);
    const antes = acumulado.current.atasco[o.id] ?? 0;
    acumulado.current.atasco[o.id] = atascado ? Math.min(MAX_ATASCO, antes + dt * 0.9) : Math.max(0, antes - dt * 6);
  }
  const suciedad = datos.juego.suciedad?.barra;
  const conSuciedad = !!suciedad && hayCelula && barrasVisibles(datos, estado.tipoCelula, estado.nivel).some((b) => b.id === suciedad);
  const limpio = conSuciedad ? calcularBarras(datos, estado, ahora)[suciedad!] ?? 100 : 100;
  const manchasObjetivo = limpio >= datos.juego.indicador.debilPorDebajoDe ? 0 : MAX_MANCHAS * (1 - limpio / datos.juego.indicador.debilPorDebajoDe);
  const m = acumulado.current.manchas;
  acumulado.current.manchas = manchasObjetivo > m ? Math.min(manchasObjetivo, m + dt * 0.5) : Math.max(manchasObjetivo, m - dt * 3);
  const manchas = acumulado.current.manchas;
  // Sin energía la célula se ve apagada (gris y algo oscura); cada unidad de energía le devuelve color.
  const minimo = datos.juego.ritmo.minimo;
  const energia = Math.max(0, Math.min(1, (ritmo - minimo) / (1 - minimo)));
  // Sin energía sigue teniendo color, pero más apagado.
  const colores = `saturate(${0.45 + 0.55 * energia}) brightness(${0.93 + 0.07 * energia})`;
  // Lo que da la energía (p. ej. las mitocondrias) es lo que se ilumina al subir.
  const barraRitmo = datos.juego.ritmo.barra;
  const emisores = piezas.filter((o) => (o.barras?.[barraRitmo] ?? 0) > 0);

  /** Cómo se dibuja cada cosa en una vista. */
  const aspectoEn = (vistaId: string) => (o: Organulo): AspectoPieza & { linea?: string; patron?: string } => {
    const a = aspecto(datos, o.id, vistaId, estado.tipoCelula);
    const e = equivalente(datos, o.id, vistaId, estado.tipoCelula);
    return {
      dibujo: a.dibujo,
      color: a.color,
      girar: a.real,
      titulo: `${a.nombre} — ${enOtrasVistas(datos, o.id, vistaId, estado.tipoCelula)}`,
      linea: e?.linea ?? (o.capa === "contorno" ? "fina" : "discontinua"),
      patron: e?.patron ?? o.patron ?? "granitos",
    };
  };

  // Capas a dibujar: normalmente una (la vista actual); al revelar, la de antes desapareciendo
  // pieza a pieza y la célula de verdad apareciendo.
  const segundos = revelacion ? (ahora - revelacion.desde) / 1000 : 0;
  const total = revelacion ? duracionRevelacion(piezas.reduce((n, o) => n + (estado.unidades[o.id] ?? 0), 0)) / 1000 : 1;
  const final = entre01(segundos / total);
  const capas = revelacion
    ? [
        { vista: revelacion.de, opacidad: 1 - final, pieza: (k: number) => 1 - entre01((segundos - PASO * k) / TRANSFORMA) },
        { vista: vistaReal(datos), opacidad: final, pieza: (k: number) => entre01((segundos - PASO * k) / TRANSFORMA) },
      ]
    : [{ vista, opacidad: 1, pieza: () => 1 }];

  const clic = (e: React.MouseEvent) => {
    if ((e.target as Element).closest(".pieza")) return; // los toques en piezas van aparte
    alTocarCelula();
  };

  // Todas las unidades, en orden de dibujo (para escalonar la revelación).
  // En la vista célula, lo que envuelve a otra pieza (el retículo al núcleo) se coloca a su alrededor.
  const enVista = (o: Organulo, vistaId: string) =>
    (vistaId === vistaReal(datos) && envolver(o, organulosAhora, estado.unidades)) || o;
  const unidadesEnOrden = piezas.flatMap((o) => Array.from({ length: estado.unidades[o.id] ?? 0 }, (_, u) => ({ o, u })));

  return (
    <svg
      className={`celula ${sacudida ? "sacudida" : ""} ${destello !== null && !sacudida ? "destello" : ""}`}
      viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.ancho} ${VISTA.alto}`}
      role="img"
      aria-label={tipo.nombre}
    >
      {estado.rota ? (
        <CelulaRota datos={datos} estado={estado} rota={estado.rota} ahora={ahora} forma={forma} aspectoDe={aspectoEn(vista)} />
      ) : !hayCelula ? (
        <g data-zona="celula" onClick={clic}>
          <ellipse cx={CENTRO.x} cy={CENTRO.y} rx={RADIOS.x} ry={RADIOS.y} pointerEvents="all"
            className={`hueco ${recibiendo ? "recibiendo" : ""}`} />
          <text x={CENTRO.x} y={CENTRO.y} className="hueco-texto" textAnchor="middle" dominantBaseline="middle">
            {(() => {
              const b = aspecto(datos, membrana.id, vista, estado.tipoCelula);
              return rellenar(datos.juego.textos.arrastraAqui, { borde: `${b.articulo} ${aMinuscula(b.nombre)}` });
            })()}
          </text>
        </g>
      ) : (
        <g data-zona="celula" onClick={clic} className={recibiendo ? "recibiendo" : ""}
          style={{ filter: colores, transition: "filter 0.8s ease" }} pointerEvents={revelacion ? "none" : undefined}>
          <defs>
            <clipPath id="interior"><path d={borde} /></clipPath>
            <radialGradient id="luz-encendida">
              <stop offset="0.45" stopColor="#FFE066" stopOpacity="1" />
              <stop offset="1" stopColor="#F5B82E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="luz-energia">
              <stop offset="0.3" stopColor="#FFF3B0" stopOpacity="0" />
              <stop offset="0.62" stopColor="#FFD23F" stopOpacity="0.8" />
              <stop offset="1" stopColor="#F5B82E" stopOpacity="0" />
            </radialGradient>
          </defs>
          {capas.map((c) => {
            const a = aspectoEn(c.vista);
            return (
              <g key={`fondo-${c.vista}`} opacity={c.opacidad}>
                {/* La pared va por fuera y no encoge: si la célula se arruga, se separa de ella. */}
                {pared && (
                  <g className={`exterior ${situacionUnidad(datos, estado, pared.id, 0, ahora)}`}>
                    <path d={curvaSuave(puntosBorde(t, { ...forma, hacia: SEPARACION_PARED + 12 }))} fill={tono(a(pared).color, 0.85)} pointerEvents="all" />
                    <Trazo d={curvaSuave(puntosBorde(t, { ...forma, hacia: SEPARACION_PARED }))} color={a(pared).color} grosor={26} linea={a(pared).linea} />
                  </g>
                )}
                <path d={borde} fill="#FBFCFD" />
                {fondos.filter((o) => estaPuesto(estado, o.id)).map((o) => (
                  <g key={o.id} clipPath="url(#interior)" className={`fondo ${situacionUnidad(datos, estado, o.id, 0, ahora)}`}>
                    {!SOLO_TRAZO.has(a(o).patron!) && <path d={borde} fill={a(o).color} />}
                    <Patron patron={a(o).patron!} color={a(o).color} t={t}
                      desordenado={situacionUnidad(datos, estado, o.id, 0, ahora) !== "activo"} />
                  </g>
                ))}
              </g>
            );
          })}
          <Particulas organelos={organulosAhora} activas={activas} t={t} tipos={["nutrientes"]} forma={forma} arrugada={arrugada} />
          {/* Tramos entre piezas (vías, cinta), debajo de ellas: de cada unidad a la más cercana de su destino. */}
          {capas.map((c) =>
            organulosAhora.flatMap((o) => {
              const e = equivalente(datos, o.id, c.vista, estado.tipoCelula);
              const D = e?.conexion ? conexiones[e.conexion] : undefined;
              const destino = o.rutaHacia ? organulosAhora.find((x) => x.id === o.rutaHacia) : undefined;
              const n = Math.min(estado.unidades[o.id] ?? 0, o.posiciones?.length ?? 0);
              const m = destino ? Math.min(estado.unidades[destino.id] ?? 0, destino.posiciones?.length ?? 0) : 0;
              if (!D || !destino || !n || !m) return [];
              const sitios = Array.from({ length: m }, (_, k) => posicionPieza(destino.posiciones![k], k, t, arrugada));
              const salidas = Array.from({ length: n }, (_, u) => posicionPieza(o.posiciones![u], u, t, arrugada));
              const lejos = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
              const cerca = (lista: { x: number; y: number }[], p: { x: number; y: number }) =>
                lista.reduce((mejor, x, i) => (lejos(x, p) < lejos(lista[mejor], p) ? i : mejor), 0);
              // Cada unidad va a su destino más cercano, y a cada destino llega al menos un tramo
              // (con un retículo y dos Golgi, las vías llegan a los dos).
              const tramos = new Set<string>();
              salidas.forEach((p, u) => tramos.add(`${u}-${cerca(sitios, p)}`));
              sitios.forEach((h, k) => tramos.add(`${cerca(salidas, h)}-${k}`));
              return [...tramos].map((par) => {
                const [u, k] = par.split("-").map(Number);
                return (
                  <g key={`con-${c.vista}-${o.id}-${par}`} opacity={c.opacidad * c.pieza(0)} pointerEvents="none">
                    <D desde={salidas[u]} hasta={sitios[k]} color={e!.color} t={t} />
                  </g>
                );
              });
            }),
          )}
          {/* Los orgánulos que dan energía (las mitocondrias) se quedan «encendidos» mientras funcionan:
              un resplandor suave detrás de cada uno, que late despacio. */}
          {!revelacion &&
            emisores.map((x) => enVista(x, vista)).flatMap((o) =>
              Array.from({ length: Math.min(estado.unidades[o.id] ?? 0, o.posiciones?.length ?? 0) }, (_, u) => {
                if (situacionUnidad(datos, estado, o.id, u, ahora) !== "activo") return null;
                const p = posicionPieza(o.posiciones![u], u, t, arrugada);
                const r = (medidasDibujo[aspectoEn(vista)(o).dibujo]?.rx ?? 60) * (o.tamano ?? 1) * 1.15;
                return (
                  <circle key={`encendido-${o.id}-${u}`} className="encendido" cx={p.x} cy={p.y} r={r}
                    fill="url(#luz-encendida)" pointerEvents="none" style={{ animationDelay: `${-u * 0.7}s` }} />
                );
              }),
            )}
          {capas.map((c) => {
            const a = aspectoEn(c.vista);
            return unidadesEnOrden.map(({ o, u }, k) => {
              const situacion = situacionUnidad(datos, estado, o.id, u, ahora);
              const fuera = sacando === o.id && u === (estado.unidades[o.id] ?? 0) - 1;
              // Últimos momentos de una unidad parada: se encoge y se desvanece antes de desaparecer.
              const queda = seDeshacen && situacion === "parado" ? segundosParaDeshacerse(datos, estado, o.id, u, ahora) : null;
              const fin = queda !== null && queda < DESHACERSE ? queda / DESHACERSE : 1;
              const op = c.pieza(k) * fin;
              const crece = (c.vista === vistaReal(datos) && revelacion ? 0.6 + 0.4 * op : revelacion ? 1 + 0.25 * (1 - op) : 1) * (0.3 + 0.7 * fin);
              const ov = enVista(o, c.vista);
              return (
                <Pieza key={`${c.vista}-${o.id}-${u}`} o={ov} a={ov === o ? a(o) : { ...a(o), dibujo: ov.dibujo }} indice={u} t={t} arrugada={arrugada}
                  clase={`pieza ${situacion} ${fuera ? "saliendo" : ""}`} opacidad={op} escala={crece}
                  alPulsar={(e) => empezarArrastre(e, o.id, "celula")} />
              );
            });
          })}
          {manchas > 0 && (
            <g pointerEvents="none" clipPath="url(#interior)" className="manchas">
              {MANCHAS.slice(0, Math.ceil(manchas)).map((mm, k) => (
                <Mancha key={k} m={mm} k={k} t={t} cuanto={Math.min(1, manchas - k)} />
              ))}
            </g>
          )}
          <Particulas organelos={organulosAhora.map((o) => enVista(o, vista))} activas={activas} t={t} tipos={["proteinas", "transporte", "envio", "lipidos", "energia", "glucosa"]}
            forma={forma} arrugada={arrugada} atasco={acumulado.current.atasco}
            formaPieza={(o) => {
              const a = aspectoEn(vista)(o);
              const e = equivalente(datos, o.id, vista, estado.tipoCelula);
              return { largo: medidasDibujo[a.dibujo]?.rx ?? 70, girar: a.girar, conexion: !!e?.conexion, viajero: e?.viajero };
            }} />
          {/* Apéndices (el flagelo): salen del borde hacia fuera, por debajo de él. */}
          {capas.map((c) =>
            apendices.filter((o) => estaPuesto(estado, o.id)).map((o) => {
              const a = aspectoEn(c.vista)(o);
              const D = dibujos[a.dibujo]?.Dibujo;
              const p = puntoDelBorde(((o.angulo ?? 180) * Math.PI) / 180, t, { ...forma, arrugada, hacia: pared ? SEPARACION_PARED : 0 });
              return D && (
                <g key={`ap-${c.vista}-${o.id}`} opacity={c.opacidad * c.pieza(0)}
                  className={`pieza ${situacionUnidad(datos, estado, o.id, 0, ahora)}`}
                  transform={`translate(${p.x} ${p.y}) rotate(${p.haciaFuera}) scale(${o.tamano ?? 1}) translate(${(medidasDibujo[a.dibujo]?.rx ?? 0) - 4} 0)`}
                  onPointerDown={(e) => empezarArrastre(e, o.id, "celula")}>
                  <title>{a.titulo}</title>
                  <D color={a.color} />
                </g>
              );
            }),
          )}
          {/* El borde (membrana, muralla, valla), encima de todo. */}
          {capas.map((c) => (
            <g key={`borde-${c.vista}`} opacity={c.opacidad}>
              <Trazo d={borde} color={aspectoEn(c.vista)(membrana).color} grosor={19} linea={aspectoEn(c.vista)(membrana).linea} />
              {(() => {
                const pu = puertasEn(datos, v(membrana), c.vista, estado.tipoCelula);
                return pu && (
                  <PuertasBorde dibujo={pu.dibujo} color={pu.color ?? aspectoEn(c.vista)(membrana).color} nombre={pu.nombre}
                    cuantas={pu.cuantas} tamano={pu.tamano} girar={c.vista === vistaReal(datos)} t={t} forma={{ ...forma, arrugada }} />
                );
              })()}
            </g>
          ))}
        </g>
      )}
      {/* Destello: cada orgánulo que da energía emite luz. Va fuera del filtro de color (brilla aunque
          la célula aún esté apagada) y encima, con el centro transparente para que se vea el orgánulo. */}
      {destello !== null && !revelacion &&
        emisores.map((x) => enVista(x, vista)).flatMap((o) =>
          Array.from({ length: Math.min(estado.unidades[o.id] ?? 0, o.posiciones?.length ?? 0) }, (_, u) => {
            const p = posicionPieza(o.posiciones![u], u, t, arrugada);
            const r = (medidasDibujo[aspectoEn(vista)(o).dibujo]?.rx ?? 60) * (o.tamano ?? 1) * 1.25;
            return (
              <g key={`luz-${destello}-${o.id}-${u}`} transform={`translate(${p.x} ${p.y})`} pointerEvents="none">
                <circle className="halo-energia" r={r} fill="url(#luz-energia)" />
                <circle className="onda-energia" r={r * 0.8} fill="none" stroke="#F5B82E" strokeWidth={5} />
              </g>
            );
          }),
        )}
    </svg>
  );
};
