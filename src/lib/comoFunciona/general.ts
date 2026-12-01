/* Textos de /como-funciona: el problema, los pasos y dónde trabajamos, en una
   sola página (JC 2026-11-30: "esto sí lo dejes solo en un scroll que no sean
   diferentes páginas"). Reemplaza la ventana emergente "Cómo funciona" del
   menú (GlobalNavbar) y las páginas /el-problema y /alcance-global, que ahora
   redirigen aquí (next.config.mjs).

   - Cada paso sale de lo comprobado en la app para las páginas de módulos
     (hechos/04 a 07 del plan, LANDING_MODULOS_2026-11-29) o de la descripción
     ya revisada de la página del módulo (el page.tsx de cada smart-...).
   - La parte del mundo no se llama como antes: ese nombre está en las promesas
     sin respaldo de la rama de Luis (hoy solo trabajamos en México). Se llama
     "Dónde trabajamos". Tampoco van la cámara de la construcción, "de cada
     región", el letrero de normativas sincronizadas ni "el mapa sigue
     creciendo" (comoFunciona.test.ts).
   - El plan gratis es Draft, a $0 (src/lib/planes.ts).

   Aquí solo van textos y datos: sin clases de Tailwind. Los archivos de esta
   carpeta se importan entre sí con rutas relativas (vitest no resuelve "@/"). */

import type { CabeceraTexto } from "./tipos";

/* ═══ Metadatos de la página ═══ */

export const TITULO_PAGINA = "Cómo funciona — BitacorIA";

export const DESCRIPCION_PAGINA =
    "El problema que resuelve BitacorIA, cómo se usa paso a paso, del catálogo a la bitácora del día, y dónde trabajamos hoy: México.";

/** El único h1 de la página, oculto: cada parte trae su título visible (h2). */
export const H1_PAGINA = "Cómo funciona BitacorIA";

/**
 * Las tres partes de la página y sus anclas. Las usan el menú del logo
 * (LogoMenu), la barra en celular (GlobalNavbar) y las redirecciones de las
 * páginas viejas (next.config.mjs).
 */
export const ANCLAS = {
    problema: "el-problema",
    pasos: "pasos",
    donde: "donde-trabajamos",
} as const;

export const RUTA_PAGINA = "/como-funciona";

/* ═══ 1. El problema ═══ */

export const PROBLEMA: CabeceraTexto = {
    etiqueta: "El problema",
    titulo: { texto: "Tu obra es un caos de archivos.", destacado: "caos de archivos." },
    bajada:
        "En una obra se genera información todo el día y casi nunca queda documentada en el momento: fotos en WhatsApp, Excels sueltos y notas que se escriben de memoria, tarde, en la noche.",
};

/* ═══ 2. Los pasos ═══ */

export const CABECERA_PASOS: CabeceraTexto = {
    etiqueta: "Cómo funciona",
    titulo: { texto: "Del catálogo a la bitácora del día.", destacado: "la bitácora del día." },
    bajada: "Cada paso vive en su módulo y todo queda en la misma obra.",
};

/** Módulo de un paso. Sin módulo, el paso es de la cuenta. */
export type ModuloPaso = "concepts" | "calendar" | "log" | "bim";

export interface PasoGeneral {
    modulo?: ModuloPaso;
    /** Nombre del módulo, como lo escribe el sitio. */
    nombreModulo?: string;
    titulo: string;
    texto: string;
    /** Enlace a la página del módulo. */
    enlace?: { texto: string; href: string };
}

