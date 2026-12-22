// Une todo: bandeja, célula, barras y mensajes. Aquí se traducen los gestos del
// alumno en acciones del motor y las respuestas del motor en mensajes.
// Hay tres modos: libre (montar sin objetivo), misiones y célula averiada.
// Cada modo tiene su propia célula, así que cambiar de modo no estropea nada.
import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { cambiarNivel, deshacerParadas, estadoInicial, mensajeRechazo, poner, quitar, reiniciar, type Nombrar } from "./motor/acciones";
import { barrasVisibles, calcularBarras, calcularIndicador, calcularRitmo } from "./motor/barras";
import { cargar, descubiertosDe, guardar, type Partida } from "./motor/guardado";
import {
  comprobarMision, crearAveria, elegirMision, estadoDeMision, estrellas, reponer, restar, unidadesModelo, vaEnLaCelula,
} from "./motor/misiones";
import { alPaso, cuantosPide, estadoGuiado, pasoHecho, pasosDe } from "./motor/guiada";
import { cargarProgreso, guardarProgreso, RECORDAR, type Modo, type Progreso } from "./motor/progreso";
import {
  buscar, buscarCelula, cadenaCompleta, comprobarColocacion, necesarioQueFalta, unidades, unidadesActivas, version,
} from "./motor/reglas";
import { sonar, type Sonido } from "./hooks/sonidos";
import { consejoBarras, mensajeConsejo, mensajeMaximo, pluralReal, type NombrarPlural } from "./motor/consejos";
import { aMinuscula, conArticulo, juntar, rellenar, unirLista, valoresDe } from "./motor/textos";
import type { Datos, EstadoCelula, Mision, Organulo } from "./motor/tipos";
import { aspecto, buscarVista, enOtrasVistas, equivalente, esVistaReal, vistaReal } from "./motor/vistas";
import { useArrastrar, type Origen } from "./hooks/useArrastrar";
import { Bandeja, type MarcaBandeja } from "./componentes/Bandeja";
import { Celula, duracionRevelacion } from "./componentes/Celula";
import { IconoOrganulo } from "./componentes/dibujos";
import { FichaInfo } from "./componentes/FichaInfo";
import { PanelAveria } from "./componentes/PanelAveria";
import { PanelMision } from "./componentes/PanelMision";
import { PanelGuia } from "./componentes/PanelGuia";
import { Parejas } from "./componentes/Parejas";
import { BarrasEstado, Indicador } from "./componentes/PanelEstado";
import { Pildoras } from "./componentes/Pildoras";
import { Tarjeta } from "./componentes/Tarjeta";
import { ElegirJuego } from "./componentes/ElegirJuego";

type TipoMensaje = "bien" | "error" | "aviso" | "peligro" | "info";
/** Mensajes que llevan el símbolo ⚠️ y suenan. */
const ALARMA: Partial<Record<TipoMensaje, Sonido>> = { aviso: "aviso", peligro: "peligro" };
interface Mensaje { texto: string; tipo: TipoMensaje; clave: number }

/** Una misión en curso. */
interface EnMision {
  mision: Mision;
  estado: EstadoCelula;
  puntos: number;
  pistas: number;
  /** Orgánulos rechazados (para la futura insignia «Cero errores»). */
  rechazos: number;
  /** «vista»: cumplida, con la tarjeta de éxito ya cerrada. */
  fase: "intro" | "jugando" | "exito" | "vista";
}

/** Una célula averiada en curso. */
interface EnAveria {
  tipo: string;
  faltan: string[];
  marcas: Record<string, MarcaBandeja>;
  errores: number;
  estado: EstadoCelula;
  fin: null | "reparada" | "rendida";
}

/** Una construcción guiada en curso: por qué paso va y si ya está hecho. */
interface EnGuiada {
  tipo: string;
  paso: number;
  estado: EstadoCelula;
  fase: "pide" | "hecho" | "final";
  /** Lo último conseguido (texto «bien» del paso), mientras se espera a «Siguiente». */
  logro?: string;
}

/** Cuánto dura la animación de la célula rota antes de empezar de nuevo. */
const DURACION_ROTURA = 2800;
const nada = () => {};
/** Lo que dura el destello de luz al subir la energía. */
const DURACION_DESTELLO = 1300;
/** Milisegundos tras un cambio antes de dar un consejo de «Añade más…». */
const ESPERA_CONSEJO = 4000;

