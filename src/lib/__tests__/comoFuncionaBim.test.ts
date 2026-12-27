import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { PLAN_PRICING } from "../planes";
import { ANALISIS_MURO, CUENTAS_MURO, MURO, OBRA_EJEMPLO, type TerminoCuenta } from "../comoFunciona/concepts";
import { centavos, importeLinea, pesos, porcentajeLinea } from "../comoFunciona/formato";
import { GLOBO_BIM } from "../comoFunciona/island";
import { DIA_EJEMPLO, PARTIDA_MURO, TARJETA_REGISTRO } from "../comoFunciona/log";
import {
    AVANCE_MURO,
    CABECERA_AVANCE,
    CABECERA_LIMITES,
    CUENTAS_EJECUTADO,
    CUENTA_EJECUTADO,
    DIAS_DE_TRABAJO_MURO,
    EJECUTADO_ANTES,
    ESTACIONES,
    ETIQUETA_BARRA_AVANCE,
    FECHAS_MURO,
    FILA_CRONOGRAMA,
    FLECHAS_BIM,
    FRANJA_UNA_CUENTA,
    GUIA_DEL_DIA,
    LEYENDA_EJEMPLO_BIM,
    LIMITES,
    LINEA_ANTES,
    LINEA_DESPUES,
    MENSAJE_CONFIRMA,
    NODOS_BIM,
    NOTA_EJECUTADO,
    NOTA_REPORTE_IA,
    PARTES_CAMBIOS,
    PRESUPUESTO_OBRA,
    QUE_MUEVE_EJECUTADO,
    RENGLON_BITACORA,
    TARJETA_CONFIRMA,
    diaDeLaSemanaDelEjemplo,
    textoFilaCronograma,
    textoLinea,
} from "../comoFunciona/bim";

/**
 * Smart BIM Sync, la sección rehecha (plan de las páginas de módulos, 8.4, y
 * ejemplo 7.1, 2026-11-29).
 *
 * 1. Lo ejecutado del muro 3.02 y la línea del catálogo, antes y después del
 *    Confirmar, rehechos aquí desde los números de concepts.ts y log.ts y
 *    escritos con importeLinea y porcentajeLinea de formato.ts (lo pidió la
 *    revisión de la parada 1).
 * 2. Los días del muro en el cronograma: 19 días de trabajo, del martes 1 al
 *    martes 22 de diciembre, y la frase de la estación 2 armada con esos datos.
 * 3. Los textos que el plan pide literales, y los de la app que copian las
 *    réplicas.
 * 4. La sección: lo que se quedó, lo que se fue y los candados del plan, con
 *    el contraste de las etiquetas moradas y, en el mapa, la leyenda y el
 *    módulo de cada nombre para lectores de pantalla.
 *
 * Las frases prohibidas de estos archivos las revisa comoFunciona.test.ts.
 * Imports relativos: vitest no resuelve el alias "@/".
 */

const RAIZ = process.cwd();

/** Sin comentarios (como textoVisible de planes.test.ts y de comoFunciona.test.ts). */
function textoVisible(fuente: string): string {
    const SALTO = String.fromCharCode(10);
    return fuente
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(SALTO)
        .filter((l) => !l.trim().startsWith("//"))
        .join(SALTO);
}

/** El texto visible con los espacios y saltos de línea juntados en uno (el JSX parte las frases largas). */
function visibleDe(ruta: string): string {
    return textoVisible(readFileSync(resolve(RAIZ, ruta), "utf8")).replace(/\s+/g, " ");
}

/** La cuenta escrita en una línea: signo y valor con su unidad (sin rótulos). */
function enTexto(terminos: TerminoCuenta[]): string {
    return terminos
        .map((t) => [t.signo, t.unidad ? `${t.valor} ${t.unidad}` : t.valor].filter(Boolean).join(" "))
        .join(" ");
}

/* ═══ 1. Lo ejecutado y la línea del catálogo ═══ */

