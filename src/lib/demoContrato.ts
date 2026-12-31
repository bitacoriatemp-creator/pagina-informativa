/* ══════════════════════════════════════════════════════════════
   demoContrato — la solicitud de demo tal como la recibe el servidor
   ──────────────────────────────────────────────────────────────
   2026-11-13 (Luis, tanda 4 del plan registro_filtro). El contrato común
   de la página, la app y el servidor vive en
   src/lib/__tests__/fixtures/contrato_cuestionario.json (copia TAL CUAL
   del plan; el servidor tiene la misma). Las pruebas de
   demoContrato.test.ts lo leen: si aquí cambia una clave, una regla o un
   mensaje sin cambiar el contrato, se rompen.

   Aquí no hay pantalla ni red: las opciones (clave interna → texto que ve
   la persona), la limpieza del nombre, del correo y del WhatsApp, y el
   cuerpo exacto que viaja a POST /api/v1/public/demo-requests.

   La clave es contrato con el servidor y no cambia; el texto sí puede.
   ══════════════════════════════════════════════════════════════ */

/** ¿A qué te dedicas? Mismas claves y textos que el cuestionario de la app. */
export const PERFILES: readonly (readonly [string, string])[] = [
    ["residente", "Residente o superintendente de obra"],
    ["constructora", "Constructora o contratista"],
    ["independiente", "Arquitecto o ingeniero independiente"],
    ["supervision", "Supervisión o DRO (director responsable de obra)"],
    ["desarrollador", "Desarrollador o dueño de la obra"],
    ["estudiante", "Estudiante o docente"],
    ["otro", "Otro"],
];

/** ¿Qué tan listo estás? La clave es la del contrato; el texto largo es el de
    siempre en la página (el corto del contrato es el que lee el panel). Desde el
    2026-12-30 (JC) "Probable" ya no nombra la demo. */
export const INTERESES: readonly (readonly [string, string])[] = [
    ["listo", "Listo para comprar — solo espero el lanzamiento"],
    ["muy_probable", "Muy probable — estoy evaluando seriamente"],
    ["probable", "Probable — depende de lo que vea"],
    ["curioso", "Curioso — vine a explorar"],
    ["investigando", "Solo investigando — no estoy en el mercado ahora"],
];

/** País: código de 2 letras (OT = otro o no listado). */
export const PAISES: readonly (readonly [string, string])[] = [
    ["MX", "México"], ["US", "Estados Unidos"], ["GT", "Guatemala"], ["CO", "Colombia"],
    ["EC", "Ecuador"], ["PE", "Perú"], ["BO", "Bolivia"], ["PY", "Paraguay"],
    ["AR", "Argentina"], ["BR", "Brasil"], ["CL", "Chile"], ["CR", "Costa Rica"], ["CU", "Cuba"],
    ["DO", "República Dominicana"], ["SV", "El Salvador"], ["HN", "Honduras"], ["NI", "Nicaragua"],
    ["PA", "Panamá"], ["PR", "Puerto Rico"], ["UY", "Uruguay"], ["VE", "Venezuela"],
    ["ES", "España"], ["CA", "Canadá"], ["OT", "Otro / No listado"],
];

/** Los campos que la persona ve y que pueden llevar un aviso junto. */
export type CampoDemo =
    | "nombre"
    | "email"
    | "whatsapp"
    | "pais"
    | "perfil"
    | "obras_activas"
    | "interes_compra";

export const CAMPOS_DEMO: readonly CampoDemo[] = [
    "nombre",
    "email",
    "whatsapp",
    "perfil",
    "obras_activas",
    "interes_compra",
    "pais",
];

/** Avisos junto a cada campo: los del contrato (mensajes y demo.mensajes_extra).
    Nunca el nombre interno del campo. */
