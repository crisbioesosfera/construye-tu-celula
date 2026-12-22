// Tipos del juego. El motor solo conoce estas formas de datos:
// no sabe qué es una mitocondria, solo lee lo que dicen los JSON.

export type Articulo = "el" | "la" | "los" | "las";

/**
 * Dónde se dibuja el orgánulo: «exterior» (por fuera de la membrana, como la pared),
 * «contorno» (el borde: la membrana), «fondo» (el relleno) o «pieza» (algo que flota dentro).
 */
export type Capa = "exterior" | "contorno" | "fondo" | "pieza" | "apendice";

/** Animaciones de partículas disponibles (catálogo cerrado, ver componentes/Particulas). */
export type TipoParticulas =
  | "nutrientes"
  | "proteinas"
  /** Proteínas que viajan hacia «rutaHacia»; si no está, se quedan atascadas y se amontonan. */
  | "transporte"
  /** Vesículas que salen hacia la membrana (exportan lo fabricado). */
  | "envio"
  /** Gotitas de lípidos que viajan hasta la membrana y se unen a ella (retículo liso). */
  | "lipidos"
  | "energia"
  | "glucosa";

/** Efectos especiales al quitar (catálogo cerrado). */
export type EfectoAlQuitar = "celulaRota";

/** Formas de célula disponibles (catálogo cerrado, ver componentes/formaCelula). */
export type FormaCelula = "redondeada" | "poligonal" | "bacilo";

export interface Posicion {
  x: number;
  y: number;
  giro?: number;
}

/** Lo que puede cambiar de un orgánulo según la célula en la que está. */
export interface VarianteOrganulo {
  maxUnidades?: number;
  alPoner?: string;
  alPonerOtra?: string;
  siFalta?: string;
  barras?: Record<string, number>;
  tamano?: number;
  posiciones?: Posicion[];
  particulas?: TipoParticulas | null;
  alQuitar?: AlQuitar;
}

export interface AlQuitar {
  efecto?: EfectoAlQuitar;
  mensaje: string;
  /** Mensaje especial si al quitarlo hay puesto cierto orgánulo (la «trampa de ida y vuelta»). */
  mensajeSi?: { hay: string; mensaje: string }[];
  /** Segundos que tarda en gastarse lo que aportaba a las barras (reservas de alimento). */
  reserva?: number;
}

