"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { conAlfa } from "./tokens";
import { CURVA, cascada, fade, VISTA } from "./movimiento";

/* MapaConexion: los módulos y lo que viaja entre ellos (plan, sección 6; Smart
   BIM, 8.4). Diagrama oscuro de la landing. Los textos llegan por propiedad;
   los de Smart BIM viven en src/lib/comoFunciona/bim.ts.

   - Desde lg: tres nodos, uno arriba y dos abajo, con flechas numeradas y un
     rótulo corto sobre cada una, y lo que llegue en `centro` (la isla) en medio.
     Una flecha entre el nodo de arriba y uno de abajo dobla por la esquina de
     arriba de ese lado (una por esquina); las que van entre los dos de abajo
     corren en carriles rectos, una debajo de otra (hasta tres).
   - Coordenadas en un lienzo de 960 x 600, el mismo del SVG y de los nodos y
     rótulos (en porcentaje). Desde lg el contenedor (max-w-5xl con px-6) mide
     de 961 a 976 px: un px del lienzo es un px de pantalla, así que la letra se
     queda en 12 px o más y nada se encima.
   - Bajo lg: solo la lista, con el `centro` arriba. Es un solo `centro`: en
     celular va en el flujo y desde lg se acomoda en medio del dibujo. Entre el
     centro y la lista va una leyenda con el módulo de cada nombre ("Smart
     Concepts · Catálogo"), porque sin el dibujo la página no nombraría los
     módulos. Solo se ve bajo lg, no es control y va con aria-hidden: cada
     renglón de la lista ya dice su módulo para lectores de pantalla.
   - El contenido es la lista ordenada de abajo, con la frase completa de cada
     flecha: el SVG, los nodos y los rótulos van con aria-hidden. Junto a cada
     nombre corto de la lista va el módulo en sr-only, a cualquier ancho. La
     lista lleva role="list" (sin marcador, Safari con VoiceOver no la anuncia).
   - En un renglón con detalle ("por retraso"), el punto y el detalle van en
     una sola pieza que no se parte: bajan juntos al renglón de abajo.
   - Cada flecha va en el color del nodo de donde sale, y su número es el mismo
     en el dibujo y en la lista.
   - Movimiento: las líneas se dibujan una sola vez al entrar (pathLength de 0 a
     1); nodos, rótulos, leyenda y renglones entran una vez. Con "reducir movimiento" las
     líneas salen ya dibujadas: misma marca en el servidor y en el navegador,
     solo la duración cambia a 0 (así no hay diferencias al hidratar), y
     MarketingShell deja solo los fundidos. Sin animateMotion ni ciclos.
   - Los rótulos llevan el fondo de la sección para tapar la línea que cruzan. */

export type LugarNodo = "arriba" | "izquierda" | "derecha";

export interface NodoMapa {
    id: string;
    /** El módulo, en el color del nodo ("Smart Concepts"). */
    modulo: string;
    /** Lo que es ("Catálogo"). */
    nombre: string;
    color: string;
    icono: LucideIcon;
    lugar: LugarNodo;
}

export interface FlechaMapa {
    /** id del nodo de donde sale y del nodo a donde llega. */
    de: string;
    a: string;
    /** Rótulo corto sobre la flecha (solo en el dibujo). */
    rotulo: string;
    /** La frase completa, en la lista. */
    texto: string;
    /** Junto a "de → a" en la lista ("por retraso"). */
    detalle?: string;
}

interface Props {
    /** Tres nodos, uno en cada lugar. */
    nodos: NodoMapa[];
    flechas: FlechaMapa[];
    /** Lo que va en medio del dibujo (la isla). Bajo lg, arriba de la lista. */
    centro?: ReactNode;
    /** El fondo de la sección: tapa la línea detrás de cada rótulo. */
    fondo?: string;
    className?: string;
}

interface Punto {
    x: number;
    y: number;
}

interface Trazo {
    /** La línea y su punta, en un solo path. */
    d: string;
    /** Dónde va el rótulo: a la mitad de la línea. */
    rotulo: Punto;
}

/* ═══ El lienzo ═══ */

const ANCHO = 960;
const ALTO = 600;
const NODO = { ancho: 240, alto: 88 };

