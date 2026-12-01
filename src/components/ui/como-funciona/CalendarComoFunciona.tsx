"use client";

import { useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
    CalendarDays,
    CalendarOff,
    Clock,
    CloudRain,
    Gauge,
    MessageSquare,
    PencilLine,
    ShieldCheck,
    Sparkles,
    type LucideIcon,
} from "lucide-react";
import type { TerminoCuenta } from "@/lib/comoFunciona/concepts";
import {
    CABECERA_CAMBIOS,
    CABECERA_DURACION,
    CABECERA_ORIGINAL,
    CABECERA_PREGUNTAS,
    COLUMNAS_CAMBIOS,
    CONMUTADOR,
    EJE_DURACION,
    EJE_ORIGINAL_REAL,
    FICHAS_DURACION,
    FILAS_DURACION,
    FILAS_ORIGINAL,
    FILAS_RETRASO,
    FRANJA_AVANCE,
    FRASE_RETRASO,
    FRASES_PREGUNTAS,
    GANTT_DURACION,
    GANTT_ORIGINAL_REAL,
    LLAMADA_DALA,
    LLAMADA_TERMINADAS,
    LLAMADAS_DURACION,
    MENSAJE_RETRASO,
    NOTA_CAMBIOS,
    NOTA_DURACION,
    NOTA_ORIGINAL,
    NOTA_REPORTE_IA,
    PIE_GANTT,
    RESPUESTA_RETRASO,
    TARJETA_DIA_SIN_TRABAJO,
    TARJETA_RETRASO,
    VARIACION,
    VENTANA_CHAT,
    VENTANA_CONFIGURAR,
    type VistaGantt,
} from "@/lib/comoFunciona/calendar";
import CabeceraBloque from "./piezas/CabeceraBloque";
import ConfigurarCronograma from "./piezas/ConfigurarCronograma";
import GanttApp, { MuestraGantt } from "./piezas/GanttApp";
import MensajeChat from "./piezas/MensajeChat";
import Nota from "./piezas/Nota";
import { useTemaApp } from "./piezas/TemaApp";
import TarjetaPregunta from "./piezas/TarjetaPregunta";
import VentanaApp from "./piezas/VentanaApp";
import { ACENTO, TARJETA_SITIO, TEMA_APP, TEMA_REPLICAS, conAlfa } from "./piezas/tokens";
import { cascada, fade, VISTA, VISTA_AMPLIA } from "./piezas/movimiento";

/* Smart Calendar, "cómo funciona": bloques A a D (plan 8.3, 2026-11-29). Se monta
   en CronogramaSection después de las tres ventajas, dentro de su contenedor
   max-w-5xl; cada bloque va separado con mt-20 md:mt-28.

   - A. "Primero te pregunta cómo trabajas." (réplica): la ventana Configurar
     cronograma de la app y tres frases al lado.
   - B. "De tus cantidades a tus días." (oscuro, con una réplica): dos cuentas
     de duración, el Gantt de la app en claro (GanttApp) con la barda del
     ejemplo 7.2, sus partidas y sus flechas, y cuatro llamadas.
   - C. "El original se queda. El real se mueve con la obra." (oscuro, con
     réplicas): la conversación del retraso en su orden real; el conmutador
     "Programa original" / "Después del retraso" (el único control de verdad de
     esta página) con el Gantt de la app, donde después del retraso lo ya
     terminado va en verde; la frase y el panel Control de Variación. Al
     conmutar, nada arriba de las barras cambia de alto: solo se recorren de lado.
   - D. "A mano en borrador. Por el chat cuando ya está en obra." (oscuro): dos
     columnas, una nota y la franja de la cuenta de avance, con la nota de que
     el reporte con IA es de pago.

   Textos, fechas y números: src/lib/comoFunciona/calendar.ts (las fechas salen
   de su cuenta, no se teclean). Las réplicas van con TEMA_REPLICAS. Las listas
   llevan role="list" (sin marcador, Safari con VoiceOver no las anuncia). Sin
   año, sin línea de "hoy" y sin "Simular" ni "Fecha de entrega" (plan 7.2 y 8.3). */

