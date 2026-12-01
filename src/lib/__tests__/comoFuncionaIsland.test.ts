import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ACENTO, TEMA_APP, type Tema } from "../../components/ui/como-funciona/piezas/tokens";
import { OBRA_EJEMPLO } from "../comoFunciona/concepts";
import {
    CABECERA_ISLA,
    CABECERA_PANTALLA,
    CABECERA_POR_QUE,
    CABECERA_SENALES,
    CITA_RECORRIDO,
    DESCRIPCION_ISLA,
    DESCRIPCION_PANTALLA,
    ESTADOS_ISLA,
    ETIQUETA_ISLA_PANTALLA,
    ETIQUETA_TARJETAS,
    FRASE_PANTALLA,
    ISLA_OBRA_EN_MARCHA,
    LEYENDA_ISLA,
    LLAMADAS_PANTALLA,
    NOMBRES_ISLA,
    ORDEN_ISLA,
    PANTALLA_APP,
    PARTIDAS_HOY,
    RAZONES_ISLA,
    TARJETAS_MODULOS,
    alternarModulo,
    lineaGuia,
    type ModuloDeLaIsla,
} from "../comoFunciona/island";
import { DIA_EJEMPLO, LINEA_GUIA, PARTIDAS_DE_HOY } from "../comoFunciona/log";

/**
 * /smart-island (plan de las páginas de módulos del 2026-11-29, sección 8.5; fase 6).
 *
 * 1. Los metadatos y las frases que se van.
 * 2. La isla con el multipanel que corre en producción (alternarModulo, con la
 *    regla del teléfono) y lo que IslaApp conserva y agrega.
 * 3. Los textos de los bloques 2 a 5: los literales de la app de hoy y los del
 *    plan; la guía del día cuadra con las partidas de Smart Log (log.ts).
 * 4. Los candados de la sección: listas, enlaces, letra, opacidades e iconos. La
 *    letra de las islas va aparte: IslaApp la escribe en em, no con clases.
 *
 * Las frases prohibidas de la sección 5 del plan ya las revisa comoFunciona.test.ts
 * en estos mismos archivos. Imports relativos: vitest no resuelve el alias "@/".
 */

const RAIZ = process.cwd();

const RUTAS = {
    island: "src/lib/comoFunciona/island.ts",
    seccion: "src/components/ui/SmartIslandShowcase.tsx",
    pagina: "src/app/smart-island/page.tsx",
    contenido: "src/app/smart-island/Contenido.tsx",
    isla: "src/components/ui/como-funciona/piezas/IslaApp.tsx",
    pantalla: "src/components/ui/como-funciona/piezas/PantallaApp.tsx",
    telefono: "src/components/ui/como-funciona/piezas/MarcoTelefono.tsx",
} as const;

/** Los archivos de esta página: los que se escriben para ella o cambian con ella. */
const ARCHIVOS = Object.values(RUTAS);

/**
 * Lo que queda del archivo sin sus comentarios (igual que textoVisible de
 * comoFunciona.test.ts): los comentarios cuentan a propósito qué decía antes un
 * texto, y una frase que se fue seguiría "encontrándose" ahí.
 */
function textoVisible(fuente: string): string {
    const SALTO = String.fromCharCode(10);
    return fuente
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(SALTO)
        .filter((l) => !l.trim().startsWith("//"))
        .join(SALTO);
}

function visibleDe(ruta: string): string {
    return textoVisible(readFileSync(resolve(RAIZ, ruta), "utf8"));
}

/* ═══ 1. Metadatos y frases que se van ═══ */

describe("metadatos de /smart-island", () => {
    it("la descripción es la del plan", () => {
        expect(DESCRIPCION_ISLA).toBe("La navegación de BitacorIA: tres módulos y un indicador, siempre al alcance.");
    });

    it("page.tsx usa esa descripción, sin openGraph, y conserva su único h1, el oculto", () => {
        const pagina = visibleDe(RUTAS.pagina);
        expect(pagina).toContain("description: DESCRIPCION_ISLA");
        expect(pagina).not.toContain("openGraph");
        expect(pagina.match(/<h1\b/g) ?? []).toHaveLength(1);
        expect(pagina).toContain('<h1 className="sr-only">Smart Island: la navegación flotante de BitacorIA</h1>');
    });

    it("la sección y sus piezas no traen otro h1", () => {
        for (const ruta of [RUTAS.seccion, RUTAS.contenido, RUTAS.isla, RUTAS.pantalla, RUTAS.telefono]) {
            expect(visibleDe(ruta), ruta).not.toMatch(/<h1\b/);
        }
    });
});