export interface Organulo {
  id: string;
  nombre: string;
  articulo: Articulo;
  /** Para qué sirve (1-2 frases para el alumno). */
  texto: string;
  /** Explicación algo más larga para la ficha del botón «i» (2-4 frases). */
  explicacion?: string;
  /** Mensaje al poner la primera unidad. */
  alPoner: string;
  /** Mensaje al poner una unidad más (si hay varias). */
  alPonerOtra?: string;
  /** Se añade al mensaje de requisito: «Primero necesitas el citoplasma: <porQueAntes>». */
  porQueAntes?: string;
  /** Mensaje cuando otros orgánulos se paran porque falta este. */
  siFalta?: string;
  /** Orgánulos que tienen que estar puestos antes. */
  requisitos: string[];
  /** Tipos de célula en los que se puede poner. */
  celulas: string[];
  nivel: number;
  maxUnidades: number;
  /** Cuánto suma CADA unidad activa a cada barra (las barras llegan como mucho a 100). */
  barras: Record<string, number>;
  /** Nombre del dibujo en componentes/dibujos. */
  dibujo: string;
  color: string;
  capa: Capa;
  /** Escala del dibujo dentro de la célula (1 = normal). */
  tamano?: number;
  /** Capa «fondo»: dibujo del suelo en la vista célula (p. ej. «fibras»; si no, «granitos»). */
  patron?: string;
  /** Capa «apendice» (p. ej. el flagelo): en qué punto del borde sale, en grados (0 = derecha, 180 = izquierda). */
  angulo?: number;
  /** Sitio de cada unidad dentro de la célula (solo capa "pieza"). */
  posiciones?: Posicion[];
  /**
   * Para seguir funcionando necesita alguno de estos orgánulos («unoDe»);
   * si no hay ninguno, se para tras «aguante» segundos.
   */
  funcionaCon?: { unoDe: string[]; aguante: number }[];
  particulas?: TipoParticulas;
  alQuitar: AlQuitar;
  /** Cambios para un tipo de célula concreto (p. ej. otras posiciones en la vegetal). */
  porCelula?: Record<string, VarianteOrganulo>;
  /**
   * Cambios a partir de un nivel, por tipo de célula: porNivel["2"]["animal"].
   * (P. ej. en el nivel 2 los ribosomas solos ya no llenan la Producción: hace falta enviar.)
   */
  porNivel?: Record<string, Record<string, VarianteOrganulo>>;
  /**
   * Puertas fijas en el borde (transportadores de membrana): los nutrientes solo entran por
   * ellas; las moléculas pequeñas cruzan por cualquier sitio.
   */
  puertas?: Puertas;
  /** Mensaje si se intenta poner una más cuando ya está el máximo y la célula va bien. */
  alMaximo?: string;
  /** Nombre para varias unidades, si «nombre» está en singular (Aparato de Golgi → Aparatos de Golgi). */
  nombrePlural?: string;
  /** Hacia dónde van sus partículas («proteinas» o «transporte»), si ese orgánulo está. */
  rutaHacia?: string;
  /**
   * En la vista célula, se dibuja alrededor de otro orgánulo (el retículo rodea el núcleo), con
   * ese dibujo en anillo y la abertura hacia su «rutaHacia». En las otras vistas va en su sitio.
   * «orientarHacia»: para girarlo hacia otro orgánulo si no tiene «rutaHacia» (el retículo liso
   * se orienta como el rugoso, hacia el Golgi, para quedar justo detrás de él).
   */
  envuelve?: { organulo: string; dibujo: string; orientarHacia?: string };
}

export interface TipoCelula {
  id: string;
  nombre: string;
  /** «las células animales»: para frases como «Lo tienen las células animales y las vegetales». */
  enPlural: string;
  icono: string;
  /** Mensaje al elegirla (sin dar pistas de qué orgánulos lleva). */
  intro: string;
  /** Grupo al que pertenece («Eucariota · con núcleo»), en la tarjeta para elegirla. */
  grupo?: { nombre: string; detalle?: string; color?: string };
  /** Aviso de escala u otra nota que se añade a la intro. */
  nota?: string;
  /** Forma que toma cuando está puesto el orgánulo que la hace rígida (sin él, es redondeada). */
  formaRigida?: { forma: FormaCelula; laDa: string };
  /** Orgánulo que la mantiene hinchada; si falta, la célula se arruga. */
  hinchadaPor?: string;
}

export interface Barra {
  id: string;
  nombre: string;
  icono: string;
  color: string;
  descripcion: string;
  /** Cómo se dice que falta lo de esta barra (en los avisos de «Añade más…»). */
  siBaja?: { peligro: string; debil: string };
}

export interface AjustesJuego {
  titulo: string;
  /** Nombre de cada nivel en el selector («1 (iniciales)», «2 (ampliados)»). */
  nombresNiveles?: Record<string, string>;
  /**
   * Escala de las piezas a partir de un nivel (p. ej. {"3": 0.86}): en los niveles con muchos
   * orgánulos se dibujan algo más pequeñas para que quepan todas.
   */
  escalaPiezas?: Record<string, number>;
  /** Si es true, todos los niveles se pueden elegir desde el principio (sin desbloquearlos). */
  nivelesAbiertos?: boolean;
  /** Pantalla de inicio. El título va en partes: la última se resalta (Cell + Up). */
  portada?: { titulo: string[]; subtitulo: string; texto: string; boton: string; pie?: string };
  celulaInicial: string;
  nivelInicial: number;
  /** Si se ve el botón «i» con la ficha de cada orgánulo (se puede apagar, p. ej. en «célula averiada»). */
  botonInfo?: boolean;
  barras: Barra[];
  /** Qué barra marca la velocidad y el color de la célula (y el mínimo, de 0 a 1). */
  ritmo: { barra: string; minimo: number };
  indicador: {
    peligroPorDebajoDe: number;
    debilPorDebajoDe: number;
    textos: Record<NivelIndicador, string>;
  };
  paradas: {
    segundosEntreUnidades: number;
    /** Segundos que una unidad parada sigue parpadeando antes de deshacerse y desaparecer (sin esto, no desaparece). */
    segundosHastaDeshacerse?: number;
  };
  /** Manchas de residuos que aparecen cuando esta barra está baja. */
  suciedad?: { barra: string };
  textos: Record<string, string>;
}

