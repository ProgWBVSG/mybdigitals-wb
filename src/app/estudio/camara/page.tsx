import type { Metadata } from "next";
import { Suspense } from "react";
import { Movimientos } from "./Movimientos";

export const metadata: Metadata = { title: "Movimientos de cámara" };

export default function CamaraPage() {
  return (
    <Suspense fallback={<div className="espera" />}>
      <Movimientos />
    </Suspense>
  );
}
