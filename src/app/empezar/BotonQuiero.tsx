"use client";

/* ══════════════════════════════════════════════════════════════════════
   BotonQuiero — "Quiero BitacorIA para mí / mi equipo"
   ──────────────────────────────────────────────────────────────────────
   JC, 2026-12-30: el botón principal de /empezar, con "una animación elegante al pasar
   el cursor sobre él y que el usuario quiera dar clic".

   - Desde donde entra el cursor se abre una onda de puntos que se funde en bronce
     (onda.ts); al salir, se cierra hacia ahí. El texto va siempre encima, en tinta.
   - El botón sube 2 px y sigue al cursor hasta 4 px; la flecha avanza y la sombra se alarga.
   - Con teclado la onda sale del centro. Con el dedo sale de donde se toca, y el enlace
     navega normal: nada lo hace esperar.
   - Con "reducir movimiento" solo cambia de color.
   - Es un enlace de verdad: sin JavaScript también lleva al registro.
   Solo pide cuadros mientras algo se mueve. La sombra y la flecha son la excepción a la
   regla de botones del 2026-11-13 (docs/DECISIONES.md, 2026-12-30).
   ══════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { ArrowRight } from "lucide-react";
import { registerUrl } from "@/lib/appUrl";
import { ABRIR, RADIO_LLENO, avanzar, crearOnda, mover, type Meta } from "./onda";

const BRONCE = "#c39767";
const BRONCE_CLARO = "#e8b97a";

/** Cuánto sigue el botón al cursor, en px, y cuánto sube. */
const IMAN = { x: 4, y: 2 } as const;
const ALZA = 2;
/** Qué tan pronto alcanza al cursor (ms): en ese tiempo recorre dos tercios de lo que le falta. */
const INERCIA = 90;
/** Cuando lo llama el video: lo que se queda abierta la onda antes de cerrarse sola (ms). */
const PAUSA_LLAMADO = 160;
/** Después de un toque el enlace ya está navegando; si no pasó nada, se cierra (ms). */
const ESPERA_TOQUE = 1200;

const pideCalma = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Safari viejo no conoce :focus-visible y truena al preguntar: ahí cuenta cualquier foco. */
function focoVisible(el: HTMLElement): boolean {
    try {
        return el.matches(":focus-visible");
    } catch {
        return true;
    }
}

/** Dónde va el puntero dentro del enlace (que no se mueve; lo que se mueve es su cuerpo). */
function lugarDe(e: PointerEvent<HTMLElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - caja.left, y: e.clientY - caja.top, ancho: caja.width, alto: caja.height };
}

interface Motor {
    /** Abre la onda desde (x, y), o la cierra hacia ahí. */
    onda: (meta: Meta, x: number, y: number) => void;
    /** A dónde se recarga el botón, en px. */
    jalar: (x: number, y: number) => void;
    /** Todo en reposo, sin animar. */
    reposo: () => void;
}

