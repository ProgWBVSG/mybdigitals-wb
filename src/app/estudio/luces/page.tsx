import type { Metadata } from "next";
import { Luces } from "./Luces";

export const metadata: Metadata = { title: "Luces y sombras" };

export default function LucesPage() {
  return (
    <div className="seccion">
      <Luces />
    </div>
  );
}