describe("ejemplo 7.1 en Smart BIM: el Confirmar del muro 3.02", () => {
    it("los datos de partida son los de concepts.ts y log.ts", () => {
        expect(AVANCE_MURO).toBe(15);
        expect(AVANCE_MURO).toBe(DIA_EJEMPLO.avance);
        expect(CUENTAS_MURO.cantidad).toBe(218.4);
        expect(CUENTAS_MURO.precioAjustado).toBe(470.92);
        expect([PARTIDA_MURO.clave, PARTIDA_MURO.nombre]).toEqual([MURO.clave, MURO.nombre]);
        expect(DIA_EJEMPLO.obra).toBe(OBRA_EJEMPLO.nombre);
        expect([DIA_EJEMPLO.dia, DIA_EJEMPLO.mes]).toEqual([3, "diciembre"]);
    });

    it("15 % × 218.40 × $470.92 = $15,427.34", () => {
        // Rehecho aquí con los literales del plan, sin usar las cuentas de bim.ts.
        const cantidadEjecutada = centavos((15 / 100) * 218.4);
        expect(cantidadEjecutada).toBe(32.76);
        expect(centavos(cantidadEjecutada * 470.92)).toBe(15427.34);
        expect(centavos(0.15 * 218.4 * 470.92)).toBe(15427.34);
        // bim.ts llega a lo mismo desde concepts.ts y log.ts.
        expect(CUENTAS_EJECUTADO.cantidadEjecutada).toBe(32.76);
        expect(CUENTAS_EJECUTADO.ejecutadoMuro).toBe(15427.34);
        expect(pesos(CUENTAS_EJECUTADO.ejecutadoMuro)).toBe("$15,427.34");
    });

    it("la cuenta de fuera de la ventana se escribe como en el plan", () => {
        expect(enTexto(CUENTA_EJECUTADO)).toBe("15 % × 218.40 m² × $470.92 = $15,427.34");
        expect(CUENTA_EJECUTADO.filter((t) => t.resultado).map((t) => t.valor)).toEqual(["$15,427.34"]);
        expect(CUENTA_EJECUTADO.map((t) => t.rotulo)).toEqual(["de avance", "de muro", "por m²", "ejecutado"]);
    });

    it("lo ejecutado de la obra pasa de $214,600 a $230,027.34", () => {
        expect(PRESUPUESTO_OBRA).toBe(1850000);
        expect(EJECUTADO_ANTES).toBe(214600);
        expect(CUENTAS_EJECUTADO.ejecutadoDespues).toBe(centavos(214600 + 15427.34));
        expect(CUENTAS_EJECUTADO.ejecutadoDespues).toBe(230027.34);
    });

    it("importeLinea y porcentajeLinea escriben como la línea de la app (revisión de la parada 1)", () => {
        // Pesos completos desde $1,000 y un decimal en el porcentaje (resumenCatalogo.ts:133-148 de la app).
        expect(importeLinea(1850000)).toBe("$1,850,000");
        expect(importeLinea(214600)).toBe("$214,600");
        expect(importeLinea(230027.34)).toBe("$230,027");
        expect(importeLinea(15427.34)).toBe("$15,427");
        // Abajo de $1,000 van los centavos, para que un avance chico no se lea "$0".
        expect(importeLinea(999.5)).toBe("$999.50");
        expect(porcentajeLinea((214600 / 1850000) * 100)).toBe("11.6 %");
        expect(porcentajeLinea((230027.34 / 1850000) * 100)).toBe("12.4 %");
    });

    it("la línea del catálogo, antes y después del Confirmar", () => {
        expect(LINEA_ANTES).toEqual({ presupuesto: "$1,850,000", ejecutado: "$214,600", porcentaje: "11.6 %" });
        expect(LINEA_DESPUES).toEqual({ presupuesto: "$1,850,000", ejecutado: "$230,027", porcentaje: "12.4 %" });
        expect(textoLinea(LINEA_ANTES)).toBe("Presupuesto $1,850,000 · Ejecutado $214,600 · 11.6 %");
        expect(textoLinea(LINEA_DESPUES)).toBe("Presupuesto $1,850,000 · Ejecutado $230,027 · 12.4 %");
    });
});

/* ═══ 2. El muro en el cronograma ═══ */

