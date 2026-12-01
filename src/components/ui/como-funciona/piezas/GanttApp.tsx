"use client";

import type { CSSProperties, ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import {
    COLUMNAS_GANTT,
    LEYENDA_GANTT,
    flechasGantt,
    trazoFlecha,
    type EjeGantt,
    type FilaGantt,
    type FlechaGantt,
    type MarcaGantt,
} from "@/lib/comoFunciona/calendar";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, conAlfa, type PaletaApp, type Tema } from "./tokens";
import { ALFA_BARRA, MEDIDAS_GANTT, PALETA_GANTT, type PaletaGantt } from "./paletaGantt";
import { CURVA } from "./movimiento";

/* GanttApp: réplica del Gantt de Smart Calendar en la app (main ebe6848), con
   el tema de la VentanaApp que la envuelve (en claro, el hueso de la app). Va
   con sinRelleno: como en la app, la tabla y el lienzo llegan a la orilla. Las
   filas, la regla y las flechas llegan hechas de src/lib/comoFunciona/calendar.ts;
   aquí solo se dibujan. Los colores y las medidas, de paletaGantt.ts.

   Lo que copia de la app:
   - Desde md, la tabla de la izquierda (StagingGanttItemsTable.tsx:1924-2160)
     con CLAVE, TAREA y DUR, y desde lg también INICIO y FIN; la partida con su
     flecha de plegar, su clave en negritas, su nombre y "· 2"; cada actividad
     con su punto de color (rojo, azul o verde si ya terminó), su clave y su
     nombre metido. A la derecha, el lienzo (GanttCanvas.tsx): la regla con el
     mes arriba y el número del día abajo, el domingo con su celda; la cebra de
     las filas; la barra de 20 px con relleno al 30 % y borde (al 90 % en la
     ruta crítica, al 50 % en las demás); lo avanzado encima, al 75 % en verde
     cuando llega a 100; la barra verde de 9 px de la partida, con su degradado
     y su sombra, tenue con lo avanzado entero y el % a su derecha; el rombo
     gris del hito; y las flechas fin a inicio: curva de Bézier de 1 px y su
     punta de 8 px, encima de todas las líneas. Abajo, el pie de la app: "9
     actividades · Cronograma aprobado" (o "Borrador editable") y la leyenda.
   - Lo escrito en la barra sigue la regla de la app (:600-643): el nombre y la
     cifra a la derecha si la barra es ancha, solo la cifra si es mediana, nada
     si no cabe; la cifra es el avance si lo hay ("100%") y si no la duración
     ("4d"). Con letra de 12 px los cortes suben de 80 y 24 px a 120 px y al
     ancho de la cifra. Sin medir nada: para cada tramo (base, sm, md y lg) se
     toma el ancho mínimo de la línea de tiempo en ese tramo y se escriben las
     clases que lo muestran o lo esconden. Igual los números de la regla: cada
     5 días si el día mide menos de 16 px, cada 3 desde 16 y todos desde 24, como
     la app; el número del domingo desde 18 px (en la app, desde 12 con letra de 8).
   - En el teléfono no hay tabla: el renglón de la tabla (punto, clave y nombre)
     va arriba de su barra, a todo lo ancho. Con el día de 9 a 10 px, la tabla
     de 120 px de la app en el teléfono dejaría la línea en menos de 6 px por día.

   Lo que cambia, y por qué:
   - Letra mínima de 12 px (en la app, de 8 a 11). La tabla va en la tinta
     apagada de la app (#706860, 4.6 a 1 o más) donde la app pone su tinta
     secundaria al 30, 40, 50 o 60 % (de 1.5 a 2.5 a 1), y la duración a la
     derecha de una barra ancha va al 90 % y no al 60 % (3.4 a 1 sobre la roja).
     En el teléfono el renglón de cada fila va en la tinta entera: ahí lo
     cruzan las franjas de los domingos, y la secundaria bajaba a 4.35 a 1.
     El número del sábado en la regla va en #706860, como el de cualquier día
     de trabajo: la app lo escribe más tenue (rulerTextWeekend,
     rgba(112,104,96,0.55); GanttCanvas.tsx:312 y :327-333), que da 2.1 a 1
     sobre la regla y no llega a 4.5 a 1.
   - Los domingos se ven de arriba abajo. La app los pinta en su cuadrícula
     (GanttCanvas.tsx:211-221, decisión de JC del 26-10), pero la cebra de las
     filas es opaca y se pinta después (:1256-1263): en la app solo se ven en la
     regla y debajo de la última fila. Aquí la franja va encima de la cebra y
     debajo de las barras. La rejilla de cada día y la franja del sábado en las
     filas, que la cebra también tapa en la app, no se dibujan.
   - La barra verde de la partida va del inicio de su primera actividad al fin
     de la última. En la app las dos primeras miden un día menos (su ancho es
     fin menos inicio, :412-415, y el de una actividad, fin menos inicio más
     uno, :490-493). En la última no se nota: la partida cuenta también el hito
     (decisión de JC del 16-10, "hitos incluidos", useGanttWorker.ts:29-31),
     que cae el día que sigue, y su barra acaba justo con 3.4, como aquí. Por
     la misma regla, la tabla escribe en la última partida DUR, INICIO y FIN
     hasta el hito; la réplica también (calendar.ts, filaPartida).
   - Las flechas van en un SVG por diseño (teléfono y tabla) con la regla en
     días a lo ancho y en px a lo alto: se estira solo de lado y el trazo no
     cambia de grosor (vector-effect). Las puntas van aparte, en px, para no
     deformarse. Todas en curva: la app cambia a ángulo recto cuando llegan 3 o
     más flechas a la misma columna de 14 px (:851-937), y con su escala de
     siempre (18 px por día, vista Semana) en este ejemplo no pasa.
   - El contorno punteado del programa original (de esta página) va detrás de
     las barras que se movieron; la app las compara con barras de color en
     "Mostrar avance".
   - Sin línea de "hoy" (plan 7.2) ni columnas ANTES y DESPUÉS: no caben.

   Movimiento (solo con `animarCambios`, el conmutador del bloque C): las barras
   se recorren con la propiedad `layout` de framer. Al conmutar nada de arriba
   de las barras cambia de alto (las filas miden lo mismo siempre y nada se
   parte en dos renglones), así que solo se recorren de lado. Las flechas, sus
   puntas y lo escrito en las barras se apagan en 0.15 s y vuelven cuando las
   barras ya llegaron. Con "reducir movimiento" todo cambia de golpe.

   Es réplica: nada es control (sin button, sin tabIndex, sin hover ni cursor
   de mano). Lo dibujado va con aria-hidden; los lectores de pantalla leen la
   lista de texto de las filas (FilaGantt.lectura) y el pie con la leyenda.
   El único ancho fijo es el de la tabla: 296 px desde md y 404 desde lg, para
   que quepa el nombre más largo (en la app arranca en 260 y cada quien la
   ensancha). Lo demás va en porcentaje de la línea de tiempo. */

