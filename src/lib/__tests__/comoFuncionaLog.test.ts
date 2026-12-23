import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
    CABECERA_CHAT,
    CABECERA_FIRMA,
    CABECERA_FLUJO,
    CABECERA_FOTO,
    CABECERA_GUIA,
    DESCRIPCION_FOTO,
    DESCRIPCION_GUIA,
    FRANJA_FLUJO,
    LECTURA_IA,
    LINEA_GUIA,
    LISTAS_FOTO,
    LLAMADAS_FOTO,
    NOTA_CHAT_PLAN_GRATIS,
    NOTA_DICTADO,
    NOTA_LECTURA_EN_TU_NOTA,
    NOTA_LECTURA_IA,
    NOTA_PDF,
    NOTAS_FOTO,
    PARTIDAS_DE_HOY,
    PASOS_FLUJO,
    RENGLONES_FIRMA,
    TARJETA_BITACORA,
    TARJETAS_DEL_CHAT,
    TARJETAS_GUIA,
    VENTANA_CHAT,
} from "../comoFunciona/log";

/**
 * /smart-log, "cómo funciona": bloques A a E (plan de las páginas de módulos del
 * 2026-11-29, sección 8.2; fase 3).
 *
 * 1. Los textos de cada bloque, como los pide el plan, lo que es de pago con su nota y
 *    lo que cambia en el plan gratis.
 * 2. Lo que sale de la app de producción: la línea de la guía del día, las tarjetas
 *    del chat y lo que la IA escribe de una foto (solo lo que se ve).
 * 3. Lo que el plan pide no dibujar.
 * 4. Los candados de la sección 5 en los componentes nuevos: encabezados, controles,
 *    letra, opacidades, iconos, tema de las réplicas y orden de los bloques.
 *
 * Las frases prohibidas y el role="list" de las listas ya los revisa
 * comoFunciona.test.ts en estos mismos archivos. Imports relativos: vitest no
 * resuelve el alias "@/".
 */

const RAIZ = process.cwd();

const LOG = "src/lib/comoFunciona/log.ts";
const SECCION = "src/components/ui/BitacoraSection.tsx";
const BLOQUES = "src/components/ui/como-funciona/LogComoFunciona.tsx";
const FOTO = "src/components/ui/como-funciona/piezas/FotoMuro.tsx";
const PIEZAS = [
    "src/components/ui/como-funciona/piezas/PasosFlujo.tsx",
    FOTO,
    "src/components/ui/como-funciona/piezas/GuiaDelDia.tsx",
];
/** Los componentes que se escribieron para esta página. */
const COMPONENTES = [BLOQUES, ...PIEZAS];

/**
 * Lo que queda del archivo sin sus comentarios (igual que textoVisible de
 * comoFunciona.test.ts): los comentarios citan a propósito los textos de la app
 * que la página no repite. Quita los bloques /* ... *\/ (también los {/* ... *\/}
 * de JSX) y las líneas que empiezan con //.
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

/* ═══ 1. Los bloques ═══ */

