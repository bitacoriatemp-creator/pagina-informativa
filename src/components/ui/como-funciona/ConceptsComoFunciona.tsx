"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
    Calculator,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    FileUp,
    Pencil,
    SlidersHorizontal,
    Sparkles,
    type LucideIcon,
} from "lucide-react";
import {
    CABECERA_DATOS,
    CABECERA_MURO,
    CABECERA_ORIGEN,
    CAPTION_DESGLOSE,
    CAPTION_RENGLON,
    COLUMNAS_DATOS,
    CUENTA_CANTIDAD,
    CUENTA_IMPORTE,
    DESGLOSE_MURO,
    DIBUJO_TOTAL,
    LEYENDA_EJEMPLO,
    NOTAS_DATOS,
    NOTAS_MURO,
    ORIGEN_DEL_MURO,
    ORIGENES_PRECIO,
    PARTES_MURO,
    PIE_CANTIDAD,
    RENGLON_MURO,
    TARJETA_APROBAR,
    TARJETA_SUBES,
    VENTANA_DESGLOSE,
    VENTANA_ORIGEN,
    VENTANA_RENGLON,
    type TerminoCuenta,
} from "@/lib/comoFunciona/concepts";
import CabeceraBloque from "./piezas/CabeceraBloque";
import DesglosePrecio, { EtiquetaOrigen } from "./piezas/DesglosePrecio";
import Nota from "./piezas/Nota";
import RenglonCatalogo from "./piezas/RenglonCatalogo";
import { useTemaApp } from "./piezas/TemaApp";
import TresColumnas from "./piezas/TresColumnas";
import VentanaApp from "./piezas/VentanaApp";
import { ACENTO, TARJETA_SITIO, TEMA_APP, TEMA_REPLICAS, conAlfa } from "./piezas/tokens";
import { CURVA, cascada, fade, VISTA, VISTA_AMPLIA } from "./piezas/movimiento";

/* Smart Concepts, "cómo funciona": bloques A, B y C (plan 8.1, 2026-11-29).
   Se monta en SmartConceptsSection después de las tres ventajas y de la base
   de precios de Luis, que se queda en su lugar de main (revisión de la
   parada 1, B1-3).

   - A. "De tus datos a tu catálogo." (oscuro): TresColumnas y dos notas.
   - B. "Así se arma el precio de un muro." (réplicas y fichas oscuras): cinco
     partes numeradas con los números del ejemplo 7.1.
   - C. "Cada precio te dice de dónde viene." (réplica y oscuro): las cinco
     etiquetas de origen de la app y dos tarjetas.

   Textos y números: src/lib/comoFunciona/concepts.ts (las cifras ya salen
   escritas con formato.ts). Las réplicas van con TEMA_REPLICAS. Las listas
   llevan role="list" (sin marcador, Safari con VoiceOver no las anuncia). */

const A = ACENTO.concepts;

/** Tarjeta oscura del sitio (las de planes): borde fino, degradado y sin desenfoque. */
const TARJETA: CSSProperties = { borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo };

/** Semáforo de la app en su tema oscuro: --chat-ok-ink, --chat-warn-ink y --chat-danger-ink (red-300). */
const COLOR_SEMAFORO: Record<string, string> = {
    verde: TEMA_APP.oscuro.okTinta,
    ambar: TEMA_APP.oscuro.avisoTinta,
    rojo: TEMA_APP.oscuro.peligro,
};

const ICONOS_DATOS: LucideIcon[] = [SlidersHorizontal, Sparkles, FileSpreadsheet];

/** Título de las piezas chicas: Orbitron de 15 px, como los pasos del sitio. */
const TITULO_CHICO = "font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90";

export default function ConceptsComoFunciona() {
    return (
        <>
            <BloqueDatos />
            <BloqueMuro />
            <BloqueOrigen />
        </>
    );
}

/* ═══ A. De tus datos a tu catálogo ═══ */

function BloqueDatos() {
    const columnas = COLUMNAS_DATOS.map((columna, i) => ({ ...columna, icono: ICONOS_DATOS[i] }));
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_DATOS} />
            <TresColumnas acento={A} columnas={columnas} className="mt-10 md:mt-12" />
            <Notas textos={NOTAS_DATOS} className="mt-8" />
        </div>
    );
}

/* ═══ B. Así se arma el precio de un muro ═══ */

function BloqueMuro() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_MURO} />
            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mt-8 flex justify-center"
            >
                <Nota variante="etiqueta" acento={A} icono={Calculator}>
                    {LEYENDA_EJEMPLO}
                </Nota>
            </motion.div>

            <ol role="list" className="mt-10 md:mt-12">
                {PARTES_MURO.map((parte, i) => (
                    <Parte
                        key={parte.id}
                        numero={String(i + 1).padStart(2, "0")}
                        ultima={i === PARTES_MURO.length - 1}
                        titulo={parte.titulo}
                        texto={parte.texto}
                    >
                        <DibujoDeParte id={parte.id} />
                    </Parte>
                ))}
            </ol>

            <Notas textos={NOTAS_MURO} className="mt-12 md:mt-14" />
        </div>
    );
}