/** Centro de cada nodo. El de arriba ocupa y 8-96; los de abajo, y 484-572. */
const CENTRO: Record<LugarNodo, Punto> = {
    arriba: { x: 480, y: 52 },
    izquierda: { x: 140, y: 528 },
    derecha: { x: 820, y: 528 },
};

/** Aire entre la punta de la flecha y el borde del nodo. */
const HUECO = 8;
/** Separación entre carriles: tres carriles caben en el alto de los nodos de abajo. */
const ENTRE_CARRILES = 32;
const PUNTA = { largo: 9, ancho: 5 };

/* El hueco del centro va de la orilla de abajo del nodo de arriba (y 96, el 16 %)
   a la orilla de arriba de los de abajo (y 484, a 116 del fondo: el 19.333 %). Las
   clases lg:top-[16%] y lg:bottom-[19.333%] de abajo salen de aquí. */

/** Un decimal: la misma marca en el servidor y en el navegador. */
function redondo(n: number): number {
    return Math.round(n * 10) / 10;
}

function enX(x: number): string {
    return `${((x / ANCHO) * 100).toFixed(4)}%`;
}

function enY(y: number): string {
    return `${((y / ALTO) * 100).toFixed(4)}%`;
}

function caja(lugar: LugarNodo) {
    const c = CENTRO[lugar];
    return {
        c,
        izq: c.x - NODO.ancho / 2,
        der: c.x + NODO.ancho / 2,
        arriba: c.y - NODO.alto / 2,
        abajo: c.y + NODO.alto / 2,
    };
}

/** Punta en `fin`, alineada con la dirección que trae la línea desde `desde`. */
function punta(desde: Punto, fin: Punto): string {
    const dx = fin.x - desde.x;
    const dy = fin.y - desde.y;
    const largo = Math.hypot(dx, dy) || 1;
    const ux = dx / largo;
    const uy = dy / largo;
    const bx = fin.x - ux * PUNTA.largo;
    const by = fin.y - uy * PUNTA.largo;
    const nx = -uy * PUNTA.ancho;
    const ny = ux * PUNTA.ancho;
    return `M${redondo(bx + nx)} ${redondo(by + ny)}L${redondo(fin.x)} ${redondo(fin.y)}L${redondo(bx - nx)} ${redondo(by - ny)}`;
}

/**
 * Entre el nodo de arriba y uno de abajo: sale de lado del de arriba, dobla por
 * la esquina de arriba y entra por arriba al de abajo (o al revés). Curva
 * cuadrática; el rótulo va en su punto medio (t = 0.5).
 */
function trazoEsquina(de: LugarNodo, a: LugarNodo): Trazo {
    const lado = de === "arriba" ? a : de;
    const abajo = caja(lado);
    const arriba = caja("arriba");
    const enAbajo: Punto = { x: abajo.c.x, y: abajo.arriba - HUECO };
    const enArriba: Punto =
        lado === "derecha" ? { x: arriba.der + HUECO, y: arriba.c.y } : { x: arriba.izq - HUECO, y: arriba.c.y };
    const esquina: Punto = { x: abajo.c.x, y: arriba.c.y };
    const inicio = de === "arriba" ? enArriba : enAbajo;
    const fin = de === "arriba" ? enAbajo : enArriba;
    return {
        d: `M${redondo(inicio.x)} ${redondo(inicio.y)}Q${redondo(esquina.x)} ${redondo(esquina.y)} ${redondo(fin.x)} ${redondo(fin.y)}${punta(esquina, fin)}`,
        rotulo: {
            x: 0.25 * inicio.x + 0.5 * esquina.x + 0.25 * fin.x,
            y: 0.25 * inicio.y + 0.5 * esquina.y + 0.25 * fin.y,
        },
    };
}

/** Entre los dos nodos de abajo: un carril recto a la altura `y`. */
function trazoCarril(de: LugarNodo, y: number): Trazo {
    const orillaIzquierda = caja("izquierda").der + HUECO;
    const orillaDerecha = caja("derecha").izq - HUECO;
    const inicio: Punto = { x: de === "izquierda" ? orillaIzquierda : orillaDerecha, y };
    const fin: Punto = { x: de === "izquierda" ? orillaDerecha : orillaIzquierda, y };
    return {
        d: `M${redondo(inicio.x)} ${redondo(y)}L${redondo(fin.x)} ${redondo(y)}${punta(inicio, fin)}`,
        rotulo: { x: (inicio.x + fin.x) / 2, y },
    };
}

