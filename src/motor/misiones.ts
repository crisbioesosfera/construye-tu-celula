// Misiones y células averiadas. Como el resto del motor, no sabe biología:
// solo comprueba las condiciones que vienen en misiones.json.
import { estadoInicial } from "./acciones";
import { calcularBarras, calcularIndicador } from "./barras";
import { buscar, unidades, unidadesActivas, version } from "./reglas";
import type { Condicion, Datos, EstadoCelula, Mision, NivelIndicador } from "./tipos";

/** Las células de misiones y averías empiezan «como si llevaran un rato así». */
const HACE_UN_RATO = 60_000;

/** Unidades de la célula modelo completa de un tipo y un nivel. */
export function unidadesModelo(datos: Datos, tipo: string, nivel: number): Record<string, number> {
  return Object.fromEntries(
    datos.organelos
      .filter((o) => o.nivel <= nivel && o.celulas.includes(tipo))
      .map((o) => [o.id, version(datos, o.id, tipo).maxUnidades]),
  );
}

/** Estado con unas unidades dadas, todas puestas desde hace un rato. */
export function estadoCon(
  datos: Datos,
  tipo: string,
  unidadesIniciales: Record<string, number>,
  ahora: number,
  descubiertos: string[] = [],
  nivel = datos.juego.nivelInicial,
): EstadoCelula {
  const desde = ahora - HACE_UN_RATO;
  const e = estadoInicial(datos, desde, descubiertos, tipo, nivel);
  const lista = Object.fromEntries(Object.entries(unidadesIniciales).filter(([, n]) => n > 0));
  return { ...e, unidades: lista, colocadoEn: Object.fromEntries(Object.keys(lista).map((id) => [id, desde])) };
}

/** Célula con la que empieza una misión. Puede llevar «intrusos» (orgánulos que no van en ella). */
export function estadoDeMision(datos: Datos, mision: Mision, nivel: number, ahora: number, descubiertos: string[] = []) {
  const base = mision.inicio.base === "modelo" ? unidadesModelo(datos, mision.celula, nivel) : {};
  return estadoCon(datos, mision.celula, { ...base, ...mision.inicio.cambios }, ahora, descubiertos, nivel);
}

const ORDEN_INDICADOR: NivelIndicador[] = ["sinCelula", "peligro", "debil", "bien"];

function cumple(datos: Datos, mision: Mision, estado: EstadoCelula, c: Condicion, ahora: number): boolean {
  switch (c.tipo) {
    case "tiene":
      return unidadesActivas(datos, estado, c.organulo, ahora) >= (c.minimo ?? 1);
    case "noTiene":
      return unidades(estado, c.organulo) === 0;
    case "barraMinima":
      return (calcularBarras(datos, estado, ahora, mision.aportes)[c.barra] ?? 0) >= c.valor;
    case "estadoMinimo": {
      const nivel = calcularIndicador(datos, estado, calcularBarras(datos, estado, ahora, mision.aportes));
      return ORDEN_INDICADOR.indexOf(nivel) >= ORDEN_INDICADOR.indexOf(c.valor);
    }
  }
}

/** ¿Está cumplida? Si no, los mensajes de lo que falla (en el orden de misiones.json). */
export function comprobarMision(datos: Datos, mision: Mision, estado: EstadoCelula, ahora: number) {
  const fallos = mision.objetivo.filter((c) => !cumple(datos, mision, estado, c, ahora)).map((c) => c.siFalla);
  return { cumplida: fallos.length === 0, fallos };
}

export const misionesDelNivel = (datos: Datos, nivel: number) =>
  datos.misiones.misiones.filter((m) => m.nivel <= nivel);

/** Elige una misión al azar, evitando las últimas que han salido. */
export function elegirMision(datos: Datos, nivel: number, recientes: string[], azar = Math.random): Mision {
  const todas = misionesDelNivel(datos, nivel);
  const nuevas = todas.filter((m) => !recientes.includes(m.id));
  const bolsa = nuevas.length ? nuevas : todas.filter((m) => m.id !== recientes[recientes.length - 1]);
  return bolsa[Math.floor(azar() * bolsa.length)] ?? todas[0];
}

/** Puntos que quedan, sin bajar del mínimo. */
export const restar = (datos: Datos, puntos: number, cuanto: number) =>
  Math.max(datos.misiones.puntuacion.minimo, puntos - cuanto);

export function estrellas(datos: Datos, puntos: number): number {
  return datos.misiones.puntuacion.estrellas.filter((umbral) => puntos >= umbral).length;
}

/** Célula averiada: el modelo de un tipo al que le faltan uno o dos orgánulos, en secreto. */
export function crearAveria(datos: Datos, nivel: number, racha: number, ahora: number, azar = Math.random) {
  const cfg = datos.misiones.averiada;
  const tipo = cfg.celulas[Math.floor(azar() * cfg.celulas.length)];
  const modelo = unidadesModelo(datos, tipo, nivel);
  const posibles = cfg.candidatos.filter((id) => modelo[id]);
  const cuantas = racha >= cfg.dosDesdeRacha && posibles.length > 2 && azar() < 0.5 ? 2 : 1;
  const faltan: string[] = [];
  while (faltan.length < cuantas) {
    const id = posibles[Math.floor(azar() * posibles.length)];
    if (!faltan.includes(id)) faltan.push(id);
  }
  const unidadesAveria = Object.fromEntries(Object.entries(modelo).filter(([id]) => !faltan.includes(id)));
  return { tipo, faltan, estado: estadoCon(datos, tipo, unidadesAveria, ahora, [], nivel) };
}

/** Repone un orgánulo que faltaba (al acertar en la célula averiada). */
export function reponer(datos: Datos, estado: EstadoCelula, id: string, ahora: number): EstadoCelula {
  const n = version(datos, id, estado.tipoCelula).maxUnidades;
  const ausenteDesde = { ...estado.ausenteDesde };
  delete ausenteDesde[id];
  return {
    ...estado,
    unidades: { ...estado.unidades, [id]: n },
    colocadoEn: { ...estado.colocadoEn, [id]: ahora },
    ausenteDesde,
  };
}

/** ¿Va este orgánulo en esta célula? (para responder a un intento de adivinar) */
export const vaEnLaCelula = (datos: Datos, id: string, tipo: string) => buscar(datos, id).celulas.includes(tipo);
