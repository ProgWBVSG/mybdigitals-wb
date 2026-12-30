import type { Metadata } from "next";
import { Suspense } from "react";
import { MuroEdiciones } from "@/components/estudio/MuroEdiciones";

export const metadata: Metadata = { title: "Ediciones" };

export default function EdicionesPage() {
  return (
    <Suspense fallback={<div className="espera" />}>
      <MuroEdiciones />
    </Suspense>
  );
}
