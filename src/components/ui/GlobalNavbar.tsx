"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import LogoMenu from "./LogoMenu";
import { useAccount, clearStoredAccount } from "@/lib/account";
import { AccountRowMobile } from "./AccountMenu";

/* ══════════════════════════════════════════════════════════════
   GlobalNavbar — two-state morphing navbar
   ──────────────────────────────────────────────────────────────
   • scrollY < SCROLL_THRESHOLD: navbar grande pill estilo Hero
     (frosted glass, centrado, top-6). Logo: la webp existente.
   • scrollY >= SCROLL_THRESHOLD: navbar slim full-width bar al top.
     Más delgada para no interferir con el contenido. Logo: SVG
     sparkle + "BITACORIA" en Orbitron (recreación del design nuevo).

   Ambas navbars se renderizan simultáneamente, controladas vía
   opacity/y + pointer-events. Transición suave por framer-motion.
   ══════════════════════════════════════════════════════════════ */

/* JC 2026-11-30: "Cómo Funciona" ya no abre una ventana emergente: es una parte
   de la página única /como-funciona (src/lib/comoFunciona/general.ts). */
const NAV_LINKS = [
    { label: "Quiénes Somos", href: "/nosotros" },
    { label: "Cómo Funciona", href: "/como-funciona#pasos" },
    { label: "Planes de Pago", href: "/#soluciones" },
    { label: "Contacto", href: "/#contacto" },
];

const SCROLL_THRESHOLD = 100; // px — después de esto cambia a slim

/* ── Sin botones hacia la app en la barra ──
   La barra es solo el logo y su menú. El embudo hacia la app vive donde el
   usuario ya está leyendo: "Continuar con Google" y el correo del hero abren
   el alta, y cada plan tiene su botón. Hasta el 5 de septiembre de 2026 hubo
   aquí un "Acceder" (la encuesta de /registro); del 9 al 12, "Iniciar sesión"
   y "Empezar gratis" hacia app.bitacoria.com, puestos dentro del PR de enlaces
   a la app sin que Luis viera el resultado. Los quitó los dos: la landing
   vende, no autentica, y un botón suelto arriba a la derecha competía con el
   hero. Decisión y regla en docs/DECISIONES.md; el test
   src/components/ui/__tests__/sinInicioDeSesion.test.ts vigila que la barra
   no vuelva a enlazar a la app. */

