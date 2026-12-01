import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { ANCLAS, CIERRE, ISLA_PASOS, OTRO_PAIS, PASOS_GENERALES, RUTA_PAGINA } from "../comoFunciona/general";
import { ACENTO, FONDO_HERO } from "../../components/ui/como-funciona/piezas/tokens";

/**
 * La página única de "cómo funciona" (JC 2026-11-30): "actualiza toda la sección
 * de Cómo funciona, El problema y Alcance global, y esto sí lo dejes solo en un
 * scroll que no sean diferentes páginas". Con la animación de los archivos que
 * caen, el mundo como nube de puntos y el lenguaje visual del sitio.
 *
 * Lo que no puede perderse en un refactor:
 * 1. Una sola página, en orden: el problema, los pasos y dónde trabajamos.
 * 2. Las páginas viejas redirigen a su parte; el menú, la barra y el sitemap
 *    apuntan a la nueva, y ya no existe la ventana emergente.
 * 3. Los pasos enlazan a páginas del sitio, nunca a la app.
 * 4. Las dos animaciones se apagan solas (fuera de pantalla, pestaña oculta) y
 *    respetan "reducir movimiento"; el globo trae México dentro de México. El
 *    texto de "El problema" sale en el HTML aunque la capa de íconos no cargue.
 * 5. Los candados del sitio en lo nuevo: un solo h1, letra de 12 px o más,
 *    opacidades que generan CSS y listas con role="list". (Las etiquetas en
 *    mayúsculas de CabeceraBloque, pieza compartida con las páginas de módulos,
 *    van a 11 px: el mínimo que permite el sitio para esas etiquetas.)
 */

const RAIZ = process.cwd();
const leer = (ruta: string) => readFileSync(resolve(RAIZ, ruta), "utf8");

/** Sin comentarios: bloques /* *\/ (también los de JSX) y líneas que empiezan con //. */
function textoVisible(fuente: string): string {
    const SALTO = String.fromCharCode(10);
    return fuente
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(SALTO)
        .filter((l) => !l.trim().startsWith("//"))
        .join(SALTO);
}

/** Los .ts y .tsx de src, sin las pruebas (que nombran a propósito lo viejo). */
function fuentesDelSitio(carpeta = "src"): string[] {
    const salida: string[] = [];
    for (const nombre of readdirSync(resolve(RAIZ, carpeta))) {
        const ruta = join(carpeta, nombre);
        if (statSync(resolve(RAIZ, ruta)).isDirectory()) {
            if (nombre !== "__tests__") salida.push(...fuentesDelSitio(ruta));
        } else if (/\.tsx?$/.test(nombre)) {
            salida.push(relative(".", ruta).split(sep).join("/"));
        }
    }
    return salida;
}

const NUEVOS = [
    "src/app/como-funciona/page.tsx",
    "src/app/como-funciona/Contenido.tsx",
    "src/components/ui/como-funciona/ProblemaCaos.tsx",
    "src/components/ui/como-funciona/piezas/CaidaArchivos.tsx",
    "src/components/ui/como-funciona/PasosGenerales.tsx",
    "src/components/ui/como-funciona/DondeTrabajamos.tsx",
    "src/components/ui/como-funciona/piezas/GloboPuntos.tsx",
];

describe("1. una sola página, en orden", () => {
    it("monta el problema, los pasos y dónde trabajamos, en ese orden", () => {
        const contenido = leer("src/app/como-funciona/Contenido.tsx");
        const problema = contenido.indexOf("<ProblemaCaos />");
        const pasos = contenido.indexOf("<PasosGenerales />");
        const donde = contenido.indexOf("<DondeTrabajamos />");
        expect(problema).toBeGreaterThan(-1);
        expect(pasos).toBeGreaterThan(problema);
        expect(donde).toBeGreaterThan(pasos);
    });

    it("cada parte lleva su ancla", () => {
        expect(ANCLAS).toEqual({ problema: "el-problema", pasos: "pasos", donde: "donde-trabajamos" });
        expect(leer("src/components/ui/como-funciona/ProblemaCaos.tsx")).toContain("id={ANCLAS.problema}");
        expect(leer("src/components/ui/como-funciona/PasosGenerales.tsx")).toContain("id={ANCLAS.pasos}");
        expect(leer("src/components/ui/como-funciona/DondeTrabajamos.tsx")).toContain("id={ANCLAS.donde}");
        expect(RUTA_PAGINA).toBe("/como-funciona");
    });
});

