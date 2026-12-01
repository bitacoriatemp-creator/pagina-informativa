import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { PROMESAS_SIN_RESPALDO } from "../planes";
import { centavos, numero, pesos } from "../comoFunciona/formato";
import {
    ANALISIS_MURO,
    CABECERA_MURO,
    COLUMNAS_CATALOGO,
    CUENTAS_MURO,
    CUENTA_CANTIDAD,
    CUENTA_IMPORTE,
    DESGLOSE_MURO,
    MURO,
    NOTAS_MURO,
    OBRA_EJEMPLO,
    ORIGENES_PRECIO,
    PARTES_MURO,
    RENGLON_MURO,
    SEMAFORO_LIMITES,
    TARJETA_SUBES,
    VENTANA_DESGLOSE,
    VENTANA_ORIGEN,
    type TerminoCuenta,
} from "../comoFunciona/concepts";
import {
    DIA_EJEMPLO,
    FECHA_EJEMPLO,
    PARTIDA_CASTILLOS,
    PARTIDA_MURO,
    TARJETA_BITACORA,
    TARJETA_PARTIDA,
    TARJETA_REGISTRO,
    diaDePartida,
} from "../comoFunciona/log";

/**
 * "Cómo funciona" de las páginas de módulo (plan del 2026-11-29, secciones 5,
 * 6 y 7).
 *
 * 1. Las cuentas del ejemplo 7.1 (el muro de block de Casa Los Encinos) se
 *    rehacen aquí desde los números de concepts.ts, y lo que se dibuja sale de
 *    esos números escritos con formato.ts. Las fechas del mismo ejemplo en
 *    Smart Log (log.ts) se rehacen con el calendario de diciembre de 2026.
 * 2. Ninguna página de módulo ni pieza de "cómo funciona" trae una frase
 *    prohibida, ni en el texto ni en los nombres del código.
 * 3. Las leyendas que pide el plan están donde deben.
 * 4. En toda cabecera de src/lib/comoFunciona, la parte en color está dentro
 *    del título.
 *
 * Imports relativos: vitest no resuelve el alias "@/".
 */

const RAIZ = process.cwd();

/**
 * Lo que se ve en pantalla, sin comentarios. En los comentarios se explica a
 * propósito qué decía antes un texto y por qué cambió: si las pruebas los
 * leyeran, una frase borrada de la pantalla seguiría "encontrándose" en su
 * comentario. Quita los bloques /* ... *\/ (también los {/* ... *\/} de JSX,
 * aunque ocupen varias líneas) y las líneas que empiezan con //.
 */
function textoVisible(fuente: string): string {
    const SALTO = String.fromCharCode(10);
    return fuente
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(SALTO)
        .filter((l) => !l.trim().startsWith("//"))
        .join(SALTO);
}

/* ═══ 1. El ejemplo 7.1 ═══ */

/** La cuenta escrita en una línea: signo, valor con su unidad y, si se pide, su rótulo. */
function enTexto(terminos: TerminoCuenta[], conRotulos: boolean): string {
    return terminos
        .map((t) =>
            [t.signo, t.unidad ? `${t.valor} ${t.unidad}` : t.valor, conRotulos ? t.rotulo : undefined]
                .filter(Boolean)
                .join(" "),
        )
        .join(" ");
}

