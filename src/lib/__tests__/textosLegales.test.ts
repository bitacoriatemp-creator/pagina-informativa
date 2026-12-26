import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
    CORREO_LEGAL,
    ENLACE_WHATSAPP_LEGAL,
    FECHA_CUENTAS_ANTERIORES,
    FECHA_LEGAL,
    FECHA_TEXTOS_COMPLETOS,
    PRECIO_LICENCIA,
    QUIEN_OPERA,
    VERSION_LEGAL,
    WHATSAPP_LEGAL,
    conIva,
} from "../legales";
import { OBRAS_POR_PLAN, PLAN_PRICING, PROJECT_LICENSE } from "../planes";
import { AVISO, TERMINOS, parrafoOperador, parrafosResponsable, type TextoLegal } from "../textosLegales";
import { formatearNumeroVisible } from "../whatsapp";

/**
 * Términos y Aviso de Privacidad (versión 2026-12-23): contrato congelado.
 *
 * Son textos que obligan. Estas pruebas no juzgan la redacción: cuidan que los
 * precios sean los de la tabla, que las referencias internas existan y que no se
 * pierda lo que la ley y JC piden (contacto por correo y WhatsApp con forma de
 * negarse, cargo mensual avisado, proveedores nombrados).
 */

const lineas = (t: TextoLegal): string[] => [
    ...t.resumen,
    ...t.secciones.flatMap((s) => [s.titulo, ...s.cuerpo.flatMap((b) => (typeof b === "string" ? [b] : [...b]))]),
];

const terminos = lineas(TERMINOS).join("\n");
const aviso = lineas(AVISO).join("\n");
const TEXTOS = [
    ["Términos", TERMINOS, terminos],
    ["Aviso", AVISO, aviso],
] as const;

