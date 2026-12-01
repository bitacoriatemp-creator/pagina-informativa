/* Tipos de los textos de "cómo funciona". Aquí solo van textos y datos:
   Tailwind no lee src/lib, así que nada de clases. Los archivos de esta
   carpeta se importan entre sí con rutas relativas (vitest no resuelve "@/"). */

/** Título con una parte en el color del módulo. `destacado` aparece tal cual dentro de `texto`. */
export interface TituloDestacado {
    texto: string;
    destacado?: string;
}

/** Cabecera de un bloque: etiqueta chica, título y bajada. */
export interface CabeceraTexto {
    etiqueta: string;
    titulo: TituloDestacado;
    bajada?: string;
}

/* Réplica de una tarjeta del chat de la app (pieza TarjetaPregunta). Los
   textos de cada tarjeta son los literales de la app de producción. */

/** Opción numerada ("3.02 Muro de block de 15 cm", con su detalle e insignia). */
export interface OpcionTarjeta {
    titulo: string;
    detalle?: string;
    /** Insignia junto al título, como la escribe la app ("RECOMENDADA"). */
    insignia?: string;
    /** La opción que la app resalta. */
    recomendada?: boolean;
}

/** Renglón con rótulo ("Nota", "Avance confirmado"…). */
export interface RenglonTarjeta {
    etiqueta: string;
    texto: string;
}

/** Botón dibujado (no es un botón de verdad). */
export interface BotonTarjeta {
    texto: string;
    /** Línea chica debajo del texto ("Escribe 15% en el cronograma"). */
    detalle?: string;
    /** El que la app resalta (en la app, `recommended`). */
    principal?: boolean;
    /** Insignia junto al texto, como la escribe la app ("RECOMENDADA"). Solo en los botones con detalle. */
    insignia?: string;
    /** En rojo, como "Denegar" (en la app, `variant: "destructive"`). Solo en los botones con detalle. */
    peligro?: boolean;
}

export interface TarjetaChat {
    titulo: string;
    subtitulo?: string;
    opciones?: OpcionTarjeta[];
    renglones?: RenglonTarjeta[];
    pie?: string;
    botones?: BotonTarjeta[];
}
