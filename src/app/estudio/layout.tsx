import type { Metadata } from "next";
import { Suspense } from "react";
import { FUENTE_TITULOS, FUENTES_URL, MARCA } from "@/components/estudio/datos";
import { Marco } from "@/components/estudio/Marco";
import { VentanaEdicion } from "@/components/estudio/VentanaEdicion";
import { VentanaVideo } from "@/components/estudio/VentanaVideo";
import "./estudio.css";

export const metadata: Metadata = {
  title: { default: MARCA, template: `%s · ${MARCA}` },
  description: "Videos animados listos para tu negocio: elegís uno, ponés tu frase y te llevás el prompt o el motor.",
  /* Sin indexar hasta que tenga cuentas, pagos y esté listo para mostrarse. */
  robots: { index: false, follow: false },
};

export default function EstudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="est">
      <link rel="stylesheet" href={FUENTES_URL} precedence="default" />
      <link rel="stylesheet" href={FUENTE_TITULOS} precedence="default" />
      <Suspense fallback={<div className="espera" />}>
        <Marco>{children}</Marco>
        <VentanaVideo />
        <VentanaEdicion />
      </Suspense>
    </div>
  );
}