export const MENSAJES: Record<CampoDemo | "whatsapp_otro_pais" | "whatsapp_lada" | "whatsapp_sospechoso", string> = {
    nombre: "Escribe tu nombre y apellido.",
    email: "Escribe un correo válido.",
    whatsapp: "Escribe tu WhatsApp a 10 dígitos, con la lada.",
    whatsapp_otro_pais: "Escribe tu número empezando con + y la lada de tu país, de 8 a 15 dígitos.",
    whatsapp_lada: "Esa lada no existe en México. Revisa los primeros dígitos.",
    whatsapp_sospechoso: "Ese número no parece real. Escribe uno en el que te podamos contactar.",
    pais: "Elige tu país.",
    perfil: "Elige a qué te dedicas.",
    obras_activas: "Escribe cuántas obras llevas, de 0 a 999.",
    interes_compra: "Elige qué tan listo estás.",
};

/** Por qué no sirve un WhatsApp (el `motivo` de cada caso del contrato). */
export type MotivoWhatsApp = "formato" | "lada" | "sospechoso";

/** El aviso del WhatsApp: si la lada no existe o es un número de relleno, lo dice; si no, la regla del país. */
export function mensajeWhatsApp(pais: string, motivo: MotivoWhatsApp | null = null): string {
    if (motivo === "lada") return MENSAJES.whatsapp_lada;
    if (motivo === "sospechoso") return MENSAJES.whatsapp_sospechoso;
    return pais.trim().toUpperCase() === "MX" ? MENSAJES.whatsapp : MENSAJES.whatsapp_otro_pais;
}

/* ── WhatsApp ───────────────────────────────────────────────────── */
/* Luis, 2026-12-09: además del largo, la lada de México tiene que existir y
   no se aceptan números de relleno (12345678, 11223344…). Es la misma regla
   del servidor (cuestionario_alta.revisar_whatsapp) y del registro de la app;
   los casos del contrato la fijan en los tres lados. */

/**
 * Ladas de México que existen: región MX de libphonenumber (la de fijos, que también cubre
 * las de celular). Es el `_patron_lada_mx` del contrato TAL CUAL; una prueba lo compara.
 */
export const PATRON_LADA_MX =
    "(?:2(?:0[01]|2\\d|3[1-35-8]|4[13-9]|7[1-689]|8[1-578]|9[467])|3(?:1[1-79]|[2458][1-9]|3\\d|" +
    "7[1-8]|9[1-5])|4(?:1[1-57-9]|[267][1-9]|3[1-8]|[45]\\d|8[1-35-9]|9[2-689])|5(?:[56]\\d|88|" +
    "9[1-79])|6(?:1[2-68]|[2-4][1-9]|5[1-36-9]|6[0-57-9]|7[1-7]|8[67]|9[4-8])|7(?:[1346][1-9]|" +
    "[27]\\d|5[13-9]|8[1-69]|9[17])|8(?:1\\d|2[13-689]|3[1-6]|4[124-6]|6[1246-9]|7[0-378]|9[12479])|" +
    "9(?:1[346-9]|2[1-4]|3[2-46-8]|5[1348]|[69]\\d|7[12]|8[1-8]))";

const LADA_MX = new RegExp(`^${PATRON_LADA_MX}\\d{7}$`);

/**
 * Marcas invisibles que traen los números copiados (los contactos del iPhone envuelven el número en
 * U+202A…U+202C; hay teclados que meten U+200E o un espacio de ancho cero): se quitan antes de todo.
 * La misma lista que el servidor (`_INVISIBLES`) y la app, carácter por carácter.
 */
const INVISIBLES = new RegExp("[\\u00ad\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2064\\u2066-\\u2069\\ufeff]", "g");
/**
 * Lo que puede ir antes del "+": espacios y el "(" de "(+57)". Lista explícita, la del servidor
 * (`_ANTES_DEL_MAS`): trim() y el strip() de Python no quitan los mismos caracteres.
 */
const ANTES_DEL_MAS = new RegExp("^[ \\t\\n\\v\\f\\r\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000(]*\\+");

