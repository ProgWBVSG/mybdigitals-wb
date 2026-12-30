import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buscarVideo, VIDEOS } from "@/components/estudio/videos";
import { Ficha } from "./Ficha";

export const dynamicParams = false;

export function generateStaticParams() {
  return VIDEOS.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: buscarVideo((await params).id)?.titulo };
}

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!buscarVideo(id)) notFound();
  return (
    <Suspense fallback={<div className="espera" />}>
      <Ficha id={id} />
    </Suspense>
  );
}