/** Una parte numerada: desde md, el número en un riel con una línea que baja a la siguiente. */
function Parte({
    numero,
    ultima,
    titulo,
    texto,
    children,
}: {
    numero: string;
    ultima: boolean;
    titulo: string;
    texto: string;
    children: ReactNode;
}) {
    const colorNumero = conAlfa(A, 0.8);
    return (
        <motion.li
            variants={fade}
            initial="hidden"
            whileInView="visible"
            viewport={VISTA_AMPLIA}
            className={`md:grid md:grid-cols-[3rem_minmax(0,1fr)] md:gap-x-6 ${ultima ? "" : "pb-14 md:pb-16"}`}
        >
            <div className="hidden md:flex md:flex-col md:items-center">
                <span aria-hidden="true" className="pt-0.5 font-mono text-[12px] tracking-[0.18em]" style={{ color: colorNumero }}>
                    {numero}
                </span>
                {!ultima && (
                    <span
                        aria-hidden="true"
                        className="mt-3 w-px flex-1"
                        style={{ background: `linear-gradient(180deg, ${conAlfa(A, 0.35)} 0%, ${conAlfa(A, 0.05)} 100%)` }}
                    />
                )}
            </div>
            <div className="min-w-0">
                <h4 className={`flex items-baseline gap-3 ${TITULO_CHICO}`}>
                    <span aria-hidden="true" className="font-mono text-[12px] font-normal tracking-[0.18em] md:hidden" style={{ color: colorNumero }}>
                        {numero}
                    </span>
                    {titulo}
                </h4>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/60">{texto}</p>
                <div className="mt-6">{children}</div>
            </div>
        </motion.li>
    );
}

function DibujoDeParte({ id }: { id: (typeof PARTES_MURO)[number]["id"] }) {
    switch (id) {
        case "renglon":
            return (
                <VentanaApp
                    tema={TEMA_REPLICAS}
                    titulo={VENTANA_RENGLON.titulo}
                    descripcion={VENTANA_RENGLON.descripcion}
                    className="max-w-3xl"
                    sinRelleno
                >
                    <RenglonCatalogo concepto={RENGLON_MURO} caption={CAPTION_RENGLON} />
                </VentanaApp>
            );
        case "cantidad":
            return <FichaCuenta terminos={CUENTA_CANTIDAD} pie={PIE_CANTIDAD} />;
        case "precio":
            return (
                <VentanaApp
                    tema={TEMA_REPLICAS}
                    titulo={VENTANA_DESGLOSE.titulo}
                    descripcion={VENTANA_DESGLOSE.descripcion}
                    className="max-w-3xl"
                >
                    <DesglosePrecio grupos={DESGLOSE_MURO} caption={CAPTION_DESGLOSE} origen={ORIGEN_DEL_MURO} />
                </VentanaApp>
            );
        case "importe":
            return <FichaCuenta terminos={CUENTA_IMPORTE} />;
        case "total":
            return <DibujoRango />;
        default:
            return null;
    }
}

