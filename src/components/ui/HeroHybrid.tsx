"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Mail, Users } from "lucide-react";
import HeroLiquidGlass from "./HeroLiquidGlass";
import { irALegal } from "@/lib/eventos";
import { googleUrl, registerUrl } from "@/lib/appUrl";

/* Apple Sign-In requiere cuenta Apple Developer ($99/año).
   El botón ya está construido abajo — cambia a `true` cuando el
   proveedor esté configurado en Supabase. */
const APPLE_ENABLED = false;

/* Logo "G" oficial multicolor de Google */
const GoogleG = () => (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
        <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 40.4 44 35 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
);

/* Logo Apple (monocromo) */
const AppleLogo = () => (
    <svg width="17" height="17" viewBox="0 0 384 512" aria-hidden="true" fill="currentColor">
        <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
    </svg>
);

/* ── Showcase de producto: los 3 demos reales (antes secciones aparte) ── */
const HeroDemoShowcase = dynamic(() => import("./HeroDemoShowcase"), { ssr: false });


/* ══════════════════════════════════════════════════════════════
   HeroHybrid — Self-contained Hero Section
   ──────────────────────────────────────────────────────────────
   Background: HeroLiquidGlass — blobs líquidos + lámina de vidrio +
   luz que sigue al cursor y cambia de tinte según la zona.
   Foreground (layout estilo Claude — copy a la izquierda, producto
   contenido a la derecha):
     Content (tagline, headline, CTAs)
     HeroDemoShowcase (Smart Concepts / Bitácora / Smart Calendar)
     Scroll indicator
   NOTA: la navbar fue movida a GlobalNavbar.tsx (fixed, persiste
   en todo el scroll de la landing). El "Cómo Funciona" modal
   también vive ahí ahora.
   ══════════════════════════════════════════════════════════════ */

/* ── Animation helpers ── */
const fadeUp = {
    hidden: { opacity: 0, y: 32 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.4, 0.25, 1] as const },
    }),
};

const stagger = {
    visible: { transition: { staggerChildren: 0.1 } },
};

