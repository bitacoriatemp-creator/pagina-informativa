"use client";

import type { CSSProperties } from "react";
import { motion, type Variants } from "framer-motion";
import { Camera } from "lucide-react";
import { TARJETA_SITIO, conAlfa } from "./tokens";
import { CURVA, VISTA } from "./movimiento";

/* La "foto" del bloque B de Smart Log (plan de las páginas de módulos, 8.2): un
   muro de block a medio levantar, con castillos, dibujado en SVG. No es una foto
   real, a propósito.

   - Diagrama oscuro de la landing: tonos apagados y el color del módulo en las
     varillas de los castillos. Sin desenfoques.
   - El SVG va con aria-hidden. Lo que cuenta el dibujo va en el figcaption
     oculto, y las tres llamadas se leen como lista, debajo del dibujo.
   - Cada llamada se marca en el dibujo con su número. Los números son HTML
     encima del SVG, colocados en %: la letra no se encoge con el dibujo y queda
     en 12 px en cualquier ancho. La lista de abajo dice qué es cada número.
   - El dibujo vive en una caja fija de 3:2, la misma proporción del viewBox. Si
     la figura se estira (className="h-full" en el bloque B, desde lg), el
     espacio que sobra queda abajo, debajo de la lista: la caja no cambia, el
     dibujo no se deforma (preserveAspectRatio) y los números siguen en su punto.
   - Sin andamio, casco ni personas: con eso a la vista, la app toma la foto por
     una de seguridad y no abre la tarjeta del avance (hechos/05_smart_log.md,
     errores del lector, 7).
   - Los números entran una sola vez (opacity y scale). */

type Llamada = "muro" | "castillos" | "mortero";

interface Props {
    acento: string;
    /** Las tres llamadas, en palabras: el muro en proceso, los castillos y las juntas. */
    llamadas: Readonly<Record<Llamada, string>>;
    /** Lo que muestra el dibujo, para lectores de pantalla (figcaption oculto). */
    descripcion: string;
    className?: string;
}

/* ─── El dibujo, en unidades del viewBox: 480 × 320, la misma proporción 3:2 de su caja ─── */

const ANCHO = 480;
const ALTO = 320;
/** Línea del suelo. */
const SUELO = 272;
/** Alto de una hilada: block de 19 y junta de 3. */
const HILADA = 22;
/** Largo de un block con su junta. */
const MODULO = 44;
const JUNTA = 3;
/** Hasta dónde suben las varillas de los castillos. */
const PUNTA = 70;
const ANCHO_CASTILLO = 18;

const CIELO = ["#1d1713", "#3b3027"] as const;
const TIERRA = ["#1b1511", "#0f0b08"] as const;
const MORTERO = "#8b8176";
const TONOS = ["#58514a", "#5f5750", "#524b45"] as const;
const CONCRETO = "#736a61";
const CANTO_CONCRETO = "#81776d";
/** Letra sobre el color del módulo: la tinta sobre crema del sitio (PlanesSection.tsx:263). */
const TINTA_SOBRE_ACENTO = "#1a120c";

/** Lo alto de la hilada `n` (la 0 es la de abajo). */
function arribaDe(n: number): number {
    return SUELO - HILADA * (n + 1);
}

/**
 * Dos tramos de muro entre castillos, cada uno con el fin de cada hilada. El de la derecha
 * va escalonado: ahí se está levantando.
 */
const TRAMOS: readonly { desde: number; hasta: readonly number[] }[] = [
    { desde: 48, hasta: [228, 228, 228, 228, 228, 228, 228] },
    { desde: 246, hasta: [432, 432, 432, 404, 362, 320, 278] },
];

/** Castillos: su orilla izquierda y hasta dónde van colados (null: solo el armado de varilla). */
const CASTILLOS: readonly { x: number; colado: number | null }[] = [
    { x: 30, colado: arribaDe(6) },
    { x: 228, colado: arribaDe(6) },
    { x: 432, colado: null },
];