export default function GlobalNavbar() {
    /* La marca va a la derecha SOLO en la home: allí el hero deja libre ese
       lado. En las demás páginas la foto ocupa la derecha, así que pasa a la
       izquierda —y con ella la flecha y el lado por el que abre el panel. */
    const enHome = usePathname() === "/";
    const lado = enHome ? "derecha" : "izquierda";

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const account = useAccount();

    /* "Cerrar sesión" solo olvida el registro local del lead: www no tiene
       sesión propia (la de la app vive en app.bitacoria.com). */
    const handleSignOut = () => {
        clearStoredAccount();
        setIsMenuOpen(false);
    };

    /* Las dos barras están siempre montadas y la apagada solo se atenúa con
       opacity 0 + pointer-events none. Eso frena el ratón pero NO el teclado: al
       tabular, el foco caía en una barra invisible y Enter navegaba a ciegas.
       `inert` la saca del orden de tabulación y del árbol de accesibilidad; se
       aplica por atributo porque React 18 no admite la prop. */
    const pillRef = useRef<HTMLElement>(null);
    const slimRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const marcar = (el: HTMLElement | null, inerte: boolean) => {
            if (!el) return;
            if (inerte) el.setAttribute("inert", "");
            else el.removeAttribute("inert");
        };
        marcar(pillRef.current, isScrolled);
        marcar(slimRef.current, !isScrolled);
    }, [isScrolled]);

    /* ── Scroll listener — toggle entre hero-pill y slim-bar ── */
    useEffect(() => {
        const onScroll = () => {
            setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
        };
        onScroll(); // initial check (in case loaded mid-scroll)
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    /* ── Render de un nav link ── */
    const renderNavLink = (
        link: (typeof NAV_LINKS)[number],
        className: string,
        style: React.CSSProperties,
        onItemClick?: () => void,
    ) => {
        const baseProps = {
            key: link.href,
            className,
            style,
            onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
                (e.currentTarget as HTMLElement).style.color = "#c39767";
            },
            onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
                (e.currentTarget as HTMLElement).style.color = style.color as string;
            },
        };
        return (
            <a {...baseProps} href={link.href} onClick={() => onItemClick?.()}>
                {link.label}
            </a>
        );
    };

    return (
        <>
            {/* ══════════════════════════════════════════════
                STATE 1: HERO PILL NAVBAR (scrollY < threshold)
                ══════════════════════════════════════════════ */}
            <motion.nav
                /* Sin pastilla: la marca va suelta sobre el hero, alineada con el
                   titular. Toda la navegación vive dentro del menú del logo. */
                /* Mismo padding que .hero-grid (px-6 / md:px-10 / lg:px-16) para
                   que la marca quede a plomo con el titular. */
                className={`fixed top-4 left-0 right-0 z-50 px-6 md:px-10 lg:top-6 ${enHome ? "lg:px-16" : "lg:px-10"}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{
                    opacity: isScrolled ? 0 : 1,
                    y: isScrolled ? -16 : 0,
                }}
                transition={{ duration: 0.45, ease: [0.25, 0.4, 0.25, 1] as const }}
                ref={pillRef}
                style={{ pointerEvents: isScrolled ? "none" : "auto" }}
                aria-hidden={isScrolled}
            >
                <div className={`flex w-full items-center gap-3 ${enHome ? "justify-end" : "justify-between"}`}>
                    {/* El logo ES la navegación: enlaces, cuenta y todo lo demás
                        viven dentro de su menú (ver LogoMenu). */}
                    <LogoMenu
                        account={account}
                        onSignOut={handleSignOut}
                        lado={lado}
                    />

                    {/* HAMBURGER mobile (hero state) */}
                    <button
                        className="flex lg:hidden items-center justify-center w-9 h-9 rounded-full shrink-0 transition-colors"
                        style={{
                            background: "rgba(195,151,103,0.1)",
                            border: "1px solid rgba(195,151,103,0.25)",
                        }}
                        onClick={() => setIsMenuOpen((o) => !o)}
                        /* El icono ya cambia a X, pero el nombre accesible estaba fijo:
                           el lector anunciaba "Abrir menú" mientras el botón cerraba. */
                        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? (
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path d="M1 1l12 12M13 1L1 13" stroke="#c39767" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        ) : (
                            <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
                                <path d="M0 1h16M0 6h16M0 11h16" stroke="#c39767" strokeWidth="1.6" strokeLinecap="round" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* MOBILE DROPDOWN (hero state) */}
                {isMenuOpen && !isScrolled && (
                    <div
                        /* lg, no md: la hamburguesa del pill se muestra hasta 1024px
                           (los links entran en lg). Con md:hidden, en tablet el botón
                           abría un menú que este contenedor ocultaba. */
                        className="absolute top-full left-0 right-0 mt-3 lg:hidden rounded-2xl overflow-hidden"
                        style={{
                            background: "rgba(8, 4, 2, 0.94)",
                            backdropFilter: "blur(20px)",
                            WebkitBackdropFilter: "blur(20px)",
                            border: "1px solid rgba(195,151,103,0.15)",
                            boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
                        }}
                    >
                        <nav className="flex flex-col py-4">
                            {NAV_LINKS.map((link) =>
                                renderNavLink(
                                    link,
                                    "w-full text-left font-ui text-xs uppercase tracking-widest px-6 py-3.5 transition-colors duration-200 border-b border-white/[0.04]",
                                    { color: "rgba(255,255,255,0.55)" },
                                    () => setIsMenuOpen(false),
                                )
                            )}
                            {/* La cuenta local (lead de /registro o Google del sitio) no es
                                sesión de la app; solo se muestra si existe. */}
                            {account && <AccountRowMobile account={account} onSignOut={handleSignOut} />}
                        </nav>
                    </div>
                )}
            </motion.nav>

            {/* ══════════════════════════════════════════════
                STATE 2: SLIM NAVBAR (scrollY >= threshold)
                ══════════════════════════════════════════════ */}
            <motion.nav
                className="fixed top-0 left-0 right-0 z-50"
                initial={{ opacity: 0, y: -16 }}
                animate={{
                    opacity: isScrolled ? 1 : 0,
                    y: isScrolled ? 0 : -16,
                }}
                transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] as const }}
                ref={slimRef}
                style={{ pointerEvents: isScrolled ? "auto" : "none" }}
                aria-hidden={!isScrolled}
            >
                <div
                    className={`flex items-center gap-3 h-12 md:h-14 px-6 md:px-10 ${enHome ? "lg:px-16 justify-end" : "lg:px-10 justify-between"}`}
                    style={{
                        background: "rgba(8, 4, 2, 0.88)",
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                        borderBottom: "1px solid rgba(195, 151, 103, 0.12)",
                    }}
                >
                    {/* Mismo menú del logo, en tamaño reducido: al bajar no reaparece
                        una barra de enlaces distinta de la del hero. */}
                    <LogoMenu
                        account={account}
                        onSignOut={handleSignOut}
                        variant="slim"
                        lado={lado}
                    />

                    {/* HAMBURGER mobile (slim state) */}
                    <button
                        className="flex lg:hidden items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors"
                        style={{
                            background: "rgba(195,151,103,0.08)",
                            border: "1px solid rgba(195,151,103,0.2)",
                        }}
                        onClick={() => setIsMenuOpen((o) => !o)}
                        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? (
                            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path d="M1 1l12 12M13 1L1 13" stroke="#c39767" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        ) : (
                            <svg width="14" height="10" viewBox="0 0 16 12" fill="none">
                                <path d="M0 1h16M0 6h16M0 11h16" stroke="#c39767" strokeWidth="1.6" strokeLinecap="round" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* MOBILE DROPDOWN (slim state) */}
                {isMenuOpen && isScrolled && (
                    <div
                        className="lg:hidden border-t"
                        style={{
                            background: "rgba(8, 4, 2, 0.95)",
                            backdropFilter: "blur(20px)",
                            WebkitBackdropFilter: "blur(20px)",
                            borderColor: "rgba(195,151,103,0.12)",
                        }}
                    >
                        <nav className="flex flex-col py-2">
                            {NAV_LINKS.map((link) =>
                                renderNavLink(
                                    link,
                                    "w-full text-left font-ui text-xs uppercase tracking-widest px-5 py-3 transition-colors duration-200 border-b border-white/[0.04]",
                                    { color: "rgba(255,255,255,0.55)" },
                                    () => setIsMenuOpen(false),
                                )
                            )}
                            {account && <AccountRowMobile account={account} onSignOut={handleSignOut} />}
                        </nav>
                    </div>
                )}
            </motion.nav>
        </>
    );
}