function sinInvisibles(texto: string): string {
    return texto.replace(INVISIBLES, "");
}

/** ¿El número empieza con "+" (tras espacios o un "(")? Recibe el texto ya sin marcas invisibles. */
function empiezaConMas(texto: string): boolean {
    return ANTES_DEL_MAS.test(texto);
}

export interface RevisionWhatsApp {
    /** `+52` y 10 dígitos, o `+` y los dígitos de otro país; null si no sirve. */
    salida: string | null;
    motivo: MotivoWhatsApp | null;
}

/** ¿Los dígitos van de uno en uno hacia arriba (1) o hacia abajo (-1)? Como en el teclado, el 9 sigue con el 0. */
function escalera(texto: string, paso: 1 | -1): boolean {
    const esperado = (paso + 10) % 10;
    for (let i = 1; i < texto.length; i++) {
        if ((Number(texto[i]) - Number(texto[i - 1]) + 10) % 10 !== esperado) return false;
    }
    return true;
}

/**
 * Número de relleno (misma regla que el servidor, `numero_sospechoso`): se miran los dígitos del
 * final. Lo es si los últimos 7 son el mismo dígito o van en escalera, o si los últimos 8 van en
 * pares de escalera (11223344), repiten un bloque de 1, 2 o 4 dígitos (12121212, 12341234) o
 * usan 2 dígitos distintos o menos.
 */
export function numeroSospechoso(digitos: string): boolean {
    if (digitos.length < 8 || !/^[0-9]+$/.test(digitos)) return false;
    const siete = digitos.slice(-7);
    const ocho = digitos.slice(-8);
    if (new Set(siete).size === 1 || escalera(siete, 1) || escalera(siete, -1)) return true;
    const pares = ocho[0] + ocho[2] + ocho[4] + ocho[6];
    const nones = ocho[1] + ocho[3] + ocho[5] + ocho[7];
    if (pares === nones && (escalera(pares, 1) || escalera(pares, -1))) return true;
    if ([1, 2, 4].some((largo) => ocho === ocho.slice(0, largo).repeat(8 / largo))) return true;
    return new Set(ocho).size <= 2;
}

/**
 * La regla del servidor (`revisar_whatsapp`). Primero se quitan las marcas invisibles. Con "+" (puede
 * ir tras espacios o un "(") y una lada que no es la 52: otro país (8 a 15 dígitos, el primero no es 0,
 * no de relleno). Si no, México: se quitan 521, 52 y 01; quedan 10 dígitos que empiezan de 2 a 9 y no
 * con 52, no de relleno y con una lada que existe.
 */
function revisar(crudo: string): RevisionWhatsApp {
    const texto = sinInvisibles(crudo);
    let digitos = texto.replace(/\D/g, "");
    if (!digitos) return { salida: null, motivo: "formato" };
    if (empiezaConMas(texto) && !digitos.startsWith("52")) {
        if (digitos.length < 8 || digitos.length > 15 || digitos[0] === "0") return { salida: null, motivo: "formato" };
        if (numeroSospechoso(digitos)) return { salida: null, motivo: "sospechoso" };
        return { salida: `+${digitos}`, motivo: null };
    }
    if (digitos.length === 13 && digitos.startsWith("521")) digitos = digitos.slice(3);
    else if (digitos.length === 12 && (digitos.startsWith("52") || digitos.startsWith("01"))) digitos = digitos.slice(2);
    // 10 dígitos que empiezan con 52: ninguna lada de México empieza así; es la del país con 2 dígitos de
    // menos ("+52 5524 6813"). Falta completar el número, no cambiar la lada.
    if (digitos.length !== 10 || digitos[0] === "0" || digitos[0] === "1" || digitos.startsWith("52")) {
        return { salida: null, motivo: "formato" };
    }
    if (new Set(digitos).size === 1 || numeroSospechoso(digitos)) return { salida: null, motivo: "sospechoso" };
    if (!LADA_MX.test(digitos)) return { salida: null, motivo: "lada" };
    return { salida: `+52${digitos}`, motivo: null };
}

