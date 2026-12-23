/* Textos y datos de Smart Log: bloques A a E de "cómo funciona" (plan de las páginas de
   módulos, 8.2, 2026-11-29), con el ejemplo de la obra "Casa Los Encinos" (plan 7.1): el
   jueves 3 de diciembre la residente manda una foto del muro y dice "vamos al 15%".

   - Bloques A, B, D y E: los textos casi finales del plan, pulidos sin agregar afirmaciones.
     Lo que no viene literal del plan sale de hechos/05_smart_log.md o de la app de
     producción (app main ebe6848 y servidor pilot-v62), con su archivo y línea.
   - Bloque C: las tres tarjetas del chat. Los textos fijos son los literales de la app
     (hechos/05_smart_log.md, "Ejemplo corregido" y "Textos de la app"). Lo que va entre « »
     y los renglones marcados (IA) son de ejemplo: los escriben la persona o la IA.
   - Aquí solo hay textos y datos, sin clases (Tailwind no lee src/lib). Los archivos de esta
     carpeta se importan entre sí con rutas relativas (vitest no resuelve "@/"). */

import type { TextoVentana } from "./concepts";
import { numero } from "./formato";
import type { CabeceraTexto, OpcionTarjeta, RenglonTarjeta, TarjetaChat } from "./tipos";

/** El día del ejemplo: jueves 3 de diciembre de 2026, en la obra Casa Los Encinos. */
export const DIA_EJEMPLO = {
    obra: "Casa Los Encinos",
    diaDeLaSemana: "Jueves",
    dia: 3,
    mes: "diciembre",
    /** El avance que dice la residente ("vamos al 15%"). */
    avance: 15,
    /** Fotos del mensaje. */
    fotos: 1,
} as const;

/** "Jueves 3 de diciembre": así escribe el día la tarjeta de la bitácora (sin año). */
export const FECHA_EJEMPLO = `${DIA_EJEMPLO.diaDeLaSemana} ${DIA_EJEMPLO.dia} de ${DIA_EJEMPLO.mes}`;

/** Una partida de hoy en el cronograma. Sus días son de diciembre de 2026. */
export interface PartidaDelDia {
    clave: string;
    nombre: string;
    /** Primer y último día de la partida. La guía del día cuenta días naturales. */
    inicio: number;
    fin: number;
    /** Por qué la app la pone hoy, como lo escribe la opción. */
    motivo: "ruta crítica" | "en ventana hoy";
}

/** 3.02: del martes 1 al martes 22 de diciembre (19 días de trabajo, 22 naturales). */
export const PARTIDA_MURO: PartidaDelDia = {
    clave: "3.02",
    nombre: "Muro de block de 15 cm",
    inicio: 1,
    fin: 22,
    motivo: "ruta crítica",
};

/** 3.04: del miércoles 2 al sábado 5 de diciembre. */
export const PARTIDA_CASTILLOS: PartidaDelDia = {
    clave: "3.04",
    nombre: "Castillos y cadenas",
    inicio: 2,
    fin: 5,
    motivo: "en ventana hoy",
};

/** Las partidas de hoy, en el orden de la app: la primera es la recomendada. */
export const PARTIDAS_DE_HOY: readonly PartidaDelDia[] = [PARTIDA_MURO, PARTIDA_CASTILLOS];

/** "3.02 Muro de block de 15 cm" */
export function nombreDePartida(p: PartidaDelDia): string {
    return `${p.clave} ${p.nombre}`;
}

/** "día 3 de 22", como lo cuenta la guía del día de la app (días naturales). */
export function diaDePartida(p: PartidaDelDia, dia: number = DIA_EJEMPLO.dia): string {
    return `día ${dia - p.inicio + 1} de ${p.fin - p.inicio + 1}`;
}

/** "15%": así escribe la app el porcentaje en el chat, sin espacio. */
const PORCENTAJE = `${numero(DIA_EJEMPLO.avance, 0)}%`;

/** Insignia de lo recomendado: en la app, "Recomendada" en mayúsculas (DecisionPromptCard.tsx:146-152). */
const INSIGNIA_RECOMENDADA = "RECOMENDADA";

/** Lo que la IA lee en la foto, como renglón de la tarjeta. También lo usa el bloque B. */
export const LECTURA_IA: RenglonTarjeta = {
    etiqueta: "Según las fotos (IA)",
    texto: "Levantamiento de muro de block. Muro de block hueco en proceso, con castillos armados y mortero en las juntas.",
};