describe("las frases que se van de /smart-island", () => {
    const SE_VAN = [
        "sin menús complejos ni curva de aprendizaje",
        "Se adapta a tu scroll",
        "Cero menús complejos",
        "Sin curvas de aprendizaje",
        "el asistente flotante",
    ];
    // Tampoco se afirman atajos de teclado (plan 8.5).
    const ATAJOS = ["atajo", "ctrl+", "cmd+"];

    it.each(ARCHIVOS)("%s", (ruta) => {
        const visible = visibleDe(ruta).toLowerCase();
        expect([...SE_VAN, ...ATAJOS].filter((frase) => visible.includes(frase.toLowerCase()))).toEqual([]);
    });
});

/* ═══ 2. La isla ═══ */

describe("la isla con el multipanel de producción (alternarModulo)", () => {
    it("un clic enciende el módulo y otro clic lo apaga", () => {
        expect(alternarModulo([], "concepts")).toEqual(["concepts"]);
        expect(alternarModulo(["concepts"], "concepts")).toEqual([]);
        expect(alternarModulo([], "log")).toEqual(["log"]);
        expect(alternarModulo(["log"], "log")).toEqual([]);
    });

    it("Smart Concepts y Smart Calendar quedan encendidos a la vez y cada uno se apaga por su lado", () => {
        let encendidos: ModuloDeLaIsla[] = alternarModulo([], "concepts");
        encendidos = alternarModulo(encendidos, "calendar");
        expect(encendidos).toEqual(["concepts", "calendar"]);
        encendidos = alternarModulo(encendidos, "concepts");
        expect(encendidos).toEqual(["calendar"]);
    });

    it("en escritorio, Smart Log abre y cierra su hoja sin tocar a los otros dos", () => {
        const conLaHoja = alternarModulo(["concepts", "calendar"], "log");
        expect(conLaHoja).toEqual(["concepts", "log", "calendar"]);
        expect(alternarModulo(conLaHoja, "log")).toEqual(["concepts", "calendar"]);
        // Sin el tercer parámetro es escritorio: la hoja y los paneles conviven.
        expect(alternarModulo(["log"], "concepts")).toEqual(["concepts", "log"]);
        expect(alternarModulo(["log"], "concepts", false)).toEqual(["concepts", "log"]);
    });

    it("en el teléfono, tocar otro módulo con la hoja abierta la cierra; si ya estaba abierto, solo se destapa", () => {
        // chat/page.tsx:776-783 y BitacoraLogPanel.tsx:107-119 de la app.
        expect(alternarModulo(["log"], "concepts", true)).toEqual(["concepts"]);
        expect(alternarModulo(["concepts", "log"], "concepts", true)).toEqual(["concepts"]);
        expect(alternarModulo(["log", "calendar"], "concepts", true)).toEqual(["concepts", "calendar"]);
        // Sin la hoja abierta, o al tocar Smart Log, es igual que en escritorio.
        expect(alternarModulo(["concepts"], "concepts", true)).toEqual([]);
        expect(alternarModulo(["concepts"], "calendar", true)).toEqual(["concepts", "calendar"]);
        expect(alternarModulo(["concepts", "log"], "log", true)).toEqual(["concepts"]);
        expect(alternarModulo(["concepts"], "log", true)).toEqual(["concepts", "log"]);
    });

    it("devuelve los encendidos en el orden de la isla, sin cambiar el arreglo que recibe", () => {
        const antes: readonly ModuloDeLaIsla[] = ["calendar"];
        expect(alternarModulo(antes, "concepts")).toEqual(["concepts", "calendar"]);
        expect(antes).toEqual(["calendar"]);
        expect(ORDEN_ISLA).toEqual(Object.keys(NOMBRES_ISLA));
        expect(Object.values(NOMBRES_ISLA)).toEqual(["Smart Concepts", "Smart Log", "Smart Calendar"]);
    });
});

