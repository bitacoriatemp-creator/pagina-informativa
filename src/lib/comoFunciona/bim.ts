/* Smart BIM Sync: textos y datos de los bloques 2, 3 y 5 de la sección rehecha
   (plan de las páginas de módulos, 8.4, 2026-11-29). El título, la bajada y las
   tres tarjetas se quedan dentro de SmartBimSyncSection.tsx (plan, sección 5).

   - Los textos son los casi finales del plan. Lo que no viene literal del plan
     sale de hechos/07_smart_bim_sync.md (la "redacción segura" de cada
     afirmación, el ejemplo corregido y los textos de la app) o de la app de
     producción (app main ebe6848, servidor pilot-v62 50e6648), con su archivo y
     su línea.
   - El ejemplo es el de 7.1: el muro de block 3.02 de la obra "Casa Los Encinos"
     el jueves 3 de diciembre, cuando la residente confirma que va al 15 %. La
     cantidad (218.40) y el P.U. con el ajuste por estado ($470.92) salen de
     concepts.ts; el día, el avance y la partida, de log.ts. No se teclean de
     nuevo: las cifras que se dibujan se escriben aquí con formato.ts.
   - El presupuesto de toda la obra ($1,850,000) y lo ejecutado antes del muro
     ($214,600: preliminares y cimentación ya registrados) son números de
     ejemplo del plan (7.1).
   - Aquí no hay clases de Tailwind (Tailwind no lee src/lib). Los archivos de
     esta carpeta se importan entre sí con rutas relativas (vitest no resuelve
     "@/"). */

import { ANALISIS_MURO, CUENTAS_MURO, MURO, OBRA_EJEMPLO, type TerminoCuenta, type TextoVentana } from "./concepts";
import { centavos, importeLinea, numero, pesos, porcentajeLinea } from "./formato";
import { DIA_EJEMPLO, PARTIDA_MURO, TARJETA_REGISTRO } from "./log";
import type { CabeceraTexto, TarjetaChat, TituloDestacado } from "./tipos";

/** Leyenda de los números del bloque 3 (decisión 5 del plan). */
export const LEYENDA_EJEMPLO_BIM = "Números de ejemplo";

/* ═══ El ejemplo de 7.1, de punta a punta ═══ */

/** "3.02 Muro de block de 15 cm": así escriben la partida el chat, la guía del día y la bitácora. */
const PARTIDA = `${PARTIDA_MURO.clave} ${PARTIDA_MURO.nombre}`;

/** "Jueves 3 de diciembre", como rótulo; en una frase, "jueves 3 de diciembre". */
const FECHA = `${DIA_EJEMPLO.diaDeLaSemana} ${DIA_EJEMPLO.dia} de ${DIA_EJEMPLO.mes}`;
const FECHA_EN_FRASE = `${DIA_EJEMPLO.diaDeLaSemana.toLowerCase()} ${DIA_EJEMPLO.dia} de ${DIA_EJEMPLO.mes}`;

/** El avance que confirma la residente el jueves 3 de diciembre ("vamos al 15%"). */
export const AVANCE_MURO: number = DIA_EJEMPLO.avance;

/** Presupuesto de toda la obra (número de ejemplo del plan, 7.1). */
export const PRESUPUESTO_OBRA = 1850000;

/** Lo ejecutado antes del muro: preliminares y cimentación ya registrados (número de ejemplo del plan, 7.1). */
export const EJECUTADO_ANTES = 214600;

export interface CuentasEjecutado {
    /** m² ejecutados del muro: el avance por la cantidad del concepto (los calcula el sistema, no se capturan). */
    cantidadEjecutada: number;
    /** Lo ejecutado del muro, en pesos: los m² ejecutados por el P.U. del catálogo. */
    ejecutadoMuro: number;
    /** Lo ejecutado de toda la obra después del Confirmar. */
    ejecutadoDespues: number;
    /** Porcentaje de lo ejecutado contra el presupuesto, antes y después. */
    porcentajeAntes: number;
    porcentajeDespues: number;
}

/**
 * Lo ejecutado con el avance confirmado. El servidor guarda como ejecutado el
 * porcentaje por la cantidad del concepto (avance.py:332-336 y
 * concept_service.py:413-449 del servidor), y la línea del catálogo suma en
 * pesos lo ejecutado de toda la obra (resumenCatalogo.ts:98-131 de la app).
 * Redondeo a centavos en cada paso.
 */