/** Una partida como opción: "3.02 Muro de block de 15 cm" con "día 3 de 22 · ruta crítica". */
function opcionDePartida(p: PartidaDelDia): OpcionTarjeta {
    return { titulo: nombreDePartida(p), detalle: `${diaDePartida(p)} · ${p.motivo}` };
}

/** 1. La app pregunta, sin IA, a qué partida corresponde la foto. */
export const TARJETA_PARTIDA: TarjetaChat = {
    titulo: "¿A cuál partida corresponde esta foto?",
    subtitulo: "Hoy hay varias actividades en el cronograma — asociarla bien alimenta el avance correcto.",
    opciones: [
        { ...opcionDePartida(PARTIDA_MURO), insignia: INSIGNIA_RECOMENDADA, recomendada: true },
        opcionDePartida(PARTIDA_CASTILLOS),
        { titulo: "Otra / sin asociar", detalle: "La foto va al chat sin partida específica." },
    ],
};

/**
 * 2. El registro del avance, sin IA. En la app, Confirmar y Denegar llevan su línea de detalle;
 * Confirmar es la recomendada, con su insignia, y Denegar va en rojo (ChatMessage.tsx:126-133).
 */
export const TARJETA_REGISTRO: TarjetaChat = {
    titulo: "¿Confirmo el registro?",
    subtitulo: `Esto escribe ${PORCENTAJE} de avance en ${nombreDePartida(PARTIDA_MURO)} en el cronograma.`,
    botones: [
        { texto: "Confirmar", detalle: `Escribe ${PORCENTAJE} en el cronograma`, principal: true, insignia: INSIGNIA_RECOMENDADA },
        { texto: "Denegar", detalle: "No se escribe nada.", peligro: true },
    ],
};

/** 3. La nota armada, en el orden en que la escribe el servidor. Es de Sí o No: no se corrige ahí. */
export const TARJETA_BITACORA: TarjetaChat = {
    titulo: "¿Lo anoto en la bitácora de hoy?",
    subtitulo: `${FECHA_EJEMPLO} · ${DIA_EJEMPLO.obra}`,
    renglones: [
        {
            etiqueta: "Nota",
            texto: `«Foto del avance de ${nombreDePartida(PARTIDA_MURO)} (${diaDePartida(PARTIDA_MURO)}): vamos al ${PORCENTAJE}»`,
        },
        { etiqueta: "Avance confirmado", texto: `${nombreDePartida(PARTIDA_MURO)} al ${PORCENTAJE}` },
        LECTURA_IA,
        { etiqueta: "Pie de la foto 1 (IA)", texto: "«Muro de block en proceso con castillos armados»" },
        { etiqueta: "Fotos", texto: numero(DIA_EJEMPLO.fotos, 0) },
    ],
    pie: "Si no contestas, no se anota nada. Vigente hasta hoy a las 11:59 de la noche.",
    botones: [{ texto: "Sí, anótalo", principal: true }, { texto: "No" }],
};

/** Las tres tarjetas del bloque C, en el orden del chat. */
export const TARJETAS_DEL_CHAT: readonly TarjetaChat[] = [TARJETA_PARTIDA, TARJETA_REGISTRO, TARJETA_BITACORA];

/* ═══ Lo que es de pago (plan, sección 3): cada nota se escribe una sola vez ═══ */

/** Dictar es de los planes de pago (hechos/05, el dictado por voz; piloto.flags.env:405 del servidor). */
export const NOTA_DICTADO = "El dictado viene en los planes de pago.";

/**
 * La nota del paso 4: la tarjeta de la bitácora trae lo que la IA vio en la foto, y eso es de los
 * planes de pago. En el plan gratis el asistente sí dice lo que ve en la foto, pero esa tarjeta sale
 * sin esa lectura (draft_foto_consulta.py:228-233 del servidor; chat/page.tsx:2113 de la app).
 */
export const NOTA_LECTURA_IA = "Que lo que vio la IA entre a tu nota es de los planes de pago.";

/**
 * La nota del bloque B. En el plan gratis la IA sí ve la foto: la describe en el chat, dentro de las
 * 10 consultas de prueba o en la foto del día, y la nota del día trae una prueba de "Analizar con IA" (bitacora_notas.py:6-17
 * del servidor; planGate.ts:317 de la app). Lo que es de pago es que esa lectura entre a la nota.
 */
export const NOTA_LECTURA_EN_TU_NOTA =
    "Que lo que lee la IA entre a tu nota es de los planes de pago; el plan gratis trae una prueba.";

