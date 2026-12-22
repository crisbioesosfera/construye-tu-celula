// Comprueba los JSON antes de jugar y explica los fallos en español,
// para que al editar el contenido a mano un error se vea enseguida.
import { conexionesDisponibles, dibujosDisponibles } from "../componentes/dibujos/nombres";
import type { Datos, Organulo } from "../motor/tipos";

const CAPAS = ["exterior", "contorno", "fondo", "pieza", "apendice"];
const FORMAS = ["redondeada", "poligonal", "bacilo"];
const PARTICULAS = ["nutrientes", "proteinas", "transporte", "envio", "lipidos", "energia", "glucosa"];

export function validarDatos(datos: Datos): string[] {
  const errores: string[] = [];
  const ids = new Set<string>();
  const celulas = new Set(datos.celulas.map((c) => c.id));
  const barras = new Set(datos.juego.barras.map((b) => b.id));
  const existe = (id: string) => datos.organelos.some((o) => o.id === id);

  if (!celulas.has(datos.juego.celulaInicial))
    errores.push(`juego.json: la célula inicial «${datos.juego.celulaInicial}» no está en celulas.json.`);

  for (const o of datos.organelos) {
    const donde = `Orgánulo «${o.id}»`;
    if (ids.has(o.id)) errores.push(`${donde}: el id está repetido.`);
    ids.add(o.id);
    for (const campo of ["nombre", "articulo", "texto", "alPoner", "dibujo", "color", "capa"] as const) {
      if (!o[campo]) errores.push(`${donde}: falta el campo «${campo}».`);
    }
    if (!Array.isArray(o.requisitos)) errores.push(`${donde}: «requisitos» tiene que ser una lista.`);
    if (!Array.isArray(o.celulas) || !o.celulas.length) errores.push(`${donde}: «celulas» tiene que ser una lista con algo.`);
    for (const c of o.celulas ?? []) if (!celulas.has(c)) errores.push(`${donde}: la célula «${c}» no está en celulas.json.`);
    if (!(o.maxUnidades >= 1)) errores.push(`${donde}: «maxUnidades» tiene que ser 1 o más.`);
    if (!CAPAS.includes(o.capa)) errores.push(`${donde}: la capa «${o.capa}» no existe (usa ${CAPAS.join(", ")}).`);
    if (o.patron && !PATRONES.includes(o.patron)) errores.push(`${donde}: el patrón «${o.patron}» no existe (usa ${PATRONES.join(", ")}).`);
    if (o.dibujo && !dibujosDisponibles.includes(o.dibujo))
      errores.push(`${donde}: no hay ningún dibujo llamado «${o.dibujo}» (hay: ${dibujosDisponibles.join(", ")}).`);
    if (o.particulas && !PARTICULAS.includes(o.particulas))
      errores.push(`${donde}: las partículas «${o.particulas}» no existen (usa ${PARTICULAS.join(", ")}).`);
    if (datos.juego.botonInfo && !o.explicacion)
      errores.push(`${donde}: falta «explicacion» (el botón «i» está activado en juego.json).`);
    if (!o.alQuitar?.mensaje) errores.push(`${donde}: falta «alQuitar.mensaje».`);
    for (const m of o.alQuitar?.mensajeSi ?? [])
      if (!existe(m.hay)) errores.push(`${donde}: «alQuitar.mensajeSi» habla de «${m.hay}», que no existe.`);
    for (const c of Object.keys(o.porCelula ?? {}))
      if (!o.celulas.includes(c)) errores.push(`${donde}: tiene «porCelula» para «${c}», pero no va en esa célula.`);
    if (o.envuelve) {
      if (!datos.organelos.some((x) => x.id === o.envuelve!.organulo))
        errores.push(`${donde}: «envuelve» habla de «${o.envuelve.organulo}», que no existe.`);
      if (!dibujosDisponibles.includes(o.envuelve.dibujo))
        errores.push(`${donde}: «envuelve» usa el dibujo «${o.envuelve.dibujo}», que no existe.`);
    }
    if (o.puertas) {
      if (!dibujosDisponibles.includes(o.puertas.dibujo)) errores.push(`${donde}: las puertas usan el dibujo «${o.puertas.dibujo}», que no existe.`);
      if (!((o.puertas.cuantas ?? 0) >= 1)) errores.push(`${donde}: «puertas.cuantas» tiene que ser 1 o más.`);
      if (!o.puertas.nombre) errores.push(`${donde}: a las puertas les falta «nombre».`);
    }
    if (o.rutaHacia && !existe(o.rutaHacia)) errores.push(`${donde}: «rutaHacia» es «${o.rutaHacia}», que no existe.`);
    if (o.particulas === "transporte" && !o.rutaHacia) errores.push(`${donde}: las partículas «transporte» necesitan «rutaHacia».`);
    for (const [n, porCelula] of Object.entries(o.porNivel ?? {})) {
      if (!(Number(n) >= 1)) errores.push(`${donde}: en «porNivel», «${n}» no es un número de nivel.`);
      for (const [c, v] of Object.entries(porCelula ?? {})) {
        if (!o.celulas.includes(c)) errores.push(`${donde}: tiene «porNivel» para «${c}», pero no va en esa célula.`);
        for (const b of Object.keys(v.barras ?? {}))
          if (!barras.has(b)) errores.push(`${donde} (nivel ${n}, ${c}): la barra «${b}» no está en juego.json.`);
      }
    }
    for (const f of o.funcionaCon ?? [])
      if (!Array.isArray(f.unoDe)) errores.push(`${donde}: cada «funcionaCon» necesita una lista «unoDe».`);

    // Lo que depende de la célula: barras y posiciones de cada versión.
    for (const c of o.celulas ?? []) {
      const v: Organulo = { ...o, ...o.porCelula?.[c] } as Organulo;
      for (const b of Object.keys(v.barras ?? {}))
        if (!barras.has(b)) errores.push(`${donde} (${c}): la barra «${b}» no está en juego.json.`);
      if (o.capa === "pieza" && (v.posiciones?.length ?? 0) < v.maxUnidades)
        errores.push(`${donde} (${c}): necesita ${v.maxUnidades} posiciones (una por unidad) y tiene ${v.posiciones?.length ?? 0}.`);
    }
  }
  for (const o of datos.organelos) {
    for (const r of [...(o.requisitos ?? []), ...(o.funcionaCon ?? []).flatMap((f) => f.unoDe ?? [])])
      if (!ids.has(r)) errores.push(`Orgánulo «${o.id}»: depende de «${r}», que no existe.`);
  }
  if (datos.organelos.filter((o) => o.capa === "contorno").length !== 1)
    errores.push("Tiene que haber exactamente un orgánulo con capa «contorno» (la membrana).");

  for (const c of datos.celulas) {
    const donde = `Célula «${c.id}»`;
    if (c.formaRigida && !FORMAS.includes(c.formaRigida.forma))
      errores.push(`${donde}: la forma «${c.formaRigida.forma}» no existe (usa ${FORMAS.join(", ")}).`);
    if (c.formaRigida && !existe(c.formaRigida.laDa)) errores.push(`${donde}: «formaRigida.laDa» es «${c.formaRigida.laDa}», que no existe.`);
    if (c.hinchadaPor && !existe(c.hinchadaPor)) errores.push(`${donde}: «hinchadaPor» es «${c.hinchadaPor}», que no existe.`);
  }
  for (const e of datos.errores) {
    if (!existe(e.organulo)) errores.push(`errores.json: el orgánulo «${e.organulo}» no existe.`);
    if (!celulas.has(e.celula)) errores.push(`errores.json: la célula «${e.celula}» no existe.`);
    const o = datos.organelos.find((x) => x.id === e.organulo);
    if (o?.celulas.includes(e.celula))
      errores.push(`errores.json: «${e.organulo}» sí va en «${e.celula}», así que ese mensaje de rechazo nunca saldría.`);
  }
  errores.push(...validarMisiones(datos, existe, celulas, barras));
  errores.push(...validarGuiada(datos, celulas));
  errores.push(...validarVistas(datos, existe, celulas));
  if (datos.juego.suciedad && !barras.has(datos.juego.suciedad.barra))
    errores.push(`juego.json: la barra de suciedad «${datos.juego.suciedad.barra}» no existe.`);
  if (!barras.has(datos.juego.ritmo.barra)) errores.push(`juego.json: la barra de ritmo «${datos.juego.ritmo.barra}» no existe.`);
  return errores;
}

