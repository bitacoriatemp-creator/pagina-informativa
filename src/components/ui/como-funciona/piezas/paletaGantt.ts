import type { Tema } from "./tokens";

/* Colores y medidas del lienzo del Gantt de la app (main ebe6848), para la
   réplica de GanttApp.tsx.

   - Los colores son los de ganttTheme.ts (GANTT_CANVAS_PALETTE): "claro" es su
     `light` y "oscuro" su `dark`, con los mismos nombres traducidos.
     comoFuncionaCalendar.test.ts revisa que el claro sea el de la app.
   - Dos cambios, y solo en oscuro, por la letra de 12 px: el número del día y
     el mes de la regla van en tinta3 del tema oscuro de la app (#9CA3AF, 7.4 a
     1); en la app van al 40 % y al 70 % de gris y dan 2.2 y 4.2 a 1 sobre su
     regla. En claro la regla ya pasa: #706860 da 4.8 a 1.
   - `contorno` no es del lienzo: es el contorno punteado del programa original
     que dibuja esta página detrás de lo que se movió. Va en el tono de la flecha
     activa de la app (depLineActive): unos 4 a 1 sobre el hueso.
   - Las medidas y las transparencias son las de GanttCanvas.tsx y
     StagingGanttItemsTable.tsx, con su línea.

   Aquí no hay clases de Tailwind: todo se aplica con style. */

export interface PaletaGantt {
    /** Fondo del lienzo (canvasBg). En oscuro la app lo deja transparente. */
    fondo: string;
    /** Cebra de las filas (rowEven y rowOdd). */
    filaPar: string;
    filaNon: string;
    /** El domingo: su franja y sus dos bordes (domingoBg y domingoBorde). */
    domingo: string;
    domingoBorde: string;
    /** Barras: ruta crítica, con holgura y completada (CPM_COLORS). */
    critica: string;
    holgura: string;
    completada: string;
    /** El rombo del hito (milestone). */
    hito: string;
    /** La barra verde de la partida: degradado de la orilla al centro y su sombra (summaryEdge, summaryMid, summaryShadow). */
    partidaOrilla: string;
    partidaCentro: string;
    partidaSombra: string;
    /** El % junto a la barra de la partida (summaryPctText). */
    partidaAvance: string;
    /** Regla de fechas: fondo, líneas, número del día, celda y número del domingo, y mes. */
    regla: string;
    reglaBorde: string;
    reglaTexto: string;
    reglaDomingo: string;
    reglaTextoDomingo: string;
    reglaMes: string;
    /** Lo escrito en las barras (barLabelColor y barLabelStrongColor). */
    rotulo: string;
    rotuloFuerte: string;
    /** Dependencias: la línea y su punta (depLine y depArrow). */
    flecha: string;
    puntaFlecha: string;
    /** El contorno del programa original (de esta página, ver arriba). */
    contorno: string;
}

export const PALETA_GANTT: Record<Tema, PaletaGantt> = {
    claro: {
        fondo: "#F8F6F0",
        filaPar: "#F8F6F0",
        filaNon: "#F4EFE6",
        domingo: "rgba(42,36,30,0.09)",
        domingoBorde: "rgba(42,36,30,0.18)",
        critica: "#DC2626",
        holgura: "#3B82F6",
        completada: "#10B981",
        hito: "#6B635A",
        partidaOrilla: "#059669",
        partidaCentro: "#10B981",
        partidaSombra: "rgba(5,150,105,0.25)",
        partidaAvance: "rgba(42,36,30,0.75)",
        regla: "#F4EFE6",
        reglaBorde: "rgba(42,36,30,0.12)",
        reglaTexto: "#706860",
        reglaDomingo: "rgba(42,36,30,0.08)",
        reglaTextoDomingo: "rgba(42,36,30,0.9)",
        reglaMes: "#6B635A",
        rotulo: "rgba(42,36,30,0.9)",
        rotuloFuerte: "#2A241E",
        flecha: "rgba(42,36,30,0.22)",
        puntaFlecha: "rgba(42,36,30,0.45)",
        contorno: "rgba(42,36,30,0.6)",
    },
    oscuro: {
        fondo: "transparent",
        filaPar: "#1a1a1f",
        filaNon: "#1f1f24",
        domingo: "rgba(148,163,184,0.15)",
        domingoBorde: "rgba(148,163,184,0.28)",
        critica: "#DC2626",
        holgura: "#3B82F6",
        completada: "#10B981",
        hito: "#64748B",
        partidaOrilla: "#10B981",
        partidaCentro: "#34D399",
        partidaSombra: "rgba(16,185,129,0.3)",
        partidaAvance: "rgba(255,255,255,0.7)",
        regla: "#111116",
        reglaBorde: "rgba(96,165,250,0.12)",
        reglaTexto: "#9CA3AF",
        reglaDomingo: "rgba(148,163,184,0.16)",
        reglaTextoDomingo: "rgba(226,232,240,0.9)",
        reglaMes: "#9CA3AF",
        rotulo: "rgba(255,255,255,0.9)",
        rotuloFuerte: "#FFFFFF",
        flecha: "rgba(148,163,184,0.22)",
        puntaFlecha: "rgba(148,163,184,0.5)",
        contorno: "rgba(148,163,184,0.7)",
    },
};

/** Transparencias de las barras (GanttCanvas.tsx). */
export const ALFA_BARRA = {
    /** Relleno de toda barra de actividad (:533). */
    relleno: 0.3,
    /** Lo avanzado de una barra sin terminar (:552). */
    avance: 0.6,
    /** Lo avanzado de una terminada, en el verde de completada (:552). */
    terminada: 0.75,
    /** Borde de la ruta crítica y de las demás, también las terminadas (:577). */
    bordeCritica: 0.9,
    borde: 0.5,
    /**
     * La barra verde de una partida con avance va tenue y lo avanzado entero (:429-462). La app la
     * rellena dos veces a este alfa (sin sombra y con sombra), así que se ve al 1 − 0.65² ≈ 58 %.
     */
    partidaConAvance: 0.35,
} as const;

/** Medidas en px (StagingGanttItemsTable.tsx y GanttCanvas.tsx). */
export const MEDIDAS_GANTT = {
    /** ROW_H y HDR_H (StagingGanttItemsTable.tsx:136-137): alto de la fila y de la regla. */
    fila: 38,
    regla: 44,
    /** BAR_H, SUMMARY_BAR_H y MILESTONE_SIZE (GanttCanvas.tsx:150-152). */
    barra: 20,
    partida: 9,
    hito: 12,
    /** Redondeo de la barra (:524) y de la partida (:435). */
    radioBarra: 5,
    radioPartida: 3,
    /** arrowSize (:964): la punta mide el doble de largo y el doble de alto, 8 por 8. */
    punta: 4,
    /** Distancia mínima de los puntos de control de la curva (:930). */
    controlFlecha: 20,
} as const;