describe("IslaApp", () => {
    const fuente = visibleDe(RUTAS.isla);

    it("conserva sus propiedades (las usan Smart BIM y las islas fijas) y agrega activos y anilloPresionado", () => {
        const propiedades = [
            "tema",
            "hover",
            "activo",
            "activos",
            "siguiente",
            "conDatos",
            "ambar",
            "sincronizado",
            "cometaQuieto",
            "globo",
            "interactiva",
            "anilloPresionado",
            "etiquetaAccesible",
            "className",
        ];
        const interfaz = fuente.slice(fuente.indexOf("interface Props"), fuente.indexOf("const MODULOS"));
        expect(propiedades.filter((nombre) => !new RegExp(`\\b${nombre}\\?:`).test(interfaz))).toEqual([]);
        expect(fuente).toContain("export type ModuloIsla");
    });

    it("el anillo del estado presionado es solo de la interactiva y va apagado por omisión", () => {
        expect(fuente).toContain("anilloPresionado = false");
        expect(fuente).toMatch(/interactiva && anilloPresionado/);
    });

    it("el globo de BIM Sync lleva la marca de BitacorIA de la app, no el cubo", () => {
        const globo = fuente.slice(fuente.indexOf("function GloboBim"), fuente.indexOf("export default function IslaApp"));
        expect(globo.length).toBeGreaterThan(0);
        expect(globo).toContain('assetPath("/images/logo_solo_dibujo.png")');
        expect(globo).toContain('alt=""');
        expect(globo).toContain('aria-hidden="true"');
        expect(globo).not.toContain("<Box");
        expect(fuente).toContain('import Image from "next/image"');
    });

    it("la marca del globo va en su proporción, de 14 x 27 como en la app, y no en un cuadro", () => {
        // BitacoriaMark size={14} (SmartIsland.tsx:714 de la app) con el height:auto del
        // preflight: el PNG mide 278 x 528. Se declara 14 x 27 para que next/image no avise.
        const globo = fuente.slice(fuente.indexOf("function GloboBim"), fuente.indexOf("export default function IslaApp"));
        expect(globo).toContain("width={14}");
        expect(globo).toContain("height={27}");
        expect(globo).toContain("style={{ width: EM.marca }}");
        expect(globo).not.toContain("height: EM.marca");
    });

    it("la interactiva enciende con alternarModulo, con el ancho del teléfono leído en el clic, y no desliza la pastilla", () => {
        expect(fuente).toContain("alternarModulo(actual, m, movil)");
        expect(fuente).toContain('window.matchMedia("(max-width: 767px)")');
        expect(fuente).not.toContain("layoutId");
        expect(fuente).toContain("aria-pressed");
    });

    it("el bloque 1 monta la isla interactiva fiel a la app (sin el anillo)", () => {
        const seccion = visibleDe(RUTAS.seccion);
        expect(seccion).toContain("interactiva");
        expect(seccion).not.toContain("anilloPresionado");
    });
});

/* ═══ 3. Los bloques ═══ */

describe("bloque 1: cabecera y leyenda", () => {
    it("dice lo del plan", () => {
        expect(CABECERA_ISLA.titulo).toEqual({ texto: "El software trabaja para ti.", destacado: "para ti." });
        expect(CABECERA_ISLA.bajada).toBe("No al revés. Por eso en la isla hay tres módulos y un indicador. Todo lo demás, guardado.");
        expect(LEYENDA_ISLA).toEqual({
            cursor: "Pasa el cursor: el nombre aparece cuando lo necesitas.",
            tactil: "Toca un módulo.",
        });
    });
});

