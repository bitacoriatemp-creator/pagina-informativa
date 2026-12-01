"use client";

/* IslaApp: réplica visual de la isla de la app (la Smart Island del chat).

   De dónde sale:
   - Forma, colores, estados y prioridad de los puntos: el código de la app en
     producción (main ebe6848, src/components/erp/SmartIsland.tsx) y
     hechos/03_isla_de_la_app.md. Colores de tokens.ts.
   - Nombres y textos del globo: src/lib/comoFunciona/island.ts.
   No tiene lógica de la app: no lee la obra, no abre paneles, no navega, no usa
   localStorage ni escucha eventos de la app. Todo se dice por propiedades.

   Medidas: todo en em sobre el tamaño de letra del contenedor. A escala 1 (16 px)
   mide lo que la isla de la app: cápsula de 176 x 43.3 px en reposo (11 em) y
   266.7 px con "Smart Concepts" abierta (16.667 em; la app, con su letra Inter,
   267.8 px); botones de 40.5 x 30 px con esquinas de 10 px; icono de 18 px; cubo
   redondo de 33.75 px; relleno y separación de 3.75 px; sin líneas separadoras;
   etiqueta de 11 px en font-sans con 8 px de margen. La escala se da SOLO con
   clases de tamaño de letra en className (en el escaparate, "text-[19.2px]
   sm:text-[22.4px] md:text-[25.6px] lg:text-[32px]"). Con una etiqueta abierta
   o con el globo, escala 1.1 o más (17.6 px) para que ninguna letra baje de
   12 px; la interactiva, también 1.1 o más, para que sus botones lleguen a 44 px.

   Dos maneras de montarla:
   - Fija (por omisión): role="img" con etiquetaAccesible; todo lo de adentro
     aria-hidden y sin botones.
   - interactiva: la isla de verdad del bloque 1 de /smart-island. role="group"
     con tres botones (aria-label y aria-pressed). Con el cursor o con el foco
     del teclado se despliega la etiqueta. Cada clic enciende o apaga su módulo
     como la isla de la app, con el multipanel que corre en producción
     (alternarModulo de island.ts): Smart Concepts y Smart Calendar se encienden
     y se apagan cada uno por su lado y pueden quedar encendidos a la vez, y
     Smart Log abre y cierra su hoja con cada clic (chat/page.tsx:766-795,
     useWorkspaceStore.ts:45-55 y SmartIsland.tsx:380-384 de la app). En
     escritorio la hoja no toca a los otros dos; en el teléfono (menos de 768 px,
     leído en el clic), tocar otro módulo con la hoja abierta la cierra, como en
     la app. Al tocar con el dedo solo se enciende la pastilla, sin abrir la
     etiqueta. El cubo queda inerte.

   Pastillas: una en cada módulo encendido, quieta en su botón, en las fijas y en
   la interactiva, como pide el plan (8.5 y fase 6). Lo que se ve en la app no es
   tan parejo. Cada pestaña encendida monta su pastilla, pero las tres comparten
   el layoutId "active-pill", sin LayoutGroup (SmartIsland.tsx:380-384 y
   :438-444), y framer (motion-dom 12.29, el de la app;
   projection/node/create-projection-node.mjs) solo deja al frente la última que
   se montó. Al abrir la segunda, la nueva sale deslizándose de la anterior y la
   anterior se desvanece. La anterior vuelve a verse en su botón con el siguiente
   render de la isla que no mueve nada (finishAnimation borra el target de la del
   frente y updateLayout el delta de la otra: :349, :565 y :1303-1311). Se vuelve
   a ocultar cuando la del frente se anima, por ejemplo al abrirse o cerrarse una
   etiqueta que la recorre (:1354). La isla se vuelve a dibujar con cada cambio de
   tamaño y con el cursor (SmartIsland.tsx:323-337 y :427-428). En la app se ven
   una o dos según lo último que pasó. Deducido del código, no visto en pantalla:
   lo decide JC. Aquí no hay layoutId.

   Estado presionado (lo marcó la revisión de la parada 1): el de la app no llega
   a 3 a 1 contra la cápsula (relleno al 12 % y borde al 25 %). Por omisión la
   réplica es fiel a la app; con anilloPresionado, solo en la interactiva, el
   borde de la pastilla toma la tinta del módulo (1 px a escala 1, 2 px a escala
   2): 7.7 a 1 en Smart Concepts, 5.3 en Smart Log y 8.7 en Smart Calendar sobre
   la cápsula blanca. Lo decide JC en la parada 2.

   Movimiento: el punto que late y el cometa morado son los únicos ciclos, y solo
   mientras la isla está en pantalla. Con "reducir movimiento": punto quieto al
   85 %, borde morado fijo sin cometa y etiqueta sin animar el ancho. Para no
   romper la hidratación, "reducir movimiento" y "en pantalla" valen false en el
   servidor y en el primer render del navegador; su valor real llega después de
   montar. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { Book, Box, Calendar, CheckCircle2, FileText, type LucideIcon } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import { ETIQUETA_ISLA, GLOBO_BIM, NOMBRES_ISLA, alternarModulo } from "@/lib/comoFunciona/island";
import { useTemaApp } from "./TemaApp";
import { COLOR_ISLA, TEMA_APP, TINTA, conAlfa, type Tema } from "./tokens";

export type ModuloIsla = "concepts" | "log" | "calendar";

interface Props {
    /** Tema de la app que se imita. Por omisión, el de la VentanaApp que la envuelve o "claro". */
    tema?: Tema;
    /** Isla fija con la etiqueta de ese módulo abierta, como al pasar el cursor. */
    hover?: ModuloIsla | null;
    /** Pastilla encendida (un módulo o ninguno). En la interactiva, solo el estado inicial. Para dos o más, `activos`. */
    activo?: ModuloIsla | null;
    /**
     * Pastillas encendidas a la vez (por ejemplo Smart Concepts y Smart Calendar, como con el
     * multipanel de la app). Manda sobre `activo`. En la interactiva, solo el estado inicial.
     */
    activos?: readonly ModuloIsla[];
    /** Punto de 8 px que late: el siguiente paso. */
    siguiente?: ModuloIsla | null;
    /** Punto fijo de 6 px: módulo con datos. Smart Log nunca lo lleva aunque se pida. */
    conDatos?: readonly ModuloIsla[];
    /** Punto ámbar fijo en Smart Concepts (catálogo pendiente de revisión). */
    ambar?: boolean;
    /** Borde morado con cometa y cubo morado. Implica conDatos en Smart Concepts y Smart Calendar. */
    sincronizado?: boolean;
    /** Sincronizada con el borde morado fijo, sin cometa. */
    cometaQuieto?: boolean;
    /** El globo de BIM Sync debajo de la isla. Solo se dibuja con `sincronizado`. */
    globo?: boolean;
    /** La isla de verdad del bloque 1: botones que responden al cursor, al teclado y al dedo. */
    interactiva?: boolean;
    /**
     * Solo en la interactiva: el borde de la pastilla encendida en la tinta del módulo, para
     * que el estado presionado llegue a 3 a 1. Por omisión (false), fiel a la app.
     */
    anilloPresionado?: boolean;
    /** Frase de la isla para lectores de pantalla (role="img" en las fijas, role="group" en la interactiva). */
    etiquetaAccesible?: string;
    /** Aquí va el tamaño de letra que escala la isla. */
    className?: string;
}

