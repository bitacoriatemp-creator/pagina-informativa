/* Smart Concepts: textos y datos de los bloques A, B y C de "cómo funciona"
   (plan de las páginas de módulos, 8.1, 2026-11-29).

   - Los textos son los casi finales del plan; lo que no viene literal del plan
     sale de hechos/04_smart_concepts.md (textos de la app y ejemplo corregido).
   - Los números son los del ejemplo 7.1: obra "Casa Los Encinos" y su muro de
     block (concepto 3.02). Se guardan como números y las cifras que se dibujan
     se escriben aquí con formato.ts, a partir de ellos; nadie las teclea dos
     veces. comoFunciona.test.ts rehace las cuentas desde estos números.
   - Son números de ejemplo: los precios de block y mortero son los de muestra
     del repositorio del servidor, sin ajuste por inflación.
   - Aquí no hay clases de Tailwind (Tailwind no lee src/lib). Los archivos de
     esta carpeta se importan entre sí con rutas relativas. */

import { centavos, numero, pesos } from "./formato";
import type { CabeceraTexto } from "./tipos";

/* ═══ Tipos de las piezas que dibujan estos datos ═══ */

/** Un renglón del catálogo con las columnas de la app (pieza RenglonCatalogo). */
export interface ConceptoCatalogo {
    clave: string;
    descripcion: string;
    /** Como la guarda la app: en mayúsculas ("M2"). */
    unidad: string;
    cantidad: number;
    precioUnitario: number;
    importe: number;
    /**
     * Lo que la app marca como "Valor estimado por IA" (en cursiva y con la marca
     * de BitacorIA) hasta que lo editas. En un catálogo generado son la cantidad y el P.U.
     * (catalog_repository.py:314 y :396 del servidor; al editar un campo, se
     * quita: staging.py:1345-1352).
     */
    estimados?: ("cantidad" | "precioUnitario")[];
    /** La cantidad salió de una fórmula: la app le pone una regla al lado (ItemsTable.tsx:2290). */
    cantidadDeFormula?: boolean;
}

/** Un término de una cuenta escrita: el signo que lo antecede, su valor y su rótulo. */
export interface TerminoCuenta {
    signo?: "×" | "÷" | "=";
    valor: string;
    unidad?: string;
    rotulo?: string;
    /** El resultado de la cuenta: va en el color del módulo. */
    resultado?: boolean;
}

/** Un renglón del análisis de un precio (pieza DesglosePrecio). Cifras ya escritas. */
export interface RenglonPrecio {
    tipo: "renglon" | "subtotal" | "total" | "ajuste";
    texto: string;
    cuenta?: string;
    importe?: string;
}

/** Un grupo del análisis ("Materiales", "Mano de obra"); el último va sin título. */
export interface GrupoPrecio {
    titulo?: string;
    renglones: RenglonPrecio[];
}

/** Etiqueta de origen de un precio, con el nombre literal de la app. */
export interface OrigenPrecio {
    etiqueta: string;
    explicacion: string;
    /** La app la pinta en ámbar: pide revisión. */
    aviso?: boolean;
}

/** Ventana de una réplica: título chico de la barra y lo que muestra, para lectores de pantalla. */
export interface TextoVentana {
    titulo: string;
    descripcion: string;
}

/* ═══ El ejemplo 7.1 ═══ */

/** La obra del ejemplo: vivienda residencial media de dos niveles. */
export const OBRA_EJEMPLO = {
    nombre: "Casa Los Encinos",
    estado: "Jalisco",
    /** m² de construcción. */
    superficie: 120,
    /** m de muro por cada m² de construcción (valor fijo de vivienda). */
    muroPorM2: 0.7,
    /** Altura de entrepiso, en m. */
    altura: 2.6,
} as const;

/** El concepto del ejemplo. */
export const MURO = {
    clave: "3.02",
    nombre: "Muro de block de 15 cm",
    descripcion: "Muro de block hueco de concreto de 15 cm, asentado con mortero cemento-arena 1:4",
    unidad: "M2",
} as const;

