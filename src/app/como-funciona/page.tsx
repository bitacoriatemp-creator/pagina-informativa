import type { Metadata } from "next";
import MarketingShell from "@/components/ui/MarketingShell";
import { FONDO_HERO } from "@/components/ui/como-funciona/piezas/tokens";
import { DESCRIPCION_PAGINA, H1_PAGINA, RUTA_PAGINA, TITULO_PAGINA } from "@/lib/comoFunciona/general";
import Contenido from "./Contenido";

/* JC 2026-11-30: "Cómo funciona", "El problema" y "Alcance global" en una sola
   página con scroll. Las páginas viejas (/el-problema y /alcance-global)
   redirigen a su parte de esta (next.config.mjs) y la ventana emergente del
   menú ya no existe. Textos en src/lib/comoFunciona/general.ts. */
export const metadata: Metadata = {
    title: TITULO_PAGINA,
    description: DESCRIPCION_PAGINA,
    alternates: { canonical: RUTA_PAGINA },
    /* Sin estos dos, la página heredaba la tarjeta de la portada (og:url de la home y su
       descripción). Al declarar openGraph se pisa todo el default del layout, así que van
       completos, como en planes/page.tsx. */
    openGraph: {
        title: TITULO_PAGINA,
        description: DESCRIPCION_PAGINA,
        url: `https://bitacoria.com${RUTA_PAGINA}`,
        type: "website",
        siteName: "BitacorIA",
        locale: "es_MX",
        images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "BitacorIA — Cómo funciona" }],
    },
    twitter: {
        card: "summary_large_image",
        title: TITULO_PAGINA,
        description: DESCRIPCION_PAGINA,
        images: ["/images/og-image.jpg"],
    },
};

export default function ComoFuncionaPage() {
    return (
        <MarketingShell>
            {/* h1 oculto, como en las páginas de módulos: cada parte trae su título visible (h2). */}
            <h1 className="sr-only">{H1_PAGINA}</h1>
            {/* JC 2026-11-30: "solo cambia el color de fondo, que se vea como el del hero". El
                negro cálido del hero de la portada, solo en esta página (MarketingShell no se toca). */}
            <div style={{ backgroundColor: FONDO_HERO }}>
                <Contenido />
            </div>
        </MarketingShell>
    );
}
