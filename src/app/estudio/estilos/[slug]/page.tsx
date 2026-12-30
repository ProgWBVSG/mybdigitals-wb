import { redirect } from "next/navigation";

/* Cada estilo tiene su ficha. */
export default async function EstiloPage({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/estudio/videos/${encodeURIComponent((await params).slug)}`);
}