const A = ACENTO.calendar;

/** Tarjeta oscura del sitio (las de planes): borde fino y degradado, sin desenfoque. */
const TARJETA: CSSProperties = { borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo };

/** Título de las piezas chicas: Orbitron de 15 px, como los pasos del sitio. */
const TITULO_CHICO = "font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90";

/** Rótulo chico en mayúsculas (el de "Semáforo" en Smart Concepts). */
const ROTULO = "text-[12px] font-semibold uppercase tracking-[0.2em]";

export default function CalendarComoFunciona() {
    return (
        <>
            <BloquePreguntas />
            <BloqueDuracion />
            <BloqueOriginalReal />
            <BloqueCambios />
        </>
    );
}

/* ═══ A. Primero te pregunta cómo trabajas ═══ */

const ICONOS_PREGUNTAS: LucideIcon[] = [CalendarDays, Clock, CalendarOff];

function BloquePreguntas() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_PREGUNTAS} />

            {/* Desde lg, cada frase va junto a la parte de la ventana que explica: la lista se estira al
                alto de la ventana y reparte las tarjetas de arriba abajo. El relleno sale de las alturas de
                la réplica, iguales a 1024 y a 1440: la ventana mide unos 938 px y sus tres grupos van de
                118 a 209, de 250 a 500 y de 541 a 822 px desde su borde de arriba. Con 112 arriba y 240
                abajo, cada tarjeta queda frente a su grupo, a 30 px o menos de su centro (con 96 y 96,
                la segunda y la tercera quedaban unos 95 y 115 px más abajo). Abajo de lg, las tarjetas
                van debajo de la ventana. */}
            <div className="mt-10 grid gap-8 md:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-stretch lg:gap-10">
                <motion.div variants={fade} initial="hidden" whileInView="visible" viewport={VISTA_AMPLIA} className="min-w-0">
                    <VentanaApp tema={TEMA_REPLICAS} descripcion={VENTANA_CONFIGURAR.descripcion}>
                        <ConfigurarCronograma className="mx-auto max-w-lg" />
                    </VentanaApp>
                </motion.div>

                <ul role="list" className="flex flex-col gap-4 lg:h-full lg:justify-between lg:pb-60 lg:pt-28">
                    {FRASES_PREGUNTAS.map((frase, i) => (
                        <motion.li
                            key={frase.titulo}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className="flex items-start gap-4 rounded-2xl border p-5"
                            style={TARJETA}
                        >
                            <IconoRedondo icono={ICONOS_PREGUNTAS[i] ?? CalendarDays} />
                            <p className="text-[15px] leading-relaxed text-white/65">
                                <span className="font-semibold text-white/90">{frase.titulo}:</span> {frase.texto}
                            </p>
                        </motion.li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

/* ═══ B. De tus cantidades a tus días ═══ */

function BloqueDuracion() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_DURACION} />

            <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5">
                {FICHAS_DURACION.map((ficha, i) => (
                    <motion.div
                        key={ficha.actividad}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="min-w-0 rounded-2xl border p-5 md:p-6"
                        style={TARJETA}
                    >
                        <p className={`${ROTULO} text-white/55`}>{ficha.actividad}</p>
                        <Cuenta terminos={ficha.terminos} className="mt-4" />
                    </motion.div>
                ))}
            </div>

            {/* El Gantt de la app en claro, a todo lo ancho: GanttApp cuenta con eso para saber qué
                cabe escrito en cada barra y cada cuántos días va el número en la regla. */}
            <motion.div variants={fade} initial="hidden" whileInView="visible" viewport={VISTA_AMPLIA} className="mt-5 min-w-0">
                <VentanaApp tema={TEMA_REPLICAS} descripcion={GANTT_DURACION.descripcion} sinRelleno>
                    <GanttApp
                        filas={FILAS_DURACION}
                        eje={EJE_DURACION}
                        pie={PIE_GANTT.borrador}
                        leyenda={["critica", "holgura", "partida", "domingo"]}
                    />
                </VentanaApp>
            </motion.div>

            <ul role="list" className="mt-5 grid gap-3 md:grid-cols-2 md:gap-5">
                {LLAMADAS_DURACION.map((llamada) => (
                    <li key={llamada.texto} className="flex items-start gap-3 text-[14px] leading-relaxed text-white/70">
                        <MuestraGantt tipo={llamada.tipo} tema={TEMA_REPLICAS} className="mt-1" />
                        {llamada.texto}
                    </li>
                ))}
            </ul>

            <Nota acento={A} centrada className="mt-8">
                {NOTA_DURACION}
            </Nota>
        </div>
    );
}