describe("ejemplo 7.1: el muro de block de Casa Los Encinos", () => {
    // Las cuentas, rehechas aquí desde los números de concepts.ts y
    // redondeadas a centavos en cada paso, sin usar las de concepts.ts.
    const o = OBRA_EJEMPLO;
    const a = ANALISIS_MURO;
    const cantidad = centavos(o.superficie * o.muroPorM2 * o.altura);
    const [block, mortero] = a.materiales.map((m) => centavos(m.cantidad * m.precio));
    const materiales = centavos(block + mortero);
    const cuadrillaDia = centavos(
        a.cuadrilla[0].personas * a.cuadrilla[0].salarioDia + a.cuadrilla[1].personas * a.cuadrilla[1].salarioDia,
    );
    const manoDeObra = centavos(cuadrillaDia / a.porDia);
    const herramienta = centavos((manoDeObra * a.herramientaPct) / 100);
    const costoDirecto = centavos(materiales + manoDeObra + herramienta);
    const factor = centavos(1 + (a.indirectosPct + a.utilidadPct + a.financiamientoPct) / 100);
    const precioUnitario = centavos(costoDirecto * factor);
    const precioAjustado = centavos(precioUnitario * a.factorEstado);
    const importe = centavos(cantidad * precioAjustado);

    it("los datos son los del plan", () => {
        expect(o).toMatchObject({ nombre: "Casa Los Encinos", estado: "Jalisco", superficie: 120, muroPorM2: 0.7, altura: 2.6 });
        expect(MURO).toEqual({
            clave: "3.02",
            nombre: "Muro de block de 15 cm",
            descripcion: "Muro de block hueco de concreto de 15 cm, asentado con mortero cemento-arena 1:4",
            unidad: "M2",
        });
        expect(a.materiales.map((m) => [m.cantidad, m.precio])).toEqual([
            [13, 12.5],
            [0.018, 2200],
        ]);
        // Cuadrilla de 1 + 1: con dos personas de la misma categoría la pantalla
        // de la app suma mal la cuadrilla (plan 7.1 y sección 11).
        expect(a.cuadrilla.map((c) => [c.personas, c.salarioDia])).toEqual([
            [1, 915.99],
            [1, 592.02],
        ]);
        expect([a.porDia, a.herramientaPct, a.indirectosPct, a.utilidadPct, a.financiamientoPct, a.factorEstado]).toEqual([
            12, 3, 20, 12, 2, 1.06,
        ]);
    });

    it("las cuentas dan lo de la tabla 7.1", () => {
        expect(cantidad).toBe(218.4); // 120 × 0.70 × 2.60
        expect(block).toBe(162.5); // 13 × 12.50
        expect(mortero).toBe(39.6); // 0.018 × 2,200
        expect(materiales).toBe(202.1);
        expect(cuadrillaDia).toBe(1508.01); // 915.99 + 592.02
        expect(manoDeObra).toBe(125.67); // 1,508.01 ÷ 12
        expect(herramienta).toBe(3.77); // 3 % de la mano de obra
        expect(costoDirecto).toBe(331.54);
        expect(factor).toBe(1.34); // 1 + 20 % + 12 % + 2 %
        expect(precioUnitario).toBe(444.26);
        expect(precioAjustado).toBe(470.92); // × 1.06, Jalisco
        expect(importe).toBe(102848.93); // 218.40 × 470.92
    });

    it("concepts.ts dibuja exactamente esas cuentas", () => {
        expect(CUENTAS_MURO).toEqual({
            cantidad,
            materiales: [block, mortero],
            totalMateriales: materiales,
            cuadrillaDia,
            manoDeObra,
            herramienta,
            costoDirecto,
            factorIndirectos: factor,
            precioUnitario,
            precioAjustado,
            importe,
        });
        expect(RENGLON_MURO).toEqual({
            clave: "3.02",
            descripcion: MURO.descripcion,
            unidad: "M2",
            cantidad,
            precioUnitario: precioAjustado,
            importe,
            // En un catálogo generado, la app marca la cantidad y el P.U. como
            // "Valor estimado por IA" y la cantidad de fórmula lleva una regla.
            estimados: ["cantidad", "precioUnitario"],
            cantidadDeFormula: true,
        });
    });

    it("las cifras se escriben con formato.ts", () => {
        expect(pesos(importe)).toBe("$102,848.93");
        expect(pesos(precioAjustado)).toBe("$470.92");
        expect(pesos(precioUnitario)).toBe("$444.26");
        expect(pesos(costoDirecto)).toBe("$331.54");
        expect(pesos(cuadrillaDia)).toBe("$1,508.01");
        expect(numero(cantidad)).toBe("218.40");
        // La tabla del catálogo de la app escribe la cantidad, el P.U. y el
        // importe con dos decimales y sin signo de pesos.
        expect(COLUMNAS_CATALOGO).toEqual(["Clave", "Descripción", "Unidad", "Cantidad", "P.U.", "Importe"]);
        expect([RENGLON_MURO.cantidad, RENGLON_MURO.precioUnitario, RENGLON_MURO.importe].map((n) => numero(n))).toEqual([
            "218.40",
            "470.92",
            "102,848.93",
        ]);
    });

    it("el desglose dice lo de la tabla 7.1, renglón por renglón", () => {
        expect(DESGLOSE_MURO.map((g) => g.titulo)).toEqual(["Materiales", "Mano de obra", undefined]);
        const filas = DESGLOSE_MURO.flatMap((g) => g.renglones.map((r) => [r.tipo, r.texto, r.cuenta ?? "", r.importe ?? ""]));
        expect(filas).toEqual([
            ["renglon", "Block de concreto 15x20x40 cm", "13 pza × $12.50", "$162.50"],
            ["renglon", "Mortero cemento-arena 1:4", "0.018 m3 × $2,200.00", "$39.60"],
            ["subtotal", "Materiales", "", "$202.10"],
            [
                "renglon",
                "Cuadrilla: 1 oficial albañil ($915.99) + 1 peón ($592.02)",
                "$1,508.01 por día ÷ 12 m2 por día",
                "$125.67",
            ],
            ["renglon", "Herramienta", "3 % de la mano de obra", "$3.77"],
            ["subtotal", "Costo directo", "", "$331.54"],
            ["renglon", "Indirectos 20 %, utilidad 12 %, financiamiento 2 %", "×1.34", ""],
            ["total", "Precio unitario", "", "$444.26"],
            ["ajuste", "Ajuste por estado: Jalisco", "×1.06", "$470.92"],
        ]);
    });

    it("el precio unitario no se rotula como costo directo", () => {
        const renglones = DESGLOSE_MURO.flatMap((g) => g.renglones);
        expect(renglones.filter((r) => r.importe === pesos(precioUnitario)).map((r) => r.texto)).toEqual(["Precio unitario"]);
        expect(renglones.filter((r) => r.texto === "Costo directo").map((r) => r.importe)).toEqual([pesos(costoDirecto)]);
    });

    it("la cuenta de la cantidad y la del importe", () => {
        expect(enTexto(CUENTA_CANTIDAD, true)).toBe(
            "120 m² de construcción × 0.70 m de muro por cada m² × 2.60 m de altura = 218.40 m² de muro",
        );
        expect(enTexto(CUENTA_IMPORTE, false)).toBe("218.40 m² × $470.92 = $102,848.93");
        expect(CUENTA_CANTIDAD.filter((t) => t.resultado).map((t) => t.valor)).toEqual([numero(cantidad)]);
        expect(CUENTA_IMPORTE.filter((t) => t.resultado).map((t) => t.valor)).toEqual([pesos(importe)]);
    });
});

