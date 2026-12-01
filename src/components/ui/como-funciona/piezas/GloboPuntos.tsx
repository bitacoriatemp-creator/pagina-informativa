"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { assetPath } from "@/lib/assetPath";

/* ══════════════════════════════════════════════════════════════
   GloboPuntos — el mundo como nube de puntos (JC 2026-11-30: "un
   poquito más tech, como una nube de puntos, pero si es muy pesado
   y puede llegar a saturarse nos lo saltamos").

   - Tierra en puntos crema; México en bronce. Los puntos de tierra
     ya vienen calculados en public/globo-puntos.json (lo genera
     scripts/globo-puntos.mjs desde public/world-borders.json): el
     navegador no decodifica fronteras ni prueba polígonos.
   - El mar es una nube tenue de puntos repartidos con la espiral de
     Fibonacci; se arma aquí, una vez, sin cuentas pesadas.
   - Entrada corta, una sola vez: el globo gira hasta dejar a México
     de frente y se queda quieto. Después solo late un anillo fino
     sobre México, hecho con CSS (animate-ping): corre fuera del hilo
     principal y el lienzo ya no se vuelve a dibujar.
   - Ligero (medido el 30-11 con la CPU 4 veces más lenta): durante
     el giro, una sola pasada por punto (senos y cosenos ya
     calculados) y un fillRect por punto agrupado por tono, a 30
     cuadros por segundo, solo con el globo a la vista y la pestaña
     abierta. Antes de este ajuste el anillo redibujaba los 5 mil
     puntos en cada cuadro y ocupaba un tercio del hilo en celular.
   - Con "reducir movimiento" sale quieto, de frente, sin anillo.
   - El lienzo es decorativo (aria-hidden); quien lo usa pone el texto.
   ══════════════════════════════════════════════════════════════ */

const BRONCE = "195, 151, 103";
const CREMA = "245, 240, 232";

/** Latitud que queda al centro: México (23° N) se ve un poco arriba. */
const INCLINACION = (18 * Math.PI) / 180;
/** Longitud de México: el globo termina con ella de frente. */
const LNG_MEXICO = (-102 * Math.PI) / 180;
const LAT_MEXICO = (23 * Math.PI) / 180;
/** Radio del globo como fracción del lienzo. */
const RADIO = 0.46;
/** La entrada: cuánto gira antes de llegar a México y en cuánto tiempo. */
const GIRO_ENTRADA = 2.4;
const MS_ENTRADA = 3200;
const MS_POR_CUADRO = 1000 / 30;
/** Separación de los puntos del mar, en grados (los de tierra van a 1.6°). */
const MAR_GRADOS = 4;

/* Dónde queda México al terminar la entrada (giro = -LNG_MEXICO): al centro
   horizontal y, por la inclinación, un poco arriba. En % del lienzo. */
const MEXICO_ARRIBA_PCT =
    50 - (Math.sin(LAT_MEXICO) * Math.cos(INCLINACION) - Math.cos(LAT_MEXICO) * Math.sin(INCLINACION)) * RADIO * 100;

interface Nube {
    n: number;
    sinLat: Float32Array;
    cosLat: Float32Array;
    sinLng: Float32Array;
    cosLng: Float32Array;
    /** Proyección del último dibujo: posición en pantalla y tono (0: no se ve). */
    x: Float32Array;
    y: Float32Array;
    tono: Uint8Array;
}

function nubeDe(pares: readonly number[]): Nube {
    const n = Math.floor(pares.length / 2);
    const nube: Nube = {
        n,
        sinLat: new Float32Array(n),
        cosLat: new Float32Array(n),
        sinLng: new Float32Array(n),
        cosLng: new Float32Array(n),
        x: new Float32Array(n),
        y: new Float32Array(n),
        tono: new Uint8Array(n),
    };
    for (let i = 0; i < n; i++) {
        const lat = (pares[2 * i] * Math.PI) / 180;
        const lng = (pares[2 * i + 1] * Math.PI) / 180;
        nube.sinLat[i] = Math.sin(lat);
        nube.cosLat[i] = Math.cos(lat);
        nube.sinLng[i] = Math.sin(lng);
        nube.cosLng[i] = Math.cos(lng);
    }
    return nube;
}

/** Puntos parejos sobre toda la esfera (espiral de Fibonacci), para el mar. */
function nubeDelMar(): Nube {
    const r = (MAR_GRADOS * Math.PI) / 180;
    const n = Math.round((4 * Math.PI) / (r * r));
    const aureo = Math.PI * (3 - Math.sqrt(5));
    const pares: number[] = [];
    for (let i = 0; i < n; i++) {
        const y = 1 - (2 * (i + 0.5)) / n;
        pares.push((Math.asin(y) * 180) / Math.PI, (((aureo * i) % (2 * Math.PI)) * 180) / Math.PI - 180);
    }
    return nubeDe(pares);
}

interface Datos {
    tierra: number[];
    activos: number[];
}

