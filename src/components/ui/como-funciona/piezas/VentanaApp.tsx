"use client";

import type { ReactNode } from "react";
import { TemaAppContext } from "./TemaApp";
import { MARCO_REPLICA, TEMA_APP, type Tema } from "./tokens";

/* Marco de "pantalla de la app" para las réplicas.

   - Es un <figure> con un figcaption oculto que cuenta lo que se ve: el texto
     de adentro queda legible para lectores de pantalla; los iconos van con
     aria-hidden en cada pieza.
   - Adentro NADA es control: div y span, sin button, sin tabIndex, sin cursor
     de mano ni hover (plan, sección 5, "Accesibilidad de las réplicas").
   - Sin "semáforos" de ventana. Pone el tema en contexto para las piezas de
     adentro (useTemaApp).
   - Todo adentro en font-sans con cifras tabulares; Orbitron solo en los
     diagramas oscuros. */

interface Props {
    /** Tema de la app que se imita. */
    tema?: Tema;
    /** Título chico de la barra de arriba ("Catálogo · Casa Los Encinos"). */
    titulo?: string;
    /** Lo que muestra la réplica, en una frase, para lectores de pantalla. */
    descripcion: string;
    children: ReactNode;
    className?: string;
    /** Sin el relleno interno (para piezas que llegan al borde). */
    sinRelleno?: boolean;
}

export default function VentanaApp({ tema = "claro", titulo, descripcion, children, className = "", sinRelleno = false }: Props) {
    const p = TEMA_APP[tema];
    return (
        <TemaAppContext.Provider value={tema}>
            <figure
                className={`relative m-0 w-full min-w-0 cursor-default overflow-hidden rounded-2xl font-sans tabular-nums ${className}`}
                style={{
                    background: p.fondo,
                    color: p.tinta,
                    border: `1px solid ${MARCO_REPLICA.borde[tema]}`,
                    boxShadow: MARCO_REPLICA.sombra,
                }}
            >
                <figcaption className="sr-only">{descripcion}</figcaption>
                {titulo && (
                    <div
                        className="flex items-center border-b px-4 py-2.5 text-[12px] font-medium md:px-5"
                        style={{ borderColor: p.borde, background: p.fondo2, color: p.tinta2 }}
                    >
                        <span className="truncate">{titulo}</span>
                    </div>
                )}
                <div className={sinRelleno ? "" : "p-3 sm:p-4 md:p-6"}>{children}</div>
            </figure>
        </TemaAppContext.Provider>
    );
}