export function cuentasEjecutado(): CuentasEjecutado {
    const cantidadEjecutada = centavos((AVANCE_MURO / 100) * CUENTAS_MURO.cantidad);
    const ejecutadoMuro = centavos(cantidadEjecutada * CUENTAS_MURO.precioAjustado);
    const ejecutadoDespues = centavos(EJECUTADO_ANTES + ejecutadoMuro);
    return {
        cantidadEjecutada,
        ejecutadoMuro,
        ejecutadoDespues,
        porcentajeAntes: (EJECUTADO_ANTES / PRESUPUESTO_OBRA) * 100,
        porcentajeDespues: (ejecutadoDespues / PRESUPUESTO_OBRA) * 100,
    };
}

export const CUENTAS_EJECUTADO: CuentasEjecutado = cuentasEjecutado();

/** La línea de arriba del catálogo, con las cifras ya escritas como la app. */
export interface LineaCatalogo {
    presupuesto: string;
    ejecutado: string;
    porcentaje: string;
}

/** Rótulos de la línea, como los escribe la app (ResumenCatalogo.tsx:66-76). */
export const ROTULOS_LINEA = { presupuesto: "Presupuesto", ejecutado: "Ejecutado" } as const;

/**
 * Cifras de la línea con el formato de la app: pesos completos desde $1,000 y
 * un decimal en el porcentaje (resumenCatalogo.ts:133-148 de la app; aquí,
 * importeLinea y porcentajeLinea de formato.ts).
 */
function lineaDe(ejecutado: number, porcentaje: number): LineaCatalogo {
    return {
        presupuesto: importeLinea(PRESUPUESTO_OBRA),
        ejecutado: importeLinea(ejecutado),
        porcentaje: porcentajeLinea(porcentaje),
    };
}

/** Antes del Confirmar: "Presupuesto $1,850,000 · Ejecutado $214,600 · 11.6 %". */
export const LINEA_ANTES: LineaCatalogo = lineaDe(EJECUTADO_ANTES, CUENTAS_EJECUTADO.porcentajeAntes);

/** Después del Confirmar: "Presupuesto $1,850,000 · Ejecutado $230,027 · 12.4 %". */
export const LINEA_DESPUES: LineaCatalogo = lineaDe(CUENTAS_EJECUTADO.ejecutadoDespues, CUENTAS_EJECUTADO.porcentajeDespues);

/** La línea en un renglón, con los separadores de la app. */
export function textoLinea(linea: LineaCatalogo): string {
    return `${ROTULOS_LINEA.presupuesto} ${linea.presupuesto} · ${ROTULOS_LINEA.ejecutado} ${linea.ejecutado} · ${linea.porcentaje}`;
}

/** Debajo de la línea, en la app (ResumenCatalogo.tsx:25-26, literal). */
export const QUE_MUEVE_EJECUTADO = "Lo ejecutado se mueve cuando confirmas en el chat el avance de una partida que viene del catálogo.";

/** Texto oculto de la tabla del renglón (en las mini ventanas va la ficha). */
export const CAPTION_RENGLON_BIM = `Renglón ${MURO.clave} del catálogo aprobado de ${OBRA_EJEMPLO.nombre}`;

/**
 * 218.40 m² ÷ 12 m² por jornada = 18.2: 19 días de trabajo (plan 7.1). Son los
 * mismos de lunes a sábado del martes 1 al martes 22 de diciembre (log.ts).
 */
export const DIAS_DE_TRABAJO_MURO = Math.ceil(CUENTAS_MURO.cantidad / ANALISIS_MURO.porDia);

/**
 * Los días de log.ts son de diciembre de 2026 (PartidaDelDia). El día de la
 * semana sale del calendario, en UTC para que la zona horaria de quien mira la
 * página no lo mueva: el 3 es jueves, como dice log.ts, y el 1 y el 22 son
 * martes.
 */
const MES_DEL_EJEMPLO = { anio: 2026, indice: 11 } as const;
/** En el orden de getUTCDay: 0 es domingo. */
const NOMBRES_DEL_DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;

/** "martes": el día de la semana de un día de diciembre de 2026, en minúsculas para ir en una frase. */
export function diaDeLaSemanaDelEjemplo(dia: number): string {
    return NOMBRES_DEL_DIA[new Date(Date.UTC(MES_DEL_EJEMPLO.anio, MES_DEL_EJEMPLO.indice, dia)).getUTCDay()];
}

/** "del martes 1 al martes 22 de diciembre": las fechas del muro en el cronograma, armadas con las de log.ts. */
export const FECHAS_MURO = `del ${diaDeLaSemanaDelEjemplo(PARTIDA_MURO.inicio)} ${PARTIDA_MURO.inicio} al ${diaDeLaSemanaDelEjemplo(PARTIDA_MURO.fin)} ${PARTIDA_MURO.fin} de ${DIA_EJEMPLO.mes}`;