describe("bloque A: de la foto a la hoja del día", () => {
    it("cinco pasos, con quién hace cada uno (plan 8.2)", () => {
        expect(PASOS_FLUJO.map((p) => [p.quien, p.titulo])).toEqual([
            ["Tú", "Mandas la foto"],
            ["BitacorIA", "Te pregunta a qué partida corresponde"],
            ["Tú", "Confirmas el avance"],
            ["BitacorIA", "Te enseña la nota armada"],
            ["Tú", "Firmas el día"],
        ]);
        expect(PASOS_FLUJO.map((p) => p.texto)).toEqual([
            "Desde el chat, con una frase de lo que se hizo. También puedes dictarla.",
            "Si hoy tienes varias partidas corriendo en tu programa, te las da a escoger.",
            "Dices cuánto lleva la partida y, con tu confirmación, se escribe en tu cronograma.",
            "Con tus palabras, el avance que confirmaste y lo que la IA vio en la foto.",
            "Con tu firma dibujada. También descargas el PDF.",
        ]);
    });

    it("lo que es de pago lleva su nota en su paso: el dictado, la lectura con IA y el PDF", () => {
        expect(PASOS_FLUJO.map((p) => p.nota)).toEqual([NOTA_DICTADO, undefined, undefined, NOTA_LECTURA_IA, NOTA_PDF]);
        for (const nota of [NOTA_DICTADO, NOTA_LECTURA_IA, NOTA_PDF]) expect(nota).toContain("planes de pago");
        // El plan gratis sí trae la lectura en el chat: lo de pago es que entre a la nota.
        expect(NOTA_LECTURA_IA).toBe("Que lo que vio la IA entre a tu nota es de los planes de pago.");
        // La nota del paso 4 califica lo que la IA vio en la foto y entra a la tarjeta: eso sí es solo
        // de pago (en el plan gratis la tarjeta sale sin esa lectura, draft_foto_consulta.py:228-233).
        expect(PASOS_FLUJO[3].texto).toContain("lo que la IA vio en la foto");
    });

    it("la cabecera y la franja", () => {
        expect(CABECERA_FLUJO).toEqual({
            etiqueta: "Cómo funciona",
            titulo: { texto: "De la foto a\u00A0la\u00A0hoja\u00A0del\u00A0día.", destacado: "la\u00A0hoja\u00A0del\u00A0día." },
            bajada: "Tú mandas la foto y cuentas qué pasó. BitacorIA arma la nota y tú decides si se anota.",
        });
        expect(FRANJA_FLUJO).toBe("Nada entra a tu hoja del día sin tu sí.");
    });
});

describe("bloque B: lee la foto; el avance lo dices tú", () => {
    const lectura = LECTURA_IA.texto.toLowerCase();
    /** Lo que escribe la IA en la tarjeta de la bitácora: los renglones marcados (IA). */
    const textosDeLaIa = (TARJETA_BITACORA.renglones ?? []).filter((r) => r.etiqueta.includes("(IA)")).map((r) => r.texto);

    it("el renglón de la IA es el del plan, con el formato de la app, y el mismo de la tarjeta del chat", () => {
        expect(LECTURA_IA).toEqual({
            etiqueta: "Según las fotos (IA)",
            texto: "Levantamiento de muro de block. Muro de block hueco en proceso, con castillos armados y mortero en las juntas.",
        });
        expect(TARJETA_BITACORA.renglones).toContainEqual(LECTURA_IA);
    });

    it("las tres llamadas de la foto dicen lo que dice la IA", () => {
        expect(LLAMADAS_FOTO).toEqual({
            muro: "Muro de block en proceso",
            castillos: "Castillos armados",
            mortero: "Mortero en las juntas",
        });
        expect(lectura).toContain(LLAMADAS_FOTO.castillos.toLowerCase());
        expect(lectura).toContain(LLAMADAS_FOTO.mortero.toLowerCase());
        for (const palabra of LLAMADAS_FOTO.muro.toLowerCase().split(" ")) expect(lectura).toContain(palabra);
    });

    it("la IA solo describe lo que se ve: sin cifras, porcentajes ni fechas (hechos/05, lo que la IA lee en la foto)", () => {
        expect(textosDeLaIa).toHaveLength(2);
        for (const texto of textosDeLaIa) expect(texto).not.toMatch(/\d|%/);
    });

    it("sin lo que manda la foto a seguridad o a plano: con eso la app no abre la tarjeta del avance", () => {
        // photo_turn_router.py:149-164 del servidor; hechos/05, errores del lector, 7.
        const PALABRAS = ["andamio", "casco", "chaleco", "arnés", "arnes", "barandal", "planta baja", "fachada", "corte", "ejes"];
        const textos = [...textosDeLaIa, ...Object.values(LLAMADAS_FOTO), DESCRIPCION_FOTO].map((t) => t.toLowerCase());
        for (const texto of textos) expect(PALABRAS.filter((p) => texto.includes(p))).toEqual([]);
    });

    it("las dos listas: lo que sí dice y lo que pones tú", () => {
        expect(LISTAS_FOTO.map((l) => [l.titulo, l.puntos])).toEqual([
            ["Lo que sí dice", ["El trabajo que se ve", "Los elementos y materiales", "La zona, si se distingue"]],
            ["Lo que pones tú", ["El porcentaje", "Las cantidades", "Las fechas"]],
        ]);
    });

    it("las notas: que lo que lee la IA entre a tu nota es de pago, con prueba en el plan gratis, y si no alcanza lo dice como la tarjeta de la app", () => {
        // La segunda, como foto_nota_ia.py:811 del servidor: "...; si dices que sí, se anota sin esa lectura."
        expect(NOTAS_FOTO).toEqual([
            "Que lo que lee la IA entre a tu nota es de los planes de pago; el plan gratis trae una prueba.",
            "Si la IA no alcanza a leer la foto, te lo dice y, si dices que sí, se anota sin esa lectura.",
        ]);
        expect(NOTAS_FOTO[0]).toBe(NOTA_LECTURA_EN_TU_NOTA);
        // En el plan gratis la IA sí ve la foto: la describe en el chat y la nota del día trae una
        // prueba de "Analizar con IA" (bitacora_notas.py:6-17 del servidor). El bloque ya no dice,
        // sin más, que la lectura de fotos con IA es de pago.
        expect(NOTAS_FOTO).not.toContain(NOTA_LECTURA_IA);
    });
});