describe("bloque 2: la pantalla principal de la app", () => {
    it("lleva la cabecera del plan", () => {
        expect(CABECERA_PANTALLA.etiqueta).toBe("Menos botones");
        expect(CABECERA_PANTALLA.titulo.texto).toBe("Toda la pantalla, de un vistazo.");
    });

    it("el saludo, la insignia y la caja son los literales de la app de hoy con una obra en marcha", () => {
        // heroChat.ts:92 y :105; ChatInputArea.tsx:327 (con su puntos suspensivos de un solo signo).
        expect(PANTALLA_APP.titulo).toBe("¿Qué pasó hoy en obra, ingeniero?");
        expect(PANTALLA_APP.insignia).toBe("Catálogo activo");
        expect(PANTALLA_APP.placeholder).toBe("Cuéntame qué pasó en obra, sube una foto o pregúntame por el cronograma…");
    });

    it("las pastillas son las de la app, con la de la bitácora resaltada", () => {
        // heroChat.ts:153 y :157; chat/page.tsx:5123. Con todo aplicado, el siguiente paso es la bitácora.
        expect(PANTALLA_APP.pastillas.map((p) => p.texto)).toEqual([
            "Revisar mi catálogo",
            "Revisar mi cronograma",
            "Registrar avance de hoy",
        ]);
        expect(PANTALLA_APP.pastillas.map((p) => p.modulo)).toEqual(["concepts", "calendar", "log"]);
        expect(PANTALLA_APP.pastillas.filter((p) => p.principal).map((p) => p.texto)).toEqual(["Registrar avance de hoy"]);
    });

    it("la guía del día es la de Smart Log: las partidas que corren el jueves 3 de diciembre", () => {
        // Ejemplo 7.1: ese día corren 3.02 (del martes 1 al martes 22) y 3.04 (del miércoles 2
        // al sábado 5). La cuenta sale de log.ts, no de un número escrito aquí.
        // guiaDelDia.ts:23, :43-45 y :95-110 de la app.
        expect([DIA_EJEMPLO.dia, DIA_EJEMPLO.mes]).toEqual([3, "diciembre"]);
        expect(PARTIDAS_DE_HOY.map((p) => p.clave)).toEqual(["3.02", "3.04"]);
        for (const partida of PARTIDAS_DE_HOY) {
            expect(DIA_EJEMPLO.dia, partida.clave).toBeGreaterThanOrEqual(partida.inicio);
            expect(DIA_EJEMPLO.dia, partida.clave).toBeLessThanOrEqual(partida.fin);
        }
        expect(PARTIDAS_HOY).toBe(PARTIDAS_DE_HOY.length);
        expect(PANTALLA_APP.guia).toBe(LINEA_GUIA);
        expect(PANTALLA_APP.guia).toBe("Hoy · 2 partidas · Siguiente: registra avance");
        expect(lineaGuia(1)).toBe("Hoy · 1 partida · Siguiente: registra avance");
    });

    it("la obra es la del ejemplo 7.1", () => {
        expect(PANTALLA_APP.obra).toBe(OBRA_EJEMPLO.nombre);
    });

    it("las cuatro llamadas van en el orden del plan y la frase cierra el bloque", () => {
        expect(LLAMADAS_PANTALLA.map((l) => l.parte)).toEqual(["menu", "isla", "guia", "caja"]);
        expect(LLAMADAS_PANTALLA.map((l) => l.texto)).toEqual([
            "El menú de la obra: frentes, biblioteca, equipo y configuración, guardados hasta que los necesitas.",
            "La isla: tus tres módulos y el indicador de conexión.",
            "La guía del día: qué toca hoy.",
            "Una sola caja: escribe o manda una foto.",
        ]);
        expect(FRASE_PANTALLA).toBe("Tres módulos y un indicador en la isla. Todo lo demás, guardado.");
    });

    it("la réplica no tiene controles, su titular va en un p con font-serif y su isla es la de la obra en marcha", () => {
        const pantalla = visibleDe(RUTAS.pantalla);
        expect(pantalla).not.toMatch(/<button\b|tabIndex|cursor-pointer|hover:/);
        expect(pantalla).toMatch(/<p\b[^>]*font-serif/);
        expect(pantalla).not.toMatch(/<h[1-6]\b/);
        expect(pantalla).toContain("{...ISLA_OBRA_EN_MARCHA}");
    });

    it("la isla de la obra en marcha va morada, sin cometa y con el punto que late en Smart Log", () => {
        // Con todo aplicado el siguiente paso es registrar el avance, en la pestaña de la
        // bitácora (heroChat.ts:262-268; chat/page.tsx:230-234 y :4272; SmartIsland.tsx:367-374):
        // late el mismo paso que dicen la guía del día y la pastilla resaltada.
        expect(ISLA_OBRA_EN_MARCHA).toEqual({ sincronizado: true, cometaQuieto: true, siguiente: "log" });
        expect(PANTALLA_APP.pastillas.find((p) => p.principal)?.modulo).toBe(ISLA_OBRA_EN_MARCHA.siguiente);
        expect(PANTALLA_APP.guia).toContain("Siguiente: registra avance");
        expect(ETIQUETA_ISLA_PANTALLA).toContain("uno que late en Smart Log");
    });

    it("con menos de 768 px la isla sale del encabezado y va en una barra al pie, como en la app; en cada ancho se ve una sola", () => {
        // ChatHeader.tsx:103 (ocultarIsla) y chat/page.tsx:4378-4411 de la app: la barra mide
        // 64 px, lleva el segundo fondo al 90 % y una raya arriba. Con display none (hidden),
        // la que no se ve tampoco la anuncia el lector de pantalla.
        const pantalla = visibleDe(RUTAS.pantalla);
        expect(pantalla.match(/<IslaApp\b/g) ?? []).toHaveLength(1);
        const usos = Array.from(pantalla.matchAll(/<IslaDeLaPantalla\b[^>]*\/>/g)).map((m) => m[0]);
        expect(usos).toHaveLength(2);
        // En el encabezado, desde md.
        expect(usos.filter((uso) => uso.includes('className="hidden md:block"'))).toHaveLength(1);
        // En la barra del pie, abajo de md, sin desenfoque (abajo de 768 px no hay backdrop-filter).
        const barra = pantalla.match(/<div\s+className="([^"]*)"[^>]*>\s*<IslaDeLaPantalla\b/);
        expect(barra?.[1].split(" ")).toEqual(expect.arrayContaining(["md:hidden", "h-16", "border-t"]));
        expect(barra?.[0]).toContain("conAlfa(p.fondo2, 0.9)");
        expect(pantalla).not.toContain("backdrop");
    });

    it("la descripción para lectores de pantalla no dice dónde va la isla", () => {
        // En computadora va en el encabezado y en el teléfono, en la barra del pie.
        const conIsla = DESCRIPCION_PANTALLA.split(". ").filter((frase) => frase.includes("isla"));
        expect(conIsla).toHaveLength(1);
        expect(conIsla[0]).not.toMatch(/\b(arriba|abajo|encabezado|pie|barra)\b/i);
    });

    it("los números de las llamadas van en font-sans, sobre la réplica y en la lista", () => {
        // Plan, sección 6: dentro de una VentanaApp todo va en font-sans.
        expect(visibleDe(RUTAS.pantalla)).not.toContain("font-mono");
        const seccion = visibleDe(RUTAS.seccion);
        const numero = seccion.slice(seccion.indexOf("function NumeroLlamada"), seccion.indexOf("function BloqueSenales"));
        expect(numero).toContain("font-sans");
        expect(numero).not.toContain("font-mono");
    });
});

