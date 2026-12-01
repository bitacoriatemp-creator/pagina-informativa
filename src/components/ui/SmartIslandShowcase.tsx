"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Book, Box, Calendar, FileText, MousePointer2, Pointer, Quote, type LucideIcon } from "lucide-react";
import {
    CABECERA_ISLA,
    CABECERA_PANTALLA,
    CABECERA_POR_QUE,
    CABECERA_SENALES,
    CITA_RECORRIDO,
    DESCRIPCION_PANTALLA,
    ESTADOS_ISLA,
    ETIQUETA_ISLA_PANTALLA,
    ETIQUETA_TARJETAS,
    FRASE_PANTALLA,
    LEYENDA_ISLA,
    LLAMADAS_PANTALLA,
    NOTA_PANTALLA,
    PANTALLA_APP,
    RAZONES_ISLA,
    TARJETAS_MODULOS,
    type EstadoIslaFija,
    type ParteDePantalla,
    type TarjetaModulo,
} from "@/lib/comoFunciona/island";
import CabeceraBloque from "./como-funciona/piezas/CabeceraBloque";
import IslaApp from "./como-funciona/piezas/IslaApp";
import MarcoTelefono from "./como-funciona/piezas/MarcoTelefono";
import Nota from "./como-funciona/piezas/Nota";
import PantallaApp, { COLORES_LLAMADA } from "./como-funciona/piezas/PantallaApp";
import VentanaApp from "./como-funciona/piezas/VentanaApp";
import { cascada, fade, VISTA, VISTA_AMPLIA } from "./como-funciona/piezas/movimiento";
import { ACENTO, MARCO_REPLICA, TARJETA_SITIO, TEMA_APP, TEMA_REPLICAS, conAlfa } from "./como-funciona/piezas/tokens";

/* Sección de /smart-island (plan de las páginas de módulos, 8.5). Textos y datos:
   src/lib/comoFunciona/island.ts. Mismo patrón de las secciones de módulo: fondo
   #050505, halo radial bronce arriba y contenedor max-w-5xl px-6; cada bloque nuevo
   con mt-20 md:mt-28. Se fueron la pista de 150vh con caja pegajosa, el hueco
   #island-anchor (la isla flotante vieja, SmartIsland.tsx, ya no se monta en esta
   página) y los signos de texto que hacían de iconos.

   1. Cabecera y la isla de la app, de verdad y en grande, dentro de una franja con el
      fondo de la app (IslaApp interactiva, fiel a la app en el estado presionado).
   2. "Toda la pantalla, de un vistazo" (réplica): la pantalla principal en una
      VentanaApp (PantallaApp), con cuatro llamadas numeradas y su lista abajo. Con
      menos de 768 px su isla va en la barra del pie, como en la app.
   3. "Un punto te dice qué sigue" (réplicas chicas): siete islas fijas, cada una
      role="img" con su frase; la del teléfono, en un MarcoTelefono, con el estado de
      la obra del bloque 2, porque su pantalla lleva el mismo saludo. Esa tarjeta va
      sola y centrada en el último renglón, del ancho de las demás.
   4. "Menos pantallas que aprender. Más obra." (oscuro): cuatro razones y la cita del
      recorrido de bienvenida de la app.
   5. Tarjetas con Link a /smart-concepts, /smart-log, /smart-calendar y /smart-bim:
      sustituyen la navegación que hacía la isla vieja.
   Controles de verdad: la isla del bloque 1, el enlace "Conoce Smart BIM Sync" y las
   cuatro tarjetas. Las listas llevan role="list" (sin marcador, Safari con VoiceOver
   no las anuncia).

   Tamaño de la isla del bloque 1 (sale de la cuenta de IslaApp: 11 em en reposo y
   16.667 em con la etiqueta más larga abierta, "Smart Concepts", medida en el archivo
   de Kumbh Sans: 7.5156 em de su letra de 0.6875 em, más 0.5 em de margen):
   - Celular, 375 px: el contenedor deja 327 px y la franja, sin relleno lateral,
     deja 325 adentro de su borde. A 19.2 px (escala 1.2, la del plan) la isla mide
     211 px en reposo y 320 px con "Smart Concepts" abierta por el cursor o el foco
     del teclado: quedan 2.5 px de cada orilla, sin scroll. Con el dedo la etiqueta
     no se abre. Botones de 53.1 x 49.5 px de área táctil y etiqueta de 13.2 px.
   - Desde sm (640 px), 22.4 px (1.4): 373 px abierta, en 542 px.
   - Desde md (768 px), 25.6 px (1.6): 427 px abierta, en 670 px.
   - Desde lg (1024 px), 32 px (2): 533 px abierta, en 926 px.

   Islas del bloque 3: a 17.6 px (1.1) y desde md a 19.2 px (1.2). La más ancha es la
   de la etiqueta "Smart Log" abierta, unos 14.8 em: 261 px en la celda de 327 px de un
   celular (309 adentro de la franja: 327 menos 2 de borde y 16 de relleno), 261 px en la
   de sm (270 adentro; sm es la más justa) y 285 px en la de lg (297 adentro).

   La tarjeta del teléfono mide lo que una columna: 327 px a 375 de pantalla (272 a 320),
   288 en sm, 352 en md y 315 desde lg. El marco mide 220 px de ancho y 320 de alto a 16
   px de letra, y su franja lleva 32 px de relleno arriba y abajo (py-8). Su sombra
   (MarcoTelefono) se apaga a 31 px bajo el teléfono y a 22 px de cada lado. Cabe en ese
   relleno y en lo que queda a los lados por dentro del borde de la tarjeta, que la
   recorta (lleva overflow-hidden): 25 px en la más angosta (320 px de pantalla: 272
   menos 2 de borde, menos 220, entre 2) y 33 en sm. */

