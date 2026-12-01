import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { COLUMNAS_MENU } from "../../../lib/menu";
import { ANCLAS, RUTA_PAGINA } from "../../../lib/comoFunciona/general";

/**
 * El menú de celular (JC 2026-12-01): "En el celular el menú desplegable no salen
 * todas las opciones… que active los otros menús porque no encontré cómo verlos…
 * es urgente porque la mayoría usa el celular para ver".
 *
 * Antes la hamburguesa abría su propia lista de cuatro enlaces, sin las páginas
 * de módulos, semitransparente y del alto de sus renglones. Lo que no puede
 * perderse en un refactor:
 * 1. Celular y computadora salen de la misma lista (src/lib/menu.ts), con las
 *    cinco páginas de módulos, todo "Descubre" y la compañía.
 * 2. Cada enlace lleva a una página o a una sección que existe, y ninguno a la app.
 * 3. El panel ocupa toda la pantalla, es opaco, tiene su propio scroll (el último
 *    renglón no queda tapado) y se cierra con su X o con Escape.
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

const ENLACES = COLUMNAS_MENU.flatMap((c) => c.elementos);

describe("los enlaces del menú (src/lib/menu.ts)", () => {
    it("tiene las tres columnas con las cinco páginas de módulos", () => {
        expect(COLUMNAS_MENU.map((c) => c.titulo)).toEqual(["Producto", "Descubre", "Compañía"]);
        expect(COLUMNAS_MENU[0].elementos.map((e) => e.href)).toEqual([
            "/smart-concepts",
            "/smart-log",
            "/smart-calendar",
            "/smart-bim",
            "/smart-island",
        ]);
        expect(ENLACES.map((e) => e.label)).toEqual(
            expect.arrayContaining(["Cómo funciona", "El problema", "Dónde trabajamos", "Planes y precios", "Quiénes somos", "Contacto"]),
        );
    });

    it("cada enlace lleva a una página o sección que existe", () => {
        const secciones: Record<string, string> = {
            soluciones: "src/components/ui/PlanesSection.tsx",
            contacto: "src/components/ui/FooterSection.tsx",
        };
        for (const { label, href } of ENLACES) {
            // Siempre con "/" delante: "#soluciones" no lleva a nada desde otra página.
            expect(href, label).toMatch(/^\//);
            const [ruta, ancla] = href.split("#");
            const carpeta = ruta === "/" ? "src/app" : `src/app${ruta}`;
            expect(existsSync(resolve(RAIZ, carpeta, "page.tsx")), `${label}: ${carpeta}/page.tsx`).toBe(true);
            if (!ancla) continue;
            if (ruta === RUTA_PAGINA) {
                expect(Object.values(ANCLAS), label).toContain(ancla);
            } else {
                expect(secciones[ancla], label).toBeDefined();
                expect(leer(secciones[ancla]), label).toContain(`id="${ancla}"`);
            }
        }
    });

    it("ningún enlace lleva a la app ni a /auth", () => {
        const fuente = textoVisible(leer("src/lib/menu.ts"));
        expect(fuente).not.toMatch(/appUrl|app\.bitacoria\.com|\/auth/);
        expect(ENLACES.every((e) => !/^https?:/.test(e.href))).toBe(true);
    });

    it("el menú del logo y el de la hamburguesa leen esa misma lista", () => {
        expect(textoVisible(leer("src/components/ui/LogoMenu.tsx"))).toContain("COLUMNAS_MENU");
        const barra = textoVisible(leer("src/components/ui/GlobalNavbar.tsx"));
        expect(barra).toContain("COLUMNAS_MENU.map");
        // La lista propia de cuatro enlaces del celular no vuelve.
        expect(barra).not.toContain("NAV_LINKS");
        expect(barra).not.toContain("Planes de Pago");
    });
});

describe("el panel del celular", () => {
    const barra = textoVisible(leer("src/components/ui/GlobalNavbar.tsx"));

    it("ocupa toda la pantalla, es opaco y tiene su propio scroll", () => {
        expect(barra).toContain("fixed inset-0");
        expect(barra).toContain("overflow-y-auto");
        // El scroll suave del sitio no se queda con el dedo ni la rueda dentro del panel.
        expect(barra).toContain("data-lenis-prevent");
        // Opaco: el negro del hero, sin transparencia ni desenfoque de lo de atrás.
        expect(barra).toContain('const FONDO_MENU = "#060302"');
        expect(barra).toContain("backgroundColor: FONDO_MENU");
        // El último renglón no queda bajo la barra de inicio del teléfono.
        expect(barra).toContain("env(safe-area-inset-bottom)");
    });

    it("es un diálogo que se cierra con su X o con Escape, y la página no se mueve detrás", () => {
        expect(barra).toContain('role="dialog"');
        expect(barra).toContain('aria-modal="true"');
        expect(barra).toContain('aria-label="Cerrar menú"');
        expect(barra).toContain('e.key === "Escape"');
        expect(barra).toContain('raiz.style.overflow = "hidden"');
        // Las dos hamburguesas dicen qué abren.
        expect(barra).toContain("aria-controls={idMenu}");
    });

    it("respeta los candados del sitio: letra de 12 px o más y listas con role=list", () => {
        expect(barra).not.toMatch(/text-\[(?:[0-9]|1[01])px\]/);
        const listas = barra.match(/<ul\b[^>]*>/g) ?? [];
        expect(listas.length).toBeGreaterThan(0);
        for (const ul of listas) expect(ul).toContain('role="list"');
    });
});
