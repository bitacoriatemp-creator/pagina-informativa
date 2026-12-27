import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { NOTA_DEMO } from "../../../lib/comoFunciona/concepts";

/**
 * El demo de cada página de módulo (DemoPlayer) y su pareja en el carrusel de la portada.
 *
 * JC 2026-12-27: Smart BIM Sync estrena demo en su página y Smart Concepts cambia al nuevo;
 * los dos son los mismos de la portada. La prueba vigila que:
 *   1. Cada página enseñe su demo, con el mismo video y la misma portada que el carrusel.
 *   2. Los archivos existan en public/.
 *   3. No queden demos que nadie usa: pesan de 8 a 17 MB y viajan en cada publicación.
 *   4. Los dos que enseñan el análisis con IA y los PDF digan debajo que son de pago.
 */

const RAIZ = process.cwd();
/** Sin comentarios de bloque: un demo comentado no cuenta como puesto. */
const leer = (ruta: string) => readFileSync(resolve(RAIZ, ruta), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

type Demo = { src: string; poster: string; label: string };

/** Los demos escritos en un archivo: `src`, `poster` y `label`, en ese orden, con assetPath. */
function demosDe(ruta: string, patron: RegExp): Demo[] {
    return Array.from(leer(ruta).matchAll(patron), ([, src, poster, label]) => ({ src, poster, label }));
}

const EN_PAGINA =
    /<DemoPlayer\s+src=\{assetPath\("([^"]+)"\)\}\s+poster=\{assetPath\("([^"]+)"\)\}\s+label="([^"]+)"\s*\/>/g;
const EN_PORTADA = /src: assetPath\("([^"]+)"\),\s+poster: assetPath\("([^"]+)"\),\s+label: "([^"]+)"/g;

const PORTADA = demosDe("src/components/ui/HeroDemoShowcase.tsx", EN_PORTADA);
const PAGINAS: [pagina: string, seccion: string, label: string][] = [
    ["smart-bim", "SmartBimSyncSection", "Smart BIM Sync"],
    ["smart-log", "BitacoraSection", "Smart Log"],
    ["smart-concepts", "SmartConceptsSection", "Smart Concepts"],
    ["smart-calendar", "CronogramaSection", "Smart Calendar"],
];

describe("el demo de cada página de módulo", () => {
    it("la portada trae los cuatro", () => {
        expect(PORTADA.map((d) => d.label)).toEqual(PAGINAS.map(([, , label]) => label));
    });

    it.each(PAGINAS)("/%s enseña su demo, el mismo de la portada", (pagina, seccion, label) => {
        expect(leer(`src/app/${pagina}/page.tsx`)).toContain(`<${seccion} />`);
        expect(demosDe(`src/components/ui/${seccion}.tsx`, EN_PAGINA)).toEqual(PORTADA.filter((d) => d.label === label));
    });

    it.each(["SmartBimSyncSection", "SmartConceptsSection"])("%s: debajo del demo dice qué es de pago", (seccion) => {
        const fuente = leer(`src/components/ui/${seccion}.tsx`);
        const demo = fuente.indexOf("<DemoPlayer");
        const nota = fuente.indexOf("{NOTA_DEMO}");
        expect(demo).toBeGreaterThan(-1);
        expect(nota).toBeGreaterThan(demo);
        expect(fuente.slice(demo, nota)).not.toContain("</motion.div>");
        expect(NOTA_DEMO).toBe("El análisis de precio con IA y el PDF vienen en los planes de pago.");
    });

    it("cada video y su portada están en public/", () => {
        for (const { src, poster } of PORTADA) {
            for (const ruta of [src, poster]) expect(existsSync(resolve(RAIZ, "public", ruta.slice(1))), ruta).toBe(true);
        }
    });

    it("no quedan demos que nadie usa en public/videos", () => {
        const usados = new Set(PORTADA.flatMap(({ src, poster }) => [src, poster]));
        const sueltos = readdirSync(resolve(RAIZ, "public/videos"))
            .filter((nombre) => nombre.startsWith("demo-"))
            .filter((nombre) => !usados.has(`/videos/${nombre}`));
        expect(sueltos).toEqual([]);
    });
});
