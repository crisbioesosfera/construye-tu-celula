// Reglas de colocación y de funcionamiento. Funciones puras: reciben los datos,
// el estado y la hora, y devuelven una respuesta. No dibujan nada.
import type { Datos, EstadoCelula, Organulo, Rechazo, SituacionPieza, TipoCelula } from "./tipos";

export function buscar(datos: Datos, id: string): Organulo {
  const o = datos.organelos.find((x) => x.id === id);
  if (!o) throw new Error(`No existe el orgánulo «${id}»`);
  return o;
}

export function buscarCelula(datos: Datos, id: string): TipoCelula {
  const c = datos.celulas.find((x) => x.id === id);
  if (!c) throw new Error(`No existe la célula «${id}»`);
  return c;
}

/** El orgánulo tal y como es en un tipo de célula (aplica lo que diga «porCelula»). */
/**
 * El orgánulo tal y como es en un tipo de célula (porCelula) y, si se dice el nivel,
 * con los cambios de los niveles alcanzados (porNivel).
 */
/** Escala de las piezas en un nivel (la del nivel más alto de «escalaPiezas» que no lo pase). */
export function escalaPiezas(datos: Datos, nivel: number): number {
  const tabla = datos.juego.escalaPiezas ?? {};
  const n = Object.keys(tabla).map(Number).filter((k) => k <= nivel).sort((a, b) => b - a)[0];
  return n === undefined ? 1 : tabla[n];
}

export function version(datos: Datos, id: string, tipoCelula: string, nivel?: number): Organulo {
  const o = buscar(datos, id);
  const cambios = [o.porCelula?.[tipoCelula]];
  if (nivel !== undefined && o.porNivel) {
    for (const n of Object.keys(o.porNivel).map(Number).sort((a, b) => a - b))
      if (n <= nivel) cambios.push(o.porNivel[n]?.[tipoCelula]);
  }
  let r: Organulo = o;
  for (const v of cambios) {
    if (!v) continue;
    const { particulas, ...resto } = v;
    r = { ...r, ...resto, particulas: particulas === null ? undefined : (particulas ?? r.particulas) };
  }
  const escala = nivel === undefined || r.capa !== "pieza" ? 1 : escalaPiezas(datos, nivel);
  return escala === 1 ? r : { ...r, tamano: (r.tamano ?? 1) * escala };
}

export const unidades = (estado: EstadoCelula, id: string) => estado.unidades[id] ?? 0;
export const estaPuesto = (estado: EstadoCelula, id: string) => unidades(estado, id) > 0;

/** Orgánulos que se ven en la bandeja con el nivel actual (de todas las células: así se puede fallar). */
export const organulosDelNivel = (datos: Datos, nivel: number) =>
  datos.organelos.filter((o) => o.nivel <= nivel);

/** Requisitos directos que aún no están puestos. */
export function requisitosQueFaltan(datos: Datos, estado: EstadoCelula, id: string): Organulo[] {
  // Los requisitos pueden cambiar según la célula (p. ej. el flagelo: centrosoma en la animal).
  return version(datos, id, estado.tipoCelula)
    .requisitos.filter((r) => !estaPuesto(estado, r))
    .map((r) => buscar(datos, r));
}

/** ¿Se puede poner una unidad más? null = sí; si no, el motivo. */
export function comprobarColocacion(datos: Datos, estado: EstadoCelula, id: string): Rechazo | null {
  if (estado.rota) return { motivo: "rota" };
  const o = buscar(datos, id);
  // Primero los requisitos (el candado) y después si es de esta célula: así el candado
  // no delata qué orgánulos no van en la célula.
  // Pero si el candado no se podría abrir nunca (pide algo que no va en esta célula), se dice ya.
  const vaAqui = (x: Organulo) => x.celulas.includes(estado.tipoCelula);
  const faltan = requisitosQueFaltan(datos, estado, id);
  if (faltan.length && (vaAqui(o) || faltan.every(vaAqui))) return { motivo: "requisito", faltan };
  if (!vaAqui(o)) return { motivo: "celulaIncorrecta", organulo: o, celula: estado.tipoCelula };
  const v = version(datos, id, estado.tipoCelula);
  if (unidades(estado, id) >= v.maxUnidades) return { motivo: "maximo", organulo: v };
  return null;
}