export const Juego: FC<{ datos: Datos }> = ({ datos }) => {
  const t = datos.juego.textos;
  /** Pantalla de elegir a qué jugar: sale al empezar y con el botón «Cambiar de juego». */
  const [eligiendo, setEligiendo] = useState(true);
  // En el modo libre, después del modo se elige la célula (animal, vegetal, bacteria).
  const [eligiendoCelula, setEligiendoCelula] = useState(false);
  // Nivel: el elegido, sin pasar del desbloqueado ni del último que hay en los datos.
  // Con «?nivel=2» en la dirección se abre (y desbloquea) directamente ese nivel, para clase.
  const [progreso, setProgreso] = useState<Progreso>(() => {
    const p = cargarProgreso();
    const pedido = Number(new URLSearchParams(window.location.search).get("nivel"));
    return pedido >= 1 ? { ...p, nivel: pedido, nivelMax: Math.max(p.nivelMax, pedido) } : p;
  });
  const ultimoNivel = Math.max(...datos.organelos.map((o) => o.nivel));
  // Con «nivelesAbiertos», todos los niveles se pueden elegir desde el principio (sin candado).
  const nivelMax = datos.juego.nivelesAbiertos ? ultimoNivel : progreso.nivelMax;
  const nivel = Math.max(datos.juego.nivelInicial, Math.min(progreso.nivel, nivelMax, ultimoNivel));
  const [partida, setPartida] = useState<Partida>(() => {
    const p = cargar(datos, Date.now());
    return { ...p, porTipo: Object.fromEntries(Object.entries(p.porTipo).map(([k, e]) => [k, cambiarNivel(datos, e, nivel)])) };
  });
  const modo = progreso.modo;
  const vista = datos.vistas.vistas.some((v) => v.id === progreso.vista) ? progreso.vista : vistaReal(datos);
  const real = esVistaReal(datos, vista);
  /** Revelación en marcha (la ciudad se convierte en célula) y, al terminar, de qué vista venía. */
  const [revelacion, setRevelacion] = useState<{ desde: number; de: string } | null>(null);
  const [revelada, setRevelada] = useState<string | null>(null);
  const [enMision, setEnMision] = useState<EnMision | null>(null);
  const [enAveria, setEnAveria] = useState<EnAveria | null>(null);
  const [enGuiada, setEnGuiada] = useState<EnGuiada | null>(null);

  // La célula que se ve depende del modo.
  const estado =
    (modo === "misiones" && enMision?.estado) ||
    (modo === "averiada" && enAveria?.estado) ||
    (modo === "guiada" && enGuiada?.estado) ||
    partida.porTipo[partida.actual];

  /** Cambia la célula del modo actual. */
  const setEstado = useCallback(
    (cambio: EstadoCelula | ((e: EstadoCelula) => EstadoCelula)) => {
      const aplicar = (e: EstadoCelula) => (typeof cambio === "function" ? cambio(e) : cambio);
      if (modo === "misiones") setEnMision((m) => m && { ...m, estado: aplicar(m.estado) });
      else if (modo === "averiada") setEnAveria((a) => a && { ...a, estado: aplicar(a.estado) });
      else if (modo === "guiada") setEnGuiada((g) => g && { ...g, estado: aplicar(g.estado) });
      else setPartida((p) => ({ ...p, porTipo: { ...p.porTipo, [p.actual]: aplicar(p.porTipo[p.actual]) } }));
    },
    [modo],
  );

  const [ahora, setAhora] = useState(Date.now());
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [sacudida, setSacudida] = useState(false);
  /** Momento del último destello de energía (la célula se ilumina al subir la energía). */
  const [destello, setDestello] = useState(0);
  const [infoDe, setInfoDe] = useState<string | null>(null);

  // Las barras cambian con el tiempo (p. ej. sin núcleo los orgánulos se van parando).
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => guardar(partida), [partida]);
  useEffect(() => guardarProgreso(progreso), [progreso]);

  const mostrar = useCallback((texto: string, tipo: TipoMensaje) => {
    if (texto) setMensaje({ texto, tipo, clave: Date.now() });
  }, []);

  /** Sonidito de las piezas (si no se ha quitado el sonido). */
  const efecto = (s: Sonido) => progreso.sonido && sonar(s);

  // Los avisos y peligros suenan (si no se ha quitado el sonido).
  useEffect(() => {
    const s = mensaje && ALARMA[mensaje.tipo];
    if (s && progreso.sonido) sonar(s);
  }, [mensaje?.clave]); // eslint-disable-line react-hooks/exhaustive-deps

  const presentar = useCallback(
    (tipo: string) => {
      const c = buscarCelula(datos, tipo);
      mostrar(juntar(c.intro, c.nota), "info");
    },
    [datos, mostrar],
  );

  /** La célula tiembla y suena el «bop-bop» de error (salvo si el mensaje ya trae su pitido de aviso). */
  const sacudir = (conSonido = true) => {
    if (conSonido) efecto("error");
    setSacudida(true);
    setTimeout(() => setSacudida(false), 450);
  };

  // ---------- Vistas ----------
  /** Nombre en plural de un orgánulo en la vista actual («aparatos de Golgi», «centros de reparto»). */
  const plural: NombrarPlural = (o) => {
    if (real) return pluralReal(o);
    const e = equivalente(datos, o.id, vista, estado.tipoCelula);
    return aMinuscula(e?.nombrePlural ?? e?.nombre ?? o.nombre);
  };
  /** En la ciudad o la fábrica, los mensajes hablan de edificios y máquinas. */
  const nombrar: Nombrar | undefined = real
    ? undefined
    : (o) => {
        const a = aspecto(datos, o.id, vista, estado.tipoCelula);
        return { articulo: a.articulo, nombre: aMinuscula(a.nombre) };
      };

  const elegirVista = (id: string) => {
    if (revelacion || id === vista) return;
    setProgreso((p) => ({ ...p, vista: id }));
  };

  const revelar = () => {
    const piezas = datos.organelos.filter((o) => o.capa === "pieza").reduce((n, o) => n + unidades(estado, o.id), 0);
    const de = vista;
    setRevelacion({ desde: Date.now(), de });
    setSeleccionado(null);
    setTimeout(() => {
      setRevelacion(null);
      setProgreso((p) => ({ ...p, vista: vistaReal(datos) }));
      setRevelada(de);
    }, duracionRevelacion(piezas));
  };

  // ---------- Misiones ----------
  const nuevaMision = () => {
    const m = elegirMision(datos, nivel, progreso.recientes);
    setEnMision({
      mision: m,
      estado: estadoDeMision(datos, m, nivel, Date.now(), descubiertosDe(partida)),
      puntos: datos.misiones.puntuacion.inicial,
      pistas: 0,
      rechazos: 0,
      fase: "intro",
    });
    setProgreso((p) => ({ ...p, recientes: [...p.recientes.filter((r) => r !== m.id), m.id].slice(-RECORDAR) }));
    setSeleccionado(null);
    setMensaje(null);
  };

  const empezarMision = () => {
    setEnMision((m) => m && { ...m, fase: "jugando" });
    const c = enMision && buscarCelula(datos, enMision.mision.celula);
    if (c) mostrar(`${c.icono} ${c.nombre}`, "info");
  };

  const pedirPista = () => {
    if (!enMision || enMision.pistas >= 3) return;
    setEnMision({
      ...enMision,
      pistas: enMision.pistas + 1,
      puntos: restar(datos, enMision.puntos, datos.misiones.puntuacion.pista),
    });
  };

  const comprobar = () => {
    if (!enMision) return;
    const r = comprobarMision(datos, enMision.mision, enMision.estado, Date.now());
    if (r.cumplida) {
      setEnMision({ ...enMision, fase: "exito" });
      const id = enMision.mision.id;
      const n = estrellas(datos, enMision.puntos);
      setProgreso((p) => ({ ...p, estrellas: { ...p.estrellas, [id]: Math.max(n, p.estrellas[id] ?? 0) } }));
      mostrar(t.misionCumplida, "bien");
    } else {
      const cuanto = datos.misiones.puntuacion.comprobarMal;
      setEnMision({ ...enMision, puntos: restar(datos, enMision.puntos, cuanto) });
      mostrar(juntar(r.fallos[0], rellenar(t.restaPuntos, { n: cuanto })), "aviso");
      sacudir(false);
    }
  };

  // ---------- Célula averiada ----------
  const nuevaAveria = () => {
    const a = crearAveria(datos, nivel, progreso.racha, Date.now());
    setEnAveria({ ...a, marcas: {}, errores: 0, fin: null });
    setSeleccionado(null);
    setMensaje(null);
  };

  const adivinar = (id: string) => {
    if (!enAveria || enAveria.fin) return;
    const { faltan, marcas, tipo } = enAveria;
    const o = buscar(datos, id);
    if (faltan.includes(id) && marcas[id] !== "acierto") {
      const nuevasMarcas: Record<string, MarcaBandeja> = { ...marcas, [id]: "acierto" };
      const reparada = faltan.every((f) => nuevasMarcas[f] === "acierto");
      setEnAveria({
        ...enAveria,
        marcas: nuevasMarcas,
        estado: reponer(datos, enAveria.estado, id, Date.now()),
        fin: reparada ? "reparada" : null,
      });
      if (reparada) {
        // La racha solo sube si se ha acertado sin fallar ninguna vez.
        const aLaPrimera = enAveria.errores === 0;
        setProgreso((p) => {
          const racha = aLaPrimera ? p.racha + 1 : 0;
          return { ...p, racha, mejorRacha: Math.max(p.mejorRacha, racha) };
        });
      }
      const acierto = rellenar(t.averiaAcierto, { ...valoresDe(o), texto: o.texto });
      mostrar(juntar(acierto, reparada ? t.averiaResuelta : t.averiaOtroMas), "bien");
      return;
    }
    if (marcas[id]) return; // ya lo había intentado
    const aviso = !vaEnLaCelula(datos, id, tipo)
      ? mensajeRechazo(datos, { motivo: "celulaIncorrecta", organulo: o, celula: tipo })
      : rellenar(o.articulo.endsWith("s") ? t.averiaYaEstaPlural : t.averiaYaEsta, valoresDe(o));
    setEnAveria({ ...enAveria, marcas: { ...marcas, [id]: "fallo" }, errores: enAveria.errores + 1 });
    mostrar(aviso, "error");
    sacudir();
  };

  const rendirse = () => {
    if (!enAveria || enAveria.fin) return;
    let e = enAveria.estado;
    const marcas = { ...enAveria.marcas };
    for (const id of enAveria.faltan) {
      if (marcas[id] !== "acierto") e = reponer(datos, e, id, Date.now());
      marcas[id] = "acierto";
    }
    setEnAveria({ ...enAveria, estado: e, marcas, fin: "rendida" });
    setProgreso((p) => ({ ...p, racha: 0 }));
    const lista = unirLista(enAveria.faltan.map((id) => conArticulo(buscar(datos, id))));
    mostrar(rellenar(t.averiaRendida, { lista }), "info");
  };

  // ---------- Construcción guiada ----------
  /** Empieza (o retoma por donde iba) la guía de una célula. */
  const empezarGuiada = (tipo: string, desde?: number) => {
    const pasos = pasosDe(datos, tipo);
    const i = Math.min(desde ?? progreso.guiada?.pasos[tipo] ?? 0, pasos.length);
    const e = estadoGuiado(datos, tipo, i, Date.now(), descubiertosDe(partida));
    setEnGuiada({ tipo, paso: i, estado: e, fase: i >= pasos.length ? "final" : "pide" });
    setProgreso((p) => ({ ...p, guiada: { tipo, pasos: { ...p.guiada?.pasos, [tipo]: i } } }));
    setSeleccionado(null);
    setMensaje(null);
  };

  const siguientePaso = () => {
    if (!enGuiada) return;
    const pasos = pasosDe(datos, enGuiada.tipo);
    const i = enGuiada.paso + 1;
    setProgreso((p) => ({ ...p, guiada: { tipo: enGuiada.tipo, pasos: { ...p.guiada?.pasos, [enGuiada.tipo]: i } } }));
    setMensaje(null);
    if (i >= pasos.length) {
      setEnGuiada({ ...enGuiada, paso: i, fase: "final", logro: undefined });
      return;
    }
    setEnGuiada({ ...enGuiada, paso: i, estado: alPaso(datos, enGuiada.estado, enGuiada.tipo, i), fase: "pide", logro: undefined });
  };

  // ---------- Cambiar de modo ----------
  const elegirModo = (m: string) => {
    if (estado.rota || revelacion || m === modo) return;
    setProgreso((p) => ({ ...p, modo: m as Modo }));
    setSeleccionado(null);
    setMensaje(null);
  };

  // Al entrar en un modo (también al abrir el juego) se prepara su célula.
  useEffect(() => {
    if (modo === "misiones" && !enMision) nuevaMision();
    else if (modo === "averiada" && !enAveria) nuevaAveria();
    else if (modo === "libre") presentar(partida.actual);
    else if (modo === "parejas")
      mostrar(rellenar(t.parejasInstrucciones, { vista: aMinuscula(buscarVista(datos, real ? datos.vistas.vistas[1].id : vista).nombre) }), "info");
  }, [modo]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tras romperse, se vacía la célula (en una misión, la misión vuelve a empezar).
  useEffect(() => {
    if (!estado.rota) return;
    const id = setTimeout(() => {
      if (modo === "misiones") {
        setEnMision(
          (m) => m && { ...m, estado: estadoDeMision(datos, m.mision, nivel, Date.now(), m.estado.descubiertos) },
        );
        mostrar(t.misionReinicia, "info");
      } else setEstado((e) => reiniciar(datos, e, Date.now()));
    }, DURACION_ROTURA);
    return () => clearTimeout(id);
  }, [estado.rota]); // eslint-disable-line react-hooks/exhaustive-deps

  const elegirCelula = (tipo: string) => {
    if (estado.rota || tipo === partida.actual) return;
    setPartida((p) => {
      const descubiertos = descubiertosDe(p);
      return { actual: tipo, porTipo: { ...p.porTipo, [tipo]: { ...p.porTipo[tipo], descubiertos } } };
    });
    setSeleccionado(null);
    presentar(tipo);
  };

  // Aviso cuando los orgánulos empiezan a pararse porque les falta algo (p. ej. el núcleo).
  // En la célula averiada no: delataría lo que falta.
  const parados = datos.organelos.reduce(
    (suma, o) =>
      suma + (cadenaCompleta(datos, estado, o.id) ? unidades(estado, o.id) - unidadesActivas(datos, estado, o.id, ahora) : 0),
    0,
  );
  // Los orgánulos que llevan un rato parados se deshacen y desaparecen (en la célula
  // averiada no: lo parado es la pista de lo que falta).
  const seDeshacen = modo !== "averiada" && !revelacion;
  /** Lo que ha desaparecido hace poco, para decirlo todo junto en un solo aviso. */
  const desaparecidos = useRef<{ ids: string[]; cuando: number }>({ ids: [], cuando: 0 });
  useEffect(() => {
    if (!seDeshacen || estado.rota) return;
    const falta = necesarioQueFalta(datos, estado);
    const r = deshacerParadas(datos, estado, ahora);
    if (!r.deshechos.length) return;
    setEstado(r.estado);
    // Aviso solo cuando un orgánulo desaparece del todo (no por cada unidad).
    const nuevos = r.deshechos.filter((id) => !r.estado.unidades[id]);
    if (!nuevos.length) return;
    const antes = ahora - desaparecidos.current.cuando < 10_000 ? desaparecidos.current.ids : [];
    desaparecidos.current = { ids: [...antes, ...nuevos], cuando: ahora };
    const idos = desaparecidos.current.ids.map((id) => buscar(datos, id));
    const decir = (o: Organulo) => {
      const n = nombrar ? nombrar(o) : o;
      return `${n.articulo} ${aMinuscula(n.nombre)}`;
    };
    const varios = idos.length > 1 || ["los", "las"].includes((nombrar ? nombrar(idos[0]) : idos[0]).articulo);
    mostrar(
      rellenar(varios ? t.seDeshacenVarios : t.seDeshaceUno, {
        falta: falta ? decir(falta) : "",
        lista: unirLista(idos.map(decir)),
      }),
      "peligro",
    );
  }, [ahora]); // eslint-disable-line react-hooks/exhaustive-deps

  // Consejos en el modo libre: si una barra está baja y se arregla poniendo más de algo
  // que ya está («Añade más lisosomas»). Se espera un poco tras cada cambio para no pisar
  // el mensaje de lo que se acaba de hacer.
  const ultimoCambio = useRef(0);
  const aconsejado = useRef<string | null>(null);
  useEffect(() => {
    ultimoCambio.current = Date.now();
    aconsejado.current = null;
  }, [estado.unidades]);
  useEffect(() => {
    if (modo !== "libre" || revelacion || estado.rota || ahora - ultimoCambio.current < ESPERA_CONSEJO) return;
    const c = consejoBarras(datos, estado, valores, ahora);
    const clave = c ? `${c.barra}:${c.gravedad}` : null;
    if (c && clave !== aconsejado.current) mostrar(mensajeConsejo(datos, c, real, plural), c.gravedad === "peligro" ? "peligro" : "aviso");
    aconsejado.current = clave;
  }, [ahora]); // eslint-disable-line react-hooks/exhaustive-deps

  const paradosAntes = useRef(0);
  useEffect(() => {
    if (modo !== "averiada" && parados > 0 && paradosAntes.current === 0) {
      const aviso = necesarioQueFalta(datos, estado)?.siFalta;
      if (aviso) setMensaje((m) => (m?.texto === aviso ? m : { texto: aviso, tipo: "aviso", clave: Date.now() }));
    }
    paradosAntes.current = parados;
  }, [parados, datos, estado, modo]);

  const intentarPoner = (id: string) => {
    // En la guía solo se puede poner lo que toca en este paso.
    const pasoGuia = modo === "guiada" && enGuiada ? pasosDe(datos, enGuiada.tipo)[enGuiada.paso] : undefined;
    if (modo === "guiada" && enGuiada) {
      if (enGuiada.fase !== "pide" || !pasoGuia) {
        mostrar(enGuiada.fase === "hecho" ? t.guiadaYaEsta : "", "info");
        setSeleccionado(null);
        return;
      }
      if (id !== pasoGuia.organulo) {
        const pedido = version(datos, pasoGuia.organulo, estado.tipoCelula);
        mostrar(rellenar(t.guiadaAhoraToca, { lo: nombrar ? `${nombrar(pedido).articulo} ${nombrar(pedido).nombre}` : conArticulo(pedido) }), "info");
        setSeleccionado(null);
        sacudir();
        return;
      }
    }
    const r = poner(datos, estado, id, Date.now());
    if (r.ok && pasoGuia && enGuiada) {
      const hecho = pasoHecho(r.estado, pasoGuia);
      setEnGuiada({
        ...enGuiada,
        estado: r.estado,
        fase: hecho ? "hecho" : "pide",
        logro: hecho ? pasoGuia.bien ?? r.mensaje : undefined,
      });
      if (hecho) setSeleccionado(null);
      efecto(hecho ? "logro" : "poner");
      // Al terminar el paso, lo que se ha conseguido sale en el panel (no hace falta repetirlo arriba).
      if (hecho) setMensaje(null);
      else mostrar(rellenar(t.guiadaUnoMas, { n: unidades(r.estado, id), de: cuantosPide(pasoGuia) }), "bien");
      return;
    }
    if (r.ok) {
      setEstado(r.estado);
      efecto("poner");
      // En la ciudad o la fábrica, el primer mensaje habla de su edificio o máquina.
      const enLaVista = !real && unidades(estado, id) === 0 ? equivalente(datos, id, vista, estado.tipoCelula)?.alPoner : undefined;
      mostrar(enLaVista ?? r.mensaje, "bien");
      if (comprobarColocacion(datos, r.estado, id)) setSeleccionado(null);
      return;
    }
    const motivo = r.rechazo.motivo;
    // Ya está el máximo: no es un error, se explica por qué no hace falta más (o qué probar).
    if (motivo === "maximo") {
      const o = version(datos, id, estado.tipoCelula, estado.nivel);
      const alMaximo = real ? o.alMaximo : equivalente(datos, id, vista, estado.tipoCelula)?.alMaximo;
      const especial = mensajeMaximo(datos, o, valores, { alMaximo, real, plural });
      if (especial) {
        mostrar(especial, "info");
        setSeleccionado(null);
        return;
      }
    }
    const texto = nombrar && (motivo === "requisito" || motivo === "maximo") ? mensajeRechazo(datos, r.rechazo, nombrar) : r.mensaje;
    // En las misiones, poner algo que no va en esa célula resta un poco.
    if (modo === "misiones" && enMision && motivo === "celulaIncorrecta") {
      const cuanto = datos.misiones.puntuacion.rechazo;
      setEnMision({ ...enMision, puntos: restar(datos, enMision.puntos, cuanto), rechazos: enMision.rechazos + 1 });
      mostrar(juntar(texto, rellenar(t.restaPuntos, { n: cuanto })), "error");
    } else mostrar(texto, "error");
    sacudir();
  };

  const quitarUno = (id: string) => {
    if (modo === "guiada") {
      mostrar(t.guiadaNoQuitar, "info");
      setSeleccionado(null);
      return;
    }
    const r = quitar(datos, estado, id, Date.now());
    setEstado(r.estado);
    // Quitar una de varias es solo información; quitar la última (o romper la célula) es un aviso.
    const tipo = r.rompe ? "peligro" : unidades(r.estado, id) > 0 ? "info" : "aviso";
    // Los avisos ya tienen su pitido: el «blip» de quitar solo suena cuando no hay aviso.
    if (r.mensaje && tipo === "info") efecto("quitar");
    mostrar(r.mensaje, tipo);
    setSeleccionado(null);
  };

  const alTocar = (id: string, origen: Origen) => {
    if (estado.rota || revelacion) return;
    if (modo === "averiada") {
      if (origen === "bandeja") adivinar(id);
      return;
    }
    if (origen === "celula") {
      if (seleccionado) intentarPoner(seleccionado);
      else {
        const a = aspecto(datos, id, vista, estado.tipoCelula);
        mostrar(`${a.nombre}: ${a.texto} (${enOtrasVistas(datos, id, vista, estado.tipoCelula)})`, "info");
      }
      return;
    }
    const rechazo = comprobarColocacion(datos, estado, id);
    // Si solo es que no va en esta célula, se deja seleccionar: el rechazo llega al ponerlo.
    if (rechazo && rechazo.motivo !== "celulaIncorrecta") {
      intentarPoner(id); // muestra el motivo del rechazo
      setSeleccionado(null);
    } else if (seleccionado === id) {
      setSeleccionado(null);
    } else {
      setSeleccionado(id);
      const o = buscar(datos, id);
      mostrar(rellenar(t.tocaLaCelula, { ...valoresDe(o), ...nombrar?.(o) }), "info");
    }
  };

  const alSoltar = (id: string, origen: Origen, sobreCelula: boolean) => {
    if (estado.rota || revelacion || modo === "averiada") return;
    if (origen === "bandeja" && sobreCelula) {
      setSeleccionado(null);
      intentarPoner(id);
    } else if (origen === "celula" && !sobreCelula) {
      quitarUno(id);
    }
  };

  const { arrastre, empezar } = useArrastrar({ alSoltar, alTocar });

  const celula = buscarCelula(datos, estado.tipoCelula);

  const empezarDeNuevo = () => {
    if (modo === "misiones" && enMision) {
      if (!window.confirm(t.confirmarMision)) return;
      setEnMision({ ...enMision, estado: estadoDeMision(datos, enMision.mision, nivel, Date.now(), estado.descubiertos) });
      setSeleccionado(null);
      setMensaje(null);
      return;
    }
    if (modo === "guiada" && enGuiada) {
      if (!window.confirm(t.confirmarGuiada)) return;
      empezarGuiada(enGuiada.tipo, 0);
      return;
    }
    if (!window.confirm(`¿Seguro que quieres vaciar la ${celula.nombre.toLocaleLowerCase("es")} y empezar de nuevo?`)) return;
    setEstado(estadoInicial(datos, Date.now(), estado.descubiertos, estado.tipoCelula, estado.nivel));
    setSeleccionado(null);
    presentar(partida.actual);
  };

  const aportes = modo === "misiones" ? enMision?.mision.aportes : undefined;
  const valores = calcularBarras(datos, estado, ahora, aportes);
  const indicador = calcularIndicador(datos, estado, valores);
  const arrastrado = arrastre && buscar(datos, arrastre.id);
  const misionActiva = modo === "misiones" ? enMision : null;
  const averiaActiva = modo === "averiada" ? enAveria : null;
  const nEstrellas = misionActiva ? estrellas(datos, misionActiva.puntos) : 0;

  // Cuando sube la barra de ritmo (la energía: p. ej. al poner mitocondrias), la célula se ilumina.
  const energia = Math.round(valores[datos.juego.ritmo.barra] ?? 0);
  const energiaAntes = useRef(energia);
  useEffect(() => {
    if (energia >= energiaAntes.current + 5 && !revelacion) setDestello(Date.now());
    energiaAntes.current = energia;
  }, [energia]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Niveles ----------
  // Al cambiar de nivel, las células del modo libre pasan a ese nivel, y la misión o la
  // célula averiada se cambian por una nueva.
  const primeraVez = useRef(true);
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    setPartida((p) => ({
      ...p,
      porTipo: Object.fromEntries(Object.entries(p.porTipo).map(([k, e]) => [k, cambiarNivel(datos, e, nivel)])),
    }));
    setSeleccionado(null);
    if (modo === "misiones") nuevaMision();
    else if (modo === "averiada") nuevaAveria();
  }, [nivel]); // eslint-disable-line react-hooks/exhaustive-deps

  const elegirNivel = (id: string) => {
    if (estado.rota || revelacion) return;
    setProgreso((p) => ({ ...p, nivel: Number(id) }));
    setMensaje(null);
  };

  // Desbloqueo: en el modo libre, con la célula del nivel completa y funcionando bien
  // (si viene de la ciudad o la fábrica, después de revelarla).
  const nuevosDelSiguiente = datos.organelos.filter((o) => o.nivel === nivel + 1 && o.celulas.includes(estado.tipoCelula));
  const completaParaSubir =
    modo === "libre" && real && !revelacion && !revelada && !estado.rota &&
    nuevosDelSiguiente.length > 0 && indicador === "bien" &&
    Object.keys(unidadesModelo(datos, estado.tipoCelula, nivel)).every((id) => unidades(estado, id) > 0);
  const desbloquea = completaParaSubir && nivel === nivelMax;
  /** Pasa al nivel siguiente con la misma célula (los orgánulos puestos se quedan). */
  const subirNivel = () => {
    const n = nivel + 1;
    setProgreso((p) => ({ ...p, nivel: n, nivelMax: Math.max(p.nivelMax, n) }));
    setNivelNuevo(null);
    mostrar(rellenar(t.nivelSubido, { n }), "info");
  };
  // Orgánulos del nivel actual que aún no se han puesto: se marcan como «Nuevo» en la bandeja.
  const nuevosEnBandeja =
    nivel > datos.juego.nivelInicial && modo !== "averiada" && modo !== "guiada"
      ? datos.organelos.filter((o) => o.nivel === nivel && unidades(estado, o.id) === 0).map((o) => o.id)
      : [];
  const [nivelNuevo, setNivelNuevo] = useState<{ n: number; nuevos: string[] } | null>(null);
  useEffect(() => {
    if (!desbloquea) return;
    setProgreso((p) => ({ ...p, nivelMax: Math.max(p.nivelMax, nivel + 1) }));
    setNivelNuevo({ n: nivel + 1, nuevos: nuevosDelSiguiente.map((o) => o.id) });
  }, [desbloquea]); // eslint-disable-line react-hooks/exhaustive-deps
  const niveles = Array.from({ length: Math.min(nivelMax, ultimoNivel) - datos.juego.nivelInicial + 1 }, (_, i) => {
    const n = datos.juego.nivelInicial + i;
    return { id: String(n), icono: "⭐".repeat(n), nombre: rellenar(t.nivel, { n }) };
  });

  // Selector de la cabecera: todos los niveles con orgánulos para esta célula; los que faltan por desbloquear, con candado.
  const nivelesCabecera = Array.from({ length: ultimoNivel - datos.juego.nivelInicial + 1 }, (_, i) => datos.juego.nivelInicial + i)
    .filter((n) => n === datos.juego.nivelInicial || datos.organelos.some((o) => o.nivel === n && o.celulas.includes(estado.tipoCelula)))
    .map((n) => {
      const bloqueada = n > nivelMax;
      const nombre = datos.juego.nombresNiveles?.[String(n)];
      return {
        id: String(n),
        icono: bloqueada ? "🔒" : "⭐".repeat(n),
        nombre: nombre ? rellenar(t.nivelOpcion, { n, nombre }) : String(n),
        bloqueada,
        titulo: bloqueada ? rellenar(t.nivelBloqueado, { anterior: n - 1 }) : undefined,
      };
    });

  const estrellasTotales = Object.values(progreso.estrellas).reduce((a, b) => a + b, 0);
  const modos = [
    { id: "libre", icono: "🧱", nombre: t.modoLibre, texto: t.modoLibreTexto },
    ...(datos.guiada ? [{ id: "guiada", icono: "🧭", nombre: t.modoGuiada, texto: t.modoGuiadaTexto }] : []),
    {
      id: "misiones", icono: "🎯", nombre: t.modoMisiones, texto: t.modoMisionesTexto,
      extra: estrellasTotales ? rellenar(t.estrellasConseguidas, { n: estrellasTotales }) : undefined,
    },
    {
      id: "averiada", icono: "🔧", nombre: t.modoAveriada, texto: t.modoAveriadaTexto,
      extra: progreso.mejorRacha ? rellenar(t.mejorRacha, { n: progreso.mejorRacha }) : undefined,
    },
    { id: "parejas", icono: "🧩", nombre: t.modoParejas, texto: t.modoParejasTexto },
  ];
  const modoActual = modos.find((m) => m.id === modo) ?? modos[0];
  const vistas = datos.vistas.vistas.map((v) => buscarVista(datos, v.id, estado.tipoCelula));
  const vistaActual = buscarVista(datos, vista, estado.tipoCelula);
  const segundaVista = datos.vistas.vistas[1] && buscarVista(datos, datos.vistas.vistas[1].id, estado.tipoCelula);
  // La revelación: en el modo libre, con la ciudad (o la fábrica) completa y funcionando.
  const listaParaRevelar =
    modo === "libre" && !real && !revelacion && indicador === "bien" &&
    Object.keys(unidadesModelo(datos, estado.tipoCelula, nivel)).every((id) => unidades(estado, id) > 0);
  const celulaRevelada = buscarCelula(datos, estado.tipoCelula);

  // En la guía, la ficha que toca se desliza a la vista en la bandeja (puede estar abajo del todo).
  const pideAhora = modo === "guiada" && enGuiada?.fase === "pide" ? `${enGuiada.tipo}:${enGuiada.paso}` : null;
  useEffect(() => {
    if (!pideAhora) return;
    const id = setTimeout(() => document.querySelector(".pieza-bandeja.iluminado")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 300);
    return () => clearTimeout(id);
  }, [pideAhora]);

  if (eligiendo)
    return (
      <ElegirJuego
        cabecera={<h1 className="elegir-marca">{datos.juego.titulo}</h1>}
        titulo={t.elegirJuegoTitulo}
        opciones={modos}
        ultimo={modo}
        textoUltimo={t.ultimaVez}
        alElegir={(m) => {
          elegirModo(m);
          setEligiendo(false);
          if (m === "libre" || m === "guiada") setEligiendoCelula(true);
        }}
        niveles={{ opciones: niveles, actual: String(nivel), etiqueta: t.elegirNivel, alElegir: elegirNivel }}
      />
    );

  if (eligiendoCelula)
    return (
      <ElegirJuego
        cabecera={
          <div className="elegir-arriba">
            <h1 className="elegir-marca">{datos.juego.titulo}</h1>
            <button className="boton-secundario" onClick={() => { setEligiendoCelula(false); setEligiendo(true); }}>
              ← {t.volver}
            </button>
          </div>
        }
        titulo={t.elegirCelulaTitulo}
        opciones={datos.celulas
          .filter((c) => modo !== "guiada" || pasosDe(datos, c.id).length > 0)
          .map((c) => ({
            id: c.id, icono: c.icono, nombre: c.nombre, texto: c.intro,
            etiqueta: c.grupo && { texto: c.grupo.nombre, detalle: c.grupo.detalle, color: c.grupo.color },
          }))}
        ultimo={modo === "guiada" ? progreso.guiada?.tipo ?? partida.actual : partida.actual}
        textoUltimo={t.ultimaVez}
        alElegir={(tipo) => {
          if (modo === "guiada") {
            empezarGuiada(tipo);
            setEligiendoCelula(false);
            return;
          }
          if (tipo === partida.actual) presentar(tipo);
          else elegirCelula(tipo);
          setEligiendoCelula(false);
        }}
      />
    );

  const celulaActual = buscarCelula(datos, modo === "guiada" && enGuiada ? enGuiada.tipo : partida.actual);
  const pasosGuia = enGuiada ? pasosDe(datos, enGuiada.tipo) : [];
  const pasoGuia = enGuiada ? pasosGuia[enGuiada.paso] : undefined;

  return (
    <div className={`juego ${arrastre ? "arrastrando" : ""} ${modo === "parejas" ? "modo-parejas" : ""} ${modo === "guiada" ? "modo-guiada" : ""}`}>
      <header className="barra-superior">
        <h1 title={datos.juego.titulo}>{datos.juego.portada?.titulo.join("") ?? datos.juego.titulo}</h1>
        <button
          className="cambiar-juego"
          title={t.cambiarJuego}
          aria-label={`${modoActual.nombre}. ${t.cambiarJuego}`}
          disabled={!!estado.rota || !!revelacion}
          onClick={() => {
            setSeleccionado(null);
            setEligiendo(true);
          }}
        >
          <span aria-hidden>{modoActual.icono}</span> {modoActual.nombre}
          {(modo === "libre" || modo === "guiada") && (
            <span className="cambiar-celula"> · <span aria-hidden>{celulaActual.icono}</span> {celulaActual.nombre}</span>
          )}
          <span className="cambiar-texto">{t.cambiarJuego}</span>
        </button>
        {modo !== "parejas" && modo !== "guiada" && nivelesCabecera.length > 1 && (
          <Pildoras
            opciones={nivelesCabecera}
            actual={String(nivel)}
            etiqueta={t.nivelOrganulos}
            rotulo
            bloqueado={!!estado.rota || !!revelacion}
            alElegir={elegirNivel}
            variante="niveles"
          />
        )}
        <div className="barra-derecha">
          {modo !== "parejas" && vistas.length > 1 && (
            <Pildoras
              opciones={vistas}
              actual={vista}
              etiqueta={t.elegirVista}
              bloqueado={!!revelacion}
              alElegir={elegirVista}
              variante="vistas"
            />
          )}
          <button
            className="boton-redondo"
            onClick={() => setProgreso((p) => ({ ...p, sonido: !p.sonido }))}
            aria-pressed={!progreso.sonido}
            aria-label={progreso.sonido ? t.sonidoQuitar : t.sonidoPoner}
            title={progreso.sonido ? t.sonidoQuitar : t.sonidoPoner}
          >
            {progreso.sonido ? "🔊" : "🔇"}
          </button>
          {(modo === "libre" || modo === "misiones" || modo === "guiada") && (
            <button className="boton-redondo" onClick={empezarDeNuevo} aria-label={t.empezarDeNuevo} title={t.empezarDeNuevo}>
              ↺
            </button>
          )}
        </div>
      </header>

      <div className="mensajes" aria-live="polite">
        {mensaje && (
          <p key={mensaje.clave} className={`mensaje ${mensaje.tipo}`}>
            {ALARMA[mensaje.tipo] && <span className="icono-peligro" aria-hidden>⚠️</span>}
            {mensaje.texto}
          </p>
        )}
      </div>

      {modo === "parejas" && (
        <div className="zona-parejas">
          <Parejas datos={datos} nivel={nivel} vistaInicial={vista} mostrar={mostrar} />
        </div>
      )}
      {modo !== "parejas" && (<>

      <aside className="zona-bandeja">
        <Bandeja
          datos={datos}
          estado={estado}
          seleccionado={seleccionado}
          empezarArrastre={empezar}
          alTocar={(id) => alTocar(id, "bandeja")}
          alQuitar={modo === "guiada" ? undefined : quitarUno}
          alInfo={datos.juego.botonInfo ? setInfoDe : undefined}
          modo={averiaActiva ? "adivinar" : "construir"}
          iluminado={
            modo === "guiada"
              ? enGuiada?.fase === "pide" ? pasoGuia?.organulo ?? null : null
              : misionActiva && misionActiva.pistas >= 3 ? misionActiva.mision.pistas.ilumina : null
          }
          marcas={averiaActiva?.marcas}
          vista={vista}
          nuevos={nuevosEnBandeja}
        />
      </aside>

      <main className="zona-celula">
        {misionActiva && (
          <PanelMision
            datos={datos}
            mision={misionActiva.mision}
            puntos={misionActiva.puntos}
            pistas={misionActiva.pistas}
            cumplida={misionActiva.fase === "exito" || misionActiva.fase === "vista"}
            alPista={pedirPista}
            alComprobar={comprobar}
            alSiguiente={nuevaMision}
            verVista={
              real && segundaVista
                ? { texto: `${segundaVista.icono} ${rellenar(t.verEnLaVista, { vista: aMinuscula(segundaVista.nombre) })}`, alPulsar: () => elegirVista(segundaVista.id) }
                : null
            }
          />
        )}
        {modo === "guiada" && enGuiada && (
          <PanelGuia
            datos={datos}
            paso={Math.min(enGuiada.paso + 1, pasosGuia.length)}
            total={pasosGuia.length}
            nivel={enGuiada.estado.nivel}
            organulo={pasoGuia && version(datos, pasoGuia.organulo, enGuiada.tipo)}
            equivalente={
              pasoGuia && !real
                ? { vista: vistaActual, aspecto: aspecto(datos, pasoGuia.organulo, vista, enGuiada.tipo) }
                : undefined
            }
            llevas={pasoGuia && cuantosPide(pasoGuia) > 1 ? { n: unidades(enGuiada.estado, pasoGuia.organulo), de: cuantosPide(pasoGuia) } : undefined}
            texto={
              enGuiada.fase === "final"
                ? datos.guiada!.celulas[enGuiada.tipo].final
                : enGuiada.fase === "hecho" ? enGuiada.logro ?? "" : pasoGuia?.pide ?? ""
            }
            fase={enGuiada.fase}
            alSiguiente={siguientePaso}
            alOtra={() => setEligiendoCelula(true)}
          />
        )}
        {averiaActiva && (
          <PanelAveria
            datos={datos}
            celula={celula}
            cuantos={averiaActiva.faltan.length}
            terminada={!!averiaActiva.fin}
            racha={progreso.racha}
            mejorRacha={progreso.mejorRacha}
            alRendirse={rendirse}
            alOtra={nuevaAveria}
          />
        )}
        {completaParaSubir && !nivelNuevo && (
          <section className="panel-modo subir-nivel">
            <div className="panel-cabecera">
              <span className="panel-icono" aria-hidden>⭐</span>
              <h2>{rellenar(t.subirNivelTitulo, { n: nivel })}</h2>
            </div>
            <p className="panel-texto">
              {rellenar(t.subirNivelTexto, {
                siguiente: nivel + 1,
                lista: unirLista(nuevosDelSiguiente.map((o) => conArticulo(o))),
              })}
            </p>
            <div className="panel-botones">
              <button className="boton-principal" onClick={subirNivel}>
                {"⭐".repeat(nivel + 1)} {rellenar(t.subirNivel, { n: nivel + 1 })} →
              </button>
            </div>
          </section>
        )}
        {listaParaRevelar && (
          <section className="panel-modo revelar">
            <div className="panel-cabecera">
              <span className="panel-icono" aria-hidden>{vistaActual.icono}</span>
              <h2>{rellenar(t.revelarTitulo, { vista: aMinuscula(vistaActual.nombre) })}</h2>
            </div>
            <p className="panel-texto">{t.revelarTexto}</p>
            <div className="panel-botones">
              <button className="boton-principal" onClick={revelar}>🔬 {t.revelar}</button>
            </div>
          </section>
        )}
        <Celula
          vista={vista}
          revelacion={revelacion}
          datos={datos}
          estado={estado}
          ritmo={calcularRitmo(datos, valores)}
          recibiendo={arrastre?.origen === "bandeja" || seleccionado !== null}
          sacando={arrastre?.origen === "celula" ? arrastre.id : null}
          sacudida={sacudida}
          destello={ahora - destello < DURACION_DESTELLO ? destello : null}
          empezarArrastre={averiaActiva ? nada : empezar}
          seDeshacen={seDeshacen}
          alTocarCelula={() => seleccionado && intentarPoner(seleccionado)}
        />
      </main>

      <aside className="zona-estado">
        <Indicador datos={datos} nivel={indicador} />
        <BarrasEstado barras={barrasVisibles(datos, estado.tipoCelula, estado.nivel)} valores={valores} />
      </aside>
      </>)}

      {infoDe && <FichaInfo datos={datos} id={infoDe} tipoCelula={estado.tipoCelula} alCerrar={() => setInfoDe(null)} />}

      {revelada && (
        <Tarjeta
          icono="🔬"
          titulo={t.revelacionTitulo}
          variante="exito"
          textoCerrar={t.cerrar}
          alCerrar={() => setRevelada(null)}
          botones={[{ texto: t.verLaCelula, principal: true, alPulsar: () => setRevelada(null) }]}
        >
          <p>
            {rellenar(t.revelacionTexto, {
              vista: aMinuscula(buscarVista(datos, revelada, estado.tipoCelula).nombre),
              celula: aMinuscula(celulaRevelada.nombre),
            })}
          </p>
          <ul className="lista-revelacion">
            {datos.organelos.filter((o) => unidades(estado, o.id) > 0).map((o) => {
              const de = aspecto(datos, o.id, revelada, estado.tipoCelula);
              const es = aspecto(datos, o.id, vistaReal(datos), estado.tipoCelula);
              return (
                <li key={o.id}>
                  <IconoOrganulo dibujo={de.dibujo} color={de.color} tamano={40} />
                  <span>{de.nombre}</span>
                  <span className="flecha" aria-hidden>→</span>
                  <IconoOrganulo dibujo={es.dibujo} color={es.color} tamano={40} />
                  <strong>{es.nombre}</strong>
                </li>
              );
            })}
          </ul>
        </Tarjeta>
      )}

      {nivelNuevo && (
        <Tarjeta
          icono="⭐"
          titulo={rellenar(t.nivelNuevoTitulo, { n: nivelNuevo.n })}
          variante="exito"
          textoCerrar={t.cerrar}
          alCerrar={() => setNivelNuevo(null)}
          botones={[
            { texto: t.ahoraNo, alPulsar: () => setNivelNuevo(null) },
            {
              texto: t.vamos,
              principal: true,
              alPulsar: subirNivel,
            },
          ]}
        >
          <p>{rellenar(t.nivelNuevoTexto, { lista: unirLista(nivelNuevo.nuevos.map((id) => conArticulo(buscar(datos, id)))) })}</p>
          <ul className="lista-revelacion nuevos">
            {nivelNuevo.nuevos.map((id) => {
              const o = buscar(datos, id);
              return (
                <li key={id}>
                  <IconoOrganulo dibujo={o.dibujo} color={o.color} tamano={40} />
                  <strong>{o.nombre}</strong>
                  <span>{o.texto}</span>
                </li>
              );
            })}
          </ul>
          <p>{t.nivelNuevoAviso}</p>
        </Tarjeta>
      )}

      {misionActiva?.fase === "intro" && (
        <Tarjeta
          icono={misionActiva.mision.icono}
          titulo={misionActiva.mision.titulo}
          textoCerrar={t.cerrar}
          alCerrar={empezarMision}
          botones={[{ texto: t.aPorElla, principal: true, alPulsar: empezarMision }]}
        >
          <p className="tarjeta-celula">{celula.icono} {celula.nombre}</p>
          <p>{misionActiva.mision.entorno}</p>
        </Tarjeta>
      )}

      {misionActiva?.fase === "exito" && (
        <Tarjeta
          icono="🏆"
          titulo={t.misionCumplida}
          variante="exito"
          textoCerrar={t.cerrar}
          alCerrar={() => setEnMision((m) => m && { ...m, fase: "vista" })}
          botones={[
            { texto: t.seguirMirando, alPulsar: () => setEnMision((m) => m && { ...m, fase: "vista" }) },
            { texto: t.siguienteMision, principal: true, alPulsar: nuevaMision },
          ]}
        >
          <p className="estrellas" aria-label={`${nEstrellas} de 3 estrellas`}>
            {[1, 2, 3].map((i) => (
              <span key={i} className={i <= nEstrellas ? "llena" : "vacia"}>★</span>
            ))}
          </p>
          <p className="tarjeta-puntos">🎯 {rellenar(t.puntos, { n: misionActiva.puntos })}</p>
          <p>{misionActiva.mision.alExito}</p>
        </Tarjeta>
      )}

      {arrastre && arrastrado && (
        <div className="fantasma" style={{ left: arrastre.x, top: arrastre.y }} aria-hidden>
          <IconoOrganulo dibujo={arrastrado.dibujo} color={arrastrado.color} tamano={88} />
          {arrastre.origen === "celula" && !arrastre.sobreCelula && <span className="etiqueta-quitar">Quitar</span>}
        </div>
      )}
    </div>
  );
};