export interface MensajeError {
  organulo: string;
  celula: string;
  mensaje: string;
}

/** Condiciones que se pueden pedir en una misión (catálogo cerrado). */
export type Condicion =
  /** Que el orgánulo esté funcionando, con al menos «minimo» unidades activas (1 si no se dice). */
  | { tipo: "tiene"; organulo: string; minimo?: number; siFalla: string }
  /** Que no esté puesto. */
  | { tipo: "noTiene"; organulo: string; siFalla: string }
  /** Que una barra llegue al menos a «valor». */
  | { tipo: "barraMinima"; barra: string; valor: number; siFalla: string }
  /** Que el indicador general esté al menos en «debil» o en «bien». */
  | { tipo: "estadoMinimo"; valor: "debil" | "bien"; siFalla: string };

export interface Mision {
  id: string;
  titulo: string;
  icono: string;
  /** Tipo de célula con la que se juega. */
  celula: string;
  nivel: number;
  /** La situación, tal y como la lee el alumno. */
  entorno: string;
  /** Cómo empieza la célula: vacía o el modelo completo, con cambios (0 = quitarlo). */
  inicio: { base: "vacia" | "modelo"; cambios?: Record<string, number> };
  /** Lo que el entorno aporta a las barras (p. ej. la raíz recibe alimento de las hojas). */
  aportes?: Record<string, number>;
  objetivo: Condicion[];
  /** Pistas en tres pasos: vaga, la analogía de la ciudad y el orgánulo iluminado en la bandeja. */
  pistas: { vaga: string; ciudad: string; ilumina: string; textoIlumina?: string };
  /** Lo que se aprende, al cumplirla. */
  alExito: string;
}

export interface AjustesMisiones {
  puntuacion: {
    inicial: number;
    /** Lo que se resta por cada orgánulo que la célula rechaza. */
    rechazo: number;
    pista: number;
    comprobarMal: number;
    minimo: number;
    /** Puntos para 1, 2 y 3 estrellas. */
    estrellas: [number, number, number];
  };
  averiada: {
    /** Células que pueden salir averiadas. */
    celulas: string[];
    /** Orgánulos que se pueden «averiar» (los demás nunca faltan). */
    candidatos: string[];
    /** A partir de esta racha, a veces faltan dos. */
    dosDesdeRacha: number;
  };
  misiones: Mision[];
}

/** Cómo se ve una parte de la célula en otra vista (ciudad, fábrica…). */
export interface Puertas {
  cuantas?: number;
  dibujo: string;
  color?: string;
  /** Escala del dibujo (1 = normal). */
  tamano?: number;
  nombre: string;
}

export interface Equivalente {
  /** Cómo son en esta vista las puertas del borde (aduanas, barreras…). */
  puertas?: Puertas;
  articulo: Articulo;
  nombre: string;
  /** Dibujo del catálogo (componentes/dibujos). */
  dibujo: string;
  color: string;
  /** Para qué sirve, con palabras de esa vista. */
  texto: string;
  /**
   * Lo que sale de esta pieza en esta vista en lugar de la partícula normal
   * (p. ej. camiones de reparto en vez de vesículas). Dibujo del catálogo.
   */
  viajero?: { dibujo: string; color: string; tamano?: number };
  /** Símil para la construcción guiada: el orgánulo contado con la historia de esta vista. */
  simil?: string;
  alPoner?: string;
  alMaximo?: string;
  nombrePlural?: string;
  /** Para el borde (membrana, pared): cómo es la línea. */
  linea?: string;
  /**
   * Tramo que une esta pieza con la de su «rutaHacia» (p. ej. vías hasta el centro de reparto).
   * Dibujo de componentes/dibujos/conexiones.
   */
  conexion?: string;
  /** Para el relleno (citoplasma): qué dibujo lleva el suelo. */
  patron?: string;
  /** Cambios en un tipo de célula concreto. */
  porCelula?: Record<string, Partial<Equivalente>>;
}