/** ¿Están puestos todos sus requisitos, y los requisitos de esos, etc.? */
export function cadenaCompleta(datos: Datos, estado: EstadoCelula, id: string, vistos = new Set<string>()): boolean {
  if (vistos.has(id)) return true; // por si alguien escribe un ciclo en el JSON
  vistos.add(id);
  return version(datos, id, estado.tipoCelula).requisitos.every(
    (r) => estaPuesto(estado, r) && cadenaCompleta(datos, estado, r, vistos),
  );
}

/**
 * Parada en marcha porque falta algo de «funcionaCon»: desde cuándo falta y cuándo se
 * para la primera unidad (si faltan varias cosas, manda la que para antes).
 */
function paradaEnMarcha(datos: Datos, estado: EstadoCelula, o: Organulo, ahora: number) {
  const paso = datos.juego.paradas.segundosEntreUnidades;
  // Desfase pequeño entre orgánulos distintos para que no se paren todos a la vez.
  const desfase = (datos.organelos.findIndex((x) => x.id === o.id) % 3) * (paso / 3);
  let mejor: { desde: number; primera: number; paso: number } | null = null;
  for (const necesita of o.funcionaCon ?? []) {
    if (necesita.unoDe.some((id) => estaPuesto(estado, id))) continue;
    // Desde cuándo falta: lo más tarde entre que se puso este y que se quitó el último de los necesarios.
    const quitado = Math.max(...necesita.unoDe.map((id) => estado.ausenteDesde[id] ?? estado.inicio));
    const desde = Math.max(estado.colocadoEn[o.id] ?? ahora, quitado);
    const primera = desde + (necesita.aguante + desfase) * 1000;
    if (!mejor || primera < mejor.primera) mejor = { desde, primera, paso };
  }
  return mejor;
}

/** Cuántas unidades se han parado hasta «momento» (contando las que ya se deshicieron). */
const paradasHasta = (p: { primera: number; paso: number }, momento: number) =>
  momento < p.primera ? 0 : Math.floor((momento - p.primera) / 1000 / p.paso) + 1;

/** Unidades ya deshechas en esta misma parada. */
const deshechasEn = (estado: EstadoCelula, id: string, desde: number) => {
  const d = estado.deshechas?.[id];
  return d && d.desde === desde ? d.n : 0;
};

/**
 * Cuántas unidades siguen funcionando aunque falte algo de «funcionaCon».
 * Las unidades se van parando una a una, empezando por la última puesta.
 */
function unidadesSinPararse(datos: Datos, estado: EstadoCelula, o: Organulo, ahora: number): number {
  const n = unidades(estado, o.id);
  const p = paradaEnMarcha(datos, estado, o, ahora);
  if (!p) return n;
  const paradas = paradasHasta(p, ahora) - deshechasEn(estado, o.id, p.desde);
  return Math.max(0, Math.min(n, n - paradas));
}

/**
 * Unidades paradas que ya llevan «segundosHastaDeshacerse» parpadeando y se deshacen.
 * Devuelve cuántas de cada orgánulo (y desde qué parada, para apuntarlo en el estado).
 */