interface Caja {
    x: number;
    y: number;
    w: number;
    h: number;
    tono: number;
}

/** El mortero de cada hilada y, encima, sus blocks: lo que queda entre ellos son las juntas. */
function armarMuro(): { mortero: Caja[]; blocks: Caja[] } {
    const mortero: Caja[] = [];
    const blocks: Caja[] = [];
    TRAMOS.forEach((tramo, t) => {
        tramo.hasta.forEach((hasta, n) => {
            const y = arribaDe(n);
            mortero.push({ x: tramo.desde, y, w: hasta - tramo.desde, h: HILADA, tono: 0 });
            // Hiladas cuatrapeadas: una sí y una no empiezan con medio block.
            const desfase = n % 2 === 1 ? MODULO / 2 : 0;
            let k = 0;
            for (let inicio = tramo.desde - desfase; inicio < hasta; inicio += MODULO, k += 1) {
                const x0 = Math.max(inicio, tramo.desde) + JUNTA / 2;
                const x1 = Math.min(inicio + MODULO, hasta) - JUNTA / 2;
                if (x1 - x0 < 8) continue;
                blocks.push({ x: x0, y: y + JUNTA / 2, w: x1 - x0, h: HILADA - JUNTA, tono: (n * 2 + k + t) % TONOS.length });
            }
        });
    });
    return { mortero, blocks };
}

const DIBUJO = armarMuro();

/** Dónde va el número de cada llamada, en unidades del viewBox. */
const PUNTOS: Readonly<Record<Llamada, { x: number; y: number }>> = {
    // En la hilada que se está terminando, junto al escalón.
    muro: { x: 334, y: 173 },
    // Junto al castillo de la derecha, que todavía es solo el armado.
    castillos: { x: 410, y: 112 },
    // Sobre un cruce de juntas.
    mortero: { x: 114, y: 228 },
};

const ORDEN: readonly Llamada[] = ["muro", "castillos", "mortero"];

/** Entrada de los números: una sola vez, en cascada. */
const aparece: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: (i: number = 0) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: 0.25 + i * 0.12, duration: 0.45, ease: CURVA },
    }),
};