/** La actividad del muro en el cronograma: "3.02 · Muro de block de 15 cm · 19 días de trabajo" (plan 8.4). */
export const FILA_CRONOGRAMA = {
    clave: MURO.clave,
    nombre: MURO.nombre,
    duracion: `${numero(DIAS_DE_TRABAJO_MURO, 0)} días de trabajo`,
    /** Lo que la barra escribe a la derecha sin avance: la duración (GanttCanvas.tsx:623 de la app). */
    etiquetaBarra: `${numero(DIAS_DE_TRABAJO_MURO, 0)}d`,
} as const;

export function textoFilaCronograma(): string {
    return [FILA_CRONOGRAMA.clave, FILA_CRONOGRAMA.nombre, FILA_CRONOGRAMA.duracion].join(" · ");
}

/** Lo que la barra escribe a la derecha con avance: el porcentaje, sin espacio (GanttCanvas.tsx:621-622 de la app). */
export const ETIQUETA_BARRA_AVANCE = `${numero(AVANCE_MURO, 0)}%`;

/**
 * La partida en la guía del día, arriba del chat: clave, nombre y los botones
 * Foto y Avance (GuiaDelDia.tsx:358, :376 y :390 de la app). Sin el contador
 * "día N de M": la guía cuenta días naturales y no cuadra con los 19 días de
 * trabajo del cronograma (hechos/07, en los errores del lector).
 */
export const GUIA_DEL_DIA = {
    partida: PARTIDA,
    foto: "Foto",
    avance: "Avance",
} as const;

/**
 * Lo que contesta el chat antes de registrar (capture_coverage.py:1618-1619 y
 * :417-422 del servidor; capture_flow.py:2935 con las fechas en palabras).
 */
export const MENSAJE_CONFIRMA = `Confirmo: ${PARTIDA} al ${numero(AVANCE_MURO, 0)}%, con fecha de hoy, ${DIA_EJEMPLO.dia} de ${DIA_EJEMPLO.mes}. ¿Lo registro?`;

/** La tarjeta de Confirmar y Denegar: la misma de Smart Log (log.ts; ChatMessage.tsx:121-133 de la app). */
export const TARJETA_CONFIRMA: TarjetaChat = TARJETA_REGISTRO;

/** El renglón que deja el avance en la bitácora del día (avance.py:155-179 del servidor, literal). */
export const RENGLON_BITACORA = `${PARTIDA}: avance al ${numero(AVANCE_MURO, 0)}%, confirmado en el chat.`;

/** Los tres lugares que cambian con el Confirmar, en el orden del plan. */
export const PARTES_CAMBIOS = {
    cronograma: "Cronograma",
    bitacora: `Bitácora · ${FECHA}`,
    catalogo: "Catálogo",
} as const;

/** Fuera de la ventana: 15 % × 218.40 m² × $470.92 = $15,427.34 (plan 8.4). */
export const CUENTA_EJECUTADO: TerminoCuenta[] = [
    { valor: numero(AVANCE_MURO, 0), unidad: "%", rotulo: "de avance" },
    { signo: "×", valor: numero(CUENTAS_MURO.cantidad), unidad: "m²", rotulo: "de muro" },
    { signo: "×", valor: pesos(CUENTAS_MURO.precioAjustado), rotulo: "por m²" },
    { signo: "=", valor: pesos(CUENTAS_EJECUTADO.ejecutadoMuro), rotulo: "ejecutado", resultado: true },
];

/* ═══ Bloque 2: mapa de conexiones (oscuro) ═══ */

export type IdNodoBim = "catalogo" | "cronograma" | "bitacora";

/** Los tres nodos: el módulo y lo que es (plan 8.4). Sin "Control de Costos". */
export const NODOS_BIM: Record<IdNodoBim, { modulo: string; nombre: string }> = {
    catalogo: { modulo: "Smart Concepts", nombre: "Catálogo" },
    cronograma: { modulo: "Smart Calendar", nombre: "Cronograma" },
    bitacora: { modulo: "Smart Log", nombre: "Bitácora" },
};

export interface FlechaBim {
    de: IdNodoBim;
    a: IdNodoBim;
    /** Rótulo corto sobre la flecha (solo en el dibujo, desde lg). */
    rotulo: string;
    /** La frase completa, en la lista numerada. */
    texto: string;
    /** Junto a "de → a" en la lista. */
    detalle?: string;
}