export function unidadesQueSeDeshacen(datos: Datos, estado: EstadoCelula, ahora: number) {
  const espera = datos.juego.paradas.segundosHastaDeshacerse;
  const r: Record<string, { k: number; desde: number }> = {};
  if (espera === undefined || estado.rota) return r;
  for (const o of datos.organelos) {
    const n = unidades(estado, o.id);
    const p = n ? paradaEnMarcha(datos, estado, o, ahora) : null;
    if (!p) continue;
    const k = Math.min(n, paradasHasta(p, ahora - espera * 1000) - deshechasEn(estado, o.id, p.desde));
    if (k > 0) r[o.id] = { k, desde: p.desde };
  }
  return r;
}

/**
 * Segundos que le quedan a una unidad parada antes de deshacerse (null si no se va a deshacer).
 * Sirve para animar los últimos momentos.
 */
export function segundosParaDeshacerse(datos: Datos, estado: EstadoCelula, id: string, indice: number, ahora: number) {
  const espera = datos.juego.paradas.segundosHastaDeshacerse;
  const o = buscar(datos, id);
  const p = espera === undefined ? null : paradaEnMarcha(datos, estado, o, ahora);
  if (!p || espera === undefined) return null;
  // La unidad «indice» es la parada número (n - 1 - indice) de las que quedan.
  const j = unidades(estado, id) - 1 - indice + deshechasEn(estado, id, p.desde);
  const seDeshace = p.primera + (j * p.paso + espera) * 1000;
  return Math.max(0, (seDeshace - ahora) / 1000);
}

/** Unidades de un orgánulo que funcionan ahora mismo (las que cuentan para las barras). */
export function unidadesActivas(datos: Datos, estado: EstadoCelula, id: string, ahora: number): number {
  if (!estaPuesto(estado, id) || estado.rota) return 0;
  if (!cadenaCompleta(datos, estado, id)) return 0;
  return unidadesSinPararse(datos, estado, version(datos, id, estado.tipoCelula), ahora);
}

/** Situación de la unidad número «indice» (0, 1, 2…) de un orgánulo puesto. */
export function situacionUnidad(
  datos: Datos,
  estado: EstadoCelula,
  id: string,
  indice: number,
  ahora: number,
): SituacionPieza {
  if (!cadenaCompleta(datos, estado, id)) return "apagado";
  return indice < unidadesActivas(datos, estado, id, ahora) ? "activo" : "parado";
}

/** ¿Está funcionando del todo? (para efectos como la forma rígida o la célula hinchada) */
export const funciona = (datos: Datos, estado: EstadoCelula, id: string, ahora: number) =>
  unidadesActivas(datos, estado, id, ahora) > 0;

/** Orgánulos que dependen de «id», directa o indirectamente (por requisitos o por funcionaCon). */
export function dependientes(datos: Datos, id: string, tipoCelula?: string): Organulo[] {
  const resultado = new Set<Organulo>();
  const pendientes = [id];
  while (pendientes.length) {
    const actual = pendientes.pop()!;
    for (const base of datos.organelos) {
      const o = tipoCelula ? version(datos, base.id, tipoCelula) : base;
      const depende =
        o.requisitos.includes(actual) || o.funcionaCon?.some((f) => f.unoDe.includes(actual));
      if (depende && ![...resultado].some((r) => r.id === o.id) && o.id !== id) {
        resultado.add(o);
        pendientes.push(o.id);
      }
    }
  }
  return [...resultado];
}

/** Orgánulo que da instrucciones en esta célula y falta (para el aviso «Sin núcleo…»). */
export function necesarioQueFalta(datos: Datos, estado: EstadoCelula): Organulo | undefined {
  for (const base of datos.organelos) {
    if (!estaPuesto(estado, base.id)) continue;
    for (const f of version(datos, base.id, estado.tipoCelula).funcionaCon ?? []) {
      if (f.unoDe.some((id) => estaPuesto(estado, id))) continue;
      const deEstaCelula = f.unoDe.map((id) => buscar(datos, id)).find((x) => x.celulas.includes(estado.tipoCelula));
      if (deEstaCelula) return version(datos, deEstaCelula.id, estado.tipoCelula);
    }
  }
  return undefined;
}
