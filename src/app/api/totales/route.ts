/* ══════════════════════════════════════════════════════════════
   /api/totales — los totales de la franja de logros, para el
   navegador (JC 2026-11-30)
   ──────────────────────────────────────────────────────────────
   La portada trae la cifra en el HTML. Mientras la franja está a la
   vista, el navegador pregunta aquí cada 20 segundos y, si alguien se
   registró, la cifra cambia como reloj (src/components/ui/
   LogrosSection.tsx).

   El navegador nunca habla con la API del backend: esta ruta la lee
   del lado del servidor (src/lib/totales.ts) y Next guarda la
   respuesta 20 segundos, así que el backend recibe a lo más unas
   pocas peticiones por minuto, haya las visitas que haya.

   Responde los totales validados, o null sin variable, con el backend
   caído o abajo del mínimo. Con null el navegador deja la cifra que
   ya tiene y vuelve a preguntar más espaciado.
   ══════════════════════════════════════════════════════════════ */

import { NextResponse } from "next/server";
import { REVALIDAR_EN_VIVO_SEGUNDOS, obtenerTotales } from "@/lib/totales";

/* Escrito tal cual: Next pide valores literales en la configuración de una
   ruta. Es el mismo número que REVALIDAR_EN_VIVO_SEGUNDOS (lo revisa
   src/lib/__tests__/totales.test.ts). */
export const revalidate = 20;

export async function GET() {
    const totales = await obtenerTotales(REVALIDAR_EN_VIVO_SEGUNDOS);
    return NextResponse.json(totales);
}
