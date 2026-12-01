"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Matter from "matter-js";
import { useReducedMotion } from "framer-motion";
import {
    Book,
    Calendar,
    Clock,
    DollarSign,
    FileJson,
    FileSpreadsheet,
    FileText,
    GanttChart,
    Hourglass,
    ImageIcon,
    MessageCircle,
    StickyNote,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import { ACENTO } from "./tokens";

/* ══════════════════════════════════════════════════════════════
   CaidaArchivos — la capa de íconos que caen detrás del título de
   "El problema" (JC 2026-11-30). Es la animación de la página vieja
   /el-problema (ProblemChaos), rehecha:

   - Cada ícono lleva el color del módulo que pone orden en esa cosa:
     costos y Excel en el verde de Smart Concepts, tiempos en el azul
     de Smart Calendar, fotos, mensajes y notas en el café de Smart
     Log (tokens.ts). Trazo fino, como los íconos del sitio.
   - Ligera: antes React volvía a pintar los íconos en cada cuadro y
     el motor nunca se detenía. Ahora cada ícono se mueve con su
     transform (sin pasar por React), el motor avanza en pasos fijos,
     deja dormir lo que ya cayó y el ciclo se apaga cuando todo está
     quieto, fuera de pantalla o con la pestaña oculta. El ratón empuja
     los íconos y los despierta.
   - El piso y las paredes son muy gruesos: al cambiar el tamaño de la
     ventana o girar el celular, los íconos se acomodan dentro y no se
     salen por el piso.
   - Con "reducir movimiento" no cae nada: el montón se calcula de una
     vez (hasta que todo se duerme) y sale ya quieto; se recalcula si
     cambia el tamaño.
   - Solo corre en el navegador: ProblemaCaos la carga aparte (dynamic,
     ssr:false), así el título y el texto salen en el HTML aunque este
     trozo no cargue. Toda la capa es decorativa (aria-hidden).
   ══════════════════════════════════════════════════════════════ */

const { Engine, Bodies, Body, Composite, Sleeping } = Matter;

interface TipoPieza {
    Icono: LucideIcon;
    color: string;
}

const GRUPOS: { color: string; iconos: LucideIcon[] }[] = [
    { color: ACENTO.concepts, iconos: [FileSpreadsheet, DollarSign, TrendingUp] },
    { color: ACENTO.calendar, iconos: [Calendar, Clock, Hourglass, GanttChart, FileJson] },
    { color: ACENTO.log, iconos: [ImageIcon, MessageCircle, FileText, StickyNote, Book] },
];
const TIPOS: TipoPieza[] = GRUPOS.flatMap((g) => g.iconos.map((Icono) => ({ Icono, color: g.color })));

/* 100 en computadora (antes 140): la caída de los primeros segundos coincide con la carga de la página. */
const TOTAL_ESCRITORIO = 100;
const TOTAL_CELULAR = 36;
const RADIO = 14;
const TAMANO = 28;
/** Cada cuánto nace un ícono mientras la sección está a la vista. */
const MS_POR_PIEZA = 25;
const RADIO_EMPUJE = 150;
const FUERZA_EMPUJE = 0.01;
/** Alto del piso sobre el borde inferior de la sección. */
const PISO = 24;
/**
 * Grosor del piso y de las paredes. Muy grueso a propósito: matter-js empuja
 * hacia el centro del cuerpo con el que choca, así que con paredes delgadas un
 * cambio grande de tamaño dejaba íconos del otro lado y caían sin fin.
 */
const GROSOR = 4000;
/** Paso fijo del motor (60 por segundo): con pasos variables los íconos rápidos atraviesan el piso. */
const PASO_MS = 1000 / 60;
/**
 * Tolerancia del paso fijo: los tiempos de requestAnimationFrame vienen
 * redondeados (16.6, 16.7…). Sin ella, en una pantalla de 60 Hz los cuadros
 * alternaban 1, 0 y 2 pasos y la caída se veía a tirones.
 */
const TOLERANCIA_MS = 1;
/** Sin nada que nazca ni empuje en este tiempo (a la vista), el ciclo se apaga aunque algo siga temblando. */
const MS_HASTA_APAGAR = 9000;
/** El montón quieto de "reducir movimiento": a lo más tantos pasos, y antes si todo se duerme. */
const PASOS_MAXIMOS_QUIETO = 480;

/* Azar con semilla: las mismas piezas en cada visita. */
function azar(semilla: number): number {
    const x = Math.sin(semilla * 9301 + 49297) * 49297;
    return x - Math.floor(x);
}

interface Pieza {
    tipo: TipoPieza;
    radio: number;
    /** Dónde nace, como fracción del ancho. */
    x: number;
    giro: number;
}

/** El mundo de la caída: el motor con su piso y sus paredes, y cómo acomodarlos a un tamaño nuevo. */
function crearMundo(ancho: number, alto: number) {
    const motor = Engine.create({ gravity: { x: 0, y: 1.5, scale: 0.001 }, enableSleeping: true });
    const piso = Bodies.rectangle(ancho / 2, alto - PISO + GROSOR / 2, GROSOR * 5, GROSOR, {
        isStatic: true,
        friction: 1,
        frictionStatic: 10,
    });
    const izquierda = Bodies.rectangle(-GROSOR / 2, alto / 2, GROSOR, GROSOR * 5, { isStatic: true, friction: 0.5 });
    const derecha = Bodies.rectangle(ancho + GROSOR / 2, alto / 2, GROSOR, GROSOR * 5, { isStatic: true, friction: 0.5 });
    Composite.add(motor.world, [piso, izquierda, derecha]);
    const acomodar = (nuevoAncho: number, nuevoAlto: number) => {
        Body.setPosition(piso, { x: nuevoAncho / 2, y: nuevoAlto - PISO + GROSOR / 2 });
        Body.setPosition(izquierda, { x: -GROSOR / 2, y: nuevoAlto / 2 });
        Body.setPosition(derecha, { x: nuevoAncho + GROSOR / 2, y: nuevoAlto / 2 });
    };
    return { motor, acomodar };
}

export default function CaidaArchivos() {
    const lienzo = useRef<HTMLDivElement>(null);
    const iconos = useRef<(HTMLSpanElement | null)[]>([]);
    const reducir = useReducedMotion() === true;

    /* Solo corre en el navegador (dynamic con ssr:false en ProblemaCaos). */
    const [total] = useState(() => (window.innerWidth < 768 ? TOTAL_CELULAR : TOTAL_ESCRITORIO));
    const piezas = useMemo<Pieza[]>(
        () =>
            Array.from({ length: total }, (_, i) => ({
                tipo: TIPOS[Math.floor(azar(i * 13 + 7) * TIPOS.length)],
                radio: RADIO + (azar(i * 23) - 0.5) * 4,
                x: 0.06 + azar(i * 37) * 0.88,
                giro: (azar(i * 41) - 0.5) * 0.2,
            })),
        [total],
    );

    useEffect(() => {
        const caja = lienzo.current;
        const seccion = caja?.parentElement;
        if (!caja || !seccion) return;
        let ancho = caja.clientWidth;
        let alto = caja.clientHeight;

        const pintar = (i: number, cuerpo: Matter.Body) => {
            const el = iconos.current[i];
            if (!el) return;
            el.style.transform = `translate3d(${cuerpo.position.x - TAMANO / 2}px, ${cuerpo.position.y - TAMANO / 2}px, 0) rotate(${cuerpo.angle}rad)`;
        };
        const cuerpoDe = (i: number, x: number, y: number) => {
            const p = piezas[i];
            const cuerpo = Bodies.circle(x, y, p.radio, {
                restitution: 0.2,
                friction: 0.9,
                frictionStatic: 10,
                frictionAir: 0.02,
                density: 0.005,
            });
            Body.setAngularVelocity(cuerpo, p.giro);
            return cuerpo;
        };

        /* ── Con "reducir movimiento": el montón ya quieto, calculado de una vez ── */
        if (reducir) {
            let mundo: ReturnType<typeof crearMundo> | null = null;
            const amontonar = () => {
                if (mundo) {
                    Composite.clear(mundo.motor.world, false);
                    Engine.clear(mundo.motor);
                }
                mundo = crearMundo(ancho, alto);
                const cuerpos = piezas.map((p, i) => cuerpoDe(i, p.x * ancho, -40 - i * 14));
                Composite.add(mundo.motor.world, cuerpos);
                for (let paso = 0; paso < PASOS_MAXIMOS_QUIETO; paso++) {
                    Engine.update(mundo.motor, PASO_MS);
                    if (paso > 60 && paso % 10 === 0 && cuerpos.every((c) => c.isSleeping)) break;
                }
                cuerpos.forEach((c, i) => {
                    pintar(i, c);
                    const el = iconos.current[i];
                    if (el) el.style.opacity = "1";
                });
            };
            amontonar();
            let espera: ReturnType<typeof setTimeout> | undefined;
            const medida = new ResizeObserver(() => {
                const nuevoAncho = caja.clientWidth;
                const nuevoAlto = caja.clientHeight;
                if (nuevoAncho === ancho && nuevoAlto === alto) return;
                ancho = nuevoAncho;
                alto = nuevoAlto;
                clearTimeout(espera);
                espera = setTimeout(amontonar, 250);
            });
            medida.observe(caja);
            return () => {
                clearTimeout(espera);
                medida.disconnect();
                if (mundo) {
                    Composite.clear(mundo.motor.world, false);
                    Engine.clear(mundo.motor);
                }
            };
        }

        /* ── Con movimiento ── */
        const { motor, acomodar } = crearMundo(ancho, alto);
        const cuerpos: Matter.Body[] = [];
        let cuadro = 0;
        let corriendo = false;
        let anterior = 0;
        let activo = 0; // ms con la sección a la vista: marca cuántos íconos van naciendo
        let pendiente = 0; // ms aún sin simular (el motor avanza en pasos fijos)
        let ultimaPerturbacion = 0; // en ms de `activo`: el último nacimiento, empujón o cambio de tamaño
        let nacidos = 0;
        let quietoDesde = 0;
        let aLaVista = false;
        let raton: { x: number; y: number } | null = null;

        const nacer = (i: number) => {
            const cuerpo = cuerpoDe(i, piezas[i].x * ancho, -60 - (i % 4) * 30);
            Composite.add(motor.world, cuerpo);
            cuerpos[i] = cuerpo;
            const el = iconos.current[i];
            if (el) el.style.opacity = "1";
        };

        const empujar = () => {
            if (!raton) return;
            const r2 = RADIO_EMPUJE * RADIO_EMPUJE;
            for (let i = 0; i < nacidos; i++) {
                const c = cuerpos[i];
                const dx = c.position.x - raton.x;
                const dy = c.position.y - raton.y;
                const d2 = dx * dx + dy * dy;
                if (d2 >= r2 || d2 === 0) continue;
                const d = Math.sqrt(d2);
                const f = (1 - d / RADIO_EMPUJE) * FUERZA_EMPUJE;
                if (c.isSleeping) Sleeping.set(c, false);
                Body.applyForce(c, c.position, { x: (dx / d) * f, y: (dy / d) * f });
            }
        };

        const paso = (t: number) => {
            cuadro = 0;
            if (!aLaVista || document.hidden) {
                corriendo = false;
                return;
            }
            const dt = anterior ? Math.min(t - anterior, 1000 / 30) : PASO_MS;
            anterior = t;
            activo += dt;
            const debidos = Math.min(piezas.length, Math.floor(activo / MS_POR_PIEZA) + 1);
            while (nacidos < debidos) {
                nacer(nacidos);
                nacidos++;
                ultimaPerturbacion = activo;
            }
            /* Pasos fijos, a lo más dos por cuadro: si el navegador se atrasa, se pierde
               tiempo en vez de dar un salto. El resto puede quedar un poco negativo. */
            pendiente += dt;
            for (let n = 0; pendiente >= PASO_MS - TOLERANCIA_MS && n < 2; n++) {
                empujar();
                Engine.update(motor, PASO_MS);
                pendiente -= PASO_MS;
            }
            if (pendiente >= PASO_MS) pendiente = 0;
            let todosQuietos = nacidos === piezas.length;
            for (let i = 0; i < nacidos; i++) {
                if (cuerpos[i].isSleeping) continue;
                todosQuietos = false;
                pintar(i, cuerpos[i]);
            }
            if (todosQuietos) {
                if (!quietoDesde) quietoDesde = t;
            } else {
                quietoDesde = 0;
            }
            const yaNacieronTodos = nacidos === piezas.length;
            if ((todosQuietos && t - quietoDesde > 400) || (yaNacieronTodos && activo - ultimaPerturbacion > MS_HASTA_APAGAR)) {
                corriendo = false;
                return;
            }
            cuadro = requestAnimationFrame(paso);
        };

        const arrancar = () => {
            if (corriendo || !aLaVista || document.hidden) return;
            corriendo = true;
            anterior = 0;
            quietoDesde = 0;
            cuadro = requestAnimationFrame(paso);
        };

        /* Se lee la última entrada de cada aviso (la más reciente). */
        const observador = new IntersectionObserver(
            (entradas) => {
                aLaVista = entradas[entradas.length - 1].isIntersecting;
                if (aLaVista) arrancar();
            },
            { threshold: 0.15 },
        );
        observador.observe(caja);

        const alCambiarPestana = () => {
            if (!document.hidden) arrancar();
        };
        document.addEventListener("visibilitychange", alCambiarPestana);

        /* El ratón empuja: coordenadas dentro de la capa. Si toca algo dormido, lo despierta. */
        const alMoverRaton = (e: MouseEvent) => {
            const r = caja.getBoundingClientRect();
            raton = { x: e.clientX - r.left, y: e.clientY - r.top };
            if (nacidos === 0) return;
            ultimaPerturbacion = activo;
            arrancar();
        };
        const alSalirRaton = () => {
            raton = null;
        };
        seccion.addEventListener("mousemove", alMoverRaton);
        seccion.addEventListener("mouseleave", alSalirRaton);

        /* Si cambia el tamaño: el piso y las paredes se acomodan, cada ícono vuelve adentro
           (sin velocidad) y todo se despierta para volver a asentarse. */
        const medida = new ResizeObserver(() => {
            const nuevoAncho = caja.clientWidth;
            const nuevoAlto = caja.clientHeight;
            if (nuevoAncho === ancho && nuevoAlto === alto) return;
            ancho = nuevoAncho;
            alto = nuevoAlto;
            acomodar(ancho, alto);
            for (let i = 0; i < nacidos; i++) {
                const c = cuerpos[i];
                const r = c.circleRadius ?? RADIO;
                const x = Math.min(Math.max(c.position.x, r), ancho - r);
                const y = Math.min(c.position.y, alto - PISO - r);
                if (x !== c.position.x || y !== c.position.y) {
                    Body.setPosition(c, { x, y });
                    Body.setVelocity(c, { x: 0, y: 0 });
                }
                Sleeping.set(c, false);
            }
            ultimaPerturbacion = activo;
            arrancar();
        });
        medida.observe(caja);

        return () => {
            if (cuadro) cancelAnimationFrame(cuadro);
            observador.disconnect();
            medida.disconnect();
            document.removeEventListener("visibilitychange", alCambiarPestana);
            seccion.removeEventListener("mousemove", alMoverRaton);
            seccion.removeEventListener("mouseleave", alSalirRaton);
            Composite.clear(motor.world, false);
            Engine.clear(motor);
        };
    }, [piezas, reducir]);

    return (
        <div ref={lienzo} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            {piezas.map(({ tipo: { Icono, color } }, i) => (
                <span
                    key={i}
                    ref={(el) => {
                        iconos.current[i] = el;
                    }}
                    className="absolute left-0 top-0 will-change-transform"
                    style={{ width: TAMANO, height: TAMANO, color, opacity: 0 }}
                >
                    <Icono size={TAMANO} strokeWidth={1.5} />
                </span>
            ))}
        </div>
    );
}
