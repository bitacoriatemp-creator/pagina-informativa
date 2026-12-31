"use client";

/* ══════════════════════════════════════════════════════════════════════
   Empezar — el paso entre la portada y el registro
   ──────────────────────────────────────────────────────────────────────
   JC, 2026-12-30: "deja solo 1 que diga «empezar ahora», luego dirígelos al VSL y a un lado,
   a la izquierda del video, el botón «quiero BitacorIA para mí / mi equipo». Ese botón debe
   ser el principal, y medio escondidos los botones de entrar con Google o entrar con correo".

   - Un solo botón relleno: BotonQuiero, que abre el registro de la app con el plan gratis.
   - "Entrar con…" es para quien ya tiene cuenta: letra chica, sin relleno ni contorno, pero
     con 44 px para el dedo y foco visible. Es el único lugar del sitio que enlaza al inicio
     de sesión (lo vigila sinInicioDeSesion.test.ts).
   - "Agenda una llamada", igual de discreta, abre WhatsApp: el video lo ofrece al final a quien
     todavía no se decide.
   - En computadora todo cabe sin bajar: texto y botón a la izquierda, video a la derecha. En
     el teléfono van el titular, el video y, pegado a él, el botón; el párrafo no sale ahí
     para que el botón se vea sin bajar.
   Sin menú ni pie, como /registro. Entra con CSS y no con framer-motion: así el botón se ve
   aunque el JavaScript tarde o no llegue.
   ══════════════════════════════════════════════════════════════════════ */

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import GoogleG from "@/components/ui/GoogleG";
import { googleLoginUrl, loginUrl } from "@/lib/appUrl";
import { assetPath } from "@/lib/assetPath";
import { llamadaUrl } from "@/lib/whatsapp";
import BotonQuiero from "./BotonQuiero";
import VideoVsl from "./VideoVsl";

/** En qué segundo del video Juan Carlos dice que le des clic al botón: ahí el botón llama con
    una onda. Medido en la v1; si cambia el video, se vuelve a medir. */
const SEGUNDO_BOTON = 153.2;

/* Puntos de 28 en 28 px, casi invisibles, que se desvanecen hacia los bordes. */
const REJILLA = {
    backgroundImage: "radial-gradient(rgba(195,151,103,0.08) 1px, transparent 1.4px)",
    backgroundSize: "28px 28px",
    maskImage: "radial-gradient(ellipse 80% 75% at 50% 45%, #000 15%, transparent 78%)",
    WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 45%, #000 15%, transparent 78%)",
} as const;

const LUZ = "radial-gradient(closest-side, rgba(195,151,103,0.17) 0%, rgba(195,151,103,0.07) 50%, transparent 100%)";

const ENTRADA =
    "inline-flex min-h-[44px] items-center gap-2 rounded-lg text-[13px] text-[#f5f0e8]/60 underline-offset-4 transition-colors duration-200 hover:text-[#f5f0e8]/90 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/70";
const ENLACE_LEGAL =
    "rounded-sm underline decoration-[#f5f0e8]/25 underline-offset-4 transition-colors duration-200 hover:text-[#f5f0e8]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c39767]/70";