/** El trazo de cada flecha, en su orden (null si sus nodos no están o son el mismo). */
function trazosDelMapa(nodos: NodoMapa[], flechas: FlechaMapa[]): (Trazo | null)[] {
    const lugarDe = (id: string) => nodos.find((n) => n.id === id)?.lugar;
    const enCarril = flechas.map((f) => {
        const de = lugarDe(f.de);
        const a = lugarDe(f.a);
        return Boolean(de && a && de !== a && de !== "arriba" && a !== "arriba");
    });
    const carriles = enCarril.filter(Boolean).length;
    let carril = 0;
    return flechas.map((f, i) => {
        const de = lugarDe(f.de);
        const a = lugarDe(f.a);
        if (!de || !a || de === a) return null;
        if (enCarril[i]) {
            const y = CENTRO.izquierda.y + (carril - (carriles - 1) / 2) * ENTRE_CARRILES;
            carril += 1;
            return trazoCarril(de, y);
        }
        return trazoEsquina(de, a);
    });
}

/* ═══ Las piezas ═══ */

/** Nodos y rótulos: solo opacidad, para que no se muevan de su lugar en el dibujo. */
const APARECER: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number = 0) => ({
        opacity: 1,
        transition: { delay: 0.25 + i * 0.08, duration: 0.45, ease: CURVA },
    }),
};

function Nodo({ nodo, indice, fondo }: { nodo: NodoMapa; indice: number; fondo: string }) {
    const c = CENTRO[nodo.lugar];
    const Icono = nodo.icono;
    return (
        <div
            className="absolute"
            style={{
                left: enX(c.x - NODO.ancho / 2),
                top: enY(c.y - NODO.alto / 2),
                width: enX(NODO.ancho),
                height: enY(NODO.alto),
            }}
        >
            <motion.div
                custom={indice}
                variants={APARECER}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="flex h-full items-center gap-3 rounded-2xl border px-4"
                style={{
                    borderColor: conAlfa(nodo.color, 0.35),
                    background: `linear-gradient(180deg, ${conAlfa(nodo.color, 0.1)} 0%, rgba(255,255,255,0.015) 100%), ${fondo}`,
                }}
            >
                <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ background: conAlfa(nodo.color, 0.1), border: `1px solid ${conAlfa(nodo.color, 0.3)}` }}
                >
                    <Icono size={17} strokeWidth={2} aria-hidden="true" style={{ color: nodo.color }} />
                </span>
                <span className="min-w-0">
                    <span
                        className="block text-[12px] font-semibold uppercase leading-4 tracking-[0.16em]"
                        style={{ color: nodo.color }}
                    >
                        {nodo.modulo}
                    </span>
                    <span className="mt-1 block font-display text-[15px] font-bold uppercase leading-5 tracking-wide text-white/90">
                        {nodo.nombre}
                    </span>
                </span>
            </motion.div>
        </div>
    );
}

function Rotulo({
    numero,
    texto,
    color,
    punto,
    fondo,
    indice,
}: {
    numero: number;
    texto: string;
    color: string;
    punto: Punto;
    fondo: string;
    indice: number;
}) {
    return (
        <div className="absolute w-max -translate-x-1/2 -translate-y-1/2" style={{ left: enX(punto.x), top: enY(punto.y) }}>
            <motion.span
                custom={indice + 3}
                variants={APARECER}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-medium leading-4 text-white/80"
                style={{ borderColor: conAlfa(color, 0.4), background: fondo }}
            >
                <span className="font-mono font-semibold" style={{ color }}>
                    {numero}
                </span>
                {texto}
            </motion.span>
        </div>
    );
}

