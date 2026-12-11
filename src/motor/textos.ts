import type { Organulo } from "./tipos";

const mayuscula = (s: string) => (s ? s[0].toLocaleUpperCase("es") + s.slice(1) : s);

/**
 * Rellena una plantilla: «Primero necesitas {lista}» → «Primero necesitas el núcleo».
 * Si la clave va en mayúscula ({Articulo}), el valor empieza en mayúscula.
 */
export function rellenar(plantilla: string, valores: Record<string, string | number>): string {
  return plantilla.replace(/\{(\w+)\}/g, (entero, clave: string) => {
    if (clave in valores) return String(valores[clave]);
    const minuscula = clave[0].toLowerCase() + clave.slice(1);
    if (minuscula in valores) return mayuscula(String(valores[minuscula]));
    return entero;
  });
}

/** «a», «a y b», «a, b y c». */
export function unirLista(cosas: string[]): string {
  if (cosas.length <= 1) return cosas.join("");
  return `${cosas.slice(0, -1).join(", ")} y ${cosas[cosas.length - 1]}`;
}

/** «Núcleo» → «núcleo», pero «ADN libre» se queda igual (las siglas no se tocan). */
export const aMinuscula = (nombre: string) =>
  /^\p{Lu}\p{Lu}/u.test(nombre) ? nombre : nombre[0].toLocaleLowerCase("es") + nombre.slice(1);
export const nombreMinuscula = (o: Organulo) => aMinuscula(o.nombre);

/** «el núcleo», «las mitocondrias». */
export const conArticulo = (o: Organulo) => `${o.articulo} ${nombreMinuscula(o)}`;

/** Valores que entienden todas las plantillas que hablan de un orgánulo. */
export const valoresDe = (o: Organulo) => ({
  articulo: o.articulo,
  nombre: nombreMinuscula(o),
  max: o.maxUnidades,
});

/** Une frases sueltas en un solo mensaje, sin huecos dobles. */
export const juntar = (...frases: (string | undefined | false)[]) =>
  frases.filter(Boolean).join(" ");

export { mayuscula };