export default function FotoMuro({ acento, llamadas, descripcion, className = "" }: Props) {
    const numero: CSSProperties = { background: acento, color: TINTA_SOBRE_ACENTO };

    return (
        <figure
            className={`m-0 rounded-2xl border p-3 md:p-4 ${className}`}
            style={{ borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo }}
        >
            <figcaption className="sr-only">{descripcion}</figcaption>

            <div
                className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-white/10"
                style={{ background: CIELO[0] }}
            >
                <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
                    <defs>
                        <linearGradient id="fotoMuro-cielo" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor={CIELO[0]} />
                            <stop offset="1" stopColor={CIELO[1]} />
                        </linearGradient>
                        <radialGradient id="fotoMuro-luz" cx="0.85" cy="0.05" r="0.75">
                            <stop offset="0" stopColor={acento} stopOpacity={0.18} />
                            <stop offset="1" stopColor={acento} stopOpacity={0} />
                        </radialGradient>
                        <linearGradient id="fotoMuro-tierra" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor={TIERRA[0]} />
                            <stop offset="1" stopColor={TIERRA[1]} />
                        </linearGradient>
                        <radialGradient id="fotoMuro-vineta" cx="0.5" cy="0.5" r="0.75">
                            <stop offset="0.6" stopColor="#000000" stopOpacity={0} />
                            <stop offset="1" stopColor="#000000" stopOpacity={0.4} />
                        </radialGradient>
                    </defs>

                    {/* Cielo, luz de la tarde y suelo */}
                    <rect width={ANCHO} height={SUELO} fill="url(#fotoMuro-cielo)" />
                    <rect width={ANCHO} height={SUELO} fill="url(#fotoMuro-luz)" />
                    <rect y={SUELO} width={ANCHO} height={ALTO - SUELO} fill="url(#fotoMuro-tierra)" />
                    <rect y={SUELO} width={ANCHO} height={1.5} fill="#2e251e" />

                    {/* El muro: mortero de cada hilada y sus blocks */}
                    {DIBUJO.mortero.map((c) => (
                        <rect key={`m-${c.x}-${c.y}`} x={c.x} y={c.y} width={c.w} height={c.h} fill={MORTERO} />
                    ))}
                    {DIBUJO.blocks.map((c) => (
                        <rect key={`b-${c.x}-${c.y}`} x={c.x} y={c.y} width={c.w} height={c.h} rx={0.6} fill={TONOS[c.tono]} />
                    ))}

                    {/* Castillos: dos colados con sus varillas arriba y uno que todavía es solo el armado */}
                    {CASTILLOS.map((c) => (
                        <Castillo key={c.x} x={c.x} colado={c.colado} acento={acento} />
                    ))}

                    {/* Viñeta, como en una foto */}
                    <rect width={ANCHO} height={ALTO} fill="url(#fotoMuro-vineta)" />
                </svg>

                {/* Que se lea como foto: la cámara en la esquina */}
                <span
                    aria-hidden="true"
                    className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/45"
                >
                    <Camera size={14} strokeWidth={2} className="text-white/80" />
                </span>

                {/* Los números de las llamadas, sobre su punto del dibujo */}
                {ORDEN.map((clave, i) => (
                    <span
                        key={clave}
                        aria-hidden="true"
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${(PUNTOS[clave].x / ANCHO) * 100}%`, top: `${(PUNTOS[clave].y / ALTO) * 100}%` }}
                    >
                        <motion.span
                            custom={i}
                            variants={aparece}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[12px] font-semibold leading-none"
                            style={{ ...numero, boxShadow: `0 0 0 3px rgba(8,5,4,0.55), 0 0 16px ${conAlfa(acento, 0.45)}` }}
                        >
                            {i + 1}
                        </motion.span>
                    </span>
                ))}
            </div>

            {/* Las llamadas en palabras */}
            <ol role="list" className="mt-4 flex flex-col gap-2.5 px-1 pb-1">
                {ORDEN.map((clave, i) => (
                    <li key={clave} className="flex items-center gap-3 text-[14px] leading-snug text-white/75">
                        <span
                            aria-hidden="true"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold leading-none"
                            style={numero}
                        >
                            {i + 1}
                        </span>
                        <span>{llamadas[clave]}</span>
                    </li>
                ))}
            </ol>
        </figure>
    );
}

/** Un castillo: concreto hasta lo alto del muro y las varillas con sus estribos arriba, o solo el armado. */
function Castillo({ x, colado, acento }: { x: number; colado: number | null; acento: string }) {
    const abajo = colado ?? SUELO;
    const estribos: number[] = [];
    for (let y = PUNTA + 10; y < abajo - 4; y += 13) estribos.push(y);

    return (
        <g>
            {colado !== null && (
                <>
                    <rect x={x} y={colado} width={ANCHO_CASTILLO} height={SUELO - colado} fill={CONCRETO} />
                    <rect x={x} y={colado} width={2} height={SUELO - colado} fill={CANTO_CONCRETO} />
                </>
            )}
            {[x + 4.5, x + 13.5].map((varilla) => (
                <line key={varilla} x1={varilla} y1={PUNTA} x2={varilla} y2={abajo} stroke={acento} strokeWidth={2.2} strokeLinecap="round" />
            ))}
            {estribos.map((y) => (
                <line
                    key={y}
                    x1={x + 2.5}
                    y1={y}
                    x2={x + 15.5}
                    y2={y}
                    stroke={conAlfa(acento, 0.75)}
                    strokeWidth={1.3}
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}