function datosValidos(d: unknown): d is Datos {
    if (typeof d !== "object" || d === null) return false;
    const r = d as Record<string, unknown>;
    return Array.isArray(r.tierra) && Array.isArray(r.activos);
}

const facil = (t: number) => 1 - Math.pow(1 - t, 3);

export default function GloboPuntos({ className = "" }: { className?: string }) {
    const caja = useRef<HTMLDivElement>(null);
    const lienzo = useRef<HTMLCanvasElement>(null);
    const reducir = useReducedMotion() === true;
    /** El anillo sobre México aparece al terminar la entrada (nunca con "reducir movimiento"). */
    const [anillo, setAnillo] = useState(false);

    useEffect(() => {
        const contenedor = caja.current;
        const canvas = lienzo.current;
        if (!contenedor || !canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const mar = nubeDelMar();
        let tierra: Nube | null = null;
        let activos: Nube | null = null;
        let pedido = false;

        let ancho = 0;
        let dpr = 1;
        let cuadro = 0;
        let ultimoDibujo = 0;
        let inicio = 0; // cuándo empezó la entrada (0: aún no)
        let progreso = 0; // de 0 a 1: si la entrada se pausa, sigue desde aquí
        let terminada = reducir; // con "reducir movimiento" no hay entrada
        let aLaVista = false;
        let cancelado = false;
        /* La entrada espera a los puntos de tierra: sin ellos giraría una esfera vacía. */
        let datosListos = false;
        /* Al terminar la entrada, México queda de frente: giro = -LNG_MEXICO. */
        const giroFinal = -LNG_MEXICO;
        let giroActual = reducir ? giroFinal : giroFinal - GIRO_ENTRADA;

        const medir = () => {
            const r = contenedor.getBoundingClientRect();
            const nuevo = Math.round(r.width);
            const nuevoDpr = Math.min(window.devicePixelRatio || 1, 2);
            if (nuevo <= 0 || (nuevo === ancho && nuevoDpr === dpr)) return false;
            ancho = nuevo;
            dpr = nuevoDpr;
            canvas.width = ancho * dpr;
            canvas.height = ancho * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return true;
        };

        /** Proyecta una nube con el giro dado: una sola pasada; guarda x, y y el tono (1..tonos, 0 si no se ve). */
        const proyectar = (nube: Nube, giro: number, c: number, radio: number, tonos: number) => {
            const cg = Math.cos(giro);
            const sg = Math.sin(giro);
            const ci = Math.cos(INCLINACION);
            const si = Math.sin(INCLINACION);
            for (let i = 0; i < nube.n; i++) {
                const sl = nube.sinLng[i] * cg + nube.cosLng[i] * sg; // sin(lng + giro)
                const cl = nube.cosLng[i] * cg - nube.sinLng[i] * sg; // cos(lng + giro)
                const z0 = nube.cosLat[i] * cl;
                const y0 = nube.sinLat[i];
                const z = y0 * si + z0 * ci;
                if (z <= 0) {
                    nube.tono[i] = 0;
                    continue;
                }
                nube.x[i] = c + nube.cosLat[i] * sl * radio;
                nube.y[i] = c - (y0 * ci - z0 * si) * radio;
                nube.tono[i] = Math.min(tonos, Math.floor(z * tonos) + 1);
            }
        };

        /** Pinta una nube ya proyectada: un color por tono y un fillRect por punto. */
        const pintar = (nube: Nube, tamano: number, rgb: string, alfaMin: number, alfaMax: number, tonos: number) => {
            const medio = tamano / 2;
            for (let t = 1; t <= tonos; t++) {
                ctx.fillStyle = `rgba(${rgb}, ${(alfaMin + ((alfaMax - alfaMin) * (t - 0.5)) / tonos).toFixed(3)})`;
                for (let i = 0; i < nube.n; i++) {
                    if (nube.tono[i] === t) ctx.fillRect(nube.x[i] - medio, nube.y[i] - medio, tamano, tamano);
                }
            }
        };

        const dibujar = (giro: number) => {
            giroActual = giro;
            if (!ancho) return;
            const c = ancho / 2;
            const radio = ancho * RADIO;
            ctx.clearRect(0, 0, ancho, ancho);

            // El borde de la esfera, muy tenue.
            ctx.strokeStyle = `rgba(${BRONCE}, 0.18)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(c, c, radio, 0, Math.PI * 2);
            ctx.stroke();

            proyectar(mar, giro, c, radio, 2);
            pintar(mar, 1.2, CREMA, 0.04, 0.12, 2);
            if (tierra) {
                proyectar(tierra, giro, c, radio, 4);
                pintar(tierra, 1.7, CREMA, 0.16, 0.62, 4);
            }
            if (activos) {
                proyectar(activos, giro, c, radio, 3);
                pintar(activos, 2.3, BRONCE, 0.55, 1, 3);
            }
        };

        /** Al terminar la entrada: México de frente y, si hay tierra y movimiento, el anillo. */
        const terminar = (conAnillo: boolean) => {
            terminada = true;
            if (cuadro) cancelAnimationFrame(cuadro);
            cuadro = 0;
            dibujar(giroFinal);
            if (conAnillo && !reducir && !cancelado) setAnillo(true);
        };

        /* El ciclo solo vive durante la entrada; después el lienzo queda quieto. Si se pausa
           (fuera de pantalla o pestaña oculta), al volver sigue desde donde iba. */
        const ciclo = (t: number) => {
            cuadro = 0;
            if (cancelado || terminada) return;
            if (!aLaVista || document.hidden) {
                inicio = 0;
                return;
            }
            if (t - ultimoDibujo >= MS_POR_CUADRO - 1) {
                ultimoDibujo = t;
                if (!inicio) inicio = t - progreso * MS_ENTRADA;
                progreso = Math.min(1, (t - inicio) / MS_ENTRADA);
                if (progreso >= 1) {
                    terminar(true);
                    return;
                }
                dibujar(giroFinal - GIRO_ENTRADA * (1 - facil(progreso)));
            }
            cuadro = requestAnimationFrame(ciclo);
        };

        const arrancar = () => {
            if (cuadro || cancelado || terminada || !datosListos || !aLaVista || document.hidden) return;
            inicio = 0;
            cuadro = requestAnimationFrame(ciclo);
        };

        const pedirDatos = () => {
            if (pedido) return;
            pedido = true;
            fetch(assetPath("/globo-puntos.json"))
                .then((r) => (r.ok ? r.json() : null))
                .then((d: unknown) => {
                    if (cancelado) return;
                    if (!datosValidos(d)) throw new Error("globo-puntos.json sin el formato esperado");
                    tierra = nubeDe(d.tierra);
                    activos = nubeDe(d.activos);
                    datosListos = true;
                    if (!cuadro) dibujar(giroActual);
                    arrancar();
                })
                .catch(() => {
                    /* Sin los puntos de tierra no hay giro ni anillo: la esfera del mar, quieta y de
                       frente. El texto sigue diciendo dónde trabajamos. */
                    if (!cancelado && !terminada) terminar(false);
                });
        };

        medir();
        const medida = new ResizeObserver(() => {
            if (medir() && !cuadro) dibujar(giroActual);
        });
        medida.observe(contenedor);

        /* Si cambia la densidad de pixeles sin cambiar el tamaño (zoom del navegador u otro
           monitor), ResizeObserver no avisa y el globo quieto se vería borroso. */
        let densidad: MediaQueryList | null = null;
        const alCambiarDensidad = () => {
            densidad?.removeEventListener("change", alCambiarDensidad);
            if (cancelado) return;
            if (medir() && !cuadro) dibujar(giroActual);
            densidad = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
            densidad.addEventListener("change", alCambiarDensidad);
        };
        densidad = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
        densidad.addEventListener("change", alCambiarDensidad);

        /* Los datos se piden antes de que el globo entre (600 px antes). El giro empieza con el
           40 % a la vista: la figura que lo envuelve aparece (fundido) desde el 30 %, así el giro
           no corre mientras aún es invisible. Se lee la última entrada de cada aviso. */
        const cerca = new IntersectionObserver(
            (entradas) => entradas[entradas.length - 1].isIntersecting && pedirDatos(),
            { rootMargin: "600px 0px" },
        );
        cerca.observe(contenedor);
        const vista = new IntersectionObserver(
            (entradas) => {
                aLaVista = entradas[entradas.length - 1].isIntersecting;
                if (aLaVista) arrancar();
            },
            { threshold: 0.4 },
        );
        vista.observe(contenedor);

        const alCambiarPestana = () => {
            if (!document.hidden) arrancar();
        };
        document.addEventListener("visibilitychange", alCambiarPestana);

        // Mientras no entra: la esfera del mar, ya girada para la entrada (o de frente, quieta).
        dibujar(giroActual);

        return () => {
            cancelado = true;
            if (cuadro) cancelAnimationFrame(cuadro);
            medida.disconnect();
            cerca.disconnect();
            vista.disconnect();
            densidad?.removeEventListener("change", alCambiarDensidad);
            document.removeEventListener("visibilitychange", alCambiarPestana);
        };
    }, [reducir]);

    return (
        <div ref={caja} className={`relative aspect-square ${className}`}>
            <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            {/* El anillo sobre México: CSS en vez de lienzo, así el globo no se redibuja. Late tres
                veces y se queda quieto: el sitio no lleva bucles infinitos (02_lenguaje_visual.md)
                y así no hace falta un botón para detenerlo (WCAG 2.2.2). */}
            {anillo && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 motion-reduce:hidden"
                    style={{ left: "50%", top: `${MEXICO_ARRIBA_PCT}%` }}
                >
                    <span
                        className="absolute inset-0 animate-ping rounded-full border border-[#c39767]/60"
                        style={{ animationDuration: "3.4s", animationIterationCount: 3 }}
                    />
                </span>
            )}
        </div>
    );
}
