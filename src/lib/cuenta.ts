import { useEffect, useState } from "react";
import { appUrl } from "./appUrl";

/* ══════════════════════════════════════════════════════════════
   cuenta — el atajo de "Empezar" para quien ya tiene cuenta
   ──────────────────────────────────────────────────────────────
   JC, 2026-12-30: "piensa una ruta muchísimo más corta para los que ya tienen cuenta […] que
   entre solo dando en empezar y ya esté dentro de la app".

   La app deja en el navegador la cookie de aviso `bitacoria_cuenta` (su src/lib/cuentaCookie.ts)
   mientras la sesión sigue abierta: dura 7 días, se renueva con cada uso y se borra al cerrar
   sesión. Aquí solo se mira si está, no se lee lo que trae: no es una llave. Con ella, "Empezar"
   va al tablero; si la sesión ya venció, la app pide entrar.
   ══════════════════════════════════════════════════════════════ */

const AVISO = /(?:^|;\s*)bitacoria_cuenta=[^;\s]/;

/** ¿Hay una cuenta de la app abierta en este navegador? */
export function hayCuentaAbierta(cookies: string): boolean {
    return AVISO.test(cookies);
}

/**
 * La dirección del tablero si en este navegador hay una cuenta abierta; si no, null. En el servidor
 * y en el primer pintado es null, así la página sale igual para todos. Se vuelve a mirar al regresar
 * a la pestaña: la persona pudo entrar o salir de la app en otra.
 */
export function useEntradaDirecta(): string | null {
    const [abierta, setAbierta] = useState(false);

    useEffect(() => {
        const mirar = () => setAbierta(hayCuentaAbierta(document.cookie));
        mirar();
        window.addEventListener("focus", mirar);
        window.addEventListener("pageshow", mirar);
        document.addEventListener("visibilitychange", mirar);
        return () => {
            window.removeEventListener("focus", mirar);
            window.removeEventListener("pageshow", mirar);
            document.removeEventListener("visibilitychange", mirar);
        };
    }, []);

    return abierta ? appUrl("/dashboard") : null;
}