describe("el muro en el cronograma: 19 días de trabajo", () => {
    // Diciembre de 2026, en UTC: la zona horaria de quien corre la prueba no mueve el día.
    const esDomingo = (dia: number) => new Date(Date.UTC(2026, 11, dia)).getUTCDay() === 0;
    /** El nombre del día, rehecho aquí sin usar bim.ts (getUTCDay: 0 es domingo). */
    const NOMBRES_DEL_DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    const nombreDelDia = (dia: number) => NOMBRES_DEL_DIA[new Date(Date.UTC(2026, 11, dia)).getUTCDay()];

    it("218.40 m² ÷ 12 m² por jornada = 18.2: 19 días de trabajo", () => {
        expect(ANALISIS_MURO.porDia).toBe(12);
        expect(DIAS_DE_TRABAJO_MURO).toBe(19);
        expect(DIAS_DE_TRABAJO_MURO).toBe(Math.ceil(218.4 / 12));
    });

    it("son los de lunes a sábado del martes 1 al martes 22 de diciembre (las fechas de log.ts)", () => {
        let jornadas = 0;
        for (let d = PARTIDA_MURO.inicio; d <= PARTIDA_MURO.fin; d += 1) if (!esDomingo(d)) jornadas += 1;
        expect([PARTIDA_MURO.inicio, PARTIDA_MURO.fin]).toEqual([1, 22]);
        expect(jornadas).toBe(DIAS_DE_TRABAJO_MURO);
    });

    it('la actividad dice "3.02 · Muro de block de 15 cm · 19 días de trabajo" y su barra, "19d" y luego "15%"', () => {
        expect(textoFilaCronograma()).toBe("3.02 · Muro de block de 15 cm · 19 días de trabajo");
        expect(FILA_CRONOGRAMA.etiquetaBarra).toBe("19d");
        expect(ETIQUETA_BARRA_AVANCE).toBe("15%");
    });

    it("el día de la semana de bim.ts es el del calendario: el 3 es el jueves de log.ts y el 1 y el 22 son martes", () => {
        expect(diaDeLaSemanaDelEjemplo(DIA_EJEMPLO.dia)).toBe(DIA_EJEMPLO.diaDeLaSemana.toLowerCase());
        for (const dia of [PARTIDA_MURO.inicio, DIA_EJEMPLO.dia, PARTIDA_MURO.fin]) {
            expect(diaDeLaSemanaDelEjemplo(dia)).toBe(nombreDelDia(dia));
        }
        expect(FECHAS_MURO).toBe("del martes 1 al martes 22 de diciembre");
    });

    it("la estación 2 arma las fechas y los 19 días con log.ts y DIAS_DE_TRABAJO_MURO, sin teclearlos", () => {
        expect(ESTACIONES[1].texto).toContain(
            `del ${nombreDelDia(PARTIDA_MURO.inicio)} ${PARTIDA_MURO.inicio} al ${nombreDelDia(PARTIDA_MURO.fin)} ${PARTIDA_MURO.fin} de ${DIA_EJEMPLO.mes}: ${DIAS_DE_TRABAJO_MURO}\u00A0días de trabajo, de lunes a sábado.`,
        );
        // En el código de bim.ts (sin comentarios) no están escritas a mano ni las fechas ni los días.
        const codigo = visibleDe("src/lib/comoFunciona/bim.ts");
        // También con el espacio duro escrito como escape (19\u00A0días).
        for (const tecleado of ["martes 1", "martes 22", "22 de diciembre", "19 días", "19\\u00A0días"]) expect(codigo).not.toContain(tecleado);
    });
});

/* ═══ 3. Textos ═══ */

describe("los textos de la app que copian las réplicas", () => {
    it("el chat repite el avance antes de registrarlo (capture_coverage.py:1618-1619 del servidor)", () => {
        expect(MENSAJE_CONFIRMA).toBe("Confirmo: 3.02 Muro de block de 15 cm al 15%, con fecha de hoy, 3 de diciembre. ¿Lo registro?");
    });

    it("la tarjeta es la de Smart Log, con Confirmar y Denegar", () => {
        expect(TARJETA_CONFIRMA).toBe(TARJETA_REGISTRO);
        expect(TARJETA_CONFIRMA.titulo).toBe("¿Confirmo el registro?");
        expect(TARJETA_CONFIRMA.botones?.map((b) => b.texto)).toEqual(["Confirmar", "Denegar"]);
    });

    it("el renglón de la bitácora del día (avance.py:155-179 del servidor)", () => {
        expect(RENGLON_BITACORA).toBe("3.02 Muro de block de 15 cm: avance al 15%, confirmado en el chat.");
        expect(PARTES_CAMBIOS).toEqual({
            cronograma: "Cronograma",
            bitacora: "Bitácora · Jueves 3 de diciembre",
            catalogo: "Catálogo",
        });
    });

    it("la nota de la línea del catálogo (ResumenCatalogo.tsx:25-26 de la app)", () => {
        expect(QUE_MUEVE_EJECUTADO).toBe(
            "Lo ejecutado se mueve cuando confirmas en el chat el avance de una partida que viene del catálogo.",
        );
    });

    it('la guía del día: la partida con Foto y Avance, sin el contador "día N de M"', () => {
        expect(GUIA_DEL_DIA).toEqual({ partida: "3.02 Muro de block de 15 cm", foto: "Foto", avance: "Avance" });
        const guia = ESTACIONES.find((e) => e.id === "guia");
        expect(JSON.stringify([GUIA_DEL_DIA, guia])).not.toMatch(/día \d+ de \d+/);
    });

    it("el globo de la isla dice el texto literal de la app (SmartIsland.tsx:721-758)", () => {
        expect([GLOBO_BIM.titulo, GLOBO_BIM.insignia]).toEqual(["BIM Sync", "ACTIVO"]);
        expect(GLOBO_BIM.texto).toBe(
            "Listo. Catálogo y Cronograma conectados: el avance que confirmas en el chat mueve la partida del cronograma y, si la partida viene del catálogo, lo ejecutado de su concepto.",
        );
    });
});

