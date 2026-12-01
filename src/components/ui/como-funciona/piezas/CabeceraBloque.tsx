"use client";

import { motion } from "framer-motion";
import type { TituloDestacado } from "@/lib/comoFunciona/tipos";
import { conAlfa } from "./tokens";
import { fade, VISTA } from "./movimiento";

/* Cabecera de un bloque de "cómo funciona": el mismo patrón de la cabecera
   de las secciones de módulo (SmartConceptsSection, BasePreciosRobustez).
   Punto de color, etiqueta chica en mayúsculas, título en Orbitron con una
   parte en el color del módulo y bajada.

   - La etiqueta va en el color entero del módulo. Al 53 % (88) el azul y el
     morado quedan cerca de 2 a 1, y al 85 % tampoco llegan al 4.5 a 1 de la
     letra chica sobre #050505: el morado da 3.95 y el azul 4.23. Enteros dan
     5.15 y 5.54; el verde, el café y el bronce pasan de sobra.
   - La etiqueta es opcional: sin ella no se pintan ni el punto ni el texto
     ("Lo que no hace." de Smart BIM solo trae título).
   - La bajada en blanco al 55 %, el mínimo para letra chica sobre negro, con
     text-balance para que el último renglón no quede con una o dos palabras.
   - Solo h2 o h3: el único h1 de la página es el oculto de page.tsx. */

interface Props {
    acento: string;
    etiqueta?: string;
    titulo: TituloDestacado;
    bajada?: string;
    nivel?: "h2" | "h3";
    className?: string;
}

function partir({ texto, destacado }: TituloDestacado): [string, string, string] {
    if (!destacado) return [texto, "", ""];
    const i = texto.indexOf(destacado);
    if (i < 0) return [texto, "", ""];
    return [texto.slice(0, i), destacado, texto.slice(i + destacado.length)];
}

export default function CabeceraBloque({ acento, etiqueta, titulo, bajada, nivel = "h3", className = "" }: Props) {
    const [antes, color, despues] = partir(titulo);
    const Titulo = nivel;
    const tamano =
        nivel === "h2"
            ? "text-3xl leading-[1.05] md:text-4xl lg:text-5xl"
            : "text-2xl leading-[1.08] md:text-3xl lg:text-4xl";

    return (
        <motion.div
            variants={fade}
            initial="hidden"
            whileInView="visible"
            viewport={VISTA}
            className={`mx-auto flex max-w-2xl flex-col items-center gap-5 text-center ${className}`}
        >
            {etiqueta && (
                <div className="inline-flex items-center gap-2.5">
                    <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ background: acento, boxShadow: `0 0 8px ${acento}` }}
                    />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: acento }}>
                        {etiqueta}
                    </span>
                </div>
            )}
            <Titulo
                className={`text-balance font-display font-extrabold uppercase tracking-tight text-white/90 ${tamano}`}
                style={{ textShadow: `0 0 60px ${conAlfa(acento, 0.09)}, 0 4px 40px rgba(0,0,0,0.95)` }}
            >
                {antes}
                {color && <span style={{ color: acento }}>{color}</span>}
                {despues}
            </Titulo>
            {bajada && <p className="max-w-xl text-balance text-[15px] leading-relaxed text-white/55">{bajada}</p>}
        </motion.div>
    );
}
