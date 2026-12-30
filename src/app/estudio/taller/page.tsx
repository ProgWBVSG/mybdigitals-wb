import type { Metadata } from "next";
import { Suspense } from "react";
import { Taller } from "./Taller";

export const metadata: Metadata = { title: "Taller" };

export default function TallerPage() {
  return (
    <Suspense fallback={<p className="suave">Abriendo el taller…</p>}>
      <Taller />
    </Suspense>
  );
}