describe("bloque 3: cómo te habla la isla", () => {
    it("lleva la cabecera del plan", () => {
        expect(CABECERA_SENALES.etiqueta).toBe("Cómo te habla la isla");
        expect(CABECERA_SENALES.titulo.texto).toBe("Un punto te dice qué sigue.");
    });

    it("son siete islas con las frases del plan, en orden", () => {
        // La 02 dice «En computadora»: el nombre sale con el cursor, y en el teléfono no hay cursor.
        expect(ESTADOS_ISLA.map((e) => e.frase)).toEqual([
            "En reposo: cuatro iconos, sin texto.",
            "En computadora, el nombre aparece al pasar el cursor.",
            "Un punto que late: tu siguiente paso.",
            "Módulo abierto: su color se queda encendido. Un clic abre, otro cierra.",
            "Punto ámbar: hay un catálogo pendiente de revisión.",
            "Morado: tu catálogo y tu cronograma ya están conectados.",
            "En el teléfono vive abajo, al alcance del pulgar.",
        ]);
    });

    it("cada isla enseña solo lo que dice su frase", () => {
        const [reposo, nombre, siguiente, abierto, ambar, conectada, telefono] = ESTADOS_ISLA;
        expect(reposo.isla).toEqual({});
        expect(Object.keys(nombre.isla)).toEqual(["hover"]);
        expect(Object.keys(siguiente.isla)).toEqual(["siguiente"]);
        // Con el multipanel, Smart Concepts y Smart Calendar encendidos a la vez.
        expect(abierto.isla).toEqual({ activos: ["concepts", "calendar"] });
        // Solo el ámbar, sin otro punto en ese botón.
        expect(ambar.isla).toEqual({ ambar: true });
        expect(conectada.isla).toEqual({ sincronizado: true });
        // El teléfono enseña dónde vive la isla. Su pantalla lleva el saludo de la obra en
        // marcha (el del bloque 2), así que su isla es la de esa misma obra.
        expect(telefono.isla).toEqual(ISLA_OBRA_EN_MARCHA);
        expect(telefono.telefono).toBe(true);
        expect(ESTADOS_ISLA.filter((e) => e.telefono).map((e) => e.id)).toEqual(["telefono"]);
    });

    it("lo de abrir dos a la vez lleva los matices del plan", () => {
        const nota = ESTADOS_ISLA[3].nota ?? "";
        expect(nota).toContain("Smart Concepts y Smart Calendar pueden quedar abiertos a la vez");
        expect(nota).toContain("1024 px");
        expect(nota).toContain("se enciman");
    });

    it("la isla morada enlaza a /smart-bim con el texto del plan", () => {
        expect(ESTADOS_ISLA[5].enlace).toEqual({ texto: "Conoce Smart BIM Sync", href: "/smart-bim" });
        expect(ESTADOS_ISLA.filter((e) => e.enlace).map((e) => e.id)).toEqual(["conectada"]);
    });

    it("en la sección, cada isla fija lleva su frase como nombre y su estado, y la del teléfono va en su marco", () => {
        const seccion = visibleDe(RUTAS.seccion);
        expect(seccion).toContain("etiquetaAccesible={estado.frase}");
        // La del teléfono también toma su estado de ESTADOS_ISLA.
        expect(seccion.match(/\{\.\.\.estado\.isla\}/g) ?? []).toHaveLength(2);
        expect(seccion).toContain("<MarcoTelefono");
        expect(seccion).toContain("{PANTALLA_APP.titulo}");
    });

    it("la tarjeta del teléfono va sola y centrada en el último renglón, del ancho de las demás", () => {
        const seccion = visibleDe(RUTAS.seccion);
        const celda = seccion.slice(seccion.indexOf("function CeldaEstado"), seccion.indexOf("function BloquePorQue"));
        // En sm y md abarca las dos columnas con el ancho de una (con gap-4, la mitad menos
        // 0.5 rem) y va centrada; desde lg va en la columna del medio, estirada a su ancho.
        expect(seccion).toMatch(/<ol role="list" className="[^"]*\bgrid gap-4 sm:grid-cols-2\b[^"]*\blg:grid-cols-3"/);
        const clases = celda.match(/telefono \? "(sm:col-span-2[^"]*)"/)?.[1].split(" ") ?? [];
        expect(clases).toEqual(
            expect.arrayContaining([
                "sm:col-span-2",
                "sm:mx-auto",
                "sm:w-[calc(50%-0.5rem)]",
                "lg:col-span-1",
                "lg:col-start-2",
                "lg:mx-0",
                "lg:w-auto",
            ]),
        );
        // El teléfono arriba y la frase abajo, como las otras seis: sin fila ni anchos fijos.
        expect(celda).not.toMatch(/sm:flex-row|lg:col-span-3|sm:w-\[19rem\]|sm:justify-center|sm:p-8/);
    });

    it("el teléfono lleva la sombra de su tema, corta, que se apaga dentro del relleno de su franja", () => {
        const telefono = visibleDe(RUTAS.telefono);
        expect(telefono).not.toContain("MARCO_REPLICA.sombra");
        expect(telefono).toContain("boxShadow: SOMBRA[tema]");
        const sombras = Array.from(telefono.matchAll(/(claro|oscuro): "0 (\d+)px (\d+)px (rgba\([^)]*\))"/g));
        expect(sombras.map((m) => m[1]).sort()).toEqual(["claro", "oscuro"]);
        // La franja del teléfono lleva 32 px de relleno arriba y abajo (py-8). A los lados, la
        // tarjeta (overflow-hidden) recorta la sombra por dentro de su borde de 1 px: en la más
        // angosta, 272 px a 320 de pantalla, quedan 25 px (272 menos 2 de borde, menos el marco
        // de 220, entre 2).
        expect(visibleDe(RUTAS.seccion)).toContain('telefono ? "px-4 py-8"');
        for (const [, tema, abajo, difuminado, color] of sombras) {
            // El mismo color que sombraPop de ese tema.
            expect(TEMA_APP[tema as Tema].sombraPop, tema).toContain(color);
            // Abajo se apaga a desplazamiento más difuminado; arriba, a difuminado menos
            // desplazamiento, y a los lados, al difuminado.
            expect(Number(abajo) + Number(difuminado), tema).toBeLessThanOrEqual(32);
            expect(Number(difuminado) - Number(abajo), tema).toBeLessThanOrEqual(32);
            expect(Number(difuminado), tema).toBeLessThanOrEqual(25);
        }
    });
});

