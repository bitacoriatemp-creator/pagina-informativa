/* Textos de /smart-island y textos fijos de la réplica de la isla (IslaApp).

   - Bloques 1 a 5 y metadatos: plan de las páginas de módulos, sección 8.5.
   - Nombres de la isla y globo de BIM Sync: literales de la app de producción
     (main ebe6848, src/components/erp/SmartIsland.tsx: nombres en :111-143,
     globo en :695-787); detalle en hechos/03_isla_de_la_app.md.
   - Pantalla principal del bloque 2: literales de la app de hoy (heroChat.ts,
     ChatInputArea.tsx, guiaDelDia.ts y chat/page.tsx), no de la captura de
     octubre que sirvió de referencia para el acomodo.
   - Lo que enciende un clic o un toque en la isla (alternarModulo): el
     multipanel, encendido en producción (comprobado por la coordinadora el
     29-11 en el JS público de la app), con la regla del teléfono para la hoja
     de Smart Log.

   Aquí solo van textos y datos: sin clases de Tailwind. Los archivos de esta
   carpeta se importan entre sí con rutas relativas (vitest no resuelve "@/"). */

import type { CabeceraTexto } from "./tipos";

/* ═══ Metadatos de la página ═══ */

/** Descripción de /smart-island (page.tsx). El h1 oculto se queda en page.tsx, con el texto de la rama de Luis. */
export const DESCRIPCION_ISLA = "La navegación de BitacorIA: tres módulos y un indicador, siempre al alcance.";

/* ═══ Bloque 1. Cabecera y la isla de verdad ═══ */

/** Bloque 1: cabecera de la página. */
export const CABECERA_ISLA: CabeceraTexto = {
    etiqueta: "Smart Island",
    titulo: { texto: "El software trabaja para ti.", destacado: "para ti." },
    bajada: "No al revés. Por eso en la isla hay tres módulos y un indicador. Todo lo demás, guardado.",
};

/** Bloque 1: leyenda bajo la isla. Se elige con CSS según el dispositivo. */
export const LEYENDA_ISLA = {
    /** Con ratón o panel táctil (pantallas con hover). */
    cursor: "Pasa el cursor: el nombre aparece cuando lo necesitas.",
    /** Pantallas táctiles. */
    tactil: "Toca un módulo.",
} as const;

/** Los tres módulos de la isla, como los escribe la app, en su orden. */
export const NOMBRES_ISLA = {
    concepts: "Smart Concepts",
    log: "Smart Log",
    calendar: "Smart Calendar",
} as const;

/** Un módulo de la isla. */
export type ModuloDeLaIsla = keyof typeof NOMBRES_ISLA;

/** Los módulos en el orden de la isla, de izquierda a derecha. */
export const ORDEN_ISLA: readonly ModuloDeLaIsla[] = ["concepts", "log", "calendar"];

/** El cubo de la isla: un indicador, no un módulo. */
export const NOMBRE_INDICADOR = "BIM Sync";

/** Frase por omisión de la isla para lectores de pantalla (role="group" o role="img"). */
export const ETIQUETA_ISLA = "Smart Island: tres módulos y un indicador";

/** Globo del cubo con la obra conectada (catálogo aprobado y cronograma aplicado). */
export const GLOBO_BIM = {
    titulo: NOMBRE_INDICADOR,
    insignia: "ACTIVO",
    texto: "Listo. Catálogo y Cronograma conectados: el avance que confirmas en el chat mueve la partida del cronograma y, si la partida viene del catálogo, lo ejecutado de su concepto.",
    /** Palabras que la app pinta en violeta dentro del texto, en orden de aparición. */
    destacados: ["Catálogo", "Cronograma"],
} as const;

/**
 * Lo que enciende un clic o un toque en la isla de la app (handlePanelChange,
 * chat/page.tsx:766-795 de la app). En producción el multipanel está encendido:
 * NEXT_PUBLIC_WORKSPACE_MULTI no se definió al compilar y rige el valor por
 * omisión (useWorkspaceStore.ts:34-36).
 * - Smart Concepts y Smart Calendar se abren y se cierran cada uno por su lado
 *   (chat/page.tsx:784-785 y useWorkspaceStore.ts:45-55), así que pueden quedar
 *   encendidos los dos.
 * - Smart Log abre y cierra su hoja con cada clic (chat/page.tsx:786-793). En
 *   escritorio no toca a los otros dos: la hoja y los paneles conviven.
 * - En el teléfono (`movil`: menos de 768 px, como useEsMovil de la app), con la
 *   hoja de Smart Log abierta, tocar Smart Concepts o Smart Calendar cierra la
 *   hoja. Si ese módulo ya estaba abierto debajo, solo se destapa y se queda
 *   encendido; si no, se abre (chat/page.tsx:776-783; debeCerrarSmartLog y
 *   soloDestapa en BitacoraLogPanel.tsx:107-119).
 * - La isla enciende cada módulo según eso (SmartIsland.tsx:380-384).
 * Devuelve los encendidos en el orden de la isla, sin repetir. No cambia el
 * arreglo que recibe.
 */
