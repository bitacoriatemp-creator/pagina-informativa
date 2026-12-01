"use client";

import type { CSSProperties } from "react";
import { ChevronRight } from "lucide-react";
import type { TarjetaChat } from "@/lib/comoFunciona/tipos";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, conAlfa, type PaletaApp, type Tema } from "./tokens";

/* Réplica de una tarjeta del chat de la app (main ebe6848). Los textos llegan de
   src/lib/comoFunciona (log.ts y los que sigan); los colores son los de la app: TEMA_APP de
   tokens.ts más los tokens --chat-* que faltan, escritos abajo con su origen.

   Dos formas, como en la app:
   - Opciones (DecisionPromptCard.tsx): un renglón por opción, numerado en un cuadrito; la
     recomendada va en dorado con su insignia. Los `botones` que traen `detalle` se dibujan igual,
     porque en la app "¿Confirmo el registro?" y "¿Confirmo el retraso?" son esta tarjeta
     (ChatMessage.tsx, buildCaptureDecision): el `principal` como la recomendada (con su
     `insignia`), el de `peligro` en rojo con su flecha, como "Denegar", y los demás como una
     opción más. En la app, el rojo es `variant: "destructive"` y no toca a todo secundario.
   - Propuesta (PropuestaCard.tsx): renglones "Etiqueta: texto", botones lado a lado (uno sobre
     otro en celular) y el pie debajo de los botones.

   Es réplica: solo div y span, sin button, sin tabIndex, sin hover ni cursor de mano; el texto se
   lee con lector de pantalla y el icono va oculto. Letra mínima de 12 px: la insignia (9 px en la
   app), el número (10 px), el detalle y el pie (11.5 px) suben a 12. El rojo de "Denegar" es
   TEMA_APP[tema].peligro (--chat-danger-ink). */

/** Tokens del chat que no están en TEMA_APP (globals.css de la app: :root/.dark y html:not(.dark)). */
interface ColoresChat {
    /** --chat-gold: borde y relleno dorado de la tarjeta y de lo recomendado. */
    oro: string;
    /** --chat-surface: fondo, al 60 %, de las demás opciones y del botón secundario. */
    superficie: string;
    /**
     * Letra de la insignia y del número de la recomendada, que van sobre relleno dorado. La app
     * usa --chat-gold-text (#84663A en claro, #C39767 en oscuro), que ahí da cerca de 3.3 a 1 en
     * claro y 3.7 a 1 en oscuro. Como la letra que sube a 12 px, aquí se oscurece en claro y se
     * aclara en oscuro (#D9B088, el bronce de los enlaces del sitio al pasar el cursor) para
     * llegar a 4.5 a 1 o más en los dos: 4.7 y 4.9 a 1 en el número, que es el peor caso.
     */
    tintaSobreOro: string;
}

const CHAT: Record<Tema, ColoresChat> = {
    claro: { oro: "#A87B4C", superficie: "#FFFFFF", tintaSobreOro: "#6B4F2C" },
    oscuro: { oro: "#C39767", superficie: "#121212", tintaSobreOro: "#D9B088" },
};

/** red-500: borde (20 %) y fondo (4 %) de "Denegar", igual en los dos temas. */
const ROJO = "#EF4444";

/** Brillo de la opción recomendada: en la app es el mismo en los dos temas. */
const BRILLO = "0 0 18px -8px rgba(195,151,103,0.45)";

type Variante = "recomendada" | "otra" | "denegar";

interface FilaProps {
    n: number;
    titulo: string;
    detalle?: string;
    insignia?: string;
    variante: Variante;
    p: PaletaApp;
    c: ColoresChat;
}