describe("bloque C: te pregunta; tú escoges", () => {
    it("las tres tarjetas, en el orden del chat", () => {
        expect(TARJETAS_DEL_CHAT.map((t) => t.titulo)).toEqual([
            "¿A cuál partida corresponde esta foto?",
            "¿Confirmo el registro?",
            "¿Lo anoto en la bitácora de hoy?",
        ]);
    });

    it("la nota de la bitácora sigue como en la app de producción (main ebe6848)", () => {
        expect(TARJETA_BITACORA.renglones?.map((r) => r.etiqueta)).toEqual([
            "Nota",
            "Avance confirmado",
            "Según las fotos (IA)",
            "Pie de la foto 1 (IA)",
            "Fotos",
        ]);
        expect(TARJETA_BITACORA.botones?.map((b) => b.texto)).toEqual(["Sí, anótalo", "No"]);
        // "Lo que dijiste: …" es de un cambio de Smart Log que todavía no está publicado.
        expect(JSON.stringify(TARJETA_BITACORA)).not.toContain("Lo que dijiste");
    });

    it("la ventana del chat dice qué muestra", () => {
        expect(VENTANA_CHAT.titulo).toBe("Chat · Casa Los Encinos");
        expect(VENTANA_CHAT.descripcion).toContain("15% de avance en 3.02 Muro de block de 15 cm");
        expect(VENTANA_CHAT.descripcion).toContain("jueves 3 de diciembre");
    });

    it("debajo de las tarjetas dice que el ejemplo es de un plan de pago y qué cambia en el plan gratis", () => {
        // En el plan gratis la foto con tu nota se va por el carril de la prueba antes de la captura
        // del avance (chat.py:3095-3098 y :3290-3300 del servidor): la primera del día no gasta consulta
        // (DRAFT_FOTO_DIA_LIMITE), las demás sí, y la tarjeta sale sin la lectura de la IA.
        expect(NOTA_CHAT_PLAN_GRATIS).toBe(
            "Así se ve en los planes de pago. En el plan gratis, la primera nota con foto de cada día no gasta consulta y las demás usan una de tus 10; la tarjeta sale sin lo que lee la IA y el avance lo registras aparte, con el botón Avance de la guía del día.",
        );
        // Lo que la nota dice que cambia sí está en el ejemplo: el registro del avance y los
        // renglones que escribe la IA en la tarjeta de la bitácora.
        expect(TARJETAS_DEL_CHAT.map((t) => t.titulo)).toContain("¿Confirmo el registro?");
        expect(TARJETA_BITACORA.renglones?.filter((r) => r.etiqueta.includes("(IA)"))).toHaveLength(2);
        // El botón que nombra es el de la guía del día del bloque D.
        expect(TARJETAS_GUIA.find((t) => t.id === "guia")?.texto).toContain("botón de Foto y de Avance");
        // Es la nota que el bloque pone debajo de la ventana, en lugar de la general de la lectura con IA.
        const bloques = visibleDe(BLOQUES);
        expect(bloques).toContain("<Notas textos={[NOTA_CHAT_PLAN_GRATIS]}");
        expect(bloques).not.toContain("NOTA_LECTURA_IA");
    });
});

