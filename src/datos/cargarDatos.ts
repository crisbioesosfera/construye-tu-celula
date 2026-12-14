import type { AjustesGuiada, AjustesJuego, AjustesMisiones, AjustesVistas, Datos, MensajeError, Organulo, TipoCelula } from "../motor/tipos";
import { validarDatos } from "./validar";

// Los JSON están en public/data: se pueden editar incluso con el juego ya publicado.
const ruta = (archivo: string) => `${import.meta.env.BASE_URL}data/${archivo}`;

async function leer<T>(archivo: string): Promise<T> {
  const r = await fetch(ruta(archivo), { cache: "no-cache" });
  if (!r.ok) throw new Error(`No se ha podido abrir data/${archivo}.`);
  try {
    return (await r.json()) as T;
  } catch {
    throw new Error(`data/${archivo} tiene un error de escritura (revisa comas y comillas).`);
  }
}

export async function cargarDatos(): Promise<Datos> {
  const [{ organelos }, { celulas }, { errores }, juego, misiones, vistas, guiada] = await Promise.all([
    leer<{ organelos: Organulo[] }>("organelos.json"),
    leer<{ celulas: TipoCelula[] }>("celulas.json"),
    leer<{ errores: MensajeError[] }>("errores.json"),
    leer<AjustesJuego>("juego.json"),
    leer<AjustesMisiones>("misiones.json"),
    leer<AjustesVistas>("vistas.json"),
    leer<AjustesGuiada>("guiada.json"),
  ]);
  const datos = { organelos, celulas, errores, juego, misiones, vistas, guiada };
  const fallos = validarDatos(datos);
  if (fallos.length) throw new Error(fallos.join("\n"));
  return datos;
}
