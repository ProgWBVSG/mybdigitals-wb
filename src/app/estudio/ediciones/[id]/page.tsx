import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buscarEdicion, EDICIONES } from "@/components/estudio/ediciones";
import { FichaEdicion } from "./FichaEdicion";

export const dynamicParams = false;

export function generateStaticParams() {
  return EDICIONES.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: buscarEdicion((await params).id)?.nombre };
}

export default async function EdicionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!buscarEdicion(id)) notFound();
  return (
    <Suspense fallback={<div className="espera" />}>
      <FichaEdicion id={id} />
    </Suspense>
  );
}
