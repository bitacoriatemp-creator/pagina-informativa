"use client";

import Image from "next/image";
import { Ruler } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import { COLUMNAS_CATALOGO, type ConceptoCatalogo } from "@/lib/comoFunciona/concepts";
import { numero } from "@/lib/comoFunciona/formato";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, conAlfa, type Tema } from "./tokens";

/* Réplica de un renglón de la tabla del catálogo de la app (ItemsTable.tsx de
   la app, main ebe6848): Clave, Descripción, Unidad, Cantidad, P.U. e Importe,
   con su encabezado. Las cifras van como las escribe esa tabla: dos decimales,
   comas de miles y sin signo de pesos. Los datos llegan por propiedad; los del
   ejemplo viven en src/lib/comoFunciona/concepts.ts (RENGLON_MURO).

   - Desde md (o el corte que pida `tablaDesde`): tabla real de un renglón
     (caption oculto, scope col y row). La tabla pide unos 680 px; en una
     ventana angosta (una columna de lg) conviene "xl" o "nunca".
   - Antes del corte: ficha apilada. Clave y descripción arriba; unidad,
     cantidad, P.U. e importe en una rejilla de 2 × 2, cada uno con su rótulo.
   - Lo que la app marca como "Valor estimado por IA" (`estimados`: en un
     catálogo generado, la cantidad y el P.U. hasta que los editas) va como en
     la app: en cursiva, con la tinta del renglón, y con la marca de BitacorIA
     a la derecha de la cifra (ItemsTable.tsx:2363 y :2380-2382; BitacoriaMark
     es el PNG logo_solo_dibujo.png, el mismo que trae public/images de este
     sitio). La app pide además "text-text-secondary/60", pero esa clase no
     genera CSS: text-secondary es var(--color-text-200), sin <alpha-value>
     (tailwind.config.ts:69 de la app), así que el gris no se ve.
   - La cantidad que salió de una fórmula (`cantidadDeFormula`) lleva la regla
     de la app (Ruler, en el azul de --chat-info al 60 %; ItemsTable.tsx:
     2290-2342), sin su texto emergente: aquí nada es control.
   - Cantidad y P.U. van un poco más anchas que en la app para que la regla y
     la marca no se encimen con la cifra.
   - Va dentro de una VentanaApp (con sinRelleno): nada es control, el tema lo
     toma de la ventana o de la propiedad `tema`. Letra de 12 px o más. */

/** Clases de cada corte: la tabla se muestra desde el corte y la ficha antes. */
const CORTES = {
    md: { tabla: "hidden md:table", ficha: "md:hidden" },
    lg: { tabla: "hidden lg:table", ficha: "lg:hidden" },
    xl: { tabla: "hidden xl:table", ficha: "xl:hidden" },
    nunca: { tabla: "hidden", ficha: "" },
} as const;

/**
 * La marca de BitacorIA que la app pone junto a un valor estimado (BitacoriaMark de 10 px).
 * El PNG mide 278 x 528: con el height:auto del preflight sale de 10 x 19, igual que en la
 * app. Se declara ese alto para que next/image no avise que solo cambió una medida.
 */
function MarcaEstimado({ className = "" }: { className?: string }) {
    return (
        <Image
            src={assetPath("/images/logo_solo_dibujo.png")}
            alt=""
            aria-hidden="true"
            width={10}
            height={19}
            className={`shrink-0 object-contain ${className}`}
        />
    );
}

interface Props {
    concepto: ConceptoCatalogo;
    /** Texto oculto de la tabla, para lectores de pantalla. */
    caption: string;
    /** Desde qué ancho de pantalla va la tabla en lugar de la ficha. */
    tablaDesde?: keyof typeof CORTES;
    tema?: Tema;
}