describe("bloque 4: por qué así", () => {
    it("lleva la cabecera del plan", () => {
        expect(CABECERA_POR_QUE.etiqueta).toBe("Por qué así");
        expect(CABECERA_POR_QUE.titulo).toEqual({ texto: "Menos pantallas que aprender. Más obra.", destacado: "Más obra." });
    });

    it("son los cuatro textos del plan, y ningún título repite el de la página", () => {
        const tituloDeLaPagina = CABECERA_ISLA.titulo.texto.replace(/\.$/, "").toLowerCase();
        expect(RAZONES_ISLA.filter((r) => r.titulo.toLowerCase() === tituloDeLaPagina).map((r) => r.titulo)).toEqual([]);
        expect(RAZONES_ISLA).toEqual([
            {
                titulo: "Sencilla de aprender",
                texto: "Tres módulos: catálogo, bitácora y cronograma. Cada uno abre con un clic y se cierra con otro.",
            },
            {
                titulo: "Sin saturarte de botones",
                texto: "En lugar de barras llenas de botones, lo que no usas todos los días está guardado en el menú de la obra.",
            },
            {
                titulo: "Minimalismo con intención",
                texto: "Las mejores herramientas esconden la complejidad y dejan a la vista solo lo que sigue. La isla te lo marca con un punto.",
            },
            {
                titulo: "Tú confirmas",
                texto: "Tú cuentas qué pasó o mandas la foto. BitacorIA ordena, te pregunta y te propone; tú confirmas.",
            },
        ]);
    });

    it("los títulos de las cuatro razones se reparten en renglones parejos (text-balance)", () => {
        const titulos = visibleDe(RUTAS.seccion).match(/<h4 className="[^"]*"/g) ?? [];
        expect(titulos.length).toBeGreaterThan(0);
        expect(titulos.filter((h4) => !/\btext-balance\b/.test(h4))).toEqual([]);
    });

    it("la cita es la del último paso del recorrido de bienvenida de la app, literal", () => {
        // tourSteps.ts:97-104 de la app: igual en todos los estados del recorrido.
        expect(CITA_RECORRIDO.texto).toBe("Desde aquí abre el catálogo, el cronograma y la bitácora. Listo, ya sabe lo esencial.");
        expect(CITA_RECORRIDO.titulo).toBe("Sus paneles");
    });

    it("el pie de la cita dice que ese paso señala la isla: en la página no hay isla junto a la cita", () => {
        // En la app, «aquí» es la isla: el globo de ese paso la señala (tourSteps.ts:98-99).
        expect(CITA_RECORRIDO.fuente).toBe("último paso del recorrido de bienvenida de la app, que señala la isla");
        expect(visibleDe(RUTAS.seccion)).toContain("{CITA_RECORRIDO.fuente}");
    });
});

