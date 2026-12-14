// Bandeja de orgánulos. Dos formas de usarla:
// - «construir»: se arrastran a la célula o se tocan (y luego se toca la célula).
// - «adivinar» (célula averiada): solo se tocan, para decir cuál falta.
import type { FC } from "react";
import { comprobarColocacion, organulosDelNivel, unidades } from "../motor/reglas";
import { conArticulo, rellenar, valoresDe } from "../motor/textos";
import type { Datos, EstadoCelula } from "../motor/tipos";
import { aspecto, enOtrasVistas } from "../motor/vistas";
import type { Origen } from "../hooks/useArrastrar";
import { IconoOrganulo } from "./dibujos";

export type MarcaBandeja = "acierto" | "fallo";

interface Props {
  datos: Datos;
  estado: EstadoCelula;
  seleccionado: string | null;
  empezarArrastre: (e: React.PointerEvent, id: string, origen: Origen) => void;
  alTocar: (id: string) => void;
  /** Sin él, no sale el botón «−» (p. ej. en la construcción guiada). */
  alQuitar?: (id: string) => void;
  /** Abre la ficha de información; si no se pasa, no hay botón «i». */
  alInfo?: (id: string) => void;
  modo?: "construir" | "adivinar";
  /** Orgánulo que brilla (última pista de una misión). */
  iluminado?: string | null;
  /** Al adivinar: los que ya se han acertado o fallado. */
  marcas?: Record<string, MarcaBandeja>;
  /** Orgánulos recién desbloqueados (llevan la etiqueta «Nuevo» hasta que se ponen). */
  nuevos?: string[];
  /** Vista: en la ciudad, cada orgánulo sale como su edificio. */
  vista: string;
}

export const Bandeja: FC<Props> = ({
  datos, estado, seleccionado, empezarArrastre, alTocar, alQuitar, alInfo, modo = "construir", iluminado, marcas = {}, vista, nuevos = [],
}) => {
  const adivinar = modo === "adivinar";
  return (
    <ul className={`bandeja ${adivinar ? "adivinar" : ""}`} aria-label="Orgánulos">
      {organulosDelNivel(datos, estado.nivel).map((o) => {
        const rechazo = comprobarColocacion(datos, estado, o.id);
        // Candado solo por requisitos: si no es de esta célula, no se delata (la célula lo rechazará).
        const bloqueado = !adivinar && (rechazo?.motivo === "requisito" || rechazo?.motivo === "rota");
        const n = unidades(estado, o.id);
        // Sin números: solo se marca si ya hay alguno puesto.
        const cuenta = !adivinar && n ? "✓" : "";
        const marca = marcas[o.id];
        const a = aspecto(datos, o.id, vista, estado.tipoCelula);
        const clases = [
          "pieza-bandeja",
          bloqueado && "bloqueado",
          seleccionado === o.id && "seleccionado",
          !adivinar && n > 0 && "puesto",
          iluminado === o.id && "iluminado",
          marca,
          nuevos.includes(o.id) && "nuevo",
        ];
        return (
          <li key={o.id} className="fila-bandeja">
            {alInfo && !adivinar && (
              <button
                className="boton-info"
                onClick={() => alInfo(o.id)}
                aria-label={rellenar(datos.juego.textos.verInfo, valoresDe(o))}
                title={rellenar(datos.juego.textos.verInfo, valoresDe(o))}
              >
                i
              </button>
            )}
            <button
              className={clases.filter(Boolean).join(" ")}
              onPointerDown={adivinar ? undefined : (e) => empezarArrastre(e, o.id, "bandeja")}
              onClick={adivinar ? () => alTocar(o.id) : undefined}
              onKeyDown={
                adivinar
                  ? undefined
                  : (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        alTocar(o.id);
                      }
                    }
              }
              aria-pressed={adivinar ? undefined : seleccionado === o.id}
              title={enOtrasVistas(datos, o.id, vista, estado.tipoCelula)}
              aria-label={`${a.nombre}${bloqueado ? " (bloqueado)" : ""}${cuenta ? `, ${cuenta}` : ""}`}
            >
              <span className="icono">
                <IconoOrganulo dibujo={a.dibujo} color={a.color} tamano={56} />
                {bloqueado && <span className="candado" aria-hidden>🔒</span>}
                {cuenta && <span className="cuenta" aria-hidden>{cuenta}</span>}
                {marca && <span className="marca" aria-hidden>{marca === "acierto" ? "✓" : "✗"}</span>}
              </span>
              <span className="nombre">{a.nombre}</span>
              {nuevos.includes(o.id) && <span className="etiqueta-nuevo">{datos.juego.textos.nuevo}</span>}
            </button>
            {n > 0 && !adivinar && alQuitar && (
              <button className="quitar" onClick={() => alQuitar(o.id)} aria-label={`Quitar ${conArticulo(o)}`} title="Quitar">
                −
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
};
