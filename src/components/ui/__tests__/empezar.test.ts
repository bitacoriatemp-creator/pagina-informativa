import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ABRIR, CERRAR, PASO, RADIO_LLENO, avanzar, crearOnda, mover } from "../../../app/empezar/onda";
import sitemap from "../../../app/sitemap";
import { hayCuentaAbierta } from "../../../lib/cuenta";
import { INTERESES, MENSAJES, PAISES, PERFILES } from "../../../lib/demoContrato";
import { leerPlanDeInteres } from "../../../lib/registro";
import {
    buildCorreoUrl,
    cabeceraFormulario,
    pasosDespues,
    textosFaltaUnPaso,
    textosNoGuardada,
    textosRecibida,
} from "../../../lib/solicitudDemo";
import { armarMensaje, llamadaUrl } from "../../../lib/whatsapp";

/**
 * El recorrido de entrada (JC, 2026-12-30; docs/DECISIONES.md): en la portada un solo
 * botón, "Empezar ahora", que lleva a /empezar; ahí el video y el botón principal, "Quiero
 * BitacorIA para mí / mi equipo", que abre el registro con el plan gratis; y medio
 * escondidas, las entradas con Google y con correo. La página ya no ofrece una demo.
 *
 * Los componentes se leen como texto: vitest corre sin navegador y no monta .tsx.
 */

const leer = (ruta: string) => readFileSync(resolve(process.cwd(), ruta), "utf8").replace(/\r\n/g, "\n");

/** Lo que se ve, sin comentarios: ahí sí se cuenta qué había antes. */
const visible = (ruta: string) =>
    leer(ruta)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");

const HERO = visible("src/components/ui/HeroHybrid.tsx");
const PAGINA = visible("src/app/empezar/page.tsx");
const EMPEZAR = visible("src/app/empezar/Empezar.tsx");
const BOTON = visible("src/app/empezar/BotonQuiero.tsx");
const VIDEO = visible("src/app/empezar/VideoVsl.tsx");
const FORMULARIO = visible("src/app/registro/Formulario.tsx");
const NOSOTROS = visible("src/app/nosotros/page.tsx");
const ENLACE = visible("src/components/ui/EnlaceEmpezar.tsx");
const CUENTA = visible("src/lib/cuenta.ts");

/** La palabra suelta: no cuenta en nombres de código ("HeroDemoShowcase", "hero-area-demo", "demoContrato"). */
const DEMO = /(^|[^-\w])demos?(?![-\w])/i;

describe("la portada: un solo botón", () => {
    it("el hero tiene un solo control, y es Empezar ahora hacia /empezar", () => {
        expect(HERO.match(/<(EnlaceEmpezar|Link|a|button|input|form)\b/g)).toEqual(["<EnlaceEmpezar"]);
        expect(HERO).toMatch(/<EnlaceEmpezar className="[^"]*">\s*Empezar ahora\s*<\/EnlaceEmpezar>/);
        expect(ENLACE).toMatch(/<Link href="\/empezar" className=\{className\} style=\{style\}>\s*\{children\}\s*<\/Link>/);
    });

    it("debajo dice que es gratis y sin tarjeta", () => {
        expect(HERO).toContain("Gratis para probar con una obra. No pedimos tarjeta.");
    });

    it("se fueron Google, el correo, Apple, la línea legal y la demo", () => {
        expect(HERO).not.toMatch(/Continuar con|Google|Apple|[Ss]olicita|Términos|Aviso de Privacidad|\/registro/);
    });

    it("Nosotros cierra con el mismo botón", () => {
        expect(NOSOTROS).toMatch(/<EnlaceEmpezar className="[^"]*">\s*Empezar ahora\s*<\/EnlaceEmpezar>/);
    });

    it("los dos se ven sin JavaScript: ninguno va dentro de algo que framer-motion esconde", () => {
        /** Los contenedores que siguen abiertos donde aparece esa marca y salen invisibles del servidor. */
        const esconden = (fuente: string, marca: string) => {
            expect(fuente.includes(marca), marca).toBe(true);
            const abiertos: string[] = [];
            for (const [, cierra, nombre] of Array.from(fuente.slice(0, fuente.indexOf(marca)).matchAll(/<(\/?)(motion\.\w+|Revelar)\b/g))) {
                if (cierra) abiertos.pop();
                else abiertos.push(nombre);
            }
            return abiertos;
        };
        // La cuenta sí los encuentra en lo que entra con animación.
        expect(esconden(HERO, "<HeroDemoShowcase")).toEqual(["motion.div"]);
        expect(esconden(NOSOTROS, "Nunca al revés.")).toEqual(["Revelar"]);
        for (const fuente of [HERO, NOSOTROS]) expect(esconden(fuente, "<EnlaceEmpezar")).toEqual([]);
    });

    it("el del hero entra con CSS, y el lugar del carrusel ya está apartado: al montarse no lo empuja", () => {
        expect(HERO).toMatch(/<div className="animate-fade-in hero-area-cta [^"]*">\s*<EnlaceEmpezar\b/);
        expect(HERO).toMatch(/import\("\.\/HeroDemoShowcase"\), \{ ssr: false, loading: LugarDelShowcase \}/);
    });
});

