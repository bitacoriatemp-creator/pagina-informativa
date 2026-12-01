"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
    INTERVALO_EN_VIVO_MS,
    INTERVALO_MAXIMO_MS,
    combinarTotales,
    formatearCifra,
    lugaresDeCifra,
    validarTotales,
    type Totales,
} from "@/lib/totalesFormato";

/* Franja de logros (JC 2026-11-30, segunda versión): cuántos usuarios y
   cuántas obras hay en BitacorIA, entre el hero y los planes.

   - Discreta y con el lenguaje del sitio. Va sobre el mismo negro cálido del
     hero y de los planes (#060302), sin línea arriba: hero, franja y planes
     se leen como una sola superficie (la regla de JC del 26-10, en
     PlanesSection). Las cifras van en crema y en la letra de los precios de
     los planes; los rótulos, como los de las notas de los planes.
   - La cifra está fija: no cuenta al entrar ni se mueve con el scroll.
   - Solo cambia cuando cambia el dato real (regla de Luis): con la franja
     cerca de la pantalla y la pestaña abierta, el navegador pregunta los
     totales a /api/totales cada 20 segundos. Si alguien se registró, cambian
     solo los dígitos que cambiaron, como reloj: el nuevo baja desde arriba y
     el viejo sale por abajo, despacio, primero las unidades. Nada sube solo.
   - Con "reducir movimiento" la cifra cambia de golpe, sin el reloj.
   - Si la ruta falla o no trae datos, la cifra se queda como está y se
     vuelve a preguntar más espaciado (hasta cada 5 minutos).
   - Un lector de pantalla lee la cifra completa (texto oculto); los dígitos
     que se mueven van con aria-hidden.
   - Letra de 12 px o más; un solo h1 en la página (aquí, un h2 oculto). */

const CREMA = "#f5f0e8";
/** El negro cálido del hero (HeroLiquidGlass) y de los planes (PlanesSection). */
const NEGRO_CALIDO = "#060302";

/* Lento y parejo, como un reloj de tablillas. */
const CURVA_RELOJ = [0.65, 0, 0.35, 1] as const;
const DURACION_RELOJ = 1.2;
/** Las unidades cambian primero; cada lugar a la izquierda, un poco después. */
const ESCALON_RELOJ = 0.12;
const SIN_MOVIMIENTO = { duration: 0 } as const;
/* Kumbh Sans no trae cifras tabulares (tnum): cada dígito mide distinto (medido
   en el navegador: el 1, 0.38em; el 4, 0.60em, con el tracking-tight de la
   cifra). Para que la cifra no brinque mientras un dígito cambia, cada lugar de
   dígito mide lo mismo, como en un reloj, y el dígito va centrado. */
const ANCHO_DIGITO = "0.61em";

