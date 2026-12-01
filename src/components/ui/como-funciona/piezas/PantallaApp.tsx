"use client";

import type { CSSProperties } from "react";
import {
    Bell,
    Book,
    CalendarDays,
    ChevronDown,
    FileText,
    List,
    Menu,
    Mic,
    Moon,
    Plus,
    Send,
    SunDim,
    type LucideIcon,
} from "lucide-react";
import { ISLA_OBRA_EN_MARCHA, type ModuloDeLaIsla, type ParteDePantalla, type TextosPantalla } from "@/lib/comoFunciona/island";
import IslaApp from "./IslaApp";
import { useTemaApp } from "./TemaApp";
import { ACENTO, COLOR_ISLA, TEMA_APP, TINTA, conAlfa, type Tema } from "./tokens";

/* Réplica simplificada de la pantalla principal de la app: el chat de una obra con la
   conversación vacía (app main ebe6848). Los textos llegan por propiedad (PANTALLA_APP de
   src/lib/comoFunciona/island.ts) y el acomodo es el de la captura c03-chat-vacio.png de
   octubre:
   - Arriba (ChatHeader.tsx:87-174): las tres rayas del menú de la obra, la isla al
     centro y, a la derecha, el botón del tema y la campana.
   - La guía del día plegada (GuiaDelDia.tsx:527-548): su icono, la línea y la flecha.
   - Al centro (chat/page.tsx:4839-5124): la insignia con la obra, el saludo en letra con
     remates, la caja para escribir (ChatInputArea.tsx) y las pastillas de arranque.
   - Con menos de 768 px, como en la app, la isla sale del encabezado (ChatHeader.tsx:103,
     ocultarIsla) y va en una barra al pie (chat/page.tsx:4378-4411): 64 px de alto, el
     segundo fondo al 90 % y una raya arriba, como la de MarcoTelefono. En cada ancho se ve
     una sola isla: la otra va con display none, así que el lector de pantalla tampoco la
     anuncia. Su llamada va con ella; en celular queda debajo de la de la caja.
   Se dibuja una obra con catálogo aprobado y cronograma aplicado: la isla va en morado,
   con sus puntos verde y azul y el borde fijo, sin cometa, y con el punto que late en
   Smart Log, porque el siguiente paso es registrar el avance: el mismo que dicen la guía
   del día y la pastilla resaltada (ISLA_OBRA_EN_MARCHA de island.ts).

   Es réplica: solo div y span, sin button, sin tabIndex, sin hover ni cursor de mano. El
   texto se lee con lector de pantalla y los iconos van ocultos; la isla es un role="img"
   con su frase. Letra mínima de 12 px: la insignia y la línea de la guía (11.25 y 12.5 px
   en la app) suben a 12 y 13. En celular nada lleva ancho fijo y lo demás se acomoda en
   renglones. La isla va a escala 1 (16 px), como en la app: 176 px de ancho, que caben en
   el encabezado desde md y en la barra del pie a 320 px de pantalla. La barra no lleva
   desenfoque: abajo de 768 px el sitio no usa backdrop-filter.

   Las llamadas: un número sobre cada parte (`llamadas`), oculto para lectores de
   pantalla; la frase de cada número va en una lista fuera de la réplica. El número va
   en font-sans, como todo lo de adentro de una VentanaApp (plan, sección 6). */

/** Tokens del chat que no están en TEMA_APP (globals.css de la app, :73-117 y :119-157). */
const CHAT: Record<Tema, { oro: string; caja: string; superficie: string }> = {
    /** --chat-gold (#A87B4C en claro, #C39767 en oscuro), --chat-input y --chat-surface. */
    claro: { oro: "#A87B4C", caja: "#FFFFFF", superficie: "#FFFFFF" },
    oscuro: { oro: "#C39767", caja: "#0A0A0A", superficie: "#121212" },
};

/**
 * Letra de la pastilla resaltada de Smart Log, que va sobre relleno dorado. La app usa
 * --chat-gold-text (#84663A en claro), que ahí da 4.45 a 1; se oscurece al mismo tono que
 * la tinta sobre dorado de TarjetaPregunta para llegar a 4.5 a 1 o más (6.3 a 1).
 */