describe("bloque 5: tarjetas a los módulos", () => {
    it("son cuatro, a las páginas de los módulos y en el orden del plan", () => {
        expect(TARJETAS_MODULOS.map((t) => t.href)).toEqual(["/smart-concepts", "/smart-log", "/smart-calendar", "/smart-bim"]);
        expect(TARJETAS_MODULOS.map((t) => t.nombre)).toEqual(["Smart Concepts", "Smart Log", "Smart Calendar", "Smart BIM Sync"]);
    });

    it("cada una lleva el color de su módulo y una línea", () => {
        for (const tarjeta of TARJETAS_MODULOS) {
            expect(ACENTO[tarjeta.modulo]).toMatch(/^#[0-9A-F]{6}$/i);
            expect(tarjeta.linea.length).toBeGreaterThan(0);
            expect(tarjeta.linea.endsWith(".")).toBe(true);
        }
        expect(TARJETAS_MODULOS.map((t) => t.modulo)).toEqual(["concepts", "log", "calendar", "bim"]);
    });

    it("la línea de Smart Log dice lo de su página: tú decides si se anota", () => {
        // Plan 8.2, bajada del bloque A: «BitacorIA arma la nota y tú decides si se anota». La
        // tarjeta es de Sí o No y lo anotado no se edita (plan, sección 3).
        const log = TARJETAS_MODULOS.find((t) => t.modulo === "log");
        expect(log?.linea).toBe("La bitácora del día: mandas la foto, cuentas qué pasó y tú decides si se anota.");
        expect(TARJETAS_MODULOS.filter((t) => t.linea.includes("qué se anota")).map((t) => t.nombre)).toEqual([]);
    });

    it("la navegación de las tarjetas se llama «Producto», como la columna del menú del logo, y no cuenta módulos", () => {
        // Una de las cuatro tarjetas es Smart BIM Sync, que la página presenta como indicador.
        expect(ETIQUETA_TARJETAS).toBe("Producto");
        expect(ETIQUETA_TARJETAS).not.toMatch(/módulo/i);
        expect(visibleDe(RUTAS.seccion)).toContain("<nav aria-label={ETIQUETA_TARJETAS}");
    });

    it("la sección enlaza con Link de next/link, sin <a> ni anclas", () => {
        const seccion = visibleDe(RUTAS.seccion);
        expect(seccion).toContain('import Link from "next/link"');
        expect(seccion).toContain("<Link");
        expect(seccion).not.toMatch(/<a\s/);
        expect(seccion).not.toMatch(/href="#/);
    });
});

/* ═══ 4. Candados ═══ */

describe("candados de la página", () => {
    it.each(ARCHIVOS)("%s: toda ol y ul lleva role=\"list\"", (ruta) => {
        expect(visibleDe(ruta).match(/<(ol|ul)\b(?![^>]*role="list")[^>]*>/g) ?? []).toEqual([]);
    });

    it.each(ARCHIVOS)("%s: opacidades de Tailwind en múltiplos de 5 o con corchetes", (ruta) => {
        const opacidades = Array.from(
            visibleDe(ruta).matchAll(
                /(?:text|bg|border|ring|from|via|to|fill|stroke|shadow|outline|divide|placeholder)-(?:white|black|[a-z]+-\d{2,3}|\[[^\]]+\])\/(\d+)\b/g,
            ),
        );
        expect(opacidades.filter((m) => Number(m[1]) % 5 !== 0).map((m) => m[0])).toEqual([]);
    });

    it.each(ARCHIVOS)("%s: letra de 12 px o más en las clases de tamaño", (ruta) => {
        // Solo las clases text-[N px]. La letra de IslaApp va en em: se revisa abajo, en
        // "la letra de las islas que enseñan texto".
        const tamanos = Array.from(visibleDe(ruta).matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g));
        expect(tamanos.filter((m) => Number(m[1]) < 12).map((m) => m[0])).toEqual([]);
    });

    it.each(ARCHIVOS)("%s: sin fontFamily a mano y font-serif solo en el titular de la réplica", (ruta) => {
        const visible = visibleDe(ruta);
        expect(visible).not.toContain("fontFamily");
        if (visible.includes("font-serif")) expect([RUTAS.pantalla, RUTAS.seccion]).toContain(ruta);
    });

    it.each(ARCHIVOS)("%s: los iconos de lucide existen en la versión instalada", (ruta) => {
        const tipos = readFileSync(resolve(RAIZ, "node_modules/lucide-react/dist/lucide-react.d.ts"), "utf8");
        const nombres = Array.from(visibleDe(ruta).matchAll(/import\s*\{([^}]*)\}\s*from\s*"lucide-react"/g)).flatMap((m) =>
            m[1]
                .split(",")
                .map((n) => n.trim())
                .filter((n) => n.length > 0 && !n.startsWith("type ")),
        );
        expect(nombres.filter((nombre) => !tipos.includes(`declare const ${nombre}: `))).toEqual([]);
    });

    it("las réplicas toman el tema de TEMA_REPLICAS (tokens.ts), no uno escrito a mano", () => {
        const seccion = visibleDe(RUTAS.seccion);
        expect(seccion).toContain("TEMA_REPLICAS");
        expect(seccion).not.toMatch(/tema="(claro|oscuro)"/);
    });

    it("las cabeceras de los bloques llevan su parte en color dentro del título", () => {
        for (const cabecera of [CABECERA_ISLA, CABECERA_PANTALLA, CABECERA_SENALES, CABECERA_POR_QUE]) {
            expect(cabecera.titulo.destacado).toBeTruthy();
            expect(cabecera.titulo.texto).toContain(cabecera.titulo.destacado);
        }
    });
});