/** Construcción guiada: cada paso pide un orgánulo de esa célula, de su nivel o antes, y sin bajar de nivel. */
function validarGuiada(datos: Datos, celulas: Set<string>) {
  const errores: string[] = [];
  for (const [tipo, g] of Object.entries(datos.guiada?.celulas ?? {})) {
    if (!celulas.has(tipo)) errores.push(`guiada.json: la célula «${tipo}» no existe.`);
    if (!g.pasos?.length) errores.push(`guiada.json («${tipo}»): no tiene pasos.`);
    if (!g.final) errores.push(`guiada.json («${tipo}»): falta el mensaje «final».`);
    let nivel = 0;
    (g.pasos ?? []).forEach((p, i) => {
      const donde = `guiada.json («${tipo}», paso ${i + 1})`;
      const o = datos.organelos.find((x) => x.id === p.organulo);
      if (!o) return errores.push(`${donde}: el orgánulo «${p.organulo}» no existe.`);
      if (!o.celulas.includes(tipo)) errores.push(`${donde}: «${p.organulo}» no va en la célula ${tipo}.`);
      if (o.nivel > p.nivel) errores.push(`${donde}: «${p.organulo}» es del nivel ${o.nivel}, pero el paso es del ${p.nivel}.`);
      if (p.nivel < nivel) errores.push(`${donde}: los niveles no pueden bajar.`);
      nivel = p.nivel;
      const max = o.porCelula?.[tipo]?.maxUnidades ?? o.maxUnidades;
      if ((p.cuantos ?? 1) > max) errores.push(`${donde}: pide ${p.cuantos} y como mucho caben ${max}.`);
      if (!p.pide) errores.push(`${donde}: falta el texto «pide».`);
    });
  }
  return errores;
}