export function alternarModulo(
    encendidos: readonly ModuloDeLaIsla[],
    modulo: ModuloDeLaIsla,
    movil = false,
): ModuloDeLaIsla[] {
    const despues = encendidosDespues(encendidos, modulo, movil);
    return ORDEN_ISLA.filter((m) => despues.includes(m));
}

/** Los encendidos después del clic o del toque, sin ordenar (alternarModulo los ordena). */
function encendidosDespues(
    encendidos: readonly ModuloDeLaIsla[],
    modulo: ModuloDeLaIsla,
    movil: boolean,
): readonly ModuloDeLaIsla[] {
    if (movil && modulo !== "log" && encendidos.includes("log")) {
        const sinHoja = encendidos.filter((m) => m !== "log");
        return sinHoja.includes(modulo) ? sinHoja : [...sinHoja, modulo];
    }
    return encendidos.includes(modulo) ? encendidos.filter((m) => m !== modulo) : [...encendidos, modulo];
}

/**
 * La isla de una obra con el catálogo aprobado y el cronograma aplicado, como la
 * dibujan la pantalla del bloque 2 y el teléfono del bloque 3 (propiedades de
 * IslaApp):
 * - morada, con el punto de datos de Smart Concepts y de Smart Calendar
 *   (chat/page.tsx:926; SmartIsland.tsx:397-401);
 * - y el punto que late en Smart Log: con todo aplicado el siguiente paso es
 *   registrar el avance (heroChat.ts:262-268 y :285), su pestaña es la de la
 *   bitácora (etapaDeDestino, chat/page.tsx:230-234 y :4272) y ahí late
 *   (SmartIsland.tsx:367-374 y :416): el mismo paso que dicen la guía del día y
 *   la pastilla resaltada.
 * El cometa va quieto: en la réplica, el borde morado fijo (plan 8.5, bloque 2).
 */
export const ISLA_OBRA_EN_MARCHA = { sincronizado: true, cometaQuieto: true, siguiente: "log" } as const;

/* ═══ Bloque 2. Toda la pantalla, de un vistazo ═══ */

export const CABECERA_PANTALLA: CabeceraTexto = {
    etiqueta: "Menos botones",
    titulo: { texto: "Toda la pantalla, de un vistazo.", destacado: "de un vistazo." },
};

/** Las partes de la pantalla que llevan llamada numerada. */
export type ParteDePantalla = "menu" | "isla" | "guia" | "caja";

/** Una pastilla de arranque de la conversación vacía. */
export interface PastillaPantalla {
    texto: string;
    /** El módulo del que toma su color. */
    modulo: ModuloDeLaIsla;
    /** La del siguiente paso, resaltada (en la app, el `primaryStage`). */
    principal?: boolean;
}

/** Lo que se lee en la réplica de la pantalla principal (pieza PantallaApp). */
export interface TextosPantalla {
    obra: string;
    insignia: string;
    guia: string;
    titulo: string;
    placeholder: string;
    pastillas: readonly PastillaPantalla[];
}

/**
 * Partidas que tocan hoy en la obra dibujada: el jueves 3 de diciembre del
 * ejemplo 7.1 corren 3.02 Muro de block de 15 cm y 3.04 Castillos y cadenas.
 */
export const PARTIDAS_HOY = 2;

/** "1 partida" o "N partidas", como textoPartidas de la app (guiaDelDia.ts:43-45). */
function textoPartidas(n: number): string {
    return n === 1 ? "1 partida" : `${n} partidas`;
}

/**
 * La línea plegada de la guía del día con el paso "registra avance": "Hoy", las
 * partidas de hoy y el paso, separados con " · " (guiaDelDia.ts:23, :95-110;
 * el texto corto del paso en heroChat.ts:264).
 */
export function lineaGuia(partidasHoy: number): string {
    return ["Hoy", textoPartidas(partidasHoy), "Siguiente: registra avance"].join(" · ");
}

/**
 * La pantalla principal con una obra en marcha: catálogo aprobado y cronograma
 * aplicado. Con eso la app escoge el saludo, la insignia y las pastillas
 * (heroChat.ts:262-302).
 */