/** El análisis del precio del muro: receta de vivienda con cuadrilla de 1 + 1. */
export const ANALISIS_MURO = {
    materiales: [
        { nombre: "Block de concreto 15x20x40 cm", cantidad: 13, unidad: "pza", decimales: 0, precio: 12.5 },
        { nombre: "Mortero cemento-arena 1:4", cantidad: 0.018, unidad: "m3", decimales: 3, precio: 2200 },
    ],
    cuadrilla: [
        { personas: 1, categoria: "oficial albañil", salarioDia: 915.99 },
        { personas: 1, categoria: "peón", salarioDia: 592.02 },
    ],
    /** m2 de muro que levanta la cuadrilla en un día. */
    porDia: 12,
    /** Herramienta: % de la mano de obra. */
    herramientaPct: 3,
    indirectosPct: 20,
    utilidadPct: 12,
    financiamientoPct: 2,
    /** Factor del estado de la obra (Jalisco). */
    factorEstado: 1.06,
} as const;

/** Las cuentas del muro, redondeadas a centavos en cada paso. */
export interface CuentasMuro {
    cantidad: number;
    /** Importe de cada material, en el orden de ANALISIS_MURO.materiales. */
    materiales: number[];
    totalMateriales: number;
    cuadrillaDia: number;
    manoDeObra: number;
    herramienta: number;
    costoDirecto: number;
    /** 1 + indirectos + utilidad + financiamiento. */
    factorIndirectos: number;
    precioUnitario: number;
    /** El precio unitario con el ajuste por estado: el P.U. del catálogo. */
    precioAjustado: number;
    importe: number;
}

export function cuentasMuro(): CuentasMuro {
    const o = OBRA_EJEMPLO;
    const a = ANALISIS_MURO;
    const cantidad = centavos(o.superficie * o.muroPorM2 * o.altura);
    const materiales = a.materiales.map((m) => centavos(m.cantidad * m.precio));
    const totalMateriales = centavos(materiales.reduce((suma, importe) => suma + importe, 0));
    const cuadrillaDia = centavos(a.cuadrilla.reduce((suma, c) => suma + c.personas * c.salarioDia, 0));
    const manoDeObra = centavos(cuadrillaDia / a.porDia);
    const herramienta = centavos((manoDeObra * a.herramientaPct) / 100);
    const costoDirecto = centavos(totalMateriales + manoDeObra + herramienta);
    const factorIndirectos = centavos(1 + (a.indirectosPct + a.utilidadPct + a.financiamientoPct) / 100);
    const precioUnitario = centavos(costoDirecto * factorIndirectos);
    const precioAjustado = centavos(precioUnitario * a.factorEstado);
    const importe = centavos(cantidad * precioAjustado);
    return {
        cantidad,
        materiales,
        totalMateriales,
        cuadrillaDia,
        manoDeObra,
        herramienta,
        costoDirecto,
        factorIndirectos,
        precioUnitario,
        precioAjustado,
        importe,
    };
}

export const CUENTAS_MURO: CuentasMuro = cuentasMuro();

/** El renglón del muro en el catálogo. */
export const RENGLON_MURO: ConceptoCatalogo = {
    clave: MURO.clave,
    descripcion: MURO.descripcion,
    unidad: MURO.unidad,
    cantidad: CUENTAS_MURO.cantidad,
    precioUnitario: CUENTAS_MURO.precioAjustado,
    importe: CUENTAS_MURO.importe,
    estimados: ["cantidad", "precioUnitario"],
    cantidadDeFormula: true,
};

/* ═══ Textos de la app que copian las réplicas ═══ */

/** Columnas de la tabla del catálogo, como las escribe la app. */
export const COLUMNAS_CATALOGO = ["Clave", "Descripción", "Unidad", "Cantidad", "P.U.", "Importe"] as const;

/** Columnas del desglose del precio: el renglón, su cuenta y su importe. */
export const COLUMNAS_DESGLOSE = ["Renglón", "Cuenta", "Importe"] as const;

/**
 * Cinco de las etiquetas de origen de la app (procedencia.py del servidor tiene
 * más), con el nombre literal y lo que quieren decir en palabras llanas.
 */
export const ORIGENES_PRECIO: OrigenPrecio[] = [
    { etiqueta: "Referencia APU BitacorIA", explicacion: "Un análisis propio, con su desglose." },
    { etiqueta: "Referencia de nuestra base de precios", explicacion: "Un precio de la base de referencia." },
    { etiqueta: "Precio de tu documento", explicacion: "El que venía en el catálogo que subiste." },
    { etiqueta: "Precio corregido por ti", explicacion: "Lo cambiaste tú en la tabla." },
    { etiqueta: "Sin referencia en nuestra base", explicacion: "Un precio propuesto sin una referencia; revísalo.", aviso: true },
];

