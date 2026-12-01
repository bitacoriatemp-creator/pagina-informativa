"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, UserRound, type LucideIcon } from "lucide-react";
import Nota from "./Nota";
import { conAlfa } from "./tokens";
import { CURVA, cascada, VISTA } from "./movimiento";

/* Pasos numerados con la marca de quién hace cada uno: "Tú", "BitacorIA" o "IA"
   (plan de las páginas de módulos, sección 6). Diagrama oscuro de la landing; los
   textos llegan por propiedad y los de cada módulo viven en src/lib/comoFunciona.

   - Debajo de lg, apilados: el icono en un riel a la izquierda y una línea fina
     que baja hasta el siguiente paso.
   - Desde lg, en fila: los iconos unidos por una línea fina que cruza el hueco
     entre un paso y el siguiente (lg:gap-6; la línea entra 12 px en el hueco y
     deja 12 px antes del icono que sigue).
   - Las líneas se dibujan una sola vez al entrar en pantalla, con scale
     (transform). Con "reducir movimiento", el MotionConfig del sitio no anima
     transform y aquí la duración es 0: la línea sale ya dibujada. Misma marca en
     el servidor y en el navegador; solo cambia la duración, así no hay
     diferencias al hidratar.
   - Número en font-mono, como los pasos del modal "Cómo funciona" del sitio
     (GlobalNavbar.tsx); título en Orbitron y texto en blanco al 60 %. Lo que es
     de pago va con la pieza Nota, debajo del texto de su paso.
   - Lista ordenada con role="list": sin marcador (el preflight de Tailwind),
     Safari con VoiceOver deja de anunciarla como lista. El número y el riel van
     ocultos para lectores de pantalla; la marca de quién actúa sí se lee. */

/** Quién hace el paso. Es la misma lista que QuienActua de src/lib/comoFunciona/log.ts. */
export type QuienActua = "Tú" | "BitacorIA" | "IA";

export interface PasoFlujo {
    quien: QuienActua;
    titulo: string;
    texto: string;
    /** Aclaración chica debajo del texto ("En planes de pago"), con la pieza Nota. */
    nota?: string;
    icono: LucideIcon;
}

interface Props {
    acento: string;
    /** Los pasos, en orden. */
    pasos: readonly PasoFlujo[];
    className?: string;
}

export default function PasosFlujo({ acento, pasos, className = "" }: Props) {
    const reducir = useReducedMotion();
    const trazo = (i: number) => ({
        duration: reducir ? 0 : 0.6,
        delay: reducir ? 0 : 0.25 + i * 0.12,
        ease: CURVA,
    });

    return (
        <ol role="list" className={`flex flex-col lg:flex-row lg:gap-6 ${className}`}>
            {pasos.map((paso, i) => {
                const Icono = paso.icono;
                const ultimo = i === pasos.length - 1;
                return (
                    <motion.li
                        key={paso.titulo}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="relative flex min-w-0 gap-4 lg:flex-1 lg:flex-col lg:gap-0"
                    >
                        {/* El riel: el icono y la línea que lleva al siguiente paso */}
                        <div aria-hidden="true" className="flex shrink-0 flex-col items-center lg:flex-row">
                            <span
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                style={{ background: conAlfa(acento, 0.08), border: `1px solid ${conAlfa(acento, 0.21)}` }}
                            >
                                <Icono size={16} strokeWidth={2.2} style={{ color: acento }} />
                            </span>
                            {!ultimo && (
                                <>
                                    {/* Celular y tableta: baja hasta el siguiente paso */}
                                    <motion.span
                                        className="my-2 w-px flex-1 origin-top lg:hidden"
                                        style={{
                                            background: `linear-gradient(180deg, ${conAlfa(acento, 0.4)} 0%, ${conAlfa(acento, 0.08)} 100%)`,
                                        }}
                                        initial={{ scaleY: 0 }}
                                        whileInView={{ scaleY: 1 }}
                                        viewport={{ once: true, amount: 0.3 }}
                                        transition={trazo(i)}
                                    />
                                    {/* Escritorio: cruza el hueco hasta el icono que sigue */}
                                    <motion.span
                                        className="ml-3 hidden h-px flex-1 origin-left lg:-mr-3 lg:block"
                                        style={{
                                            background: `linear-gradient(90deg, ${conAlfa(acento, 0.5)} 0%, ${conAlfa(acento, 0.12)} 100%)`,
                                        }}
                                        initial={{ scaleX: 0 }}
                                        whileInView={{ scaleX: 1 }}
                                        viewport={{ once: true, amount: 0.5 }}
                                        transition={trazo(i)}
                                    />
                                </>
                            )}
                        </div>

                        <div className={`min-w-0 flex-1 pt-2 lg:mt-5 lg:pt-0 ${ultimo ? "" : "pb-10 lg:pb-0"}`}>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                <span
                                    aria-hidden="true"
                                    className="font-mono text-[12px] tracking-[0.18em]"
                                    style={{ color: conAlfa(acento, 0.8) }}
                                >
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <MarcaQuien quien={paso.quien} acento={acento} />
                            </div>
                            <h4 className="mt-3 font-display text-[14px] font-bold uppercase leading-snug tracking-wide text-white/90">
                                {paso.titulo}
                            </h4>
                            <p className="mt-2 text-[14px] leading-relaxed text-white/60">{paso.texto}</p>
                            {paso.nota && (
                                <Nota acento={acento} className="mt-3">
                                    {paso.nota}
                                </Nota>
                            )}
                        </div>
                    </motion.li>
                );
            })}
        </ol>
    );
}

/**
 * La marca de quién actúa. "Tú" en blanco, con la silueta de una persona; "BitacorIA" en el
 * color del módulo, rellena; "IA" en el color del módulo, en contorno punteado y con destellos.
 * La letra es de 12 px; el texto se lee y el icono va oculto.
 */
function MarcaQuien({ quien, acento }: { quien: QuienActua; acento: string }) {
    const estilo: CSSProperties =
        quien === "Tú"
            ? { borderColor: "rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.88)" }
            : quien === "BitacorIA"
              ? { borderColor: conAlfa(acento, 0.45), background: conAlfa(acento, 0.14), color: acento }
              : { borderColor: conAlfa(acento, 0.5), borderStyle: "dashed", background: "transparent", color: acento };

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold leading-5"
            style={estilo}
        >
            {quien === "Tú" && <UserRound size={12} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />}
            {quien === "IA" && <Sparkles size={12} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />}
            {quien}
        </span>
    );
}