const TINTA_SOBRE_ORO: Record<Tema, string> = { claro: "#6B4F2C", oscuro: TINTA.oscuro.log };

/** Número de las llamadas: tinta sobre crema del sitio con el bronce de la isla. Lo usa también la lista. */
export const COLORES_LLAMADA = {
    fondo: "#1a120c",
    tinta: ACENTO.island,
    borde: conAlfa(ACENTO.island, 0.5),
} as const;

/** Iconos de las pastillas, los de la app (chat/page.tsx:5059, :5079 y :5123). */
const ICONO_PASTILLA: Record<ModuloDeLaIsla, LucideIcon> = {
    concepts: FileText,
    calendar: CalendarDays,
    log: Book,
};

/**
 * Borde, relleno y tinta de una pastilla (chat/page.tsx:5001-5021): en reposo, borde al
 * 20 % del color del módulo; la del siguiente paso, borde al 50 %, relleno al 10 % y un
 * brillo. Smart Log toma el dorado del chat. Verde, azul y café: los del sitio.
 */
function estiloPastilla(m: ModuloDeLaIsla, principal: boolean, t: Tema): CSSProperties {
    const base = m === "log" ? CHAT[t].oro : COLOR_ISLA[m];
    if (!principal) return { borderColor: conAlfa(base, 0.2), color: TINTA[t][m] };
    return {
        borderColor: conAlfa(base, 0.5),
        background: conAlfa(base, 0.1),
        color: m === "log" ? TINTA_SOBRE_ORO[t] : TINTA[t][m],
        boxShadow: `0 0 24px -12px ${conAlfa(COLOR_ISLA[m], 0.7)}`,
    };
}