/** El origen del precio del muro del ejemplo: un análisis propio. */
export const ORIGEN_DEL_MURO: string = ORIGENES_PRECIO[0].etiqueta;

/* ═══ Bloque A: de tus datos a tu catálogo (oscuro) ═══ */

export const CABECERA_DATOS: CabeceraTexto = {
    etiqueta: "Cómo funciona",
    titulo: { texto: "De tus datos a tu catálogo.", destacado: "tu catálogo." },
    bajada: "Paso a paso: lo que le das, lo que hace con eso y lo que recibes.",
};

/** Las tres columnas, en orden: lo que das, lo que hace BitacorIA y lo que recibes. */
export const COLUMNAS_DATOS: { titulo: string; puntos: string[] }[] = [
    {
        titulo: "Lo que tú le das",
        puntos: [
            "El estado de tu obra.",
            "El tipo de obra, la superficie y los niveles.",
            "Acabados, cimentación, estructura y muros, con opciones ya hechas.",
        ],
    },
    {
        titulo: "Lo que hace BitacorIA",
        puntos: [
            "La IA arma las partidas y los conceptos de tu obra.",
            "Busca cada concepto en su base de precios de referencia y ajusta el precio al estado de tu obra.",
            "Si no encuentra referencia, propone un precio y lo marca para que lo revises.",
            "Propone las cantidades y, en lo básico de vivienda, calcula algunas con una fórmula.",
            "Suma el total y lo revisa contra el costo por m² típico de tu tipo de obra.",
        ],
    },
    {
        titulo: "Lo que recibes",
        puntos: [
            "Un borrador con cantidades, precios e importes.",
            "Cada precio con su origen.",
            "Una tabla que editas antes de aprobar.",
            "Al aprobar, el aviso de cuántos conceptos entran y cuáles hay que corregir.",
        ],
    },
];

export const NOTAS_DATOS: string[] = [
    "Son precios de referencia para que los revises y valides; no es una cotización de proveedores de tu zona.",
    "En el plan gratis generas un catálogo de referencia de hasta 30 conceptos.",
];

/* ═══ Bloque B: así se arma el precio de un muro (réplicas y fichas oscuras) ═══ */

export const CABECERA_MURO: CabeceraTexto = {
    etiqueta: "Un concepto, paso a paso",
    titulo: { texto: "Así se arma el\u00A0precio de\u00A0un\u00A0muro.", destacado: "el\u00A0precio" },
    bajada: `Un ejemplo: una casa de ${numero(OBRA_EJEMPLO.superficie, 0)} m² en ${OBRA_EJEMPLO.estado}, dos niveles, muros de block.`,
};

/** Leyenda de arriba de las cinco partes (decisión 5 del plan). */
export const LEYENDA_EJEMPLO = "Números de ejemplo";

/** Las cinco partes, en orden; `id` dice qué dibujo lleva cada una. */
export const PARTES_MURO: { id: "renglon" | "cantidad" | "precio" | "importe" | "total"; titulo: string; texto: string }[] = [
    {
        id: "renglon",
        titulo: "El renglón del catálogo",
        texto: "Así se ve el muro en la tabla de tu catálogo. La cantidad y el P.U. van en cursiva y con la marca de BitacorIA mientras no los cambies: son valores estimados.",
    },
    {
        id: "cantidad",
        titulo: "La cantidad",
        texto: "En este muro, la cantidad sale de una fórmula. En la tabla lleva el icono de una regla.",
    },
    {
        id: "precio",
        titulo: "El precio",
        texto: "El análisis del precio, renglón por renglón, y su ajuste al estado de tu obra.",
    },
    {
        id: "importe",
        titulo: "El importe",
        texto: "La cantidad por el precio ya ajustado al estado de tu obra: el P.U. del catálogo.",
    },
    {
        id: "total",
        titulo: "El total",
        texto:
            "Se suman los importes de todos los conceptos y el costo por m² que resulta se compara con el rango típico de una casa como esta. Si queda fuera, BitacorIA lo acerca al rango. Si queda abajo, sube los precios que no tienen referencia. Si queda arriba, deja igual los conceptos cuya cantidad salió de una fórmula; en los demás baja la cantidad, salvo en lo que va por pieza, salida, juego, lote o global, donde baja el precio.",
    },
];

