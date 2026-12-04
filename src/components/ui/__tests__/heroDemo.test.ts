import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * "Solicita una demo" del hero (Luis, 2026-12-04: más tamaño y protagonismo).
 *
 * Pasó de una línea de texto a una tarjeta-botón en bronce. Lo que no puede
 * cambiar sin querer: que lleve a /registro (llega a ventas), que diga lo mismo y
 * que no compita con "Continuar con correo", el único botón relleno en crema.
 */
const fuente = readFileSync(resolve(__dirname, "../HeroHybrid.tsx"), "utf8");
const inicio = fuente.indexOf('href="/registro"');
const bloque = fuente.slice(inicio, fuente.indexOf("</Link>", inicio));

describe("la demo del hero", () => {
    it("es un enlace a /registro con la pregunta y la acción", () => {
        expect(inicio).toBeGreaterThan(0);
        expect(bloque).toContain("¿Llevas varias obras o un equipo?");
        expect(bloque).toContain("Solicita una demo");
    });

    it("se ve más grande que el resto del bloque de alta (17 px) y lleva ícono", () => {
        expect(bloque).toMatch(/text-\[17px\][^"]*font-semibold[\s\S]*Solicita una demo/);
        expect(bloque).toContain("<Users ");
    });

    it("va en bronce, no en el crema relleno del botón de correo", () => {
        expect(bloque).toContain("border-[#c39767]");
        expect(bloque).not.toContain("bg-[#f5f0e8]");
    });
});