const MODULOS: { id: ModuloIsla; Icono: LucideIcon }[] = [
    { id: "concepts", Icono: FileText },
    { id: "log", Icono: Book },
    { id: "calendar", Icono: Calendar },
];

/* Medidas de la app (1 rem = 15 px allá) pasadas a em sobre 16 px. */
const EM = {
    /** 1 px: borde de la cápsula, del cubo, de la pastilla y del globo. */
    borde: "0.0625em",
    /** 3.75 px: relleno de la cápsula y separación entre piezas (p-1 y gap-1). */
    hueco: "0.234375em",
    huecoNegativo: "-0.234375em",
    /** La mitad de la separación: el botón de verdad la toma de cada lado. */
    medioHueco: "0.1171875em",
    medioHuecoNegativo: "-0.1171875em",
    /** 30 px: alto del botón dibujado. */
    botonAlto: "1.875em",
    /** 11.25 px (px-3): con el icono de 18 px, 40.5 px de ancho. */
    botonRellenoX: "0.703125em",
    /** 41.25 px: alto interior de la cápsula, que ocupa el botón de verdad. */
    areaAlto: "2.578125em",
    /** 5.6 px: esquinas de la pastilla (rounded-md de la app). */
    pastillaRadio: "0.3515625em",
    /** 18 px. */
    icono: "1.125em",
    /** 33.75 px. */
    cubo: "2.109375em",
    /** 14 px de ancho: la marca de BitacorIA del globo (BitacoriaMark size={14}); el alto sale de su proporción. */
    marca: "0.875em",
    /** 11 px y 8 px de margen. */
    etiqueta: "0.6875em",
    etiquetaMargen: "0.5em",
    /** 6 px el punto fijo y 8 px el que late, a -1.875 px de la esquina. */
    punto: "0.375em",
    puntoLate: "0.5em",
    puntoFuera: "-0.1171875em",
    /** Mitad del alto de la cápsula (43.25 px): la esquina del borde morado. */
    radioCapsula: "1.3515625em",
    /** 1.5 px el borde morado fijo y 2 px el cometa. */
    trazoBorde: "0.09375em",
    trazoCometa: "0.125em",
};

