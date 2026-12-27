"use client";

import { motion, type Variants } from "framer-motion";
import { Check, MapPin, Pencil } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import { NOTA_DEMO } from "@/lib/comoFunciona/concepts";
import BasePreciosRobustez from "./BasePreciosRobustez";
import ConceptsComoFunciona from "./como-funciona/ConceptsComoFunciona";
import Nota from "./como-funciona/piezas/Nota";
import DemoPlayer from "./DemoPlayer";

const ACCENT = "#00D26A";

const FEATURES = [
    {
        icon: Check,
        title: "Configuración guiada",
        body: "No hay que adivinar. Elige entre opciones predefinidas —tipo de obra, topografía, cimentación— y el sistema arma una propuesta de partidas para que la revises y completes.",
    },
    {
        icon: MapPin,
        title: "Precios ajustados a tu estado",
        body: "Nada de plantillas muertas. Cada precio parte de una base de referencia, se ajusta a tu estado y trae un semáforo que te dice cuál revisar.",
    },
    {
        icon: Pencil,
        title: "Editable y tuyo",
        body: "Mientras lo revisas, añade partidas y edita cantidades y precios sin pelearte con Excel. Ya aprobado, lo cambias desde el chat con tu sí.",
    },
];

const fade: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function SmartConceptsSection() {
    return (
        <section
            id="smart-concepts"
            className="relative w-full overflow-x-clip border-t border-white/5 bg-[#050505] py-24 md:py-32"
        >
            <div
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-2/3"
                style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${ACCENT}10 0%, transparent 70%)` }}
            />

            <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
                {/* Header */}
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center"
                >
                    <div className="inline-flex items-center gap-2.5">
                        <span className="h-2 w-2 rounded-full" style={{ background: ACCENT, boxShadow: `0 0 8px ${ACCENT}` }} />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: `${ACCENT}88` }}>
                            Smart Concepts
                        </span>
                    </div>
                    <h2
                        className="font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-tight text-white/92 md:text-4xl lg:text-5xl"
                        style={{ textShadow: "0 0 60px rgba(0,210,106,0.09), 0 4px 40px rgba(0,0,0,0.95)" }}
                    >
                        De cero a un presupuesto <span style={{ color: ACCENT }}>exacto</span> en minutos.
                    </h2>
                    <p className="max-w-xl text-[15px] leading-relaxed text-white/45">
                        Ya sea que subas tu catálogo (PDF, Excel o CSV) o dejes que nuestra Inteligencia Artificial lo cree desde cero,{" "}
                        <span className="font-medium text-white/65">eligiendo las características de tu proyecto en unos clics.</span>
                    </p>
                </motion.div>

                {/* Demo del módulo */}
                <motion.div
                    variants={fade}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="mt-10 md:mt-12"
                >
                    <DemoPlayer
                        src={assetPath("/videos/demo-concepts-v4.mp4")}
                        poster={assetPath("/videos/demo-concepts-poster-v4.jpg")}
                        label="Smart Concepts"
                    />
                    <Nota acento={ACCENT} centrada className="mt-4">
                        {NOTA_DEMO}
                    </Nota>
                </motion.div>

                {/* Features */}
                <div className="mt-12 grid gap-8 sm:grid-cols-3">
                    {FEATURES.map(({ icon: Icon, title, body }) => (
                        <div key={title} className="flex flex-col gap-3">
                            <span
                                className="flex h-10 w-10 items-center justify-center rounded-full"
                                style={{ background: `${ACCENT}14`, border: `1px solid ${ACCENT}35` }}
                            >
                                <Icon size={16} style={{ color: ACCENT }} strokeWidth={2.2} />
                            </span>
                            <p className="text-[14px] font-semibold text-white/85">{title}</p>
                            <p className="text-[13px] leading-relaxed text-white/40">{body}</p>
                        </div>
                    ))}
                </div>

                {/* Base de precios y comparativa (Luis 2026-11-24) */}
                <BasePreciosRobustez />

                {/* Cómo funciona (2026-11-29, plan 8.1): de tus datos a tu
                    catálogo, el precio de un muro paso a paso y de dónde viene
                    cada precio. Textos y números en lib/comoFunciona/concepts.ts. */}
                <ConceptsComoFunciona />
            </div>
        </section>
    );
}
