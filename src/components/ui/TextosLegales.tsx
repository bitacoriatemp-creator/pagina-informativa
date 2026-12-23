"use client";

import { useRef, type ReactNode } from "react";
import {
    CORREO_LEGAL,
    ENLACE_WHATSAPP_LEGAL,
    FECHA_LEGAL,
    VERSION_LEGAL,
    WHATSAPP_LEGAL,
} from "@/lib/legales";
import { AVISO, TERMINOS, type BloqueLegal, type TextoLegal } from "@/lib/textosLegales";

/* ══════════════════════════════════════════════════════════════
   TextosLegales — pinta los Términos y el Aviso de Privacidad
   ──────────────────────────────────────────────────────────────
   Aquí no se escribe texto legal: vive en src/lib/textosLegales.ts. Lo usa el
   pie (FooterSection) dentro de su ventana, con el mismo estilo que las
   preguntas frecuentes.
   ══════════════════════════════════════════════════════════════ */

const ENLACE = "text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

/** El correo y el WhatsApp del texto se pueden tocar: así se pide una baja o un dato. */
function conEnlaces(texto: string): ReactNode[] {
    return texto.split(/(bitacoria\.temp@gmail\.com|\+52 271 409 5316)/).map((parte, i) => {
        if (parte === CORREO_LEGAL) {
            return <a key={i} href={`mailto:${CORREO_LEGAL}`} className={`${ENLACE} break-words`}>{parte}</a>;
        }
        if (parte === WHATSAPP_LEGAL) {
            return (
                <a key={i} href={ENLACE_WHATSAPP_LEGAL} target="_blank" rel="noopener noreferrer" className={`${ENLACE} whitespace-nowrap`}>
                    {parte}
                </a>
            );
        }
        return parte;
    });
}

/** Texto con **negritas**, correo y WhatsApp con enlace. */
function Linea({ texto }: { texto: string }) {
    return (
        <>
            {texto.split(/(\*\*[^*]+\*\*)/).map((parte, i) =>
                parte.startsWith("**") && parte.endsWith("**")
                    ? <strong key={i} className="font-semibold text-white">{conEnlaces(parte.slice(2, -2))}</strong>
                    : <span key={i}>{conEnlaces(parte)}</span>,
            )}
        </>
    );
}

function Bloque({ bloque }: { bloque: BloqueLegal }) {
    if (typeof bloque !== "string") {
        return (
            <ul className="list-disc space-y-1.5 pl-5 marker:text-white/30">
                {bloque.map((punto, i) => <li key={i}><Linea texto={punto} /></li>)}
            </ul>
        );
    }
    return <p><Linea texto={bloque} /></p>;
}

function Documento({ texto, tituloResumen }: { texto: TextoLegal; tituloResumen: string }) {
    const secciones = useRef<(HTMLElement | null)[]>([]);

    /* Son textos largos: el índice baja a la sección dentro de la ventana. */
    const irA = (i: number) => {
        const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        secciones.current[i]?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
    };

    return (
        <div className="divide-y divide-white/[0.07] text-[15px] leading-relaxed text-white/60 [&>*]:py-6 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
            <div className="space-y-5">
                <p><strong className="text-white">Última actualización:</strong> {FECHA_LEGAL}. Versión {VERSION_LEGAL}.</p>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                    <h5 className="mb-3 text-[15px] font-semibold text-[#f5f0e8]">{tituloResumen}</h5>
                    <Bloque bloque={texto.resumen} />
                </div>
                <details className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:px-5">
                    <summary className="cursor-pointer text-[15px] font-semibold text-[#f5f0e8]">Índice</summary>
                    <ul className="mt-3 space-y-1">
                        {texto.secciones.map((seccion, i) => (
                            <li key={seccion.titulo}>
                                <button
                                    type="button"
                                    onClick={() => irA(i)}
                                    className="w-full rounded-md py-1 text-left transition-colors hover:text-white"
                                >
                                    {seccion.titulo}
                                </button>
                            </li>
                        ))}
                    </ul>
                </details>
            </div>
            {texto.secciones.map((seccion, i) => (
                <section key={seccion.titulo} ref={(el) => { secciones.current[i] = el; }}>
                    <h5 className="mb-3 text-[15px] font-semibold text-[#f5f0e8]">{seccion.titulo}</h5>
                    <div className="space-y-3">
                        {seccion.cuerpo.map((bloque, j) => <Bloque key={j} bloque={bloque} />)}
                    </div>
                </section>
            ))}
        </div>
    );
}

export function TerminosCuerpo() {
    return <Documento texto={TERMINOS} tituloResumen="Lo más importante" />;
}

export function AvisoCuerpo() {
    return <Documento texto={AVISO} tituloResumen="En resumen" />;
}