const leer = (ruta: string) => readFileSync(resolve(process.cwd(), ruta), "utf8");

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const enLetra = (d: Date) => `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;

describe("versión y fechas", () => {
    it("la versión es la que anota el servidor al aceptar", () => {
        // TERMINOS_VERSION y AVISO_VERSION de app/core/config.py: se cambian los dos lados.
        expect(VERSION_LEGAL).toBe("2026-12-26");
    });

    it("la fecha en letra es la de la versión", () => {
        expect(FECHA_LEGAL).toBe(enLetra(new Date(`${VERSION_LEGAL}T00:00:00Z`)));
    });

    it("a las cuentas de antes del 23 de diciembre les aplica 30 días después, aunque la versión cambie", () => {
        const completos = new Date("2026-12-23T00:00:00Z");
        expect(FECHA_TEXTOS_COMPLETOS).toBe(enLetra(completos));
        completos.setUTCDate(completos.getUTCDate() + 30);
        expect(FECHA_CUENTAS_ANTERIORES).toBe(enLetra(completos));
        // 1.5 de los Términos y 5.8 y 14 del Aviso: quien se registró después ya aceptó estos textos.
        expect(terminos).toContain(`1.5 Si ya tenías cuenta antes del ${FECHA_TEXTOS_COMPLETOS}`);
        expect(terminos).toContain(FECHA_CUENTAS_ANTERIORES);
        expect(aviso).toContain(`5.8 Si te registraste o pediste una demo antes del ${FECHA_TEXTOS_COMPLETOS}`);
        expect(aviso).toContain(`Si ya tenías cuenta antes del ${FECHA_TEXTOS_COMPLETOS}, esta versión`);
    });
});

describe.each(TEXTOS)("%s: forma del texto", (_nombre, texto, plano) => {
    it("no deja datos pendientes ni negritas sin cerrar", () => {
        expect(plano.match(/\[|\]|\bpendiente:|\b(undefined|null|NaN)\b/g) ?? []).toEqual([]);
        for (const linea of lineas(texto)) {
            expect((linea.match(/\*\*/g) ?? []).length % 2, linea).toBe(0);
        }
    });

    it("habla de tú de principio a fin", () => {
        // Decisión de Luis del 2026-10-11.
        expect(plano.match(/\b(usted|ustedes|absténgase|le informamos|su información personal)\b/gi) ?? []).toEqual([]);
    });

    it("las secciones van numeradas de corrido y cada cláusula lleva el número de su sección", () => {
        const numeradas = texto.secciones.filter((s) => /^\d+\. /.test(s.titulo));
        expect(numeradas.map((s) => Number(s.titulo.split(".")[0]))).toEqual(numeradas.map((_, i) => i + 1));
        for (const s of numeradas) {
            const n = s.titulo.split(".")[0];
            const clausulas = s.cuerpo
                .filter((b): b is string => typeof b === "string")
                .map((b) => b.replace(/^\*\*/, "").match(/^(\d+)\.(\d+)/))
                .filter((m): m is RegExpMatchArray => m !== null);
            expect(clausulas.every((m) => m[1] === n), s.titulo).toBe(true);
            expect(clausulas.map((m) => Number(m[2])), s.titulo).toEqual(clausulas.map((_, i) => i + 1));
        }
    });

    it("toda referencia a una cláusula o sección existe en su texto", () => {
        const existe = (t: TextoLegal, ref: string) => {
            const [seccion] = ref.split(".");
            const s = t.secciones.find((x) => x.titulo.startsWith(`${seccion}. `));
            if (!s) return false;
            if (!ref.includes(".")) return true;
            return s.cuerpo.some((b) => typeof b === "string" && b.replace(/^\*\*/, "").replace("**", " ").startsWith(`${ref} `));
        };
        // "cláusula N" siempre es de los Términos; "sección N", del Aviso; "punto N", del mismo texto.
        const faltan: string[] = [];
        const revisa = (palabra: string, donde: TextoLegal) => {
            for (const ref of plano.match(new RegExp(`${palabra} \\d+(\\.\\d+)?`, "g")) ?? []) {
                if (!existe(donde, ref.split(" ")[1])) faltan.push(ref);
            }
        };
        revisa("cláusula", TERMINOS);
        revisa("sección", AVISO);
        revisa("punto", texto);
        expect(faltan).toEqual([]);
    });

    it("dice que contactamos por correo, WhatsApp o llamada y cómo negarse sin perder la cuenta", () => {
        // Pedidos de JC del 2026-12-23 y del 2026-12-26 (llamadas y diagnóstico).
        expect(plano).toMatch(/por correo, (por )?WhatsApp o (por )?llamada/);
        expect(plano).toContain("diagnóstico de tu obra");
        expect(plano).toContain("BAJA");
        expect(plano).toContain("sin perder tu cuenta");
        expect(plano).toContain(CORREO_LEGAL);
        expect(plano).toContain(WHATSAPP_LEGAL);
    });
});

describe("quién opera BitacorIA", () => {
    const ejemplo = { nombre: "Nombre de Ejemplo", rfc: "XAXX010101000", domicilio: "Calle 1, Ciudad de México" };

    it("mientras falte el dato, los dos textos dicen cómo pedirlo y no inventan una razón social", () => {
        if (QUIEN_OPERA) return;
        expect(terminos).toContain("nombre completo o la razón social");
        expect(aviso).toContain("nombre completo o la razón social");
        expect(`${terminos}\n${aviso}`).not.toMatch(/S\.\s?A\.|en trámite/i);
    });

    it("al llenarlo, los dos textos lo nombran", () => {
        for (const parrafo of [parrafoOperador(ejemplo), parrafosResponsable(ejemplo).join(" ")]) {
            expect(parrafo).toContain(ejemplo.nombre);
            expect(parrafo).toContain(ejemplo.rfc);
            expect(parrafo).toContain(ejemplo.domicilio);
            expect(parrafo).not.toContain("razón social");
        }
    });

    it("el enlace de WhatsApp lleva al número que se lee", () => {
        const digitos = ENLACE_WHATSAPP_LEGAL.replace("https://wa.me/", "");
        expect(formatearNumeroVisible(digitos)).toBe(WHATSAPP_LEGAL);
    });
});

describe("Términos: planes, precios y cobro", () => {
    const anexo = TERMINOS.secciones.find((s) => s.titulo.startsWith("Anexo A"))!;
    const renglon = (nombre: string) => (anexo.cuerpo[0] as readonly string[]).find((l) => l.startsWith(`**${nombre}:**`)) ?? "";
    const NOMBRES = { draft: "Draft", plus: "Plus", resident: "Pro", manager: "Max", executive: "Ultra" } as const;

    it("el IVA se calcula al centavo", () => {
        expect(["699", "2,499", "3,899", "12,999", "10,999", "6,588", "23,988", "38,388", "124,788"].map(conIva)).toEqual([
            "$810.84", "$2,898.84", "$4,522.84", "$15,078.84", "$12,758.84", "$7,642.08", "$27,826.08", "$44,530.08", "$144,754.08",
        ]);
    });

    it.each(PLAN_PRICING.filter((p) => p.planKey !== "draft"))("$title trae su precio mensual, anual y total con IVA", (p) => {
        const texto = renglon(NOMBRES[p.planKey as keyof typeof NOMBRES]);
        for (const dato of [`$${p.priceMonthly} al mes`, `$${p.priceAnnual} al mes`, `$${p.annualTotal} más IVA`, conIva(p.priceMonthly), conIva(p.annualTotal)]) {
            expect(texto).toContain(dato);
        }
    });

    it("las obras son las de la tarjeta", () => {
        for (const [clave, obras] of Object.entries(OBRAS_POR_PLAN)) {
            const cuantas = obras.match(/\d+/)![0];
            expect(renglon(NOMBRES[clave as keyof typeof OBRAS_POR_PLAN])).toMatch(new RegExp(`(^|\\s)${cuantas} obras?\\b`));
        }
        expect(renglon("Ultra")).toContain("Obras y usuarios sin límite");
    });

    it("el plan gratis: 10 consultas, la foto diaria y la pausa", () => {
        // pilot-v104: DRAFT_CHAT_TOTAL_LIMIT=10, DRAFT_FOTO_DIA_LIMITE=1; en la pausa (DRAFT_IA_CORTE_USD) tampoco entra la foto.
        expect(terminos).toContain("10 consultas al asistente en total para tu empresa");
        expect(terminos).toContain("una vez al día tu empresa puede mandar al asistente una foto con su nota sin gastar consulta");
        expect(terminos).toContain("Mientras está en pausa tampoco puedes usar la foto diaria");
        expect(terminos).not.toContain("2 consultas al asistente");
        expect(renglon("Draft")).not.toContain("no se renueva");
        expect(renglon("Plus")).toContain("Se pide en la app o en www.bitacoria.com/registro");
    });

    it("todos los planes se activan el mismo día, también Plus", () => {
        // Es lo que dicen la app y el correo de la solicitud (pilot-v104: el equipo activa Plus a mano, como los demás).
        expect(terminos).toContain("6.3 Activamos tu Plan el mismo día en que confirmamos tu pago.");
        expect(terminos).toContain("Si en Plus tardamos más en dejarlo listo, esos días no cuentan en tu Periodo");
        // En la app la cuenta ya existe; quien lo pide en la página todavía no tiene.
        expect(terminos).toContain("Si lo pides en la página, te escribimos para dejar lista tu cuenta.");
    });

    it("la licencia es la de la tabla", () => {
        expect(PROJECT_LICENSE.detail).toContain(`$${PRECIO_LICENCIA} MXN`);
        expect(renglon("Licencia única de proyecto")).toContain("pago único, 12 meses, 1 obra");
    });

    it("avisa que el pago mensual en línea se repite, cuánto es y cómo cancelar", () => {
        // Plus, Pro y Max mensual se pagan con una suscripción de Mercado Pago.
        expect(TERMINOS.resumen.join(" ")).toContain("el cargo se repite cada mes hasta que canceles");
        for (const total of ["$810.84", "$2,898.84", "$4,522.84"]) expect(terminos).toContain(total);
        expect(terminos).toContain("Cuando quieras y sin penalización");
        // LFPC, art. 76 Bis fr. VIII: aviso de al menos 5 días naturales antes de cada renovación.
        expect(terminos).toContain("al menos 5 días naturales antes de cada cargo");
    });

    it("cancelar con devolución no promete los 30 días de solo lectura", () => {
        // 7.5, 8.3 y la pregunta frecuente dicen lo mismo (revisión del 2026-12-23).
        expect(terminos).toContain("salvo que te devolvamos lo que no usaste");
        expect(terminos).toContain("8.3 **Cuándo no hay 30 días.**");
        // Devolver un cargo equivocado no le quita a nadie sus 30 días.
        expect(terminos).toContain("Devolverte un cargo hecho por error, o cobrado después de que cancelaste, no afecta tu Plan ni esos 30 días");
        expect(leer("src/components/ui/FooterSection.tsx")).toContain("Si cancelas y te devolvemos lo que no usaste, pasa al plan gratis en ese momento");
    });

    it("subir de precio pide aceptarlo", () => {
        // 6.7 y 22.3 no se contradicen.
        expect(terminos).toContain("te pedimos aceptar el precio nuevo");
        expect(terminos).toContain("22.3 Si el cambio es de precio");
    });

    it("conserva lo que ya decía la página", () => {
        expect(terminos).toContain("Cuida tu contraseña");
        expect(terminos).toContain("todavía no hay acceso por obra");
        expect(terminos).toContain("solo lectura");
        expect(terminos).toContain("Nada se borra solo.");
        expect(terminos).toContain("No sustituyen la bitácora oficial");
        expect(terminos).toContain("Procuraduría Federal del Consumidor");
    });
});

describe("Aviso: lo que pide la ley y lo que hace el sistema", () => {
    it("nombra a quién le llegan los datos", () => {
        for (const proveedor of ["Google Vertex AI", "Google Cloud", "Supabase", "Vercel", "Resend", "Sentry", "Cloudflare", "OpenStreetMap", "WeatherAPI.com", "ipapi.co", "Mercado Pago", "Meta (WhatsApp)", "Google (Gmail)", "Anthropic"]) {
            expect(aviso).toContain(proveedor);
        }
    });

    it("trae derechos ARCO, revocación, limitación, cambios y autoridad", () => {
        for (const tema of ["Acceso:", "Rectificación:", "Cancelación:", "Oposición:", "Cómo retirar tu permiso", "Cómo limitar el uso de tus datos", "Cambios a este aviso", "Secretaría Anticorrupción y Buen Gobierno", "20 días hábiles", "REPEP"]) {
            expect(aviso).toContain(tema);
        }
    });

    it("a quien marcó que no quería mensajes comerciales se le respeta (2026-12-26)", () => {
        // La casilla ya no está en el registro: el Aviso no puede ofrecerla como forma de decir que no.
        expect(aviso).toContain("Si al registrarte marcaste “Prefiero no recibir mensajes comerciales”, lo respetamos");
        expect(aviso).not.toContain("o marca la opción “Prefiero no recibir");
    });

    it("separa los usos necesarios de los adicionales", () => {
        expect(aviso).toContain("4.1 Para darte el servicio");
        expect(aviso).toContain("4.2 Usos adicionales (mercadotecnia, publicidad y prospección comercial)");
    });

    it("no vuelve a decir lo que el Aviso de junio decía de más", () => {
        expect(aviso.toLowerCase()).not.toContain("metadatos y geolocalización");
        expect(aviso.toLowerCase()).not.toContain("anonimizada");
        expect(aviso).toContain("No leemos ni guardamos la ubicación de la foto");
    });

    it("no afirma lo que el sistema no hace (revisión del 2026-12-23)", () => {
        // Los nombres de quienes faltaron pasan a la bitácora; las fotos del chat no las limpia el servidor;
        // no toda consulta del equipo deja registro; el equipo sí se apoya en otra IA.
        expect(aviso).toContain("los nombres de quienes faltaron");
        expect(aviso).not.toContain("nuestro servidor la vuelve a limpiar al recibirla");
        expect(aviso).not.toContain("cada consulta de mensajes o archivos queda registrada");
        expect(aviso).not.toContain("No usamos otro proveedor de inteligencia artificial");
    });

    it("mejorar la plataforma es un uso que se puede rechazar", () => {
        const usos = AVISO.secciones.find((s) => s.titulo.startsWith("4. "))!.cuerpo;
        expect((usos[1] as readonly string[]).join(" ")).not.toContain("mejorar");
        expect((usos[3] as readonly string[]).join(" ")).toContain("para mejorarla");
    });
});

describe("la página avisa lo mismo antes de enviar y de pagar", () => {
    it("el formulario dice por dónde contactamos y para qué, y enlaza los textos", () => {
        const formulario = leer("src/app/registro/Formulario.tsx");
        expect(formulario).toContain("te contacte por WhatsApp, llamada o correo para darte seguimiento, hacer un diagnóstico de tu obra");
        expect(formulario).toContain('href="/?legal=privacy"');
        expect(formulario).toContain('href="/?legal=terms"');
        expect(formulario).not.toContain("Tus datos se usan solo para contactarte");
    });

    it("junto al botón de pago de Plus: el cargo se repite, cómo cancelar y los enlaces", () => {
        const pago = leer("src/app/registro/PagoPlus.tsx");
        expect(pago).toContain("Se cobra al pagar y se repite cada mes hasta que canceles.");
        expect(pago).toContain("al menos 5 días antes");
        expect(pago.replace(/\s+/g, " ")).toContain("Cancelas cuando quieras y sin penalización");
        // La aceptación, con el importe, se lee antes del botón (LFPC, art. 76 Bis fr. VIII).
        expect(pago).toContain("Al pagar aceptas este cargo automático de {pago.total}");
        expect(pago.indexOf("Al pagar aceptas")).toBeLessThan(pago.indexOf("Pagar Plus con Mercado Pago"));
        expect(pago).toContain('href="/?legal=terms"');
        expect(pago).toContain('href="/?legal=privacy"');
    });
});
