/* Datos fijos de los Términos y del Aviso de Privacidad (versión 2026-12-23).
   El texto está en src/lib/textosLegales.ts y se pinta con
   src/components/ui/TextosLegales.tsx.

   - `VERSION_LEGAL` debe ser igual a TERMINOS_VERSION y AVISO_VERSION del
     servidor (app/core/config.py): es la versión que el servidor anota cuando
     alguien acepta. Si se publica un texto nuevo, se cambian los dos lados.
   - `QUIEN_OPERA` está vacío: faltan el nombre completo o la razón social y el
     domicilio de quien opera BitacorIA. La ley los pide en los dos textos y no
     se inventan. Mientras sea null, los textos dicen cómo pedirlos. Al
     llenarlo, los dos cambian solos. */

export const VERSION_LEGAL = "2026-12-23";
export const FECHA_LEGAL = "23 de diciembre de 2026";

/** Desde cuándo, al registrarte, aceptas los textos completos y el permiso para escribirte. No cambia
    con los ajustes de después: solo se mueve si otro cambio obliga a avisar a las cuentas de antes. */
export const FECHA_TEXTOS_COMPLETOS = "23 de diciembre de 2026";
/** 30 días después de `FECHA_TEXTOS_COMPLETOS`: cuándo le aplican a quien ya tenía cuenta. */
export const FECHA_CUENTAS_ANTERIORES = "22 de enero de 2027";

export const CORREO_LEGAL = "bitacoria.temp@gmail.com";
export const WHATSAPP_LEGAL = "+52 271 409 5316";
/** El mismo número que NUMERO_POR_DEFECTO de whatsapp.ts. */
export const ENLACE_WHATSAPP_LEGAL = "https://wa.me/5212714095316";

export interface QuienOpera {
    /** Nombre completo (persona física) o razón social (empresa). */
    nombre: string;
    rfc: string | null;
    /** Calle, número, colonia, código postal, alcaldía o municipio y estado. */
    domicilio: string;
}

export const QUIEN_OPERA: QuienOpera | null = null;

/** Precio de la licencia única de proyecto, sin IVA (el mismo de `PROJECT_LICENSE.detail`). */
export const PRECIO_LICENCIA = "10,999";

/** 2898.84 → "$2,898.84"; 24999 → "$24,999". */
export function pesos(importe: number): string {
    const [entero, centavos] = importe.toFixed(2).split(".");
    const conComas = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return centavos === "00" ? `$${conComas}` : `$${conComas}.${centavos}`;
}

/** Total con IVA (16 %) de un precio de la tabla, por ejemplo "2,499" → "$2,898.84". */
export function conIva(precioSinIva: string): string {
    // En centavos y con enteros, para que no aparezcan errores de redondeo.
    return pesos((Number(precioSinIva.replace(/,/g, "")) * 116) / 100);
}