/* La cápsula va en TEMA_APP[tema].isla: bg-surface de la app (globals.css de la app, :10 y :164). */

/**
 * Anillo del foco del teclado en los botones de la interactiva, con 3 a 1 o más
 * contra la cápsula (WCAG 1.4.11). Clases literales para que Tailwind las vea. En
 * claro, el dorado de texto de la app (TEMA_APP.claro.dorado): 5.3 a 1 sobre
 * #FFFFFF; el bronce al 60 % del sitio ahí daba 1.7 a 1. En oscuro, el anillo del
 * sitio: 3.1 a 1 sobre #1E1E1E.
 */
const ANILLO_FOCO: Record<Tema, string> = {
    claro: "group-focus-visible:ring-2 group-focus-visible:ring-[#84663A]",
    oscuro: "group-focus-visible:ring-2 group-focus-visible:ring-[#c39767]/60",
};
/** amber-400 de la app: catálogo pendiente de revisión (SmartIsland.tsx:75). */
const AMBAR = "#FBBF24";
/** purple-900 de la app: fondo del cubo conectado, al 20 % (SmartIsland.tsx:676). */
const MORADO_CUBO = "#581C87";
/** purple-400 y purple-300 de la app: el cometa y su brillo (SmartIsland.tsx:599-612). */
const COMETA = "#C084FC";
const COMETA_BRILLO = "#D8B4FE";

const CURVA_LATIDO: [number, number, number, number] = [0.77, 0, 0.175, 1];
const LATIDO: Transition = { duration: 2, repeat: Infinity, ease: CURVA_LATIDO };
const VUELTA_COMETA: Transition = { duration: 3.5, repeat: Infinity, ease: "linear" };
const ETIQUETA_ANIMADA: Transition = { duration: 0.3, ease: "easeInOut" };
const ETIQUETA_QUIETA: Transition = { width: { duration: 0 }, opacity: { duration: 0.15 } };
const SIN_ANIMAR: Transition = { duration: 0 };

/**
 * "Reducir movimiento" de framer, pero solo después de montar: en el servidor y en
 * el primer render del navegador vale false, así la hidratación no cambia nada.
 */
function useMovimientoReducido(): boolean {
    const prefiere = useReducedMotion();
    const [montado, setMontado] = useState(false);
    useEffect(() => {
        setMontado(true);
    }, []);
    return montado && prefiere === true;
}

/** Foco que llegó por teclado. Se consulta en el evento, nunca durante el render. */
function focoDeTeclado(el: HTMLElement): boolean {
    try {
        return el.matches(":focus-visible");
    } catch {
        return false;
    }
}

/**
 * Teléfono como lo entiende la app (useEsMovil: menos de 768 px de ancho). Se consulta en el
 * clic, nunca durante el render, para no romper la hidratación.
 */