/**
 * La regla según el país elegido. México: el número se lee como de México aunque traiga "+"
 * (se quitan 521, 52 y 01) y quedan 10 dígitos con una lada que existe. Cualquier otro país
 * (también "Otro / No listado"): con lada, es decir con "+"; si la lada es 52, es de México y se
 * aplica esa regla. Con otro país NO se aceptan 10 dígitos sueltos: un número de Estados Unidos
 * o de Colombia también tiene 10 y quedaría guardado como si fuera de México.
 */
export function revisarWhatsApp(entrada: string | null | undefined, pais: string): RevisionWhatsApp {
    const texto = typeof entrada === "string" ? entrada : "";
    if (pais.trim().toUpperCase() === "MX") return revisar(texto.replace(/\+/g, ""));
    return empiezaConMas(sinInvisibles(texto)) ? revisar(texto) : { salida: null, motivo: "formato" };
}

/** Número de México → `+52` y 10 dígitos, o null. */
export function normalizarWhatsAppMx(entrada: string | null | undefined): string | null {
    return revisarWhatsApp(entrada, "MX").salida;
}

/** Número de otro país → `+` y sus dígitos, o null (con lada 52, la regla de México). */
export function normalizarWhatsAppOtroPais(entrada: string | null | undefined): string | null {
    return revisarWhatsApp(entrada, "OTRO").salida;
}

/** La salida limpia según el país elegido, o null si no sirve. */
export function normalizarWhatsApp(entrada: string | null | undefined, pais: string): string | null {
    return revisarWhatsApp(entrada, pais).salida;
}

/* ── Nombre ─────────────────────────────────────────────────────── */

/** ¿Trae caracteres de control (tabulador, salto de línea, etc.)? */
function tieneControl(texto: string): boolean {
    for (const letra of texto) {
        const c = letra.codePointAt(0) ?? 0;
        if (c < 0x20 || (c >= 0x7f && c <= 0x9f)) return true;
    }
    return false;
}

