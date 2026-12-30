"use client";

import { useCuota } from "@/components/estudio/cuota";

/** Solo en desarrollo: desbloquea todo para usarlo nosotros. */
export function ModoEquipo() {
  const { equipo, cambiarEquipo } = useCuota();
  return (
    <div>
      <button type="button" className="btn segundo" aria-pressed={equipo} onClick={() => cambiarEquipo(!equipo)}>
        {equipo ? "Volver a ver como visitante" : "Modo equipo: desbloquear todo (solo en tu compu)"}
      </button>
    </div>
  );
}