describe("2. lo viejo redirige y todo apunta a la página nueva", () => {
    it("las páginas viejas ya no existen y redirigen a su parte (308)", () => {
        expect(existsSync(resolve(RAIZ, "src/app/el-problema"))).toBe(false);
        expect(existsSync(resolve(RAIZ, "src/app/alcance-global"))).toBe(false);
        const config = leer("next.config.mjs");
        expect(config).toContain('{ source: "/el-problema", destination: "/como-funciona#el-problema", permanent: true }');
        expect(config).toContain(
            '{ source: "/alcance-global", destination: "/como-funciona#donde-trabajamos", permanent: true }',
        );
    });

    it("el menú lleva los tres renglones a su parte de la página", () => {
        // Desde el 2026-12-01 los enlaces viven en src/lib/menu.ts: los usan el menú
        // del logo (computadora) y el de la hamburguesa (celular y tableta).
        const menu = textoVisible(leer("src/lib/menu.ts"));
        expect(menu).toContain('{ label: "Cómo funciona", href: "/como-funciona#pasos" }');
        expect(menu).toContain('{ label: "El problema", href: "/como-funciona#el-problema" }');
        expect(menu).toContain('{ label: "Dónde trabajamos", href: "/como-funciona#donde-trabajamos" }');
        // El nombre de antes está en las promesas sin respaldo de la rama de Luis (hoy solo México).
        expect(menu.toLowerCase()).not.toContain("alcance global");
        expect(textoVisible(leer("src/components/ui/LogoMenu.tsx")).toLowerCase()).not.toContain("alcance global");
    });

    it("la barra del celular usa esos mismos enlaces, y ya no hay ventana de Cómo funciona", () => {
        // El menú de celular sí es un panel modal (aria-modal) desde el 2026-12-01;
        // lo que no vuelve es la ventana emergente propia de "Cómo funciona".
        const barra = textoVisible(leer("src/components/ui/GlobalNavbar.tsx"));
        expect(barra).toContain("COLUMNAS_MENU");
        expect(barra).not.toContain("ComoFunciona");
        expect(textoVisible(leer("src/components/ui/LogoMenu.tsx"))).not.toContain("onComoFunciona");
    });

    it("nadie en el sitio enlaza a las páginas viejas", () => {
        const conEnlaceViejo = fuentesDelSitio().filter((ruta) => {
            const visible = textoVisible(leer(ruta));
            return visible.includes("/el-problema") || visible.includes("/alcance-global");
        });
        expect(conEnlaceViejo).toEqual([]);
    });

    it("el sitemap lleva la página nueva y no las viejas", () => {
        const mapa = textoVisible(leer("src/app/sitemap.ts"));
        expect(mapa).toContain('"https://bitacoria.com/como-funciona"');
        expect(mapa).not.toContain("/el-problema");
        expect(mapa).not.toContain("/alcance-global");
    });

    it("la prueba diaria contra producción (Ataque www) pide la página nueva y no las viejas", () => {
        const seo = textoVisible(leer("tests/e2e/www/seo.spec.ts"));
        const inicio = seo.indexOf("const RUTAS_SITEMAP");
        const rutas = seo.slice(inicio, seo.indexOf("] as const;", inicio));
        expect(rutas).toContain('"/como-funciona"');
        expect(rutas).not.toContain("/el-problema");
        expect(rutas).not.toContain("/alcance-global");
    });

    it("la página trae su propia tarjeta para compartir (no la de la portada)", () => {
        const pagina = textoVisible(leer("src/app/como-funciona/page.tsx"));
        expect(pagina).toContain("openGraph: {");
        expect(pagina).toContain("url: `https://bitacoria.com${RUTA_PAGINA}`");
        expect(pagina).toContain("twitter: {");
    });
});

