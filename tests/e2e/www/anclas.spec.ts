import { test, expect } from "@playwright/test";
import { registrarEvidencia } from "./_lib/evidencia";

/**
 * Anclas internas de las paginas de modulo, solo lectura: cada <a href="#...">
 * de la pagina apunta a un id que existe EN ESA MISMA pagina. Un ancla a una
 * seccion que vive en otra ruta no lleva a ningun lado (el navegador no
 * cambia de pagina, solo deja al visitante donde estaba).
 *
 * Historia: del 2026-09-12 al 2026-11-29 los tres "Ver siguiente modulo"
 * apuntaban a ids que vivian en otra pagina y esta spec los llevaba como
 * fallo esperado (test.fail). JC los quito el 2026-11-29; desde entonces la
 * spec afirma en positivo: ninguna ancla sin destino en su pagina.
 */

const PAGINAS = ["/smart-concepts", "/smart-log", "/smart-calendar"] as const;

for (const pagina of PAGINAS) {
    test(`${pagina}: cada <a href="#..."> apunta a un id de esta misma pagina`, async ({ page }, testInfo) => {
        const ev = registrarEvidencia(page, testInfo);
        const res = await page.goto(pagina, { waitUntil: "load" });
        expect(res?.status(), `GET ${pagina}`).toBe(200);

        const anclas = await page.locator('a[href^="#"]').evaluateAll((nodos) =>
            nodos.map((a) => ({
                href: a.getAttribute("href") ?? "",
                texto: (a.textContent ?? "").replace(/\s+/g, " ").trim(),
            })),
        );
        const ids = new Set(
            await page.locator("[id]").evaluateAll((nodos) => nodos.map((n) => n.id).filter(Boolean)),
        );

        const rotas = anclas.filter(({ href }) => !ids.has(decodeURIComponent(href.slice(1))));
        await ev.capturar(`anclas${pagina.replace(/\//g, "-")}`);
        ev.adjuntar();

        expect(
            rotas,
            `${pagina}: anclas sin destino en esta pagina -> ${rotas.map((r) => `${r.href} ("${r.texto}")`).join(", ") || "ninguna"}`,
        ).toEqual([]);
    });
}
