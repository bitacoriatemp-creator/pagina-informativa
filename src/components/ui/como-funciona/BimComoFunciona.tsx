"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import {
    Book,
    Calculator,
    Calendar,
    Camera,
    CircleSlash,
    FileText,
    Gauge,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import {
    AVANCE_MURO,
    CABECERA_AVANCE,
    CABECERA_LIMITES,
    CAPTION_RENGLON_BIM,
    CUENTA_EJECUTADO,
    ESTACIONES,
    ETIQUETA_BARRA_AVANCE,
    ETIQUETA_ISLA_BIM,
    FILA_CRONOGRAMA,
    FLECHAS_BIM,
    FRANJA_UNA_CUENTA,
    GUIA_DEL_DIA,
    LEYENDA_EJEMPLO_BIM,
    LIMITES,
    LINEA_ANTES,
    LINEA_DESPUES,
    MENSAJE_CONFIRMA,
    NODOS_BIM,
    NOTA_EJECUTADO,
    NOTA_REPORTE_IA,
    PARTES_CAMBIOS,
    QUE_MUEVE_EJECUTADO,
    RENGLON_BITACORA,
    ROTULOS_LINEA,
    TARJETA_CONFIRMA,
    type EstacionAvance,
    type IdNodoBim,
    type LineaCatalogo,
} from "@/lib/comoFunciona/bim";
import { RENGLON_MURO, type TerminoCuenta } from "@/lib/comoFunciona/concepts";
import CabeceraBloque from "./piezas/CabeceraBloque";
import IslaApp from "./piezas/IslaApp";
import MapaConexion, { type LugarNodo, type NodoMapa } from "./piezas/MapaConexion";
import { PALETA_GANTT } from "./piezas/paletaGantt";
import MensajeChat from "./piezas/MensajeChat";
import Nota from "./piezas/Nota";
import RenglonCatalogo from "./piezas/RenglonCatalogo";
import TarjetaPregunta from "./piezas/TarjetaPregunta";
import { useTemaApp } from "./piezas/TemaApp";
import VentanaApp from "./piezas/VentanaApp";
import { ACENTO, MARCO_REPLICA, TARJETA_SITIO, TEMA_APP, TEMA_REPLICAS, TINTA, conAlfa, type Tema } from "./piezas/tokens";
import { fade, VISTA, VISTA_AMPLIA } from "./piezas/movimiento";

/* Smart BIM Sync, bloques 2, 3 y 5 de la sección rehecha (plan 8.4, 2026-11-29).
   SmartBimSyncSection los monta en el orden del plan, con su cabecera (bloque
   1) arriba y sus tres tarjetas (bloque 4) entre el 3 y el 5.

   - 2. Mapa de conexiones (oscuro): MapaConexion con los tres módulos, las
     cinco flechas y, en medio, la isla de la app en morado con su globo,
     dentro de un marco con el fondo de la app.
   - 3. "Un avance. Tres lugares." (réplicas): el muro 3.02 del ejemplo 7.1 en
     cinco estaciones, cada una con su mini ventana de la app. El chat usa las
     piezas compartidas MensajeChat y TarjetaPregunta; la línea del catálogo, la
     barra del Gantt y la partida de la guía del día son réplicas de aquí.
   - 5. "Lo que no hace." (oscuro): tres renglones y la franja de la cuenta,
     con la nota de que el reporte con IA es de pago.
   - Las cabeceras de los bloques 3 y 5 son la compartida (CabeceraBloque), que
     pinta la etiqueta en el morado entero por contraste; "Lo que no hace." va
     solo con su título.

   Textos y números: src/lib/comoFunciona/bim.ts (las cifras ya salen escritas
   con formato.ts). Las réplicas van con TEMA_REPLICAS: dentro de una VentanaApp
   nada es control (div y span, sin hover ni cursor de mano) y los iconos van
   con aria-hidden. Las listas llevan role="list" (sin marcador, Safari con
   VoiceOver no las anuncia). Letra de 12 px o más. */

const A = ACENTO.bim;

/** Tarjeta oscura del sitio (las de planes): borde fino, degradado y sin desenfoque. */
const TARJETA: CSSProperties = { borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo };

/** Título de las piezas chicas: Orbitron de 15 px, como los pasos del sitio. */
const TITULO_CHICO = "font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90";

/* ═══ 2. Mapa de conexiones ═══ */

