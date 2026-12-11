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
  return r;
}

export const unidades = (estado: EstadoCelula, id: string) => estado.unidades[id] ?? 0;
export const estaPuesto = (estado: EstadoCelula, id: string) => unidades(estado, id) > 0;

/** Orgánulos que se ven en la bandeja con el nivel actual (de todas las células: así se puede fallar). */
export const organulosDelNivel = (datos: Datos, nivel: number) =>
  datos.organelos.filter((o) => o.nivel <= nivel);

/** Requisitos directos que aún no están puestos. */
export function requisitosQueFaltan(datos: Datos, estado: EstadoCelula, id: string): Organulo[] {
  return buscar(datos, id)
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
  return buscar(datos, id).requisitos.every(
    (r) => estaPuesto(estado, r) && cadenaCompleta(datos, estado, r, vistos),
  );
}

/**
 * Cuántas unidades siguen funcionando aunque falte algo de «funcionaCon».
 * Las unidades se van parando una a una, empezando por la última puesta.
 */
function unidadesSinPararse(datos: Datos, estado: EstadoCelula, o: Organulo, ahora: number): number {
  const n = unidades(estado, o.id);
  if (!o.funcionaCon?.length) return n;
  const paso = datos.juego.paradas.segundosEntreUnidades;
  // Desfase pequeño entre orgánulos distintos para que no se paren todos a la vez.
  const desfase = (datos.organelos.indexOf(o) % 3) * (paso / 3);
  let quedan = n;
  for (const necesita of o.funcionaCon) {
    if (necesita.unoDe.some((id) => estaPuesto(estado, id))) continue;
    // Desde cuándo falta: lo más tarde entre que se puso este y que se quitó el último de los necesarios.
    const quitado = Math.max(...necesita.unoDe.map((id) => estado.ausenteDesde[id] ?? estado.inicio));
    const desde = Math.max(estado.colocadoEn[o.id] ?? ahora, quitado);
    const segundos = (ahora - desde) / 1000 - necesita.aguante - desfase;
    const paradas = segundos < 0 ? 0 : Math.min(n, Math.floor(segundos / paso) + 1);
    quedan = Math.min(quedan, n - paradas);
  }
  return quedan;
}

/** Unidades de un orgánulo que funcionan ahora mismo (las que cuentan para las barras). */
export function unidadesActivas(datos: Datos, estado: EstadoCelula, id: string, ahora: number): number {
  if (!estaPuesto(estado, id) || estado.rota) return 0;
  if (!cadenaCompleta(datos, estado, id)) return 0;
  return unidadesSinPararse(datos, estado, buscar(datos, id), ahora);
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
export function dependientes(datos: Datos, id: string): Organulo[] {
  const resultado = new Set<Organulo>();
  const pendientes = [id];
  while (pendientes.length) {
    const actual = pendientes.pop()!;
    for (const o of datos.organelos) {
      const depende =
        o.requisitos.includes(actual) || o.funcionaCon?.some((f) => f.unoDe.includes(actual));
      if (depende && !resultado.has(o) && o.id !== id) {
        resultado.add(o);
        pendientes.push(o.id);
      }
    }
  }
  return [...resultado];
}

/** Orgánulo que da instrucciones en esta célula y falta (para el aviso «Sin núcleo…»). */
export function necesarioQueFalta(datos: Datos, estado: EstadoCelula): Organulo | undefined {
  for (const o of datos.organelos) {
    if (!estaPuesto(estado, o.id)) continue;
    for (const f of o.funcionaCon ?? []) {
      if (f.unoDe.some((id) => estaPuesto(estado, id))) continue;
      const deEstaCelula = f.unoDe.map((id) => buscar(datos, id)).find((x) => x.celulas.includes(estado.tipoCelula));
      if (deEstaCelula) return version(datos, deEstaCelula.id, estado.tipoCelula);
    }
  }
  return undefined;
}