const SOLO_PERMITIDOS = /^[\p{L}\p{M} .'-]+$/u;
const LETRA = /\p{L}/gu;

/**
 * Nombre completo limpio, o null. Sin caracteres de control (tabuladores,
 * saltos de línea); espacios de los lados fuera y los de en medio juntos; solo
 * letras (con acentos y ñ), espacios, punto, apóstrofo y guion; al menos dos
 * palabras de 2 letras o más (puede haber iniciales); de 5 a 120 caracteres.
 * No cambia mayúsculas.
 *
 * Además de la regla del contrato: los acentos se juntan a su letra (NFC) y el
 * apóstrofo curvo que pone el teclado del iPhone (’) pasa a ser el recto ('),
 * para que "O’Connor" no se rechace por cómo lo escribió el teléfono.
 */
export function limpiarNombre(entrada: string | null | undefined): string | null {
    if (typeof entrada !== "string") return null;
    const crudo = entrada.normalize("NFC").replace(/[‘’ʼ]/g, "'");
    if (tieneControl(crudo)) return null;
    const limpio = crudo.trim().replace(/\s+/g, " ");
    if (limpio.length < 5 || limpio.length > 120) return null;
    if (!SOLO_PERMITIDOS.test(limpio)) return null;
    const palabras = limpio.split(" ").filter((p) => (p.match(LETRA) ?? []).length >= 2);
    return palabras.length >= 2 ? limpio : null;
}

/* ── Correo ─────────────────────────────────────────────────────── */

/**
 * Correo en minúsculas, o null. El servidor manda (email_validator, sin
 * consultar DNS); aquí solo se atrapa lo evidente para avisar sin esperar:
 * algo@dominio.algo, sin espacios, hasta 254 caracteres.
 */
export function limpiarCorreo(entrada: string | null | undefined): string | null {
    const c = (entrada ?? "").trim().toLowerCase();
    if (!c || c.length > 254) return null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return null;
    return c;
}

/* ── El cuerpo ──────────────────────────────────────────────────── */

/** Lo que trae la hoja, tal cual se escribió. */
export type HojaDemo = {
    nombre: string;
    email: string;
    whatsapp: string;
    pais: string;
    perfil: string;
    obras_activas: string;
    interes_compra: string;
    /** Clave del plan que trae la URL (hoy solo "plus"); vacío o null = demo. */
    plan?: string | null;
};

/** Lo que viaja al servidor, en el orden del contrato, sin la verificación. */
export type CuerpoDemo = {
    nombre: string;
    email: string;
    whatsapp: string;
    pais: string;
    perfil: string;
    obras_activas: number | null;
    interes_compra: string;
    plan?: string;
};

export type CuerpoDemoConVerificacion = CuerpoDemo & { captcha_token: string };

export type ErroresDemo = Partial<Record<CampoDemo, string>>;

const esClaveDe = (lista: readonly (readonly [string, string])[], clave: string) =>
    lista.some(([c]) => c === clave);

/**
 * Revisa y limpia la hoja. Devuelve el cuerpo listo (sin la verificación) o
 * TODOS los avisos a la vez, para marcar cada campo. Es la misma revisión con
 * servidor o sin él (cuando el mensaje se manda por WhatsApp).
 */
export function armarCuerpoDemo(hoja: HojaDemo): { ok: true; cuerpo: CuerpoDemo } | { ok: false; errores: ErroresDemo } {
    const errores: ErroresDemo = {};

    const nombre = limpiarNombre(hoja.nombre);
    if (!nombre) errores.nombre = MENSAJES.nombre;

    const email = limpiarCorreo(hoja.email);
    if (!email) errores.email = MENSAJES.email;

    const pais = (hoja.pais ?? "").trim().toUpperCase();
    if (!esClaveDe(PAISES, pais)) errores.pais = MENSAJES.pais;

    // Sin país no se sabe qué regla aplicar: se avisa en el país, no aquí.
    const revision = errores.pais ? null : revisarWhatsApp(hoja.whatsapp, pais);
    const whatsapp = revision?.salida ?? null;
    if (revision && !whatsapp) errores.whatsapp = mensajeWhatsApp(pais, revision.motivo);

    const perfil = (hoja.perfil ?? "").trim();
    if (!esClaveDe(PERFILES, perfil)) errores.perfil = MENSAJES.perfil;

    const obrasTexto = (hoja.obras_activas ?? "").trim();
    let obras_activas: number | null = null;
    if (obrasTexto) {
        if (/^\d{1,3}$/.test(obrasTexto)) obras_activas = Number(obrasTexto);
        else errores.obras_activas = MENSAJES.obras_activas;
    }

    const interes_compra = (hoja.interes_compra ?? "").trim();
    if (!esClaveDe(INTERESES, interes_compra)) errores.interes_compra = MENSAJES.interes_compra;

    if (Object.keys(errores).length > 0 || !nombre || !email || !whatsapp) {
        return { ok: false, errores };
    }

    const cuerpo: CuerpoDemo = { nombre, email, whatsapp, pais, perfil, obras_activas, interes_compra };
    const plan = (hoja.plan ?? "").trim();
    if (plan) cuerpo.plan = plan.slice(0, 30);
    return { ok: true, cuerpo };
}

/** El cuerpo exacto que se manda: el revisado y, al final, la verificación. */
export function cuerpoParaEnviar(cuerpo: CuerpoDemo, captchaToken: string): CuerpoDemoConVerificacion {
    return { ...cuerpo, captcha_token: captchaToken };
}

/** Texto visible de una clave (para el mensaje de WhatsApp y el correo). */
export function textoDe(lista: readonly (readonly [string, string])[], clave: string): string {
    return lista.find(([c]) => c === clave)?.[1] ?? clave;
}
