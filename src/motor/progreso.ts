// Progreso de misiones y células averiadas, guardado en el navegador (aparte de las
// células del modo libre). Sin servidor.

const CLAVE = "construye-tu-celula:progreso";

export type Modo = "libre" | "guiada" | "misiones" | "averiada" | "parejas";

export interface Progreso {
  /** Último modo usado, para volver a él al abrir el juego. */
  modo: Modo;
  /** Vista elegida (célula, ciudad, fábrica). */
  vista: string;
  /** Mejores estrellas de cada misión. */
  estrellas: Record<string, number>;
  /** Últimas misiones que han salido, para no repetirlas enseguida. */
  recientes: string[];
  /** Células averiadas resueltas seguidas a la primera. */
  racha: number;
  mejorRacha: number;
  /** Nivel en el que se juega y el más alto desbloqueado. */
  nivel: number;
  nivelMax: number;
  /** Pitidos de aviso activados. */
  sonido: boolean;
  /** Construcción guiada: célula que se estaba construyendo y por qué paso iba en cada una. */
  guiada?: { tipo: string; pasos: Record<string, number> };
}

export const progresoVacio = (): Progreso => ({ modo: "libre", vista: "celula", estrellas: {}, recientes: [], racha: 0, mejorRacha: 0, nivel: 1, nivelMax: 1, sonido: true });

export function cargarProgreso(): Progreso {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Partial<Progreso> | null;
    if (g) {
      const p = { ...progresoVacio(), ...g };
      if (!["libre", "guiada", "misiones", "averiada", "parejas"].includes(p.modo)) p.modo = "libre";
      return p;
    }
  } catch {
    /* datos corruptos: se empieza de cero */
  }
  return progresoVacio();
}

export function guardarProgreso(p: Progreso) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    /* incógnito o lleno: se juega sin guardar */
  }
}

/** Cuántas misiones recientes se recuerdan para no repetirlas. */
export const RECORDAR = 3;