describe("los textos del plan (8.4)", () => {
    it("el mapa: tres nodos y cinco flechas, con su frase", () => {
        expect(NODOS_BIM).toEqual({
            catalogo: { modulo: "Smart Concepts", nombre: "Catálogo" },
            cronograma: { modulo: "Smart Calendar", nombre: "Cronograma" },
            bitacora: { modulo: "Smart Log", nombre: "Bitácora" },
        });
        expect(FLECHAS_BIM.map((f) => [f.de, f.a, f.texto])).toEqual([
            [
                "catalogo",
                "cronograma",
                "Tu cronograma se arma con tu catálogo aprobado: una actividad por cada concepto, con su misma clave.",
            ],
            ["cronograma", "bitacora", "Cada día, arriba del chat, ves las actividades que tocan hoy según tu cronograma."],
            ["bitacora", "cronograma", "El avance que confirmas en el chat avanza la barra de su actividad."],
            [
                "bitacora",
                "catalogo",
                "Ese mismo avance mueve lo ejecutado de su concepto, en pesos, si la actividad viene de tu catálogo.",
            ],
            [
                "bitacora",
                "cronograma",
                "Si en el chat dices que una actividad se retrasó, te propone recorrerla. Solo se mueve si lo confirmas.",
            ],
        ]);
        expect(FLECHAS_BIM[4].detalle).toBe("por retraso");
        // Los rótulos cortos del dibujo (desde lg).
        expect(FLECHAS_BIM.map((f) => f.rotulo)).toEqual([
            "una actividad por concepto",
            "lo que toca hoy",
            "el avance que confirmas en el chat",
            "ejecutado, si es del catálogo",
            "un retraso en el chat, con tu sí",
        ]);
    });

    it("la flecha al catálogo lleva su condición en la frase de la lista y en el rótulo del dibujo, como la app", () => {
        // Los hechos de Smart BIM piden no dibujar la flecha al catálogo sin su condición.
        const alCatalogo = FLECHAS_BIM.filter((f) => f.a === "catalogo");
        expect(alCatalogo).toHaveLength(1);
        expect(alCatalogo[0].texto).toContain("si la actividad viene de tu catálogo");
        expect(alCatalogo[0].rotulo).toContain("si es del catálogo");
    });

    it("el avance y el retraso se dicen en el chat: lo dicen las frases 3 y 5 y sus rótulos del dibujo", () => {
        // Una nota escrita a mano en la hoja del día no mueve el porcentaje ni propone recorrer nada.
        for (const flecha of [FLECHAS_BIM[2], FLECHAS_BIM[4]]) {
            expect([flecha.de, flecha.a]).toEqual(["bitacora", "cronograma"]);
            expect(flecha.texto).toContain("en el chat");
            expect(flecha.rotulo).toContain("en el chat");
        }
    });

    it("no hay flecha de catálogo a cronograma por cambios ni nodo de costos", () => {
        // La única flecha de catálogo a cronograma es la de armarlo con el catálogo aprobado.
        expect(FLECHAS_BIM.filter((f) => f.de === "catalogo" && f.a === "cronograma")).toHaveLength(1);
        expect(JSON.stringify(NODOS_BIM).toLowerCase()).not.toContain("costos");
    });

    it("el bloque 3: cabecera, cinco estaciones en orden y sus notas", () => {
        expect(CABECERA_AVANCE).toEqual({
            etiqueta: "Un dato, de punta a punta",
            titulo: { texto: "Un avance. Tres lugares.", destacado: "Tres lugares." },
            bajada: "Seguimos un muro de block desde el catálogo hasta la bitácora.",
        });
        expect(ESTACIONES.map((e) => [e.id, e.titulo])).toEqual([
            ["catalogo", "Catálogo"],
            ["cronograma", "Cronograma"],
            ["guia", "Guía del día"],
            ["chat", "Chat"],
            ["cambios", "Con ese único Confirmar cambian tres cosas"],
        ]);
        expect(ESTACIONES[1].texto).toBe(
            // «19 días» va con espacio duro, para que el número no quede al final de un renglón.
            "Una actividad por concepto, con su misma clave. El muro va del martes 1 al martes 22 de diciembre: 19\u00A0días de trabajo, de lunes a sábado.",
        );
        for (const e of ESTACIONES) {
            expect(e.texto.trim()).not.toBe("");
            expect(e.ventana.descripcion.trim()).not.toBe("");
        }
        expect(LEYENDA_EJEMPLO_BIM).toBe("Números de ejemplo");
        expect(NOTA_EJECUTADO).toBe("Lo ejecutado se mueve cuando la actividad viene de un concepto de tu catálogo con precio.");
    });

    it("el bloque 5: lo que no hace, la franja y su nota de pago", () => {
        expect(CABECERA_LIMITES.titulo).toEqual({ texto: "Lo que no hace.", destacado: "no hace." });
        expect(LIMITES).toEqual([
            "No es un modelo 3D.",
            "Si después cambias el catálogo, las fechas del cronograma no se mueven solas.",
            "Nada se registra sin tu confirmación.",
        ]);
        // La misma franja que cierra Smart Calendar. El reporte con IA es de pago:
        // en el plan gratis el servidor contesta que el plan no lo incluye.
        expect(FRANJA_UNA_CUENTA).toBe("Una sola cuenta de avance: la misma en el cronograma, en el chat y en el reporte con IA.");
        expect(NOTA_REPORTE_IA).toBe("El reporte con IA viene en los planes de pago.");
    });

    it('bim.ts lleva "Números de ejemplo" (plan, sección 6)', () => {
        expect(visibleDe("src/lib/comoFunciona/bim.ts")).toContain("Números de ejemplo");
    });

    it('la leyenda "Números de ejemplo" se pinta en la página, arriba de las estaciones', () => {
        // De la cabecera de BloqueAvance a la lista de las estaciones: si alguien quita la leyenda, esto falla.
        const bloques = visibleDe("src/components/ui/como-funciona/BimComoFunciona.tsx");
        const inicio = bloques.indexOf("export function BloqueAvance");
        const fin = bloques.indexOf('<ol role="list"', inicio);
        expect(inicio).toBeGreaterThan(-1);
        expect(fin).toBeGreaterThan(inicio);
        expect(bloques.slice(inicio, fin)).toContain("{LEYENDA_EJEMPLO_BIM}");
    });

    it("la nota del reporte con IA se pinta debajo de la franja", () => {
        const bloques = visibleDe("src/components/ui/como-funciona/BimComoFunciona.tsx");
        const inicio = bloques.indexOf("export function BloqueLimites");
        expect(inicio).toBeGreaterThan(-1);
        const limites = bloques.slice(inicio);
        const franja = limites.indexOf("{FRANJA_UNA_CUENTA}");
        expect(franja).toBeGreaterThan(-1);
        expect(limites.indexOf("{NOTA_REPORTE_IA}")).toBeGreaterThan(franja);
        expect(limites).toMatch(/<Nota acento=\{A\}[^>]*> \{NOTA_REPORTE_IA\} <\/Nota>/);
    });
});

