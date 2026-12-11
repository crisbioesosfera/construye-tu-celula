// Guarda la partida en el navegador del alumno (localStorage). Sin servidor.
// Cada tipo de célula (animal, vegetal, bacteria) tiene su propio progreso.
import { estadoInicial } from "./acciones";
import type { Datos, EstadoCelula } from "./tipos";

const CLAVE = "construye-tu-celula:v2";
/** Formato de la fase 1 (solo célula animal): se recupera una vez y se pasa al nuevo. */
const CLAVE_ANTIGUA = "construye-tu-celula:v1";

export interface Partida {
  actual: string;
  porTipo: Record<string, EstadoCelula>;
}

interface Guardado {
  actual: string;
  celulas: Record<string, { unidades: Record<string, number> }>;
  descubiertos: string[];
}

/** Todo lo descubierto en cualquiera de las células. */
export const descubiertosDe = (p: Partida) => [...new Set(Object.values(p.porTipo).flatMap((e) => e.descubiertos))];

export function guardar(p: Partida) {
  const g: Guardado = {
    actual: p.actual,
    celulas: Object.fromEntries(
      Object.entries(p.porTipo).map(([tipo, e]) => [tipo, { unidades: e.rota ? {} : e.unidades }]),
    ),
    descubiertos: descubiertosDe(p),
  };
  try {
    localStorage.setItem(CLAVE, JSON.stringify(g));
  } catch {
    // Modo incógnito o almacenamiento lleno: se juega igual, solo que sin guardar.
  }
}

function leer(): Partial<Guardado> | null {
  try {
    const nuevo = localStorage.getItem(CLAVE);
    if (nuevo) return JSON.parse(nuevo);
    const antiguo = localStorage.getItem(CLAVE_ANTIGUA);
    if (antiguo) {
      const a = JSON.parse(antiguo) as { tipoCelula?: string; unidades?: Record<string, number>; descubiertos?: string[] };
      const tipo = a.tipoCelula ?? "animal";
      return { actual: tipo, celulas: { [tipo]: { unidades: a.unidades ?? {} } }, descubiertos: a.descubiertos ?? [] };
    }
  } catch {
    /* datos corruptos: se empieza de cero */
  }
  return null;
}

/** Recupera la partida; descarta lo que ya no exista en los JSON o no vaya en esa célula. */
export function cargar(datos: Datos, ahora: number): Partida {
  const g = leer();
  const existe = (id: string) => datos.organelos.some((o) => o.id === id);
  const descubiertos = (g?.descubiertos ?? []).filter(existe);
  const porTipo: Record<string, EstadoCelula> = {};
  for (const c of datos.celulas) {
    const unidades: Record<string, number> = {};
    for (const [id, n] of Object.entries(g?.celulas?.[c.id]?.unidades ?? {})) {
      const o = datos.organelos.find((x) => x.id === id);
      if (o && o.celulas.includes(c.id) && typeof n === "number" && n > 0)
        unidades[id] = Math.min(n, o.porCelula?.[c.id]?.maxUnidades ?? o.maxUnidades);
    }
    porTipo[c.id] = {
      ...estadoInicial(datos, ahora, descubiertos, c.id),
      unidades,
      colocadoEn: Object.fromEntries(Object.keys(unidades).map((id) => [id, ahora])),
    };
  }
  const actual = g?.actual && porTipo[g.actual] ? g.actual : datos.juego.celulaInicial;
  return { actual, porTipo };
}

export function borrarGuardado() {
  try {
    localStorage.removeItem(CLAVE);
    localStorage.removeItem(CLAVE_ANTIGUA);
  } catch {
    /* nada */
  }
}