export default function MapaConexion({ nodos, flechas, centro, fondo = "#050505", className = "" }: Props) {
    const reducir = useReducedMotion();
    const trazos = trazosDelMapa(nodos, flechas);
    const nodoDe = (id: string) => nodos.find((n) => n.id === id);
    const colorDe = (f: FlechaMapa) => nodoDe(f.de)?.color ?? "#FFFFFF";

    return (
        <div className={className}>
            <div className="relative lg:aspect-[8/5]">
                {/* Desde lg: las flechas, que se dibujan una vez */}
                <svg
                    aria-hidden="true"
                    viewBox={`0 0 ${ANCHO} ${ALTO}`}
                    fill="none"
                    className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
                >
                    {flechas.map((f, i) => {
                        const trazo = trazos[i];
                        if (!trazo) return null;
                        return (
                            <motion.path
                                key={`${f.de}-${f.a}-${i}`}
                                d={trazo.d}
                                stroke={conAlfa(colorDe(f), 0.6)}
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                whileInView={{ pathLength: 1 }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{
                                    duration: reducir ? 0 : 0.9,
                                    delay: reducir ? 0 : 0.2 + i * 0.12,
                                    ease: CURVA,
                                }}
                            />
                        );
                    })}
                </svg>

                {/* Desde lg: los nodos y el rótulo de cada flecha */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
                    {nodos.map((nodo, i) => (
                        <Nodo key={nodo.id} nodo={nodo} indice={i} fondo={fondo} />
                    ))}
                    {flechas.map((f, i) => {
                        const trazo = trazos[i];
                        return trazo ? (
                            <Rotulo
                                key={`${f.de}-${f.a}-${i}`}
                                numero={i + 1}
                                texto={f.rotulo}
                                color={colorDe(f)}
                                punto={trazo.rotulo}
                                fondo={fondo}
                                indice={i}
                            />
                        ) : null;
                    })}
                </div>

                {/* El centro: arriba de la lista en celular; en medio del dibujo desde lg */}
                {centro && (
                    <motion.div
                        variants={fade}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="relative flex justify-center lg:absolute lg:inset-x-0 lg:bottom-[19.333%] lg:top-[16%] lg:items-center"
                    >
                        {centro}
                    </motion.div>
                )}
            </div>

            {/* Bajo lg: la leyenda de los módulos (el dibujo, con sus nombres, solo va desde lg) */}
            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                aria-hidden="true"
                className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2.5 lg:hidden"
            >
                {nodos.map((nodo) => {
                    const Icono = nodo.icono;
                    return (
                        <span
                            key={nodo.id}
                            className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[12px] font-semibold uppercase tracking-[0.16em]"
                        >
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap" style={{ color: nodo.color }}>
                                <Icono size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                                {nodo.modulo}
                            </span>
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                <span className="text-white/55">·</span>
                                <span className="text-white/80">{nodo.nombre}</span>
                            </span>
                        </span>
                    );
                })}
            </motion.div>

            {/* La lista: el contenido del mapa */}
            <ol role="list" className="mx-auto mt-6 max-w-3xl lg:mt-12">
                {flechas.map((f, i) => {
                    const de = nodoDe(f.de);
                    const a = nodoDe(f.a);
                    const color = colorDe(f);
                    return (
                        <motion.li
                            key={`${f.de}-${f.a}-${i}`}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className={`flex gap-4 py-4 ${i > 0 ? "border-t border-white/[0.06]" : ""}`}
                        >
                            <span
                                aria-hidden="true"
                                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold"
                                style={{ color, background: conAlfa(color, 0.1), border: `1px solid ${conAlfa(color, 0.35)}` }}
                            >
                                {i + 1}
                            </span>
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] font-semibold uppercase tracking-[0.16em]">
                                    <span style={{ color: de?.color }}>
                                        {de?.nombre}
                                        {de && <span className="sr-only">{` (${de.modulo})`}</span>}
                                    </span>
                                    <ArrowRight size={13} strokeWidth={2} aria-hidden="true" className="shrink-0 text-white/55" />
                                    <span className="sr-only">{" a "}</span>
                                    <span style={{ color: a?.color }}>
                                        {a?.nombre}
                                        {a && <span className="sr-only">{` (${a.modulo})`}</span>}
                                    </span>
                                    {f.detalle && (
                                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                            <span aria-hidden="true" className="text-white/55">
                                                ·
                                            </span>
                                            <span className="text-white/65">{f.detalle}</span>
                                        </span>
                                    )}
                                </p>
                                <p className="mt-1.5 text-[15px] leading-relaxed text-white/75">{f.texto}</p>
                            </div>
                        </motion.li>
                    );
                })}
            </ol>
        </div>
    );
}
