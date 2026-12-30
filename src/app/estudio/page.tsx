import { Suspense } from "react";
import { Muro } from "@/components/estudio/Muro";

export default function InicioEstudio() {
  return (
    <Suspense fallback={<div className="espera" />}>
      <Muro />
    </Suspense>
  );
}
