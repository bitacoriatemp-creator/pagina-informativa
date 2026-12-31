import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Google va directo a la lista de cuentas de Google (Luis, 2026-12-03), no al
 * alta de la app.
 *
 * www no puede armar el viaje a Google (la llave de un solo uso vive en la app),
 * así que el enlace abre la entrada /auth/google de la app, que reemplaza la página
 * por Google. Contrato con la app: frontend-bitacoria/src/app/auth/google/page.tsx.
 *
 * 2026-12-30 (JC): ya no está en el hero ("Continuar con Google") sino en /empezar
 * ("Entrar con Google"). El resto de esa pantalla se prueba en empezar.test.ts.
 */

describe("googleUrl", () => {
    beforeEach(() => {
        vi.resetModules();
        vi.unstubAllEnvs();
    });

    it("apunta a la entrada directa de Google de la app, con el plan", async () => {
        const { googleUrl } = await import("../../../lib/appUrl");
        expect(googleUrl("draft")).toBe("https://app.bitacoria.com/auth/google?plan=draft");
    });

    it("el ciclo solo viaja con los planes de suscripción", async () => {
        const { googleUrl } = await import("../../../lib/appUrl");
        expect(googleUrl("resident", "monthly")).toBe(
            "https://app.bitacoria.com/auth/google?plan=resident&billing=monthly",
        );
        expect(googleUrl("draft", "monthly")).toBe("https://app.bitacoria.com/auth/google?plan=draft");
    });
});

describe("googleLoginUrl", () => {
    beforeEach(() => {
        vi.resetModules();
        vi.unstubAllEnvs();
    });

    // La app compara mode === "login", exacto: con otra cosa, si Google no abre, manda al registro.
    it("es la misma entrada, con mode=login y sin plan", async () => {
        const { googleLoginUrl } = await import("../../../lib/appUrl");
        expect(googleLoginUrl()).toBe("https://app.bitacoria.com/auth/google?mode=login");
    });
});

describe("Entrar con Google, en /empezar", () => {
    const EMPEZAR = readFileSync(resolve(__dirname, "../../../app/empezar/Empezar.tsx"), "utf8");
    const HERO = readFileSync(resolve(__dirname, "../HeroHybrid.tsx"), "utf8");

    it("es un enlace a la entrada directa, con la G, para quien ya tiene cuenta", () => {
        expect(EMPEZAR).toMatch(
            /<a href=\{googleLoginUrl\(\)\}[^>]*>\s*<GoogleG size=\{\d+\} \/>\s*Entrar con Google\s*<\/a>/,
        );
        expect(EMPEZAR.match(/googleLoginUrl\(/g) ?? []).toHaveLength(1);
        // Con el plan (googleUrl), si Google no abre la app manda a las preguntas del registro.
        expect(EMPEZAR).not.toMatch(/\bgoogleUrl\b/);
    });

    it("el hero ya no enlaza a la app: ni a Google ni al alta", () => {
        expect(HERO).not.toMatch(/@\/lib\/appUrl|googleUrl|googleLoginUrl|registerUrl/);
        expect(HERO).not.toMatch(/Continuar con (Google|correo|Apple)/);
    });
});
