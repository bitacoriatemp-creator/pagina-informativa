"use client";

/* ══════════════════════════════════════════════════════════════════════
   VideoVsl — el video de /empezar, donde Juan Carlos cuenta qué hace BitacorIA
   ──────────────────────────────────────────────────────────────────────
   Parte del video de bienvenida (2026-12-23) y de la regla de JC para los videos de la
   página: corren solos, mudos y sin nada encima de la imagen.

   - Mudo es solo la muestra: el PRIMER clic lo pone desde el principio y con voz. Después
     cada clic lo pausa o lo sigue. No se repite: se queda en el último cuadro.
   - Los controles van DEBAJO, fuera de la imagen: mudo, el aviso de que se puede escuchar;
     con voz, pausa, avance, tiempo y pantalla completa.
   - Sin pista de subtítulos: lo que dice ya va escrito en grande dentro del video, también
     en la muestra muda. Si un día se pone un video sin letras, hay que darle los suyos.
   - Con "reducir movimiento" o ahorro de datos espera el clic. Si el archivo no llega, se
     queda la portada. Con la pestaña oculta se pausa.
   ══════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { Maximize, Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { assetPath } from "@/lib/assetPath";

/* Llevan versión en el nombre (regla del 2026-10-29): al cambiar el video o su portada se les
   sube la versión (v2, v3…) y se vuelve a medir SEGUNDO_BOTON en Empezar. */
const VIDEO = assetPath("/videos/vsl-bitacoria-v1.mp4");
const PORTADA = assetPath("/videos/vsl-bitacoria-poster-v1.jpg");

/** Lo que avanzan las flechas del teclado en la barra, en segundos. */
const SALTO = 5;
const SALTOS: Record<string, number> = { ArrowRight: SALTO, ArrowUp: SALTO, ArrowLeft: -SALTO, ArrowDown: -SALTO };

/* El Safari del iPhone no tiene requestFullscreen: su pantalla completa es la del
   reproductor del propio <video>, y el tipo del DOM no la declara. */
type VideoConPantallaCompletaIOS = HTMLVideoElement & {
    webkitEnterFullscreen?: () => void;
    webkitExitFullscreen?: () => void;
    webkitDisplayingFullscreen?: boolean;
};

/** El equipo pide menos movimiento o ahorrar datos: el video espera un clic. */
const pideCalma = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Lo echa a andar. Si el navegador no lo deja, se queda como está y espera el clic. */
const reproducir = (v: HTMLVideoElement) => {
    v.play().catch(() => {});
};