export default function BotonQuiero({ llamado = 0, className = "" }: { llamado?: number; className?: string }) {
    const cuerpoRef = useRef<HTMLSpanElement>(null);
    const lienzoRef = useRef<HTMLCanvasElement>(null);
    const motor = useRef<Motor | null>(null);
    const reloj = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const dentro = useRef(false);
    const enfocado = useRef(false);
    const [activo, setActivo] = useState(false);

    /* El lienzo y el imán, fuera de React: un solo ciclo que se apaga al terminar. */
    useEffect(() => {
        const cuerpo = cuerpoRef.current;
        const lienzo = lienzoRef.current;
        const ctx = lienzo?.getContext("2d");
        if (!cuerpo || !lienzo || !ctx) return;

        let onda = crearOnda(0, 0);
        let enOnda = false;
        let densidad = 0;
        let relleno: CanvasGradient | null = null;
        let cuadro = 0;
        let antes = 0;
        const lugar = { x: 0, y: 0, metaX: 0, metaY: 0 };

        const dibujar = () => {
            ctx.clearRect(0, 0, onda.ancho, onda.alto);
            ctx.fillStyle = relleno ?? BRONCE;
            if (!enOnda) {
                if (onda.meta === 1) ctx.fillRect(0, 0, onda.ancho, onda.alto);
                return;
            }
            ctx.beginPath();
            for (let i = 0; i < onda.n; i++) {
                const r = onda.nivel[i] * RADIO_LLENO;
                if (r < 0.2) continue;
                ctx.moveTo(onda.x[i] + r, onda.y[i]);
                ctx.arc(onda.x[i], onda.y[i], r, 0, Math.PI * 2);
            }
            ctx.fill();
        };

        /** El lienzo, al tamaño del botón y a la densidad de la pantalla (hasta 2). */
        const medir = () => {
            const ancho = cuerpo.offsetWidth;
            const alto = cuerpo.offsetHeight;
            const nueva = Math.min(window.devicePixelRatio || 1, 2);
            if (!ancho || !alto) return;
            if (ancho === onda.ancho && alto === onda.alto && nueva === densidad) return;
            densidad = nueva;
            lienzo.width = Math.round(ancho * densidad);
            lienzo.height = Math.round(alto * densidad);
            ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
            relleno = ctx.createLinearGradient(0, alto, ancho, 0);
            relleno.addColorStop(0, BRONCE);
            relleno.addColorStop(1, BRONCE_CLARO);
            // Si cambia de tamaño a media onda, queda como iba a terminar.
            onda = crearOnda(ancho, alto, onda.meta);
            enOnda = false;
            dibujar();
        };

        const ciclo = (ahora: number) => {
            cuadro = 0;
            if (enOnda) {
                enOnda = avanzar(onda, ahora);
                dibujar();
            }
            const falta = 1 - Math.exp(-Math.max(0, ahora - antes) / INERCIA);
            antes = ahora;
            lugar.x += (lugar.metaX - lugar.x) * falta;
            lugar.y += (lugar.metaY - lugar.y) * falta;
            const llego = Math.abs(lugar.metaX - lugar.x) < 0.05 && Math.abs(lugar.metaY - lugar.y) < 0.05;
            if (llego) {
                lugar.x = lugar.metaX;
                lugar.y = lugar.metaY;
            }
            cuerpo.style.transform =
                lugar.x || lugar.y ? `translate3d(${lugar.x.toFixed(2)}px, ${lugar.y.toFixed(2)}px, 0)` : "";
            if (enOnda || !llego) cuadro = requestAnimationFrame(ciclo);
        };

        /** El pixel entero de la pantalla más cercano: ahí se detiene, y la letra queda nítida. */
        const entero = (v: number) => Math.round(v * (densidad || 1)) / (densidad || 1);

        const andar = () => {
            if (cuadro) return;
            antes = performance.now();
            cuadro = requestAnimationFrame(ciclo);
        };

        motor.current = {
            onda: (meta, x, y) => {
                medir();
                if (onda.meta === meta) return;
                mover(onda, meta, x, y, performance.now());
                enOnda = true;
                andar();
            },
            jalar: (x, y) => {
                lugar.metaX = entero(x);
                lugar.metaY = entero(y);
                andar();
            },
            reposo: () => {
                if (cuadro) cancelAnimationFrame(cuadro);
                cuadro = 0;
                enOnda = false;
                onda = crearOnda(onda.ancho, onda.alto);
                dibujar();
                lugar.x = lugar.y = lugar.metaX = lugar.metaY = 0;
                cuerpo.style.transform = "";
            },
        };

        medir();
        // Safari anterior al 13.1 no lo trae, y al llamarlo tumbaría la página: ahí basta la ventana.
        const medida = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
        if (medida) medida.observe(cuerpo);
        else window.addEventListener("resize", medir);
        return () => {
            medida?.disconnect();
            window.removeEventListener("resize", medir);
            if (cuadro) cancelAnimationFrame(cuadro);
            motor.current = null;
        };
    }, []);

    const encender = useCallback((x: number, y: number) => {
        clearTimeout(reloj.current);
        setActivo(true);
        if (pideCalma()) return;
        motor.current?.onda(1, x, y);
        motor.current?.jalar(0, -ALZA);
    }, []);

    const apagar = useCallback((x: number, y: number) => {
        clearTimeout(reloj.current);
        setActivo(false);
        motor.current?.onda(0, x, y);
        motor.current?.jalar(0, 0);
    }, []);

    /* Con "atrás" el navegador puede devolver la página tal como quedó, con el botón encendido. */
    useEffect(() => {
        const alVolver = (e: PageTransitionEvent) => {
            if (!e.persisted) return;
            clearTimeout(reloj.current);
            dentro.current = false;
            enfocado.current = false;
            setActivo(false);
            motor.current?.reposo();
        };
        window.addEventListener("pageshow", alVolver);
        return () => {
            window.removeEventListener("pageshow", alVolver);
            clearTimeout(reloj.current);
        };
    }, []);

    /* El video lo llama: una onda cruza el botón y se cierra en la flecha. Si la persona ya
       está en él, la onda ya está abierta y no hace falta. */
    const ultimoLlamado = useRef(llamado);
    useEffect(() => {
        if (llamado === ultimoLlamado.current) return;
        ultimoLlamado.current = llamado;
        const cuerpo = cuerpoRef.current;
        if (!cuerpo || dentro.current || enfocado.current) return;
        const { offsetWidth: ancho, offsetHeight: alto } = cuerpo;
        encender(0, alto / 2);
        reloj.current = setTimeout(() => apagar(ancho, alto / 2), ABRIR.viaje + ABRIR.punto + PAUSA_LLAMADO);
    }, [llamado, encender, apagar]);

    /* ── Cursor (y lápiz): entra, se mueve y sale ── */
    const alEntrar = (e: PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType === "touch") return;
        dentro.current = true;
        const { x, y } = lugarDe(e);
        encender(x, y);
    };
    const alMover = (e: PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType === "touch" || pideCalma()) return;
        const { x, y, ancho, alto } = lugarDe(e);
        const lado = (v: number) => Math.min(1, Math.max(-1, v));
        motor.current?.jalar(IMAN.x * lado((2 * x) / ancho - 1), IMAN.y * lado((2 * y) / alto - 1) - ALZA);
    };
    const alSalir = (e: PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType === "touch") return;
        dentro.current = false;
        const { x, y } = lugarDe(e);
        if (enfocado.current) motor.current?.jalar(0, -ALZA);
        else apagar(x, y);
    };

    /* ── Dedo: la onda sale al tocar; si el toque era para deslizar, se cierra ── */
    const alTocar = (e: PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== "touch") return;
        const { x, y } = lugarDe(e);
        encender(x, y);
    };
    const alSoltar = (e: PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== "touch") return;
        const { x, y } = lugarDe(e);
        clearTimeout(reloj.current);
        reloj.current = setTimeout(() => apagar(x, y), e.type === "pointercancel" ? 0 : ESPERA_TOQUE);
    };

    /* ── Teclado: la onda sale del centro ── */
    const alEnfocar = (e: FocusEvent<HTMLAnchorElement>) => {
        if (!focoVisible(e.currentTarget)) return;
        enfocado.current = true;
        if (!dentro.current) encender(e.currentTarget.offsetWidth / 2, e.currentTarget.offsetHeight / 2);
    };
    const alDesenfocar = (e: FocusEvent<HTMLAnchorElement>) => {
        if (!enfocado.current) return;
        enfocado.current = false;
        if (!dentro.current) apagar(e.currentTarget.offsetWidth / 2, e.currentTarget.offsetHeight / 2);
    };

    return (
        <a
            href={registerUrl("draft")}
            rel="noopener"
            draggable={false}
            data-activo={activo}
            onPointerEnter={alEntrar}
            onPointerMove={alMover}
            onPointerLeave={alSalir}
            onPointerDown={alTocar}
            onPointerUp={alSoltar}
            onPointerCancel={alSoltar}
            onFocus={alEnfocar}
            onBlur={alDesenfocar}
            className={`group block w-full touch-manipulation rounded-[14px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8b97a]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0c0604] ${className}`}
        >
            <span
                ref={cuerpoRef}
                className="relative isolate flex min-h-[64px] w-full items-center justify-between gap-2 overflow-hidden rounded-[14px] bg-[#f5f0e8] pl-4 pr-3 text-[#1a120c] shadow-[0_10px_30px_-10px_rgba(195,151,103,0.38)] transition-[box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-safe:group-data-[activo=true]:shadow-[0_24px_56px_-14px_rgba(195,151,103,0.62)] motion-reduce:group-data-[activo=true]:bg-[#e8b97a] lg:min-h-[72px] lg:gap-3 lg:pl-6 lg:pr-3.5"
            >
                <canvas
                    ref={lienzoRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full motion-reduce:hidden"
                />
                {/* El texto mide 17.1 veces su letra: con estas cuentas cabe en un renglón desde
                    un teléfono de 320 px (12 px de letra) y llega a 20 px en computadora. */}
                <span className="relative min-w-0 text-[length:clamp(12px,calc((100vw-106px)/17.3),19px)] font-semibold leading-tight lg:text-[length:clamp(14px,calc((40vw-158px)/17.3),20px)]">
                    Quiero BitacorIA para mí / mi equipo
                </span>
                <span
                    aria-hidden="true"
                    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1a120c] text-[#f5f0e8] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-data-[activo=true]:scale-[1.08] lg:h-11 lg:w-11"
                >
                    <ArrowRight
                        strokeWidth={2.25}
                        className="h-[18px] w-[18px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-data-[activo=true]:translate-x-1 lg:h-5 lg:w-5"
                    />
                </span>
            </span>
        </a>
    );
}
