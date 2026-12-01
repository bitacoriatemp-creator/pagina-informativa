import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { REVALIDAR_EN_VIVO_SEGUNDOS, REVALIDAR_SEGUNDOS, usarEjemplo } from "../totales";
import {
    INTERVALO_EN_VIVO_MS,
    INTERVALO_MAXIMO_MS,
    MINIMO_USUARIOS,
    TOTALES_DEMO_DATOS,
    combinarTotales,
    formatearCifra,
    lugaresDeCifra,
    validarTotales,
} from "../totalesFormato";

/* La franja de logros de la portada (JC 2026-11-30): los totales llegan del
   backend y, si algo no cuadra, la franja no sale ("mejor nada que algo
   dudoso"). Segunda versión del mismo día: discreta, sobre el negro del hero
   y los planes, con la cifra fija que cambia como reloj cuando alguien se
   registra. */

const RAIZ = process.cwd();
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), "utf8");

describe("validarTotales: solo pasa una respuesta que cumple el contrato", () => {
    it("los dos números enteros y no negativos, arriba del mínimo", () => {
        expect(validarTotales({ usuarios: 120, obras: 340, actualizado_at: "2026-11-30T10:00:00Z" })).toEqual({
            usuarios: 120,
            obras: 340,
            ejemplo: false,
        });
    });

    it("lo que no es un objeto con los dos números no sirve", () => {
        for (const malo of [null, undefined, 3, "120", [], {}, { usuarios: 120 }, { obras: 340 }]) {
            expect(validarTotales(malo)).toBeNull();
        }
    });

    it("números que no son enteros, negativos o en texto no sirven", () => {
        expect(validarTotales({ usuarios: 120.5, obras: 340 })).toBeNull();
        expect(validarTotales({ usuarios: -1, obras: 340 })).toBeNull();
        expect(validarTotales({ usuarios: "120", obras: 340 })).toBeNull();
        expect(validarTotales({ usuarios: 120, obras: Number.NaN })).toBeNull();
    });

    it(`abajo de ${MINIMO_USUARIOS} usuarios, o sin obras, la franja no sale`, () => {
        expect(validarTotales({ usuarios: MINIMO_USUARIOS - 1, obras: 340 })).toBeNull();
        expect(validarTotales({ usuarios: MINIMO_USUARIOS, obras: 0 })).toBeNull();
        expect(validarTotales({ usuarios: MINIMO_USUARIOS, obras: 1 })).not.toBeNull();
    });
});

describe("los números de ejemplo nunca salen a producción", () => {
    it("solo con TOTALES_DEMO=true y fuera de producción", () => {
        expect(usarEjemplo({ TOTALES_DEMO: "true", NODE_ENV: "development" })).toBe(true);
        expect(usarEjemplo({ TOTALES_DEMO: "true", NODE_ENV: "production" })).toBe(false);
        expect(usarEjemplo({ NODE_ENV: "development" })).toBe(false);
        expect(usarEjemplo({ TOTALES_DEMO: "1", NODE_ENV: "development" })).toBe(false);
    });

    it("van marcados como ejemplo, para que la franja lo diga", () => {
        expect(TOTALES_DEMO_DATOS.ejemplo).toBe(true);
        // Lo que valida el contrato nunca viene marcado como ejemplo.
        expect(validarTotales({ usuarios: TOTALES_DEMO_DATOS.usuarios, obras: TOTALES_DEMO_DATOS.obras })?.ejemplo).toBe(false);
    });

    it("el build quita la rama de ejemplo: NODE_ENV se lee escrito tal cual", () => {
        const servidor = leer("src/lib/totales.ts");
        expect(servidor).toContain("TOTALES_DEMO: process.env.TOTALES_DEMO,");
        expect(servidor).toContain("NODE_ENV: process.env.NODE_ENV,");
        expect(servidor).not.toContain("= process.env)");
    });

    it("son fijos: nada simula registros ni sube la cifra solo (regla de Luis)", () => {
        const servidor = leer("src/lib/totales.ts");
        expect(servidor).toContain("if (usarEjemplo()) return TOTALES_DEMO_DATOS;");
        expect(servidor).not.toMatch(/uptime|Date\.now\(\)|setInterval/);
        expect(leer("src/lib/totalesFormato.ts")).not.toMatch(/uptime|Date\.now\(\)|setInterval/);
    });
});

