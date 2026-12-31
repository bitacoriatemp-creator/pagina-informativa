import type { Metadata } from "next";
import Empezar from "./Empezar";

/* /empezar — a donde lleva "Empezar ahora" (JC, 2026-12-30): el video, el botón "Quiero
   BitacorIA para mí / mi equipo" y, discretas, las entradas con Google y con correo.
   Como /registro, no usa MarketingShell: sin menú ni pie, aquí solo se sigue o se vuelve. */

const TITULO = "Empieza con BitacorIA: mira el video y pruébala gratis";
const DESCRIPCION =
    "Mira en un video cómo llevar tu catálogo, tu bitácora y tu programa de obra en un solo lugar, y pruébala gratis con una obra tuya. No pedimos tarjeta.";

export const metadata: Metadata = {
    title: TITULO,
    description: DESCRIPCION,
    alternates: { canonical: "/empezar" },
    /* Completo: al declarar openGraph se pisa todo el del layout (ver planes/page.tsx). */
    openGraph: {
        title: TITULO,
        description: DESCRIPCION,
        url: "https://bitacoria.com/empezar",
        type: "website",
        siteName: "BitacorIA",
        locale: "es_MX",
        images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "BitacorIA — Empieza con una obra tuya" }],
    },
    twitter: {
        card: "summary_large_image",
        title: TITULO,
        description: DESCRIPCION,
        images: ["/images/og-image.jpg"],
    },
};

export default function EmpezarPage() {
    return <Empezar />;
}