/* ═══ 4. La sección ═══ */

const SECCION = "src/components/ui/SmartBimSyncSection.tsx";
const ARCHIVOS_BIM = [
    SECCION,
    "src/components/ui/como-funciona/BimComoFunciona.tsx",
    "src/components/ui/como-funciona/piezas/MapaConexion.tsx",
];

describe("la sección de Smart BIM", () => {
    const seccion = visibleDe(SECCION);

    it('conserva id="bim-sync" y los textos de arriba', () => {
        expect(seccion).toContain('id="bim-sync"');
        expect(seccion).toContain("Smart BIM Sync");
        expect(seccion).toContain("La verdadera");
        expect(seccion).toContain("de BIM.");
        expect(seccion).toContain("Catálogo, cronograma y bitácora en un solo lugar.");
        expect(seccion).toContain(
            "El avance que confirmas mueve la partida del cronograma y, si la partida viene de tu catálogo, lo ejecutado de su concepto.",
        );
        expect(seccion).toContain("No es un modelo 3D: es la conexión entre tu catálogo, tu cronograma y tu bitácora.");
        expect(seccion).toContain("es la información, y esa es la que conectamos.");
    });

    it("el demo del módulo va debajo de la cabecera y antes del mapa (JC 2026-12-27)", () => {
        const demo = seccion.indexOf("<DemoPlayer");
        expect(demo).toBeGreaterThan(seccion.indexOf("es la información, y esa es la que conectamos."));
        expect(seccion.indexOf("<BloqueMapa />")).toBeGreaterThan(demo);
    });

    it("las tres tarjetas: las dos de Luis tal cual y la del equipo con los usuarios por plan", () => {
        expect(seccion).toContain('title: "Avance y presupuesto conectados"');
        expect(seccion).toContain(
            "Sube una foto y BitacorIA te propone a qué tarea del cronograma pertenece. Tú confirmas el avance y, si la partida viene del catálogo, se actualiza lo ejecutado de su concepto.",
        );
        // Lo de pago es que la IA proponga la partida desde la foto; la lectura de
        // fotos en sí viene como prueba en el plan gratis, así que la nota no la nombra.
        expect(seccion).toContain("Que la IA te proponga la partida desde la foto es de los planes de pago.");
        expect(seccion).not.toContain("La lectura de fotos con IA");
        expect(seccion).toContain('title: "Todo el equipo, los mismos datos"');
        expect(seccion).toContain(
            "Quien entra a la obra ve el mismo avance, el mismo cronograma y la misma bitácora. Hasta 4 usuarios en Max y sin tope en Ultra.",
        );
        expect(seccion).toContain('title: "De la obra a la oficina"');
        // Con su icono de main, el cubo (plan 8.4: "se queda como está").
        expect(seccion).toContain('Icon: Box, title: "De la obra a la oficina"');
        expect(seccion).toContain(
            "Conectamos la gestión diaria (dinero, tiempo y bitácora) directamente con la realidad física de tu proyecto.",
        );
        // Ya no se dice que lo ven "residentes, supervisores y directivos": esos roles no existen.
        expect(seccion).not.toContain("supervisores y directivos");
    });

    it("se fue lo viejo: nodo de costos, pista pegajosa, paquetes que viajan, letra de 7.5 px y el signo", () => {
        expect(seccion).not.toContain("Control de Costos");
        expect(seccion).not.toContain("150dvh");
        expect(seccion).not.toContain("sticky");
        expect(seccion).not.toContain("⧳");
        for (const ruta of ARCHIVOS_BIM) {
            const visible = visibleDe(ruta);
            expect(visible).not.toContain("animateMotion");
            expect(visible).not.toMatch(/text-\[(7\.5|9\.5)px\]/);
        }
    });
});