export const PANTALLA_APP: TextosPantalla = {
    /** La obra del ejemplo 7.1 (concepts.ts, OBRA_EJEMPLO). */
    obra: "Casa Los Encinos",
    /** heroChat.ts:105 (TEXTO_INSIGNIA.activo). */
    insignia: "Catálogo activo",
    guia: lineaGuia(PARTIDAS_HOY),
    /** heroChat.ts:92 (TITULO_OBRA_EN_MARCHA). */
    titulo: "¿Qué pasó hoy en obra, ingeniero?",
    /** ChatInputArea.tsx:327: la caja vacía de la conversación nueva, en un plan de pago. */
    placeholder: "Cuéntame qué pasó en obra, sube una foto o pregúntame por el cronograma…",
    pastillas: [
        /** heroChat.ts:153. */
        { texto: "Revisar mi catálogo", modulo: "concepts" },
        /** heroChat.ts:157. */
        { texto: "Revisar mi cronograma", modulo: "calendar" },
        /** chat/page.tsx:5123; resaltada porque el siguiente paso es la bitácora (heroChat.ts:285). */
        { texto: "Registrar avance de hoy", modulo: "log", principal: true },
    ],
};

/**
 * Lo que muestra la réplica, para lectores de pantalla (figcaption oculto de la VentanaApp).
 * No dice dónde va la isla: en computadora va en el encabezado y en el teléfono, en la barra
 * del pie (PantallaApp).
 */
export const DESCRIPCION_PANTALLA =
    "Réplica de la pantalla principal de la app con una obra en marcha. Arriba, el menú de la obra, el botón del tema y la campana. Abajo, la guía del día, el saludo, la caja para escribir y tres pastillas. También está la isla.";

/** La isla dentro de la réplica, para lectores de pantalla. */
export const ETIQUETA_ISLA_PANTALLA = "Smart Island en morado, con un punto verde, uno azul y uno que late en Smart Log";

/** Las llamadas numeradas sobre la réplica, en su orden. */
export const LLAMADAS_PANTALLA: readonly { parte: ParteDePantalla; texto: string }[] = [
    {
        parte: "menu",
        texto: "El menú de la obra: frentes, biblioteca, equipo y configuración, guardados hasta que los necesitas.",
    },
    { parte: "isla", texto: "La isla: tus tres módulos y el indicador de conexión." },
    { parte: "guia", texto: "La guía del día: qué toca hoy." },
    { parte: "caja", texto: "Una sola caja: escribe o manda una foto." },
];

/** La frase del bloque. */
export const FRASE_PANTALLA = "Tres módulos y un indicador en la isla. Todo lo demás, guardado.";

/** Por qué la isla de la réplica va en morado. */
export const NOTA_PANTALLA = "Es una obra con el catálogo aprobado y el cronograma aplicado: por eso la isla va en morado.";

/* ═══ Bloque 3. Un punto te dice qué sigue ═══ */

export const CABECERA_SENALES: CabeceraTexto = {
    etiqueta: "Cómo te habla la isla",
    titulo: { texto: "Un punto te dice qué sigue.", destacado: "qué sigue." },
};

/** Una isla fija del bloque 3: cómo se dibuja (propiedades de IslaApp) y su frase. */
export interface EstadoIslaFija {
    id: "reposo" | "nombre" | "siguiente" | "abierto" | "ambar" | "conectada" | "telefono";
    /** Va también en el aria-label de la isla (role="img"). */
    frase: string;
    /** Propiedades de la isla dibujada (las de IslaApp). */
    isla: {
        hover?: ModuloDeLaIsla;
        activos?: ModuloDeLaIsla[];
        siguiente?: ModuloDeLaIsla;
        ambar?: boolean;
        sincronizado?: boolean;
        cometaQuieto?: boolean;
    };
    /** Aclaración chica debajo de la frase. */
    nota?: string;
    /** Enlace debajo de la frase. */
    enlace?: { texto: string; href: "/smart-bim" };
    /** La isla va en la barra de abajo de un teléfono. */
    telefono?: boolean;
}

export const ESTADOS_ISLA: readonly EstadoIslaFija[] = [
    { id: "reposo", frase: "En reposo: cuatro iconos, sin texto.", isla: {} },
    // "En computadora": la app enseña el nombre con el cursor (onMouseEnter y onMouseLeave,
    // SmartIsland.tsx:427-428 y :554-556), y en el teléfono no hay cursor ni otra forma
    // pensada de verlo. Así la frase es cierta en cualquier pantalla; es también el nombre
    // de la isla para lectores de pantalla.
    { id: "nombre", frase: "En computadora, el nombre aparece al pasar el cursor.", isla: { hover: "log" } },
    { id: "siguiente", frase: "Un punto que late: tu siguiente paso.", isla: { siguiente: "concepts" } },
    {
        id: "abierto",
        frase: "Módulo abierto: su color se queda encendido. Un clic abre, otro cierra.",
        isla: { activos: ["concepts", "calendar"] },
        nota: "Smart Concepts y Smart Calendar pueden quedar abiertos a la vez. Se ven lado a lado en pantalla ancha; con menos de 1024 px de ancho el cronograma tapa al catálogo, y en el teléfono se enciman.",
    },
    { id: "ambar", frase: "Punto ámbar: hay un catálogo pendiente de revisión.", isla: { ambar: true } },
    {
        id: "conectada",
        frase: "Morado: tu catálogo y tu cronograma ya están conectados.",
        isla: { sincronizado: true },
        enlace: { texto: "Conoce Smart BIM Sync", href: "/smart-bim" },
    },
    // En la pantalla del teléfono va el saludo de la obra en marcha (el del bloque 2),
    // así que su isla lleva el estado de esa misma obra.
    {
        id: "telefono",
        frase: "En el teléfono vive abajo, al alcance del pulgar.",
        isla: { ...ISLA_OBRA_EN_MARCHA },
        telefono: true,
    },
];