describe("la letra de las islas que enseñan texto", () => {
    // IslaApp escribe la etiqueta y el texto del globo en em, así que su letra depende del
    // tamaño con que se monta cada isla. Toda isla que abre una etiqueta (con hover, o la
    // interactiva) o que lleva el globo va a 17.6 px o más en el tamaño más chico de su
    // className. Una isla que recibe su estado con {...} enseña texto si ese estado puede
    // traer hover.
    const MINIMO_PX = 17.6;
    const BIM = "src/components/ui/como-funciona/BimComoFunciona.tsx";

    interface IslaMontada {
        jsx: string;
        /** Va en la barra de un MarcoTelefono: ahí solo llegan los estados con teléfono. */
        enElTelefono: boolean;
    }

    function islasDe(ruta: string): IslaMontada[] {
        const fuente = visibleDe(ruta);
        return Array.from(fuente.matchAll(/<IslaApp\b[\s\S]*?\/>/g)).map((m) => ({
            jsx: m[0],
            enElTelefono: /barra=\{\s*$/.test(fuente.slice(0, m.index ?? 0)),
        }));
    }

    function ensenaTexto({ jsx, enElTelefono }: IslaMontada): boolean {
        if (/\s(?:hover|globo|interactiva)(?=[\s=]|\/>)/.test(jsx)) return true;
        return Array.from(jsx.matchAll(/\{\.\.\.([\w.]+)\}/g)).some(([, nombre]) => {
            if (nombre === "ISLA_OBRA_EN_MARCHA") return Object.keys(ISLA_OBRA_EN_MARCHA).some((k) => k === "hover" || k === "globo");
            if (nombre === "estado.isla") {
                return ESTADOS_ISLA.some((e) => (e.telefono === true) === enElTelefono && e.isla.hover !== undefined);
            }
            // Un estado que esta prueba no conoce cuenta como si enseñara texto.
            return true;
        });
    }

    /** El tamaño más chico de las clases text-[N px] de la isla; NaN si no trae ninguna. */
    function letraMasChica({ jsx }: IslaMontada): number {
        const tamanos = Array.from(jsx.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g)).map((m) => Number(m[1]));
        return tamanos.length > 0 ? Math.min(...tamanos) : Number.NaN;
    }

    it("con la letra más chica de IslaApp (la etiqueta, 0.6875em), 17.6 px dan 12 px o más", () => {
        const fuente = visibleDe(RUTAS.isla);
        const inicio = fuente.indexOf("const EM = {");
        const medidas = fuente.slice(inicio, fuente.indexOf("};", inicio));
        const letras = Array.from(fuente.matchAll(/fontSize: (?:EM\.(\w+)|"(\d+(?:\.\d+)?)em")/g)).map((m) => {
            const enEm = m[2] ?? medidas.match(new RegExp(`\\b${m[1]}: "(\\d+(?:\\.\\d+)?)em"`))?.[1];
            return Number(enEm);
        });
        // Todas las letras de IslaApp entran en la cuenta, en em.
        expect(letras).toHaveLength((fuente.match(/fontSize:/g) ?? []).length);
        expect(letras.filter((em) => !Number.isFinite(em))).toEqual([]);
        const masChica = Math.min(...letras);
        expect(masChica).toBe(0.6875);
        expect(MINIMO_PX * masChica).toBeGreaterThanOrEqual(12);
    });

    it.each([RUTAS.seccion, RUTAS.pantalla, BIM])("%s: cada isla con etiqueta o con globo va a 17.6 px o más", (ruta) => {
        const islas = islasDe(ruta);
        expect(islas.length).toBeGreaterThan(0);
        const chicas = islas.filter(ensenaTexto).filter((isla) => !(letraMasChica(isla) >= MINIMO_PX));
        expect(chicas.map((isla) => isla.jsx)).toEqual([]);
    });

    it("la prueba reconoce qué islas de esta página enseñan texto", () => {
        // Sección: la del bloque 1 (interactiva), la del teléfono (no: su estado no trae hover)
        // y las del bloque 3 (sí: la 02 trae hover). Pantalla: la de la obra en marcha, que no.
        expect(islasDe(RUTAS.seccion).map(ensenaTexto)).toEqual([true, false, true]);
        expect(islasDe(RUTAS.seccion).map((isla) => isla.enElTelefono)).toEqual([false, true, false]);
        expect(islasDe(RUTAS.pantalla).map(ensenaTexto)).toEqual([false]);
        expect(islasDe(BIM).some(ensenaTexto)).toBe(true);
    });
});