/**
 * Las cinco flechas, en el orden del plan, con su frase. Son las literales del
 * plan, con dos cambios que salen de hechos/07:
 * - La 4 lleva su condición, que hechos/07 pide no quitarle (en lo que no se
 *   dibuja, «la flecha al catálogo sin su condición»), en la frase y en el
 *   rótulo del dibujo: el servidor solo mueve lo ejecutado si la actividad trae
 *   la clave de un concepto, es la única con esa clave y el concepto tiene
 *   cantidad (avance.py:307-342), y la app lo dice con la misma condición, «si la
 *   partida viene del catálogo» (SmartIsland.tsx:754-758).
 * - La 5 dice dónde se avisa el retraso, con la redacción segura de hechos/07:
 *   en el chat. Una nota escrita a mano en la hoja del día no propone recorrer
 *   nada, y tampoco mueve el porcentaje; por eso los rótulos de la 3 y la 5
 *   dicen «en el chat».
 * Los rótulos cortos resumen la frase (los de 1 y 2 son los de hechos/07, ejemplo
 * del lector). A 12 px, el 3 mide unos 228 px y el 5 unos 201, en carriles de
 * 424; el 4 mide unos 191 y queda a unos 17 px o más del marco de la isla (las
 * cuentas, en BloqueMapa). No hay flecha de catálogo a cronograma por cambios:
 * si cambias el catálogo, el cronograma no se mueve (AprobarCatalogoDialogo.tsx:181
 * de la app).
 */
export const FLECHAS_BIM: FlechaBim[] = [
    {
        de: "catalogo",
        a: "cronograma",
        rotulo: "una actividad por concepto",
        texto: "Tu cronograma se arma con tu catálogo aprobado: una actividad por cada concepto, con su misma clave.",
    },
    {
        de: "cronograma",
        a: "bitacora",
        rotulo: "lo que toca hoy",
        texto: "Cada día, arriba del chat, ves las actividades que tocan hoy según tu cronograma.",
    },
    {
        de: "bitacora",
        a: "cronograma",
        rotulo: "el avance que confirmas en el chat",
        texto: "El avance que confirmas en el chat avanza la barra de su actividad.",
    },
    {
        de: "bitacora",
        a: "catalogo",
        rotulo: "ejecutado, si es del catálogo",
        texto: "Ese mismo avance mueve lo ejecutado de su concepto, en pesos, si la actividad viene de tu catálogo.",
    },
    {
        de: "bitacora",
        a: "cronograma",
        detalle: "por retraso",
        rotulo: "un retraso en el chat, con tu sí",
        texto: "Si en el chat dices que una actividad se retrasó, te propone recorrerla. Solo se mueve si lo confirmas.",
    },
];

/** La isla del centro, para lectores de pantalla (textos de SmartIsland.tsx:721-758 de la app). */
export const ETIQUETA_ISLA_BIM = "Smart Island en morado: BIM Sync activo, catálogo y cronograma conectados";

/* ═══ Bloque 3: un avance, tres lugares (réplicas) ═══ */

export const CABECERA_AVANCE: CabeceraTexto = {
    etiqueta: "Un dato, de punta a punta",
    titulo: { texto: "Un avance. Tres lugares.", destacado: "Tres lugares." },
    bajada: "Seguimos un muro de block desde el catálogo hasta la bitácora.",
};

export type IdEstacion = "catalogo" | "cronograma" | "guia" | "chat" | "cambios";

export interface EstacionAvance {
    id: IdEstacion;
    titulo: string;
    texto: string;
    /** La mini ventana de la derecha (desde lg). */
    ventana: TextoVentana;
}

/**
 * Las cinco estaciones, en orden. Los títulos son del plan; las frases de la 1,
 * la 3, la 4 y la 5 salen de la redacción segura de hechos/07: la de la línea
 * del catálogo (estación 1), la de la guía del día (3), la del avance que se
 * confirma en el chat (4) y la de una captura en tres lugares (5).
 *
 * La frase de la 2 es la del plan y suma las fechas del muro, armadas con
 * log.ts y DIAS_DE_TRABAJO_MURO (sin teclearlas). Así los 19 días de trabajo del
 * cronograma se leen junto al «día 3 de 22» de Smart Log: la guía del día de la
 * app cuenta días naturales (dailySuggestions.ts:333-344) y el cronograma, días
 * de trabajo de lunes a sábado.
 */
