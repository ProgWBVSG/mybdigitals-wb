import type { Metadata } from "next";
import { Foro } from "./Foro";

export const metadata: Metadata = { title: "Comunidad" };

export default function ComunidadPage() {
  return <Foro />;
}