/** Una cuenta escrita: cada término con su signo, su valor y su rótulo; el resultado en el color del módulo. */
function Cuenta({ terminos, className = "" }: { terminos: TerminoCuenta[]; className?: string }) {
    return (
        <p className={`flex flex-wrap items-start gap-x-5 gap-y-4 ${className}`}>
            {terminos.map((t) => (
                <span key={`${t.signo ?? ""}${t.valor}${t.unidad ?? ""}`} className="inline-flex items-start gap-3">
                    {t.signo && <span className="pt-0.5 font-sans text-[18px] leading-none text-white/55">{t.signo}</span>}
                    <span className="flex flex-col">
                        <span className="whitespace-nowrap leading-none">
                            <span
                                className="font-display text-[20px] font-extrabold tabular-nums md:text-[22px]"
                                style={{
                                    color: t.resultado ? A : "rgba(255,255,255,0.9)",
                                    textShadow: t.resultado ? `0 0 24px ${conAlfa(A, 0.25)}` : undefined,
                                }}
                            >
                                {t.valor}
                            </span>
                            {t.unidad && (
                                <>
                                    {" "}
                                    <span className="font-sans text-[15px] font-semibold text-white/75">{t.unidad}</span>
                                </>
                            )}
                        </span>
                        {t.rotulo && <span className="mt-2 text-[12px] leading-snug text-white/55">{t.rotulo}</span>}
                    </span>
                </span>
            ))}
        </p>
    );
}

/* ═══ C. El original se queda. El real se mueve con la obra ═══ */