function esTelefono(): boolean {
    try {
        return window.matchMedia("(max-width: 767px)").matches;
    } catch {
        return false;
    }
}

interface PuntoBoton {
    late: boolean;
    color: string;
    /** Opacidad del brillo del punto. */
    brillo: number;
}

/**
 * Un solo punto por botón, con la prioridad de la app (SmartIsland.tsx:408-419):
 * 1) el siguiente paso, que late (en ámbar si además hay catálogo pendiente);
 * 2) el ámbar fijo de Smart Concepts; 3) el punto de datos. Un módulo encendido
 * no lleva ningún punto (en la app los tres piden !isActive: :392, :416 y :419).
 */
function puntoDe(
    m: ModuloIsla,
    encendidos: readonly ModuloIsla[],
    siguiente: ModuloIsla | null,
    conDatos: readonly ModuloIsla[],
    ambar: boolean,
    sincronizado: boolean,
): PuntoBoton | null {
    if (encendidos.includes(m)) return null;
    const ambarAqui = m === "concepts" && ambar;
    if (siguiente === m) return { late: true, color: ambarAqui ? AMBAR : COLOR_ISLA[m], brillo: 0.65 };
    if (ambarAqui) return { late: false, color: AMBAR, brillo: 0.7 };
    const datos = m !== "log" && (sincronizado || conDatos.includes(m));
    if (datos) return { late: false, color: COLOR_ISLA[m], brillo: 0.6 };
    return null;
}

/**
 * Pastilla del módulo encendido: relleno al 12 % y borde al 25 % (Smart Log, al 30 % y con
 * brillo). Con `anillo`, el borde va en esa tinta (el estado presionado a 3 a 1 o más).
 */
function estiloPastilla(m: ModuloIsla, anillo?: string): CSSProperties {
    const c = COLOR_ISLA[m];
    const esLog = m === "log";
    return {
        background: conAlfa(c, 0.12),
        border: `${EM.borde} solid ${anillo ?? conAlfa(c, esLog ? 0.3 : 0.25)}`,
        boxShadow: esLog ? `0 0 0.9375em ${conAlfa(c, 0.18)}` : undefined,
        borderRadius: EM.pastillaRadio,
    };
}

function Punto({ punto, latir }: { punto: PuntoBoton; latir: boolean }) {
    const base: CSSProperties = { top: EM.puntoFuera, right: EM.puntoFuera, background: punto.color };
    if (punto.late) {
        return (
            <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full"
                style={{
                    ...base,
                    width: EM.puntoLate,
                    height: EM.puntoLate,
                    boxShadow: `0 0 0.625em ${conAlfa(punto.color, punto.brillo)}`,
                }}
                animate={latir ? { opacity: [0.55, 1, 0.55], scale: [1, 1.25, 1] } : { opacity: 0.85, scale: 1 }}
                transition={latir ? LATIDO : SIN_ANIMAR}
            />
        );
    }
    return (
        <span
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
                ...base,
                width: EM.punto,
                height: EM.punto,
                boxShadow: `0 0 0.5em ${conAlfa(punto.color, punto.brillo)}`,
            }}
        />
    );
}

function TextoEtiqueta({ nombre }: { nombre: string }) {
    return (
        <span className="block" style={{ paddingLeft: EM.etiquetaMargen }}>
            <span className="block whitespace-nowrap leading-[1.25]" style={{ fontSize: EM.etiqueta }}>
                {nombre}
            </span>
        </span>
    );
}

/** Partes del texto del globo, con las palabras que la app pinta en violeta. */
function partirGlobo(texto: string, destacados: readonly string[]): { texto: string; violeta: boolean }[] {
    const partes: { texto: string; violeta: boolean }[] = [];
    let resto = texto;
    for (const palabra of destacados) {
        const i = resto.indexOf(palabra);
        if (i < 0) continue;
        if (i > 0) partes.push({ texto: resto.slice(0, i), violeta: false });
        partes.push({ texto: palabra, violeta: true });
        resto = resto.slice(i + palabra.length);
    }
    if (resto) partes.push({ texto: resto, violeta: false });
    return partes;
}

