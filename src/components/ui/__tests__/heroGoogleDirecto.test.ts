import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * "Continuar con Google" del hero va directo a la lista de cuentas de Google
 * (Luis, 2026-12-03), no al alta de la app.
 *
 * www no puede armar el viaje a Google (la llave de un solo uso vive en la app),
 * así que el botón abre la entrada /auth/google de la app, que reemplaza la página
 * por Google. El correo sigue abriendo el alta. Contrato con la app:
 * frontend-bitacoria/src/app/auth/google/page.tsx.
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

describe("el hero", () => {
    const fuente = readFileSync(resolve(__dirname, "../HeroHybrid.tsx"), "utf8");

    it("Google abre la entrada directa y el correo abre el alta", () => {
        expect(fuente).toMatch(/const handleGoogle = \(\) => window\.location\.assign\(googleUrl\("draft"\)\);/);
        expect(fuente).toMatch(/const handleCorreo = \(\) => window\.location\.assign\(registerUrl\("draft"\)\);/);
    });

    it("el botón con la G sigue diciendo Continuar con Google y llama a handleGoogle", () => {
        expect(fuente).toMatch(/onClick=\{handleGoogle\}[\s\S]{0,400}Continuar con Google/);
    });
});
