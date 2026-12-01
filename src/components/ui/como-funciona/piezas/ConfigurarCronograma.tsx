"use client";

import type { CSSProperties, ReactNode } from "react";
import { Building2, CalendarDays, CalendarOff, Check, Clock, HardHat, Plus, type LucideIcon } from "lucide-react";
import { CONFIGURAR_CRONOGRAMA as C } from "@/lib/comoFunciona/calendar";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, conAlfa, type PaletaApp, type Tema } from "./tokens";

/* Réplica de la ventana "Configurar cronograma" de la app (main ebe6848):
   CalendarOptionsModal.tsx y, para "Días que no se trabaja", DiasSinTrabajo.tsx.
   Los textos llegan de src/lib/comoFunciona/calendar.ts (CONFIGURAR_CRONOGRAMA),
   con su archivo y línea.

   - Sus tres grupos, en el orden de la app: "Fechas de la obra" (solo el inicio:
     "Fecha de entrega" no se dibuja, plan 8.3), "Horario de trabajo" (con
     "Lunes a sábado · 8 h" marcado, su resumen y la casilla de restricciones
     urbanas) y "Días que no se trabaja" (festivos oficiales marcados, como la
     app los trae de inicio, y los siete días de costumbre del periodo, sin
     marcar). Abajo, "Cancelar" y "Generar Cronograma".
   - Va dentro de una VentanaApp, que pone el tema: nada es control. Botones,
     casillas y campos son span y div, sin tabIndex, sin cursor de mano ni hover;
     las casillas van con aria-hidden y su estado lo dice la descripción de la
     ventana.
   - Colores de la app (TEMA_APP y las clases de Tailwind de la ventana, escritas
     abajo con su valor). La letra de 11 px de la app (horarios rápidos, días)
     sube a 12. El botón "Generar Cronograma" va en blue-600, el color de la app
     al pasar el cursor: con blue-500, el de reposo, la letra blanca da 3.7 a 1 y
     con blue-600 llega a 5.2 a 1.
   - Sin anchos fijos: en celular el campo de la fecha ocupa todo el ancho y los
     horarios se acomodan en renglones.
   - Lleva la sombra chica de tarjeta (p.sombra), como GuiaDelDia y PantallaApp:
     la grande de la ventana de la app (shadow-2xl, aquí p.sombraPop) se cortaría
     en recto contra el marco de la VentanaApp, que lleva overflow-hidden y de 12
     a 24 px de relleno. */

/** blue-500 de la app: caja del casco (bg-blue-500/10) y casilla marcada (accent-blue-500). */
const AZUL = "#3B82F6";
/** blue-600: el fondo de "Generar Cronograma" (ver arriba). */
const AZUL_BOTON = "#2563EB";
/** amber-500 de la app: el horario marcado y la caja del resumen. */
const AMBAR = "#F59E0B";

/** Borde de una casilla sin marcar, con 3 a 1 o más sobre la tarjeta. */
const BORDE_CASILLA: Record<Tema, string> = {
    claro: "rgba(42,36,30,0.45)",
    oscuro: "rgba(255,255,255,0.4)",
};

interface Props {
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
    className?: string;
}