/** Parte 1: la ventana del catálogo. */
export const VENTANA_RENGLON: TextoVentana = {
    titulo: `Catálogo · ${OBRA_EJEMPLO.nombre}`,
    descripcion: `Tabla del catálogo, como en la app: el renglón ${MURO.clave}, ${MURO.nombre}. La cantidad y el P.U. van en cursiva y con la marca de BitacorIA porque son valores estimados, y la cantidad lleva una regla porque salió de una fórmula.`,
};

export const CAPTION_RENGLON = `Renglón ${MURO.clave} del catálogo de ${OBRA_EJEMPLO.nombre}`;

/** Parte 2: 120 m² × 0.70 m × 2.60 m = 218.40 m², con el rótulo de cada término. */
export const CUENTA_CANTIDAD: TerminoCuenta[] = [
    { valor: numero(OBRA_EJEMPLO.superficie, 0), unidad: "m²", rotulo: "de construcción" },
    { signo: "×", valor: numero(OBRA_EJEMPLO.muroPorM2), unidad: "m", rotulo: "de muro por cada m²" },
    { signo: "×", valor: numero(OBRA_EJEMPLO.altura), unidad: "m", rotulo: "de altura" },
    { signo: "=", valor: numero(CUENTAS_MURO.cantidad), unidad: "m²", rotulo: "de muro", resultado: true },
];

/** Debajo de la cuenta de la cantidad (texto de la app al pasar el cursor por la regla). */
export const PIE_CANTIDAD = "Puedes ajustarla.";

/**
 * Parte 3: la ventana del desglose. Explica el análisis con las cifras del
 * servidor, pero no copia la pestaña Precios de la app: ahí la receta va en
 * otro formato y el ajuste por estado sale aparte, sin importe
 * (PreciosPanel.tsx:259-398 y :470-510 de la app). Por eso no dice "Precios"
 * ni "como en la app".
 */
export const VENTANA_DESGLOSE: TextoVentana = {
    titulo: `Análisis del precio · ${MURO.clave} ${MURO.nombre}`,
    descripcion: `El análisis del precio de ${MURO.clave}, ${MURO.nombre}: materiales, mano de obra, costo directo, precio unitario y su ajuste al estado de la obra.`,
};

export const CAPTION_DESGLOSE = `Análisis del precio unitario de ${MURO.clave}, ${MURO.nombre}. ${LEYENDA_EJEMPLO}.`;

function desgloseMuro(): GrupoPrecio[] {
    const a = ANALISIS_MURO;
    const c = CUENTAS_MURO;
    const materiales = a.materiales.map(
        (m, i): RenglonPrecio => ({
            tipo: "renglon",
            texto: m.nombre,
            cuenta: `${numero(m.cantidad, m.decimales)} ${m.unidad} × ${pesos(m.precio)}`,
            importe: pesos(c.materiales[i]),
        }),
    );
    const cuadrilla = a.cuadrilla.map((p) => `${p.personas} ${p.categoria} (${pesos(p.salarioDia)})`).join(" + ");
    return [
        {
            titulo: "Materiales",
            renglones: [...materiales, { tipo: "subtotal", texto: "Materiales", importe: pesos(c.totalMateriales) }],
        },
        {
            titulo: "Mano de obra",
            renglones: [
                {
                    tipo: "renglon",
                    texto: `Cuadrilla: ${cuadrilla}`,
                    cuenta: `${pesos(c.cuadrillaDia)} por día ÷ ${numero(a.porDia, 0)} m2 por día`,
                    importe: pesos(c.manoDeObra),
                },
            ],
        },
        {
            renglones: [
                {
                    tipo: "renglon",
                    texto: "Herramienta",
                    cuenta: `${numero(a.herramientaPct, 0)} % de la mano de obra`,
                    importe: pesos(c.herramienta),
                },
                { tipo: "subtotal", texto: "Costo directo", importe: pesos(c.costoDirecto) },
                {
                    tipo: "renglon",
                    texto: `Indirectos ${a.indirectosPct} %, utilidad ${a.utilidadPct} %, financiamiento ${a.financiamientoPct} %`,
                    cuenta: `×${numero(c.factorIndirectos)}`,
                },
                { tipo: "total", texto: "Precio unitario", importe: pesos(c.precioUnitario) },
                {
                    tipo: "ajuste",
                    texto: `Ajuste por estado: ${OBRA_EJEMPLO.estado}`,
                    cuenta: `×${numero(a.factorEstado)}`,
                    importe: pesos(c.precioAjustado),
                },
            ],
        },
    ];
}

