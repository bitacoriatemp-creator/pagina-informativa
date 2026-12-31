"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEntradaDirecta } from "@/lib/cuenta";
import EnlaceEmpezar from "./EnlaceEmpezar";
import HeroLiquidGlass from "./HeroLiquidGlass";

/* Guarda el lugar del showcase, que no sale en el HTML del servidor: sin él, al montarse
   empujaría hacia abajo el botón, que ya está a la vista. Mide lo mismo: la tarjeta 16:9 y
   los 52 px de los puntos; desde lg, 40 px, y 40 a la derecha por la columna de sonido. */
const LugarDelShowcase = () => (
    <div aria-hidden="true" className="mx-auto w-full max-w-4xl pb-[52px] lg:pb-10">
        <div className="aspect-video lg:mr-10" />
    </div>
);

/* ── Showcase de producto: Smart BIM Sync y los demos de cada módulo ── */
const HeroDemoShowcase = dynamic(() => import("./HeroDemoShowcase"), { ssr: false, loading: LugarDelShowcase });


/* ══════════════════════════════════════════════════════════════
   HeroHybrid — Self-contained Hero Section
   ──────────────────────────────────────────────────────────────
   Background: HeroLiquidGlass — blobs líquidos + lámina de vidrio +
   luz que sigue al cursor y cambia de tinte según la zona.
   Foreground (layout estilo Claude — copy a la izquierda, producto
   contenido a la derecha):
     Content (tagline, headline, CTA)
     HeroDemoShowcase (Smart BIM Sync / Smart Log / Smart Concepts / Smart Calendar)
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
    /* Con una cuenta ya abierta en este navegador, "Empezar ahora" entra a la app (src/lib/cuenta.ts). */
    const directo = useEntradaDirecta();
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
            {/* Centrado a lo alto (JC, 2026-12-30: "el hero lo siento descuadrado"). Hasta ese día
                iba anclado arriba porque el registro completo no cabía; con un solo botón cabe hasta
                en las laptops bajas, y en una pantalla más corta la sección crece y no se corta.
                Arriba se aparta el alto de la marca. */}
            <div className="relative z-20 flex minh-100dvh items-center pointer-events-none pb-8 pt-[92px] lg:pb-10 lg:pt-24">
                <div className="hero-grid mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-16">
                    {/* Cada área orquesta su propia entrada. Antes el stagger vivía
                       en un único padre; al partir el contenido en áreas de grid la
                       propagación de variantes dejaba a los hijos en el estado
                       "hidden" (opacidad 0) y el hero se veía en blanco. */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={stagger}
                        className="hero-area-copy relative z-10 pointer-events-auto sm:max-lg:text-center"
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
                            /* El tamaño sale de --hero-letra (globals.css): "INTELIGENTE." llena
                               el ancho del bloque, así que titular, texto y botón comparten los
                               dos bordes, en el teléfono y en la computadora. */
                            className="mb-4 font-display text-[length:var(--hero-letra)] font-extrabold uppercase leading-[1.06] tracking-tight lg:mb-5"
                        >
                            Tu obra
                            <br />
                            <span className="text-gradient">inteligente.</span>
                        </motion.h1>

                        {/* Sub-headline */}
                        <motion.p
                            custom={2}
                            variants={fadeUp}
                            className="text-pretty text-[15px] leading-relaxed text-text/55 sm:max-lg:mx-auto sm:max-lg:max-w-md lg:text-base"
                        >
                            Gestiona, valida y cotiza en un solo lugar. La IA aprende de
                            tus propios datos para prevenir errores antes de construir.
                        </motion.p>
                    </motion.div>

                    {/* Showcase de producto — Smart BIM Sync / Smart Log / Smart Concepts / Smart Calendar.
                        En una columna va justo tras el subtítulo (enseñar antes de pedir);
                        en lg+ pasa a la derecha con su descuelgue propio. */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.9, ease: [0.25, 0.4, 0.25, 1] as const, delay: 0.35 }}
                        className="hero-area-demo relative z-10 pointer-events-auto"
                    >
                        <HeroDemoShowcase />
                    </motion.div>

                    {/* Un solo botón (JC, 2026-12-30): "deja solo 1 que diga «empezar ahora»".
                        Lleva a /empezar, donde están el video, el botón que abre el registro
                        y las entradas con Google y con correo. Hasta ese día aquí estaban
                        Google, el correo, la línea legal y "Solicita una demo".
                        En font-sans (Kumbh): Teko es condensada y a este tamaño apretaba
                        los botones.
                        Entra con CSS y no con framer-motion, como en /empezar: es la única
                        puerta de la portada y se ve aunque el JavaScript tarde o no llegue.
                        Quien ya tiene su cuenta abierta entra directo a la app (EnlaceEmpezar). */}
                    <div className="animate-fade-in hero-area-cta pointer-events-auto font-sans">
                        <EnlaceEmpezar className="flex h-14 w-full items-center justify-center rounded-xl bg-[#f5f0e8] px-6 text-[16px] font-semibold text-[#1a120c] transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060302]">
                            Empezar ahora
                        </EnlaceEmpezar>
                        <p className="mt-3.5 text-center text-[13px] leading-snug text-white/55">
                            {directo
                                ? "Ya tienes cuenta: entras directo a tus obras."
                                : "Gratis para probar con una obra. No pedimos tarjeta."}
                        </p>
                    </div>
                </div>
            </div>

    </section>
    );
}