/**
 * La nota de abajo de las tarjetas del bloque C: el ejemplo es el de un plan de pago. En el plan
 * gratis la foto con tu nota se va por el carril de la prueba antes de la captura del avance
 * (chat.py:3095-3098 y :3290-3300 del servidor). La primera nota con foto de cada día no gasta
 * consulta (DRAFT_FOTO_DIA_LIMITE); las demás usan una de las 10, que no se renuevan
 * (DRAFT_CHAT_TOTAL_LIMIT). La tarjeta sale sin lo que lee la IA (draft_foto_consulta.py:228-233).
 * El avance va aparte y no gasta consulta: el botón Avance de la guía del día manda la captura
 * (chat/page.tsx:4257-4258 de la app; piloto.flags.env:475-480; hechos/05, "Plan gratis, por si se
 * dibuja").
 */
export const NOTA_CHAT_PLAN_GRATIS =
    "Así se ve en los planes de pago. En el plan gratis, la primera nota con foto de cada día no gasta consulta y las demás usan una de tus 10; la tarjeta sale sin lo que lee la IA y el avance lo registras aparte, con el botón Avance de la guía del día.";

/** Descargar el PDF es de los planes de pago (hechos/05, la firma y el PDF; tier_guard.py:1033 del servidor). */
export const NOTA_PDF = "El PDF viene en los planes de pago.";

/* ═══ Títulos de los bloques ═══

   - Cuando la parte en color cierra el título, el punto va dentro de ella, como en las cabeceras
     de las secciones de main ("se llena platicando.").
   - Espacios duros (\u00A0) donde el título no se debe partir y un salto (\n) donde se parte
     siempre. Así el corte sale igual con o sin text-wrap: balance, que no tienen Safari antes de
     17.5 ni Firefox antes de 121. Las medidas salen de las capturas de la parada 2: Orbitron en
     mayúsculas a 24, 30 y 36 px, en una caja de max-w-2xl (672 px) o del ancho de la pantalla
     menos 48 px.
     - Bloque A, "a la hoja del día." junta: hasta unos 481 px de pantalla queda "DE LA FOTO / A LA
       HOJA DEL DÍA." (el segundo renglón mide unos 264 px; cabe hasta en 320 px de pantalla) y desde
       ahí cabe en un renglón, con o sin balance. Sin espacios duros, a 375 quedaba "DE LA FOTO A LA
       / HOJA DEL DÍA.", con la parte en color partida. Con solo "la hoja del día." junta, sin
       balance la "a" se quedaba sola al final del primer renglón.
     - Bloque B, salto después de "Lee la foto." y espacios duros en "El avance" y en "lo dices
       tú.": desde unos 391 px queda "LEE LA FOTO. / EL AVANCE LO DICES TÚ." (a 36 px, 275 y 514 px)
       y abajo "LEE LA FOTO. / EL AVANCE / LO DICES TÚ.". El salto solo se respeta con white-space:
       pre-line, que LogComoFunciona le pone a este título; sin eso se lee como un espacio. Sin el
       salto, sin balance quedaba "LEE LA FOTO. EL AVANCE / LO DICES TÚ." desde 1024 px y de 401 a
       580, porque "LEE LA FOTO. EL AVANCE" cabe en el primer renglón. Con "El avance lo" unido, a
       375 y 390 la parte en color se partía ("EL AVANCE LO / DICES TÚ."), y con toda la frase unida
       no cabe en 327 px. */

/* ═══ Bloque A: de la foto a la hoja del día (oscuro) ═══ */

/**
 * Quién hace cada paso: la marca de la pieza PasosFlujo (plan, sección 6). Es la misma lista que
 * QuienActua de piezas/PasosFlujo.tsx; se repite aquí porque src/lib no importa componentes.
 */
export type QuienActua = "Tú" | "BitacorIA" | "IA";

/** Un paso del flujo. El icono lo pone el componente. */
export interface PasoTexto {
    quien: QuienActua;
    titulo: string;
    texto: string;
    /** Aclaración chica debajo del texto: lo que es de pago. */
    nota?: string;
}

export const CABECERA_FLUJO: CabeceraTexto = {
    etiqueta: "Cómo funciona",
    titulo: { texto: "De la foto a\u00A0la\u00A0hoja\u00A0del\u00A0día.", destacado: "la\u00A0hoja\u00A0del\u00A0día." },
    bajada: "Tú mandas la foto y cuentas qué pasó. BitacorIA arma la nota y tú decides si se anota.",
};

