"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, type Tema } from "./tokens";

/* Réplica chica de la línea de la guía del día de la app (main ebe6848,
   src/components/chat/GuiaDelDia.tsx:528-548): la barra fija de arriba del
   chat, plegada. El icono del calendario en el dorado del chat, la línea
   "Hoy · …" en la tinta secundaria y la flecha de desplegar.

   - Colores de la app: borde --chat-line, fondo --chat-surface al 70 % y
     sombra --chat-shadow (globals.css de la app). El borde, la sombra y las
     tintas vienen de TEMA_APP; el dorado y la superficie, abajo, con su origen.
   - Sin el desenfoque de la app (backdrop-blur-md): aquí la barra va sobre un
     fondo liso, y bajo 768 px el sitio no usa backdrop-filter.
   - En la app la línea se corta con puntos suspensivos y la fila mide 38 px;
     aquí baja a un segundo renglón, para que se lea completa en el celular.
   - Es réplica: div y span, sin button, sin tabIndex, sin hover ni cursor de
     mano. Los iconos van ocultos; el texto se lee con lector de pantalla.
   - El tema lo pone la VentanaApp que la envuelve, o la propiedad `tema`. */

/** --chat-gold de la app: #A87B4C en claro y #C39767 en oscuro (globals.css:129 y :84). */
const ORO: Record<Tema, string> = { claro: "#A87B4C", oscuro: "#C39767" };

/** --chat-surface al 70 %: blanco en claro y #121212 en oscuro (globals.css:123 y :78). */
const SUPERFICIE: Record<Tema, string> = { claro: "rgba(255,255,255,0.70)", oscuro: "rgba(18,18,18,0.70)" };

interface Props {
    /** La línea, como la arma la app ("Hoy · 2 partidas · Siguiente: registra avance"). */
    linea: string;
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
    className?: string;
}

export default function GuiaDelDia({ linea, tema, className = "" }: Props) {
    const temaActivo = useTemaApp(tema);
    const p = TEMA_APP[temaActivo];

    return (
        <div
            className={`w-full min-w-0 cursor-default overflow-hidden rounded-xl border font-sans ${className}`}
            style={{ borderColor: p.borde, background: SUPERFICIE[temaActivo], boxShadow: p.sombra }}
        >
            <div className="flex min-h-[38px] items-center gap-2 py-2 pl-3 pr-2.5">
                <CalendarDays size={14} aria-hidden="true" className="shrink-0" style={{ color: ORO[temaActivo] }} />
                <span className="min-w-0 flex-1 break-words text-[12.5px] leading-snug" style={{ color: p.tinta2 }}>
                    {linea}
                </span>
                <ChevronDown size={14} aria-hidden="true" className="shrink-0" style={{ color: p.icono }} />
            </div>
        </div>
    );
}
