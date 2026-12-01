"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { assetPath } from "@/lib/assetPath";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, type Tema } from "./tokens";

/* Réplica de un mensaje del chat de la app (ChatMessage.tsx de main ebe6848).

   - De la persona (:712-752): burbuja a la derecha, esquina de arriba a la
     derecha más cerrada, borde fino y letra de 15 px. Fondo --chat-user-bubble.
   - De BitacorIA (:794-822): sin burbuja; la marca a la izquierda, el nombre
     "BitacorIA" con "IA" en dorado y el texto, en la tinta secundaria del chat,
     15 px y renglón de 1.8, como .bitacoria-prose (globals.css de la app,
     :466-472). Lo que llega como `children` va debajo, como la app pone su
     tarjeta de decisión (:1240-1252, con mt-3).
   - La app pinta la marca en café (logo_solo_dibujo_cafe.png), que este sitio no
     tiene: aquí va logo_solo_dibujo.png, el mismo isotipo, y en oscuro se vuelve
     blanco (el tono "blanco" de BitacoriaMark de la app).
   - La marca va en su proporción: BitacoriaMark de 24 px con el height:auto del
     preflight sale de 24 x 46 (ChatMessage.tsx:810 de la app), en un cuadro de
     32 px del que sobresale arriba y abajo. Se declara 24 x 46 para que next/image
     no avise (el PNG mide 278 x 528). El "IA" va en el dorado
     de texto de la app (TEMA_APP.dorado, 4.5 a 1 o más) y no en --chat-gold.
   - Va dentro de una VentanaApp: nada es control; el texto se lee y la marca va
     con alt vacío y aria-hidden. */

/** --chat-user-bubble de la app (globals.css: :86 en oscuro, :131 en claro). */
const BURBUJA: Record<Tema, string> = {
    claro: "#FFFFFF",
    oscuro: "rgba(39,39,42,0.60)",
};

interface Props {
    de: "persona" | "bitacoria";
    texto: string;
    /** Lo que va debajo del texto de BitacorIA (una TarjetaPregunta). */
    children?: ReactNode;
    /** Tema de la app que se imita. Si no llega, el de la VentanaApp que la envuelve. */
    tema?: Tema;
    className?: string;
}

export default function MensajeChat({ de, texto, children, tema, className = "" }: Props) {
    const t = useTemaApp(tema);
    const p = TEMA_APP[t];

    if (de === "persona") {
        return (
            <div className={`flex justify-end ${className}`}>
                <div
                    className="max-w-[85%] break-words rounded-2xl rounded-tr-md border px-4 py-3 text-[15px] leading-relaxed sm:max-w-[75%]"
                    style={{ background: BURBUJA[t], borderColor: p.borde, color: p.tinta }}
                >
                    {texto}
                </div>
            </div>
        );
    }

    return (
        <div className={`flex items-start gap-3 ${className}`}>
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center">
                <Image
                    src={assetPath("/images/logo_solo_dibujo.png")}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={46}
                    className={`object-contain ${t === "oscuro" ? "brightness-0 invert" : ""}`}
                />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="text-[13px] font-bold tracking-wide" style={{ color: p.tinta }}>
                    Bitacor<span style={{ color: p.dorado }}>IA</span>
                </div>
                <p className="break-words text-[15px] leading-[1.8]" style={{ color: p.tinta2 }}>
                    {texto}
                </p>
                {children && <div className="mt-3 min-w-0">{children}</div>}
            </div>
        </div>
    );
}
