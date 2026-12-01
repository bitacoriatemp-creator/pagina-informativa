"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import {
    AlertCircle,
    BookOpen,
    CalendarDays,
    Camera,
    CheckCircle2,
    ClipboardList,
    Eye,
    FileDown,
    FilePen,
    ListChecks,
    MessageCircleQuestion,
    PencilLine,
    PenLine,
    ScanEye,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import {
    CABECERA_CHAT,
    CABECERA_FIRMA,
    CABECERA_FLUJO,
    CABECERA_FOTO,
    CABECERA_GUIA,
    DESCRIPCION_FOTO,
    DESCRIPCION_GUIA,
    FRANJA_FLUJO,
    LECTURA_IA,
    LINEA_GUIA,
    LISTAS_FOTO,
    LLAMADAS_FOTO,
    NOTA_CHAT_PLAN_GRATIS,
    NOTAS_FOTO,
    PASOS_FLUJO,
    RENGLONES_FIRMA,
    TARJETAS_DEL_CHAT,
    TARJETAS_GUIA,
    VENTANA_CHAT,
} from "@/lib/comoFunciona/log";
import CabeceraBloque from "./piezas/CabeceraBloque";
import FotoMuro from "./piezas/FotoMuro";
import GuiaDelDia from "./piezas/GuiaDelDia";
import Nota from "./piezas/Nota";
import PasosFlujo, { type PasoFlujo } from "./piezas/PasosFlujo";
import TarjetaPregunta from "./piezas/TarjetaPregunta";
import VentanaApp from "./piezas/VentanaApp";
import { ACENTO, TARJETA_SITIO, TEMA_REPLICAS, conAlfa } from "./piezas/tokens";
import { cascada, fade, VISTA, VISTA_AMPLIA } from "./piezas/movimiento";

/* Smart Log, "cómo funciona": bloques A a E (plan de las páginas de módulos,
   8.2, 2026-11-29). Se monta en BitacoraSection después de las tres ventajas.

   - A. "De la foto a la hoja del día." (oscuro): PasosFlujo con cinco pasos y la
     franja "Nada entra a tu hoja del día sin tu sí."
   - B. "Lee la foto. El avance lo dices tú." (oscuro): la "foto" dibujada con sus
     tres llamadas (FotoMuro), el renglón de la IA como lo escribe la app y las
     dos listas: lo que sí dice y lo que pones tú. Desde lg, la foto mide lo
     mismo que la columna de la derecha; debajo de lg, todo el bloque va del
     mismo ancho (max-w-xl). El título siempre se parte después de "Lee la
     foto.", con o sin el balanceo del navegador.
   - C. "Te pregunta. Tú escoges." (réplica): las tres tarjetas del chat dentro de
     una VentanaApp. Abajo, qué cambia en el plan gratis.
   - D. "Siempre sabes qué sigue." (oscuro, con una réplica chica): cuatro
     tarjetas. Desde md, la de la guía del día va a todo el renglón, con su
     línea (GuiaDelDia) a un lado, y las otras tres van en fila.
   - E. "Firmas tú." (oscuro): tres renglones.

   Textos: src/lib/comoFunciona/log.ts. Las réplicas van con TEMA_REPLICAS. Aquí
   nada es control: no hay botones ni enlaces. Las listas llevan role="list"
   (sin marcador, Safari con VoiceOver no las anuncia). Lo que es de pago lleva
   su nota: el dictado, lo que lee la IA de la foto (en la tarjeta y en tu nota;
   el plan gratis trae una prueba) y el PDF. */

const A = ACENTO.log;

/** Tarjeta oscura del sitio (las de planes): borde fino y degradado, sin desenfoque. */
const TARJETA: CSSProperties = { borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo };

/** Título de las piezas chicas: Orbitron de 15 px, como los pasos del sitio. */
const TITULO_CHICO = "font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90";

const ICONOS_FLUJO: readonly LucideIcon[] = [Camera, MessageCircleQuestion, TrendingUp, ClipboardList, PenLine];

const ICONOS_LISTAS: Record<(typeof LISTAS_FOTO)[number]["id"], LucideIcon> = { ia: Eye, tu: PencilLine };

const ICONOS_GUIA: Record<(typeof TARJETAS_GUIA)[number]["id"], LucideIcon> = {
    guia: CalendarDays,
    opciones: ListChecks,
    aviso: AlertCircle,
    pendiente: FilePen,
};