/** Un renglón de opción, como los de DecisionPromptCard. */
function Fila({ n, titulo, detalle, insignia, variante, p, c }: FilaProps) {
    const recomendada = variante === "recomendada";
    const denegar = variante === "denegar";
    const caja: CSSProperties = recomendada
        ? { borderColor: conAlfa(c.oro, 0.45), background: conAlfa(c.oro, 0.1), boxShadow: BRILLO }
        : denegar
          ? { borderColor: conAlfa(ROJO, 0.2), background: conAlfa(ROJO, 0.04) }
          : { borderColor: p.borde, background: conAlfa(c.superficie, 0.6) };

    return (
        <div
            role="listitem"
            className={`flex items-start gap-3 rounded-lg border ${recomendada ? "px-3.5 py-3" : "px-3 py-2.5"}`}
            style={caja}
        >
            <div className="mt-0.5 shrink-0">
                {denegar ? (
                    <ChevronRight size={16} aria-hidden="true" style={{ color: conAlfa(p.peligro, 0.6) }} />
                ) : (
                    <span
                        className="flex h-5 w-5 items-center justify-center rounded text-[12px] font-bold leading-none"
                        style={
                            recomendada
                                ? { background: conAlfa(c.oro, 0.25), color: c.tintaSobreOro }
                                : { background: p.hover, color: p.tinta2 }
                        }
                    >
                        {n}
                    </span>
                )}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                        className={`min-w-0 break-words font-semibold leading-5 ${recomendada ? "text-[14px]" : "text-[13px]"}`}
                        style={{ color: denegar ? p.peligro : p.tinta }}
                    >
                        {titulo}
                    </span>
                    {insignia && (
                        <span
                            className="shrink-0 rounded px-1.5 py-0.5 text-[12px] font-bold uppercase leading-4 tracking-wider"
                            style={{ background: conAlfa(c.oro, 0.2), color: c.tintaSobreOro }}
                        >
                            {insignia}
                        </span>
                    )}
                </div>
                {detalle && (
                    <div className="mt-0.5 break-words text-[12px] leading-snug" style={{ color: p.tinta2 }}>
                        {detalle}
                    </div>
                )}
            </div>
        </div>
    );
}

interface Props extends TarjetaChat {
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
    className?: string;
}

export default function TarjetaPregunta({
    titulo,
    subtitulo,
    opciones,
    renglones,
    pie,
    botones,
    tema,
    className = "",
}: Props) {
    const temaActivo = useTemaApp(tema);
    const p = TEMA_APP[temaActivo];
    const c = CHAT[temaActivo];
    const listaDeBotones = botones ?? [];
    const botonesConDetalle = listaDeBotones.some((b) => Boolean(b.detalle));

    return (
        <div
            className={`w-full min-w-0 cursor-default rounded-xl border p-4 font-sans tabular-nums ${className}`}
            style={{
                borderColor: conAlfa(c.oro, 0.25),
                background: `linear-gradient(to bottom, ${conAlfa(c.oro, 0.06)}, ${conAlfa(c.oro, 0)})`,
                color: p.tinta,
            }}
        >
            <div className="break-words text-[14px] font-semibold leading-5">{titulo}</div>
            {subtitulo && (
                <div className="mt-1 break-words text-[12px] leading-4" style={{ color: p.tinta2 }}>
                    {subtitulo}
                </div>
            )}

            {opciones && opciones.length > 0 && (
                <div role="list" className="mt-3 flex flex-col gap-2">
                    {opciones.map((o, i) => (
                        <Fila
                            key={o.titulo}
                            n={i + 1}
                            titulo={o.titulo}
                            detalle={o.detalle}
                            insignia={o.insignia}
                            variante={o.recomendada ? "recomendada" : "otra"}
                            p={p}
                            c={c}
                        />
                    ))}
                </div>
            )}

            {renglones && renglones.length > 0 && (
                <div role="list" className="mt-2.5 flex flex-col gap-1">
                    {renglones.map((r, i) => (
                        <div key={`${r.etiqueta}-${i}`} role="listitem" className="break-words text-[13px] leading-snug">
                            {`${r.etiqueta}: ${r.texto}`}
                        </div>
                    ))}
                </div>
            )}

            {listaDeBotones.length > 0 &&
                (botonesConDetalle ? (
                    <div role="list" className="mt-3 flex flex-col gap-2">
                        {listaDeBotones.map((b, i) => (
                            <Fila
                                key={b.texto}
                                n={i + 1}
                                titulo={b.texto}
                                detalle={b.detalle}
                                insignia={b.insignia}
                                variante={b.principal ? "recomendada" : b.peligro ? "denegar" : "otra"}
                                p={p}
                                c={c}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                        {listaDeBotones.map((b) => (
                            <span
                                key={b.texto}
                                className="inline-flex items-center justify-center rounded-lg border px-4 py-2.5 text-center text-[14px] font-semibold leading-5"
                                style={
                                    b.principal
                                        ? { borderColor: conAlfa(c.oro, 0.45), background: conAlfa(c.oro, 0.1), color: p.tinta }
                                        : { borderColor: p.borde, background: conAlfa(c.superficie, 0.6), color: p.tinta2 }
                                }
                            >
                                {b.texto}
                            </span>
                        ))}
                    </div>
                ))}

            {pie && (
                <div className="mt-2.5 break-words text-[12px] leading-snug" style={{ color: p.tinta3 }}>
                    {pie}
                </div>
            )}
        </div>
    );
}
