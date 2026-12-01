"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProblemaCaos from "@/components/ui/como-funciona/ProblemaCaos";
import PasosGenerales from "@/components/ui/como-funciona/PasosGenerales";
import DondeTrabajamos from "@/components/ui/como-funciona/DondeTrabajamos";
import { CIERRE } from "@/lib/comoFunciona/general";

/* La página única de "cómo funciona" (JC 2026-11-30), de arriba abajo: el
   problema, los pasos y dónde trabajamos, y un cierre hacia los planes.
   Las tres partes salen en el HTML del servidor; solo la capa de íconos que
   caen (con matter-js) se carga aparte, dentro de ProblemaCaos. */
export default function Contenido() {
    return (
        <>
            <ProblemaCaos />
            <PasosGenerales />
            <DondeTrabajamos />

            <p className="mx-auto max-w-3xl px-6 pb-24 text-center text-[15px] text-white/60 md:pb-32">
                {CIERRE.texto}{" "}
                <Link
                    href={CIERRE.enlace.href}
                    className="inline-flex items-center gap-1 font-semibold text-[#c39767] underline-offset-4 transition-colors duration-200 hover:text-[#d9b088] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                >
                    {CIERRE.enlace.texto}
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
            </p>
        </>
    );
}
