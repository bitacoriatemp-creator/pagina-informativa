import type { Metadata } from "next";
import Formulario from "./Formulario";

/* /registro — la hoja de contacto, a página entera: pedir Plus, el "Contactar" de
   Ultra y "¿Construyes en otro país?". Desde el 2026-12-30 (JC) ya no se pide aquí
   una demo; probar gratis va por /empezar.
   No usa MarketingShell a propósito: esta página no lleva barra de navegación
   ni pie de FAQ. Lo único que puede hacer aquí una persona es dejar sus datos o
   volver al inicio; cualquier otra salida es una fuga. */

const TITULO = "Cuéntanos de tu empresa — BitacorIA";
const DESCRIPCION = "Siete datos. Con ellos te contactamos para ver qué plan le queda a tu empresa.";

export const metadata: Metadata = {
    title: TITULO,
    description: DESCRIPCION,
    alternates: { canonical: "/registro" },
    openGraph: {
        title: TITULO,
        description: DESCRIPCION,
        url: "https://bitacoria.com/registro",
        type: "website",
    },
};

export default function RegistroPage() {
    return <Formulario />;
}