export default function Empezar() {
    const llamada = llamadaUrl();
    /* Cada vez que sube, el botón hace una onda. */
    const [llamado, setLlamado] = useState(0);
    const yaLlamo = useRef(false);

    /* Una sola vez por vuelta: si la persona regresa un tramo no se repite; si el video vuelve
       a empezar (el primer clic lo pone desde cero), sí. */
    const alAvanzar = (segundos: number) => {
        if (segundos < 1) yaLlamo.current = false;
        if (yaLlamo.current || segundos < SEGUNDO_BOTON) return;
        yaLlamo.current = true;
        setLlamado((n) => n + 1);
    };

    return (
        <div className="minh-100dvh relative flex flex-col overflow-x-clip bg-[#0c0604] text-[#f5f0e8]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={REJILLA} />

            {/* ── Cabecera: solo marca y salida, como en /registro. Mismos márgenes que el contenido ── */}
            <header className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between px-4 pt-3 sm:px-6 md:px-10 md:pt-5 lg:px-12">
                <Link href="/" aria-label="Ir al inicio" className="flex min-h-[44px] shrink-0 items-center transition-opacity hover:opacity-80">
                    <Image
                        src={assetPath("/images/logo_horizontal-removebg-preview.png")}
                        alt="BitacorIA"
                        width={500}
                        height={191}
                        priority
                        className="h-auto w-24 lg:w-28"
                        // En blanco, con el mismo filtro del logo de la portada (LogoMenu).
                        style={{ filter: "brightness(0) invert(1) sepia(1) saturate(0.3) hue-rotate(350deg) brightness(0.85)" }}
                    />
                </Link>
                <Link
                    href="/"
                    className="group flex min-h-[44px] items-center gap-2 text-[13px] text-white/50 transition-colors hover:text-white/80"
                >
                    <ArrowLeft
                        size={14}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:-translate-x-1"
                    />
                    Volver
                </Link>
            </header>

            {/* En el código van en el orden del teléfono: titular, video, botón. En lg el video pasa a
                la derecha y ocupa los dos renglones; texto y botón quedan juntos, centrados con él. */}
            <main className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-4 pb-5 pt-3 sm:px-6 sm:pt-6 md:px-10 lg:grid lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)] lg:content-center lg:gap-x-12 lg:px-12 lg:py-4 xl:gap-x-16">
                <div className="animate-fade-in relative z-10 sm:max-lg:text-center lg:col-start-1 lg:row-start-1 lg:self-end">
                    <p className="font-ui text-[12px] uppercase leading-4 tracking-[0.3em] text-[#c39767] lg:text-[13px]">
                        Empieza con una obra tuya
                    </p>
                    {/* Los dos renglones miden 12.3 y 12 veces su letra: con estas cuentas llenan la
                        columna sin partirse, del teléfono a la computadora. */}
                    <h1 className="mt-1.5 font-display text-[length:clamp(1.25rem,7.2vw,2.5rem)] font-extrabold uppercase leading-[1.08] tracking-tight lg:mt-3 lg:text-[length:clamp(1.5rem,calc((40vw-64px)/12.6),2.375rem)]">
                        <span className="block">Mira cómo funciona</span>{" "}
                        <span className="text-gradient block">y pruébala gratis.</span>
                    </h1>
                    <p className="mt-4 hidden max-w-md text-[15px] leading-relaxed text-[#f5f0e8]/60 sm:block sm:max-lg:mx-auto lg:text-[16px]">
                        Juan Carlos te cuenta en este video cómo llevar tu catálogo, tu bitácora y tu programa de
                        obra en un solo lugar.
                    </p>
                </div>

                {/* Lo ancho se limita por lo alto de la pantalla, para ver el video entero sin bajar. */}
                <div className="animate-fade-in relative mx-auto mt-4 w-full max-w-[calc((100svh-6rem)*16/9)] sm:mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-[calc((100svh-11rem)*16/9)] lg:self-center">
                    {/* La única luz de la página, detrás del video. */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-[16%] -inset-y-[28%]"
                        style={{ background: LUZ }}
                    />
                    <VideoVsl
                        className="relative"
                        onTiempo={alAvanzar}
                        onTermina={() => setLlamado((n) => n + 1)}
                    />
                </div>

                <div className="animate-fade-in relative z-10 mt-1 text-center sm:mx-auto sm:mt-5 sm:w-full sm:max-w-[460px] lg:col-start-1 lg:row-start-2 lg:mx-0 lg:mt-8 lg:max-w-none lg:self-start">
                    <BotonQuiero llamado={llamado} />
                    <p className="mt-3 text-[13px] leading-snug text-[#f5f0e8]/60">
                        <span className="inline-block">Completa tu registro para la prueba gratis.</span>{" "}
                        <span className="inline-block">No pedimos tarjeta.</span>
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 lg:mt-5">
                        <p className="text-[13px] leading-snug text-[#f5f0e8]/55">¿Ya tienes cuenta?</p>
                        <div className="flex items-center gap-x-5">
                            <a href={googleLoginUrl()} rel="noopener" className={ENTRADA}>
                                <GoogleG size={15} />
                                Entrar con Google
                            </a>
                            <a href={loginUrl()} rel="noopener" className={ENTRADA}>
                                <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
                                Entrar con correo
                            </a>
                        </div>
                    </div>
                    {/* Al final del video Juan Carlos dice "agenda una llamada": aquí está. */}
                    {llamada && (
                        <div className="flex flex-wrap items-center justify-center gap-x-5">
                            <p className="text-[13px] leading-snug text-[#f5f0e8]/55">¿Aún no te decides?</p>
                            <a href={llamada} target="_blank" rel="noopener noreferrer" className={ENTRADA}>
                                <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                                Agenda una llamada
                            </a>
                        </div>
                    )}
                </div>
            </main>

            {/* En otra pestaña, para no cortar el video. Sin pie en esta página, los textos se abren en
                el de la portada (?legal=…, lo lee FooterSection). */}
            <p className="text-balance relative z-10 px-6 pb-5 text-center text-[12px] leading-relaxed text-[#f5f0e8]/50">
                Al continuar, aceptas los{" "}
                <a href="/?legal=terms" target="_blank" rel="noopener noreferrer" className={ENLACE_LEGAL}>
                    Términos y Condiciones
                </a>{" "}
                y el{" "}
                <a href="/?legal=privacy" target="_blank" rel="noopener noreferrer" className={ENLACE_LEGAL}>
                    Aviso de Privacidad
                </a>
                .
            </p>
        </div>
    );
}
