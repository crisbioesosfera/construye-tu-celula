// Catálogo de dibujos que se pueden usar en el campo «dibujo» de organelos.json,
// con lo que ocupa cada uno a tamaño 1 (una elipse de semiejes rx, ry, contorno incluido,
// sin girar). Va aparte de index.tsx para que el validador y las pruebas no carguen React.
/**
 * Dibujos en anillo, que rodean otra pieza (el retículo alrededor del núcleo), para un núcleo
 * de radio 108 a escala 1: radio por donde van los sacos, radio exterior y media abertura (grados,
 * centrada en el ángulo 0, que se gira hacia el destino).
 */
export const ANILLO = { medio: 128, exterior: 152, abertura: 42 };
/**
 * Retículo liso alrededor del rugoso (a continuación de él, por fuera): dos tubos ondulados entre
 * los radios «interior» y «exterior» (contorno incluido), en el arco de «desde» a «hasta» grados
 * (el 0 es la abertura del rugoso, hacia el Golgi: el liso queda en el lado contrario).
 */
export const ANILLO_LISO = { tubos: [160, 180], interior: 148, exterior: 192, desde: 118, hasta: 242 };

export const medidasDibujo: Record<string, { rx: number; ry: number }> = {
  membrana: { rx: 95, ry: 95 },
  citoplasma: { rx: 95, ry: 95 },
  pared: { rx: 95, ry: 95 },
  nucleo: { rx: 115, ry: 115 },
  ribosoma: { rx: 50, ry: 50 },
  mitocondria: { rx: 70, ry: 38 },
  cloroplasto: { rx: 72, ry: 42 },
  vacuola: { rx: 188, ry: 128 },
  adn: { rx: 118, ry: 72 },
  reticulo: { rx: 96, ry: 48 },
  reticuloNucleo: { rx: ANILLO.exterior, ry: ANILLO.exterior },
  reticuloLisoAnillo: { rx: ANILLO_LISO.exterior, ry: ANILLO_LISO.exterior },
  transportador: { rx: 27, ry: 24 },
  golgi: { rx: 72, ry: 44 },
  lisosoma: { rx: 30, ry: 30 },
  reticuloLiso: { rx: 72, ry: 46 },
  peroxisoma: { rx: 27, ry: 27 },
  centrosoma: { rx: 36, ry: 36 },
  citoesqueleto: { rx: 95, ry: 95 },
  flagelo: { rx: 98, ry: 28 },
  // Vista ciudad (ciudad.tsx). Estos no se giran dentro de la célula.
  ayuntamiento: { rx: 112, ry: 106 },
  planos: { rx: 112, ry: 70 },
  taller: { rx: 48, ry: 44 },
  central: { rx: 52, ry: 46 },
  placasSolares: { rx: 62, ry: 42 },
  deposito: { rx: 160, ry: 125 },
  muralla: { rx: 95, ry: 95 },
  murallaPiedra: { rx: 95, ry: 95 },
  calles: { rx: 95, ry: 95 },
  vias: { rx: 112, ry: 66 },
  aduana: { rx: 33, ry: 26 },
  centroReparto: { rx: 70, ry: 52 },
  camion: { rx: 32, ry: 22 },
  cuboBasura: { rx: 22, ry: 24 },
  refineria: { rx: 60, ry: 52 },
  bidonToxico: { rx: 24, ry: 28 },
  grua: { rx: 48, ry: 54 },
  vigas: { rx: 95, ry: 95 },
  helice: { rx: 62, ry: 42 },
  // Vista fábrica (fabrica.tsx).
  despacho: { rx: 112, ry: 100 },
  manuales: { rx: 110, ry: 64 },
  montaje: { rx: 48, ry: 44 },
  generador: { rx: 54, ry: 42 },
  panelesSolares: { rx: 62, ry: 40 },
  almacen: { rx: 168, ry: 122 },
  valla: { rx: 95, ry: 95 },
  muroReforzado: { rx: 95, ry: 95 },
  nave: { rx: 95, ry: 95 },
  cinta: { rx: 138, ry: 48 },
  barrera: { rx: 30, ry: 18 },
  empaquetado: { rx: 64, ry: 46 },
  reciclaje: { rx: 27, ry: 29 },
  lineaFiltros: { rx: 60, ry: 36 },
};

/** Radio que abarca el dibujo entero (para encajarlo en los iconos). */
export const radiosDibujo: Record<string, number> = Object.fromEntries(
  Object.entries(medidasDibujo).map(([n, m]) => [n, Math.max(m.rx, m.ry)]),
);

export const dibujosDisponibles = Object.keys(medidasDibujo);

/** Tramos entre piezas que hay en conexiones.tsx (para validar los JSON sin cargar React). */
export const conexionesDisponibles = ["vias", "cinta"];