/** 42 -> "0:42", 178.7 -> "2:58". */
function minutos(segundos: number): string {
    const s = Math.floor(segundos);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const BOTON_ICONO =
    "relative z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#f5f0e8]/80 transition-colors duration-200 hover:text-[#f5f0e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/70";
const BOTON_TEXTO =
    "group -ml-2 flex h-11 items-center gap-2.5 rounded-lg pl-2 pr-3 text-left text-[13px] text-[#f5f0e8]/70 transition-colors duration-200 hover:text-[#f5f0e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/70";

interface Props {
    /** El segundo en que va, unas cuatro veces por segundo. */
    onTiempo?: (segundos: number) => void;
    /** Llegó al final. */
    onTermina?: () => void;
    className?: string;
}

export default function VideoVsl({ onTiempo, onTermina, className = "" }: Props) {
    /* `conVoz`: ya dieron el primer clic. Hasta entonces corre la muestra, muda. */
    const [conVoz, setConVoz] = useState(false);
    const [corriendo, setCorriendo] = useState(false);
    const [termino, setTermino] = useState(false);
    const [fallo, setFallo] = useState(false);
    const [tiempo, setTiempo] = useState(0);
    const [duracion, setDuracion] = useState(0);

    const videoRef = useRef<HTMLVideoElement>(null);
    const cajaRef = useRef<HTMLDivElement>(null);
    const vozRef = useRef(false);
    const aLaVista = useRef(false);

    /** Que siga corriendo: la muestra, solo si se ve y no ha terminado; con voz, aunque la
        persona ya haya bajado. El archivo no se pide hasta que de verdad va a correr. */
    const seguir = useCallback(() => {
        const v = videoRef.current;
        if (!v || document.visibilityState !== "visible") return;
        if (!vozRef.current && (!aLaVista.current || v.ended || pideCalma())) return;
        if (!v.getAttribute("src")) v.src = VIDEO;
        reproducir(v);
    }, []);

    useEffect(() => {
        const v = videoRef.current;
        const caja = cajaRef.current;
        if (!v || !caja) return;

        // React no siempre refleja `muted` a tiempo; sin él, el navegador no lo deja empezar.
        v.muted = true;

        const vista = new IntersectionObserver(
            (entradas) => {
                aLaVista.current = entradas[entradas.length - 1].isIntersecting;
                if (vozRef.current) return;
                if (aLaVista.current) seguir();
                else v.pause();
            },
            { threshold: 0.35 },
        );
        vista.observe(caja);

        /* Con la pestaña oculta no se queda hablando solo. Al volver sigue donde iba; si la
           persona lo había pausado, se queda en pausa. */
        let corria = false;
        const alCambiarPestana = () => {
            if (document.visibilityState === "visible") {
                if (corria || !vozRef.current) seguir();
                return;
            }
            corria = !v.paused;
            v.pause();
        };

        /* Al salir de la pantalla completa se le quitan los controles del navegador. */
        const alSalirDePantalla = () => {
            if (document.fullscreenElement !== v) v.controls = false;
        };

        document.addEventListener("visibilitychange", alCambiarPestana);
        document.addEventListener("fullscreenchange", alSalirDePantalla);
        v.addEventListener("webkitendfullscreen", alSalirDePantalla);
        return () => {
            vista.disconnect();
            document.removeEventListener("visibilitychange", alCambiarPestana);
            document.removeEventListener("fullscreenchange", alSalirDePantalla);
            v.removeEventListener("webkitendfullscreen", alSalirDePantalla);
        };
    }, [seguir]);

    /** El clic en el video y el botón de abajo hacen lo mismo. Todo va dentro del clic: sin
        ese gesto el navegador no deja que suene. */
    const alPulsar = () => {
        const v = videoRef.current;
        if (!v) return;
        const primera = !vozRef.current;
        if (!primera && !v.paused && !v.ended && !v.error) {
            v.pause();
            return;
        }
        const donde = primera ? 0 : v.currentTime;
        if (!v.getAttribute("src")) v.src = VIDEO;
        // No llegó el archivo, o se cortó a la mitad: se vuelve a pedir.
        if (v.error) v.load();
        if (primera || v.currentTime !== donde) v.currentTime = donde;
        v.muted = false;
        vozRef.current = true;
        setFallo(false);
        setConVoz(true);
        reproducir(v);
    };

    const irA = (segundos: number) => {
        const v = videoRef.current;
        if (!v || !duracion) return;
        const t = Math.min(duracion, Math.max(0, segundos));
        v.currentTime = t;
        setTiempo(t);
    };

    const alTeclear = (e: KeyboardEvent<HTMLInputElement>) => {
        const salto = SALTOS[e.key];
        if (!salto) return;
        e.preventDefault();
        irA(tiempo + salto);
    };

    const alTerminar = () => {
        const v = videoRef.current as VideoConPantallaCompletaIOS | null;
        setTermino(true);
        // En pantalla completa no se ve el botón que sigue: se sale para tenerlo enfrente.
        if (v && document.fullscreenElement === v) document.exitFullscreen().catch(() => {});
        else if (v?.webkitDisplayingFullscreen) v.webkitExitFullscreen?.();
        onTermina?.();
    };

    const verEnPantallaCompleta = () => {
        const v = videoRef.current as VideoConPantallaCompletaIOS | null;
        if (!v) return;
        // Los controles van ANTES de pedirla: Chrome no se los pone a un video que entra sin ellos.
        v.controls = true;
        const sinControles = () => {
            v.controls = false;
        };
        try {
            if (typeof v.requestFullscreen === "function") Promise.resolve(v.requestFullscreen()).catch(sinControles);
            else if (typeof v.webkitEnterFullscreen === "function") v.webkitEnterFullscreen();
            else sinControles();
        } catch {
            sinControles();
        }
    };

    const conControles = conVoz && !fallo;
    const aviso = fallo ? "El video no cargó. Toca para intentarlo de nuevo" : "Toca el video para escucharlo";
    const accion = termino ? "Ver el video de nuevo" : corriendo ? "Pausar el video" : "Seguir viendo el video";
    const Icono = termino ? RotateCcw : corriendo ? Pause : Play;
    const avance = duracion ? Math.min(100, (tiempo / duracion) * 100) : 0;

    return (
        <div className={className}>
            <div
                ref={cajaRef}
                className="relative isolate aspect-video w-full overflow-hidden rounded-xl border border-[#f5f0e8]/10 bg-[#120b07] shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
            >
                {/* La portada va detrás: se ve hasta que hay video, y se queda si no llega. */}
                <Image src={PORTADA} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                <video
                    ref={videoRef}
                    playsInline
                    preload="none"
                    disableRemotePlayback
                    disablePictureInPicture
                    aria-label="Juan Carlos explica qué hace BitacorIA, en video"
                    onPlay={() => {
                        setCorriendo(true);
                        setTermino(false);
                    }}
                    onPause={() => setCorriendo(false)}
                    onDurationChange={(e) => {
                        const d = e.currentTarget.duration;
                        setDuracion(Number.isFinite(d) ? d : 0);
                    }}
                    onTimeUpdate={(e) => {
                        const t = e.currentTarget.currentTime;
                        if (vozRef.current) setTiempo(t);
                        onTiempo?.(t);
                    }}
                    onSeeking={(e) => {
                        if (!e.currentTarget.ended) setTermino(false);
                    }}
                    onEnded={alTerminar}
                    onError={() => {
                        setCorriendo(false);
                        setFallo(true);
                    }}
                    className="absolute inset-0 h-full w-full object-cover [&:fullscreen]:object-contain"
                />
                {/* Toda la imagen es el botón, sin nada dibujado encima; así tampoco salen los que
                    algunos navegadores le ponen a un video. Con teclado se usa el de abajo. */}
                <button
                    type="button"
                    tabIndex={-1}
                    onClick={alPulsar}
                    aria-label={conControles ? accion : "Ver el video desde el principio, con sonido"}
                    className="absolute inset-0 h-full w-full cursor-pointer focus:outline-none"
                />
            </div>

            {/* La franja. El primer botón es el mismo en los dos casos: al pasar de mudo a con voz
                no se pierde el foco del teclado, y su icono no cambia de lugar. */}
            <div className="flex h-11 items-center">
                <button
                    type="button"
                    onClick={alPulsar}
                    aria-label={conControles ? accion : undefined}
                    className={conControles ? `${BOTON_ICONO} -ml-[13px]` : BOTON_TEXTO}
                >
                    {conControles ? (
                        <Icono size={18} strokeWidth={2} aria-hidden="true" />
                    ) : (
                        <>
                            <Volume2
                                size={18}
                                strokeWidth={2}
                                aria-hidden="true"
                                className="shrink-0 text-[#c39767] transition-colors duration-200 group-hover:text-[#e8b97a]"
                            />
                            {aviso}
                        </>
                    )}
                </button>

                {conControles && (
                    <>
                        {/* La barra se dibuja aparte y el control de verdad va encima, invisible: se ve
                            igual en todos los navegadores. Mide 44 px más que la barra (22 por lado), lo
                            mismo que su agarre: así el punto queda justo bajo el dedo. */}
                        <span className="relative ml-1.5 flex h-11 min-w-0 flex-1 items-center">
                            <input
                                type="range"
                                min={0}
                                max={duracion || 1}
                                step={0.1}
                                value={Math.min(tiempo, duracion || 1)}
                                onChange={(e) => irA(Number(e.target.value))}
                                onKeyDown={alTeclear}
                                aria-label="Avance del video"
                                aria-valuetext={`${minutos(tiempo)} de ${minutos(duracion)}`}
                                className="peer absolute -left-[22px] top-0 z-10 m-0 h-full w-[calc(100%+44px)] cursor-pointer appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-11 [&::-moz-range-thumb]:w-11 [&::-webkit-slider-thumb]:h-11 [&::-webkit-slider-thumb]:w-11 [&::-webkit-slider-thumb]:appearance-none"
                            />
                            <span
                                aria-hidden="true"
                                className="block h-[3px] w-full overflow-hidden rounded-full bg-[#f5f0e8]/20 peer-focus-visible:ring-2 peer-focus-visible:ring-[#c39767]/70 peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-[#0c0604]"
                            >
                                <span className="block h-full bg-[#c39767]" style={{ width: `${avance}%` }} />
                            </span>
                            <span
                                aria-hidden="true"
                                className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-[#e8b97a]"
                                style={{ left: `${avance}%` }}
                            />
                        </span>
                        {/* En monoespaciada: las cifras de Kumbh miden distinto y la barra brincaría cada segundo. */}
                        <span className="ml-4 shrink-0 whitespace-nowrap font-mono text-[12px] text-[#f5f0e8]/60">
                            {minutos(tiempo)} / {minutos(duracion)}
                        </span>
                    </>
                )}

                {conControles && (
                    <button
                        type="button"
                        onClick={verEnPantallaCompleta}
                        aria-label="Ver el video en pantalla completa"
                        className={`${BOTON_ICONO} -mr-[13px] ml-0.5`}
                    >
                        <Maximize size={17} strokeWidth={2} aria-hidden="true" />
                    </button>
                )}
            </div>
        </div>
    );
}