/** Parte 3: el análisis del precio, tabla de 7.1. */
export const DESGLOSE_MURO: GrupoPrecio[] = desgloseMuro();

/** Parte 4: 218.40 m² × $470.92 = $102,848.93. */
export const CUENTA_IMPORTE: TerminoCuenta[] = [
    { valor: numero(CUENTAS_MURO.cantidad), unidad: "m²", rotulo: "de muro" },
    { signo: "×", valor: pesos(CUENTAS_MURO.precioAjustado), rotulo: "por m²" },
    { signo: "=", valor: pesos(CUENTAS_MURO.importe), rotulo: "de importe", resultado: true },
];

/** Parte 5: el dibujo sin cifras. */
export const DIBUJO_TOTAL = {
    banda: "rango típico por m²",
    marca: "tu catálogo",
    descripcion: "Dibujo sin cifras: el costo por m² de tu catálogo, comparado con la banda del rango típico por m².",
} as const;

export const NOTAS_MURO: string[] = [
    `${LEYENDA_EJEMPLO}, sin ajuste por inflación. Así sale cuando el concepto coincide con un solo análisis propio; si se parece a varias referencias, el precio es un promedio.`,
    // 2026-12-27: antes decía que el desglose completo solo salía en "los básicos de vivienda". Desde el 23 de
    // diciembre cada concepto abre su análisis; armarlo con IA es de pago (staging_analisis_pu.py:241 del servidor).
    "En los planes de pago, cada concepto abre su análisis completo: la IA propone materiales, mano de obra, herramienta y equipo, y tú cambias cualquier cantidad o costo. Donde no hay referencia de precio, la app lo marca para que lo revises. Son estimaciones: al cambiarlas, el precio y el importe se recalculan.",
];

/**
 * Debajo del demo de Smart Concepts y del de Smart BIM Sync (2026-12-27): los dos videos enseñan el análisis de
 * precio que arma la IA y los PDF, y cierran con "Pruébala gratis". Las dos cosas son de pago (tier_guard.py:209 y
 * staging_analisis_pu.py:241 del servidor).
 */
export const NOTA_DEMO = "El análisis de precio con IA y el PDF vienen en los planes de pago.";

/* ═══ Bloque C: cada precio te dice de dónde viene (réplica y oscuro) ═══ */

export const CABECERA_ORIGEN: CabeceraTexto = {
    etiqueta: "Para que sepas cuáles revisar",
    titulo: { texto: "Cada precio te dice de dónde viene.", destacado: "de dónde viene." },
};

/** Las etiquetas son las de la app; las explicaciones, de esta página. */
export const VENTANA_ORIGEN: TextoVentana = {
    titulo: `Origen de los precios · ${OBRA_EJEMPLO.nombre}`,
    descripcion: "Cinco etiquetas de origen de los precios, con el nombre que escribe la app, y lo que quiere decir cada una.",
};

/**
 * Diferencia de tu precio contra la referencia: verde menos de 15 %, ámbar de 15 a menos de
 * 30 % y rojo 30 % o más (hechos/04, C4; price_auditor.py:31-32 y :104-109 del servidor: un
 * 15 % exacto ya es ámbar y un 30 % exacto ya es rojo).
 */
export const SEMAFORO_LIMITES = { verde: 15, ambar: 30 } as const;

export const TARJETA_SUBES = {
    titulo: "Si subes tu catálogo",
    texto: "BitacorIA copia tus conceptos como vienen y compara tus precios contra su referencia, sin cambiarlos.",
    rotuloSemaforo: "Semáforo",
    semaforo: [
        { color: "verde", rotulo: "Verde", texto: `menos de ${SEMAFORO_LIMITES.verde} % de diferencia` },
        { color: "ambar", rotulo: "Ámbar", texto: `de ${SEMAFORO_LIMITES.verde} a menos de ${SEMAFORO_LIMITES.ambar} %` },
        { color: "rojo", rotulo: "Rojo", texto: `${SEMAFORO_LIMITES.ambar} % o más` },
    ],
    nota: "Excel, CSV o PDF con tablas, hasta 20 MB; en PDF, hasta 20 páginas.",
} as const;

export const TARJETA_APROBAR = {
    titulo: "Antes de aprobar",
    texto: "BitacorIA te dice cuántos conceptos entran y cuáles hay que corregir.",
    nota: "En los planes de pago descargas el catálogo en PDF.",
} as const;