describe("quien ya tiene su cuenta abierta entra directo (JC, 2026-12-30)", () => {
    it("reconoce el aviso que deja la app, y nada más", () => {
        expect(hayCuentaAbierta("bitacoria_cuenta=eyJuIjoiQW5hIn0")).toBe(true);
        expect(hayCuentaAbierta("a=1; bitacoria_cuenta=eyJuIjoiQW5hIn0; b=2")).toBe(true);
        for (const no of ["", "a=1", "bitacoria_cuenta=", "bitacoria_cuenta=; a=1", "x_bitacoria_cuenta=abc", "bitacoria_cuentas=abc"]) {
            expect(hayCuentaAbierta(no), no).toBe(false);
        }
    });

    it("con él, el enlace va al tablero de la app; sin él, a /empezar, que es lo que sale en el HTML", () => {
        expect(CUENTA).toMatch(/useState\(false\)/);
        expect(CUENTA).toMatch(/return abierta \? appUrl\("\/dashboard"\) : null;/);
        expect(ENLACE).toMatch(/return directo \? \(\s*<a href=\{directo\} rel="noopener"/);
    });

    it("el aviso no se lee ni se guarda: solo se mira si está", () => {
        expect(CUENTA).not.toMatch(/localStorage|sessionStorage|atob|JSON\.parse|document\.cookie\s*=/);
    });

    it("en el hero, la leyenda cambia con el enlace", () => {
        expect(HERO).toMatch(/\{directo\s*\?\s*"Ya tienes cuenta: entras directo a tus obras\."\s*:\s*"Gratis para probar con una obra\. No pedimos tarjeta\."\}/);
    });
});

describe("la página ya no ofrece una demo", () => {
    it("la búsqueda sí la encuentra donde la había, y no en nombres de código", () => {
        for (const antes of ["Solicitar demo", "Solicita tu demo — BitacorIA", "agenda tu demo.", "Demo en vivo sobre tu obra"]) {
            expect(antes).toMatch(DEMO);
        }
        for (const codigo of ["HeroDemoShowcase", "hero-area-demo", "@/lib/demoContrato", "demo-requests", "CAMPOS_DEMO"]) {
            expect(codigo).not.toMatch(DEMO);
        }
    });

    it.each([
        "src/components/ui/HeroHybrid.tsx",
        "src/app/nosotros/page.tsx",
        "src/app/layout.tsx",
        "src/app/registro/page.tsx",
        "src/app/registro/Formulario.tsx",
        "src/app/registro/PagoPlus.tsx",
        "src/app/registro/Verificacion.tsx",
        "src/app/empezar/page.tsx",
        "src/app/empezar/Empezar.tsx",
        "src/app/empezar/BotonQuiero.tsx",
        "src/app/empezar/VideoVsl.tsx",
    ])("%s no la nombra", (ruta) => {
        expect(visible(ruta).split("\n").filter((l) => DEMO.test(l))).toEqual([]);
    });

    it("tampoco los textos de /registro, en ningún estado, ni los mensajes que salen de ahí", () => {
        const datos = {
            nombre: "Ana López",
            email: "ana@example.com",
            whatsapp: "+52 55 2468 1357",
            perfil: "Constructora o contratista",
            interes_compra: "Curioso",
            pais: "México",
        };
        const textos: string[] = [];
        for (const plan of [null, leerPlanDeInteres("?plan=plus&billing=annual")]) {
            for (const canal of ["whatsapp", "correo"] as const) {
                for (const modo of ["directo", "servidor"] as const) {
                    textos.push(...Object.values(cabeceraFormulario(plan, canal, modo)), ...pasosDespues(canal, modo).flat());
                }
                textos.push(
                    ...Object.values(textosFaltaUnPaso({ nombre: datos.nombre, plan, canal })),
                    ...Object.values(textosNoGuardada({ plan, canal })),
                );
            }
            textos.push(
                ...Object.values(textosRecibida({ nombre: datos.nombre, plan, whatsapp: datos.whatsapp })),
                armarMensaje({ ...datos, plan }),
                decodeURIComponent(buildCorreoUrl({ ...datos, plan })),
            );
        }
        for (const lista of [PERFILES, INTERESES, PAISES]) textos.push(...lista.map(([, texto]) => texto));
        textos.push(...Object.values(MENSAJES));
        expect(textos.length).toBeGreaterThan(80);
        expect(textos.filter((t) => DEMO.test(t))).toEqual([]);
    });

    it("/registro queda como hoja de contacto, y lo gratis va a /empezar", () => {
        expect(visible("src/app/registro/page.tsx")).toContain('"Cuéntanos de tu empresa — BitacorIA"');
        expect(FORMULARIO).toContain('"Enviar mis datos"');
        expect(FORMULARIO).toMatch(/<Link href="\/empezar" className=\{enlaceBronce\}>\s*Crea tu cuenta gratis\s*<\/Link>/);
        expect(FORMULARIO).not.toContain("registerUrl");
    });
});

describe("/empezar: el botón principal", () => {
    it("es un enlace al registro con el plan gratis, con su texto exacto", () => {
        expect(BOTON.match(/<a\b/g)).toHaveLength(1);
        expect(BOTON).toMatch(/<a\s+href=\{registerUrl\("draft"\)\}/);
        expect(BOTON).toMatch(/>\s*Quiero BitacorIA para mí \/ mi equipo\s*</);
        // Sin aria-label: quien usa control por voz dice lo que ve, y eso tiene que funcionar.
        expect(BOTON).not.toContain("aria-label");
    });

    it("la pantalla lo pone una vez, justo después del video y antes de las entradas", () => {
        expect(EMPEZAR.match(/<BotonQuiero\b/g)).toHaveLength(1);
        const orden = ["<h1", "<VideoVsl", "<BotonQuiero", "¿Ya tienes cuenta?", "Entrar con Google", "Entrar con correo", "Agenda una llamada", "Al continuar, aceptas"];
        const lugares = orden.map((marca) => EMPEZAR.indexOf(marca));
        expect(lugares.every((i) => i > -1)).toBe(true);
        expect([...lugares].sort((a, b) => a - b)).toEqual(lugares);
        expect(EMPEZAR).toContain("Completa tu registro para la prueba gratis.");
        expect(EMPEZAR).toContain("No pedimos tarjeta.");
    });

    it("se ve sin JavaScript: nada entra escondido con framer-motion", () => {
        for (const fuente of [EMPEZAR, BOTON, VIDEO]) expect(fuente).not.toContain("framer-motion");
    });

    it("el video lo llama al llegar al segundo del botón y al terminar", () => {
        expect(EMPEZAR).toMatch(/const SEGUNDO_BOTON = \d+(\.\d+)?;/);
        expect(EMPEZAR).toContain("onTiempo={alAvanzar}");
        expect(EMPEZAR).toContain("onTermina={() => setLlamado((n) => n + 1)}");
        expect(EMPEZAR).toContain("<BotonQuiero llamado={llamado} />");
    });

    it("con menos movimiento solo cambia de color, y nada corre en bucle", () => {
        expect(BOTON).toMatch(/<canvas[\s\S]{0,200}motion-reduce:hidden/);
        expect(BOTON).toMatch(/if \(pideCalma\(\)\) return;\s*motor\.current\?\.onda\(1, x, y\);/);
        expect(BOTON).toContain("if (enOnda || !llego) cuadro = requestAnimationFrame(ciclo);");
        expect(BOTON).not.toMatch(/setInterval|infinite|animate-/);
    });
});

describe("/empezar: las entradas, discretas", () => {
    it("Entrar con Google va directo a Google y Entrar con correo al inicio de sesión de la app", () => {
        expect(EMPEZAR).toMatch(/<a href=\{googleLoginUrl\(\)\}[^>]*>[\s\S]{0,200}?Entrar con Google\s*<\/a>/);
        expect(EMPEZAR).toMatch(/<a href=\{loginUrl\(\)\}[^>]*>[\s\S]{0,200}?Entrar con correo\s*<\/a>/);
        expect(EMPEZAR.match(/Entrar con /g)).toHaveLength(2);
    });

    it("no son botones, pero se dejan tocar (44 px) y enfocar", () => {
        const clases = /const ENTRADA =\s*"([^"]+)"/.exec(EMPEZAR)?.[1] ?? "";
        expect(clases).toContain("min-h-[44px]");
        expect(clases).toContain("focus-visible:ring-2");
        expect(clases.split(" ").filter((c) => /^(bg-|border|shadow)/.test(c))).toEqual([]);
        expect(EMPEZAR.match(/className=\{ENTRADA\}/g)).toHaveLength(3);
    });

    it("la llamada que ofrece el video abre WhatsApp en otra pestaña, y sin número no sale", () => {
        expect(EMPEZAR).toMatch(/\{llamada && \([\s\S]{0,200}¿Aún no te decides\?/);
        expect(EMPEZAR).toMatch(/<a href=\{llamada\} target="_blank" rel="noopener noreferrer"[\s\S]{0,200}?Agenda una llamada\s*<\/a>/);
        const url = new URL(llamadaUrl() ?? "");
        expect(url.origin).toBe("https://wa.me");
        expect(url.pathname).toMatch(/^\/\d{10,15}$/);
        expect(url.searchParams.get("text")).toBe("Hola, quiero agendar una llamada para ver BitacorIA con mi equipo.");
    });

    it("la línea legal lleva a los dos textos", () => {
        expect(EMPEZAR).toMatch(/href="\/\?legal=terms"[\s\S]{0,160}?Términos y Condiciones/);
        expect(EMPEZAR).toMatch(/href="\/\?legal=privacy"[\s\S]{0,160}?Aviso de Privacidad/);
    });
});

describe("/empezar: el video", () => {
    const nombre = (extension: string, prefijo: string) =>
        new RegExp(`"(/videos/${prefijo}-v\\d+\\.${extension})"`).exec(VIDEO)?.[1] ?? "";

    it("se llama vsl-bitacoria-vN.mp4, con su portada, y los dos archivos están", () => {
        const video = nombre("mp4", "vsl-bitacoria");
        const portada = nombre("jpg", "vsl-bitacoria-poster");
        expect(video).toMatch(/^\/videos\/vsl-bitacoria-v\d+\.mp4$/);
        expect(portada).toBe(video.replace(/-(v\d+)\.mp4$/, "-poster-$1.jpg"));
        for (const archivo of [video, portada]) {
            expect(existsSync(resolve(process.cwd(), `public${archivo}`)), archivo).toBe(true);
        }
    });

    it("no se repite, no trae controles encima y no baja nada hasta que va a correr", () => {
        const etiqueta = /<video\b[\s\S]*?\n\s*\/>/.exec(VIDEO)?.[0] ?? "";
        expect(etiqueta).toContain("playsInline");
        expect(etiqueta).toContain('preload="none"');
        expect(etiqueta).not.toMatch(/\b(autoPlay|loop|controls|src)\b/);
    });

    it("sin pista de subtítulos: el video ya trae escrito lo que dice, y saldría dos veces", () => {
        expect(VIDEO).not.toMatch(/<track\b|textTracks|\.vtt|Subtítulos/);
    });

    it("mudo, dice cómo escucharlo; los controles tienen nombre", () => {
        expect(VIDEO).toContain('"Toca el video para escucharlo"');
        expect(VIDEO).toContain('type="range"');
        for (const etiqueta of ['aria-label="Avance del video"', 'aria-label="Ver el video en pantalla completa"', "aria-valuetext="]) {
            expect(VIDEO).toContain(etiqueta);
        }
    });
});

describe("/empezar: la página", () => {
    it("tiene su título, su canónica y su imagen para compartir", () => {
        expect(PAGINA).toContain('"Empieza con BitacorIA: mira el video y pruébala gratis"');
        expect(PAGINA).toContain('alternates: { canonical: "/empezar" }');
        expect(PAGINA).toContain('url: "/images/og-image.jpg"');
    });

    it("un solo h1 y nada de letra menor a 12 px", () => {
        expect(EMPEZAR.match(/<h1\b/g)).toHaveLength(1);
        for (const fuente of [EMPEZAR, BOTON, VIDEO]) {
            const chicas = Array.from(fuente.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g)).filter((m) => Number(m[1]) < 12);
            expect(chicas.map((m) => m[0])).toEqual([]);
        }
    });

    it("no promete ahorros, tiempos, topes ni cifras", () => {
        const promesas = /al instante|hoy mismo|tiempo real|ilimitad|sin límites|24\/7|optimiza|ahorra|en \d+ (minutos|segundos|horas)|\d+ ?%\s+(más|menos)|usuarios/i;
        for (const fuente of [HERO, PAGINA, EMPEZAR, BOTON, VIDEO]) {
            expect(fuente.split("\n").filter((l) => promesas.test(l))).toEqual([]);
        }
    });

    it("está en el mapa del sitio, junto con /registro", () => {
        const rutas = sitemap().map((p) => p.url);
        expect(rutas).toContain("https://bitacoria.com/empezar");
        expect(rutas).toContain("https://bitacoria.com/registro");
    });

    it("el enlace viejo ?registro=1 llega aquí", () => {
        expect(leer("next.config.mjs")).toMatch(/key: "registro" \}\], destination: "\/empezar", permanent: false/);
    });
});