export default function RenglonCatalogo({ concepto, caption, tablaDesde = "md", tema }: Props) {
    const p = TEMA_APP[useTemaApp(tema)];
    const corte = CORTES[tablaDesde];
    const [, , rotuloUnidad, rotuloCantidad, rotuloPU, rotuloImporte] = COLUMNAS_CATALOGO;
    const cifras = {
        cantidad: numero(concepto.cantidad),
        precioUnitario: numero(concepto.precioUnitario),
        importe: numero(concepto.importe),
    };
    const estimada = (campo: "cantidad" | "precioUnitario") => concepto.estimados?.includes(campo) ?? false;
    const cursiva = (estimado: boolean) => (estimado ? "italic" : undefined);
    const regla = concepto.cantidadDeFormula ? (
        <Ruler size={11} strokeWidth={2} aria-hidden="true" className="shrink-0" style={{ color: conAlfa(p.info, 0.6) }} />
    ) : null;
    const ficha: { rotulo: string; valor: string; estimado?: boolean; conRegla?: boolean }[] = [
        { rotulo: rotuloUnidad, valor: concepto.unidad },
        { rotulo: rotuloCantidad, valor: cifras.cantidad, estimado: estimada("cantidad"), conRegla: true },
        { rotulo: rotuloPU, valor: cifras.precioUnitario, estimado: estimada("precioUnitario") },
        { rotulo: rotuloImporte, valor: cifras.importe },
    ];

    return (
        <div style={{ background: p.tarjeta, color: p.tinta }}>
            {/* Desde el corte: la tabla, con las proporciones de la de la app */}
            <table className={`w-full table-fixed border-collapse text-left ${corte.tabla}`}>
                <caption className="sr-only">{caption}</caption>
                <colgroup>
                    <col className="w-[3.75rem]" />
                    <col />
                    <col className="w-[4.25rem]" />
                    <col className="w-[6.5rem]" />
                    <col className="w-[6.25rem]" />
                    <col className="w-[7rem]" />
                </colgroup>
                <thead>
                    <tr style={{ borderBottom: `1px solid ${p.borde}` }}>
                        {COLUMNAS_CATALOGO.map((columna, i) => (
                            <th
                                key={columna}
                                scope="col"
                                className={`px-2.5 py-2.5 text-[12px] font-medium first:pl-4 last:pr-4 ${i >= 3 ? "text-right" : "text-left"}`}
                                style={{ color: p.tinta3 }}
                            >
                                {columna}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row" className="py-3 pl-4 pr-2.5 text-left align-top text-[13px] font-semibold tabular-nums">
                            {concepto.clave}
                        </th>
                        <td className="px-2.5 py-3 align-top text-[13px] leading-snug">{concepto.descripcion}</td>
                        <td className="px-2.5 py-3 align-top text-[13px]">{concepto.unidad}</td>
                        <td className="px-2.5 py-3 text-right align-top text-[13px] tabular-nums">
                            {/* Como en la app: la regla al borde izquierdo y la marca a la derecha de la cifra */}
                            <span className="relative flex items-start justify-end">
                                {regla && <span className="absolute left-0 top-1/2 flex -translate-y-1/2">{regla}</span>}
                                <span className={cursiva(estimada("cantidad"))}>{cifras.cantidad}</span>
                                {estimada("cantidad") && <MarcaEstimado className="ml-1 self-center" />}
                            </span>
                        </td>
                        <td className="px-2.5 py-3 text-right align-top text-[13px] tabular-nums">
                            <span className="flex items-start justify-end">
                                <span className={cursiva(estimada("precioUnitario"))}>{cifras.precioUnitario}</span>
                                {estimada("precioUnitario") && <MarcaEstimado className="ml-1 self-center" />}
                            </span>
                        </td>
                        <td className="py-3 pl-2.5 pr-4 text-right align-top text-[13px] font-medium tabular-nums">{cifras.importe}</td>
                    </tr>
                </tbody>
            </table>

            {/* Antes del corte: ficha apilada */}
            <div className={`p-4 ${corte.ficha}`}>
                <p className="text-[12px] font-semibold tabular-nums" style={{ color: p.tinta3 }}>
                    {concepto.clave}
                </p>
                <p className="mt-1 text-[14px] leading-snug">{concepto.descripcion}</p>
                <dl className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border" style={{ borderColor: p.borde }}>
                    {ficha.map(({ rotulo, valor, estimado = false, conRegla = false }, i) => (
                        <div
                            key={rotulo}
                            className="min-w-0 px-3 py-2.5"
                            style={{
                                borderTop: i >= 2 ? `1px solid ${p.borde}` : undefined,
                                borderLeft: i % 2 === 1 ? `1px solid ${p.borde}` : undefined,
                            }}
                        >
                            <dt className="text-[12px]" style={{ color: p.tinta3 }}>
                                {rotulo}
                            </dt>
                            <dd className={`mt-0.5 flex items-center gap-1.5 text-[14px] tabular-nums ${estimado ? "font-normal" : "font-medium"}`}>
                                {conRegla && regla}
                                <span className={cursiva(estimado)}>{valor}</span>
                                {estimado && <MarcaEstimado />}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}