describe("la cifra como reloj: cada dígito conserva su lugar", () => {
    it("se lee como en México y se parte en lugares contados desde la derecha", () => {
        expect(formatearCifra(1240)).toBe("1,240");
        expect(lugaresDeCifra(1240)).toEqual([
            { lugar: 4, caracter: "1" },
            { lugar: 3, caracter: "," },
            { lugar: 2, caracter: "2" },
            { lugar: 1, caracter: "4" },
            { lugar: 0, caracter: "0" },
        ]);
    });

    it("de 1,239 a 1,240 solo cambian las unidades y las decenas", () => {
        const antes = new Map(lugaresDeCifra(1239).map((l) => [l.lugar, l.caracter]));
        const despues = lugaresDeCifra(1240).filter((l) => antes.get(l.lugar) !== l.caracter);
        expect(despues.map((l) => l.lugar)).toEqual([1, 0]);
    });

    it("de 999 a 1,000 las unidades siguen en su lugar y aparecen la coma y el millar", () => {
        const antes = new Map(lugaresDeCifra(999).map((l) => [l.lugar, l.caracter]));
        const despues = lugaresDeCifra(1000);
        expect(despues.find((l) => l.lugar === 0)?.caracter).toBe("0");
        expect(antes.has(3)).toBe(false);
        expect(despues.find((l) => l.lugar === 3)?.caracter).toBe(",");
        expect(despues.find((l) => l.lugar === 4)?.caracter).toBe("1");
    });
});

describe("la cifra nunca da marcha atrás por una foto vieja de la ruta", () => {
    const actuales = { usuarios: 1240, obras: 3180, ejemplo: false };

    it("una respuesta más vieja (menor) o igual no cambia nada ni vuelve a pintar", () => {
        expect(combinarTotales(actuales, { usuarios: 1239, obras: 3180 })).toBe(actuales);
        expect(combinarTotales(actuales, { usuarios: 1240, obras: 3180 })).toBe(actuales);
    });

    it("una más nueva sube solo lo que subió", () => {
        expect(combinarTotales(actuales, { usuarios: 1241, obras: 3179 })).toEqual({
            usuarios: 1241,
            obras: 3180,
            ejemplo: false,
        });
    });

    it("la franja usa esa regla con cada respuesta", () => {
        expect(leer("src/components/ui/LogrosSection.tsx")).toContain(
            "setTotales((actuales) => combinarTotales(actuales, recibidos));",
        );
    });
});

describe("en vivo sin cargar al backend", () => {
    it("la ruta guarda la respuesta 20 segundos, escrito tal cual para Next", () => {
        const ruta = leer("src/app/api/totales/route.ts");
        expect(ruta).toContain(`export const revalidate = ${REVALIDAR_EN_VIVO_SEGUNDOS};`);
        expect(ruta).toContain("obtenerTotales(REVALIDAR_EN_VIVO_SEGUNDOS)");
        expect(REVALIDAR_EN_VIVO_SEGUNDOS).toBeLessThan(REVALIDAR_SEGUNDOS);
    });

    it("el navegador no pregunta más seguido de lo que la ruta guarda, y espacia si falla", () => {
        expect(INTERVALO_EN_VIVO_MS).toBeGreaterThanOrEqual(REVALIDAR_EN_VIVO_SEGUNDOS * 1000);
        expect(INTERVALO_MAXIMO_MS).toBeGreaterThan(INTERVALO_EN_VIVO_MS);
    });

    it("la franja pregunta a la ruta del sitio y nunca importa la lectura del servidor", () => {
        const franja = leer("src/components/ui/LogrosSection.tsx");
        expect(franja).toContain('fetch("/api/totales"');
        expect(franja).toContain('from "@/lib/totalesFormato"');
        expect(franja).not.toMatch(/from "@\/lib\/totales"/);
        expect(franja).not.toContain("process.env");
    });
});

describe("la franja respeta el lenguaje del sitio (JC 2026-11-30)", () => {
    const franja = leer("src/components/ui/LogrosSection.tsx");

    it("mismo negro del hero y de los planes, sin línea arriba", () => {
        expect(franja).toContain('"#060302"');
        expect(leer("src/components/ui/PlanesSection.tsx")).toContain('backgroundColor: "#060302"');
        expect(franja).not.toMatch(/border-t\b/);
    });

    it("la cifra está fija: nada cuenta hacia arriba ni entra al hacer scroll", () => {
        expect(franja).not.toContain("whileInView");
        expect(franja).not.toMatch(/animate\(\s*0/);
        // Al cargar la página nada se anima; solo cuando la cifra cambia.
        expect(franja).toContain("<AnimatePresence initial={entrarAnimado}");
    });

    it("el dígito nuevo baja desde arriba y el viejo sale por abajo", () => {
        expect(franja).toContain('initial={{ y: "-100%", opacity: 0 }}');
        expect(franja).toContain('exit={{ y: "100%", opacity: 0 }}');
    });

    it('con "reducir movimiento" la cifra cambia de golpe, sin el reloj', () => {
        expect(franja).toContain("const SIN_MOVIMIENTO = { duration: 0 } as const;");
        expect(franja).toMatch(/reducir\s*\?\s*SIN_MOVIMIENTO/);
    });
});
