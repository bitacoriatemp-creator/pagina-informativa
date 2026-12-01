import type { Variants } from "framer-motion";

/* Movimiento de las piezas de "cómo funciona": entradas una sola vez,
   animando transform y opacity (plan, sección 5). MarketingShell ya pone
   MotionConfig reducedMotion="user": con "reducir movimiento", framer deja
   solo los fundidos. */

export const CURVA: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Entrada estándar de las secciones de módulo. */
export const fade: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: CURVA } },
};

/** Tarjetas en cascada: pasar el índice en `custom`. */
export const cascada: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.08, duration: 0.5, ease: CURVA },
    }),
};

/** viewport de whileInView: una sola vez. */
export const VISTA = { once: true, amount: 0.3 } as const;
export const VISTA_AMPLIA = { once: true, amount: 0.15 } as const;
