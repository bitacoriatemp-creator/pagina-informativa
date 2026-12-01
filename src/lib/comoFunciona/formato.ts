/* Formatos de los ejemplos, a mano para que el servidor y el navegador
   escriban exactamente lo mismo (sin depender de Intl). */

function conComas(entero: string): string {
    return entero.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 102848.928 -> "$102,848.93"; con 0 decimales, 1850000 -> "$1,850,000". */
export function pesos(valor: number, decimales: 0 | 2 = 2): string {
    const fijo = Math.abs(valor).toFixed(decimales);
    const [entero, fraccion] = fijo.split(".");
    const signo = valor < 0 ? "-" : "";
    return `${signo}$${conComas(entero)}${fraccion ? `.${fraccion}` : ""}`;
}

/** 218.4 -> "218.40"; 1508.01 -> "1,508.01". */
export function numero(valor: number, decimales = 2): string {
    const fijo = Math.abs(valor).toFixed(decimales);
    const [entero, fraccion] = fijo.split(".");
    const signo = valor < 0 ? "-" : "";
    return `${signo}${conComas(entero)}${fraccion ? `.${fraccion}` : ""}`;
}

/**
 * Importe como lo escribe la línea del catálogo de la app
 * (resumenCatalogo.ts de la app): pesos completos desde $1,000, con centavos abajo.
 */
export function importeLinea(valor: number): string {
    return pesos(valor, Math.abs(valor) < 1000 ? 2 : 0);
}

/** Porcentaje como la app: un decimal y un espacio antes del signo ("12.4 %"). */
export function porcentajeLinea(valor: number): string {
    return `${valor.toFixed(1)} %`;
}

/** Redondeo a centavos sin el error de coma flotante (125.6675 -> 125.67). */
export function centavos(valor: number): number {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
}
