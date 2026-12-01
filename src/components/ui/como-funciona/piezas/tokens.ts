/* Colores de las piezas de "cómo funciona" (2026-11-29).

   - ACENTO: el color de cada módulo en el sitio. Va en puntos, bordes,
     rellenos al 12 % y palabras del título sobre el fondo oscuro.
   - TEMA_APP: los colores de la app (globals.css de la app, main ebe6848)
     para las réplicas que la imitan, en sus dos temas.
   - TINTA: el color del módulo como TEXTO dentro de una réplica. Sobre el
     fondo claro de la app el acento del sitio no se lee; ahí van las tintas
     que usa la app.
   - TARJETA_SITIO y MARCO_REPLICA: la tarjeta oscura del sitio y el marco
     de las réplicas sobre el fondo oscuro, para no repetirlos en cada pieza.

   Aquí no hay clases de Tailwind: todo se aplica con style. */

export type Tema = "claro" | "oscuro";

/** Los tres módulos de la isla y el indicador de conexión. */
export type Modulo = "concepts" | "log" | "calendar" | "bim";

/**
 * Tema de las réplicas mientras JC decide (Parada 1, decisión 2 del plan).
 * Cambiar este valor cambia todas las réplicas montadas en las páginas.
 */
export const TEMA_REPLICAS: Tema = "claro";

export const ACENTO = {
    concepts: "#00D26A",
    log: "#C4A484",
    calendar: "#3B82F6",
    bim: "#A855F7",
    island: "#C39767",
} as const;

/**
 * El negro cálido del hero de la portada (HeroLiquidGlass, backgroundColor) y de
 * los planes (PlanesSection). Lo usa la página /como-funciona (JC 2026-11-30:
 * "solo cambia el color de fondo, que se vea como el del hero"). Las demás
 * páginas sueltas siguen sobre el #0c0604 de MarketingShell.
 */
export const FONDO_HERO = "#060302";
/** El mismo, en rgb, para degradados y sombras que se funden con el fondo. */
export const FONDO_HERO_RGB = "6, 3, 2";

/** Colores de la isla: los del sitio, con Smart Log en el bronce de la isla. */
export const COLOR_ISLA: Record<Modulo, string> = {
    concepts: "#00D26A",
    log: "#C39767",
    calendar: "#3B82F6",
    bim: "#A855F7",
};

export const TINTA: Record<Tema, Record<Modulo, string>> = {
    claro: { concepts: "#065F46", log: "#84663A", calendar: "#1E40AF", bim: "#5B21B6" },
    oscuro: { concepts: "#6EE7B7", log: "#C39767", calendar: "#93C5FD", bim: "#C4B5FD" },
};

export interface PaletaApp {
    /** Fondo de la pantalla. */
    fondo: string;
    /** Segundo fondo (barras, renglones alternos). */
    fondo2: string;
    /** Tarjetas y cajas. */
    tarjeta: string;
    borde: string;
    bordeSuave: string;
    /** Texto principal. */
    tinta: string;
    /** Texto secundario. */
    tinta2: string;
    /** Texto apagado (con contraste de al menos 4.5 a 1 sobre el fondo). */
    tinta3: string;
    /** Iconos en reposo (los de la isla). */
    icono: string;
    /** Relleno de un botón en reposo (el cubo de la isla) o al pasar el cursor. */
    hover: string;
    sombra: string;
    sombraPop: string;
    /** Dorado del chat como texto. */
    dorado: string;
    /** Tinte verde (avance confirmado, ejecutado). */
    okTinta: string;
    okFondo: string;
    /** Tinte ámbar (avisos). */
    avisoTinta: string;
    avisoFondo: string;
    /** Rojo como texto (--chat-danger-ink): "Denegar" y el rojo del semáforo. */
    peligro: string;
    /** Azul de información del chat (--chat-info-ink): la regla de la cantidad que salió de una fórmula. */
    info: string;
    /** Superficie de la cápsula de la isla (bg-surface de la app). */
    isla: string;
}

export const TEMA_APP: Record<Tema, PaletaApp> = {
    claro: {
        fondo: "#F8F6F0",
        fondo2: "#F4EFE6",
        tarjeta: "#FFFFFF",
        borde: "rgba(42,36,30,0.10)",
        bordeSuave: "rgba(42,36,30,0.06)",
        tinta: "#2A241E",
        tinta2: "#6B635A",
        tinta3: "#706860",
        icono: "#706860",
        hover: "rgba(42,36,30,0.05)",
        sombra: "0 1px 2px rgba(42,36,30,0.06), 0 6px 16px rgba(42,36,30,0.05)",
        sombraPop: "0 18px 44px rgba(42,36,30,0.22)",
        dorado: "#84663A",
        okTinta: "#065F46",
        okFondo: "#E8F4EE",
        avisoTinta: "#92400E",
        avisoFondo: "#FBF3E4",
        peligro: "#991B1B",
        info: "#1E40AF",
        isla: "#FFFFFF",
    },
    oscuro: {
        fondo: "#0F0F0F",
        fondo2: "#0A0A0A",
        tarjeta: "#1A1A1A",
        borde: "rgba(255,255,255,0.10)",
        bordeSuave: "rgba(255,255,255,0.06)",
        tinta: "#ECEBE9",
        tinta2: "#D1D5DB",
        tinta3: "#9CA3AF",
        icono: "#6B7280",
        hover: "rgba(255,255,255,0.05)",
        sombra: "0 8px 32px rgba(0,0,0,0.45)",
        sombraPop: "0 18px 44px rgba(0,0,0,0.52)",
        dorado: "#C39767",
        okTinta: "#6EE7B7",
        okFondo: "rgba(2,44,34,0.60)",
        avisoTinta: "#FCD34D",
        avisoFondo: "rgba(69,26,3,0.55)",
        peligro: "#FCA5A5",
        info: "#93C5FD",
        isla: "#1E1E1E",
    },
};

/** Tarjeta oscura del sitio (las de planes, PlanesSection.tsx:308-314): borde fino y degradado, sin desenfoque. */
export const TARJETA_SITIO = {
    borde: "rgba(245,240,232,0.08)",
    fondo: "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)",
} as const;

/** Marco de una réplica sobre el fondo oscuro del sitio: el de VentanaApp y el de la franja de la isla. */
export const MARCO_REPLICA: { borde: Record<Tema, string>; sombra: string } = {
    borde: { claro: "rgba(255,255,255,0.16)", oscuro: "rgba(255,255,255,0.10)" },
    sombra: "0 30px 80px rgba(0,0,0,0.55)",
};

/** "#00D26A" + 0.12 -> "#00D26A1F". Solo para colores de 6 dígitos. */
export function conAlfa(hex: string, alfa: number): string {
    const a = Math.round(Math.min(1, Math.max(0, alfa)) * 255)
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `${hex}${a}`;
}
