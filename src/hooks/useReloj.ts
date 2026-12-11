import { useEffect, useRef, useState } from "react";

/**
 * Reloj de animación. Devuelve:
 * - t: segundos de «vida» de la célula; avanza más despacio cuando el ritmo es bajo (poca energía).
 * - ahora: hora real (Date.now()), para las reglas del motor.
 * Se actualiza unas 30 veces por segundo.
 */
export function useReloj(ritmo: number) {
  const [reloj, setReloj] = useState({ t: 0, ahora: Date.now() });
  const ritmoRef = useRef(ritmo);
  ritmoRef.current = ritmo;

  useEffect(() => {
    let t = 0;
    let anterior = performance.now();
    let pintado = 0;
    let id = 0;
    const paso = (ms: number) => {
      const dt = Math.min(0.1, (ms - anterior) / 1000);
      anterior = ms;
      t += dt * ritmoRef.current;
      if (ms - pintado > 33) {
        pintado = ms;
        setReloj({ t, ahora: Date.now() });
      }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []);

  return reloj;
}
