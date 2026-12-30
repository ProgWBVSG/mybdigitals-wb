import type { Metadata } from "next";
import { Guiones } from "./Guiones";

export const metadata: Metadata = { title: "Guiones y formatos" };

export default function GuionesPage() {
  return (
    <div className="seccion angosta">
      <Guiones />
    </div>
  );
}