export default function ConfigurarCronograma({ tema, className = "" }: Props) {
    const t = useTemaApp(tema);
    const p = TEMA_APP[t];
    const barra: CSSProperties = { borderColor: p.borde, background: p.hover };

    return (
        <div
            className={`w-full min-w-0 overflow-hidden rounded-2xl border font-sans tabular-nums ${className}`}
            style={{ background: p.tarjeta, borderColor: p.borde, boxShadow: p.sombra, color: p.tinta }}
        >
            {/* Cabecera (CalendarOptionsModal.tsx:164-186) */}
            <div className="flex items-center gap-3 border-b px-4 py-3.5 sm:px-5" style={barra}>
                <span className="flex shrink-0 rounded-xl p-2" style={{ background: conAlfa(AZUL, 0.1) }}>
                    <HardHat size={20} aria-hidden="true" style={{ color: p.info }} />
                </span>
                <div className="min-w-0">
                    <div className="text-[16px] font-semibold leading-snug tracking-tight">{C.titulo}</div>
                    <div className="mt-0.5 text-[12px] leading-relaxed" style={{ color: p.tinta2 }}>
                        {C.subtitulo}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-5 p-4 sm:p-5">
                {/* 1. Fechas de la obra (:191-222) */}
                <Grupo icono={CalendarDays} color={p.info} titulo={C.fechas.titulo}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="min-w-0">
                            <div className="text-[12px] font-medium leading-tight" style={{ color: p.tinta2 }}>
                                {C.fechas.inicio}
                            </div>
                            <div
                                className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[14px] leading-5"
                                style={{ borderColor: p.borde, background: p.tarjeta }}
                            >
                                <span className="min-w-0 truncate">{C.fechas.valorInicio}</span>
                                <CalendarDays size={15} aria-hidden="true" className="shrink-0" style={{ color: p.tinta3 }} />
                            </div>
                        </div>
                    </div>
                </Grupo>

                <Separador p={p} />

                {/* 2. Horario de trabajo (:247-351) */}
                <Grupo icono={Clock} color={p.avisoTinta} titulo={C.horario.titulo}>
                    <div className="flex flex-wrap gap-1.5">
                        {C.horario.opciones.map((opcion) => (
                            <span
                                key={opcion.texto}
                                className="rounded-lg border px-2.5 py-1.5 text-[12px] font-medium leading-4"
                                style={
                                    opcion.marcada
                                        ? { background: conAlfa(AMBAR, 0.1), borderColor: AMBAR, color: p.avisoTinta }
                                        : { background: p.tarjeta, borderColor: p.borde, color: p.tinta2 }
                                }
                            >
                                {opcion.texto}
                            </span>
                        ))}
                    </div>
                    <div
                        className="mt-3 flex items-center gap-2 rounded-xl border p-3"
                        style={{ background: conAlfa(AMBAR, 0.05), borderColor: conAlfa(AMBAR, 0.15) }}
                    >
                        <Clock size={14} aria-hidden="true" className="shrink-0" style={{ color: p.avisoTinta }} />
                        <span className="text-[12px] leading-relaxed" style={{ color: p.tinta2 }}>
                            {C.horario.resumen}
                        </span>
                    </div>
                    <div className="mt-3 flex items-start gap-3 rounded-xl border p-3" style={{ borderColor: p.borde, background: p.tarjeta }}>
                        <Casilla marcada={false} tema={t} />
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <Building2 size={13} aria-hidden="true" className="shrink-0" style={{ color: p.tinta3 }} />
                                <span className="text-[12px] font-semibold leading-tight tracking-tight" style={{ color: p.tinta2 }}>
                                    {C.horario.restricciones.titulo}
                                </span>
                            </div>
                            <div className="mt-1 text-[12px] leading-relaxed" style={{ color: p.tinta2 }}>
                                {C.horario.restricciones.texto}
                            </div>
                        </div>
                    </div>
                </Grupo>

                <Separador p={p} />

                {/* 3. Días que no se trabaja (DiasSinTrabajo.tsx:105-188) */}
                <Grupo icono={CalendarOff} color={p.info} titulo={C.descansos.titulo}>
                    <div className="flex items-center justify-between gap-3 rounded-xl border p-3" style={{ borderColor: p.borde }}>
                        <span className="text-[12px] font-medium leading-snug">{C.descansos.festivos}</span>
                        <Casilla marcada tema={t} />
                    </div>

                    <div className="mt-3">
                        <div className="text-[12px] font-medium" style={{ color: p.tinta2 }}>
                            {C.descansos.costumbre.titulo}
                        </div>
                        <div className="mt-1.5 grid gap-1 sm:grid-cols-2">
                            {C.descansos.costumbre.dias.map((dia) => (
                                <div key={dia.nombre} className="flex items-center gap-2 text-[12px] leading-snug" style={{ color: p.tinta2 }}>
                                    <Casilla marcada={false} tema={t} chica />
                                    <span>
                                        <span className="tabular-nums">{dia.fecha}</span> · {dia.nombre}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-3">
                        <div className="text-[12px] font-medium" style={{ color: p.tinta2 }}>
                            {C.descansos.propios.titulo}
                        </div>
                        <div className="mt-1 text-[12px] leading-snug" style={{ color: p.tinta3 }}>
                            {C.descansos.propios.ejemplo}
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium" style={{ color: p.info }}>
                            <Plus size={12} aria-hidden="true" />
                            {C.descansos.propios.agregar}
                        </div>
                    </div>
                </Grupo>
            </div>

            {/* Pie (:374-401). Abajo de sm, pie y botones con 12 px de relleno y 8 entre ellos: así
                van lado a lado como en la app, a 360 y a 375 px (piden unos 255 px; el pie deja unos
                260 a 360 y unos 275 a 375). Con 16 px y 12 entre ellos pedían unos 275 y no cabían. */}
            <div className="flex flex-wrap justify-end gap-2 border-t px-3 py-3.5 sm:gap-3 sm:px-5" style={barra}>
                <span
                    className="inline-flex h-10 items-center justify-center rounded-md border px-3 text-[14px] font-medium sm:px-4"
                    style={{ borderColor: p.borde, color: p.tinta }}
                >
                    {C.botones.cancelar}
                </span>
                <span
                    className="inline-flex h-10 items-center justify-center rounded-md px-3 text-[14px] font-medium text-white sm:px-4"
                    style={{ background: AZUL_BOTON }}
                >
                    {C.botones.generar}
                </span>
            </div>
        </div>
    );
}

/** Un grupo de la ventana: su título con icono de color y lo de adentro. */
function Grupo({ icono: Icono, color, titulo, children }: { icono: LucideIcon; color: string; titulo: string; children: ReactNode }) {
    return (
        <div>
            <div className="mb-3 flex items-center gap-2 text-[14px] font-semibold leading-snug tracking-tight">
                <Icono size={15} aria-hidden="true" className="shrink-0" style={{ color }} />
                {titulo}
            </div>
            {children}
        </div>
    );
}

function Separador({ p }: { p: PaletaApp }) {
    return <div aria-hidden="true" className="h-px" style={{ background: p.bordeSuave }} />;
}

/** Casilla dibujada: marcada en azul con su palomita (accent-blue-500 de la app) o vacía. */
function Casilla({ marcada, tema, chica = false }: { marcada: boolean; tema: Tema; chica?: boolean }) {
    const p = TEMA_APP[tema];
    return (
        <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-[4px] border ${chica ? "h-3.5 w-3.5" : "h-4 w-4"}`}
            style={marcada ? { background: AZUL, borderColor: AZUL } : { background: p.tarjeta, borderColor: BORDE_CASILLA[tema] }}
        >
            {marcada && <Check size={chica ? 10 : 12} strokeWidth={3} color="#FFFFFF" />}
        </span>
    );
}