describe("candados del plan (sección 5) en los archivos de Smart BIM", () => {
    it.each(ARCHIVOS_BIM)("%s: sin h1, sin opacidades que no generan CSS y sin fuentes a mano", (ruta) => {
        const visible = visibleDe(ruta);
        expect(visible).not.toMatch(/<h1\b/);
        expect(visible).not.toMatch(/\/(92|78|58|38|33)\b/);
        expect(visible).not.toContain("fontFamily");
        expect(visible).not.toContain("backdrop-");
        expect(visible).not.toMatch(/href="#/);
    });

    it.each(ARCHIVOS_BIM)('%s: toda <ol> y <ul> lleva role="list"', (ruta) => {
        const visible = visibleDe(ruta);
        expect(visible.match(/<(ol|ul)\b(?![^>]*role="list")[^>]*>/g) ?? []).toEqual([]);
    });

    it("dentro de las réplicas no hay controles: ni button, ni tabIndex, ni hover", () => {
        const bloques = visibleDe("src/components/ui/como-funciona/BimComoFunciona.tsx");
        expect(bloques).not.toMatch(/<button\b/);
        expect(bloques).not.toContain("tabIndex");
        expect(bloques).not.toMatch(/\bhover:/);
        expect(bloques).not.toContain("cursor-pointer");
    });

    it("las réplicas van con TEMA_REPLICAS y la isla del mapa, fija, en morado y con su globo", () => {
        const bloques = visibleDe("src/components/ui/como-funciona/BimComoFunciona.tsx");
        const ventanas = bloques.match(/<VentanaApp\b/g) ?? [];
        expect(ventanas).toHaveLength(5);
        expect(bloques.match(/<VentanaApp tema=\{TEMA_REPLICAS\}/g) ?? []).toHaveLength(ventanas.length);
        const isla = bloques.slice(bloques.indexOf("<IslaApp"), bloques.indexOf("/>", bloques.indexOf("<IslaApp")));
        expect(isla).toContain("tema={TEMA_REPLICAS}");
        expect(isla).toContain("sincronizado");
        expect(isla).toContain("globo");
        expect(isla).toContain("etiquetaAccesible");
        expect(isla).not.toContain("interactiva");
        // En un marco con el fondo de la app (decisión 2 del plan), sin sombra: desde lg queda encima de los rótulos.
        const mapa = bloques.slice(bloques.indexOf("export function BloqueMapa"), bloques.indexOf("export function BloqueAvance"));
        expect(mapa).toContain("background: TEMA_APP[TEMA_REPLICAS].fondo");
        expect(mapa).toContain("borderColor: MARCO_REPLICA.borde[TEMA_REPLICAS]");
        expect(mapa).not.toContain("boxShadow");
        expect(mapa.indexOf("MARCO_REPLICA")).toBeLessThan(mapa.indexOf("<IslaApp"));
    });

    it("en el mapa, el dibujo va oculto para lectores de pantalla y el contenido es la lista", () => {
        const mapa = visibleDe("src/components/ui/como-funciona/piezas/MapaConexion.tsx");
        expect(mapa).toContain('<svg aria-hidden="true"');
        expect(mapa).toContain('<div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">');
        expect(mapa).toContain('<ol role="list"');
    });

    it("en la lista del mapa, junto a cada nombre corto va su módulo para lectores de pantalla", () => {
        // El dibujo, con los nombres de los módulos, no se oye y bajo lg no se ve.
        const mapa = visibleDe("src/components/ui/como-funciona/piezas/MapaConexion.tsx");
        const lista = mapa.slice(mapa.indexOf('<ol role="list"'));
        expect(lista).toContain('{de?.nombre} {de && <span className="sr-only">{` (${de.modulo})`}</span>}');
        expect(lista).toContain('{a?.nombre} {a && <span className="sr-only">{` (${a.modulo})`}</span>}');
    });

    it("bajo lg, arriba de la lista, una leyenda nombra los tres módulos; no es control y no se oye dos veces", () => {
        const mapa = visibleDe("src/components/ui/como-funciona/piezas/MapaConexion.tsx");
        // La leyenda es la pieza con lg:hidden que va justo antes de la lista.
        const lista = mapa.indexOf('<ol role="list"');
        const clase = mapa.lastIndexOf('lg:hidden"', lista);
        const inicio = mapa.lastIndexOf("<", clase);
        expect(lista).toBeGreaterThan(-1);
        expect(clase).toBeGreaterThan(-1);
        const apertura = mapa.slice(inicio, mapa.indexOf(">", clase) + 1);
        const leyenda = mapa.slice(inicio, lista);
        // Solo bajo lg y oculta para lectores de pantalla: cada renglón de la lista ya dice su módulo.
        expect(apertura).toMatch(/^<(div|motion\.div)\b/);
        expect(apertura).toContain('aria-hidden="true"');
        expect(leyenda).toContain("{nodos.map((nodo)");
        expect(leyenda).toContain("{nodo.modulo}");
        expect(leyenda).toContain("{nodo.nombre}");
        expect(leyenda).not.toMatch(/<(button|a|Link)\b|tabIndex|onClick|hover:|cursor-pointer/);
        // Los nombres que llegan a la leyenda: «Smart Concepts · Catálogo» y los otros dos.
        expect(Object.values(NODOS_BIM).map((n) => `${n.modulo} · ${n.nombre}`)).toEqual([
            "Smart Concepts · Catálogo",
            "Smart Calendar · Cronograma",
            "Smart Log · Bitácora",
        ]);
    });

    it("en la lista, el punto y «por retraso» van en una sola pieza que no se parte: bajan juntos", () => {
        const mapa = visibleDe("src/components/ui/como-funciona/piezas/MapaConexion.tsx");
        expect(mapa).toMatch(
            /\{f\.detalle && \( <span className="inline-flex items-center gap-1\.5 whitespace-nowrap"> <span aria-hidden="true" className="text-white\/55"> · <\/span> <span className="text-white\/65">\{f\.detalle\}<\/span> <\/span> \)\}/,
        );
    });
});

describe("las etiquetas moradas van enteras: al 85 % no llegan a 4.5 a 1 (WCAG 1.4.3, letra chica)", () => {
    /** Contraste de WCAG entre dos colores RGB de 0 a 255. */
    function contraste(a: readonly number[], b: readonly number[]): number {
        const canal = (v: number) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        };
        const luz = ([r, g, bl]: readonly number[]) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(bl);
        const [claro, oscuro] = [luz(a), luz(b)].sort((x, y) => y - x);
        return (claro + 0.05) / (oscuro + 0.05);
    }
    const FONDO = [5, 5, 5]; // #050505, el de la sección
    const MORADO = [0xa8, 0x55, 0xf7]; // #A855F7, el de Smart BIM en el sitio
    const conAlfa = (alfa: number) => MORADO.map((c, i) => alfa * c + (1 - alfa) * FONDO[i]);

    it("el morado al 85 % da menos de 4.5 a 1 sobre #050505 y entero da más", () => {
        expect(contraste(conAlfa(0.85), FONDO)).toBeLessThan(4.5);
        expect(contraste(conAlfa(1), FONDO)).toBeGreaterThanOrEqual(4.5);
    });

    it("la etiqueta de la sección y la de CabeceraBloque van en el color entero, sin 0.85, y los bloques 3 y 5 usan CabeceraBloque", () => {
        const seccion = visibleDe(SECCION);
        const bloques = visibleDe("src/components/ui/como-funciona/BimComoFunciona.tsx");
        const cabecera = visibleDe("src/components/ui/como-funciona/piezas/CabeceraBloque.tsx");
        // La etiqueta misma (11 px, tracking 0.3em), no el span del título, que también lleva el color.
        expect(seccion).toMatch(/tracking-\[0\.3em\]" style=\{\{ color: ACCENT \}\} ?> ?Smart BIM Sync/);
        expect(cabecera).toMatch(/tracking-\[0\.3em\]" style=\{\{ color: acento \}\}/);
        for (const visible of [seccion, bloques, cabecera]) expect(visible).not.toMatch(/0\.85\b/);
        // Los bloques 3 y 5 usan esa cabecera compartida, no una propia.
        expect(bloques).toContain('<CabeceraBloque acento={A} nivel="h3" {...CABECERA_AVANCE} />');
        expect(bloques).toContain('<CabeceraBloque acento={A} nivel="h3" titulo={CABECERA_LIMITES.titulo} />');
        expect(bloques).not.toContain("CabeceraBim");
    });
});

describe('"Hasta 4 usuarios en Max y sin tope en Ultra" es lo de la tarjeta de planes', () => {
    const PLANES = readFileSync(resolve(RAIZ, "src/components/ui/PlanesSection.tsx"), "utf8");

    /** Texto de una tarjeta: desde su planKey hasta el de la siguiente (o el cierre de la lista). */
    function tarjeta(planKey: string): string {
        const inicio = PLANES.indexOf(`planKey: "${planKey}"`);
        if (inicio < 0) return "";
        const siguiente = PLANES.indexOf("planKey: ", inicio + 1);
        const cierre = PLANES.indexOf("] as const;", inicio);
        const fin = siguiente > -1 && (cierre < 0 || siguiente < cierre) ? siguiente : cierre;
        return PLANES.slice(inicio, fin);
    }

    it("Max (manager) dice 4 usuarios y Ultra (executive), usuarios ilimitados", () => {
        expect(PLAN_PRICING.find((p) => p.planKey === "manager")?.title).toBe("MAX");
        expect(PLAN_PRICING.find((p) => p.planKey === "executive")?.title).toBe("ULTRA");
        expect(tarjeta("manager")).toContain('title: "USUARIOS", desc: "4 usuarios"');
        expect(tarjeta("executive")).toContain('title: "USUARIOS", desc: "Usuarios ilimitados"');
        // Pro y los planes de abajo son de una persona.
        expect(tarjeta("resident")).toContain('title: "USUARIOS", desc: "Licencia individual"');
    });
});
