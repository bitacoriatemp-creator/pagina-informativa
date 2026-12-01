"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import CabeceraBloque from "./piezas/CabeceraBloque";
import GloboPuntos from "./piezas/GloboPuntos";
import { ACENTO } from "./piezas/tokens";
import { fade, VISTA } from "./piezas/movimiento";
import { ANCLAS, DESCRIPCION_GLOBO, DONDE, OTRO_PAIS, PAIS_ACTIVO } from "@/lib/comoFunciona/general";

/* ══════════════════════════════════════════════════════════════
   Dónde trabajamos (JC 2026-11-30): el mundo de la página vieja
   /alcance-global, ahora como nube de puntos (GloboPuntos), dentro
   de la página única /como-funciona.

   - Se llama "Dónde trabajamos": el nombre de antes está en las
     promesas sin respaldo de la rama de Luis (hoy solo México).
   - Sin pista pegajosa de 160vh, sin partículas en bucle y sin
     cuadrícula: negro cálido plano con un solo halo tenue detrás del
     globo (lenguaje visual del sitio).
   - Sin el letrero de normativas: el texto dice lo que la app sí hace
     (precios en pesos ajustados al estado y la pestaña de normativa).
   - Un solo llamado, en contorno: quien construye en otro país va a
     la solicitud de demo (/registro).
   ══════════════════════════════════════════════════════════════ */

export default function DondeTrabajamos() {
    return (
        /* overflow-hidden: el halo del globo es más ancho que el globo y en celular se salía 15 px de la pantalla. */
        <section id={ANCLAS.donde} className="relative w-full scroll-mt-24 overflow-hidden px-6 py-24 md:py-32">
            <CabeceraBloque
                acento={ACENTO.island}
                etiqueta={DONDE.etiqueta}
                titulo={DONDE.titulo}
                bajada={DONDE.bajada}
                nivel="h2"
            />

            <motion.figure
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="relative mx-auto mt-12 w-full max-w-[460px] md:mt-14"
            >
                {/* El único halo de la sección, detrás del globo. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-12%]"
                    style={{ background: "radial-gradient(circle, rgba(195,151,103,0.08) 0%, transparent 62%)" }}
                />
                <GloboPuntos className="w-full" />
                <figcaption className="sr-only">{DESCRIPCION_GLOBO}</figcaption>
            </motion.figure>

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mt-8 flex flex-col items-center gap-6"
            >
                {/* El código va oculto para lectores de pantalla ("México" basta) y en bronce al
                    85 %: al 70 % la letra de 12 px no llegaba a 4.5 a 1. */}
                <span className="inline-flex items-baseline gap-1.5 rounded-full border border-[#c39767]/20 bg-[#c39767]/[0.08] px-3 py-1.5 text-[12px] leading-none text-white/80">
                    <span aria-hidden="true" className="uppercase tracking-wider text-[#c39767]/85">
                        {PAIS_ACTIVO.codigo}
                    </span>
                    {PAIS_ACTIVO.nombre}
                </span>

                {/* py-3: 47 px de alto, arriba de los 44 px que pide el sitio para tocar en celular. */}
                <Link
                    href={OTRO_PAIS.href}
                    className="group inline-flex items-center gap-2 rounded-full border border-[#c39767]/35 px-5 py-3 text-[14px] font-medium text-[#c39767] transition-colors duration-200 hover:border-[#c39767]/60 hover:text-[#d9b088] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                >
                    {OTRO_PAIS.texto}
                    <ArrowRight
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                </Link>
            </motion.div>
        </section>
    );
}