const CONDICIONES = ["tiene", "noTiene", "barraMinima", "estadoMinimo"];

function validarMisiones(datos: Datos, existe: (id: string) => boolean, celulas: Set<string>, barras: Set<string>) {
  const errores: string[] = [];
  const { averiada, misiones, puntuacion } = datos.misiones;
  if (!puntuacion || puntuacion.estrellas?.length !== 3)
    errores.push("misiones.json: «puntuacion.estrellas» tiene que tener tres números (1, 2 y 3 estrellas).");
  for (const c of averiada?.celulas ?? [])
    if (!celulas.has(c)) errores.push(`misiones.json (averiada): la célula «${c}» no existe.`);
  for (const o of averiada?.candidatos ?? [])
    if (!existe(o)) errores.push(`misiones.json (averiada): el orgánulo «${o}» no existe.`);
  const ids = new Set<string>();
  for (const m of misiones ?? []) {
    const donde = `Misión «${m.id}»`;
    if (ids.has(m.id)) errores.push(`${donde}: el id está repetido.`);
    ids.add(m.id);
    for (const campo of ["titulo", "icono", "entorno", "alExito"] as const)
      if (!m[campo]) errores.push(`${donde}: falta el campo «${campo}».`);
    if (!celulas.has(m.celula)) errores.push(`${donde}: la célula «${m.celula}» no existe.`);
    if (!["vacia", "modelo"].includes(m.inicio?.base))
      errores.push(`${donde}: «inicio.base» tiene que ser «vacia» o «modelo».`);
    for (const o of Object.keys(m.inicio?.cambios ?? {}))
      if (!existe(o)) errores.push(`${donde}: «inicio.cambios» habla de «${o}», que no existe.`);
    for (const b of Object.keys(m.aportes ?? {}))
      if (!barras.has(b)) errores.push(`${donde}: «aportes» habla de la barra «${b}», que no existe.`);
    if (!m.objetivo?.length) errores.push(`${donde}: «objetivo» tiene que tener al menos una condición.`);
    for (const c of m.objetivo ?? []) {
      if (!CONDICIONES.includes(c.tipo))
        errores.push(`${donde}: la condición «${c.tipo}» no existe (usa ${CONDICIONES.join(", ")}).`);
      if (!c.siFalla) errores.push(`${donde}: cada condición necesita «siFalla».`);
      if ((c.tipo === "tiene" || c.tipo === "noTiene") && !existe(c.organulo))
        errores.push(`${donde}: la condición habla de «${c.organulo}», que no existe.`);
      if (c.tipo === "barraMinima" && !barras.has(c.barra))
        errores.push(`${donde}: la condición habla de la barra «${c.barra}», que no existe.`);
    }
    if (!m.pistas?.vaga || !m.pistas?.ciudad || !m.pistas?.ilumina)
      errores.push(`${donde}: «pistas» necesita «vaga», «ciudad» e «ilumina».`);
    else if (!existe(m.pistas.ilumina)) errores.push(`${donde}: la pista ilumina «${m.pistas.ilumina}», que no existe.`);
  }
  return errores;
}