/** Cada nodo con el color de su módulo en el sitio y el icono que lleva en la isla. */
const COLOR_NODO: Record<IdNodoBim, string> = {
    catalogo: ACENTO.concepts,
    cronograma: ACENTO.calendar,
    bitacora: ACENTO.log,
};
const ICONO_NODO: Record<IdNodoBim, LucideIcon> = { catalogo: FileText, cronograma: Calendar, bitacora: Book };

/** El catálogo arriba; la bitácora y el cronograma abajo, con sus tres flechas en carriles. */
const LUGAR_NODO: Record<IdNodoBim, LugarNodo> = { catalogo: "arriba", bitacora: "izquierda", cronograma: "derecha" };

const NODOS: NodoMapa[] = (["catalogo", "cronograma", "bitacora"] as const).map((id) => ({
    id,
    ...NODOS_BIM[id],
    color: COLOR_NODO[id],
    icono: ICONO_NODO[id],
    lugar: LUGAR_NODO[id],
}));

/**
 * La isla en morado (catálogo aprobado y cronograma aplicado): sus puntos verde y
 * azul y su globo con el texto literal de la app. Va en un marco con el fondo de
 * la app, como las islas fijas de Smart Island: las piezas que imitan la app van
 * en claro dentro de un marco (decisión 2 del plan). El marco no lleva sombra:
 * desde lg queda encima de los rótulos y la sombra los oscurecería.
 *
 * Escala 1.1 en celular (el globo mide 297 px; con el marco, 323 px, y cabe en
 * 327) y 1.2 desde sm; con el globo, ninguna letra baja de 12 px. Desde lg el
 * marco mide 350 px de ancho (los 324 del globo a 19.2 px, más el relleno y el
 * borde) en un hueco de 960 x 388: va de x 305 a x 655 del lienzo. Su alto sale
 * del globo, así que no se fija aquí. Los rótulos 1 y 4 van a su lado, a la
 * altura de su orilla de arriba, y no lo tocan. Medidos con la letra del
 * sitio (Kumbh Sans a 12 px, con su número y su relleno): el 1, «una actividad
 * por concepto», mide 188 px y queda a unos 18 px del marco con el contenedor
 * de 961 px (1024 con barra de desplazamiento) y a unos 23 con el de 976; el 4,
 * «ejecutado, si es del catálogo», mide 191 px y queda a unos 17 y 21. Un
 * rótulo 4 más largo ya se acerca al marco.
 */
export function BloqueMapa() {
    return (
        <div className="mt-20 md:mt-28">
            <MapaConexion
                nodos={NODOS}
                flechas={FLECHAS_BIM}
                centro={
                    <div
                        className="min-w-0 max-w-full rounded-2xl border p-3"
                        style={{ background: TEMA_APP[TEMA_REPLICAS].fondo, borderColor: MARCO_REPLICA.borde[TEMA_REPLICAS] }}
                    >
                        <IslaApp
                            tema={TEMA_REPLICAS}
                            sincronizado
                            globo
                            etiquetaAccesible={ETIQUETA_ISLA_BIM}
                            className="text-[17.6px] sm:text-[19.2px]"
                        />
                    </div>
                }
            />
        </div>
    );
}

/* ═══ 3. Un avance. Tres lugares. ═══ */

export function BloqueAvance() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_AVANCE} />
            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mt-8 flex justify-center"
            >
                <Nota variante="etiqueta" acento={A} icono={Calculator}>
                    {LEYENDA_EJEMPLO_BIM}
                </Nota>
            </motion.div>

            <ol role="list" className="mt-10 md:mt-12">
                {ESTACIONES.map((estacion, i) => (
                    <Estacion
                        key={estacion.id}
                        numero={String(i + 1).padStart(2, "0")}
                        ultima={i === ESTACIONES.length - 1}
                        titulo={estacion.titulo}
                        texto={estacion.texto}
                    >
                        <VentanaDeEstacion estacion={estacion} />
                    </Estacion>
                ))}
            </ol>

            <Nota acento={A} centrada className="mt-12 md:mt-14">
                {NOTA_EJECUTADO}
            </Nota>
        </div>
    );
}

/**
 * Una estación de la línea de tiempo. Desde md, el número en un riel con una
 * línea que baja a la siguiente; desde lg, el texto a la izquierda y la mini
 * ventana a la derecha. En celular, el número va junto al título.
 */