export type EntradaLeyenda = "critica" | "holgura" | "partida" | "completada" | "domingo" | "original";

type Tramo = "base" | "sm" | "md" | "lg";
const TRAMOS: readonly Tramo[] = ["base", "sm", "md", "lg"];

/**
 * Ancho de la tabla desde md y desde lg, en px. Las clases de abajo lo repiten porque Tailwind solo
 * lee clases escritas enteras: comoFuncionaCalendar.test.ts revisa que coincidan. A la columna TAREA le
 * quedan 169 px (la tabla menos su borde de 1, su relleno de 16, las columnas fijas y los huecos de
 * 4): el nombre más largo, «Excavación de zanja a mano», mide 155.1 px en Kumbh Sans a 12 px, más los
 * 12 de sangría.
 */
export const ANCHO_TABLA = { md: 296, lg: 404 } as const;
const REJILLA = "md:grid md:grid-cols-[296px_minmax(0,1fr)] lg:grid-cols-[404px_minmax(0,1fr)]";
const CAPA_DE_LA_LINEA = "absolute inset-y-0 left-0 right-0 md:left-[296px] lg:left-[404px]";
const COLUMNAS_TABLA = "md:grid-cols-[14px_48px_minmax(0,1fr)_36px] lg:grid-cols-[14px_48px_minmax(0,1fr)_36px_50px_50px]";

/**
 * La fila del teléfono: 20 px para el renglón de la tabla y 26 para la pista, con la barra a 33 px
 * del borde de arriba. Desde md, la fila de la app (MEDIDAS_GANTT.fila) con la barra al centro.
 */
export const FILA_TELEFONO = { alto: 46, renglon: 20, centro: 33 } as const;
const ALTO_FILA = "h-[46px] md:h-[38px]";

/**
 * Ancho mínimo de la línea de tiempo en cada tramo, en px: la ventana va a todo lo ancho del
 * contenedor de la sección (max-w-5xl con px-6, 48 px) y su borde le quita 2; desde md se le quita
 * la tabla. El de base es el de un teléfono de 360 px.
 */