const LINEAS = ["fina", "discontinua", "almenas", "postes", "ladrillos"];
const PATRONES = ["granitos", "calles", "baldosas", "fibras", "vigas"];

function validarVistas(datos: Datos, existe: (id: string) => boolean, celulas: Set<string>) {
  const errores: string[] = [];
  const { vistas, equivalencias, parejas } = datos.vistas;
  const ids = new Set(vistas.map((v) => v.id));
  if (vistas.length < 1) errores.push("vistas.json: tiene que haber al menos una vista (la célula).");
  for (const v of vistas)
    for (const c of Object.keys(v.porCelula ?? {}))
      if (!celulas.has(c)) errores.push(`vistas.json: la vista «${v.id}» tiene «porCelula» para «${c}», que no existe.`);
  for (const [organulo, porVista] of Object.entries(equivalencias)) {
    if (!existe(organulo)) errores.push(`vistas.json: hay equivalencias para «${organulo}», que no existe.`);
    for (const [vista, e] of Object.entries(porVista)) {
      const donde = `vistas.json («${organulo}» en «${vista}»)`;
      if (!ids.has(vista)) errores.push(`${donde}: la vista «${vista}» no está en la lista de vistas.`);
      for (const campo of ["articulo", "nombre", "dibujo", "color", "texto"] as const)
        if (!e[campo]) errores.push(`${donde}: falta el campo «${campo}».`);
      if (e.dibujo && !dibujosDisponibles.includes(e.dibujo)) errores.push(`${donde}: no hay ningún dibujo llamado «${e.dibujo}».`);
      if (e.conexion && !conexionesDisponibles.includes(e.conexion))
        errores.push(`${donde}: la conexión «${e.conexion}» no existe (hay: ${conexionesDisponibles.join(", ")}).`);
      if (e.conexion && !datos.organelos.find((o) => o.id === organulo)?.rutaHacia)
        errores.push(`${donde}: tiene «conexion», pero «${organulo}» no tiene «rutaHacia» (no sabe hasta dónde llega).`);
      if (e.puertas && !dibujosDisponibles.includes(e.puertas.dibujo))
        errores.push(`${donde}: las puertas usan el dibujo «${e.puertas.dibujo}», que no existe.`);
      if (datos.organelos.find((o) => o.id === organulo)?.puertas && !e.puertas)
        errores.push(`${donde}: «${organulo}» tiene puertas; falta cómo son en esta vista («puertas»).`);
      if (organulo !== "adnLibre" && vista !== "celula" && datos.guiada && !e.simil && Object.values(datos.guiada.celulas).some((c) => c.pasos.some((p) => p.organulo === organulo)))
        errores.push(`${donde}: «${organulo}» sale en la construcción guiada; falta su símil («simil»).`);
      if (e.viajero && !dibujosDisponibles.includes(e.viajero.dibujo))
        errores.push(`${donde}: el viajero usa el dibujo «${e.viajero.dibujo}», que no existe.`);
      if (e.linea && !LINEAS.includes(e.linea)) errores.push(`${donde}: la línea «${e.linea}» no existe (usa ${LINEAS.join(", ")}).`);
      if (e.patron && !PATRONES.includes(e.patron)) errores.push(`${donde}: el patrón «${e.patron}» no existe (usa ${PATRONES.join(", ")}).`);
    }
  }
  // Todas las vistas menos la real necesitan un equivalente para cada orgánulo.
  for (const v of vistas.slice(1))
    for (const o of datos.organelos)
      if (!equivalencias[o.id]?.[v.id]) errores.push(`vistas.json: falta qué es «${o.id}» en la vista «${v.id}».`);
  if (!(parejas?.porRonda >= 2)) errores.push("vistas.json: «parejas.porRonda» tiene que ser 2 o más.");
  return errores;
}