describe("3. los pasos enlazan a páginas del sitio, nunca a la app", () => {
    it("primero la cuenta y luego catálogo, cronograma, bitácora y la conexión", () => {
        expect(PASOS_GENERALES.map((p) => p.modulo ?? "cuenta")).toEqual(["cuenta", "concepts", "calendar", "log", "bim"]);
    });

    it("cada enlace va a una página que existe", () => {
        const enlaces = [
            ...PASOS_GENERALES.flatMap((p) => (p.enlace ? [p.enlace.href] : [])),
            ISLA_PASOS.enlace.href,
            OTRO_PAIS.href,
        ];
        // Cuatro módulos, la isla y la pregunta de otro país.
        expect(enlaces).toHaveLength(6);
        for (const href of enlaces) {
            expect(href.startsWith("/")).toBe(true);
            expect(existsSync(resolve(RAIZ, "src/app", `.${href}`, "page.tsx"))).toBe(true);
        }
        expect(CIERRE.enlace.href).toBe("/#soluciones");
    });

    it("la cuenta no enlaza: las entradas a la app viven en el hero y en los planes", () => {
        expect(PASOS_GENERALES[0].enlace).toBeUndefined();
        for (const ruta of NUEVOS) {
            const visible = textoVisible(leer(ruta));
            expect({ ruta, app: visible.includes("app.bitacoria.com") || visible.includes("/auth") }).toEqual({
                ruta,
                app: false,
            });
        }
    });
});

describe("4. las animaciones se apagan solas y respetan reducir movimiento", () => {
    it("el texto del problema sale en el HTML; solo la capa de íconos se carga aparte, y si falla no tira la página", () => {
        const seccion = textoVisible(leer("src/components/ui/como-funciona/ProblemaCaos.tsx"));
        expect(seccion).toContain("<CabeceraBloque");
        expect(seccion).toContain('dynamic(() => import("./piezas/CaidaArchivos"), { ssr: false })');
        expect(seccion).toContain("<SinFallas>");
        expect(seccion).not.toContain("matter-js");
        expect(textoVisible(leer("src/app/como-funciona/Contenido.tsx"))).not.toContain("dynamic(");
    });

    it("los archivos que caen: sin React en cada cuadro, motor que duerme y ciclo que se detiene", () => {
        const caida = textoVisible(leer("src/components/ui/como-funciona/piezas/CaidaArchivos.tsx"));
        expect(caida).toContain("enableSleeping: true");
        expect(caida).toContain("IntersectionObserver");
        expect(caida).toContain("document.hidden");
        expect(caida).toContain("MS_HASTA_APAGAR");
        expect(caida).toContain("useReducedMotion");
        // Pasos fijos con tolerancia (sin tirones en 60 Hz) y paredes gruesas (nada se sale al girar la pantalla).
        expect(caida).toContain("pendiente >= PASO_MS - TOLERANCIA_MS");
        expect(caida).toContain("const GROSOR = 4000;");
        // Antes: setIcons con todos los íconos en cada cuadro.
        expect(caida).not.toContain("setIcons");
    });

    it("los íconos llevan los colores de los módulos, no colores sueltos", () => {
        const caida = textoVisible(leer("src/components/ui/como-funciona/piezas/CaidaArchivos.tsx"));
        for (const modulo of ["ACENTO.concepts", "ACENTO.calendar", "ACENTO.log"]) expect(caida).toContain(modulo);
        expect(caida).not.toMatch(/emerald-|blue-\d/);
    });

    it("el anillo sobre México late tres veces y se queda quieto (sin bucles infinitos)", () => {
        const globo = textoVisible(leer("src/components/ui/como-funciona/piezas/GloboPuntos.tsx"));
        expect(globo).toContain("animationIterationCount: 3");
        expect(globo).toContain("motion-reduce:hidden");
    });

    it("el globo: datos precalculados, solo a la vista y con la pestaña abierta", () => {
        const globo = textoVisible(leer("src/components/ui/como-funciona/piezas/GloboPuntos.tsx"));
        expect(globo).toContain('assetPath("/globo-puntos.json")');
        expect(globo).toContain("IntersectionObserver");
        expect(globo).toContain("document.hidden");
        expect(globo).toContain("useReducedMotion");
        expect(globo).not.toContain("world-borders.json");
    });

    it("los puntos de México caen dentro de México", () => {
        const datos = JSON.parse(leer("public/globo-puntos.json")) as { tierra: number[]; activos: number[] };
        expect(datos.tierra.length % 2).toBe(0);
        expect(datos.activos.length % 2).toBe(0);
        expect(datos.tierra.length / 2).toBeGreaterThan(3000);
        expect(datos.activos.length / 2).toBeGreaterThan(30);
        for (let i = 0; i < datos.activos.length; i += 2) {
            const [lat, lng] = [datos.activos[i], datos.activos[i + 1]];
            expect(lat >= 14 && lat <= 33 && lng >= -118 && lng <= -86).toBe(true);
        }
    });

    it("sin la franja falsa de Fiyi ni la Antártida (los contornos que cruzan los 180°)", () => {
        const { tierra } = JSON.parse(leer("public/globo-puntos.json")) as { tierra: number[] };
        let pacificoSur = 0;
        let antartida = 0;
        for (let i = 0; i < tierra.length; i += 2) {
            const [lat, lng] = [tierra[i], tierra[i + 1]];
            // Entre Polinesia y Sudamérica no hay tierra a esta escala (Natural Earth 110m).
            if (lat > -22 && lat < -12 && lng > -170 && lng < -82) pacificoSur++;
            if (lat < -60) antartida++;
        }
        expect({ pacificoSur, antartida }).toEqual({ pacificoSur: 0, antartida: 0 });
    });
});