export const ESTACIONES: EstacionAvance[] = [
    {
        id: "catalogo",
        titulo: "Catálogo",
        texto: `Tu catálogo aprobado, con el muro ${MURO.clave}. Arriba ves la suma de toda la obra: el presupuesto y lo ejecutado, en pesos, y su porcentaje.`,
        ventana: {
            titulo: `Catálogo · ${OBRA_EJEMPLO.nombre}`,
            descripcion: `El catálogo aprobado de ${OBRA_EJEMPLO.nombre}: arriba, la línea «${textoLinea(LINEA_ANTES)}»; abajo, el renglón ${MURO.clave}, ${MURO.nombre}.`,
        },
    },
    {
        id: "cronograma",
        titulo: "Cronograma",
        // «19 días» con espacio duro, solo en esta frase (el número no se queda al final de un renglón). Sale de
        // FILA_CRONOGRAMA: una sola fuente para los días.
        texto: `Una actividad por concepto, con su misma clave. El muro va ${FECHAS_MURO}: ${FILA_CRONOGRAMA.duracion.replace(" ", "\u00A0")}, de lunes a sábado.`,
        ventana: {
            titulo: `Cronograma · ${OBRA_EJEMPLO.nombre}`,
            descripcion: `La actividad ${PARTIDA} en el cronograma: ${FILA_CRONOGRAMA.duracion}, todavía sin avance.`,
        },
    },
    {
        id: "guia",
        titulo: "Guía del día",
        texto: "Cada día, arriba del chat, ves las actividades que tocan hoy según tu cronograma, con un botón para subir la foto y otro para registrar el avance.",
        ventana: {
            titulo: `Guía del día · ${OBRA_EJEMPLO.nombre}`,
            descripcion: `La guía del día, arriba del chat: ${PARTIDA}, con sus botones ${GUIA_DEL_DIA.foto} y ${GUIA_DEL_DIA.avance}.`,
        },
    },
    {
        id: "chat",
        titulo: "Chat",
        texto: "Dices en el chat cuánto lleva la actividad, en porcentaje. BitacorIA te lo repite y nada se registra sin tu confirmación.",
        ventana: {
            titulo: `Chat · ${OBRA_EJEMPLO.nombre}`,
            descripcion: "El chat te repite el avance antes de registrarlo, con la tarjeta de Confirmar y Denegar.",
        },
    },
    {
        id: "cambios",
        titulo: "Con ese único Confirmar cambian tres cosas",
        texto: "Confirmas el avance una sola vez y queda anotado en el cronograma, en la bitácora del día y, si la actividad viene de tu catálogo, en lo ejecutado.",
        ventana: {
            titulo: `Después de confirmar · ${OBRA_EJEMPLO.nombre}`,
            descripcion: `Lo que cambia con el Confirmar: la barra de ${PARTIDA} se llena al ${AVANCE_MURO} %, la bitácora del ${FECHA_EN_FRASE} gana su renglón y la línea del catálogo pasa a «${textoLinea(LINEA_DESPUES)}».`,
        },
    },
];

/** Nota al pie del bloque 3 (plan 8.4). La leyenda "Números de ejemplo" va arriba de las estaciones. */
export const NOTA_EJECUTADO = "Lo ejecutado se mueve cuando la actividad viene de un concepto de tu catálogo con precio.";

/* ═══ Bloque 5: lo que no hace (oscuro) ═══ */

/** Sin etiqueta: el plan solo da el título. */
export const CABECERA_LIMITES: { titulo: TituloDestacado } = {
    titulo: { texto: "Lo que no hace.", destacado: "no hace." },
};

/** Tres renglones (plan 8.4; en hechos/07: no hay BIM literal, cambiar el catálogo no mueve las fechas y nada se escribe sin tu sí). */
export const LIMITES: string[] = [
    "No es un modelo 3D.",
    "Si después cambias el catálogo, las fechas del cronograma no se mueven solas.",
    "Nada se registra sin tu confirmación.",
];

/**
 * La franja de abajo (plan 8.4; hechos/07, la redacción segura de una sola
 * cuenta de avance). Es la misma frase que cierra Smart Calendar. El reporte que
 * usa esa cuenta es el reporte con IA que se pide en el chat (implementations.py:
 * 490-516 del servidor), y es de pago: en el plan gratis el servidor contesta que
 * el plan no incluye reportes con IA (implementations.py:622-625). Por eso la
 * franja dice «el reporte con IA» y lleva su nota, como el PDF en Smart Log.
 */
export const FRANJA_UNA_CUENTA = "Una sola cuenta de avance: la misma en el cronograma, en el chat y en el reporte con IA.";

/** Debajo de la franja: lo que es de pago. */
export const NOTA_REPORTE_IA = "El reporte con IA viene en los planes de pago.";
