import type { Metadata } from "next";
import MarketingShell from "@/components/ui/MarketingShell";
import { DESCRIPCION_ISLA } from "@/lib/comoFunciona/island";
import Contenido from "./Contenido";

/* La descripción vive en src/lib/comoFunciona/island.ts con los demás textos de la
   página (plan de las páginas de módulos, 8.5). Ya no dice "sin menús complejos ni
   curva de aprendizaje": la app tiene el menú de la obra y un recorrido de bienvenida. */
export const metadata: Metadata = {
    title: "Smart Island — BitacorIA",
    description: DESCRIPCION_ISLA,
    alternates: { canonical: "/smart-island" },
};

export default function SmartIslandPage() {
    return (
        <MarketingShell>
            {/* h1 sr-only: la página vivía sin <h1> propio (huérfana para rastreo
               y lectores de pantalla). La sección trae su cabecera visual, así
               que este es solo para el árbol del documento. Mismo patrón que
               planes/page.tsx:52. */}
            <h1 className="sr-only">Smart Island: la navegación flotante de BitacorIA</h1>
            <Contenido />
        </MarketingShell>
    );
}