function BloqueOriginalReal() {
    const [vista, setVista] = useState<VistaGantt>("original");
    const filas = vista === "original" ? FILAS_ORIGINAL : FILAS_RETRASO;

    return (
        <div className="mt-20 md:mt-28">
            {/* El título lleva un salto después de «El original se queda.» (como el bloque B de Smart Log): así
                «EL» no se queda colgado. Desde lg esta cabecera mide 768 px (lg:max-w-3xl): la segunda frase, unos
                697 px a 36 px, cabe en un renglón con la parte en azul entera; a 768 ya cabe con la caja normal.
                En el teléfono no cabe (unos 340 px en 327) y queda «EL REAL SE MUEVE / CON LA OBRA.». */}
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_ORIGINAL} className="[&_h3]:whitespace-pre-line lg:max-w-3xl" />

            {/* En celular: la conversación, el Gantt, la frase y Variación, en ese orden (el del DOM). Desde
                lg: la conversación a la izquierda y, a su derecha, la frase y Variación; abajo, el Gantt a todo
                lo ancho, como el del bloque B. En una columna de 7/12 la tabla de la réplica dejaba la línea de
                tiempo en unos 10 px por día. */}
            <div className="mt-10 grid gap-6 md:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA_AMPLIA}
                    className="min-w-0 lg:col-start-1 lg:row-start-1"
                >
                    <VentanaApp tema={TEMA_REPLICAS} descripcion={VENTANA_CHAT.descripcion}>
                        <div className="flex flex-col gap-5">
                            <MensajeChat de="persona" texto={MENSAJE_RETRASO} />
                            <MensajeChat de="bitacoria" texto={RESPUESTA_RETRASO}>
                                <TarjetaPregunta {...TARJETA_RETRASO} />
                            </MensajeChat>
                        </div>
                    </VentanaApp>
                </motion.div>

                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA_AMPLIA}
                    className="min-w-0 lg:col-span-2 lg:row-start-2"
                >
                    {/* El conmutador es control: va fuera de la ventana, que es réplica. */}
                    <Conmutador vista={vista} alCambiar={setVista} />
                    {/* Las barras se recorren con `layout`, que mide su caja en la página: si algo de
                        arriba cambiara de alto al conmutar, animarían también ese salto y parecerían caer
                        de otra fila. Por eso la línea de estado guarda el alto del más largo de sus dos
                        textos (las copias invisibles van en la misma celda de la rejilla), las filas de la
                        réplica miden lo mismo en las dos vistas y el pie, abajo, guarda el lugar de
                        "Completada" y "Programa original" mientras no se ven. */}
                    <div className="mt-3 grid text-[13px] leading-relaxed">
                        {CONMUTADOR.opciones.map((opcion) => (
                            <p key={opcion.id} aria-hidden="true" className="invisible col-start-1 row-start-1">
                                {CONMUTADOR.estado[opcion.id]}
                            </p>
                        ))}
                        <p role="status" aria-live="polite" className="col-start-1 row-start-1 text-white/70">
                            {CONMUTADOR.estado[vista]}
                        </p>
                    </div>
                    <VentanaApp className="mt-5" tema={TEMA_REPLICAS} descripcion={GANTT_ORIGINAL_REAL.descripcion} sinRelleno>
                        <GanttApp
                            filas={filas}
                            eje={EJE_ORIGINAL_REAL}
                            pie={PIE_GANTT.aprobado}
                            leyenda={["critica", "holgura", "partida", "completada", "domingo", "original"]}
                            leyendaOculta={vista === "original" ? ["completada", "original"] : []}
                            animarCambios
                            vista={vista}
                        />
                    </VentanaApp>
                    <ul role="list" className="mt-5 grid gap-3 md:grid-cols-2 md:gap-5">
                        <li className="flex items-start gap-3 text-[14px] leading-relaxed text-white/70">
                            <MuestraGantt tipo="completada" tema={TEMA_REPLICAS} className="mt-1" />
                            {LLAMADA_TERMINADAS}
                        </li>
                        <li className="flex items-start gap-3 text-[14px] leading-relaxed text-white/70">
                            <MuestraGantt tipo="holgura" tema={TEMA_REPLICAS} className="mt-1" />
                            {LLAMADA_DALA}
                        </li>
                    </ul>
                </motion.div>

                {/* Fuera de la burbuja: la frase y lo que se lee en Variación con el sí. */}
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA}
                    className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-1 lg:self-center"
                >
                    <p className="text-[15px] leading-relaxed text-white/70">{FRASE_RETRASO}</p>
                    <VentanaApp tema={TEMA_REPLICAS} titulo={VARIACION.titulo} descripcion={VARIACION.descripcion}>
                        <LineasVariacion />
                    </VentanaApp>
                </motion.div>
            </div>

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mx-auto mt-10 flex max-w-2xl items-start gap-4 rounded-2xl border p-5 md:mt-12 md:p-6"
                style={TARJETA}
            >
                <IconoRedondo icono={CloudRain} />
                <div className="min-w-0">
                    <h4 className={TITULO_CHICO}>{TARJETA_DIA_SIN_TRABAJO.titulo}</h4>
                    <p className="mt-2 text-[14px] leading-relaxed text-white/65">{TARJETA_DIA_SIN_TRABAJO.texto}</p>
                </div>
            </motion.div>

            <Nota acento={A} icono={ShieldCheck} centrada className="mt-6">
                {NOTA_ORIGINAL}
            </Nota>
        </div>
    );
}

/**
 * Dentro de la ventana Control de Variación (réplica del panel, VarianceControlRoom.tsx): la tarjeta
 * "Ruta crítica" con el renglón de la entrega (:1066-1110) y el renglón del plan de la tarjeta de salud
 * (:241-255 y :725-730). En la app el panel abre con la salud y la tarjeta trae, arriba de la entrega,
 * los días de atraso en lo que no puede esperar: dependen del día de corte y no se dibujan. La entrega
 * va más grande que en la app (10 px) y en la tinta entera, porque es lo que cuenta este bloque; el plan,
 * en la tinta apagada, como en la app.
 */