function Estacion({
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
    return (
        <motion.li
            variants={fade}
            initial="hidden"
            whileInView="visible"
            viewport={VISTA_AMPLIA}
            className={`md:grid md:grid-cols-[3rem_minmax(0,1fr)] md:gap-x-6 ${ultima ? "" : "pb-14 md:pb-16"}`}
        >
            <div className="hidden md:flex md:flex-col md:items-center">
                <span aria-hidden="true" className="pt-0.5 font-mono text-[12px] tracking-[0.18em]" style={{ color: A }}>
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
            <div className="min-w-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-x-10">
                <div className="min-w-0">
                    <h4 className={`flex items-baseline gap-3 ${TITULO_CHICO}`}>
                        <span
                            aria-hidden="true"
                            className="font-mono text-[12px] font-normal tracking-[0.18em] md:hidden"
                            style={{ color: A }}
                        >
                            {numero}
                        </span>
                        {titulo}
                    </h4>
                    <p className="mt-2 max-w-2xl text-pretty text-[15px] leading-relaxed text-white/60">{texto}</p>
                </div>
                <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
            </div>
        </motion.li>
    );
}

function VentanaDeEstacion({ estacion }: { estacion: EstacionAvance }) {
    const { titulo, descripcion } = estacion.ventana;
    switch (estacion.id) {
        case "catalogo":
            // La línea de arriba del panel del catálogo y, abajo, el renglón 3.02 en
            // ficha (la tabla pide unos 680 px y la mini ventana no los tiene).
            return (
                <VentanaApp tema={TEMA_REPLICAS} titulo={titulo} descripcion={descripcion} sinRelleno>
                    <LineaResumen linea={LINEA_ANTES} conNota caja />
                    <RenglonCatalogo concepto={RENGLON_MURO} caption={CAPTION_RENGLON_BIM} tablaDesde="nunca" />
                </VentanaApp>
            );
        case "cronograma":
            return (
                <VentanaApp tema={TEMA_REPLICAS} titulo={titulo} descripcion={descripcion}>
                    <FilaGantt avance={0} etiqueta={FILA_CRONOGRAMA.etiquetaBarra} conRenglon />
                </VentanaApp>
            );
        case "guia":
            return (
                <VentanaApp tema={TEMA_REPLICAS} titulo={titulo} descripcion={descripcion}>
                    <RenglonGuia />
                </VentanaApp>
            );
        case "chat":
            // El mensaje de BitacorIA y, debajo, la tarjeta de Confirmar y Denegar (la de Smart Log).
            return (
                <VentanaApp tema={TEMA_REPLICAS} titulo={titulo} descripcion={descripcion}>
                    <MensajeChat de="bitacoria" texto={MENSAJE_CONFIRMA}>
                        <TarjetaPregunta {...TARJETA_CONFIRMA} />
                    </MensajeChat>
                </VentanaApp>
            );
        case "cambios":
            return (
                <>
                    <VentanaApp tema={TEMA_REPLICAS} titulo={titulo} descripcion={descripcion} sinRelleno>
                        <TresCambios />
                    </VentanaApp>
                    {/* Fuera de la ventana: la cuenta de lo ejecutado */}
                    <FichaCuenta terminos={CUENTA_EJECUTADO} className="mt-4" />
                </>
            );
        default:
            return null;
    }
}

/* ─── Réplicas de la app (dentro de una VentanaApp) ─── */

/**
 * La línea de arriba del catálogo (ResumenCatalogo.tsx:65-78 de la app): los
 * rótulos en la tinta secundaria, el presupuesto en la tinta y lo ejecutado en
 * verde, con los puntos ocultos para lectores de pantalla, como en la app. Con
 * `caja`, la franja del panel (fondo secundario y borde abajo); con `conNota`,
 * la frase de abajo. Letra de 12 px (en la app, 11 y 10 px); sin la franja, de
 * 13 px, porque ahí es lo que cambió.
 */
function LineaResumen({ linea, conNota = false, caja = false }: { linea: LineaCatalogo; conNota?: boolean; caja?: boolean }) {
    const p = TEMA_APP[useTemaApp()];
    return (
        <div
            className={caja ? "border-b px-4 py-2.5 text-[12px] leading-relaxed md:px-5" : "text-[13px] leading-relaxed"}
            style={caja ? { borderColor: p.bordeSuave, background: p.fondo2 } : undefined}
        >
            <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5" style={{ color: p.tinta2 }}>
                <span>
                    {ROTULOS_LINEA.presupuesto}{" "}
                    <span className="font-medium tabular-nums" style={{ color: p.tinta }}>
                        {linea.presupuesto}
                    </span>
                </span>
                <span aria-hidden="true" style={{ color: p.tinta3 }}>
                    ·
                </span>
                <span>
                    {ROTULOS_LINEA.ejecutado}{" "}
                    <span className="font-medium tabular-nums" style={{ color: p.okTinta }}>
                        {linea.ejecutado}
                    </span>
                </span>
                <span aria-hidden="true" style={{ color: p.tinta3 }}>
                    ·
                </span>
                <span className="tabular-nums">{linea.porcentaje}</span>
            </p>
            {conNota && (
                <p className="mt-0.5" style={{ color: p.tinta3 }}>
                    {QUE_MUEVE_EJECUTADO}
                </p>
            )}
        </div>
    );
}

/**
 * Ruta crítica en el Gantt de la app: el rojo del lienzo (CPM_COLORS.critical,
 * #DC2626, en ganttTheme.ts de la app), el mismo de GanttApp en Smart Calendar
 * (piezas/paletaGantt.ts). El muro va en ruta crítica en el ejemplo de Smart Log
 * (log.ts).
 */
const ROJO_CRITICA = PALETA_GANTT.claro.critica;

/**
 * Una actividad del Gantt: arriba "3.02 · Muro de block de 15 cm · 19 días de
 * trabajo" (con `conRenglon`) y su barra como la pinta la app (GanttCanvas.tsx:
 * 530-560 y :605-640): fondo al 30 %, avance al 60 % desde la izquierda, borde
 * al 90 % en la ruta crítica, el nombre adentro y, a la derecha, la duración
 * ("19d") o el avance ("15%"). Letra de 12 px (en la app, 9 y 10 px).
 */
function FilaGantt({ avance, etiqueta, conRenglon = false }: { avance: number; etiqueta: string; conRenglon?: boolean }) {
    const p = TEMA_APP[useTemaApp()];
    return (
        <div>
            {conRenglon && (
                <p className="mb-3 flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-snug" style={{ color: p.tinta }}>
                    <span className="font-semibold tabular-nums">{FILA_CRONOGRAMA.clave}</span>
                    <span aria-hidden="true" style={{ color: p.tinta3 }}>
                        ·
                    </span>
                    <span>{FILA_CRONOGRAMA.nombre}</span>
                    <span aria-hidden="true" style={{ color: p.tinta3 }}>
                        ·
                    </span>
                    <span style={{ color: p.tinta2 }}>{FILA_CRONOGRAMA.duracion}</span>
                </p>
            )}
            <div
                className="relative flex h-7 items-center overflow-hidden rounded-[5px] border px-2.5 text-[12px] font-medium"
                style={{ borderColor: conAlfa(ROJO_CRITICA, 0.9), background: conAlfa(ROJO_CRITICA, 0.3), color: p.tinta }}
            >
                {avance > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0"
                        style={{ width: `${avance}%`, background: conAlfa(ROJO_CRITICA, 0.6) }}
                    />
                )}
                <span className="relative min-w-0 flex-1 truncate">{FILA_CRONOGRAMA.nombre}</span>
                <span className="relative ml-3 shrink-0 font-semibold tabular-nums">{etiqueta}</span>
            </div>
        </div>
    );
}

