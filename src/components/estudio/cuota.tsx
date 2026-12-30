"use client";

/* Límite del plan gratis. Vive en el navegador: frena el uso normal, no a alguien que lo quiera saltear.
   Cuando haya cuentas y pagos, esta comprobación tiene que pasar al servidor. */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { USOS_GRATIS_POR_DIA } from "./datos";

const CLAVE = "estudio-usos";
const EQUIPO = "estudio-equipo";
const AVISO = "estudio-cambio";

const hoy = () => new Date().toLocaleDateString("sv");

function leerUsos(): number {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    return d?.dia === hoy() ? d.usos : 0;
  } catch {
    return 0;
  }
}

export function useCuota() {
  const [usos, setUsos] = useState(0);
  const [equipo, setEquipo] = useState(false);

  useEffect(() => {
    const leer = () => {
      setUsos(leerUsos());
      setEquipo(localStorage.getItem(EQUIPO) === "1");
    };
    leer();
    window.addEventListener(AVISO, leer);
    window.addEventListener("storage", leer);
    return () => {
      window.removeEventListener(AVISO, leer);
      window.removeEventListener("storage", leer);
    };
  }, []);

  const gastar = useCallback(() => {
    if (localStorage.getItem(EQUIPO) === "1") return true;
    const n = leerUsos();
    if (n >= USOS_GRATIS_POR_DIA) return false;
    localStorage.setItem(CLAVE, JSON.stringify({ dia: hoy(), usos: n + 1 }));
    window.dispatchEvent(new Event(AVISO));
    return true;
  }, []);

  const cambiarEquipo = useCallback((valor: boolean) => {
    localStorage.setItem(EQUIPO, valor ? "1" : "0");
    window.dispatchEvent(new Event(AVISO));
  }, []);

  return { equipo, cambiarEquipo, restantes: Math.max(0, USOS_GRATIS_POR_DIA - usos), gastar };
}

/** Botón que consume un uso gratis. `pro` lo bloquea en el plan gratis. */
export function Accion({
  pro,
  hacer,
  children,
  principal,
}: {
  pro: boolean;
  hacer: () => Promise<string>;
  children: React.ReactNode;
  principal?: boolean;
}) {
  const { equipo, restantes, gastar } = useCuota();
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);

  if (pro && !equipo) {
    return (
      <Link href="/estudio/planes" className={principal ? "btn" : "btn segundo"}>
        {children} <span className="marca-pro">Pro</span>
      </Link>
    );
  }

  const click = async () => {
    if (!equipo && restantes === 0) {
      setMensaje("Ya usaste los de hoy. Mañana se renuevan.");
      return;
    }
    setOcupado(true);
    try {
      const texto = await hacer();
      gastar();
      setMensaje(texto);
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : "No se pudo completar. Probá de nuevo.");
    }
    setOcupado(false);
  };

  return (
    <span className="accion">
      <button type="button" className={principal ? "btn" : "btn segundo"} onClick={click} disabled={ocupado}>
        {children}
      </button>
      <span className="accion-nota" role="status">
        {mensaje}
      </span>
    </span>
  );
}

export function Saldo() {
  const { equipo, restantes } = useCuota();
  return (
    <Link href="/estudio/planes" className="saldo">
      {equipo ? "Acceso completo" : `Gratis: ${restantes} de ${USOS_GRATIS_POR_DIA} hoy`}
    </Link>
  );
}