function LineasVariacion() {
    const p = TEMA_APP[useTemaApp()];
    return (
        <div className="flex flex-col gap-3">
            <div className="rounded-xl border p-4" style={{ borderColor: p.bordeSuave, background: p.hover }}>
                <p className="text-[12px] leading-snug" style={{ color: p.tinta3 }}>
                    {VARIACION.tarjeta}
                </p>
                <p className="mt-1 text-[15px] font-medium leading-relaxed" style={{ color: p.tinta }}>
                    {VARIACION.entrega}
                </p>
            </div>
            <p className="text-[13px] leading-snug" style={{ color: p.tinta3 }}>
                {VARIACION.movidas}
            </p>
        </div>
    );
}

/**
 * El conmutador "Programa original" / "Después del retraso": un control de verdad, con el
 * estilo del de Mensual y Anual de los planes (PlanesSection.tsx: contorno fino y la opción
 * activa en crema, con la pastilla que viaja por layoutId). Botones con aria-pressed y 44 px
 * de alto; en celular los dos ocupan el ancho y el texto puede ir en dos renglones.
 */
function Conmutador({ vista, alCambiar }: { vista: VistaGantt; alCambiar: (vista: VistaGantt) => void }) {
    const reducir = useReducedMotion();
    return (
        <div
            role="group"
            aria-label={CONMUTADOR.etiqueta}
            className="relative grid w-full grid-cols-2 rounded-xl p-1 font-sans sm:inline-grid sm:w-auto"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(245,240,232,0.12)" }}
        >
            {CONMUTADOR.opciones.map((opcion) => {
                const activa = vista === opcion.id;
                return (
                    <button
                        key={opcion.id}
                        type="button"
                        aria-pressed={activa}
                        onClick={() => alCambiar(opcion.id)}
                        className={`relative flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-center text-[14px] font-semibold leading-tight outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#c39767]/60 sm:whitespace-nowrap sm:px-6 ${
                            activa ? "text-[#1a120c]" : "text-white/55 hover:text-white/85"
                        }`}
                    >
                        {activa && (
                            <motion.span
                                layoutId="calendar-conmutador"
                                className="absolute inset-0 rounded-lg"
                                style={{ background: "#f5f0e8" }}
                                transition={reducir ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 30 }}
                            />
                        )}
                        <span className="relative z-10">{opcion.texto}</span>
                    </button>
                );
            })}
        </div>
    );
}

/* ═══ D. A mano en borrador. Por el chat cuando ya está en obra ═══ */

const ICONOS_CAMBIOS: LucideIcon[] = [PencilLine, MessageSquare];

function BloqueCambios() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_CAMBIOS} />

            <ul role="list" className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5">
                {COLUMNAS_CAMBIOS.map((columna, i) => (
                    <motion.li
                        key={columna.titulo}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="flex min-w-0 flex-col rounded-2xl border p-6"
                        style={TARJETA}
                    >
                        <IconoRedondo icono={ICONOS_CAMBIOS[i] ?? PencilLine} />
                        <h4 className={`mt-5 ${TITULO_CHICO}`}>{columna.titulo}</h4>
                        <p className="mt-3 text-[14px] leading-relaxed text-white/65">{columna.texto}</p>
                    </motion.li>
                ))}
            </ul>

            <Nota acento={A} icono={Sparkles} centrada className="mt-6">
                {NOTA_CAMBIOS}
            </Nota>

            {/* La franja, con el mismo trazo que la de Smart Log ("Nada entra a tu hoja del día sin tu sí.")
                y el mismo texto que la de Smart BIM; abajo, que el reporte con IA es de pago. */}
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
                    <Gauge size={17} strokeWidth={2.2} className="shrink-0" style={{ color: A }} aria-hidden="true" />
                    <span>{FRANJA_AVANCE}</span>
                </p>
            </motion.div>

            <Nota acento={A} centrada className="mt-4">
                {NOTA_REPORTE_IA}
            </Nota>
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
