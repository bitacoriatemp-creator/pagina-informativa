"use client";

import { ExternalLink } from "lucide-react";
import type { PagoEnLinea } from "@/lib/pagoMercadoPago";
import { botonCrema } from "./botones";

/* "Último paso" de la hoja de Plus (2026-11-22): con la solicitud ya guardada,
   ofrece pagar en Mercado Pago. Se abre en una pestaña nueva para que esta
   página, con lo que sigue, se quede a la vista. Vive en src/app para que
   Tailwind genere sus clases.

   2026-12-23: es una suscripción, así que antes del botón se dice que el cargo
   se repite, cuánto es, cuándo se avisa y cómo cancelar (LFPC, art. 76 Bis
   fr. VIII y IX; Términos, cláusulas 7.2, 7.4 y 7.5). */
const ENLACE_LEGAL = "underline decoration-white/30 underline-offset-4 transition-colors hover:text-white";

export default function PagoPlus({ pago }: { pago: PagoEnLinea }) {
    return (
        <div className="mb-6 rounded-2xl border border-[#c39767]/25 bg-white/[0.03] p-5" data-pago="plus">
            <p className="font-ui text-[11px] uppercase tracking-[0.3em] text-[#c39767]">Último paso</p>
            <p className="mt-2 text-[17px] font-semibold text-white/90">Plan Plus · {pago.total}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                <strong className="font-semibold text-white/85">
                    Se cobra al pagar y se repite cada mes hasta que canceles.
                </strong>{" "}
                Te avisamos por correo la fecha de cada cargo, al menos 5 días antes. Cancelas cuando quieras y sin
                penalización: pídelo por correo o por WhatsApp.
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                Pagas con tarjeta de crédito o débito en Mercado Pago, sin crear cuenta. Se abre en una pestaña
                nueva; después te escribimos para dejar lista tu cuenta.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-white/70">
                Al pagar aceptas este cargo automático de {pago.total}, los{" "}
                <a href="/?legal=terms" target="_blank" rel="noopener noreferrer" className={ENLACE_LEGAL}>
                    Términos y Condiciones
                </a>{" "}
                y el{" "}
                <a href="/?legal=privacy" target="_blank" rel="noopener noreferrer" className={ENLACE_LEGAL}>
                    Aviso de Privacidad
                </a>.
            </p>
            <a href={pago.url} target="_blank" rel="noopener noreferrer" className={`mt-4 gap-2 ${botonCrema}`}>
                <ExternalLink size={16} strokeWidth={2} aria-hidden />
                Pagar Plus con Mercado Pago
            </a>
        </div>
    );
}