describe("5. candados del sitio en lo nuevo", () => {
    it.each(NUEVOS)("%s", (ruta) => {
        const visible = textoVisible(leer(ruta));
        const chicas = Array.from(visible.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g))
            .map((m) => Number(m[1]))
            .filter((n) => n < 12);
        // Solo opacidades de color (white/55, black/80, [#c39767]/60): "1/2" de translate es una mitad.
        const opacidades = Array.from(visible.matchAll(/(?:white|black|\[#[0-9a-fA-F]{3,8}\])\/(\d+)(?=[\s"'`])/g))
            .map((m) => Number(m[1]))
            .filter((n) => n % 5 !== 0);
        const h1 = ruta.endsWith("page.tsx") ? 0 : (visible.match(/<h1\b/g) ?? []).length;
        const listasSinRol = (visible.match(/<(ol|ul)(?![^>]*role="list")[\s>]/g) ?? []).length;
        expect({ ruta, chicas, opacidades, h1, listasSinRol }).toEqual({
            ruta,
            chicas: [],
            opacidades: [],
            h1: 0,
            listasSinRol: 0,
        });
    });

    it("la página tiene un solo h1, oculto", () => {
        const pagina = textoVisible(leer("src/app/como-funciona/page.tsx"));
        expect(pagina.match(/<h1\b/g)).toHaveLength(1);
        expect(pagina).toContain('<h1 className="sr-only">');
    });
});

describe("6. el fondo del hero (JC 2026-11-30: «solo cambia el color de fondo, que se vea como el del hero»)", () => {
    it("la página usa el mismo negro cálido del hero de la portada, y nada mezcla hacia el fondo viejo", () => {
        expect(leer("src/components/ui/HeroLiquidGlass.tsx")).toContain(`backgroundColor: "${FONDO_HERO}"`);
        expect(FONDO_HERO).toBe("#060302");
        expect(textoVisible(leer("src/app/como-funciona/page.tsx"))).toContain("backgroundColor: FONDO_HERO");
        for (const ruta of NUEVOS) {
            const viejo = /#0c0604|12,\s*6,\s*4/i.test(textoVisible(leer(ruta)));
            expect({ ruta, viejo }).toEqual({ ruta, viejo: false });
        }
    });

    it("todo el texto de la página pasa 4.5 a 1 sobre ese fondo", () => {
        const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
        const fondo = rgb(FONDO_HERO);
        const luz = (c: number[]) => {
            const [r, g, b] = c.map((v) => {
                const s = v / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        /** Contraste del color (con su opacidad, mezclado sobre el fondo) contra el fondo. */
        const contraste = (hex: string, alfa: number) => {
            const mezcla = rgb(hex).map((v, i) => v * alfa + fondo[i] * (1 - alfa));
            return (luz(mezcla) + 0.05) / (luz(fondo) + 0.05);
        };
        // Los colores de letra que usa la página (los textos con su opacidad en las clases).
        const casos: [string, string, number][] = [
            ["crema de los títulos", "#f5f0e8", 1],
            ["blanco al 60 % (pasos y cierre)", "#ffffff", 0.6],
            ["blanco al 55 % (bajadas e isla)", "#ffffff", 0.55],
            ["bronce de enlaces y etiquetas", "#c39767", 1],
            ["bronce al 85 % (números y código del país)", "#c39767", 0.85],
            ...Object.entries(ACENTO).map(([modulo, color]): [string, string, number] => [`acento ${modulo}`, color, 1]),
        ];
        const bajos = casos
            .map(([nombre, color, alfa]) => ({ nombre, contraste: Math.round(contraste(color, alfa) * 100) / 100 }))
            .filter((c) => c.contraste < 4.5);
        expect(bajos).toEqual([]);
    });
});