/* El globo de BIM Sync con la obra conectada (SmartIsland.tsx:695-759): en el flujo
   y centrado debajo de la isla, para que en celular no se salga; 270 px de ancho a
   escala 1 y nunca más que su contenedor. Su texto queda legible para lectores de
   pantalla (va fuera del role="img"); los iconos van con aria-hidden. La flechita
   apunta al cubo; solo va con la isla en reposo, que es cuando se sabe dónde queda.
   Junto al título va la marca de BitacorIA, como en la app (BitacoriaMark, :714; el
   mismo PNG que trae public/images de este sitio), no el cubo. Va en su proporción:
   la app le da 14 px de ancho y el height:auto del preflight la deja de 14 x 27 (el
   PNG mide 278 x 528). Aquí lleva solo el ancho y se declara 14 x 27 para que
   next/image no avise. La app la hace latir (animate-pulse); aquí va quieta: los
   únicos ciclos de la página son el punto que late y el cometa. */
function GloboBim({ tema, flecha }: { tema: Tema; flecha: boolean }) {
    const p = TEMA_APP[tema];
    const violeta = TINTA[tema].bim;
    const bordeMorado = conAlfa(COLOR_ISLA.bim, 0.2);
    return (
        <div
            className="relative w-[16.875em] max-w-full rounded-[0.9375em]"
            style={{
                marginTop: "0.9375em",
                padding: "0.9375em",
                background: p.tarjeta,
                border: `${EM.borde} solid ${bordeMorado}`,
                boxShadow: p.sombraPop,
            }}
        >
            {flecha && (
                <span
                    aria-hidden="true"
                    className="absolute"
                    style={{
                        top: "-0.3515625em",
                        left: "calc(50% + 4.1484375em)",
                        width: "0.703125em",
                        height: "0.703125em",
                        background: p.tarjeta,
                        borderLeft: `${EM.borde} solid ${bordeMorado}`,
                        borderTop: `${EM.borde} solid ${bordeMorado}`,
                        transform: "translateX(-50%) rotate(45deg)",
                    }}
                />
            )}
            <div className="relative flex items-center" style={{ gap: "0.46875em", marginBottom: "0.46875em" }}>
                <span
                    aria-hidden="true"
                    className="flex shrink-0 items-center justify-center rounded-full"
                    style={{ padding: EM.hueco, background: conAlfa(COLOR_ISLA.bim, 0.2) }}
                >
                    <Image
                        src={assetPath("/images/logo_solo_dibujo.png")}
                        alt=""
                        aria-hidden="true"
                        width={14}
                        height={27}
                        className="block shrink-0 object-contain"
                        style={{ width: EM.marca }}
                    />
                </span>
                <p className="font-bold leading-snug tracking-wide" style={{ fontSize: "0.75em", color: violeta }}>
                    {GLOBO_BIM.titulo}
                </p>
                <span
                    className="ml-auto flex shrink-0 items-center rounded-full"
                    style={{
                        gap: EM.hueco,
                        padding: `${EM.medioHueco} 0.3515625em`,
                        background: conAlfa(COLOR_ISLA.bim, 0.2),
                        border: `${EM.borde} solid ${conAlfa(COLOR_ISLA.bim, 0.3)}`,
                        color: violeta,
                    }}
                >
                    <CheckCircle2 size="0.625em" aria-hidden="true" />
                    <span className="font-bold leading-snug" style={{ fontSize: EM.etiqueta }}>
                        {GLOBO_BIM.insignia}
                    </span>
                </span>
            </div>
            <div
                aria-hidden="true"
                className="relative h-px w-full"
                style={{
                    margin: "0.46875em 0",
                    background: `linear-gradient(to right, transparent, ${conAlfa(COLOR_ISLA.bim, 0.3)}, transparent)`,
                }}
            />
            <p className="relative text-center leading-relaxed" style={{ fontSize: EM.etiqueta, color: p.tinta2 }}>
                {partirGlobo(GLOBO_BIM.texto, GLOBO_BIM.destacados).map((parte, i) =>
                    parte.violeta ? (
                        <span key={i} className="font-medium" style={{ color: violeta }}>
                            {parte.texto}
                        </span>
                    ) : (
                        <span key={i}>{parte.texto}</span>
                    ),
                )}
            </p>
        </div>
    );
}