describe("de dónde viene cada precio", () => {
    it("las cinco etiquetas de origen llevan el nombre literal de la app", () => {
        expect(ORIGENES_PRECIO.map((o) => o.etiqueta)).toEqual([
            "Referencia APU BitacorIA",
            "Referencia de nuestra base de precios",
            "Precio de tu documento",
            "Precio corregido por ti",
            "Sin referencia en nuestra base",
        ]);
        // Solo la que pide revisión va en ámbar, como en la app.
        expect(ORIGENES_PRECIO.filter((o) => o.aviso).map((o) => o.etiqueta)).toEqual(["Sin referencia en nuestra base"]);
        for (const o of ORIGENES_PRECIO) expect(o.explicacion.trim()).not.toBe("");
    });

    it("el semáforo del catálogo subido: verde menos de 15 %, ámbar de 15 a menos de 30 % y rojo 30 % o más", () => {
        expect(SEMAFORO_LIMITES).toEqual({ verde: 15, ambar: 30 });
        // Como el servidor (price_auditor.py:104-109): un 15 % exacto ya es
        // ámbar y un 30 % exacto ya es rojo.
        expect(TARJETA_SUBES.semaforo.map((s) => s.texto)).toEqual([
            "menos de 15 % de diferencia",
            "de 15 a menos de 30 %",
            "30 % o más",
        ]);
    });
});