/**
 * Los cinco pasos, en el orden de la app (hechos/05, "Ejemplo corregido"): la foto, la pregunta de
 * la partida, el registro del avance, la tarjeta de la bitácora y la firma. El paso 4 lleva la
 * nota de la lectura con IA, como los pasos 1 y 5 llevan la del dictado y la del PDF.
 */
export const PASOS_FLUJO: readonly PasoTexto[] = [
    {
        quien: "Tú",
        titulo: "Mandas la foto",
        texto: "Desde el chat, con una frase de lo que se hizo. También puedes dictarla.",
        nota: NOTA_DICTADO,
    },
    {
        quien: "BitacorIA",
        titulo: "Te pregunta a qué partida corresponde",
        texto: "Si hoy tienes varias partidas corriendo en tu programa, te las da a escoger.",
    },
    {
        quien: "Tú",
        titulo: "Confirmas el avance",
        texto: "Dices cuánto lleva la partida y, con tu confirmación, se escribe en tu cronograma.",
    },
    {
        quien: "BitacorIA",
        titulo: "Te enseña la nota armada",
        texto: "Con tus palabras, el avance que confirmaste y lo que la IA vio en la foto.",
        nota: NOTA_LECTURA_IA,
    },
    {
        quien: "Tú",
        titulo: "Firmas el día",
        texto: "Con tu firma dibujada. También descargas el PDF.",
        nota: NOTA_PDF,
    },
];

/** La franja de abajo del flujo: nada se anota sin el sí (hechos/05, la hoja del día y tu confirmación). */
export const FRANJA_FLUJO = "Nada entra a tu hoja del día sin tu sí.";

/* ═══ Bloque B: lee la foto; el avance lo dices tú (oscuro) ═══ */

export const CABECERA_FOTO: CabeceraTexto = {
    etiqueta: "Lo que ve la IA",
    titulo: { texto: "Lee la foto.\nEl\u00A0avance lo\u00A0dices\u00A0tú.", destacado: "lo\u00A0dices\u00A0tú." },
};

/**
 * Las tres llamadas de la "foto" dibujada (piezas/FotoMuro.tsx): un muro de block a medio
 * levantar, con castillos. No es una foto real. Las tres salen de LECTURA_IA, que va a su lado.
 */
export const LLAMADAS_FOTO = {
    muro: "Muro de block en proceso",
    castillos: "Castillos armados",
    mortero: "Mortero en las juntas",
} as const;

/** Para lectores de pantalla: el dibujo va oculto y las llamadas se leen como lista. */
export const DESCRIPCION_FOTO =
    "Dibujo de una foto de obra: un muro de block a medio levantar, con castillos. Tres llamadas señalan lo que se ve en ella.";

/**
 * Lo que la IA sí escribe de una foto y lo que pones tú. La IA solo describe lo que se ve: nunca
 * porcentajes, cantidades, medidas ni fechas (hechos/05, lo que la IA lee en la foto;
 * nota_foto.py:73-74 y foto_nota_ia.py:205-284 del servidor, que quitan cifras y fechas aunque
 * la IA las ponga).
 */
export const LISTAS_FOTO: readonly { id: "ia" | "tu"; titulo: string; puntos: readonly string[] }[] = [
    { id: "ia", titulo: "Lo que sí dice", puntos: ["El trabajo que se ve", "Los elementos y materiales", "La zona, si se distingue"] },
    { id: "tu", titulo: "Lo que pones tú", puntos: ["El porcentaje", "Las cantidades", "Las fechas"] },
];

/**
 * Notas del bloque. La primera dice qué es de pago: que lo que lee la IA entre a tu nota (en el plan
 * gratis hay una prueba). La segunda dice lo que escribe la tarjeta cuando la IA no alcanza: "No
 * alcancé a leer la foto con la IA; si dices que sí, se anota sin esa lectura." (foto_nota_ia.py:811).
 */
export const NOTAS_FOTO: readonly string[] = [
    NOTA_LECTURA_EN_TU_NOTA,
    "Si la IA no alcanza a leer la foto, te lo dice y, si dices que sí, se anota sin esa lectura.",
];

/* ═══ Bloque C: te pregunta; tú escoges (réplica) ═══ */

export const CABECERA_CHAT: CabeceraTexto = {
    etiqueta: "Así se ve en el chat",
    titulo: { texto: "Te pregunta. Tú escoges.", destacado: "Tú escoges." },
};