/* ═══ Bloque 4. Menos pantallas que aprender. Más obra. ═══ */

export const CABECERA_POR_QUE: CabeceraTexto = {
    etiqueta: "Por qué así",
    titulo: { texto: "Menos pantallas que aprender. Más obra.", destacado: "Más obra." },
};

export const RAZONES_ISLA: readonly { titulo: string; texto: string }[] = [
    {
        titulo: "Sencilla de aprender",
        texto: "Tres módulos: catálogo, bitácora y cronograma. Cada uno abre con un clic y se cierra con otro.",
    },
    {
        titulo: "Sin saturarte de botones",
        texto: "En lugar de barras llenas de botones, lo que no usas todos los días está guardado en el menú de la obra.",
    },
    {
        titulo: "Minimalismo con intención",
        texto: "Las mejores herramientas esconden la complejidad y dejan a la vista solo lo que sigue. La isla te lo marca con un punto.",
    },
    // Su título ya no repite el de la página ("El software trabaja para ti.").
    {
        titulo: "Tú confirmas",
        texto: "Tú cuentas qué pasó o mandas la foto. BitacorIA ordena, te pregunta y te propone; tú confirmas.",
    },
];

/**
 * El último paso del recorrido de bienvenida de la app, literal (tourSteps.ts:97-104
 * de la app: título "Sus paneles"). El recorrido le habla de usted al residente, a
 * propósito; el resto de la app y esta página le hablan de tú.
 * En la app, «aquí» es la isla: el globo de ese paso la señala (anchor
 * "smart-island-nav"). En la página la cita va sin isla al lado, así que el pie lo dice.
 */
export const CITA_RECORRIDO = {
    texto: "Desde aquí abre el catálogo, el cronograma y la bitácora. Listo, ya sabe lo esencial.",
    titulo: "Sus paneles",
    fuente: "último paso del recorrido de bienvenida de la app, que señala la isla",
} as const;

/* ═══ Bloque 5. Tarjetas a los módulos ═══ */

/** Una tarjeta del bloque 5: enlace a la página de un módulo. */
export interface TarjetaModulo {
    /** Su color (ACENTO de tokens.ts) y su icono, el mismo de la isla. */
    modulo: ModuloDeLaIsla | "bim";
    nombre: string;
    href: "/smart-concepts" | "/smart-log" | "/smart-calendar" | "/smart-bim";
    /** Una línea, con lo que dice la página de ese módulo. */
    linea: string;
}

/**
 * Nombre de la navegación de las tarjetas, para lectores de pantalla. Es el de la columna
 * del menú del logo (LogoMenu.tsx, "Producto"): no cuenta módulos, porque una de las cuatro
 * tarjetas es Smart BIM Sync, que la página presenta como indicador.
 */
export const ETIQUETA_TARJETAS = "Producto";

/* Las líneas salen de los textos de cada página (plan 8.1 a 8.4): la bajada de
   Smart Concepts y su descripción, la bajada del bloque A de Smart Log, el título
   del bloque C de Smart Calendar y la bajada de Smart BIM. */
export const TARJETAS_MODULOS: readonly TarjetaModulo[] = [
    {
        modulo: "concepts",
        nombre: "Smart Concepts",
        href: "/smart-concepts",
        linea: "Tu catálogo de conceptos: lo subes o lo arma la IA, y tú lo revisas.",
    },
    {
        modulo: "log",
        nombre: "Smart Log",
        href: "/smart-log",
        linea: "La bitácora del día: mandas la foto, cuentas qué pasó y tú decides si se anota.",
    },
    {
        modulo: "calendar",
        nombre: "Smart Calendar",
        href: "/smart-calendar",
        linea: "Tu cronograma: el programa original se queda y el real se mueve con la obra.",
    },
    {
        modulo: "bim",
        nombre: "Smart BIM Sync",
        href: "/smart-bim",
        linea: "Catálogo, cronograma y bitácora en un solo lugar.",
    },
];
