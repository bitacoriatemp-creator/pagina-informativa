import type { ReactNode } from "react";
import { MARCO_REPLICA, TEMA_APP, conAlfa, type Tema } from "./tokens";

/* Marco de teléfono para enseñar dónde vive la isla en celular (plan 8.5, bloque 3).

   En la app, bajo 768 px la isla sale del encabezado y vive en una barra fija al pie:
   64 px de alto, con el segundo fondo de la app al 90 % y una raya arriba
   (chat/page.tsx:4388-4411 de la app, main ebe6848). El marco dibuja esa barra con lo
   que llegue en `barra` (la IslaApp) y, arriba, la pantalla con lo que llegue en
   `children`.

   - Medidas en em sobre el tamaño de letra del marco (className): a 16 px mide 220 px de
     ancho, cabe en los 327 px de un celular de 375 px y deja 184 px para la isla, que en
     reposo mide 176 px a escala 1. Nunca más ancho que su contenedor.
   - Es dibujo: el bisel, la bocina y la pantalla van con aria-hidden. La barra no, porque
     ahí va la isla, que se presenta sola con su role="img" y su frase.
   - Sin controles, sin hover y sin desenfoque.
   - La sombra es la de su tema (SOMBRA), no la de las réplicas sobre el fondo oscuro del
     sitio: el teléfono va sobre una franja con el fondo de la app. */

interface Props {
    /** Tema de la app que se imita. */
    tema: Tema;
    /** Lo que va en la barra de abajo (la isla). */
    barra: ReactNode;
    /** Lo que se ve en la pantalla, arriba de la barra. Es dibujo: va oculto para lectores de pantalla. */
    children?: ReactNode;
    /** Aquí va el tamaño de letra que escala el marco. */
    className?: string;
}

/** Bisel del teléfono: casi negro, como el de un teléfono de verdad; con su borde fino se distingue también sobre un fondo oscuro. */
const BISEL = "#141414";

/**
 * Sombra del teléfono: la de sombraPop de su tema (TEMA_APP), con su mismo color, a la
 * mitad: 9 px hacia abajo y 22 px de difuminado en lugar de 18 y 44. Se apaga a 31 px
 * bajo el teléfono (9 + 22), a 13 px arriba y a 22 px de cada lado. La de las réplicas
 * sobre el sitio (MARCO_REPLICA.sombra, 30 + 80 px) y la de sombraPop entera (18 + 44)
 * no se apagan dentro de la franja del escaparate y llegan cortadas a su orilla.
 */
const SOMBRA: Record<Tema, string> = {
    claro: "0 9px 22px rgba(42,36,30,0.22)",
    oscuro: "0 9px 22px rgba(0,0,0,0.52)",
};

export default function MarcoTelefono({ tema, barra, children, className = "" }: Props) {
    const p = TEMA_APP[tema];
    return (
        <div className={`relative mx-auto w-[13.75em] max-w-full ${className}`}>
            <div
                className="rounded-[2.25em] p-[0.4375em]"
                style={{ background: BISEL, border: `1px solid ${MARCO_REPLICA.borde[tema]}`, boxShadow: SOMBRA[tema] }}
            >
                <div className="relative flex h-[19em] flex-col overflow-hidden rounded-[1.8125em]" style={{ background: p.fondo }}>
                    {/* La bocina del teléfono */}
                    <span
                        aria-hidden="true"
                        className="mx-auto mt-[0.625em] block h-[0.375em] w-[3.75em] shrink-0 rounded-full"
                        style={{ background: BISEL }}
                    />
                    <div aria-hidden="true" className="flex min-h-0 flex-1 flex-col items-center justify-center px-[1em]">
                        {children}
                    </div>
                    {/* La barra del pie: 64 px a 16 px de letra, como en la app */}
                    <div
                        className="flex h-[4em] shrink-0 items-center justify-center border-t px-[0.75em]"
                        style={{ background: conAlfa(p.fondo2, 0.9), borderColor: p.borde }}
                    >
                        {barra}
                    </div>
                </div>
            </div>
        </div>
    );
}