/* Lo que corrigió la revisión de la parada 1 (29-11), para que no regrese. */
describe("revisión de la parada 1", () => {
    it("«Sin referencia» no se explica como un estimado de la IA (la app lo evita: procedencia.py:97-104)", () => {
        const fuente = textoVisible(readFileSync(resolve(RAIZ, "src/lib/comoFunciona/concepts.ts"), "utf8")).toLowerCase();
        expect(fuente).not.toContain("estimado de la ia");
        const sinReferencia = ORIGENES_PRECIO.find((o) => o.aviso);
        expect(sinReferencia?.explicacion).not.toMatch(/estimad/i);
    });

    it("el desglose y la lista de orígenes no dicen que copian la pestaña Precios de la app", () => {
        for (const ventana of [VENTANA_DESGLOSE, VENTANA_ORIGEN]) {
            expect(ventana.descripcion.toLowerCase()).not.toContain("como en la app");
            expect(ventana.titulo.startsWith("Precios")).toBe(false);
        }
    });

    it("el total no promete que lo que salió de una referencia no se toca (pricing_guardrail.py:670-711)", () => {
        const total = PARTES_MURO.find((parte) => parte.id === "total");
        expect(total?.texto).not.toContain("no se toca");
        // Los pisos por concepto suben cualquier precio, tenga o no referencia (pricing_guardrail.py:437-448).
        expect(total?.texto).not.toMatch(/sube solo/);
    });

    it("las notas del muro avisan que el precio puede ser un promedio", () => {
        expect(NOTAS_MURO.join(" ")).toContain("promedio");
    });

    it('las listas de "cómo funciona" llevan role="list" (sin marcador, Safari con VoiceOver no las anuncia)', () => {
        const sinRol = archivosDe("src/components/ui/como-funciona")
            .filter((ruta) => ruta.endsWith(".tsx"))
            .flatMap((ruta) => {
                const visible = textoVisible(readFileSync(resolve(RAIZ, ruta), "utf8"));
                return (visible.match(/<(ol|ul)\b(?![^>]*role="list")[^>]*>/g) ?? []).map((etiqueta) => `${ruta}: ${etiqueta}`);
            });
        expect(sinRol).toEqual([]);
    });
});