/** --chat-gold de la app, #A87B4C en claro y #C39767 en oscuro: el hilo de la partida en ruta crítica (GuiaDelDia.tsx:117-119 de la app). */
const ORO_CHAT: Record<Tema, string> = { claro: "#A87B4C", oscuro: "#C39767" };

/**
 * La partida en la guía del día (GuiaDelDia.tsx:342-397 de la app): el hilo de
 * color a la izquierda, clave y nombre, y los botones dibujados Foto y Avance.
 * Sin el renglón del motivo, que trae el contador "día N de M". El nombre baja a
 * un segundo renglón si no cabe (en la app se corta con puntos suspensivos).
 */
function RenglonGuia() {
    const tema = useTemaApp();
    const p = TEMA_APP[tema];
    return (
        <div className="rounded-xl border p-2.5" style={{ borderColor: p.borde, background: p.tarjeta }}>
            <div className="relative flex items-center gap-2 py-1.5 pl-3">
                <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full"
                    style={{ background: conAlfa(ORO_CHAT[tema], 0.8) }}
                />
                <p className="min-w-0 flex-1 break-words text-[13px] font-medium leading-snug" style={{ color: p.tinta }}>
                    {GUIA_DEL_DIA.partida}
                </p>
                <BotonDibujado icono={Camera} texto={GUIA_DEL_DIA.foto} />
                <BotonDibujado icono={TrendingUp} texto={GUIA_DEL_DIA.avance} />
            </div>
        </div>
    );
}