const ICONOS_FIRMA: Record<(typeof RENGLONES_FIRMA)[number]["id"], LucideIcon> = {
    dibujada: PenLine,
    pdf: FileDown,
    autografa: BookOpen,
};

export default function LogComoFunciona() {
    return (
        <>
            <BloqueFlujo />
            <BloqueFoto />
            <BloqueChat />
            <BloqueGuia />
            <BloqueFirma />
        </>
    );
}

/* ═══ A. De la foto a la hoja del día ═══ */

function BloqueFlujo() {
    const pasos: PasoFlujo[] = PASOS_FLUJO.map((paso, i) => ({ ...paso, icono: ICONOS_FLUJO[i] }));
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_FLUJO} />
            <PasosFlujo acento={A} pasos={pasos} className="mt-10 md:mt-12" />
            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mt-10 flex justify-center md:mt-12"
            >
                <p
                    className="inline-flex items-center gap-2.5 rounded-2xl border px-5 py-3 text-[15px] font-semibold leading-snug text-white/90 md:rounded-full"
                    style={{ borderColor: conAlfa(A, 0.35), background: conAlfa(A, 0.08) }}
                >
                    <CheckCircle2 size={17} strokeWidth={2.2} className="shrink-0" style={{ color: A }} aria-hidden="true" />
                    <span>{FRANJA_FLUJO}</span>
                </p>
            </motion.div>
        </div>
    );
}

/* ═══ B. Lee la foto. El avance lo dices tú ═══ */