describe("ejemplo 7.1 en Smart Log: el jueves 3 de diciembre", () => {
    // Diciembre de 2026, en UTC: la zona horaria de quien corre la prueba no mueve el día.
    const NOMBRES_DEL_DIA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const diaDeLaSemana = (dia: number) => NOMBRES_DEL_DIA[new Date(Date.UTC(2026, 11, dia)).getUTCDay()];
    /** Días de lunes a sábado entre dos días de diciembre, los dos incluidos (no cae ningún festivo). */
    const jornadas = (inicio: number, fin: number) => {
        let dias = 0;
        for (let d = inicio; d <= fin; d += 1) if (diaDeLaSemana(d) !== "Domingo") dias += 1;
        return dias;
    };

    it("el día del ejemplo es el jueves 3 de diciembre", () => {
        expect(diaDeLaSemana(DIA_EJEMPLO.dia)).toBe("Jueves");
        expect(DIA_EJEMPLO.diaDeLaSemana).toBe(diaDeLaSemana(DIA_EJEMPLO.dia));
        expect(FECHA_EJEMPLO).toBe("Jueves 3 de diciembre");
    });

    it("3.02 va del martes 1 al martes 22: 19 días de trabajo de lunes a sábado, 22 naturales", () => {
        expect([diaDeLaSemana(PARTIDA_MURO.inicio), diaDeLaSemana(PARTIDA_MURO.fin)]).toEqual(["Martes", "Martes"]);
        // 218.40 m² ÷ 12 m² por jornada = 18.2, es decir 19 días de trabajo (plan 7.1).
        const diasDeTrabajo = Math.ceil(CUENTAS_MURO.cantidad / ANALISIS_MURO.porDia);
        expect(diasDeTrabajo).toBe(19);
        expect(jornadas(PARTIDA_MURO.inicio, PARTIDA_MURO.fin)).toBe(diasDeTrabajo);
        expect(PARTIDA_MURO.fin - PARTIDA_MURO.inicio + 1).toBe(22);
    });

    it("3.04 va del miércoles 2 al sábado 5", () => {
        expect([diaDeLaSemana(PARTIDA_CASTILLOS.inicio), diaDeLaSemana(PARTIDA_CASTILLOS.fin)]).toEqual(["Miércoles", "Sábado"]);
    });

    it('la guía del día cuenta días naturales: "día 3 de 22" y "día 2 de 4"', () => {
        expect(diaDePartida(PARTIDA_MURO)).toBe("día 3 de 22");
        expect(diaDePartida(PARTIDA_CASTILLOS)).toBe("día 2 de 4");
        expect(TARJETA_PARTIDA.opciones?.map((o) => o.detalle)).toEqual([
            "día 3 de 22 · ruta crítica",
            "día 2 de 4 · en ventana hoy",
            "La foto va al chat sin partida específica.",
        ]);
    });

    it("las tarjetas escriben el 15% y el día como la app", () => {
        expect(TARJETA_REGISTRO.subtitulo).toBe("Esto escribe 15% de avance en 3.02 Muro de block de 15 cm en el cronograma.");
        expect(TARJETA_REGISTRO.botones?.map((b) => [b.texto, b.detalle])).toEqual([
            ["Confirmar", "Escribe 15% en el cronograma"],
            ["Denegar", "No se escribe nada."],
        ]);
        // Como en la app: Confirmar es la recomendada, con su insignia, y Denegar va en rojo.
        expect(TARJETA_REGISTRO.botones?.map((b) => [b.principal ?? false, b.insignia, b.peligro ?? false])).toEqual([
            [true, "RECOMENDADA", false],
            [false, undefined, true],
        ]);
        expect(TARJETA_BITACORA.subtitulo).toBe("Jueves 3 de diciembre · Casa Los Encinos");
        expect(TARJETA_BITACORA.renglones?.[0]?.texto).toBe(
            "«Foto del avance de 3.02 Muro de block de 15 cm (día 3 de 22): vamos al 15%»",
        );
    });

    it("la obra y el concepto son los mismos de concepts.ts", () => {
        expect(DIA_EJEMPLO.obra).toBe(OBRA_EJEMPLO.nombre);
        expect([PARTIDA_MURO.clave, PARTIDA_MURO.nombre]).toEqual([MURO.clave, MURO.nombre]);
    });
});

/* ═══ 2. Frases prohibidas (plan, sección 5) ═══ */

/**
 * Lista de la rama de Luis: PROMESAS_CORREGIDAS_L2 y las que su rama legal
 * regresó a PROMESAS_SIN_RESPALDO (origin/wip/www-salida-2026-10-28,
 * src/lib/planes.ts). Cuando se junte www-salida, se importa de planes.ts y
 * esta copia se borra.
 */