export interface Vista {
  id: string;
  nombre: string;
  icono: string;
  /** Otro nombre e icono en un tipo de célula (la bacteria es un pueblo, no una ciudad). */
  porCelula?: Record<string, { nombre: string; icono: string }>;
}

export interface AjustesVistas {
  /** La primera es la célula de verdad. */
  vistas: Vista[];
  /** equivalencias[orgánulo][vista] */
  equivalencias: Record<string, Record<string, Equivalente>>;
  parejas: {
    porRonda: number;
    /** Fallos máximos para 3 y 2 estrellas (con más, 1). */
    estrellasSiFallos: [number, number];
  };
}

/** Un paso de la construcción guiada: qué pedir y cuántas unidades hacen falta. */
export interface PasoGuiado {
  /** Nivel de orgánulos en el que va este paso (al cambiar, la célula sube de nivel). */
  nivel: number;
  organulo: string;
  /** Unidades que tiene que haber para pasar al siguiente paso (1 si no se dice). */
  cuantos?: number;
  /** Lo que se le pide al alumno. */
  pide: string;
  /** Lo que se le dice al conseguirlo (si no, el «alPoner» del orgánulo). */
  bien?: string;
}

/** Construcción guiada (guiada.json): los pasos de cada célula y el mensaje final. */
export interface AjustesGuiada {
  celulas: Record<string, { pasos: PasoGuiado[]; final: string }>;
}

export interface Datos {
  organelos: Organulo[];
  celulas: TipoCelula[];
  errores: MensajeError[];
  juego: AjustesJuego;
  misiones: AjustesMisiones;
  vistas: AjustesVistas;
  /** Construcción guiada (opcional: sin guiada.json no sale ese modo). */
  guiada?: AjustesGuiada;
}

export type NivelIndicador = "sinCelula" | "bien" | "debil" | "peligro";

/** Estado de una partida. Los tiempos son milisegundos (como Date.now()). */
export interface EstadoCelula {
  tipoCelula: string;
  nivel: number;
  /** Unidades puestas de cada orgánulo. */
  unidades: Record<string, number>;
  /** Cuándo se puso la primera unidad (para calcular cuándo se para). */
  colocadoEn: Record<string, number>;
  /** Cuándo se quitó del todo cada orgánulo. */
  ausenteDesde: Record<string, number>;
  /** Unidades quitadas cuyo aporte aún se está gastando (orgánulos con «alQuitar.reserva»). */
  reservas: Record<string, number[]>;
  /** Cuándo empezó la partida. */
  inicio: number;
  /** Si la célula se ha roto, cuándo (y lo que tenía, para animar el desparrame). */
  rota: { desde: number; unidades: Record<string, number> } | null;
  /**
   * Unidades que se han deshecho por estar paradas: cuántas y desde qué parada (si el
   * orgánulo que faltaba vuelve y se vuelve a quitar, la cuenta empieza de nuevo).
   */
  deshechas?: Record<string, { n: number; desde: number }>;
  /** Orgánulos que el alumno ha colocado alguna vez (para el futuro álbum). */
  descubiertos: string[];
}

/** Cómo está un orgánulo dentro de la célula. */
export type SituacionPieza = "activo" | "apagado" | "parado";

export type Rechazo =
  | { motivo: "requisito"; faltan: Organulo[] }
  | { motivo: "maximo"; organulo: Organulo }
  | { motivo: "celulaIncorrecta"; organulo: Organulo; celula: string }
  | { motivo: "rota" };

export type ResultadoPoner =
  | { ok: true; estado: EstadoCelula; mensaje: string }
  | { ok: false; rechazo: Rechazo; mensaje: string };

export interface ResultadoQuitar {
  estado: EstadoCelula;
  mensaje: string;
  rompe: boolean;
}
