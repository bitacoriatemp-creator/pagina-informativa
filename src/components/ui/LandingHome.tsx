"use client";

import { MotionConfig } from "framer-motion";
import HeroHybrid from "@/components/ui/HeroHybrid";
import GlobalNavbar from "@/components/ui/GlobalNavbar";
import ResenasSection from "@/components/ui/ResenasSection";
import LogrosSection from "@/components/ui/LogrosSection";
import PlanesSection from "@/components/ui/PlanesSection";
import FooterSection from "@/components/ui/FooterSection";
import type { Resenas } from "@/lib/resenasFormato";
import type { Totales } from "@/lib/totalesFormato";

/* La home se queda en lo esencial: qué es y cuánto cuesta. Todo lo que venía
   después de los planes —el problema, la Smart Island, los tres módulos, BIM
   y el alcance global— vive ahora en su propia página, accesible desde el menú
   del logo. La página deja de ser un scroll interminable y cada sección puede
   compartirse por enlace y salir en Google.

   JC 2026-09-25: esto era src/app/page.tsx. Se movió aquí, como componente
   cliente, para que page.tsx pueda ser de servidor y leer las reseñas del
   backend antes de pintar (ver src/lib/resenas.ts). `resenas` llega ya
   validado o null; con null la portada es exactamente la de antes. */
export default function LandingHome({ resenas, totales }: { resenas: Resenas | null; totales: Totales | null }) {
    return (
        <MotionConfig reducedMotion="user">
            <main className="relative min-h-screen bg-[#0c0604] text-white">
                <GlobalNavbar />

                <HeroHybrid />

                {/* JC 2026-11-30: la franja de logros (usuarios y obras) va entre el hero y
                    los planes: lo primero que se ve después del hero, antes de ver cuánto
                    cuesta. Sin datos (o abajo del mínimo) no existe en el HTML. Va sobre
                    el mismo negro del hero y los planes, sin línea, y la cifra cambia
                    como reloj cuando alguien se registra (segunda versión, mismo día). */}
                {totales && <LogrosSection totales={totales} />}

                {/* El id="soluciones" lo lleva la <section> interna. */}
                <PlanesSection />

                {/* JC 2026-09-25: debajo de los planes (hero → planes → reseñas).
                    Quien ya vio cuánto cuesta lee a quién ya le funcionó antes de
                    decidir. Sin datos no existe en el HTML. */}
                {resenas && <ResenasSection resenas={resenas} />}

                <FooterSection />
            </main>
        </MotionConfig>
    );
}
