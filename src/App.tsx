import { useEffect, useState } from "react";
import { cargarDatos } from "./datos/cargarDatos";
import type { Datos } from "./motor/tipos";
import { Juego } from "./Juego";

export function App() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarDatos().then(setDatos, (e: Error) => setError(e.message));
  }, []);

  if (error)
    return (
      <div className="pantalla-error">
        <h1>Hay un problema con los datos del juego</h1>
        <pre>{error}</pre>
      </div>
    );
  if (!datos) return <div className="cargando">Cargando…</div>;
  return <Juego datos={datos} />;
}
