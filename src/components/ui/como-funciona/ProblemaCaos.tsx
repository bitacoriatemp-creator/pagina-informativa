"use client";

import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import CabeceraBloque from "./piezas/CabeceraBloque";
import { ACENTO, FONDO_HERO, FONDO_HERO_RGB } from "./piezas/tokens";
import { ANCLAS, PROBLEMA } from "@/lib/comoFunciona/general";

/* ══════════════════════════════════════════════════════════════
   El problema (JC 2026-11-30): los archivos de la obra caen y se
   amontonan detrás del título, en la página única /como-funciona.

   - El título y el texto salen en el HTML del servidor; solo la capa
     de íconos (CaidaArchivos, con matter-js) se carga aparte, en el
     navegador. Si ese trozo no carga, la sección se queda con su
     texto y la página sigue entera (SinFallas): antes todo vivía en
     el trozo cargado aparte y un fallo tiraba la página completa.
   - Una pantalla de alto (antes dos, con pista pegajosa), sin la
     cuadrícula de fondo: el negro cálido plano del sitio.
   ══════════════════════════════════════════════════════════════ */

const CaidaArchivos = dynamic(() => import("./piezas/CaidaArchivos"), { ssr: false });

/** Si la capa de íconos falla al cargar o al correr, no pinta nada (es decorativa). */
class SinFallas extends Component<{ children: ReactNode }, { fallo: boolean }> {
    state = { fallo: false };

    static getDerivedStateFromError() {
        return { fallo: true };
    }

    render() {
        return this.state.fallo ? null : this.props.children;
    }
}

export default function ProblemaCaos() {
    return (
        /* Una pantalla de alto: svh donde existe (la barra del navegador del celular no
           la estira), vh donde no; entre 620 y 980 px. */
        <section
            id={ANCLAS.problema}
            className="relative h-screen max-h-[980px] min-h-[620px] w-full scroll-mt-24 overflow-hidden supports-[height:100svh]:h-svh"
        >
            <SinFallas>
                <CaidaArchivos />
            </SinFallas>

            {/* El piso se funde con el fondo de la página (el del hero). */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-10 h-[15%] w-full"
                style={{
                    background: `linear-gradient(to top, ${FONDO_HERO} 0%, rgba(${FONDO_HERO_RGB}, .6) 50%, transparent 100%)`,
                }}
            />

            {/* El título va encima; la sombra lo deja leer mientras los íconos caen detrás. */}
            <div
                className="relative z-20 px-6 pt-28 md:pt-36"
                style={{ textShadow: `0 2px 30px rgba(0,0,0,.95), 0 0 60px rgba(${FONDO_HERO_RGB}, .9)` }}
            >
                <CabeceraBloque
                    acento={ACENTO.island}
                    etiqueta={PROBLEMA.etiqueta}
                    titulo={PROBLEMA.titulo}
                    bajada={PROBLEMA.bajada}
                    nivel="h2"
                />
            </div>
        </section>
    );
}