describe("bloque D: siempre sabes qué sigue", () => {
    it('la línea de la guía del día, como la arma la app: "Hoy · 2 partidas · Siguiente: registra avance"', () => {
        // guiaDelDia.ts:23, :43-45, :82-84 y :110; heroChat.ts:264 de la app.
        expect(PARTIDAS_DE_HOY).toHaveLength(2);
        expect(LINEA_GUIA).toBe("Hoy · 2 partidas · Siguiente: registra avance");
        expect(DESCRIPCION_GUIA).toContain("guía del día");
    });

    it("cuatro tarjetas (plan 8.2)", () => {
        expect(TARJETAS_GUIA.map((t) => [t.titulo, t.texto])).toEqual([
            ["La guía del día", "Arriba del chat ves las partidas que tocan hoy, cada una con su botón de Foto y de Avance."],
            ["Preguntas con opciones", "No tienes que adivinar qué escribir: BitacorIA te da a escoger."],
            ["Te dice cuando no alcanza", "Si la IA no pudo leer algo, te lo dice; no rellena por su cuenta."],
            ["Pendiente de firma", "En Hojas del día te marca los días que faltan de firmar."],
        ]);
    });
});

describe("bloque E: firmas tú", () => {
    it("tres renglones; el del PDF lleva su nota de pago", () => {
        expect(RENGLONES_FIRMA.map((r) => r.texto)).toEqual([
            "Firmas cada día en la app con tu firma dibujada.",
            "Descargas el PDF de la bitácora, del día o de cualquier periodo, con portada y fotos.",
            "Es tu firma autógrafa digitalizada: la dibujas tú. No sustituye las firmas del libro de bitácora oficial de la obra.",
        ]);
        expect(RENGLONES_FIRMA.map((r) => r.nota)).toEqual([undefined, "En planes de pago.", undefined]);
    });

    it('log.ts dice "firma autógrafa digitalizada" (plan, sección 6), en el texto y no en un comentario', () => {
        expect(visibleDe(LOG)).toContain("firma autógrafa digitalizada");
    });
});

