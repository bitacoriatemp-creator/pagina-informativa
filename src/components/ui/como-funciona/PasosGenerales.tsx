"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Book, Box, Calendar, FileText, UserPlus, type LucideIcon } from "lucide-react";
import CabeceraBloque from "./piezas/CabeceraBloque";
import { ACENTO } from "./piezas/tokens";
import { cascada, VISTA } from "./piezas/movimiento";
import { ANCLAS, CABECERA_PASOS, ISLA_PASOS, PASOS_GENERALES, type ModuloPaso } from "@/lib/comoFunciona/general";

/* ══════════════════════════════════════════════════════════════
   Cómo funciona (JC 2026-11-30): lo que era la ventana emergente del
   menú, ahora parte de la página única /como-funciona.

   - Pasos como entradas de bitácora, igual que en la ventana: número
     en monoespaciada, ícono de trazo fino y una raya que separa. Datos
     en filas con divisores, no en cajas (lenguaje visual del sitio).
   - Cada paso lleva el color de su módulo (tokens.ts), con los mismos
     íconos de la isla de la app (IslaApp): Smart Concepts FileText,
     Smart Calendar Calendar, Smart Log Book y Smart BIM Box. El paso
     de la cuenta va en el bronce del sitio.
   - Cada módulo enlaza a su página; ninguno a la app (las entradas a
     la app viven en el hero y en los planes).
   - Lista ordenada con role="list"; el número y el ícono van ocultos
     para lectores de pantalla. Entradas una sola vez (cascada).
   ══════════════════════════════════════════════════════════════ */

const ICONO: Record<ModuloPaso, LucideIcon> = {
    concepts: FileText,
    calendar: Calendar,
    log: Book,
    bim: Box,
};

export default function PasosGenerales() {
    return (
        <section id={ANCLAS.pasos} className="relative w-full scroll-mt-24 px-6 py-24 md:py-32">
            <CabeceraBloque
                acento={ACENTO.island}
                etiqueta={CABECERA_PASOS.etiqueta}
                titulo={CABECERA_PASOS.titulo}
                bajada={CABECERA_PASOS.bajada}
                nivel="h2"
            />

            <ol role="list" className="mx-auto mt-14 max-w-3xl divide-y divide-white/[0.08] md:mt-16">
                {PASOS_GENERALES.map((paso, i) => {
                    const color = paso.modulo ? ACENTO[paso.modulo] : ACENTO.island;
                    const Icono = paso.modulo ? ICONO[paso.modulo] : UserPlus;
                    return (
                        <motion.li
                            key={paso.titulo}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className="flex gap-5 py-7 first:pt-0 last:pb-0 md:gap-7"
                        >
                            <div aria-hidden="true" className="flex w-8 shrink-0 flex-col items-center gap-3 pt-1">
                                {/* Bronce al 85 %: al 70 % la letra de 12 px no llegaba a 4.5 a 1. */}
                                <span className="font-mono text-[12px] tracking-[0.18em] text-[#c39767]/85">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <Icono size={20} strokeWidth={1.5} style={{ color }} />
                            </div>

                            <div className="min-w-0">
                                {paso.nombreModulo && (
                                    <p
                                        className="mb-2 inline-flex items-center gap-2 font-ui text-[12px] uppercase leading-none tracking-[0.28em]"
                                        style={{ color }}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full"
                                            style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                                        />
                                        {paso.nombreModulo}
                                    </p>
                                )}
                                <h3 className="font-display text-[16px] font-bold uppercase tracking-wide text-[#f5f0e8] md:text-[18px]">
                                    {paso.titulo}
                                </h3>
                                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/60">{paso.texto}</p>
                                {paso.enlace && (
                                    <Link
                                        href={paso.enlace.href}
                                        className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#c39767] underline-offset-4 transition-colors duration-200 hover:text-[#d9b088] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                                    >
                                        {paso.enlace.texto}
                                        <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                                    </Link>
                                )}
                            </div>
                        </motion.li>
                    );
                })}
            </ol>

            {/* La isla: para moverse entre los módulos de arriba. */}
            <p className="mx-auto mt-12 max-w-3xl border-t border-white/[0.08] pt-8 text-center text-[14px] leading-relaxed text-white/55 text-pretty">
                {ISLA_PASOS.texto}{" "}
                <Link
                    href={ISLA_PASOS.enlace.href}
                    className="inline-flex items-center gap-1 font-semibold text-[#c39767] underline-offset-4 transition-colors duration-200 hover:text-[#d9b088] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                >
                    {ISLA_PASOS.enlace.texto}
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
            </p>
        </section>
    );
}
