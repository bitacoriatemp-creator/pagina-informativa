"use client";

import { motion } from "framer-motion";
import { Box, Network, Users, type LucideIcon } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import { NOTA_DEMO } from "@/lib/comoFunciona/concepts";
import { BloqueAvance, BloqueLimites, BloqueMapa } from "./como-funciona/BimComoFunciona";
import Nota from "./como-funciona/piezas/Nota";
import { cascada, fade, VISTA } from "./como-funciona/piezas/movimiento";
import { ACENTO, TARJETA_SITIO, conAlfa } from "./como-funciona/piezas/tokens";
import DemoPlayer from "./DemoPlayer";

/* ══════════════════════════════════════════════════════════════
   SmartBimSyncSection: /smart-bim (plan de las páginas de módulos, 8.4,
   2026-11-29). Se rehízo en su mismo archivo, con el patrón de las secciones
   de módulo: fondo #050505, un halo morado arriba, contenedor max-w-5xl px-6,
   cabecera centrada y bloques separados con mt-20 md:mt-28.

   Orden del plan:
     1. Cabecera (aquí, con sus textos). Debajo, desde el 2026-12-27 (JC), el
        demo del módulo: el mismo video de la portada, como en las otras páginas.
     2. Mapa de conexiones: tres módulos, cinco flechas y la isla en morado
        (como-funciona/BimComoFunciona.tsx, BloqueMapa).
     3. "Un avance. Tres lugares.": el muro 3.02 de punta a punta (BloqueAvance).
     4. Tres tarjetas (aquí, con sus textos).
     5. "Lo que no hace." (BloqueLimites).
   Los textos de los bloques 2, 3 y 5 viven en src/lib/comoFunciona/bim.ts.

   Se fueron: la pista de 150dvh con caja pegajosa, el fondo de circuito con
   partículas, los paquetes que viajaban por las líneas, la letra de 7.5 px, el
   signo que hacía de icono, las opacidades que no generan CSS (/92, /78, /58,
   /38, /33) y el nodo "Control de Costos", que en la app no existe con ese
   nombre (es el catálogo). Se conserva id="bim-sync".
   ══════════════════════════════════════════════════════════════ */

const ACCENT = ACENTO.bim;

// Bloque 4. Textos de BIM Sync dichos como "catálogo y cronograma conectados"
// (decisión de Luis 2026-10-05): nada de "siempre en sincronía".
// - "Avance y presupuesto conectados": el texto de la rama de Luis
//   (origin/wip/promesas-v2-2026-10-18), con la nota de lo que es de pago: que
//   la IA te proponga la partida desde la foto (vision_activity.py:188, :282 y
//   :480 del servidor; en el plan gratis la app ni lo pide, chat/page.tsx:2113).
//   La nota ya no dice que la lectura de fotos con IA es de pago: el plan gratis
//   la trae como prueba, y el asistente dice lo que ve en la foto
//   (draft_foto_consulta.py:1 del servidor).
// - "Todo el equipo, los mismos datos": texto nuevo del plan 8.4. Más de una
//   persona por obra solo desde Max: 4 usuarios en Max (Luis 2026-12-06: el dueño y 3 más) y sin tope en Ultra
//   (tier_guard.py:1036-1105 del servidor; PlanesSection.tsx:183 y :224).
// - "De la obra a la oficina": el de Luis, tal cual y con su mismo icono, el
//   cubo (Box), que también es el de BIM Sync en la isla y en la tabla de
//   planes. El cubo que hechos/07 marcó porque se leía como modelo 3D era el del
//   centro del dibujo viejo, junto al título, y ese ya no está.
const FEATURES: { Icon: LucideIcon; title: string; body: string; note?: string }[] = [
    {
        Icon: Network,
        title: "Avance y presupuesto conectados",
        body: "Sube una foto y BitacorIA te propone a qué tarea del cronograma pertenece. Tú confirmas el avance y, si la partida viene del catálogo, se actualiza lo ejecutado de su concepto.",
        note: "Que la IA te proponga la partida desde la foto es de los planes de pago.",
    },
    {
        Icon: Users,
        title: "Todo el equipo, los mismos datos",
        body: "Quien entra a la obra ve el mismo avance, el mismo cronograma y la misma bitácora. Hasta 4 usuarios en Max y sin tope en Ultra.",
    },
    {
        Icon: Box,
        title: "De la obra a la oficina",
        body: "Conectamos la gestión diaria (dinero, tiempo y bitácora) directamente con la realidad física de tu proyecto.",
    },
];