export const PASOS_GENERALES: readonly PasoGeneral[] = [
    {
        titulo: "Crea tu cuenta",
        // HeroHybrid: "Continuar con Google" y "Continuar con correo" abren el alta con Draft ya elegido.
        texto: "Con Google o con tu correo. Empiezas en el plan gratis.",
    },
    {
        modulo: "concepts",
        nombreModulo: "Smart Concepts",
        titulo: "Arma tu catálogo",
        // hechos/04: importar PDF, Excel o CSV, o el asistente con cuestionario; pestaña "Precios" con "Ver de dónde sale"; aprobar.
        texto: "Sube tu catálogo en PDF, Excel o CSV, o deja que la IA lo arme con un cuestionario corto. Revisas cada precio y de dónde sale antes de aprobarlo.",
        enlace: { texto: "Ver Smart Concepts", href: "/smart-concepts" },
    },
    {
        modulo: "calendar",
        nombreModulo: "Smart Calendar",
        titulo: "Programa la obra",
        // hechos/04 paso 10 ("¿Generar Smart Calendar?") y hechos/06 (sin catálogo aprobado no se genera); descripción de /smart-calendar.
        texto: "Con el catálogo aprobado, la app te ofrece generar el cronograma. Después registras el avance real y comparas lo programado contra lo ejecutado.",
        enlace: { texto: "Ver Smart Calendar", href: "/smart-calendar" },
    },
    {
        modulo: "log",
        nombreModulo: "Smart Log",
        titulo: "Lleva la bitácora",
        // hechos/05, redacción segura: la nota va con el texto del residente tal cual (la IA no lo
        // reescribe), lo de las fotos solo en planes de pago y nada entra sin el "Sí, anótalo". La
        // frase de la descripción de /smart-log ("la IA te propone la nota del día") la rechazó la
        // verificación (parada 1, B1-10) y se quedó allá solo por ser texto de Luis.
        texto: "Cuentas qué pasó y mandas tus fotos; BitacorIA te enseña la nota con tus palabras y, en los planes de pago, lo que la IA ve en las fotos. Nada entra a la hoja del día sin tu «Sí, anótalo».",
        enlace: { texto: "Ver Smart Log", href: "/smart-log" },
    },
    {
        modulo: "bim",
        nombreModulo: "Smart BIM",
        titulo: "Todo queda conectado",
        // hechos/07 (B2, B3) y bim.ts: el avance se confirma en el chat (la nota de la hoja no mueve
        // el porcentaje) y lo ejecutado solo se mueve si la actividad viene del catálogo.
        texto: "El avance que confirmas en el chat se escribe en el cronograma y, si la actividad viene de tu catálogo, en lo ejecutado del presupuesto. La «I» del BIM: datos reales, no modelos 3D.",
        enlace: { texto: "Ver Smart BIM", href: "/smart-bim" },
    },
];

/** Debajo de los pasos: la isla, para moverse entre módulos (DESCRIPCION_ISLA). */
export const ISLA_PASOS = {
    texto: "Te mueves entre los módulos con la isla: tres módulos y un indicador, siempre al alcance.",
    enlace: { texto: "Ver Smart Island", href: "/smart-island" },
} as const;

/* ═══ 3. Dónde trabajamos ═══ */

export const DONDE: CabeceraTexto = {
    etiqueta: "Dónde trabajamos",
    titulo: { texto: "Habla la normativa de México.", destacado: "normativa" },
    // hechos/04: el catálogo que arma la IA sale en pesos con precios ajustados al estado (pasos
    // 4 y 8; uno subido se compara sin ajustar, concepts.ts); los dos caminos dan la pestaña
    // "Normativa" al aprobar (paso 10); el PDF, con "Normativa de la obra", es de pago (paso 11).
    bajada:
        "Hoy trabajamos en México: el catálogo que arma la IA sale en pesos y con precios ajustados a tu estado, y cada catálogo aprobado trae su pestaña de normativa (en los planes de pago, también en el PDF).",
};

/** El país donde se trabaja hoy, en bronce sobre el globo. */
export const PAIS_ACTIVO = { codigo: "mx", nombre: "México" } as const;

/** Leyenda del globo para lectores de pantalla (el lienzo va oculto). */
export const DESCRIPCION_GLOBO = "Globo de puntos con México resaltado en bronce.";

/** La pregunta para quien construye fuera de México: va a la solicitud de demo. */
export const OTRO_PAIS = { texto: "¿Construyes en otro país? Cuéntanos", href: "/registro" } as const;

/* ═══ 4. Cierre ═══ */

export const CIERRE = {
    texto: "Empieza gratis o compara los planes.",
    enlace: { texto: "Ver planes", href: "/#soluciones" },
} as const;