describe("cabeceras de los cinco bloques", () => {
    const cabeceras = [CABECERA_FLUJO, CABECERA_FOTO, CABECERA_CHAT, CABECERA_GUIA, CABECERA_FIRMA];
    /** El espacio duro: se lee como espacio, pero ahí el renglón no se parte. */
    const DURO = "\u00A0";
    /** El salto del título del bloque B: se lee como espacio y, con pre-line, ahí se parte siempre. */
    const SALTO = "\n";
    const leido = (texto: string) => texto.split(DURO).join(" ").split(SALTO).join(" ");

    it("etiqueta y título del plan; la parte en color cierra cada título, con su punto", () => {
        expect(cabeceras.map((c) => [c.etiqueta, leido(c.titulo.texto)])).toEqual([
            ["Cómo funciona", "De la foto a la hoja del día."],
            ["Lo que ve la IA", "Lee la foto. El avance lo dices tú."],
            ["Así se ve en el chat", "Te pregunta. Tú escoges."],
            ["No te deja solo", "Siempre sabes qué sigue."],
            ["Tu firma, tu responsiva", "Firmas tú."],
        ]);
        expect(cabeceras.map((c) => leido(c.titulo.destacado ?? ""))).toEqual([
            "la hoja del día.",
            "lo dices tú.",
            "Tú escoges.",
            "qué sigue.",
            "tú.",
        ]);
        for (const c of cabeceras) {
            expect(c.titulo.destacado).toBeTruthy();
            expect(c.titulo.texto.endsWith(c.titulo.destacado ?? "")).toBe(true);
        }
    });

    it("dónde se parte el título: la parte en color del bloque A va junta, y el del bloque B se parte siempre después de «Lee la foto.» y, si no cabe, después de «El avance»", () => {
        // Medido en las capturas de la parada 2 (Orbitron en mayúsculas), con y sin balanceo (Safari
        // antes de 17.5 y Firefox antes de 121 no lo tienen). Bloque A: hasta unos 481 px queda «DE LA
        // FOTO / A LA HOJA DEL DÍA.» en todos los navegadores; con solo «la hoja del día.» junta, sin
        // balanceo la «a» se quedaba sola al final del primer renglón. Bloque B: desde unos 391 px queda «LEE LA FOTO. / EL AVANCE LO DICES TÚ.» y
        // abajo «LEE LA FOTO. / EL AVANCE / LO DICES TÚ.»; sin el salto, sin balanceo quedaba «LEE LA
        // FOTO. EL AVANCE / LO DICES TÚ.» desde 1024 px. Con «El avance lo» unido, a 375 la parte en
        // color se partía, y la frase entera no cabe en 327 px.
        const partes = (texto: string) => texto.split(/[ \n]/).map(leido);
        expect(partes(CABECERA_FLUJO.titulo.texto)).toEqual(["De", "la", "foto", "a la hoja del día."]);
        expect(partes(CABECERA_FOTO.titulo.texto)).toEqual(["Lee", "la", "foto.", "El avance", "lo dices tú."]);
        expect(CABECERA_FOTO.titulo.texto.split(SALTO).map(leido)).toEqual(["Lee la foto.", "El avance lo dices tú."]);
        for (const c of [CABECERA_FLUJO, CABECERA_CHAT, CABECERA_GUIA, CABECERA_FIRMA]) expect(c.titulo.texto).not.toContain(SALTO);
        for (const c of [CABECERA_CHAT, CABECERA_GUIA, CABECERA_FIRMA]) expect(c.titulo.texto).not.toContain(DURO);
        // El salto solo se respeta con white-space: pre-line; el bloque B se lo pone a su título, y
        // ningún otro bloque lo lleva.
        const bloques = visibleDe(BLOQUES).replace(/\s+/g, " ");
        expect(bloques).toContain('<CabeceraBloque acento={A} nivel="h3" {...CABECERA_FOTO} className="[&_h3]:whitespace-pre-line" />');
        expect(bloques.split("whitespace-pre-line")).toHaveLength(2);
    });
});

/* ═══ 3. Lo que no se dibuja (plan 8.2) ═══ */

describe("lo que el plan pide no dibujar", () => {
    const NO_DIBUJAR = [
        "detecté",
        "sí, registrar",
        "sin heridos",
        "se edita",
        "editar",
        "ticket",
        "remisión",
        "documento técnico",
        "condición de seguridad",
        "lo que dijiste",
    ];

    it.each([LOG, ...COMPONENTES])("%s", (ruta) => {
        const visible = visibleDe(ruta).toLowerCase();
        expect(NO_DIBUJAR.filter((frase) => visible.includes(frase))).toEqual([]);
    });
});

/* ═══ 4. Candados (plan, sección 5) ═══ */

