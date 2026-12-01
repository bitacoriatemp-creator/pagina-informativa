/* ══════════════════════════════════════════════════════════════
   totales — cuántos usuarios y cuántas obras hay en BitacorIA, para
   la franja de logros de la portada (JC 2026-11-30)
   ──────────────────────────────────────────────────────────────
   SOLO SERVIDOR, igual que las reseñas (src/lib/resenas.ts). Lo
   llaman dos lugares, y el navegador nunca habla con la API:
     - src/app/page.tsx, al generar la portada (caché de 5 minutos):
       la cifra llega en el HTML.
     - src/app/api/totales/route.ts, la ruta que el navegador pregunta
       cada 20 segundos mientras la franja está a la vista (caché de 20
       segundos): si alguien se registró, la cifra cambia como reloj.

     GET {TOTALES_API_URL}/api/v1/public/totales
     8 s de espera como máximo

   Va con su propia variable, TOTALES_API_URL (de servidor, sin
   NEXT_PUBLIC_), aunque sea el mismo backend de las reseñas: así
   producción no pide el endpoint hasta que Luis lo publique y ponga
   la variable en Vercel.

   Contrato que se le pide a Luis (el endpoint todavía no existe):
     { "usuarios": entero >= 0, "obras": entero >= 0,
       "actualizado_at": fecha ISO (opcional) }
   Solo cuentas reales: sin las de prueba ni las del equipo (la misma
   cuenta que separa el panel de uso del super admin). Sin nombres ni
   datos de nadie: solo los dos números.

   La regla es la de las reseñas, "mejor nada que algo dudoso": sin
   variable, sin endpoint, con red caída o con una respuesta que no
   cumple el contrato, devuelve null. En la portada, la franja no
   existe en el HTML; en la ruta, el navegador deja la cifra que ya
   tiene. A diferencia de las reseñas, aquí un error NUNCA se lanza:
   si se lanzara al regenerar, la portada entera dejaría de
   actualizarse (reseñas incluidas) mientras los totales fallen.
   Abajo de MINIMO_USUARIOS tampoco se enseña: un número chico en ese
   lugar resta en vez de sumar (lo decide JC).

   TOTALES_DEMO=true pinta los números de ejemplo (TOTALES_DEMO_DATOS),
   fijos, solo fuera de producción (next dev); la franja dice que son
   de ejemplo. Nada simula registros: la cifra solo cambia cuando
   cambia el dato del servidor (regla de Luis).
   ══════════════════════════════════════════════════════════════ */

import { TOTALES_DEMO_DATOS, validarTotales, type Totales } from "./totalesFormato";

export type { Totales } from "./totalesFormato";

/* 8 s, como las reseñas: el backend corre en una VM pequeña y la primera
   petición tras un rato sin uso puede tardar. */
const ESPERA_MS = 8000;

/** La portada: 5 minutos, como las reseñas. */
export const REVALIDAR_SEGUNDOS = 300;

/**
 * La ruta /api/totales: 20 segundos. El backend recibe a lo más unas pocas
 * peticiones por minuto, haya las visitas que haya. Tiene que ser igual al
 * `revalidate` de src/app/api/totales/route.ts (allá Next pide el número
 * escrito tal cual, no una constante importada).
 */
export const REVALIDAR_EN_VIVO_SEGUNDOS = 20;

/**
 * ¿Va con los números de ejemplo? Solo con TOTALES_DEMO=true y fuera de
 * producción. Lee `process.env.NODE_ENV` escrito tal cual para que el build
 * lo reemplace por "production" y quite esta rama, como en resenas.ts.
 */
export function usarEjemplo(
    entorno: Record<string, string | undefined> = {
        TOTALES_DEMO: process.env.TOTALES_DEMO,
        NODE_ENV: process.env.NODE_ENV,
    },
): boolean {
    return entorno.TOTALES_DEMO === "true" && entorno.NODE_ENV !== "production";
}

/** Los totales, o null si la franja no debe existir (o la cifra no debe cambiar). */
export async function obtenerTotales(revalidar: number = REVALIDAR_SEGUNDOS): Promise<Totales | null> {
    if (usarEjemplo()) return TOTALES_DEMO_DATOS;
    const base = (process.env.TOTALES_API_URL ?? "").trim().replace(/\/+$/, "");
    if (!base) return null;
    try {
        const respuesta = await fetch(`${base}/api/v1/public/totales`, {
            headers: { accept: "application/json" },
            next: { revalidate: revalidar },
            signal: AbortSignal.timeout(ESPERA_MS),
        });
        if (!respuesta.ok) return null;
        return validarTotales(await respuesta.json());
    } catch {
        /* Red caída, tiempo agotado o JSON roto: la franja no sale (o la cifra
           se queda como está) y la portada sigue igual, en el build y al
           regenerar. */
        return null;
    }
}