/** El número de una llamada, montado en la esquina de su parte. */
function Llamada({ n, lado = "izquierda" }: { n?: number; lado?: "izquierda" | "derecha" }) {
    if (n === undefined) return null;
    return (
        <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-2.5 z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full font-sans text-[12px] font-bold leading-none ${
                lado === "izquierda" ? "-left-2.5" : "-right-2.5"
            }`}
            style={{ background: COLORES_LLAMADA.fondo, color: COLORES_LLAMADA.tinta, border: `1px solid ${COLORES_LLAMADA.borde}` }}
        >
            {n}
        </span>
    );
}

/**
 * La isla de la réplica con su llamada. Se monta dos veces: en el encabezado desde md y en
 * la barra del pie abajo de md; `className` dice en qué anchos se ve.
 */
function IslaDeLaPantalla({ tema, etiqueta, n, className = "" }: { tema: Tema; etiqueta: string; n?: number; className?: string }) {
    return (
        <div className={`relative shrink-0 ${className}`}>
            <IslaApp tema={tema} {...ISLA_OBRA_EN_MARCHA} etiquetaAccesible={etiqueta} className="text-[16px]" />
            <Llamada n={n} />
        </div>
    );
}

interface Props {
    textos: TextosPantalla;
    /** Número de la llamada de cada parte; la parte sin número va sin llamada. */
    llamadas?: Partial<Record<ParteDePantalla, number>>;
    /** Frase de la isla para lectores de pantalla. */
    etiquetaIsla: string;
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
}

export default function PantallaApp({ textos, llamadas = {}, etiquetaIsla, tema }: Props) {
    const t = useTemaApp(tema);
    const p = TEMA_APP[t];
    const IconoTema = t === "claro" ? Moon : SunDim;

    return (
        <div className="font-sans" style={{ background: p.fondo, color: p.tinta }}>
            {/* Encabezado: menú de la obra, la isla (desde md) y, a la derecha, tema y campana */}
            <div className="flex items-center gap-2 px-4 pb-2 pt-4 sm:px-6 md:px-8 md:pt-5">
                <div className="flex flex-1 items-center">
                    <span className="relative flex h-8 w-8 items-center justify-center" style={{ color: p.tinta2 }}>
                        <Menu size={16} aria-hidden="true" />
                        <Llamada n={llamadas.menu} lado="derecha" />
                    </span>
                </div>
                <IslaDeLaPantalla tema={t} etiqueta={etiquetaIsla} n={llamadas.isla} className="hidden md:block" />
                <div className="flex flex-1 items-center justify-end gap-1 sm:gap-3" style={{ color: p.icono }}>
                    <span className="flex h-8 w-8 items-center justify-center">
                        <IconoTema size={19} aria-hidden="true" />
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center">
                        <Bell size={19} aria-hidden="true" />
                    </span>
                </div>
            </div>

            {/* La guía del día, plegada */}
            <div className="mx-auto mt-3 w-full max-w-3xl px-4 sm:px-6">
                <div
                    className="relative flex min-h-[38px] items-center gap-2 rounded-xl border py-2 pl-3 pr-2.5"
                    style={{ borderColor: p.borde, background: conAlfa(CHAT[t].superficie, 0.7), boxShadow: p.sombra }}
                >
                    <CalendarDays size={14} aria-hidden="true" className="shrink-0" style={{ color: CHAT[t].oro }} />
                    <span className="min-w-0 flex-1 text-[13px] leading-snug" style={{ color: p.tinta2 }}>
                        {textos.guia}
                    </span>
                    <ChevronDown size={14} aria-hidden="true" className="shrink-0" style={{ color: p.icono }} />
                    <Llamada n={llamadas.guia} />
                </div>
            </div>

            {/* La conversación vacía: insignia, saludo, caja y pastillas */}
            <div className="flex flex-col items-center px-4 pb-10 pt-10 sm:px-6 md:pb-14 md:pt-16">
                <div
                    className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border px-3 py-1.5 text-[12px]"
                    style={{ background: p.hover, borderColor: p.borde }}
                >
                    <span className="flex items-center gap-1.5" style={{ color: p.tinta2 }}>
                        <FileText size={12} aria-hidden="true" className="shrink-0" />
                        {textos.obra}
                    </span>
                    <span aria-hidden="true" style={{ color: p.tinta3 }}>
                        ·
                    </span>
                    <span className="flex items-center gap-1.5" style={{ color: p.okTinta }}>
                        <List size={12} aria-hidden="true" className="shrink-0" />
                        {textos.insignia}
                    </span>
                </div>

                {/* El saludo: en la app es su h1, con remates y letra ligera. Aquí un p:
                    el único h1 de la página es el oculto de page.tsx. */}
                <p
                    className="mt-6 max-w-2xl text-balance text-center font-serif text-[26px] font-light leading-tight tracking-wide sm:text-[32px] md:mt-8 md:text-[40px]"
                    style={{ color: p.tinta }}
                >
                    {textos.titulo}
                </p>

                <div className="relative mt-6 w-full max-w-3xl md:mt-8">
                    <div
                        className="flex items-end gap-1 rounded-2xl border px-2 py-1.5"
                        style={{ background: CHAT[t].caja, borderColor: p.borde, boxShadow: p.sombra }}
                    >
                        <span className="flex shrink-0 p-1.5" style={{ color: p.tinta2 }}>
                            <Plus size={19} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 px-2 py-1.5 text-[14px] leading-relaxed md:text-[15px]" style={{ color: p.tinta3 }}>
                            {textos.placeholder}
                        </span>
                        <span className="mr-1 flex shrink-0 p-1.5" style={{ color: p.tinta2 }}>
                            <Mic size={16} aria-hidden="true" />
                        </span>
                        <span className="flex shrink-0 rounded-lg p-2" style={{ background: p.hover, color: conAlfa(p.tinta3, 0.8) }}>
                            <Send size={16} aria-hidden="true" />
                        </span>
                    </div>
                    <Llamada n={llamadas.caja} />
                </div>

                <div className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
                    {textos.pastillas.map((pastilla) => {
                        const Icono = ICONO_PASTILLA[pastilla.modulo];
                        return (
                            <span
                                key={pastilla.texto}
                                className="flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] leading-snug"
                                style={estiloPastilla(pastilla.modulo, pastilla.principal === true, t)}
                            >
                                <Icono size={15} aria-hidden="true" className="shrink-0" />
                                {pastilla.texto}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* Abajo de md, la barra del pie con la isla, como en el teléfono */}
            <div
                className="flex h-16 items-center justify-center border-t px-3 md:hidden"
                style={{ background: conAlfa(p.fondo2, 0.9), borderColor: p.borde }}
            >
                <IslaDeLaPantalla tema={t} etiqueta={etiquetaIsla} n={llamadas.isla} />
            </div>
        </div>
    );
}