const LINEA_MINIMA: Record<Tramo, number> = {
    base: 360 - 50,
    sm: 640 - 50,
    md: 768 - 50 - ANCHO_TABLA.md,
    lg: 1024 - 50 - ANCHO_TABLA.lg,
};
const CON_TABLA: Record<Tramo, boolean> = { base: false, sm: false, md: true, lg: true };

const MOSTRAR: Record<Tramo, string> = { base: "flex", sm: "sm:flex", md: "md:flex", lg: "lg:flex" };
const OCULTAR: Record<Tramo, string> = { base: "hidden", sm: "sm:hidden", md: "md:hidden", lg: "lg:hidden" };

/** Clases que muestran algo solo en los tramos donde `ver` dice que sí ("hidden md:flex"). */
function segunTramo(ver: (tramo: Tramo) => boolean): string {
    const clases: string[] = [];
    let anterior: boolean | undefined;
    for (const tramo of TRAMOS) {
        const visible = ver(tramo);
        if (visible !== anterior) clases.push(visible ? MOSTRAR[tramo] : OCULTAR[tramo]);
        anterior = visible;
    }
    return clases.join(" ");
}

/** Lo que mide un día, en px, en el ancho mínimo de un tramo. */
function pxPorDia(tramo: Tramo, eje: EjeGantt): number {
    return LINEA_MINIMA[tramo] / eje.dias;
}

/** Cada cuántos días lleva número la regla (GanttCanvas.tsx:302). */
function cadaCuantos(px: number): number {
    return px >= 24 ? 1 : px >= 16 ? 3 : 5;
}

/**
 * Si el día `i` de la regla lleva su número en un tramo. El primero y el último no lo llevan cuando su
 * celda es más angosta que el número: se saldría de la regla.
 */
function conNumero(i: number, domingo: boolean, tramo: Tramo, eje: EjeGantt): boolean {
    const px = pxPorDia(tramo, eje);
    if ((i === 0 || i === eje.dias - 1) && px < 16) return false;
    return i % cadaCuantos(px) === 0 || (domingo && px >= 18);
}

/** Lo que cabe escrito en la barra de una actividad en un tramo: el nombre con la cifra, solo la cifra o nada. */
function rotuloEn(fila: FilaGantt, tramo: Tramo, eje: EjeGantt): "nombre" | "cifra" | null {
    if (!fila.etiqueta) return null;
    const ancho = (fila.fin - fila.inicio + 1) * pxPorDia(tramo, eje) - 2;
    if (CON_TABLA[tramo] && ancho >= 120) return "nombre";
    return ancho >= fila.etiqueta.length * 8 + 6 ? "cifra" : null;
}

/** Posición en la línea de tiempo, en porcentaje (con 4 decimales: lo mismo en el servidor y en el navegador). */
function pct(dias: number, total: number): string {
    return `${((dias / total) * 100).toFixed(4)}%`;
}

/** La caja de una barra del día `inicio` al día `fin`, con 1 px de aire de cada lado, como la app (:492-493). */
function lugarDe(inicio: number, fin: number, eje: EjeGantt): CSSProperties {
    return {
        left: `calc(${pct(inicio - eje.desde, eje.dias)} + 1px)`,
        width: `calc(${pct(fin - inicio + 1, eje.dias)} - 2px)`,
    };
}

function degradado(p: PaletaGantt): string {
    return `linear-gradient(90deg, ${p.partidaOrilla} 0%, ${p.partidaCentro} 50%, ${p.partidaOrilla} 100%)`;
}

/** El color de la barra y del punto de la tabla (getBarColor, GanttCanvas.tsx:172-177). */
function colorDe(fila: FilaGantt, p: PaletaGantt): string {
    if (fila.tipo === "completada") return p.completada;
    return fila.critica ? p.critica : p.holgura;
}

interface Contexto {
    eje: EjeGantt;
    p: PaletaGantt;
    app: PaletaApp;
    animar: boolean;
    reducir: boolean;
    vista: string;
}

interface Props {
    filas: FilaGantt[];
    eje: EjeGantt;
    /** El pie de la app: "9 actividades · Cronograma aprobado". */
    pie: string;
    leyenda: EntradaLeyenda[];
    /** Entradas que guardan su lugar sin verse: así el pie mide lo mismo en los dos lados del conmutador. */
    leyendaOculta?: EntradaLeyenda[];
    /** Las barras se recorren con `layout` cuando cambian las filas (el conmutador del bloque C). */
    animarCambios?: boolean;
    /** Qué programa se ve: al cambiar, las flechas y lo escrito en las barras se apagan y vuelven a salir. */
    vista?: string;
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
}