function BloqueFoto() {
    return (
        <div className="mt-20 md:mt-28">
            {/* El título trae un salto después de "Lee la foto." (log.ts). Con pre-line, el renglón
                se parte ahí en todos los anchos, con o sin el balanceo del navegador. */}
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_FOTO} className="[&_h3]:whitespace-pre-line" />

            {/* Desde lg, la rejilla estira las dos columnas y la foto llena su celda (h-full): sus
                orillas de arriba y de abajo coinciden con las de las tarjetas de la derecha. El borde
                lo pinta el figure de FotoMuro. Debajo de lg, la foto y las tarjetas van del mismo
                ancho (max-w-xl, centradas). */}
            <div className="mx-auto mt-10 grid max-w-xl gap-5 md:mt-12 lg:max-w-none lg:grid-cols-2 lg:items-stretch lg:gap-8">
                <motion.div variants={fade} initial="hidden" whileInView="visible" viewport={VISTA_AMPLIA} className="min-w-0">
                    <FotoMuro acento={A} llamadas={LLAMADAS_FOTO} descripcion={DESCRIPCION_FOTO} className="h-full" />
                </motion.div>

                <div className="flex min-w-0 flex-col gap-5">
                    {/* El renglón como lo escribe la app en la tarjeta de la bitácora */}
                    <motion.div
                        custom={0}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="rounded-2xl border p-6"
                        style={TARJETA}
                    >
                        <IconoRedondo icono={ScanEye} />
                        <p className="mt-5 text-[15px] leading-relaxed text-white/80">
                            <span className="font-semibold" style={{ color: A }}>
                                {LECTURA_IA.etiqueta}:
                            </span>{" "}
                            {LECTURA_IA.texto}
                        </p>
                    </motion.div>

                    {/* Si la foto queda más alta, las dos listas crecen hasta su orilla de abajo */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grow">
                        {LISTAS_FOTO.map((lista, i) => (
                            <motion.div
                                key={lista.id}
                                custom={i + 1}
                                variants={cascada}
                                initial="hidden"
                                whileInView="visible"
                                viewport={VISTA}
                                className="flex min-w-0 flex-col rounded-2xl border p-6"
                                style={TARJETA}
                            >
                                <IconoRedondo icono={ICONOS_LISTAS[lista.id]} />
                                <h4 className={`mt-5 ${TITULO_CHICO}`}>{lista.titulo}</h4>
                                <ul role="list" className="mt-4 flex flex-col gap-2.5">
                                    {lista.puntos.map((punto) => (
                                        <li key={punto} className="flex gap-3 text-[14px] leading-relaxed text-white/70">
                                            <span
                                                aria-hidden="true"
                                                className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full"
                                                style={{ background: conAlfa(A, 0.75) }}
                                            />
                                            <span>{punto}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            <Notas textos={NOTAS_FOTO} className="mt-8" />
        </div>
    );
}

/* ═══ C. Te pregunta. Tú escoges ═══ */

function BloqueChat() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_CHAT} />

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA_AMPLIA}
                className="mt-10 md:mt-12"
            >
                <VentanaApp tema={TEMA_REPLICAS} titulo={VENTANA_CHAT.titulo} descripcion={VENTANA_CHAT.descripcion}>
                    <ol role="list" className="grid gap-4 lg:grid-cols-3 lg:items-start">
                        {TARJETAS_DEL_CHAT.map((tarjeta) => (
                            <li key={tarjeta.titulo} className="mx-auto w-full min-w-0 max-w-xl lg:max-w-none">
                                <TarjetaPregunta {...tarjeta} />
                            </li>
                        ))}
                    </ol>
                </VentanaApp>
            </motion.div>

            {/* Las tres tarjetas son las de un plan de pago: abajo, qué cambia en el plan gratis */}
            <Notas textos={[NOTA_CHAT_PLAN_GRATIS]} className="mt-6" />
        </div>
    );
}

/* ═══ D. Siempre sabes qué sigue ═══ */

function BloqueGuia() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_GUIA} />

            {/* Desde md, la guía del día va a todo el renglón, con su réplica a un lado del texto, y
                las otras tres tarjetas van en fila: ninguna se estira al alto de la réplica. Debajo
                de md, todo en columna. */}
            <ul role="list" className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
                {TARJETAS_GUIA.map((tarjeta, i) => {
                    const conReplica = tarjeta.id === "guia";
                    return (
                        <motion.li
                            key={tarjeta.id}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className={`min-w-0 rounded-2xl border p-5 md:p-6 ${
                                conReplica ? "md:col-span-3 md:grid md:grid-cols-2 md:items-center md:gap-8" : ""
                            }`}
                            style={TARJETA}
                        >
                            <div className="min-w-0">
                                <IconoRedondo icono={ICONOS_GUIA[tarjeta.id]} />
                                <h4 className={`mt-5 ${TITULO_CHICO}`}>{tarjeta.titulo}</h4>
                                <p className="mt-3 text-[14px] leading-relaxed text-white/65">{tarjeta.texto}</p>
                            </div>
                            {conReplica && (
                                <VentanaApp tema={TEMA_REPLICAS} descripcion={DESCRIPCION_GUIA} className="mt-5 md:mt-0" sinRelleno>
                                    <div className="p-2.5 sm:p-3">
                                        <GuiaDelDia linea={LINEA_GUIA} />
                                    </div>
                                </VentanaApp>
                            )}
                        </motion.li>
                    );
                })}
            </ul>
        </div>
    );
}

/* ═══ E. Firmas tú ═══ */

function BloqueFirma() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_FIRMA} />

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA_AMPLIA}
                className="mx-auto mt-10 max-w-3xl rounded-2xl border px-5 py-1 md:mt-12 md:px-8 md:py-2"
                style={TARJETA}
            >
                <ul role="list" className="divide-y divide-white/[0.06]">
                    {RENGLONES_FIRMA.map((renglon) => (
                        <li key={renglon.id} className="flex gap-4 py-5 md:gap-5">
                            <IconoRedondo icono={ICONOS_FIRMA[renglon.id]} />
                            <div className="min-w-0 pt-2">
                                <p className="text-[15px] leading-relaxed text-white/75">{renglon.texto}</p>
                                {renglon.nota && (
                                    <Nota acento={A} className="mt-2">
                                        {renglon.nota}
                                    </Nota>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </motion.div>
        </div>
    );
}

/* ═══ Piezas chicas ═══ */

function IconoRedondo({ icono: Icono }: { icono: LucideIcon }) {
    return (
        <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{ background: conAlfa(A, 0.08), border: `1px solid ${conAlfa(A, 0.21)}` }}
        >
            <Icono size={16} strokeWidth={2.2} style={{ color: A }} aria-hidden="true" />
        </span>
    );
}

function Notas({ textos, className = "" }: { textos: readonly string[]; className?: string }) {
    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            {textos.map((texto) => (
                <Nota key={texto} acento={A} centrada>
                    {texto}
                </Nota>
            ))}
        </div>
    );
}