const PROMESAS_RAMA_LUIS: readonly string[] = [
    "aprende de tus propios datos",
    "24/7",
    "revisa el mercado",
    "realista y certero",
    "rendimientos",
    "respaldos automáticos",
    "Google verificada",
    "Cuenta verificada",
    "listos para firma electrónica",
    "de cada región",
    "Sincronizando normativas",
    "Multi-Empresa",
    "Gobernanza",
    "inmutable",
    "estimaciones de obra",
    "se escribe sola",
    "audita la información",
    "todas las partidas necesarias",
    "la primera plataforma",
    "acceso anticipado",
    "espero el lanzamiento",
    "al instante",
    "hoy mismo",
    "el mapa sigue creciendo",
    "Alcance Global",
    "Para Estudiantes",
    "NOM-151",
    "Electrónica Avanzada",
    "Electrónicas Avanzadas",
    "e.firma",
    "solo transferirá",
    "Proveedores Autorizados de Certificación",
];

/** Reglas de sentido del plan: las revisa una persona y, estas, también la prueba. */
const REGLAS_DE_SENTIDO: readonly string[] = [
    "tiempo real",
    "Sincronización Total",
    "Fuente Única de Verdad",
    "optimiza",
    "el mejor plan",
    "validez legal",
    "te avisa si no llegas",
    "CMIC",
];

const ARCHIVOS_FIJOS = [
    "src/components/ui/SmartConceptsSection.tsx",
    "src/components/ui/BitacoraSection.tsx",
    "src/components/ui/CronogramaSection.tsx",
    "src/components/ui/SmartBimSyncSection.tsx",
    "src/components/ui/SmartIslandShowcase.tsx",
    "src/app/smart-concepts/page.tsx",
    "src/app/smart-log/page.tsx",
    "src/app/smart-calendar/page.tsx",
    "src/app/smart-bim/page.tsx",
    "src/app/smart-island/page.tsx",
    "src/app/smart-island/Contenido.tsx",
    // JC 2026-11-30: la página única de cómo funciona (el problema, los pasos y dónde trabajamos).
    "src/app/como-funciona/page.tsx",
    "src/app/como-funciona/Contenido.tsx",
];

const CARPETAS =["src/components/ui/como-funciona", "src/lib/comoFunciona"];

/** Los .ts y .tsx de una carpeta y de sus subcarpetas, relativos a la raíz y con "/". */
function archivosDe(carpeta: string): string[] {
    const absoluta = resolve(RAIZ, carpeta);
    if (!existsSync(absoluta)) return [];
    const salida: string[] = [];
    for (const nombre of readdirSync(absoluta)) {
        const ruta = join(absoluta, nombre);
        if (statSync(ruta).isDirectory()) salida.push(...archivosDe(ruta));
        else if (/\.tsx?$/.test(nombre)) salida.push(relative(RAIZ, ruta).split(sep).join("/"));
    }
    return salida.sort();
}

/** Los fijos van todos (existen desde main 29073fc); de las carpetas, los que haya al correr. */
const ARCHIVOS = [...ARCHIVOS_FIJOS, ...CARPETAS.flatMap(archivosDe)];

