import LandingHome from "@/components/ui/LandingHome";
import { obtenerResenas } from "@/lib/resenas";
import { obtenerTotales } from "@/lib/totales";

/* JC 2026-09-25: la portada pasa a componente de servidor para leer las
   reseñas reales del backend antes de pintar (src/lib/resenas.ts: caché de
   5 minutos, 4 s de espera, null si falta RESENAS_API_URL, si la API no
   responde o si no hay ninguna publicada; JC 2026-10-02: antes una hora y
   un mínimo de 5, ahora la caja aparece desde la primera reseña, que se
   publica sola al enviarse). Lo que antes estaba aquí —la
   composición de barra, hero, planes y pie con MotionConfig— vive tal cual
   en LandingHome, que sigue siendo cliente. Sin variable no hay fetch y la
   página se genera estática como siempre. */
export default async function LandingPage() {
    /* JC 2026-11-30: también los totales de la franja de logros (src/lib/totales.ts), en paralelo. */
    const [resenas, totales] = await Promise.all([obtenerResenas(), obtenerTotales()]);
    return <LandingHome resenas={resenas} totales={totales} />;
}
