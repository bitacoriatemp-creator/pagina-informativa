/* ══════════════════════════════════════════════════════════════
   appUrl — enlaces del sitio hacia la app (app.bitacoria.com)
   ──────────────────────────────────────────────────────────────
   El sitio solo vende y enlaza: la cuenta, el pago y la primera obra
   ocurren en la app. Todo enlace hacia allá sale de aquí para que el
   contrato de parámetros viva en un único lugar:

     /auth                                   → iniciar sesión
     /auth?mode=register&plan=<plan>         → crear cuenta con un plan
     /auth?mode=register&plan=<plan>&billing=<monthly|annual>
                                             → plan de pago con su ciclo
     /auth/google?plan=<plan>                → directo a la lista de cuentas
                                               de Google (2026-12-03)
     /auth/google?mode=login                 → lo mismo, para quien ya tiene
                                               cuenta (2026-12-30)

   `plan`: draft | resident | manager | executive | project_license.
   `billing` solo viaja con los planes de suscripción; Draft es gratis y
   la licencia de proyecto es pago único, así que para ellos se omite
   (la app, si falta, asume anual).

   Acceso ESTÁTICO a la env (process.env.NEXT_PUBLIC_APP_URL): Next solo
   inlinea en el cliente las lecturas literales, no process.env[x].
   ══════════════════════════════════════════════════════════════ */

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://app.bitacoria.com").replace(/\/$/, "");

export type PlanKey = "draft" | "resident" | "manager" | "executive" | "project_license";
export type BillingCycle = "monthly" | "annual";

/** Planes que se cobran por suscripción (mensual o anual). */
const PLANES_SUSCRIPCION: readonly PlanKey[] = ["resident", "manager", "executive"];

/**
 * URL absoluta de la app. Los parámetros `undefined` se omiten, así el
 * caller puede pasar opcionales sin armar la query a mano.
 */
export function appUrl(path: string, params?: Record<string, string | undefined>): string {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
        if (value !== undefined) qs.set(key, value);
    }
    const query = qs.toString();
    return `${APP_URL}${path}${query ? `?${query}` : ""}`;
}

/** Pantalla de inicio de sesión de la app. Solo la enlaza /empezar, en "Entrar con correo"
 *  (JC, 2026-12-30); en lo demás sigue la regla de Luis: la página no ofrece iniciar sesión. */
export function loginUrl(): string {
    return appUrl("/auth");
}

/**
 * Alta en la app, con el plan elegido en el sitio. Tras registrarse, la app
 * lleva al pago (planes de pago y licencia) o al panel (Draft).
 */
export function registerUrl(plan?: PlanKey, billing?: BillingCycle): string {
    const conCiclo = plan !== undefined && PLANES_SUSCRIPCION.includes(plan);
    return appUrl("/auth", {
        mode: "register",
        plan,
        billing: conCiclo ? billing : undefined,
    });
}

/**
 * Google con un plan elegido (Luis, 2026-12-03): directo a la lista de cuentas
 * de Google, sin pasar por el alta. El viaje a Google solo lo puede armar la
 * app (su llave de un solo uso vive en app.bitacoria.com), así que www abre la
 * entrada /auth/google de la app y ella reemplaza la página por Google. La
 * cuenta que ya existe entra directo; la nueva contesta el cuestionario de
 * alta al volver de Google, antes de crearse. Era el "Continuar con Google"
 * del hero; desde el 2026-12-30 ninguna pantalla lo enlaza.
 */
export function googleUrl(plan?: PlanKey, billing?: BillingCycle): string {
    const conCiclo = plan !== undefined && PLANES_SUSCRIPCION.includes(plan);
    return appUrl("/auth/google", {
        plan,
        billing: conCiclo ? billing : undefined,
    });
}

/**
 * "Entrar con Google", en /empezar (JC, 2026-12-30): el mismo viaje, para quien
 * ya tiene cuenta. Con `mode=login`, si Google no abre, la app ofrece iniciar
 * sesión con el correo; sin él, manda a las preguntas del registro. No lleva
 * plan: para entrar no hace falta.
 */
export function googleLoginUrl(): string {
    return appUrl("/auth/google", { mode: "login" });
}