const A = ACENTO.island;

/** Tarjeta oscura del sitio (las de planes): borde fino, degradado y sin desenfoque. */
const TARJETA: CSSProperties = { borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo };

/** Icono de cada tarjeta del bloque 5: el mismo de la isla (el cubo, para BIM Sync). */
const ICONO_MODULO: Record<TarjetaModulo["modulo"], LucideIcon> = {
    concepts: FileText,
    log: Book,
    calendar: Calendar,
    bim: Box,
};

export default function SmartIslandShowcase() {
    const app = TEMA_APP[TEMA_REPLICAS];

    return (
        <section
            id="smart-island"
            className="relative w-full overflow-x-clip border-t border-white/5 bg-[#050505] py-24 md:py-32"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-2/3"
                style={{
                    background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${conAlfa(A, 0.0625)} 0%, transparent 70%)`,
                }}
            />

            <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
                {/* Bloque 1. Cabecera */}
                <CabeceraBloque
                    nivel="h2"
                    acento={A}
                    etiqueta={CABECERA_ISLA.etiqueta}
                    titulo={CABECERA_ISLA.titulo}
                    bajada={CABECERA_ISLA.bajada}
                />

                {/* Bloque 1. La isla de verdad: responde al cursor, al teclado y al dedo, y
                    enciende cada módulo como la app, con el multipanel (y en el teléfono,
                    con la regla de la hoja de Smart Log). La franja no lleva otra cosa. */}
                <motion.div variants={fade} initial="hidden" whileInView="visible" viewport={VISTA} className="mt-10 md:mt-12">
                    <div
                        className="flex items-center justify-center rounded-2xl px-0 py-12 sm:px-6 md:py-16 lg:py-20"
                        style={{
                            background: app.fondo,
                            border: `1px solid ${MARCO_REPLICA.borde[TEMA_REPLICAS]}`,
                            boxShadow: MARCO_REPLICA.sombra,
                        }}
                    >
                        <IslaApp
                            interactiva
                            tema={TEMA_REPLICAS}
                            className="text-[19.2px] sm:text-[22.4px] md:text-[25.6px] lg:text-[32px]"
                        />
                    </div>

                    {/* La leyenda se elige solo con CSS: con cursor (hover:hover) o táctil. */}
                    <div className="mt-5">
                        <Nota
                            centrada
                            acento={A}
                            icono={MousePointer2}
                            className="hidden [@media(hover:hover)]:flex"
                        >
                            {LEYENDA_ISLA.cursor}
                        </Nota>
                        <Nota centrada acento={A} icono={Pointer} className="[@media(hover:hover)]:hidden">
                            {LEYENDA_ISLA.tactil}
                        </Nota>
                    </div>
                </motion.div>

                <BloquePantalla />
                <BloqueSenales />
                <BloquePorQue />
                <BloqueTarjetas />
            </div>
        </section>
    );
}

/* ═══ 2. Toda la pantalla, de un vistazo ═══ */

function BloquePantalla() {
    // El número de cada llamada sale de su lugar en la lista.
    const llamadas: Partial<Record<ParteDePantalla, number>> = {};
    LLAMADAS_PANTALLA.forEach((llamada, i) => {
        llamadas[llamada.parte] = i + 1;
    });

    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_PANTALLA} />

            <motion.div
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA_AMPLIA}
                className="mt-10 md:mt-12"
            >
                <VentanaApp tema={TEMA_REPLICAS} descripcion={DESCRIPCION_PANTALLA} sinRelleno>
                    <PantallaApp textos={PANTALLA_APP} llamadas={llamadas} etiquetaIsla={ETIQUETA_ISLA_PANTALLA} />
                </VentanaApp>
                <Nota centrada acento={A} className="mt-4">
                    {NOTA_PANTALLA}
                </Nota>
            </motion.div>

            <ol role="list" className="mx-auto mt-8 grid max-w-4xl gap-x-10 gap-y-4 md:mt-10 md:grid-cols-2">
                {LLAMADAS_PANTALLA.map((llamada, i) => (
                    <motion.li
                        key={llamada.parte}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="flex gap-3"
                    >
                        <NumeroLlamada n={i + 1} />
                        <span className="text-[14px] leading-relaxed text-white/70 md:text-[15px]">{llamada.texto}</span>
                    </motion.li>
                ))}
            </ol>

            <motion.p
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mx-auto mt-10 max-w-2xl text-balance text-center text-[17px] font-semibold leading-snug text-white/85 md:mt-12 md:text-[19px]"
            >
                {FRASE_PANTALLA}
            </motion.p>
        </div>
    );
}

/** El número de una llamada en la lista, igual al que va sobre la réplica (en font-sans). */
function NumeroLlamada({ n }: { n: number }) {
    return (
        <span
            aria-hidden="true"
            className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full font-sans text-[12px] font-bold leading-none"
            style={{ background: COLORES_LLAMADA.fondo, color: COLORES_LLAMADA.tinta, border: `1px solid ${COLORES_LLAMADA.borde}` }}
        >
            {n}
        </span>
    );
}

/* ═══ 3. Un punto te dice qué sigue ═══ */

function BloqueSenales() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_SENALES} />
            <ol role="list" className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
                {ESTADOS_ISLA.map((estado, i) => (
                    <CeldaEstado key={estado.id} estado={estado} numero={i + 1} />
                ))}
            </ol>
        </div>
    );
}

/**
 * Una isla fija con su frase. La isla es un role="img" cuyo nombre es la misma frase,
 * así que el texto visible va con aria-hidden para que el lector no la diga dos veces;
 * la nota y el enlace sí se leen. La del teléfono va sola en el último renglón, centrada
 * y del ancho de las demás: en sm y md abarca las dos columnas con el ancho de una
 * (la rejilla lleva gap-4) y desde lg va en la del medio. Ahí lleva lg:mx-0 para que
 * se estire a su columna: con márgenes automáticos, un elemento de la rejilla no se
 * estira y mide lo que su contenido.
 */
function CeldaEstado({ estado, numero }: { estado: EstadoIslaFija; numero: number }) {
    const app = TEMA_APP[TEMA_REPLICAS];
    const telefono = estado.telefono === true;

    return (
        <motion.li
            custom={numero - 1}
            variants={cascada}
            initial="hidden"
            whileInView="visible"
            viewport={VISTA_AMPLIA}
            className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border ${
                telefono ? "sm:col-span-2 sm:mx-auto sm:w-[calc(50%-0.5rem)] lg:col-span-1 lg:col-start-2 lg:mx-0 lg:w-auto" : ""
            }`}
            style={TARJETA}
        >
            <div
                className={`flex items-center justify-center ${telefono ? "px-4 py-8" : "min-h-[9.5rem] px-2 py-9"}`}
                style={{ background: app.fondo }}
            >
                {telefono ? (
                    <MarcoTelefono
                        tema={TEMA_REPLICAS}
                        className="text-[16px]"
                        barra={
                            <IslaApp
                                tema={TEMA_REPLICAS}
                                {...estado.isla}
                                etiquetaAccesible={estado.frase}
                                className="text-[15px]"
                            />
                        }
                    >
                        <p
                            className="text-balance text-center font-serif text-[15px] font-light leading-snug tracking-wide"
                            style={{ color: app.tinta }}
                        >
                            {PANTALLA_APP.titulo}
                        </p>
                    </MarcoTelefono>
                ) : (
                    <IslaApp
                        tema={TEMA_REPLICAS}
                        {...estado.isla}
                        etiquetaAccesible={estado.frase}
                        className="text-[17.6px] md:text-[19.2px]"
                    />
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p aria-hidden="true" className="flex gap-3 text-[14px] leading-relaxed text-white/75 md:text-[15px]">
                    <span className="shrink-0 pt-[3px] font-mono text-[12px] tracking-[0.18em]" style={{ color: conAlfa(A, 0.85) }}>
                        {String(numero).padStart(2, "0")}
                    </span>
                    <span>{estado.frase}</span>
                </p>
                {estado.nota && (
                    <Nota acento={A} className="mt-3">
                        {estado.nota}
                    </Nota>
                )}
                {estado.enlace && (
                    <Link
                        href={estado.enlace.href}
                        className="mt-2 inline-flex min-h-[44px] items-center gap-2 self-start rounded-md text-[14px] font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                        style={{ color: ACENTO.bim }}
                    >
                        {estado.enlace.texto}
                        <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
                    </Link>
                )}
            </div>
        </motion.li>
    );
}

/* ═══ 4. Menos pantallas que aprender. Más obra. ═══ */

function BloquePorQue() {
    return (
        <div className="mt-20 md:mt-28">
            <CabeceraBloque acento={A} nivel="h3" {...CABECERA_POR_QUE} />

            <ul role="list" className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5">
                {RAZONES_ISLA.map((razon, i) => (
                    <motion.li
                        key={razon.titulo}
                        custom={i}
                        variants={cascada}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VISTA}
                        className="flex flex-col rounded-2xl border p-6"
                        style={TARJETA}
                    >
                        <span aria-hidden="true" className="font-mono text-[12px] tracking-[0.18em]" style={{ color: conAlfa(A, 0.85) }}>
                            {String(i + 1).padStart(2, "0")}
                        </span>
                        <h4 className="mt-4 text-balance font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90">
                            {razon.titulo}
                        </h4>
                        <p className="mt-3 text-[14px] leading-relaxed text-white/65">{razon.texto}</p>
                    </motion.li>
                ))}
            </ul>

            {/* La cita del recorrido de bienvenida, literal: le habla de usted al residente.
                Aquí no hay isla junto a la cita, así que su pie dice que ese paso la señala:
                en la app, «aquí» es la isla. */}
            <motion.figure
                variants={fade}
                initial="hidden"
                whileInView="visible"
                viewport={VISTA}
                className="mx-auto mt-12 max-w-2xl text-center md:mt-16"
            >
                <Quote size={22} aria-hidden="true" className="mx-auto" style={{ color: conAlfa(A, 0.7) }} />
                <blockquote className="mt-4">
                    <p className="text-balance text-[18px] leading-relaxed text-white/85 md:text-[20px]">
                        «{CITA_RECORRIDO.texto}»
                    </p>
                </blockquote>
                <figcaption className="mt-4 text-[13px] leading-relaxed text-white/55">
                    <span className="font-semibold text-white/70">{CITA_RECORRIDO.titulo}</span>
                    {" · "}
                    {CITA_RECORRIDO.fuente}
                </figcaption>
            </motion.figure>
        </div>
    );
}

/* ═══ 5. Tarjetas a los módulos ═══ */

function BloqueTarjetas() {
    return (
        <nav aria-label={ETIQUETA_TARJETAS} className="mt-20 md:mt-28">
            <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {TARJETAS_MODULOS.map((tarjeta, i) => {
                    const color = ACENTO[tarjeta.modulo];
                    const Icono = ICONO_MODULO[tarjeta.modulo];
                    return (
                        <motion.li
                            key={tarjeta.href}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className="flex"
                        >
                            {/* El borde va en variables: con borderColor en línea, el del
                                cursor (una clase) no podría cambiarlo. */}
                            <Link
                                href={tarjeta.href}
                                className="group flex w-full flex-col rounded-2xl border border-[color:var(--borde)] p-6 transition-colors duration-200 hover:border-[color:var(--acento)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                                style={
                                    {
                                        "--borde": TARJETA_SITIO.borde,
                                        "--acento": conAlfa(color, 0.45),
                                        background: TARJETA_SITIO.fondo,
                                    } as CSSProperties
                                }
                            >
                                <span
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                    style={{ background: conAlfa(color, 0.08), border: `1px solid ${conAlfa(color, 0.21)}` }}
                                >
                                    <Icono size={16} strokeWidth={2.2} aria-hidden="true" style={{ color }} />
                                </span>
                                <span className="mt-5 font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90">
                                    {tarjeta.nombre}
                                </span>
                                <span className="mt-2 flex-1 text-[14px] leading-relaxed text-white/65">{tarjeta.linea}</span>
                                <ArrowRight
                                    size={18}
                                    aria-hidden="true"
                                    className="mt-5 shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                                    style={{ color }}
                                />
                            </Link>
                        </motion.li>
                    );
                })}
            </ul>
        </nav>
    );
}