/** Un botón dibujado de la guía: pastilla con borde fino, icono y texto (BOTON_PARTIDA, GuiaDelDia.tsx:144-149). No es un botón. */
function BotonDibujado({ icono: Icono, texto }: { icono: LucideIcon; texto: string }) {
    const p = TEMA_APP[useTemaApp()];
    return (
        <span
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium"
            style={{ borderColor: p.borde, color: p.tinta2 }}
        >
            <Icono size={12} aria-hidden="true" className="shrink-0" />
            {texto}
        </span>
    );
}

/** Los tres lugares que cambian con el Confirmar, cada uno con el icono de su módulo en la isla. */
function TresCambios() {
    const tema = useTemaApp();
    const t = TINTA[tema];
    const p = TEMA_APP[tema];
    return (
        <ul role="list">
            <Cambio icono={Calendar} color={t.calendar} etiqueta={PARTES_CAMBIOS.cronograma} primero>
                <FilaGantt avance={AVANCE_MURO} etiqueta={ETIQUETA_BARRA_AVANCE} />
            </Cambio>
            <Cambio icono={Book} color={t.log} etiqueta={PARTES_CAMBIOS.bitacora}>
                <p className="break-words text-[13px] leading-snug" style={{ color: p.tinta }}>
                    {RENGLON_BITACORA}
                </p>
            </Cambio>
            <Cambio icono={FileText} color={t.concepts} etiqueta={PARTES_CAMBIOS.catalogo}>
                <LineaResumen linea={LINEA_DESPUES} />
            </Cambio>
        </ul>
    );
}

function Cambio({
    icono: Icono,
    color,
    etiqueta,
    primero = false,
    children,
}: {
    icono: LucideIcon;
    color: string;
    etiqueta: string;
    primero?: boolean;
    children: ReactNode;
}) {
    const p = TEMA_APP[useTemaApp()];
    return (
        <li className="px-4 py-4 md:px-5" style={primero ? undefined : { borderTop: `1px solid ${p.borde}` }}>
            <p className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: p.tinta2 }}>
                <Icono size={13} aria-hidden="true" className="shrink-0" style={{ color }} />
                {etiqueta}
            </p>
            <div className="mt-2.5">{children}</div>
        </li>
    );
}

/* ─── Piezas oscuras ─── */

/** Ficha oscura con una cuenta escrita: cada término con su signo, su valor y su rótulo. El resultado va en morado. */
function FichaCuenta({ terminos, className = "" }: { terminos: TerminoCuenta[]; className?: string }) {
    return (
        <div className={`rounded-2xl border p-5 md:p-6 ${className}`} style={TARJETA}>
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
        </div>
    );
}

/* ═══ 5. Lo que no hace ═══ */

/**
 * Título solo (el plan no le da etiqueta ni bajada), tres renglones en una
 * tarjeta con divisores y, abajo, la franja de la cuenta única del avance con su
 * nota de pago, que empieza a la altura del icono de la franja.
 */
export function BloqueLimites() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" titulo={CABECERA_LIMITES.titulo} />

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA_AMPLIA}
                className="mx-auto mt-10 max-w-3xl md:mt-12"
            >
                <ul role="list" className="overflow-hidden rounded-2xl border" style={TARJETA}>
                    {LIMITES.map((texto, i) => (
                        <li
                            key={texto}
                            className={`flex items-start gap-4 px-5 py-4 md:px-6 ${i > 0 ? "border-t border-white/[0.06]" : ""}`}
                        >
                            <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                                style={{ background: conAlfa(A, 0.08), border: `1px solid ${conAlfa(A, 0.21)}` }}
                            >
                                <CircleSlash size={15} strokeWidth={2} aria-hidden="true" style={{ color: A }} />
                            </span>
                            <p className="pt-1 text-[15px] leading-relaxed text-white/80">{texto}</p>
                        </li>
                    ))}
                </ul>

                <p
                    className="mt-4 flex items-start gap-3 rounded-2xl border px-5 py-4 text-[15px] font-medium leading-relaxed text-white/85 md:px-6"
                    style={{
                        borderColor: conAlfa(A, 0.3),
                        background: `linear-gradient(180deg, ${conAlfa(A, 0.1)} 0%, rgba(255,255,255,0.015) 100%)`,
                    }}
                >
                    <Gauge size={18} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: A }} />
                    <span>{FRANJA_UNA_CUENTA}</span>
                </p>
                <Nota acento={A} className="mt-3 px-5 md:px-6">
                    {NOTA_REPORTE_IA}
                </Nota>
            </motion.div>
        </div>
    );
}
