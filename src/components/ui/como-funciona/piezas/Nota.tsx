import type { ReactNode } from "react";
import { Info, type LucideIcon } from "lucide-react";
import { ACENTO, conAlfa } from "./tokens";

/* Aclaración chica sobre el fondo oscuro: "Números de ejemplo", "En planes
   de pago", de dónde salen los datos. Letra de 12 px en blanco al 55 %.

   - variante "linea": icono y texto, para notas al pie de un bloque.
   - variante "etiqueta": pastilla, para la leyenda "Números de ejemplo". */

interface Props {
    children: ReactNode;
    acento?: string;
    icono?: LucideIcon;
    variante?: "linea" | "etiqueta";
    centrada?: boolean;
    className?: string;
}

export default function Nota({
    children,
    acento = ACENTO.island,
    icono: Icono = Info,
    variante = "linea",
    centrada = false,
    className = "",
}: Props) {
    if (variante === "etiqueta") {
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium leading-snug text-white/75 ${className}`}
                style={{ borderColor: conAlfa(acento, 0.3), background: conAlfa(acento, 0.06) }}
            >
                <Icono size={13} strokeWidth={2} className="shrink-0" style={{ color: acento }} aria-hidden="true" />
                {children}
            </span>
        );
    }
    return (
        <p
            className={`flex gap-2 text-[12px] leading-relaxed text-white/55 ${
                centrada ? "mx-auto max-w-xl justify-center text-center" : ""
            } ${className}`}
        >
            <Icono size={14} strokeWidth={2} className="mt-[3px] shrink-0" style={{ color: acento }} aria-hidden="true" />
            <span className="text-pretty">{children}</span>
        </p>
    );
}
