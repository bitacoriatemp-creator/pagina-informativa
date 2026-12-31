/* Eventos globales de la landing.
   Piezas que viven en componentes distintos se hablan por `window` en vez
   de subir estado hasta la página: llegar al texto legal que vive en el pie
   o cambiar el demo que vive en el hero. */

export type DocumentoLegal = "faq" | "terms" | "privacy";

export const EVENTO_IR_LEGAL = "bitacoria:ir-legal";
export const EVENTO_DEMO = "bitacoria:demo";

/** Baja al enlace legal del pie y lo resalta un momento al llegar.
 *  La usaba la línea legal del hero, que se fue el 2026-12-30; hoy nadie la llama. */
export function irALegal(doc: DocumentoLegal) {
    window.dispatchEvent(new CustomEvent<DocumentoLegal>(EVENTO_IR_LEGAL, { detail: doc }));
}

/** Cambia el demo activo del hero: 0 Smart BIM Sync · 1 Bitácora (Smart Log) · 2 Smart Concepts · 3 Smart Calendar.
 *  Hoy nadie la llama. */
export function mostrarDemo(indice: number) {
    window.dispatchEvent(new CustomEvent<number>(EVENTO_DEMO, { detail: indice }));
}