describe("las páginas de módulo no prometen lo que no existe", () => {
    it("existen las secciones y páginas que revisa (si una se mueve, la prueba avisa)", () => {
        expect(ARCHIVOS_FIJOS.filter((ruta) => !existsSync(resolve(RAIZ, ruta)))).toEqual([]);
        for (const carpeta of CARPETAS) expect(existsSync(resolve(RAIZ, carpeta))).toBe(true);
    });

    it("revisa las carpetas de cómo funciona", () => {
        expect(ARCHIVOS).toContain("src/components/ui/SmartConceptsSection.tsx");
        expect(ARCHIVOS).toContain("src/lib/comoFunciona/concepts.ts");
        expect(ARCHIVOS).toContain("src/components/ui/como-funciona/ConceptsComoFunciona.tsx");
    });

    it.each(ARCHIVOS)("%s", (ruta) => {
        // Sin comentarios y sin distinguir mayúsculas; cuenta también el
        // código ("SSO" pega con crossOrigin, "e.firma" con bloque.firma).
        const visible = textoVisible(readFileSync(resolve(RAIZ, ruta), "utf8")).toLowerCase();
        const halladas = (lista: readonly string[]) => lista.filter((frase) => visible.includes(frase.toLowerCase()));
        expect({
            promesasSinRespaldo: halladas(PROMESAS_SIN_RESPALDO),
            ramaDeLuis: halladas(PROMESAS_RAMA_LUIS),
            reglasDeSentido: halladas(REGLAS_DE_SENTIDO),
        }).toEqual({ promesasSinRespaldo: [], ramaDeLuis: [], reglasDeSentido: [] });
    });
});

/* ═══ 3. Leyendas ═══ */

describe("leyendas que pide el plan", () => {
    it('concepts.ts lleva "Números de ejemplo"', () => {
        const fuente = textoVisible(readFileSync(resolve(RAIZ, "src/lib/comoFunciona/concepts.ts"), "utf8"));
        expect(fuente).toContain("Números de ejemplo");
    });

    it('bim.ts lleva "Números de ejemplo"', () => {
        const fuente = textoVisible(readFileSync(resolve(RAIZ, "src/lib/comoFunciona/bim.ts"), "utf8"));
        expect(fuente).toContain("Números de ejemplo");
    });

    it('log.ts dice "firma autógrafa digitalizada"', () => {
        const fuente = textoVisible(readFileSync(resolve(RAIZ, "src/lib/comoFunciona/log.ts"), "utf8"));
        expect(fuente).toContain("firma autógrafa digitalizada");
    });
});

/* ═══ 4. Cabeceras ═══ */

/**
 * Recorre un valor exportado y revisa todo objeto con forma de cabecera
 * ({ titulo: { texto, destacado } }): la parte en color tiene que estar dentro
 * del texto, si no CabeceraBloque pinta el título sin color.
 */
function revisarCabeceras(valor: unknown, ruta: string, vistos: Set<unknown>, revisadas: string[], malas: string[]): void {
    if (valor === null || typeof valor !== "object" || vistos.has(valor)) return;
    vistos.add(valor);
    if (Array.isArray(valor)) {
        valor.forEach((hijo, i) => revisarCabeceras(hijo, `${ruta}[${i}]`, vistos, revisadas, malas));
        return;
    }
    const objeto = valor as Record<string, unknown>;
    const titulo = objeto.titulo as { texto?: unknown; destacado?: unknown } | null | undefined;
    if (titulo && typeof titulo === "object" && typeof titulo.texto === "string" && typeof titulo.destacado === "string") {
        revisadas.push(ruta);
        if (!titulo.texto.includes(titulo.destacado)) {
            malas.push(`${ruta}: "${titulo.destacado}" no está dentro de "${titulo.texto}"`);
        }
    }
    for (const [clave, hijo] of Object.entries(objeto)) revisarCabeceras(hijo, `${ruta}.${clave}`, vistos, revisadas, malas);
}