/** La ventana de las tres tarjetas (TARJETAS_DEL_CHAT). */
export const VENTANA_CHAT: TextoVentana = {
    titulo: `Chat · ${DIA_EJEMPLO.obra}`,
    descripcion: `Tres tarjetas del chat, en el orden en que salen: a cuál partida corresponde la foto, la confirmación del ${PORCENTAJE} de avance en ${nombreDePartida(PARTIDA_MURO)} y la nota del ${FECHA_EJEMPLO.toLowerCase()} para la bitácora.`,
};

/* ═══ Bloque D: siempre sabes qué sigue (oscuro, con una réplica chica) ═══ */

export const CABECERA_GUIA: CabeceraTexto = {
    etiqueta: "No te deja solo",
    titulo: { texto: "Siempre sabes qué sigue.", destacado: "qué sigue." },
};

/** "1 partida" o "N partidas", como textoPartidas de la app (guiaDelDia.ts:43-45). */
function textoPartidas(n: number): string {
    return n === 1 ? "1 partida" : `${n} partidas`;
}

/**
 * La línea plegada de la guía del día, arriba del chat, con el cronograma aplicado y partidas hoy.
 * La app la arma con "Hoy", las partidas de hoy y el paso que sigue, separados con " · "
 * (guiaDelDia.ts:23, :82-84, :104 y :110 de la app); el paso es "registra avance" (heroChat.ts:264).
 * Con las dos partidas del ejemplo: "Hoy · 2 partidas · Siguiente: registra avance".
 */
export const LINEA_GUIA = ["Hoy", textoPartidas(PARTIDAS_DE_HOY.length), "Siguiente: registra avance"].join(" · ");

/** Para lectores de pantalla: lo que muestra la réplica de la línea. */
export const DESCRIPCION_GUIA = "La línea de la guía del día, como se ve arriba del chat de la app.";

/**
 * Las cuatro tarjetas; `id` dice qué icono lleva cada una. De la app: los botones "Foto" y
 * "Avance" de cada partida (GuiaDelDia.tsx:364-391), los avisos cuando la IA no alcanza
 * (foto_nota_ia.py:810-816 del servidor; notaFoto.ts:232 de la app) y la marca "Pendiente de
 * firma" de "Hojas del día" (firmaDia.ts:44; BitacoraLogPanel.tsx:1020).
 */
export const TARJETAS_GUIA: readonly { id: "guia" | "opciones" | "aviso" | "pendiente"; titulo: string; texto: string }[] = [
    {
        id: "guia",
        titulo: "La guía del día",
        texto: "Arriba del chat ves las partidas que tocan hoy, cada una con su botón de Foto y de Avance.",
    },
    {
        id: "opciones",
        titulo: "Preguntas con opciones",
        texto: "No tienes que adivinar qué escribir: BitacorIA te da a escoger.",
    },
    {
        id: "aviso",
        titulo: "Te dice cuando no alcanza",
        texto: "Si la IA no pudo leer algo, te lo dice; no rellena por su cuenta.",
    },
    {
        id: "pendiente",
        titulo: "Pendiente de firma",
        texto: "En Hojas del día te marca los días que faltan de firmar.",
    },
];

/* ═══ Bloque E: firmas tú (oscuro) ═══ */

export const CABECERA_FIRMA: CabeceraTexto = {
    etiqueta: "Tu firma, tu responsiva",
    titulo: { texto: "Firmas tú.", destacado: "tú." },
};

/**
 * Tres renglones. El último es lo que dice el PDF de la app: "Firma autógrafa digitalizada" en el
 * recuadro de la firma (pdf_renderer.py:3590 del servidor) y que lo firmado en BitacorIA no
 * sustituye las firmas del libro de bitácora oficial (pdf_bitacora_v2.py:1317-1321). La leyenda de
 * la ventana de firma de la app también nombra la firma del SAT; aquí no se escribe, porque esa
 * palabra está en las cadenas prohibidas (plan, sección 5).
 */
export const RENGLONES_FIRMA: readonly { id: "dibujada" | "pdf" | "autografa"; texto: string; nota?: string }[] = [
    { id: "dibujada", texto: "Firmas cada día en la app con tu firma dibujada." },
    {
        id: "pdf",
        texto: "Descargas el PDF de la bitácora, del día o de cualquier periodo, con portada y fotos.",
        nota: "En planes de pago.",
    },
    {
        id: "autografa",
        texto: "Es tu firma autógrafa digitalizada: la dibujas tú. No sustituye las firmas del libro de bitácora oficial de la obra.",
    },
];
