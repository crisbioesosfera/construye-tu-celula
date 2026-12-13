// Poner y quitar orgánulos. Cada acción devuelve un estado NUEVO y el mensaje para el alumno.
import { comprobarColocacion, dependientes, estaPuesto, unidades, unidadesActivas, unidadesQueSeDeshacen, version } from "./reglas";
import { conArticulo, juntar, rellenar, unirLista, valoresDe } from "./textos";
import type { Datos, EstadoCelula, Organulo, Rechazo, ResultadoPoner, ResultadoQuitar } from "./tipos";

export function estadoInicial(
  datos: Datos,
  ahora: number,
  descubiertos: string[] = [],
  tipoCelula = datos.juego.celulaInicial,
  nivel = datos.juego.nivelInicial,
): EstadoCelula {
  return {
    tipoCelula,
    nivel,
    unidades: {},
    colocadoEn: {},
    ausenteDesde: {},
    reservas: {},
    inicio: ahora,
    rota: null,
    descubiertos,
  };
}

/** Cómo llamar a un orgánulo en un mensaje (por defecto, por su nombre; en la ciudad, «el ayuntamiento»…). */
export type Nombrar = (o: Organulo) => { articulo: string; nombre: string };

/**
 * Texto que explica por qué no se puede poner algo. Con «nombrar», los nombres salen
 * en otra vista (y sin la explicación biológica de por qué va antes).
 */
export function mensajeRechazo(datos: Datos, rechazo: Rechazo, nombrar?: Nombrar): string {
  const t = datos.juego.textos;
  switch (rechazo.motivo) {
    case "requisito": {
      const lista = unirLista(
        rechazo.faltan.map((o) => (nombrar ? `${nombrar(o).articulo} ${nombrar(o).nombre}` : conArticulo(o))),
      );
      const porQue = !nombrar && rechazo.faltan.length === 1 ? rechazo.faltan[0].porQueAntes : undefined;
      return rellenar(t.faltaRequisito, { lista }) + (porQue ? `: ${porQue}.` : ".");
    }
    case "maximo":
      return rellenar(rechazo.organulo.maxUnidades === 1 ? t.yaPuesto : t.maximo, {
        ...valoresDe(rechazo.organulo),
        ...(nombrar ? nombrar(rechazo.organulo) : {}),
      });
    case "celulaIncorrecta": {
      // El mensaje concreto de errores.json; si no lo hay, uno general.
      const concreto = datos.errores.find(
        (e) => e.organulo === rechazo.organulo.id && e.celula === rechazo.celula,
      );
      return concreto?.mensaje ?? rellenar(t.celulaIncorrecta, valoresDe(rechazo.organulo));
    }
    case "rota":
      return "";
  }
}

/** Orgánulos puestos que dependen de «id» y que ahora no funcionan del todo. */
function dependientesFrenados(datos: Datos, estado: EstadoCelula, id: string, ahora: number) {
  return dependientes(datos, id, estado.tipoCelula).filter(
    (o) => unidades(estado, o.id) > 0 && unidadesActivas(datos, estado, o.id, ahora) < unidades(estado, o.id),
  );
}

export function poner(datos: Datos, estado: EstadoCelula, id: string, ahora: number): ResultadoPoner {
  const rechazo = comprobarColocacion(datos, estado, id);
  if (rechazo) return { ok: false, rechazo, mensaje: mensajeRechazo(datos, rechazo) };

  const o = version(datos, id, estado.tipoCelula);
  const antes = unidades(estado, id);
  const frenadosAntes = dependientesFrenados(datos, estado, id, ahora);

  const nuevo: EstadoCelula = {
    ...estado,
    unidades: { ...estado.unidades, [id]: antes + 1 },
    colocadoEn: antes === 0 ? { ...estado.colocadoEn, [id]: ahora } : estado.colocadoEn,
    descubiertos: estado.descubiertos.includes(id) ? estado.descubiertos : [...estado.descubiertos, id],
  };

  const recuperados = frenadosAntes.length > 0 && dependientesFrenados(datos, nuevo, id, ahora).length === 0;
  const mensaje = juntar(
    antes === 0 ? o.alPoner : (o.alPonerOtra ?? o.alPoner),
    recuperados && rellenar(datos.juego.textos.vuelvenAFuncionar, valoresDe(o)),
  );
  return { ok: true, estado: nuevo, mensaje };
}