/** Ficha oscura con una cuenta escrita: cada término con su signo, su valor y su rótulo. */
function FichaCuenta({ terminos, pie }: { terminos: TerminoCuenta[]; pie?: string }) {
    return (
        <div className="max-w-2xl rounded-2xl border p-5 md:p-6" style={TARJETA}>
            <p className="flex flex-wrap items-start gap-x-5 gap-y-4">
                {terminos.map((t) => (
                    <span key={`${t.signo ?? ""}${t.valor}`} className="inline-flex items-start gap-3">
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
            {pie && (
                <p className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-4 text-[13px] text-white/65">
                    <Pencil size={14} strokeWidth={2} className="shrink-0" style={{ color: A }} aria-hidden="true" />
                    {pie}
                </p>
            )}
        </div>
    );
}

/** Parte 5: el total contra el rango típico por m². Sin cifras, a propósito. */
function DibujoRango() {
    const reducir = useReducedMotion();
    return (
        <div className="max-w-2xl rounded-2xl border p-5 md:p-6" style={TARJETA}>
            <div role="img" aria-label={DIBUJO_TOTAL.descripcion} className="relative h-[124px]">
                {/* La línea del costo por m² */}
                <span aria-hidden="true" className="absolute inset-x-0 top-[78px] h-px bg-white/15" />
                {/* La banda del rango típico y su rótulo */}
                <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={VISTA}
                    transition={{ duration: 0.6, ease: CURVA }}
                    className="absolute left-[14%] right-[14%] top-[62px] h-8 rounded-lg border sm:left-[24%] sm:right-[24%]"
                    style={{ borderColor: conAlfa(A, 0.45), background: conAlfa(A, 0.12) }}
                />
                <span
                    aria-hidden="true"
                    className="absolute left-[14%] right-[14%] top-[102px] text-center text-[12px] font-medium sm:left-[24%] sm:right-[24%]"
                    style={{ color: conAlfa(A, 0.9) }}
                >
                    {DIBUJO_TOTAL.banda}
                </span>
                {/* La marca de tu catálogo: en el ejemplo cae dentro de la banda */}
                <span aria-hidden="true" className="absolute left-[56%] top-0 -translate-x-1/2">
                    <motion.span
                        initial={{ opacity: 0, y: -10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VISTA}
                        transition={{ duration: 0.5, delay: reducir ? 0 : 0.3, ease: CURVA }}
                        className="flex flex-col items-center"
                    >
                        <span className="whitespace-nowrap text-[12px] font-semibold leading-4 text-white/90">{DIBUJO_TOTAL.marca}</span>
                        <span className="mt-1 h-[54px] w-px bg-white/80" />
                        <span className="h-2 w-2 rounded-full bg-white" style={{ boxShadow: `0 0 0 3px ${conAlfa(A, 0.35)}` }} />
                    </motion.span>
                </span>
            </div>
        </div>
    );
}

/* ═══ C. Cada precio te dice de dónde viene ═══ */

function BloqueOrigen() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_ORIGEN} />

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA_AMPLIA}
                className="mx-auto mt-10 max-w-3xl md:mt-12"
            >
                <VentanaApp tema={TEMA_REPLICAS} titulo={VENTANA_ORIGEN.titulo} descripcion={VENTANA_ORIGEN.descripcion}>
                    <ListaOrigenes />
                </VentanaApp>
            </motion.div>

            <div className="mx-auto mt-5 grid max-w-3xl gap-4 md:grid-cols-2 md:items-start md:gap-5">
                <motion.div
                    custom={0}
                    variants={cascada}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA}
                    className="flex flex-col rounded-2xl border p-6"
                    style={TARJETA}
                >
                    <IconoRedondo icono={FileUp} />
                    <h4 className={`mt-5 ${TITULO_CHICO}`}>{TARJETA_SUBES.titulo}</h4>
                    <p className="mt-3 text-[14px] leading-relaxed text-white/65">{TARJETA_SUBES.texto}</p>
                    <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/55">
                        {TARJETA_SUBES.rotuloSemaforo}
                    </p>
                    <ul role="list" className="mt-2 flex flex-col divide-y divide-white/[0.06]">
                        {TARJETA_SUBES.semaforo.map((s) => (
                            <li key={s.color} className="flex items-center gap-3 py-2.5 text-[14px]">
                                <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ background: COLOR_SEMAFORO[s.color] }}
                                />
                                <span className="font-semibold text-white/85">{s.rotulo}</span>
                                <span className="text-white/60">{s.texto}</span>
                            </li>
                        ))}
                    </ul>
                    <Nota acento={A} className="mt-auto pt-5">
                        {TARJETA_SUBES.nota}
                    </Nota>
                </motion.div>

                <motion.div
                    custom={1}
                    variants={cascada}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA}
                    className="flex flex-col rounded-2xl border p-6"
                    style={TARJETA}
                >
                    <IconoRedondo icono={ClipboardCheck} />
                    <h4 className={`mt-5 ${TITULO_CHICO}`}>{TARJETA_APROBAR.titulo}</h4>
                    <p className="mt-3 text-[14px] leading-relaxed text-white/65">{TARJETA_APROBAR.texto}</p>
                    <Nota acento={A} icono={FileText} className="pt-5">
                        {TARJETA_APROBAR.nota}
                    </Nota>
                </motion.div>
            </div>
        </div>
    );
}

/** Lista de orígenes: la etiqueta como la pinta la app y, al lado, lo que quiere decir (texto de esta página). */
function ListaOrigenes() {
    const p = TEMA_APP[useTemaApp()];
    return (
        <ul role="list" className="overflow-hidden rounded-xl border" style={{ borderColor: p.borde, background: p.tarjeta }}>
            {ORIGENES_PRECIO.map((origen, i) => (
                <li
                    key={origen.etiqueta}
                    className="px-4 py-3 md:grid md:grid-cols-[17.5rem_minmax(0,1fr)] md:items-center md:gap-6 md:px-5"
                    style={i > 0 ? { borderTop: `1px solid ${p.bordeSuave}` } : undefined}
                >
                    <div>
                        <EtiquetaOrigen texto={origen.etiqueta} aviso={origen.aviso} />
                    </div>
                    <p className="mt-1.5 text-[13px] leading-snug md:mt-0" style={{ color: p.tinta3 }}>
                        {origen.explicacion}
                    </p>
                </li>
            ))}
        </ul>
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

function Notas({ textos, className = "" }: { textos: string[]; className?: string }) {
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