describe("la onda del botón", () => {
    const [ANCHO, ALTO] = [343, 64];
    /** Qué tan lleno va el punto más cercano a ese lugar. */
    const nivelEn = (onda: ReturnType<typeof crearOnda>, x: number, y: number) => {
        let cerca = 0;
        for (let i = 1; i < onda.n; i++) {
            if (Math.hypot(onda.x[i] - x, onda.y[i] - y) < Math.hypot(onda.x[cerca] - x, onda.y[cerca] - y)) cerca = i;
        }
        return onda.nivel[cerca];
    };

    it("abre en 520 ms y cierra en 380", () => {
        expect(ABRIR.viaje + ABRIR.punto).toBe(520);
        expect(CERRAR.viaje + CERRAR.punto).toBe(380);
    });

    it("los puntos cubren todo el botón y, llenos, se tapan los huecos", () => {
        expect(RADIO_LLENO).toBeGreaterThan(PASO * Math.SQRT1_2);
        for (const [ancho, alto] of [[343, 64], [480, 72], [288.4, 64]]) {
            const onda = crearOnda(ancho, alto);
            expect(Math.min(...Array.from(onda.x))).toBeLessThanOrEqual(0);
            expect(Math.max(...Array.from(onda.x))).toBeGreaterThanOrEqual(ancho);
            expect(Math.min(...Array.from(onda.y))).toBeLessThanOrEqual(0);
            expect(Math.max(...Array.from(onda.y))).toBeGreaterThanOrEqual(alto);
        }
    });

    it("se abre desde donde entra el cursor y termina llena; ahí ya no pide más cuadros", () => {
        const onda = crearOnda(ANCHO, ALTO);
        mover(onda, 1, 0, ALTO / 2, 1000);
        expect(avanzar(onda, 1120)).toBe(true);
        expect(nivelEn(onda, 0, ALTO / 2)).toBeGreaterThan(0.6);
        expect(nivelEn(onda, ANCHO, ALTO / 2)).toBe(0);
        expect(avanzar(onda, 1519)).toBe(true);
        expect(avanzar(onda, 1520)).toBe(false);
        expect(Math.min(...Array.from(onda.nivel))).toBe(1);
    });

    it("se cierra hacia donde sale: lo más lejano, primero", () => {
        const onda = crearOnda(ANCHO, ALTO, 1);
        mover(onda, 0, ANCHO, ALTO / 2, 0);
        avanzar(onda, 120);
        expect(nivelEn(onda, 0, ALTO / 2)).toBeLessThan(0.4);
        expect(nivelEn(onda, ANCHO, ALTO / 2)).toBe(1);
        expect(avanzar(onda, 380)).toBe(false);
        expect(Math.max(...Array.from(onda.nivel))).toBe(0);
    });

    it("si la persona sale a media onda, sigue desde ahí, sin brincos", () => {
        const onda = crearOnda(ANCHO, ALTO);
        mover(onda, 1, 20, 10, 0);
        avanzar(onda, 200);
        const antes = Array.from(onda.nivel);
        expect(antes.some((n) => n > 0 && n < 1)).toBe(true);
        mover(onda, 0, 300, 60, 200);
        avanzar(onda, 200);
        Array.from(onda.nivel).forEach((n, i) => expect(n).toBeCloseTo(antes[i], 5));
    });

    it("si el cursor entra por fuera del borde, cuenta desde el borde", () => {
        const afuera = crearOnda(ANCHO, ALTO);
        const orilla = crearOnda(ANCHO, ALTO);
        mover(afuera, 1, -30, -30, 0);
        mover(orilla, 1, 0, 0, 0);
        avanzar(afuera, 150);
        avanzar(orilla, 150);
        expect(Array.from(afuera.nivel)).toEqual(Array.from(orilla.nivel));
    });
});