export default function IslaApp({
    tema,
    hover = null,
    activo = null,
    activos,
    siguiente = null,
    conDatos = [],
    ambar = false,
    sincronizado = false,
    cometaQuieto = false,
    globo = false,
    interactiva = false,
    anilloPresionado = false,
    etiquetaAccesible,
    className = "",
}: Props) {
    const t = useTemaApp(tema);
    const p = TEMA_APP[t];
    const raizRef = useRef<HTMLDivElement>(null);
    const enPantalla = useInView(raizRef);
    const reducir = useMovimientoReducido();

    // Los encendidos que llegan por propiedad: `activos` manda sobre `activo`.
    const fijos: readonly ModuloIsla[] = activos ?? (activo ? [activo] : []);

    // Estado de la interactiva: los módulos encendidos y la etiqueta abierta.
    const [encendidos, setEncendidos] = useState<readonly ModuloIsla[]>(fijos);
    const [etiqueta, setEtiqueta] = useState<ModuloIsla | null>(null);

    const pastillas = interactiva ? encendidos : fijos;
    const abierta = interactiva ? etiqueta : hover;
    const latir = enPantalla && !reducir;
    const conCometa = sincronizado && !cometaQuieto && latir;
    const conAnillo = interactiva && anilloPresionado;

    const cerrarEtiqueta = (m: ModuloIsla) => setEtiqueta((actual) => (actual === m ? null : actual));

    // Lo que se ve de cada botón: 40.5 x 30 px a escala 1.
    const dibujoBoton = (m: ModuloIsla, Icono: LucideIcon) => {
        const encendidoAqui = pastillas.includes(m);
        const abiertaAqui = abierta === m;
        const color = encendidoAqui ? TINTA[t][m] : abiertaAqui ? p.tinta2 : p.icono;
        const punto = puntoDe(m, pastillas, siguiente, conDatos, ambar, sincronizado);
        return (
            <span
                className={`relative flex items-center rounded-[0.625em] transition-colors duration-200 ${
                    interactiva ? ANILLO_FOCO[t] : ""
                }`}
                style={{ height: EM.botonAlto, paddingLeft: EM.botonRellenoX, paddingRight: EM.botonRellenoX, color }}
            >
                {encendidoAqui && (
                    <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={estiloPastilla(m, conAnillo ? TINTA[t][m] : undefined)}
                    />
                )}
                <Icono size={EM.icono} aria-hidden="true" className="relative shrink-0" />
                {interactiva ? (
                    <motion.span
                        aria-hidden="true"
                        className="relative block shrink-0 overflow-hidden whitespace-nowrap"
                        initial={false}
                        animate={{ width: abiertaAqui ? "auto" : 0, opacity: abiertaAqui ? 1 : 0 }}
                        transition={reducir ? ETIQUETA_QUIETA : ETIQUETA_ANIMADA}
                    >
                        <TextoEtiqueta nombre={NOMBRES_ISLA[m]} />
                    </motion.span>
                ) : (
                    abiertaAqui && (
                        <span className="relative block shrink-0 whitespace-nowrap">
                            <TextoEtiqueta nombre={NOMBRES_ISLA[m]} />
                        </span>
                    )
                )}
                {punto && <Punto punto={punto} latir={latir} />}
            </span>
        );
    };

    /* Botón de verdad: ocupa todo el alto interior de la cápsula y la mitad de la
       separación de cada lado (márgenes negativos), así el área táctil crece sin
       mover nada: 53.1 x 49.5 px a escala 1.2, la del escaparate en celular. El
       tacto enciende la pastilla sin abrir la etiqueta. */
    const botones = MODULOS.map(({ id: m, Icono }) =>
        interactiva ? (
            <button
                key={m}
                type="button"
                aria-label={NOMBRES_ISLA[m]}
                aria-pressed={encendidos.includes(m)}
                onClick={() => {
                    const movil = esTelefono();
                    setEncendidos((actual) => alternarModulo(actual, m, movil));
                }}
                onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setEtiqueta(m);
                }}
                onPointerLeave={(e) => {
                    if (e.pointerType !== "touch") cerrarEtiqueta(m);
                }}
                onFocus={(e) => {
                    if (focoDeTeclado(e.currentTarget)) setEtiqueta(m);
                }}
                onBlur={() => cerrarEtiqueta(m)}
                onKeyDown={(e) => {
                    if (e.key === "Escape") setEtiqueta(null);
                }}
                className="group relative flex shrink-0 cursor-pointer items-center justify-center outline-none [-webkit-tap-highlight-color:transparent]"
                style={{
                    height: EM.areaAlto,
                    marginTop: EM.huecoNegativo,
                    marginBottom: EM.huecoNegativo,
                    marginLeft: EM.medioHuecoNegativo,
                    marginRight: EM.medioHuecoNegativo,
                    paddingLeft: EM.medioHueco,
                    paddingRight: EM.medioHueco,
                }}
            >
                {dibujoBoton(m, Icono)}
            </button>
        ) : (
            <span key={m} className="relative flex shrink-0 items-center">
                {dibujoBoton(m, Icono)}
            </span>
        ),
    );

    // El cubo: indicador, no botón. Inerte también en la interactiva.
    const cubo = (
        <span
            aria-hidden="true"
            className="relative flex shrink-0 items-center justify-center rounded-full"
            style={{
                width: EM.cubo,
                height: EM.cubo,
                background: sincronizado ? conAlfa(MORADO_CUBO, 0.2) : p.hover,
                border: `${EM.borde} solid ${sincronizado ? conAlfa(COLOR_ISLA.bim, 0.5) : p.borde}`,
                color: sincronizado ? TINTA[t].bim : p.icono,
                boxShadow: sincronizado ? `0 0 0.9375em ${conAlfa(COLOR_ISLA.bim, 0.3)}` : undefined,
            }}
        >
            <Box size={EM.icono} aria-hidden="true" />
        </span>
    );

    return (
        <div ref={raizRef} className={`flex min-w-0 max-w-full flex-col items-center font-sans ${className}`}>
            <div
                role={interactiva ? "group" : "img"}
                aria-label={etiquetaAccesible ?? ETIQUETA_ISLA}
                className="relative inline-flex"
            >
                {/* Borde morado de BIM Sync, sin medir el DOM: el rect mide lo que la
                    cápsula (100 %) y su esquina es la mitad de su alto, en em. El
                    cometa es el 20 % del perímetro (pathLength 1) y da la vuelta en
                    3.5 s. El pathLength va en un rect normal: en un rect de framer,
                    framer lo usaría para su propio trazo y pisaría el dasharray. */}
                {sincronizado && (
                    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
                        <rect
                            x="0"
                            y="0"
                            width="100%"
                            height="100%"
                            rx={EM.radioCapsula}
                            fill="none"
                            stroke={COLOR_ISLA.bim}
                            strokeOpacity={0.3}
                            strokeWidth={EM.trazoBorde}
                        />
                        {conCometa && (
                            <motion.g
                                style={{ filter: `drop-shadow(0 0 0.25em ${COMETA_BRILLO})` }}
                                animate={{ strokeDashoffset: [1, 0] }}
                                transition={VUELTA_COMETA}
                            >
                                <rect
                                    x="0"
                                    y="0"
                                    width="100%"
                                    height="100%"
                                    rx={EM.radioCapsula}
                                    fill="none"
                                    stroke={COMETA}
                                    strokeWidth={EM.trazoCometa}
                                    strokeLinecap="round"
                                    pathLength={1}
                                    strokeDasharray="0.2 0.8"
                                />
                            </motion.g>
                        )}
                    </svg>
                )}
                <div
                    aria-hidden={interactiva ? undefined : true}
                    className="relative flex select-none items-center rounded-full"
                    style={{
                        gap: EM.hueco,
                        padding: EM.hueco,
                        background: p.isla,
                        border: `${EM.borde} solid ${p.borde}`,
                        boxShadow: p.sombra,
                    }}
                >
                    {botones}
                    {cubo}
                </div>
            </div>
            {globo && sincronizado && <GloboBim tema={t} flecha={!interactiva && !hover} />}
        </div>
    );
}
