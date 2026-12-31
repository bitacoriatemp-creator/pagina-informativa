"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { useEntradaDirecta } from "@/lib/cuenta";

/* EnlaceEmpezar — el enlace de "Empezar ahora" y "Empieza gratis" (JC, 2026-12-30). Va a /empezar
   (el video y de ahí el registro), salvo que en este navegador ya haya una cuenta abierta: entonces
   entra directo a la app. En el HTML del servidor siempre es /empezar, así que sirve aunque el
   JavaScript tarde o no llegue. A la app va con <a>: es otro sitio. */
export default function EnlaceEmpezar({
    className,
    style,
    children,
}: {
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}) {
    const directo = useEntradaDirecta();
    return directo ? (
        <a href={directo} rel="noopener" className={className} style={style}>
            {children}
        </a>
    ) : (
        <Link href="/empezar" className={className} style={style}>
            {children}
        </Link>
    );
}