/** Un lugar de la cifra (las unidades son el 0). Solo se anima cuando su carácter cambia. */
function Lugar({ caracter, lugar, entrarAnimado }: { caracter: string; lugar: number; entrarAnimado: boolean }) {
    /* Con "reducir movimiento" el carácter cambia de golpe. Solo cambia la
       transición, no el HTML (en el servidor esto vale false). */
    const reducir = useReducedMotion() === true;
    const transicionDigito = reducir
        ? SIN_MOVIMIENTO
        : { duration: DURACION_RELOJ, ease: CURVA_RELOJ, delay: lugar * ESCALON_RELOJ };
    const transicionAncho = reducir ? SIN_MOVIMIENTO : { duration: DURACION_RELOJ, ease: CURVA_RELOJ };
    /* Un lugar es siempre dígito o siempre coma: las comas caen en los lugares 3, 7, 11... */
    const esDigito = caracter >= "0" && caracter <= "9";
    return (
        /* overflow-hidden: los dígitos entran y salen por la ventana de la cifra.
           relative: el que sale se queda encima (popLayout) mientras baja.
           El ancho solo se anima cuando el lugar aparece o se va (de 999 a 1,000
           y de regreso): la cifra se abre o se cierra despacio, sin brincar. Al
           cargar la página (AnimatePresence de CifraReloj, initial={false}) sale
           con su ancho normal. */
        <motion.span
            className={`relative inline-block overflow-hidden ${esDigito ? "text-center" : ""}`}
            initial={{ width: esDigito ? "0em" : 0 }}
            animate={{ width: esDigito ? ANCHO_DIGITO : "auto", opacity: 1 }}
            exit={{ width: esDigito ? "0em" : 0, opacity: 0 }}
            transition={transicionAncho}
        >
            <AnimatePresence initial={entrarAnimado} mode="popLayout">
                <motion.span
                    key={caracter}
                    className={esDigito ? "inline-block w-full" : "inline-block"}
                    initial={{ y: "-100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "100%", opacity: 0 }}
                    transition={transicionDigito}
                >
                    {caracter}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}

/** La cifra como reloj: fija, y al cambiar, cada dígito que cambió baja al nuevo. */
function CifraReloj({ valor }: { valor: number }) {
    /* En el HTML del servidor y al hidratar nada se anima. Ya montada, un lugar
       nuevo (de 999 a 1,000) también entra bajando. */
    const [montada, setMontada] = useState(false);
    useEffect(() => setMontada(true), []);
    return (
        <span aria-hidden="true" className="inline-flex items-start">
            <AnimatePresence initial={false}>
                {lugaresDeCifra(valor).map(({ lugar, caracter }) => (
                    <Lugar key={lugar} lugar={lugar} caracter={caracter} entrarAnimado={montada} />
                ))}
            </AnimatePresence>
        </span>
    );
}

/**
 * Los totales en vivo: empiezan con los del servidor y, mientras `activo`
 * (la franja cerca de la pantalla) y con la pestaña visible, se vuelven a
 * pedir a /api/totales. Una respuesta vacía o un error dejan la cifra como
 * está y espacian la siguiente pregunta.
 */
function useTotalesEnVivo(inicial: Totales, activo: boolean): Totales {
    const [totales, setTotales] = useState(inicial);
    const ultimaPregunta = useRef(0);

    useEffect(() => {
        if (!activo) return;
        let cancelado = false;
        let enVuelo = false;
        let espera: ReturnType<typeof setTimeout> | undefined;
        let intervalo = INTERVALO_EN_VIVO_MS;

        const programar = (ms: number) => {
            clearTimeout(espera);
            if (!cancelado) espera = setTimeout(preguntar, ms);
        };

        async function preguntar() {
            /* Con la pestaña oculta no se pregunta: se retoma al volver (visibilitychange). */
            if (cancelado || enVuelo || document.visibilityState !== "visible") return;
            enVuelo = true;
            ultimaPregunta.current = Date.now();
            let nuevos: Totales | null = null;
            try {
                const respuesta = await fetch("/api/totales", {
                    cache: "no-store",
                    headers: { accept: "application/json" },
                });
                nuevos = respuesta.ok ? validarTotales(await respuesta.json()) : null;
            } catch {
                nuevos = null;
            }
            enVuelo = false;
            if (cancelado) return;
            if (nuevos) {
                const recibidos = nuevos;
                intervalo = INTERVALO_EN_VIVO_MS;
                /* Nunca menos de lo que ya se ve (combinarTotales): una foto vieja
                   de la ruta no hace dar marcha atrás a la cifra. */
                setTotales((actuales) => combinarTotales(actuales, recibidos));
            } else {
                intervalo = Math.min(intervalo * 2, INTERVALO_MAXIMO_MS);
            }
            programar(intervalo);
        }

        /* Lo que falta para cumplir el intervalo desde la última pregunta: 0 si ya
           pasó, y nunca más de un intervalo (si el reloj del equipo se atrasa, no
           se queda sin preguntar). */
        const loQueFalta = () =>
            Math.min(intervalo, Math.max(0, intervalo - (Date.now() - ultimaPregunta.current)));

        const alCambiarVisibilidad = () => {
            if (document.visibilityState === "visible") programar(loQueFalta());
            else clearTimeout(espera);
        };

        programar(loQueFalta());
        document.addEventListener("visibilitychange", alCambiarVisibilidad);
        return () => {
            cancelado = true;
            clearTimeout(espera);
            document.removeEventListener("visibilitychange", alCambiarVisibilidad);
        };
    }, [activo]);

    return totales;
}

/**
 * Lo que se ve de la franja, con los números que le den. La usan la portada
 * (con los totales en vivo) y la muestra temporal para JC.
 */
export function VistaLogros({
    usuarios,
    obras,
    ejemplo,
    refSeccion,
}: {
    usuarios: number;
    obras: number;
    ejemplo: boolean;
    refSeccion?: Ref<HTMLElement>;
}) {
    const cifras = [
        { valor: usuarios, palabras: ["usuarios", "registrados"] },
        { valor: obras, palabras: ["obras", "registradas"] },
    ];

    return (
        <section
            ref={refSeccion}
            aria-labelledby="logros-titulo"
            className="relative w-full"
            style={{ backgroundColor: NEGRO_CALIDO }}
        >
            <h2 id="logros-titulo" className="sr-only">
                BitacorIA en números
            </h2>
            <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-6 py-10 md:py-12">
                <ul role="list" className="grid grid-cols-2 divide-x divide-white/10">
                    {cifras.map(({ valor, palabras }) => (
                        <li key={palabras.join(" ")} className="flex flex-col items-center gap-2 px-5 text-center sm:px-14">
                            <span className="sr-only">
                                {formatearCifra(valor)} {palabras.join(" ")}
                            </span>
                            <span
                                aria-hidden="true"
                                className="text-[26px] font-semibold leading-[1.25] tracking-tight tabular-nums sm:text-[30px]"
                                style={{ color: CREMA }}
                            >
                                <CifraReloj valor={valor} />
                            </span>
                            <span
                                aria-hidden="true"
                                className="font-ui text-[13px] uppercase leading-tight tracking-[0.18em] text-white/50"
                            >
                                {/* En celular, los dos rótulos en dos renglones (iguales entre sí;
                                    "usuarios registrados" no cabe en uno); desde sm, en uno. */}
                                {palabras[0]}
                                <br className="sm:hidden" /> {palabras[1]}
                            </span>
                        </li>
                    ))}
                </ul>

                {ejemplo && (
                    <p className="text-center text-[12px] text-white/40">
                        Números de ejemplo (solo en local): en la página real salen los del servidor.
                    </p>
                )}
            </div>
        </section>
    );
}

export default function LogrosSection({ totales: inicial }: { totales: Totales }) {
    const ref = useRef<HTMLElement>(null);
    /* Solo pregunta con la franja cerca de la pantalla: quien ya bajó a los
       planes no gasta peticiones, y si regresa, ve el cambio. */
    const cerca = useInView(ref, { margin: "200px 0px 200px 0px" });
    const totales = useTotalesEnVivo(inicial, cerca);
    return <VistaLogros usuarios={totales.usuarios} obras={totales.obras} ejemplo={inicial.ejemplo} refSeccion={ref} />;
}