describe("candados de los bloques de Smart Log", () => {
    it("existen y BitacoraSection los monta una vez, después de las tres ventajas", () => {
        expect(COMPONENTES.filter((ruta) => !existsSync(resolve(RAIZ, ruta)))).toEqual([]);
        const seccion = visibleDe(SECCION);
        expect(seccion).toContain('import LogComoFunciona from "./como-funciona/LogComoFunciona";');
        expect(seccion.split("<LogComoFunciona />")).toHaveLength(2);
        expect(seccion.indexOf("<LogComoFunciona />")).toBeGreaterThan(seccion.indexOf("FEATURES.map("));
    });

    it("los cinco bloques van en el orden del plan, cada uno separado con mt-20 md:mt-28", () => {
        const bloques = visibleDe(BLOQUES);
        const posiciones = ["<BloqueFlujo />", "<BloqueFoto />", "<BloqueChat />", "<BloqueGuia />", "<BloqueFirma />"].map((b) =>
            bloques.indexOf(b),
        );
        expect(posiciones.every((p) => p >= 0)).toBe(true);
        expect([...posiciones].sort((x, y) => x - y)).toEqual(posiciones);
        expect(bloques.split('className="mt-20 md:mt-28"')).toHaveLength(6);
    });

    it.each(COMPONENTES)("%s: sin h1 ni h2 (el único h1 es el oculto de page.tsx; los bloques empiezan en h3)", (ruta) => {
        const visible = visibleDe(ruta);
        expect(visible).not.toMatch(/<h[12][\s>]/);
        expect(visible).not.toContain('nivel="h2"');
    });

    it.each(COMPONENTES)("%s: nada es control (réplicas y diagramas, sin botones ni enlaces)", (ruta) => {
        const visible = visibleDe(ruta);
        const controles = ["<button", "<a ", "<Link", "href=", "onClick", "tabIndex", "cursor-pointer", 'role="button"'];
        expect(controles.filter((c) => visible.includes(c))).toEqual([]);
    });

    it.each(COMPONENTES)("%s: opacidades de Tailwind en múltiplos de 5 y letra de 12 px o más", (ruta) => {
        const visible = visibleDe(ruta);
        const opacidades = Array.from(visible.matchAll(/\b[a-z]+(?:-[a-z]+)*\/(\d+)\b/g));
        expect(opacidades.filter((m) => Number(m[1]) % 5 !== 0).map((m) => m[0])).toEqual([]);
        const tamanos = Array.from(visible.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g));
        expect(tamanos.filter((m) => Number(m[1]) < 12).map((m) => m[0])).toEqual([]);
    });

    it.each(COMPONENTES)("%s: sin letra a mano, sin desenfoque y sin animateMotion", (ruta) => {
        const visible = visibleDe(ruta);
        const prohibido = ["fontFamily", "font-serif", "backdrop", "blur", "animateMotion"];
        expect(prohibido.filter((p) => visible.includes(p))).toEqual([]);
    });

    it.each([LOG, ...COMPONENTES])("%s: sin emojis ni flechas de texto", (ruta) => {
        const visible = visibleDe(ruta);
        expect(visible).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(visible).not.toMatch(/[←-⇿➔➡⬅-⬇]/);
    });

    it.each(COMPONENTES)("%s: los iconos de lucide existen en la versión instalada", (ruta) => {
        const tipos = readFileSync(resolve(RAIZ, "node_modules/lucide-react/dist/lucide-react.d.ts"), "utf8");
        const nombres = Array.from(visibleDe(ruta).matchAll(/import\s*\{([^}]*)\}\s*from\s*"lucide-react"/g)).flatMap((m) =>
            m[1]
                .split(",")
                .map((n) => n.trim())
                .filter((n) => n.length > 0 && !n.startsWith("type ")),
        );
        expect(nombres.length).toBeGreaterThan(0);
        expect(nombres.filter((nombre) => !tipos.includes(`declare const ${nombre}: `))).toEqual([]);
    });

    it("las réplicas toman el tema de TEMA_REPLICAS (tokens.ts), no uno escrito a mano", () => {
        expect(visibleDe(BLOQUES).split("tema={TEMA_REPLICAS}")).toHaveLength(3);
        for (const ruta of COMPONENTES) expect(visibleDe(ruta)).not.toMatch(/tema="(claro|oscuro)"/);
    });

    it("la foto dibujada: el SVG va oculto, lo cuenta el figcaption y las llamadas se leen como lista", () => {
        const foto = visibleDe(FOTO);
        expect(foto).toContain('<svg aria-hidden="true"');
        expect(foto).toContain('<figcaption className="sr-only">');
        expect(foto).toContain('<ol role="list"');
    });
});