export default function HeroHybrid() {
    /* ── Alta: el hero manda a la app (app.bitacoria.com), no a /registro ──
       La cuenta se crea allá, con el plan gratis (Draft) ya elegido; /registro
       queda para pedir demo. El correo tecleado se sigue dejando en
       sessionStorage y no en la URL (historial y referrers): prellena la
       encuesta si la persona acaba en ella, pero otro origen no lo lee, así
       que la app lo vuelve a pedir. Navegación completa, no router.push: es
       otro sitio.

       2026-09-09 (revisión de código, hallazgo MEDIUM HeroHybrid.tsx:80):
       decisión de Luis, el contrato de enlaces NO lleva el correo en la URL
       (evita dejarlo en historiales/referrers). El fix entonces no es de
       transporte sino de expectativa: en vez de prometer continuidad que no
       se cumple, el campo avisa de una vez que la app lo va a volver a pedir
       (ver leyenda bajo el input). Se descartó quitar el campo: es un cambio
       de una sola línea de texto, más chico para la estética que rehacer el
       bloque de alta sin correo. */
    /* BOCETO JC 2026-10-26 (sin commit, para verlo con Luis): sin campo de correo.
       El correo se pedía aquí y otra vez en la app ("Te lo volveremos a pedir"),
       porque no viaja en la URL. Ahora son dos botones que abren el alta en la app,
       y una línea aparte manda a las constructoras con varias obras a pedir demo
       (/registro), que llega a ventas. */
    /* www nunca autentica: el correo abre el alta en la app y Google, desde el
       2026-12-03 (Luis), va directo a la lista de cuentas de Google por la entrada
       /auth/google de la app (antes también abría el alta, con un paso de más). */
    const handleGoogle = () => window.location.assign(googleUrl("draft"));
    const handleCorreo = () => window.location.assign(registerUrl("draft"));

    /* minh-100dvh en vez de min-h-screen: en iOS Safari la barra de
       direcciones hace que 100vh sea mayor que la pantalla visible. */
    return (
        <section id="hero-or-chaos" className="relative minh-100dvh overflow-hidden">
            {/* ══════════════════════════════════════════════
                BACKGROUND — liquid glass + luz que sigue al cursor
                ══════════════════════════════════════════════ */}
            <HeroLiquidGlass />

            {/* NAVBAR: movida a GlobalNavbar (fixed, persiste en todo el scroll) */}

            {/* ══════════════════════════════════════════════
                HERO CONTENT — Text + Liquid Glass Buttons
                ══════════════════════════════════════════════ */}
            {/* Contenido anclado arriba (no centrado): la columna izquierda
                arranca justo bajo la isla y crece hacia abajo, así no se hunde
                —ni se corta— en pantallas de poca altura. */}
            {/* Sin padding extra: con la marca a la derecha ya no pisa el
                antetítulo, así que el hero recupera su altura original. */}
            <div className="relative z-20 flex minh-100dvh items-start pointer-events-none pt-28 pb-16 md:pt-24 md:pb-10">
                <div className="hero-grid mx-auto w-full max-w-[1600px] gap-y-6 px-6 md:px-10 lg:gap-x-8 lg:gap-y-0 lg:px-16">
                    {/* Cada área orquesta su propia entrada. Antes el stagger vivía
                       en un único padre; al partir el contenido en áreas de grid la
                       propagación de variantes dejaba a los hijos en el estado
                       "hidden" (opacidad 0) y el hero se veía en blanco. */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={stagger}
                        className="hero-area-copy relative z-10 w-full max-w-xl pointer-events-auto"
                    >
                        {/* Tag line */}
                        <motion.p
                            custom={0}
                            variants={fadeUp}
                            className="mb-3 font-ui text-xs uppercase tracking-[0.3em] text-[#c39767]/70"
                        >
                            Gestión de obra con IA
                        </motion.p>

                        {/* Headline */}
                        <motion.h1
                            custom={1}
                            variants={fadeUp}
                            /* Hasta lg el hero es de una columna y cabe un titular
                               grande. Desde lg la columna es fluida (~43%), así que el
                               tamaño también: clamp escala con el ancho en vez de dar
                               saltos, y topa en 72px — el tamaño actual de escritorio.
                               Medido: "INTELIGENTE." ocupa ~7.4x el tamaño de fuente. */
                            className="mb-4 font-display text-4xl font-extrabold uppercase leading-[1.06] tracking-tight sm:text-5xl md:text-6xl lg:text-[clamp(2.75rem,4.6vw,4.5rem)]"
                        >
                            Tu obra
                            <br />
                            <span className="text-gradient">inteligente.</span>
                        </motion.h1>

                        {/* Sub-headline */}
                        <motion.p
                            custom={2}
                            variants={fadeUp}
                            className="mb-6 max-w-md text-sm leading-relaxed text-text/40 lg:text-base"
                        >
                            Gestiona, valida y cotiza en un solo lugar. La IA aprende de
                            tus propios datos para prevenir errores antes de construir.
                        </motion.p>
                    </motion.div>

                    {/* Showcase de producto — Smart Concepts / Bitácora / Smart Calendar.
                        En una columna va justo tras el subtítulo (enseñar antes de pedir);
                        en lg+ pasa a la derecha con su descuelgue propio. */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.9, ease: [0.25, 0.4, 0.25, 1] as const, delay: 0.35 }}
                        className="hero-area-demo relative z-10 flex w-full max-w-4xl pointer-events-auto lg:mt-24 lg:justify-center"
                    >
                        <HeroDemoShowcase />
                    </motion.div>

                    {/* Bloque de registro — bloques sueltos, sin contenedor.
                        Referencia: el login de Claude. El aire entre piezas hace
                        el trabajo que antes hacía la caja, y un único botón
                        relleno (Continuar) fija la jerarquía.
                        Todo en font-sans (Kumbh): Teko es condensada y a este
                        tamaño apretaba los botones y volvía ilegible el aviso.
                        Google va directo a Google; el correo abre el alta en la app. */}
                    <motion.div
                        custom={3}
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                        className="hero-area-cta pointer-events-auto w-full max-w-[400px] font-sans"
                    >
                        {/* Social: Google con contorno oscuro, como en producción. */}
                        <div className="flex flex-col gap-3">
                            {/* Icono absoluto + texto centrado: el texto queda
                                ópticamente centrado en el bloque, como la referencia. */}
                            <button
                                type="button"
                                onClick={handleGoogle}
                                className="auth-field relative flex w-full items-center justify-center px-12 text-[15px] font-medium"
                            >
                                <span className="absolute left-4 flex items-center" aria-hidden>
                                    <GoogleG />
                                </span>
                                Continuar con Google
                            </button>

                            {/* Apple — oculto hasta tener Apple Developer (ver APPLE_ENABLED) */}
                            {APPLE_ENABLED && (
                                <button
                                    type="button"
                                    className="auth-field relative flex w-full items-center justify-center px-12 text-[15px] font-medium"
                                >
                                    <span className="absolute left-4 flex items-center" aria-hidden>
                                        <AppleLogo />
                                    </span>
                                    Continuar con Apple
                                </button>
                            )}
                        </div>

                        {/* Divisor con "o" entre las dos entradas (JC 2026-10-26). */}
                        <div className="my-6 flex items-center gap-4" aria-hidden>
                            <span className="h-px flex-1 bg-white/10" />
                            <span className="text-[13px] text-white/40">o</span>
                            <span className="h-px flex-1 bg-white/10" />
                        </div>

                        {/* Correo: el único botón relleno, como el "Continuar" de antes. */}
                        <button
                            type="button"
                            onClick={handleCorreo}
                            className="relative flex h-12 w-full items-center justify-center rounded-xl bg-[#f5f0e8] px-12 text-[15px] font-semibold text-[#1a120c] transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060302]"
                        >
                            <span className="absolute left-4 flex items-center text-[#1a120c]/70" aria-hidden>
                                <Mail size={18} strokeWidth={1.75} />
                            </span>
                            Continuar con correo
                        </button>

                        <p className="mt-5 text-center text-[13px] leading-snug text-white/45">
                            Al continuar, aceptas nuestro{" "}
                            {/* Baja al aviso real, en el pie junto a Términos y FAQ, y lo
                                resalta al llegar. Antes era un ancla a #contacto: dejaba
                                al usuario en el pie sin señalar cuál de los tres era. */}
                            <button
                                type="button"
                                onClick={() => irALegal("privacy")}
                                className="underline underline-offset-4 decoration-white/30 transition-colors hover:text-white/70"
                            >
                                Aviso de Privacidad
                            </button>.
                        </p>

                        {/* Segunda puerta: quien lleva varias obras o un equipo va a pedir
                            demo (llega a ventas); quien prueba solo, al alta de arriba.
                            2026-12-04 (Luis: "aumenta el tamaño y protagonismo de solicitar
                            una demo"): de una línea de 14 px a una tarjeta-botón en el bronce
                            de la marca, con ícono y texto de 17 px. Bronce y no crema para no
                            competir con "Continuar con correo", que sigue siendo el único
                            botón relleno. */}
                        <div className="mt-6 h-px w-full bg-white/10" aria-hidden />
                        <Link
                            href="/registro"
                            className="group mt-6 flex w-full items-center gap-4 rounded-xl border border-[#c39767]/50 bg-gradient-to-r from-[#c39767]/[0.18] to-[#c39767]/[0.05] px-4 py-4 text-left shadow-[0_0_32px_-10px_rgba(195,151,103,0.55)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[#c39767]/85 hover:from-[#c39767]/[0.26] hover:shadow-[0_0_40px_-8px_rgba(195,151,103,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060302]"
                        >
                            <span
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#c39767]/20 text-[#d9b088] ring-1 ring-inset ring-[#c39767]/40"
                                aria-hidden
                            >
                                <Users size={20} strokeWidth={1.75} />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="text-[13px] leading-snug text-[#f5f0e8]/65">
                                    ¿Llevas varias obras o un equipo?
                                </span>
                                <span className="text-[17px] font-semibold leading-snug text-[#e2bd92] transition-colors group-hover:text-[#f0cfa6]">
                                    Solicita una demo
                                </span>
                            </span>
                            <ArrowRight
                                size={20}
                                strokeWidth={2}
                                className="shrink-0 text-[#c39767] transition-transform duration-200 group-hover:translate-x-1"
                                aria-hidden
                            />
                        </Link>
                    </motion.div>
                </div>
            </div>

    </section>
    );
}

