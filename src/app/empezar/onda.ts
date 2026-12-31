/* ══════════════════════════════════════════════════════════════
   onda — la onda de puntos de BotonQuiero, sin pantalla
   ──────────────────────────────────────────────────────────────
   Aquí solo se decide qué tan lleno va cada punto en cada instante;
   BotonQuiero la dibuja. Va aparte para poder probarla sin navegador
   (src/components/ui/__tests__/empezar.test.ts).

   Cada punto guarda desde dónde viene: si la persona entra y sale a
   media onda, el movimiento nuevo sigue desde ahí, sin brincos.
   ══════════════════════════════════════════════════════════════ */

/** Separación de la rejilla, en px. */
export const PASO = 7;

/** Radio de un punto lleno. Con más de 0.707 del paso (media diagonal del cuadro) los
    puntos vecinos se tapan los huecos y se ven como un relleno parejo. */
export const RADIO_LLENO = PASO * 0.76;

/** Cuánto tarda la onda en cruzar el botón (`viaje`) y cada punto en crecer (`punto`).
    Juntos: 520 ms al abrir y 380 al cerrar. */
export const ABRIR = { viaje: 340, punto: 180 } as const;
export const CERRAR = { viaje: 230, punto: 150 } as const;

export type Meta = 0 | 1;

export interface Onda {
    ancho: number;
    alto: number;
    n: number;
    x: Float32Array;
    y: Float32Array;
    /** Qué tan lleno va cada punto ahora: 0 cerrado, 1 lleno. */
    nivel: Float32Array;
    /** Cómo iba cuando empezó este movimiento, y cuánto espera su turno (ms). */
    desde: Float32Array;
    espera: Float32Array;
    /** A dónde van todos: 1 al abrir, 0 al cerrar. */
    meta: Meta;
    punto: number;
    inicio: number;
    dura: number;
}

/** Rejilla centrada que cubre todo el botón, quieta en `meta`. */
export function crearOnda(ancho: number, alto: number, meta: Meta = 0): Onda {
    const columnas = Math.ceil(ancho / PASO) + 1;
    const renglones = Math.ceil(alto / PASO) + 1;
    const n = columnas * renglones;
    const x0 = (ancho - (columnas - 1) * PASO) / 2;
    const y0 = (alto - (renglones - 1) * PASO) / 2;
    const onda: Onda = {
        ancho,
        alto,
        n,
        x: new Float32Array(n),
        y: new Float32Array(n),
        nivel: new Float32Array(n).fill(meta),
        desde: new Float32Array(n).fill(meta),
        espera: new Float32Array(n),
        meta,
        punto: 1,
        inicio: 0,
        dura: 0,
    };
    for (let i = 0; i < n; i++) {
        onda.x[i] = x0 + (i % columnas) * PASO;
        onda.y[i] = y0 + Math.floor(i / columnas) * PASO;
    }
    return onda;
}

const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Cuándo le toca a un punto, de 0 a 1 del viaje, según su distancia al origen (también de
    0 a 1): la onda sale con fuerza y llega frenando. */
const turno = (distancia: number) => 1 - Math.sqrt(1 - distancia);

/** Arranque y llegada suaves. */
const suave = (t: number) => t * t * (3 - 2 * t);

/** Empieza a abrirse desde (x, y), o a cerrarse hacia ahí: los más lejanos, primero. */
export function mover(onda: Onda, meta: Meta, x: number, y: number, ahora: number): void {
    const { viaje, punto } = meta === 1 ? ABRIR : CERRAR;
    // El cursor sale unos pixeles afuera: la onda cuenta desde el borde.
    const ox = entre(x, 0, onda.ancho);
    const oy = entre(y, 0, onda.alto);
    const lejos = Math.hypot(Math.max(ox, onda.ancho - ox), Math.max(oy, onda.alto - oy)) || 1;
    for (let i = 0; i < onda.n; i++) {
        const distancia = entre(Math.hypot(onda.x[i] - ox, onda.y[i] - oy) / lejos, 0, 1);
        onda.desde[i] = onda.nivel[i];
        onda.espera[i] = viaje * turno(meta === 1 ? distancia : 1 - distancia);
    }
    onda.meta = meta;
    onda.punto = punto;
    onda.inicio = ahora;
    onda.dura = viaje + punto;
}

/** Pone cada punto donde va en ese instante. Dice si la onda sigue en movimiento. */
export function avanzar(onda: Onda, ahora: number): boolean {
    const t = ahora - onda.inicio;
    for (let i = 0; i < onda.n; i++) {
        const p = suave(entre((t - onda.espera[i]) / onda.punto, 0, 1));
        onda.nivel[i] = onda.desde[i] + (onda.meta - onda.desde[i]) * p;
    }
    return t < onda.dura;
}