describe("cabeceras de src/lib/comoFunciona", () => {
    const MODULOS = readdirSync(resolve(RAIZ, "src/lib/comoFunciona"))
        .filter((nombre) => nombre.endsWith(".ts") && !nombre.endsWith(".d.ts"))
        .sort();

    it.each(MODULOS)("%s: la parte en color de cada título está dentro del título", async (archivo) => {
        // Los módulos que existan al correr; los de las otras fases entran solos.
        const modulo = (await import(/* @vite-ignore */ `../comoFunciona/${archivo}`)) as Record<string, unknown>;
        const revisadas: string[] = [];
        const malas: string[] = [];
        for (const [nombre, valor] of Object.entries(modulo)) revisarCabeceras(valor, nombre, new Set(), revisadas, malas);
        expect(malas).toEqual([]);
        if (archivo === "concepts.ts") expect(revisadas.length).toBeGreaterThanOrEqual(3);
    });

    it("cuando la parte en color cierra el título, el punto va dentro de ella", async () => {
        const malas: string[] = [];
        for (const archivo of MODULOS) {
            const modulo = (await import(/* @vite-ignore */ `../comoFunciona/${archivo}`)) as Record<string, unknown>;
            const revisar = (valor: unknown, ruta: string, vistos: Set<unknown>): void => {
                if (valor === null || typeof valor !== "object" || vistos.has(valor)) return;
                vistos.add(valor);
                const titulo = (valor as { titulo?: { texto?: unknown; destacado?: unknown } }).titulo;
                if (titulo && typeof titulo.texto === "string" && typeof titulo.destacado === "string" && titulo.destacado) {
                    const fin = titulo.texto.indexOf(titulo.destacado) + titulo.destacado.length;
                    if (titulo.texto.slice(fin) === ".") malas.push(`${archivo} ${ruta}: "${titulo.texto}"`);
                }
                for (const [clave, hijo] of Object.entries(valor as Record<string, unknown>)) revisar(hijo, `${ruta}.${clave}`, vistos);
            };
            for (const [nombre, valor] of Object.entries(modulo)) revisar(valor, nombre, new Set());
        }
        expect(malas).toEqual([]);
    });
});

describe("cortes del título del bloque B de Smart Concepts", () => {
    it("«el precio» y «de un muro.» van con espacios duros: la parte en color no se parte y «MURO.» no queda sola", () => {
        expect(CABECERA_MURO.titulo).toEqual({ texto: "Así se arma el\u00A0precio de\u00A0un\u00A0muro.", destacado: "el\u00A0precio" });
    });
});

/* ═══ 5. La etiqueta de las cabeceras ═══ */

/** Contraste de WCAG entre dos colores "#RRGGBB". */
function contraste(a: string, b: string): number {
    const luz = (hex: string) => {
        const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
        const canal = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
        return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(bl);
    };
    const [claro, oscuro] = [luz(a), luz(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (oscuro + 0.05);
}

describe("la etiqueta de CabeceraBloque va en el color entero del módulo", () => {
    const CABECERA = textoVisible(readFileSync(resolve(RAIZ, "src/components/ui/como-funciona/piezas/CabeceraBloque.tsx"), "utf8")).replace(/\s+/g, " ");

    it("la etiqueta misma (11 px, tracking 0.3em) va sin alfa ni conAlfa", () => {
        // Sin sufijo de alfa (`${acento}D9`, 88) ni conAlfa(acento, …): solo el color entero.
        expect(CABECERA).toMatch(/tracking-\[0\.3em\]" style=\{\{ color: acento \}\}/);
    });

    it("los cinco colores de módulo llegan a 4.5 a 1 sobre #050505 y sobre el #080504 de Smart Log", async () => {
        const { ACENTO } = (await import("../../components/ui/como-funciona/piezas/tokens")) as { ACENTO: Record<string, string> };
        expect(Object.keys(ACENTO).sort()).toEqual(["bim", "calendar", "concepts", "island", "log"]);
        const bajos: string[] = [];
        for (const [modulo, color] of Object.entries(ACENTO)) {
            for (const fondo of ["#050505", "#080504"]) {
                const c = contraste(color, fondo);
                // Un color que no sea #RRGGBB daría NaN, y NaN < 4.5 es falso: se cuenta como bajo.
                if (!/^#[0-9A-Fa-f]{6}$/.test(color) || !(c >= 4.5)) bajos.push(`${modulo} ${color} sobre ${fondo}: ${c.toFixed(2)}`);
            }
        }
        expect(bajos).toEqual([]);
    });
});
