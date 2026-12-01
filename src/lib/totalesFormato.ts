/* ══════════════════════════════════════════════════════════════
   totalesFormato — lo de los totales que también corre en el
   navegador (JC 2026-11-30)
   ──────────────────────────────────────────────────────────────
   El tipo, la validación del contrato, el mínimo, los números de
   ejemplo y cómo se parte una cifra en lugares para la animación de
   reloj. Sin red y sin process.env: la lectura del servidor vive en
   src/lib/totales.ts (igual que resenas.ts y resenasFormato.ts).
   ══════════════════════════════════════════════════════════════ */

export interface Totales {
    usuarios: number;
    obras: number;
    /** true solo con TOTALES_DEMO en local: la franja avisa que son números de ejemplo. */
    ejemplo: boolean;
}

/** Abajo de esto la franja no sale (propuesta; lo decide JC). */
export const MINIMO_USUARIOS = 50;

/** Cada cuánto vuelve a preguntar el navegador mientras la franja está a la vista. */
export const INTERVALO_EN_VIVO_MS = 20_000;
/** Si la ruta falla o no trae datos, la espera se duplica hasta este tope. */
export const INTERVALO_MAXIMO_MS = 5 * 60_000;

function enteroNoNegativo(valor: unknown): number | null {
    return typeof valor === "number" && Number.isInteger(valor) && valor >= 0 ? valor : null;
}

/**
 * La respuesta del endpoint, ya limpia, o null si no sirve para pintar la
 * franja: los dos números enteros y no negativos, y al menos MINIMO_USUARIOS
 * usuarios y una obra.
 */
export function validarTotales(datos: unknown): Totales | null {
    if (typeof datos !== "object" || datos === null || Array.isArray(datos)) return null;
    const registro = datos as Record<string, unknown>;
    const usuarios = enteroNoNegativo(registro.usuarios);
    const obras = enteroNoNegativo(registro.obras);
    if (usuarios === null || obras === null) return null;
    if (usuarios < MINIMO_USUARIOS || obras < 1) return null;
    return { usuarios, obras, ejemplo: false };
}

/**
 * Lo que enseña la franja tras una pregunta en vivo: nunca menos de lo que ya
 * enseña. La portada y la ruta /api/totales tienen cachés distintas, y la ruta
 * puede traer una foto más vieja que el HTML; sin esto la cifra daría marcha
 * atrás y luego otra vez adelante, como si alguien se hubiera registrado. En
 * la práctica los totales solo crecen; una baja real sale al recargar la
 * página. Devuelve el mismo objeto si nada sube, para no volver a pintar.
 */
export function combinarTotales(actuales: Totales, nuevos: Pick<Totales, "usuarios" | "obras">): Totales {
    const usuarios = Math.max(actuales.usuarios, nuevos.usuarios);
    const obras = Math.max(actuales.obras, nuevos.obras);
    return usuarios === actuales.usuarios && obras === actuales.obras ? actuales : { ...actuales, usuarios, obras };
}

/* Números de ejemplo para ver la franja en local. Fijos: la cifra solo cambia
   cuando cambia el dato del servidor, y en local no hay registros reales, así
   que no se mueve (regla de Luis: la cifra sale de un dato real; nada sube
   solo). Nunca salen a producción (usarEjemplo, en totales.ts). */
export const TOTALES_DEMO_DATOS: Totales = { usuarios: 1240, obras: 3180, ejemplo: true };

const formato = new Intl.NumberFormat("es-MX");

/** La cifra como se lee en México: 1,240. */
export function formatearCifra(valor: number): string {
    return formato.format(valor);
}

export interface LugarCifra {
    /**
     * El lugar contado desde la derecha (las unidades son el 0; la coma
     * también ocupa lugar). Así cada dígito conserva su lugar cuando la cifra
     * crece de 999 a 1,000, y solo se anima el que cambia.
     */
    lugar: number;
    caracter: string;
}

/** La cifra partida en lugares, de izquierda a derecha, para el reloj. */
export function lugaresDeCifra(valor: number): LugarCifra[] {
    const caracteres = Array.from(formatearCifra(valor));
    const total = caracteres.length;
    return caracteres.map((caracter, i) => ({ lugar: total - 1 - i, caracter }));
}