export default function GanttApp({
    filas,
    eje,
    pie,
    leyenda,
    leyendaOculta = [],
    animarCambios = false,
    vista = "",
    tema,
}: Props) {
    const t = useTemaApp(tema);
    const p = PALETA_GANTT[t];
    const app = TEMA_APP[t];
    const reducir = useReducedMotion() === true;
    const ctx: Contexto = { eje, p, app, animar: animarCambios, reducir, vista };
    const flechas = flechasGantt(filas);

    return (
        <div className="min-w-0 text-[12px] leading-4" style={{ color: app.tinta }}>
            <ul role="list" className="sr-only">
                {filas.map((fila) => (
                    <li key={fila.clave}>{fila.lectura}</li>
                ))}
            </ul>

            <div aria-hidden="true" style={{ background: p.fondo }}>
                <div className={`flex ${REJILLA}`}>
                    <CabeceraTabla app={app} />
                    <Regla eje={eje} p={p} />
                </div>

                <div className="relative">
                    {/* Detrás de las filas, sobre su cebra: los domingos de arriba abajo y las flechas.
                        Desde md, solo en la columna de la línea de tiempo. */}
                    <div className={`pointer-events-none ${CAPA_DE_LA_LINEA}`}>
                        {eje.domingos.map((dia) => (
                            <span
                                key={dia}
                                className="absolute inset-y-0"
                                style={{
                                    left: pct(dia - eje.desde, eje.dias),
                                    width: pct(1, eje.dias),
                                    background: p.domingo,
                                    boxShadow: `inset 1px 0 0 ${p.domingoBorde}, inset -1px 0 0 ${p.domingoBorde}`,
                                }}
                            />
                        ))}
                        <Aparece ctx={ctx} className="absolute inset-0 md:hidden">
                            <Flechas
                                filas={filas}
                                flechas={flechas}
                                eje={eje}
                                color={p.flecha}
                                alto={FILA_TELEFONO.alto}
                                centro={FILA_TELEFONO.centro}
                                pxDia={(375 - 50) / eje.dias}
                            />
                        </Aparece>
                        <Aparece ctx={ctx} className="absolute inset-0 hidden md:block">
                            <Flechas
                                filas={filas}
                                flechas={flechas}
                                eje={eje}
                                color={p.flecha}
                                alto={MEDIDAS_GANTT.fila}
                                centro={MEDIDAS_GANTT.fila / 2}
                                pxDia={pxPorDia("lg", eje)}
                            />
                        </Aparece>
                    </div>

                    {/* Las filas no van posicionadas: su cebra queda debajo de la capa. Lo de adentro sí
                        (relative), y se pinta encima de ella. */}
                    {filas.map((fila, i) => (
                        <Fila key={fila.clave} fila={fila} par={i % 2 === 0} ctx={ctx} />
                    ))}
                </div>
            </div>

            <Pie pie={pie} leyenda={leyenda} leyendaOculta={leyendaOculta} tema={t} app={app} />
        </div>
    );
}

/** Los títulos de la tabla, desde md (StagingGanttItemsTable.tsx:1930-1950), con los textos de COLUMNAS_GANTT. */
function CabeceraTabla({ app }: { app: PaletaApp }) {
    const [clave, tarea, dur, inicio, fin] = COLUMNAS_GANTT;
    return (
        <div
            className={`relative hidden h-11 items-end gap-1 border-b border-r px-2 pb-2 font-bold uppercase tracking-wide md:grid ${COLUMNAS_TABLA}`}
            style={{ background: app.fondo, borderColor: app.bordeSuave, color: app.tinta3 }}
        >
            <span />
            <span className="truncate">{clave}</span>
            <span className="truncate">{tarea}</span>
            <span className="text-center">{dur}</span>
            <span className="hidden text-right lg:block">{inicio}</span>
            <span className="hidden text-right lg:block">{fin}</span>
        </div>
    );
}

