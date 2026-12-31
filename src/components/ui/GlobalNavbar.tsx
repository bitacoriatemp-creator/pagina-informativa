"use client";

import { useState, useEffect, useId, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import LogoMenu from "./LogoMenu";
import { useAccount, clearStoredAccount } from "@/lib/account";
import { assetPath } from "@/lib/assetPath";
import { COLUMNAS_MENU } from "@/lib/menu";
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

/* ── El menú de celular y tableta (JC 2026-12-01) ──
   "En el celular el menú desplegable no salen todas las opciones… es urgente
   porque la mayoría usa el celular para ver". Antes la hamburguesa abría un
   desplegable con cuatro enlaces propios (sin las páginas de módulos, "El
   problema" ni "Dónde trabajamos"), semitransparente y del alto de sus
   renglones: detrás se veía la página. Ahora:
   - Lleva exactamente los enlaces del menú del logo de computadora, de la
     misma fuente (src/lib/menu.ts), con sus tres columnas como secciones.
   - Es un panel de pantalla completa, opaco (el negro del hero) y con su
     propio scroll: si no cabe, se desliza y el último renglón no queda tapado.
     La página de atrás no se mueve mientras está abierto.
   - Se cierra con su X, con Escape o al elegir un enlace; el foco entra al
     panel al abrir, no se sale con Tab y vuelve a la hamburguesa al cerrar.
   - Es uno solo para los dos estados de la barra (antes había una copia en
     cada uno). */
const SCROLL_THRESHOLD = 100; // px — después de esto cambia a slim
/** El negro cálido del hero (HeroLiquidGlass): el panel es opaco, no deja ver la página. */
const FONDO_MENU = "#060302";

/* ── Sin botones hacia la app en la barra ──
   La barra es solo el logo y su menú. El embudo hacia la app vive donde el
   usuario ya está leyendo: "Empezar ahora", en el hero, lleva a /empezar (ahí están el registro y
   las entradas con Google y con correo), y cada plan tiene su botón. Hasta el 5 de septiembre de 2026 hubo
   aquí un "Acceder" (la encuesta de /registro); del 9 al 12, "Iniciar sesión"
   y "Empezar gratis" hacia app.bitacoria.com, puestos dentro del PR de enlaces
   a la app sin que Luis viera el resultado. Los quitó los dos: la landing
   vende, no autentica, y un botón suelto arriba a la derecha competía con el
   hero. Decisión y regla en docs/DECISIONES.md; el test
   src/components/ui/__tests__/sinInicioDeSesion.test.ts vigila que la barra
   no vuelva a enlazar a la app. */

export default function GlobalNavbar() {
    /* La marca va a la derecha SOLO en la home y en computadora: allí el hero deja
       libre ese lado. En las demás páginas la foto ocupa la derecha, así que pasa a
       la izquierda —y con ella la flecha y el lado por el que abre el panel. En
       celular y tableta va siempre a la izquierda, con el menú en el otro extremo
       (JC 2026-12-30: juntos a la derecha, la cabecera se veía cargada a un lado). */
    const enHome = usePathname() === "/";
    const lado = enHome ? "derecha" : "izquierda";

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const account = useAccount();
    const idMenu = useId();
    const panelMenu = useRef<HTMLDivElement>(null);
    const botonCerrar = useRef<HTMLButtonElement>(null);
    /** Quién abrió el menú (la hamburguesa): ahí vuelve el foco al cerrar. */
    const disparador = useRef<HTMLElement | null>(null);

    const abrirMenu = () => {
        disparador.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setIsMenuOpen(true);
    };
    const cerrarMenu = () => setIsMenuOpen(false);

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

    /* ── Menú abierto: la página no se mueve, Escape cierra y el foco se queda dentro ── */
    useEffect(() => {
        if (!isMenuOpen) return;
        const raiz = document.documentElement;
        const antes = raiz.style.overflow;
        raiz.style.overflow = "hidden";
        botonCerrar.current?.focus();

        const alTeclear = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                setIsMenuOpen(false);
                return;
            }
            if (e.key !== "Tab" || !panelMenu.current) return;
            const enfocables = panelMenu.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
            if (enfocables.length === 0) return;
            const primero = enfocables[0];
            const ultimo = enfocables[enfocables.length - 1];
            const activo = document.activeElement;
            if (e.shiftKey && (activo === primero || !panelMenu.current.contains(activo))) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && (activo === ultimo || !panelMenu.current.contains(activo))) {
                e.preventDefault();
                primero.focus();
            }
        };
        window.addEventListener("keydown", alTeclear);
        return () => {
            window.removeEventListener("keydown", alTeclear);
            raiz.style.overflow = antes;
            /* Al cerrar, el foco vuelve a la hamburguesa (si sigue en la página). */
            if (disparador.current?.isConnected) disparador.current.focus();
        };
    }, [isMenuOpen]);

    /* Las dos hamburguesas (una por estado de la barra) abren el mismo panel. */
    const hamburguesa = (tam: "pill" | "slim") => (
        <button
            className={`flex lg:hidden items-center justify-center rounded-full shrink-0 transition-colors ${tam === "pill" ? "w-9 h-9" : "w-8 h-8"}`}
            style={{
                background: tam === "pill" ? "rgba(195,151,103,0.1)" : "rgba(195,151,103,0.08)",
                border: `1px solid ${tam === "pill" ? "rgba(195,151,103,0.25)" : "rgba(195,151,103,0.2)"}`,
            }}
            onClick={() => (isMenuOpen ? cerrarMenu() : abrirMenu())}
            /* El nombre accesible sigue al estado: "Abrir menú" o "Cerrar menú". */
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isMenuOpen}
            aria-controls={idMenu}
        >
            <svg
                width={tam === "pill" ? 16 : 14}
                height={tam === "pill" ? 12 : 10}
                viewBox="0 0 16 12"
                fill="none"
                aria-hidden="true"
            >
                <path d="M0 1h16M0 6h16M0 11h16" stroke="#c39767" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
        </button>
    );

    return (
        <>
            {/* ══════════════════════════════════════════════
                STATE 1: HERO PILL NAVBAR (scrollY < threshold)
                ══════════════════════════════════════════════ */}
            <motion.nav
                /* Sin pastilla: la marca va suelta sobre el hero, alineada con el
                   titular. Toda la navegación vive dentro del menú del logo. */
                /* Mismos márgenes que .hero-grid (px-6 / md:px-10 / lg:px-16 y, en
                   pantallas anchas, su tope de 1600 px) para que la marca quede a
                   plomo con el titular en el teléfono y con el demo en computadora. */
                className={`fixed top-4 left-0 right-0 z-50 px-6 md:px-10 lg:top-6 ${enHome ? "lg:px-[max(4rem,calc(50%_-_736px))]" : "lg:px-10"}`}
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
                <div className={`flex w-full items-center justify-between gap-3 ${enHome ? "lg:justify-end" : ""}`}>
                    {/* El logo ES la navegación: enlaces, cuenta y todo lo demás
                        viven dentro de su menú (ver LogoMenu). */}
                    <LogoMenu
                        account={account}
                        onSignOut={handleSignOut}
                        lado={lado}
                    />

                    {/* HAMBURGER mobile (hero state) */}
                    {hamburguesa("pill")}
                </div>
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
                    className={`flex items-center justify-between gap-3 h-12 md:h-14 px-6 md:px-10 ${enHome ? "lg:px-[max(4rem,calc(50%_-_736px))] lg:justify-end" : "lg:px-10"}`}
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
                    {hamburguesa("slim")}
                </div>
            </motion.nav>

            {/* ══════════════════════════════════════════════
                MENÚ DE CELULAR Y TABLETA: pantalla completa, opaco, con scroll
                ══════════════════════════════════════════════ */}
            {isMenuOpen && (
                <div
                    ref={panelMenu}
                    id={idMenu}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menú"
                    /* data-lenis-prevent: el scroll suave del sitio (Lenis) no se
                       queda con la rueda ni el dedo dentro del panel. */
                    data-lenis-prevent
                    className="fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain"
                    style={{ backgroundColor: FONDO_MENU }}
                >
                    {/* La cabecera se queda arriba al deslizar: la X siempre a la mano. */}
                    <div
                        className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#c39767]/15 px-6 md:px-10"
                        style={{ backgroundColor: FONDO_MENU }}
                    >
                        <a
                            href="/"
                            onClick={cerrarMenu}
                            aria-label="BitacorIA — ir al inicio"
                            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                        >
                            <Image
                                src={assetPath("/images/logo_horizontal-removebg-preview.png")}
                                alt=""
                                width={500}
                                height={191}
                                className="h-auto w-24 shrink-0"
                                style={{
                                    filter:
                                        "brightness(0) invert(1) sepia(1) saturate(0.3) hue-rotate(350deg) brightness(0.85)",
                                }}
                            />
                        </a>
                        <button
                            ref={botonCerrar}
                            type="button"
                            onClick={cerrarMenu}
                            aria-label="Cerrar menú"
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c39767]/25 bg-[#c39767]/10 transition-colors hover:bg-[#c39767]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60"
                        >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path d="M1 1l12 12M13 1L1 13" stroke="#c39767" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </button>
                    </div>

                    {/* Las tres columnas del menú del logo, como secciones. El relleno de
                        abajo deja libre la barra de inicio del teléfono. */}
                    <nav
                        aria-label="Menú principal"
                        className="flex flex-col gap-8 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-6 md:px-10"
                    >
                        {COLUMNAS_MENU.map((columna) => (
                            <div key={columna.titulo}>
                                <p className="mb-1 font-ui text-[12px] uppercase tracking-[0.22em] text-white/50">
                                    {columna.titulo}
                                </p>
                                <ul role="list" className="flex flex-col divide-y divide-white/[0.06]">
                                    {columna.elementos.map((el) => (
                                        <li key={el.label}>
                                            <a
                                                href={el.href}
                                                onClick={cerrarMenu}
                                                className="flex min-h-12 items-center text-[17px] text-white/85 transition-colors duration-200 hover:text-[#c39767] focus-visible:text-[#c39767] focus-visible:outline-none"
                                            >
                                                {el.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}

                        {/* La cuenta local (lead de /registro o Google del sitio) no es
                            sesión de la app; solo se muestra si existe. */}
                        {account && <AccountRowMobile account={account} onSignOut={handleSignOut} />}
                    </nav>
                </div>
            )}
        </>
    );
}
