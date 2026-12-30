import type { Metadata } from "next";
import { Tipografias } from "./Tipografias";

export const metadata: Metadata = { title: "Tipografías" };

export default function TipografiasPage() {
  return (
    <div className="seccion">
      <Tipografias />
    </div>
  );
}