export function quitar(datos: Datos, estado: EstadoCelula, id: string, ahora: number): ResultadoQuitar {
  const o = version(datos, id, estado.tipoCelula);
  const antes = unidades(estado, id);
  if (antes === 0 || estado.rota) return { estado, mensaje: "", rompe: false };

  // Romper la célula: se guarda lo que había para animar el desparrame.
  if (antes === 1 && o.alQuitar.efecto === "celulaRota") {
    return {
      estado: { ...estado, unidades: {}, colocadoEn: {}, rota: { desde: ahora, unidades: estado.unidades } },
      mensaje: o.alQuitar.mensaje,
      rompe: true,
    };
  }

  const quedan = antes - 1;
  const unidadesNuevas = { ...estado.unidades };
  const colocadoEn = { ...estado.colocadoEn };
  const ausenteDesde = { ...estado.ausenteDesde };
  const reservas = { ...estado.reservas };
  if (o.alQuitar.reserva) {
    // Cada unidad quitada deja una reserva que se gasta poco a poco (se olvidan las ya gastadas).
    const vivas = (reservas[id] ?? []).filter((desde) => ahora - desde < o.alQuitar.reserva! * 1000);
    reservas[id] = [...vivas, ahora];
  }
  if (quedan === 0) {
    delete unidadesNuevas[id];
    delete colocadoEn[id];
    ausenteDesde[id] = ahora;
  } else {
    unidadesNuevas[id] = quedan;
  }
  const nuevo: EstadoCelula = { ...estado, unidades: unidadesNuevas, colocadoEn, ausenteDesde, reservas };

  if (quedan > 0) {
    return {
      estado: nuevo,
      mensaje: rellenar(datos.juego.textos.quitasUnidad, { ...valoresDe(o), n: quedan }),
      rompe: false,
    };
  }

  // Mensaje especial según lo que haya puesto (p. ej. quitar mitocondrias con cloroplastos puestos).
  const especial = o.alQuitar.mensajeSi?.find((m) => estaPuesto(nuevo, m.hay))?.mensaje;

  // Efecto en cadena: los que necesitaban este orgánulo como requisito se apagan al momento.
  const apagados = dependientes(datos, id, nuevo.tipoCelula).filter(
    (d) => d.requisitos.length && unidades(nuevo, d.id) > 0 && unidadesActivas(datos, nuevo, d.id, ahora) === 0,
  );
  return {
    estado: nuevo,
    mensaje: juntar(
      especial ?? o.alQuitar.mensaje,
      apagados.length > 0 && rellenar(datos.juego.textos.seApagan, { lista: unirLista(apagados.map(conArticulo)) }),
    ),
    rompe: false,
  };
}

/** Tras la animación de célula rota: empezar de cero sin perder lo descubierto. */
/**
 * Quita las unidades que llevan un rato paradas (se deshacen). Devuelve la célula nueva y
 * qué orgánulos han perdido alguna unidad.
 */
export function deshacerParadas(datos: Datos, estado: EstadoCelula, ahora: number) {
  const r = unidadesQueSeDeshacen(datos, estado, ahora);
  const ids = Object.keys(r);
  if (!ids.length) return { estado, deshechos: [] as string[] };
  const unidadesNuevas = { ...estado.unidades };
  const colocadoEn = { ...estado.colocadoEn };
  const ausenteDesde = { ...estado.ausenteDesde };
  const deshechas = { ...estado.deshechas };
  for (const id of ids) {
    const quedan = (unidadesNuevas[id] ?? 0) - r[id].k;
    const antes = deshechas[id]?.desde === r[id].desde ? deshechas[id].n : 0;
    deshechas[id] = { n: antes + r[id].k, desde: r[id].desde };
    if (quedan > 0) unidadesNuevas[id] = quedan;
    else {
      delete unidadesNuevas[id];
      delete colocadoEn[id];
      ausenteDesde[id] = ahora;
    }
  }
  return { estado: { ...estado, unidades: unidadesNuevas, colocadoEn, ausenteDesde, deshechas }, deshechos: ids };
}

/** La misma célula en otro nivel: se quitan los orgánulos que aún no se han desbloqueado. */
export function cambiarNivel(datos: Datos, estado: EstadoCelula, nivel: number): EstadoCelula {
  const vale = (id: string) => (datos.organelos.find((o) => o.id === id)?.nivel ?? 1) <= nivel;
  const filtrar = <T,>(r: Record<string, T>) => Object.fromEntries(Object.entries(r).filter(([id]) => vale(id)));
  return { ...estado, nivel, unidades: filtrar(estado.unidades), colocadoEn: filtrar(estado.colocadoEn) };
}

export const reiniciar = (datos: Datos, estado: EstadoCelula, ahora: number) =>
  estadoInicial(datos, ahora, estado.descubiertos, estado.tipoCelula, estado.nivel);