/** La regla de fechas (GanttCanvas.tsx:233-345): el mes arriba, sin año; abajo el número del día y la celda del domingo. */
function Regla({ eje, p }: { eje: EjeGantt; p: PaletaGantt }) {
    return (
        <div
            className="relative h-11 min-w-0 flex-1"
            style={{ background: p.regla, boxShadow: `inset 0 -1px 0 ${p.reglaBorde}` }}
        >
            <div className="absolute inset-x-0 top-0 h-[22px]" style={{ boxShadow: `inset 0 -1px 0 ${p.reglaBorde}` }}>
                {eje.meses.map((mes, i) => (
                    <span
                        key={mes.texto}
                        className="absolute inset-y-0 flex items-center justify-center overflow-hidden whitespace-nowrap font-semibold"
                        style={{
                            left: pct(mes.desde - eje.desde, eje.dias),
                            width: pct(mes.dias, eje.dias),
                            color: p.reglaMes,
                            boxShadow: i < eje.meses.length - 1 ? `inset -1px 0 0 ${p.reglaBorde}` : undefined,
                        }}
                    >
                        {mes.texto}
                    </span>
                ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[22px]">
                {eje.domingos.map((dia) => (
                    <span
                        key={dia}
                        className="absolute top-0 h-[21px]"
                        style={{ left: pct(dia - eje.desde, eje.dias), width: pct(1, eje.dias), background: p.reglaDomingo }}
                    />
                ))}
                {eje.numeros.map((numero, i) => {
                    const domingo = eje.domingos.includes(eje.desde + i);
                    return (
                        <span
                            key={eje.desde + i}
                            className={`absolute top-0 h-[21px] items-center justify-center whitespace-nowrap tabular-nums ${
                                domingo ? "font-bold" : ""
                            } ${segunTramo((tramo) => conNumero(i, domingo, tramo, eje))}`}
                            style={{
                                left: pct(i, eje.dias),
                                width: pct(1, eje.dias),
                                color: domingo ? p.reglaTextoDomingo : p.reglaTexto,
                            }}
                        >
                            {numero}
                        </span>
                    );
                })}
            </div>
        </div>
    );
}

/** Las curvas de las flechas en un SVG con la regla en días a lo ancho y en px a lo alto. */
function Flechas({
    filas,
    flechas,
    eje,
    color,
    alto,
    centro,
    pxDia,
}: {
    filas: FilaGantt[];
    flechas: readonly FlechaGantt[];
    eje: EjeGantt;
    color: string;
    alto: number;
    centro: number;
    pxDia: number;
}) {
    const controlMinimo = MEDIDAS_GANTT.controlFlecha / pxDia;
    return (
        <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${eje.dias} ${filas.length * alto}`}
            preserveAspectRatio="none"
        >
            {flechas.map((f) => (
                <path
                    key={`${f.de}-${f.a}`}
                    d={trazoFlecha(
                        f.x0 - eje.desde,
                        f.filaDe * alto + centro,
                        f.x1 - eje.desde,
                        f.filaA * alto + centro,
                        controlMinimo,
                    )}
                    fill="none"
                    stroke={color}
                    strokeWidth={1}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />
            ))}
        </svg>
    );
}

/** Lo que se apaga al conmutar y vuelve a salir con las barras ya en su lugar: flechas, puntas y rótulos. */
function Aparece({ ctx, className, children }: { ctx: Contexto; className: string; children: ReactNode }) {
    if (!ctx.animar) return <span className={className}>{children}</span>;
    return (
        <AnimatePresence initial={false}>
            <motion.span
                key={ctx.vista}
                className={className}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: ctx.reducir ? { duration: 0 } : { delay: 0.5, duration: 0.25, ease: CURVA } }}
                exit={{ opacity: 0, transition: ctx.reducir ? { duration: 0 } : { duration: 0.15 } }}
            >
                {children}
            </motion.span>
        </AnimatePresence>
    );
}

/** Una barra, el rombo o la partida: con `layout` cuando cambian las filas; si no, quieta. */
function Movible({ ctx, className, style, children }: { ctx: Contexto; className: string; style: CSSProperties; children?: ReactNode }) {
    if (!ctx.animar) {
        return (
            <span className={className} style={style}>
                {children}
            </span>
        );
    }
    return (
        <motion.span
            layout
            transition={ctx.reducir ? { duration: 0 } : { duration: 0.6, ease: CURVA }}
            className={className}
            style={style}
        >
            {children}
        </motion.span>
    );
}

/** El punto de color de la actividad o la flecha de plegar de la partida. */
function Marca({ fila, p, app }: { fila: FilaGantt; p: PaletaGantt; app: PaletaApp }) {
    if (fila.tipo === "partida") {
        return <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" style={{ color: app.tinta3 }} />;
    }
    const color = colorDe(fila, p);
    return <span className="block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${conAlfa(color, 0.25)}` }} />;
}

/** Una fila: en el teléfono, el renglón de la tabla arriba de la pista; desde md, la tabla a la izquierda. */
function Fila({ fila, par, ctx }: { fila: FilaGantt; par: boolean; ctx: Contexto }) {
    const { p, app } = ctx;
    const partida = fila.tipo === "partida";
    const hito = fila.tipo === "hito";
    const fondoTabla = partida ? `linear-gradient(${app.hover}, ${app.hover}), ${app.fondo}` : app.fondo;

    return (
        <div className={`${ALTO_FILA} ${REJILLA}`} style={{ background: par ? p.filaPar : p.filaNon }}>
            {/* Teléfono: punto, clave y nombre en una línea, en la tinta entera. */}
            <div className="relative flex h-5 items-center gap-1.5 px-3 md:hidden">
                <span className="flex w-3 shrink-0 justify-center">
                    <Marca fila={fila} p={p} app={app} />
                </span>
                {!hito && <span className={`shrink-0 font-mono ${partida ? "font-bold" : ""}`}>{fila.clave}</span>}
                <span className={`min-w-0 truncate ${partida ? "font-semibold" : ""}`}>
                    {fila.nombre}
                    {partida && <span className="font-normal">{` · ${fila.actividades}`}</span>}
                </span>
            </div>

            {/* Desde md: la fila de la tabla. */}
            <div
                className={`relative hidden h-full items-center gap-1 border-b border-r px-2 md:grid ${COLUMNAS_TABLA}`}
                style={{ background: fondoTabla, borderColor: app.bordeSuave }}
            >
                <span className="flex justify-center">
                    <Marca fila={fila} p={p} app={app} />
                </span>
                <span
                    className={`truncate font-mono ${partida ? "font-bold" : "pl-1"}`}
                    style={{ color: partida ? app.tinta : app.tinta3 }}
                >
                    {hito ? "" : fila.clave}
                </span>
                <span className={`truncate ${partida ? "font-semibold" : "pl-3"}`} style={{ color: partida ? app.tinta : app.tinta2 }}>
                    {fila.nombre}
                    {partida && <span className="font-normal" style={{ color: app.tinta3 }}>{` · ${fila.actividades}`}</span>}
                </span>
                <span className="text-right tabular-nums" style={{ color: app.tinta3 }}>
                    {fila.duracion}
                </span>
                <span className="hidden text-right tabular-nums lg:block" style={{ color: app.tinta3 }}>
                    {fila.inicioTabla}
                </span>
                <span className="hidden text-right tabular-nums lg:block" style={{ color: app.tinta3 }}>
                    {fila.finTabla}
                </span>
            </div>

            <Pista fila={fila} ctx={ctx} />
        </div>
    );
}

/** La pista de una fila: el contorno del original, la barra (o el rombo, o la partida), lo escrito y las puntas. */
function Pista({ fila, ctx }: { fila: FilaGantt; ctx: Contexto }) {
    const { eje, p, reducir } = ctx;
    const antes = fila.antes;

    return (
        <div className="relative h-[26px] md:h-full">
            {/* El programa original, detrás y en contorno punteado (solo actividades que se movieron). */}
            <AnimatePresence initial={false}>
                {antes && (
                    <motion.span
                        key="antes"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={reducir ? { duration: 0 } : { duration: 0.4, ease: CURVA }}
                        className="absolute top-1/2 -mt-2.5 h-5 border border-dashed"
                        style={{ ...lugarDe(antes.inicio, antes.fin, eje), borderRadius: MEDIDAS_GANTT.radioBarra, borderColor: p.contorno }}
                    />
                )}
            </AnimatePresence>

            {fila.tipo === "partida" ? (
                <BarraPartida fila={fila} ctx={ctx} />
            ) : fila.tipo !== "hito" ? (
                <BarraActividad fila={fila} ctx={ctx} />
            ) : null}

            <Aparece ctx={ctx} className="absolute inset-0">
                <Rotulos fila={fila} ctx={ctx} />
                {fila.despuesDe.map((de) => (
                    <svg
                        key={de}
                        viewBox="0 0 8 8"
                        className="absolute top-1/2 -mt-1 h-2 w-2"
                        style={{ left: `calc(${pct(fila.inicio - eje.desde, eje.dias)} - 8px)` }}
                    >
                        <path d="M8 4 L0 0 L0 8 Z" fill={p.puntaFlecha} />
                    </svg>
                ))}
            </Aparece>

            {/* El rombo va después de la punta que le llega, para quedar encima. Mide 17 px de punta a punta y
                va centrado en su día; cuando el día es más angosto (a 375 px, unos 10; a 768, de 12 a 14),
                la punta, que acaba en el borde del día, se le metía hasta 4 px. En la app, a 18 px por día, la
                punta solo lo toca (GanttCanvas.tsx:476-484). */}
            {fila.tipo === "hito" && (
                <Movible
                    ctx={ctx}
                    className="absolute inset-y-0 flex items-center justify-center"
                    style={{ left: pct(fila.inicio - eje.desde, eje.dias), width: pct(1, eje.dias) }}
                >
                    <span className="block h-3 w-3 shrink-0 rotate-45" style={{ background: p.hito }} />
                </Movible>
            )}
        </div>
    );
}

/** La barra de una actividad (GanttCanvas.tsx:489-579): relleno al 30 %, lo avanzado encima y su borde. */
function BarraActividad({ fila, ctx }: { fila: FilaGantt; ctx: Contexto }) {
    const { eje, p } = ctx;
    const color = colorDe(fila, p);
    const critica = color === p.critica;
    const terminada = fila.avance >= 100;
    return (
        <Movible
            ctx={ctx}
            className="absolute top-1/2 -mt-2.5 h-5 overflow-hidden border"
            style={{
                ...lugarDe(fila.inicio, fila.fin, eje),
                borderRadius: MEDIDAS_GANTT.radioBarra,
                background: conAlfa(color, ALFA_BARRA.relleno),
                borderColor: conAlfa(color, critica ? ALFA_BARRA.bordeCritica : ALFA_BARRA.borde),
            }}
        >
            {fila.avance > 0 && (
                <span
                    className="absolute inset-y-0 left-0"
                    style={{
                        width: `max(${MEDIDAS_GANTT.radioBarra * 2}px, ${fila.avance}%)`,
                        background: terminada ? conAlfa(p.completada, ALFA_BARRA.terminada) : conAlfa(color, ALFA_BARRA.avance),
                    }}
                />
            )}
        </Movible>
    );
}

/** La barra verde de la partida (GanttCanvas.tsx:408-466): con avance, tenue y lo avanzado entero. */
function BarraPartida({ fila, ctx }: { fila: FilaGantt; ctx: Contexto }) {
    const { eje, p } = ctx;
    const fondo = degradado(p);
    // La app la rellena dos veces al 35 % (sin sombra y con sombra): se ve al 1 − 0.65².
    const tenue = 1 - (1 - ALFA_BARRA.partidaConAvance) ** 2;
    return (
        <Movible ctx={ctx} className="absolute top-1/2 -mt-[4.5px] h-[9px]" style={lugarDe(fila.inicio, fila.fin, eje)}>
            <span
                className="absolute inset-0"
                style={{
                    borderRadius: MEDIDAS_GANTT.radioPartida,
                    background: fondo,
                    boxShadow: `0 1px 4px ${p.partidaSombra}`,
                    opacity: fila.avance > 0 ? tenue : 1,
                }}
            />
            {fila.avance > 0 && (
                <span
                    className="absolute inset-y-0 left-0"
                    style={{
                        width: `max(3px, ${fila.avance}%)`,
                        borderRadius: MEDIDAS_GANTT.radioPartida,
                        background: fondo,
                        backgroundSize: `${(10000 / fila.avance).toFixed(2)}% 100%`,
                    }}
                />
            )}
        </Movible>
    );
}

/** Lo escrito: en la barra de una actividad, su nombre y su cifra o solo la cifra; junto a la partida, su %. */
function Rotulos({ fila, ctx }: { fila: FilaGantt; ctx: Contexto }) {
    const { eje, p } = ctx;
    if (fila.tipo === "partida") {
        if (fila.avance <= 0) return null;
        return (
            <span
                className="absolute top-1/2 -mt-2 h-4 whitespace-nowrap font-semibold tabular-nums"
                style={{ left: `calc(${pct(fila.fin + 1 - eje.desde, eje.dias)} + 3px)`, color: p.partidaAvance }}
            >
                {`${fila.avance}%`}
            </span>
        );
    }
    if (!fila.etiqueta) return null;
    const conNombre = segunTramo((tramo) => rotuloEn(fila, tramo, eje) === "nombre");
    const soloCifra = segunTramo((tramo) => rotuloEn(fila, tramo, eje) === "cifra");
    const lugar = lugarDe(fila.inicio, fila.fin, eje);
    return (
        <>
            {conNombre !== OCULTAR.base && (
                <span className={`absolute top-1/2 -mt-2.5 h-5 items-center justify-between gap-2 overflow-hidden px-1.5 ${conNombre}`} style={lugar}>
                    <span className="min-w-0 truncate font-medium" style={{ color: p.rotulo }}>
                        {fila.nombre}
                    </span>
                    <span className={`shrink-0 tabular-nums ${fila.avance > 0 ? "font-semibold" : "font-medium"}`} style={{ color: p.rotulo }}>
                        {fila.etiqueta}
                    </span>
                </span>
            )}
            {soloCifra !== OCULTAR.base && (
                <span
                    className={`absolute top-1/2 -mt-2.5 h-5 items-center justify-center overflow-hidden whitespace-nowrap font-semibold tabular-nums ${soloCifra}`}
                    style={{ ...lugar, color: p.rotuloFuerte }}
                >
                    {fila.etiqueta}
                </span>
            )}
        </>
    );
}

/** El pie de la app (StagingGanttItemsTable.tsx:2470-2486): cuántas actividades y si es borrador, y la leyenda. */
function Pie({
    pie,
    leyenda,
    leyendaOculta,
    tema,
    app,
}: {
    pie: string;
    leyenda: EntradaLeyenda[];
    leyendaOculta: EntradaLeyenda[];
    tema: Tema;
    app: PaletaApp;
}) {
    return (
        <div
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t px-3 py-3 md:px-6"
            style={{ background: app.fondo2, borderColor: app.bordeSuave, color: app.tinta3 }}
        >
            <p className="m-0">{pie}</p>
            <ul role="list" className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {leyenda.map((entrada) => {
                    const oculta = leyendaOculta.includes(entrada);
                    return (
                        <li key={entrada} aria-hidden={oculta || undefined} className={`flex items-center gap-2 ${oculta ? "invisible" : ""}`}>
                            <MuestraGantt tipo={entrada} tema={tema} />
                            {LEYENDA_GANTT[entrada]}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

/**
 * La muestra de una entrada, en la leyenda y en las llamadas de fuera de la ventana: la barra como se
 * ve en el Gantt, sobre el fondo de su fila (así se ve igual sobre el fondo oscuro del sitio). La app
 * pone puntos en su leyenda; aquí van barras para distinguir la completada de la partida, que son verdes
 * las dos.
 */
export function MuestraGantt({ tipo, tema, className = "" }: { tipo: EntradaLeyenda | MarcaGantt; tema?: Tema; className?: string }) {
    const p = PALETA_GANTT[useTemaApp(tema)];
    const fondo = p.filaPar;

    if (tipo === "partida") {
        return (
            <span aria-hidden="true" className={`flex h-3 w-5 shrink-0 items-center rounded-[3px] px-px ${className}`} style={{ background: fondo }}>
                <span className="block h-[5px] w-full rounded-[2px]" style={{ background: degradado(p) }} />
            </span>
        );
    }
    if (tipo === "domingo") {
        return (
            <span
                aria-hidden="true"
                className={`block h-3 w-3 shrink-0 ${className}`}
                style={{
                    background: `linear-gradient(${p.domingo}, ${p.domingo}), ${fondo}`,
                    boxShadow: `inset 1px 0 0 ${p.domingoBorde}, inset -1px 0 0 ${p.domingoBorde}`,
                }}
            />
        );
    }
    if (tipo === "original") {
        return (
            <span
                aria-hidden="true"
                className={`block h-3 w-5 shrink-0 rounded-[3px] border border-dashed ${className}`}
                style={{ background: fondo, borderColor: p.contorno }}
            />
        );
    }
    if (tipo === "flecha") {
        return (
            <span aria-hidden="true" className={`block h-3 w-5 shrink-0 rounded-[3px] ${className}`} style={{ background: fondo }}>
                <svg viewBox="0 0 20 12" className="block h-3 w-5">
                    <path d="M3 3 C 9 3, 7 9, 13 9" fill="none" stroke={p.puntaFlecha} strokeWidth={1} strokeLinecap="round" />
                    <path d="M18 9 L13 6.5 L13 11.5 Z" fill={p.puntaFlecha} />
                </svg>
            </span>
        );
    }
    const color = tipo === "completada" ? p.completada : tipo === "critica" ? p.critica : p.holgura;
    const capas = tipo === "completada" ? [conAlfa(color, ALFA_BARRA.terminada), conAlfa(color, ALFA_BARRA.relleno)] : [conAlfa(color, ALFA_BARRA.relleno)];
    return (
        <span
            aria-hidden="true"
            className={`block h-3 w-5 shrink-0 rounded-[3px] border ${className}`}
            style={{
                background: [...capas.map((c) => `linear-gradient(${c}, ${c})`), fondo].join(", "),
                borderColor: conAlfa(color, tipo === "critica" ? ALFA_BARRA.bordeCritica : ALFA_BARRA.borde),
            }}
        />
    );
}
