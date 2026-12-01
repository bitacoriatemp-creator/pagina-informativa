"use client";

import { COLUMNAS_DESGLOSE, type GrupoPrecio, type RenglonPrecio } from "@/lib/comoFunciona/concepts";
import { useTemaApp } from "./TemaApp";
import { TEMA_APP, TINTA, conAlfa, type PaletaApp, type Tema } from "./tokens";

/* El análisis de un precio en tres columnas: el renglón, su cuenta y su
   importe. Usa las cifras y el método del servidor, pero no copia la pestaña
   Precios de la app ("Ver de dónde sale", PreciosPanel.tsx de la app, main
   ebe6848): ahí la receta va en otro formato y el ajuste por estado sale
   aparte, sin importe. Por eso su ventana no dice "Precios" ni "como en la
   app" (revisión de la parada 1, B1-4). Los renglones llegan ya escritos:
   concepts.ts los arma con formato.ts a partir de los números del ejemplo.

   - Tabla real: caption oculto, encabezados con scope col, cada renglón con
     scope row y el título de cada grupo con scope rowgroup.
   - Desde md, tres columnas. En celular, dos: la cuenta va debajo del renglón
     y el importe a la derecha. El título de grupo se pinta dos veces (una por
     tamaño) porque su colSpan cambia; el que no toca va con display none y los
     lectores de pantalla no lo leen.
   - El precio unitario se rotula "Precio unitario": ya trae indirectos,
     utilidad y financiamiento, no es el costo directo.
   - El ajuste por estado va destacado con la tinta de Smart Concepts del tema.
   - Exporta EtiquetaOrigen: la pastilla de origen del precio como la pinta la
     app (borde fino y letra del tema; en ámbar, las que piden revisión).
   - Va dentro de una VentanaApp: nada es control. Letra de 12 px o más. */

interface EtiquetaProps {
    texto: string;
    /** En ámbar, como "Sin referencia en nuestra base". */
    aviso?: boolean;
    tema?: Tema;
}

export function EtiquetaOrigen({ texto, aviso = false, tema }: EtiquetaProps) {
    const p = TEMA_APP[useTemaApp(tema)];
    return (
        <span
            className="inline-flex max-w-full items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium leading-5"
            style={{
                borderColor: aviso ? conAlfa(p.avisoTinta, 0.4) : p.borde,
                color: aviso ? p.avisoTinta : p.tinta,
            }}
        >
            {texto}
        </span>
    );
}

interface Props {
    grupos: GrupoPrecio[];
    /** Texto oculto de la tabla, para lectores de pantalla. */
    caption: string;
    /** Etiqueta de origen arriba de la tabla ("Referencia APU BitacorIA"). */
    origen?: string;
    tema?: Tema;
}

export default function DesglosePrecio({ grupos, caption, origen, tema }: Props) {
    const t = useTemaApp(tema);
    const p = TEMA_APP[t];
    const tinta = TINTA[t].concepts;
    const [rotuloRenglon, rotuloCuenta, rotuloImporte] = COLUMNAS_DESGLOSE;
    const encabezado = "py-2.5 text-[12px] font-medium";

    return (
        <div>
            {origen && (
                <div className="mb-3">
                    <EtiquetaOrigen texto={origen} tema={t} />
                </div>
            )}
            <div className="overflow-hidden rounded-xl border" style={{ borderColor: p.borde, background: p.tarjeta, color: p.tinta }}>
                <table className="w-full border-collapse text-left text-[12px] sm:text-[13px]">
                    <caption className="sr-only">{caption}</caption>
                    <thead>
                        <tr style={{ borderBottom: `1px solid ${p.borde}` }}>
                            <th scope="col" className={`${encabezado} px-3 text-left sm:px-4 md:w-[46%]`} style={{ color: p.tinta3 }}>
                                {rotuloRenglon}
                            </th>
                            <th scope="col" className={`${encabezado} hidden px-3 text-left md:table-cell`} style={{ color: p.tinta3 }}>
                                {rotuloCuenta}
                            </th>
                            <th
                                scope="col"
                                className={`${encabezado} w-[1%] whitespace-nowrap px-3 text-right sm:px-4`}
                                style={{ color: p.tinta3 }}
                            >
                                {rotuloImporte}
                            </th>
                        </tr>
                    </thead>
                    {grupos.map((grupo, g) => (
                        <tbody key={grupo.titulo ?? `grupo-${g}`} style={g > 0 ? { borderTop: `1px solid ${p.borde}` } : undefined}>
                            {grupo.titulo && (
                                <tr>
                                    <th
                                        scope="rowgroup"
                                        colSpan={2}
                                        className="px-3 pb-1 pt-3 text-left text-[12px] font-semibold uppercase tracking-[0.08em] sm:px-4 md:hidden"
                                        style={{ color: p.tinta3 }}
                                    >
                                        {grupo.titulo}
                                    </th>
                                    <th
                                        scope="rowgroup"
                                        colSpan={3}
                                        className="hidden px-4 pb-1 pt-3 text-left text-[12px] font-semibold uppercase tracking-[0.08em] md:table-cell"
                                        style={{ color: p.tinta3 }}
                                    >
                                        {grupo.titulo}
                                    </th>
                                </tr>
                            )}
                            {grupo.renglones.map((renglon) => (
                                <Fila key={`${renglon.tipo}-${renglon.texto}`} renglon={renglon} p={p} tinta={tinta} />
                            ))}
                        </tbody>
                    ))}
                </table>
            </div>
        </div>
    );
}

function Fila({ renglon, p, tinta }: { renglon: RenglonPrecio; p: PaletaApp; tinta: string }) {
    const { tipo, texto, cuenta, importe } = renglon;
    const ajuste = tipo === "ajuste";
    const fuerte = tipo !== "renglon";
    const color = ajuste ? tinta : p.tinta;
    const colorCuenta = ajuste ? tinta : p.tinta3;
    const bordeArriba =
        tipo === "total" ? `1px solid ${p.borde}` : tipo === "subtotal" ? `1px solid ${p.bordeSuave}` : undefined;
    const tamano = tipo === "total" || ajuste ? "text-[13px] sm:text-[14px]" : "";

    return (
        <tr style={{ borderTop: bordeArriba, background: ajuste ? p.okFondo : undefined }}>
            <th
                scope="row"
                className={`px-3 py-2 text-left align-top leading-snug sm:px-4 ${fuerte ? "font-semibold" : "font-normal"} ${tamano}`}
                style={{ color }}
            >
                {texto}
                {cuenta && (
                    <span className="mt-0.5 block text-[12px] font-normal tabular-nums md:hidden" style={{ color: colorCuenta }}>
                        {cuenta}
                    </span>
                )}
            </th>
            <td className={`hidden px-3 py-2 align-top tabular-nums md:table-cell ${tamano}`} style={{ color: colorCuenta }}>
                {cuenta}
            </td>
            <td
                className={`whitespace-nowrap px-3 py-2 text-right align-top tabular-nums sm:px-4 ${fuerte ? "font-semibold" : ""} ${tamano}`}
                style={{ color }}
            >
                {importe}
            </td>
        </tr>
    );
}
