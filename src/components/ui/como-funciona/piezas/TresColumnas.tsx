"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, type LucideIcon } from "lucide-react";
import { TARJETA_SITIO, conAlfa } from "./tokens";
import { CURVA, cascada, VISTA } from "./movimiento";

/* Tres columnas unidas: lo que das, lo que hace BitacorIA y lo que recibes
   (plan, sección 6). Diagrama oscuro de la landing; los textos llegan por
   propiedad y los de cada módulo viven en src/lib/comoFunciona.

   - Desde lg, en fila y unidas por líneas finas que se dibujan una sola vez
     al entrar en pantalla (pathLength de 0 a 1). Con "reducir movimiento" la
     línea sale ya dibujada: misma marca en el servidor y en el navegador, solo
     cambia la duración (0), así no hay diferencias al hidratar.
   - Debajo de lg, tres bloques apilados con una flecha (ArrowDown) entre ellos.
   - Tarjetas del sitio (las de planes): rounded-2xl, borde fino y fondo en
     degradado, sin desenfoque. La columna destacada (por omisión la del medio,
     lo que hace BitacorIA) lleva el tinte del acento.
   - Es una lista ordenada: cada columna es un paso. Las listas llevan
     role="list": sin marcador (el preflight de Tailwind), Safari con
     VoiceOver deja de anunciarlas como listas. */

export interface ColumnaFlujo {
    titulo: string;
    icono: LucideIcon;
    puntos: string[];
}

interface Props {
    acento: string;
    /** Las tres columnas, en orden. */
    columnas: ColumnaFlujo[];
    /** Índice de la columna con el tinte del acento. */
    destacada?: number;
    className?: string;
}

export default function TresColumnas({ acento, columnas, destacada = 1, className = "" }: Props) {
    const reducir = useReducedMotion();

    return (
        <ol role="list" className={`flex flex-col lg:flex-row lg:items-stretch lg:gap-10 ${className}`}>
            {columnas.map((columna, i) => {
                const Icono = columna.icono;
                const tenida = i === destacada;
                return (
                    <motion.li
                        key={columna.titulo}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="relative flex min-w-0 flex-col lg:flex-1"
                    >
                        {i > 0 && (
                            <>
                                {/* Celular y tableta: flecha hacia abajo entre bloques */}
                                <span aria-hidden="true" className="flex justify-center py-3 lg:hidden">
                                    <ArrowDown size={18} strokeWidth={1.75} style={{ color: conAlfa(acento, 0.7) }} />
                                </span>
                                {/* Escritorio: línea fina en el hueco entre columnas (lg:gap-10 = 2.5rem) */}
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 40 12"
                                    fill="none"
                                    className="pointer-events-none absolute -left-10 top-1/2 hidden h-3 w-10 -translate-y-1/2 overflow-visible lg:block"
                                >
                                    <motion.path
                                        d="M3 6H35M30.5 2.5L35 6l-4.5 3.5"
                                        stroke={conAlfa(acento, 0.6)}
                                        strokeWidth={1.5}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        initial={{ pathLength: 0 }}
                                        whileInView={{ pathLength: 1 }}
                                        viewport={{ once: true, amount: 0.5 }}
                                        transition={{
                                            duration: reducir ? 0 : 0.7,
                                            delay: reducir ? 0 : 0.25 + i * 0.15,
                                            ease: CURVA,
                                        }}
                                    />
                                </svg>
                            </>
                        )}

                        <div
                            className="flex flex-1 flex-col rounded-2xl border p-6"
                            style={{
                                borderColor: tenida ? conAlfa(acento, 0.25) : TARJETA_SITIO.borde,
                                background: tenida
                                    ? `linear-gradient(180deg, ${conAlfa(acento, 0.07)} 0%, rgba(255,255,255,0.015) 100%)`
                                    : TARJETA_SITIO.fondo,
                            }}
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                    style={{ background: conAlfa(acento, 0.08), border: `1px solid ${conAlfa(acento, 0.21)}` }}
                                >
                                    <Icono size={16} strokeWidth={2.2} style={{ color: acento }} aria-hidden="true" />
                                </span>
                                <span aria-hidden="true" className="font-mono text-[12px] tracking-[0.18em]" style={{ color: conAlfa(acento, 0.8) }}>
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                            </div>
                            <h4 className="mt-5 font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90">
                                {columna.titulo}
                            </h4>
                            <ul role="list" className="mt-4 flex flex-col gap-3">
                                {columna.puntos.map((punto) => (
                                    <li key={punto} className="flex gap-3 text-[14px] leading-relaxed text-white/65">
                                        <span
                                            aria-hidden="true"
                                            className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full"
                                            style={{ background: conAlfa(acento, 0.75) }}
                                        />
                                        <span>{punto}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.li>
                );
            })}
        </ol>
    );
}