export default function SmartBimSyncSection() {
    return (
        <section
            id="bim-sync"
            className="relative w-full overflow-x-clip border-t border-white/5 bg-[#050505] py-24 md:py-32"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-2/3"
                style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${conAlfa(ACCENT, 0.0625)} 0%, transparent 70%)` }}
            />

            <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
                {/* 1. Cabecera. El título es el de Luis. La bajada y la segunda línea son
                    las del plan 8.4, que salen de la redacción segura de hechos/07: lo
                    ejecutado se mueve si la partida viene de tu catálogo, y no hay
                    modelo 3D. La etiqueta va en el morado entero: al 85 % (D9) daba
                    3.95 a 1 sobre #050505 y 3.85 sobre el halo, abajo del 4.5 a 1 que
                    pide la letra chica; entero da 5.15 y 4.94. La bajada, en blanco al
                    55 %. */}
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VISTA}
                    className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center"
                >
                    <div className="inline-flex items-center gap-2.5">
                        <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{ background: ACCENT, boxShadow: `0 0 8px ${ACCENT}` }}
                        />
                        <span
                            className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                            style={{ color: ACCENT }}
                        >
                            Smart BIM Sync
                        </span>
                    </div>
                    <h2
                        className="font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-tight text-white/90 md:text-4xl lg:text-5xl"
                        style={{ textShadow: "0 0 60px rgba(168,85,247,0.10), 0 4px 40px rgba(0,0,0,0.95)" }}
                    >
                        La verdadera
                        <br />
                        <span style={{ color: ACCENT }}>&apos;I&apos;</span> de BIM.
                    </h2>
                    <p className="max-w-xl text-balance text-[15px] leading-relaxed text-white/55">
                        Catálogo, cronograma y bitácora en un solo lugar.{" "}
                        <span className="font-medium text-white/75">
                            El avance que confirmas mueve la partida del cronograma y, si la partida viene de tu catálogo, lo
                            ejecutado de su concepto.
                        </span>
                    </p>
                    <p className="max-w-xl text-balance text-[15px] leading-relaxed text-white/55">
                        No es un modelo 3D: es la conexión entre tu catálogo, tu cronograma y tu bitácora. La &apos;I&apos; de BIM
                        es la información, y esa es la que conectamos.
                    </p>
                </motion.div>

                {/* Demo del módulo (JC 2026-12-27) */}
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="mt-10 md:mt-12"
                >
                    <DemoPlayer
                        src={assetPath("/videos/demo-bim-v2.mp4")}
                        poster={assetPath("/videos/demo-bim-poster.jpg")}
                        label="Smart BIM Sync"
                    />
                    <Nota acento={ACCENT} centrada className="mt-4">
                        {NOTA_DEMO}
                    </Nota>
                </motion.div>

                {/* 2. Mapa de conexiones */}
                <BloqueMapa />

                {/* 3. Un avance. Tres lugares. */}
                <BloqueAvance />

                {/* 4. Tres tarjetas */}
                <div className="mt-20 grid gap-4 md:mt-28 md:grid-cols-3 md:gap-5">
                    {FEATURES.map(({ Icon, title, body, note }, i) => (
                        <motion.div
                            key={title}
                            custom={i}
                            variants={cascada}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VISTA}
                            className="flex flex-col rounded-2xl border p-6"
                            style={{ borderColor: TARJETA_SITIO.borde, background: TARJETA_SITIO.fondo }}
                        >
                            <span
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                style={{ background: conAlfa(ACCENT, 0.08), border: `1px solid ${conAlfa(ACCENT, 0.21)}` }}
                            >
                                <Icon size={16} strokeWidth={2.2} aria-hidden="true" style={{ color: ACCENT }} />
                            </span>
                            <h3 className="mt-5 font-display text-[15px] font-bold uppercase leading-snug tracking-wide text-white/90">
                                {title}
                            </h3>
                            <p className="mt-3 text-[14px] leading-relaxed text-white/65">{body}</p>
                            {note && (
                                <Nota acento={ACCENT} className="mt-auto pt-5">
                                    {note}
                                </Nota>
                            )}
                        </motion.div>
                    ))}
                </div>

                {/* 5. Lo que no hace */}
                <BloqueLimites />
            </div>
        </section>
    );
}
