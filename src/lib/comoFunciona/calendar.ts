/* Smart Calendar: textos y datos de los bloques A a D de "cómo funciona"
   (plan de las páginas de módulos, 8.3, 2026-11-29).

   - Los textos son los casi finales del plan. Los literales de la app salen de
     hechos/06_smart_calendar.md ("Textos de la app" y "Ejemplo corregido") y se
     comprobaron en el código de producción (app main ebe6848 y servidor
     pilot-v62 50e6648); cada uno dice su archivo y línea.
   - El ejemplo es el 7.2 del plan: una barda perimetral de 40 m que arranca el
     lunes 7 de junio de 2027, con el horario "Lunes a sábado · 8 h" y los
     festivos oficiales descansados (en el periodo no cae ninguno). Se guardan
     las actividades con su cantidad, lo que se hace por jornada, sus días y qué
     va antes de cada una. Las fechas, la ruta crítica y la holgura se calculan
     aquí con las reglas del motor de fechas del servidor; nadie las teclea:
       · una actividad empieza el día de trabajo que sigue al fin de la última
         que va antes (fin a inicio, sin espera; cpm_engine.py:181-209);
       · la duración cuenta días de trabajo de lunes a sábado (el calendario del
         recálculo por retraso: gantt_recalculator.py:171);
       · la holgura es la total: cuántos días de trabajo puede correrse una
         actividad sin mover el fin de obra; ruta crítica = holgura cero;
       · al final va el hito FIN DE OBRA, de un día, que agrega el servidor
         (calendar_generation_service.py:1378-1394; ahí lleva un emoji que aquí
         no se escribe).
     comoFuncionaCalendar.test.ts rehace las fechas con el calendario de 2027.
   - Los Gantt de los bloques B y C son réplicas del de la app en claro
     (GanttApp.tsx): las filas de partida con su barra verde, las flechas de
     qué va antes y, después del retraso, lo ya terminado en verde. Las filas,
     las flechas y la regla se arman aquí con las reglas de la app, que cada
     función cita.
   - Se dibuja sin año y sin línea de "hoy" (plan 7.2). El ejemplo es cierto tal
     cual con estas condiciones: lunes a sábado, sin festivos en el periodo, sin
     esperas de curado y sin barras movidas a mano.
   - No se dibujan "Fecha de entrega" ni "Simular" (plan 8.3 y 7.2).
   - Aquí no hay clases de Tailwind (Tailwind no lee src/lib). Los archivos de
     esta carpeta se importan entre sí con rutas relativas (vitest no resuelve
     "@/"). */

import type { TerminoCuenta } from "./concepts";
import { numero } from "./formato";
import type { CabeceraTexto, TarjetaChat } from "./tipos";

/* ═══ El calendario del ejemplo ═══ */

/** Lunes 7 de junio de 2027: el día 0 del ejemplo. Los días son números desde ahí. */
export const INICIO_OBRA = { anio: 2027, mes: 6, dia: 7 } as const;

const DIA_MS = 86400000;
/** En UTC: la zona horaria de quien mira la página no mueve el día. */
const INICIO_MS = Date.UTC(INICIO_OBRA.anio, INICIO_OBRA.mes - 1, INICIO_OBRA.dia);

const DIAS_CORTOS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"] as const;
const DIAS_LARGOS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;
/** Como los escribe Variación (VarianceControlRoom.tsx de la app, fechaLarga). */
const MESES = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
] as const;

/** Horas de lunes a domingo del horario "Lunes a sábado · 8 h" (horarioObra.ts:31 de la app). */
export const HORAS_LUNES_A_SABADO: readonly number[] = [8, 8, 8, 8, 8, 8, 0];

/** 0 = lunes … 6 = domingo. El día 0 del ejemplo es lunes. */
export function diaDeLaSemana(dia: number): number {
    return ((dia % 7) + 7) % 7;
}

/** De lunes a sábado se trabaja; el domingo no (0 horas en HORAS_LUNES_A_SABADO). */
export function seTrabaja(dia: number): boolean {
    return HORAS_LUNES_A_SABADO[diaDeLaSemana(dia)] > 0;
}

function siguienteDeTrabajo(dia: number): number {
    let d = dia + 1;
    while (!seTrabaja(d)) d += 1;
    return d;
}

function anteriorDeTrabajo(dia: number): number {
    let d = dia - 1;
    while (!seTrabaja(d)) d -= 1;
    return d;
}

/** El día de trabajo que queda `n` días de trabajo después (o antes, con n negativo). */
function correrDeTrabajo(dia: number, n: number): number {
    let d = dia;
    for (let i = 0; i < Math.abs(n); i += 1) d = n > 0 ? siguienteDeTrabajo(d) : anteriorDeTrabajo(d);
    return d;
}

/** Días de trabajo después de `desde` y hasta `hasta`, este incluido. */
export function diasDeTrabajoEntre(desde: number, hasta: number): number {
    let n = 0;
    for (let d = desde + 1; d <= hasta; d += 1) if (seTrabaja(d)) n += 1;
    return n;
}

function fechaDe(dia: number): { mes: number; dia: number } {
    const f = new Date(INICIO_MS + dia * DIA_MS);
    return { mes: f.getUTCMonth(), dia: f.getUTCDate() };
}

/** "lun 7 jun": así se escriben las fechas del ejemplo (plan 7.2), sin año. */
export function fechaCorta(dia: number): string {
    const f = fechaDe(dia);
    return `${DIAS_CORTOS[diaDeLaSemana(dia)]} ${f.dia} ${MESES_CORTOS[f.mes]}`;
}

/** "lun 7 jun", "mar 8 a vie 11 jun" o "mié 30 jun a sáb 3 jul". */
export function rangoCorto(inicio: number, fin: number): string {
    if (inicio === fin) return fechaCorta(inicio);
    const a = fechaDe(inicio);
    const b = fechaDe(fin);
    const primero = a.mes === b.mes ? `${DIAS_CORTOS[diaDeLaSemana(inicio)]} ${a.dia}` : fechaCorta(inicio);
    return `${primero} a ${fechaCorta(fin)}`;
}

/** "2 de julio": como Variación escribe una fecha del mismo año (VarianceControlRoom.tsx:111-116). */
export function fechaLarga(dia: number): string {
    const f = fechaDe(dia);
    return `${f.dia} de ${MESES[f.mes]}`;
}

/** "viernes 2 de julio". */
export function fechaConDia(dia: number): string {
    return `${DIAS_LARGOS[diaDeLaSemana(dia)]} ${fechaLarga(dia)}`;
}

/** Para leer en voz alta: "el lunes 7 de junio", "del martes 8 al viernes 11 de junio". */
export function rangoLargo(inicio: number, fin: number): string {
    if (inicio === fin) return `el ${fechaConDia(inicio)}`;
    const a = fechaDe(inicio);
    const b = fechaDe(fin);
    const primero = a.mes === b.mes ? `${DIAS_LARGOS[diaDeLaSemana(inicio)]} ${a.dia}` : fechaConDia(inicio);
    return `del ${primero} al ${fechaConDia(fin)}`;
}

/** "1 día de trabajo", "3 días de trabajo" (VarianceControlRoom.tsx:118-120). */
export function diasDeTrabajoTexto(n: number): string {
    return n === 1 ? "1 día de trabajo" : `${n} días de trabajo`;
}

function diasTexto(n: number): string {
    return n === 1 ? "1 día" : `${n} días`;
}

/** "1.1, 1.2 y 2.1". */
function enLista(partes: readonly string[]): string {
    if (partes.length <= 1) return partes.join("");
    return `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}`;
}

/* ═══ La barda perimetral de 40 m (plan 7.2) ═══ */

export interface ActividadEjemplo {
    clave: string;
    nombre: string;
    /** Cantidad del catálogo y su unidad, como se escribe en prosa ("m²", "m³", "m", "pza"). */
    cantidad?: number;
    unidad?: string;
    /** Lo que se hace en una jornada. Sin él, la duración la propone la IA. */
    porJornada?: number;
    /** Duración en días de trabajo. Con `porJornada`, es la cantidad entre él, hacia arriba. */
    dias: number;
    /** Claves de las que van antes (fin a inicio). */
    despuesDe: readonly string[];
    /** El hito FIN DE OBRA. */
    hito?: boolean;
}

/** Las actividades, en el orden del catálogo, y el hito al final. Partidas: 1 preliminares, 2 cimentación, 3 muros y herrería. */
export const BARDA: readonly ActividadEjemplo[] = [
    { clave: "1.1", nombre: "Trazo y nivelación", cantidad: 40, unidad: "m²", porJornada: 50, dias: 1, despuesDe: [] },
    { clave: "1.2", nombre: "Excavación de zanja a mano", cantidad: 16, unidad: "m³", porJornada: 4, dias: 4, despuesDe: ["1.1"] },
    { clave: "2.1", nombre: "Plantilla de concreto pobre", cantidad: 20, unidad: "m²", porJornada: 25, dias: 1, despuesDe: ["1.2"] },
    { clave: "2.2", nombre: "Cimiento de mampostería", cantidad: 12, unidad: "m³", porJornada: 3, dias: 4, despuesDe: ["2.1"] },
    { clave: "3.1", nombre: "Muro de block de 15 cm", cantidad: 84, unidad: "m²", porJornada: 12, dias: 7, despuesDe: ["2.2"] },
    // Sin una referencia confiable de lo que se hace por jornada: la duración la propone la IA.
    { clave: "3.2", nombre: "Portón de herrería", cantidad: 1, unidad: "pza", dias: 4, despuesDe: ["3.1"] },
    { clave: "3.3", nombre: "Dala de cerramiento", cantidad: 40, unidad: "m", porJornada: 20, dias: 2, despuesDe: ["3.1"] },
    { clave: "3.4", nombre: "Limpieza final y entrega", dias: 1, despuesDe: ["3.2", "3.3"] },
    // El hito que agrega el servidor (task_code "M.FIN"), de un día, después de la última actividad.
    { clave: "M.FIN", nombre: "FIN DE OBRA", dias: 1, despuesDe: ["3.4"], hito: true },
];

/** Una actividad ya con fechas (días desde el día 0). */
export interface Programada {
    clave: string;
    nombre: string;
    hito: boolean;
    dias: number;
    inicio: number;
    fin: number;
    /** Días de trabajo que puede correrse sin mover el fin de obra. */
    holgura: number;
    critica: boolean;
}

/**
 * Fechas, holgura y ruta crítica de las actividades, en su orden (cada una va después
 * de las que nombra en `despuesDe`). `diasDeMas` alarga actividades por su clave: así
 * se recalcula un retraso confirmado.
 */
export function programar(
    actividades: readonly ActividadEjemplo[],
    diasDeMas: Readonly<Record<string, number>> = {},
): Programada[] {
    const temprano = new Map<string, { inicio: number; fin: number; dias: number }>();
    for (const a of actividades) {
        const dias = a.dias + (diasDeMas[a.clave] ?? 0);
        const finesAntes = a.despuesDe.map((clave) => {
            const antes = temprano.get(clave);
            if (!antes) throw new Error(`${a.clave} va después de ${clave}, que no está antes en la lista`);
            return antes.fin;
        });
        const inicio = finesAntes.length > 0 ? siguienteDeTrabajo(Math.max(...finesAntes)) : 0;
        temprano.set(a.clave, { inicio, fin: correrDeTrabajo(inicio, dias - 1), dias });
    }
    const finObra = Math.max(...Array.from(temprano.values(), (t) => t.fin));

    // De atrás hacia adelante: el fin más tarde que no mueve el fin de obra.
    const inicioTarde = new Map<string, number>();
    const finTarde = new Map<string, number>();
    for (const a of [...actividades].reverse()) {
        const siguen = actividades.filter((s) => s.despuesDe.includes(a.clave));
        const fin = siguen.length > 0 ? Math.min(...siguen.map((s) => anteriorDeTrabajo(inicioTarde.get(s.clave) ?? finObra))) : finObra;
        finTarde.set(a.clave, fin);
        inicioTarde.set(a.clave, correrDeTrabajo(fin, -((temprano.get(a.clave)?.dias ?? 1) - 1)));
    }

    return actividades.map((a) => {
        const t = temprano.get(a.clave)!;
        const holgura = diasDeTrabajoEntre(t.fin, finTarde.get(a.clave) ?? t.fin);
        return { clave: a.clave, nombre: a.nombre, hito: Boolean(a.hito), dias: t.dias, inicio: t.inicio, fin: t.fin, holgura, critica: holgura === 0 };
    });
}

function buscar<T extends { clave: string }>(lista: readonly T[], clave: string): T {
    const encontrada = lista.find((x) => x.clave === clave);
    if (!encontrada) throw new Error(`No está la actividad ${clave}`);
    return encontrada;
}

/** El cronograma aprobado: el programa original. */
export const PROGRAMA_ORIGINAL: readonly Programada[] = programar(BARDA);

/** El retraso del ejemplo: el cimiento se atrasa 3 días por lluvia, con el cronograma ya aprobado. */
export const RETRASO = { clave: "2.2", dias: 3, motivo: "lluvia" } as const;

/** El cronograma real después de confirmar el retraso. */
export const DESPUES_DEL_RETRASO: readonly Programada[] = programar(BARDA, { [RETRASO.clave]: RETRASO.dias });

/** El fin de obra: el día del hito. */
export function finDeObra(programa: readonly Programada[]): number {
    return Math.max(...programa.map((p) => p.fin));
}

/** Las actividades (sin el hito) con otras fechas que en el original, como las cuenta Variación (control_avance.py:385-394). */
export function actividadesMovidas(programa: readonly Programada[], original: readonly Programada[] = PROGRAMA_ORIGINAL): string[] {
    return programa
        .filter((p) => !p.hito)
        .filter((p) => {
            const o = buscar(original, p.clave);
            return o.inicio !== p.inicio || o.fin !== p.fin;
        })
        .map((p) => p.clave);
}

const FIN_ORIGINAL = finDeObra(PROGRAMA_ORIGINAL);
const FIN_CON_RETRASO = finDeObra(DESPUES_DEL_RETRASO);
const MOVIDAS = actividadesMovidas(DESPUES_DEL_RETRASO);
const SIN_MOVER = DESPUES_DEL_RETRASO.filter((p) => !p.hito && !MOVIDAS.includes(p.clave)).map((p) => p.clave);
/** Días de trabajo que se corrió la entrega. */
const CORRIMIENTO = diasDeTrabajoEntre(FIN_ORIGINAL, FIN_CON_RETRASO);
/** La dala: la única con holgura en el ejemplo. */
const DALA = buscar(PROGRAMA_ORIGINAL, "3.3");
const ACTIVIDAD_RETRASADA = buscar(BARDA, RETRASO.clave);
const NOMBRE_RETRASADA = `${ACTIVIDAD_RETRASADA.clave} ${ACTIVIDAD_RETRASADA.nombre}`;

/* ═══ El Gantt de la app (réplica en claro, GanttApp.tsx) ═══ */

/**
 * Las tres partidas del catálogo de la barda, en su orden. La app escribe el renglón de la partida
 * con su clave ("1") y su nombre como lo guarda el servidor, en mayúsculas (`"name":
 * header_name.upper()`, calendar_generation_service.py:1619-1621), seguido de cuántas actividades
 * tiene: "· 2" (StagingGanttItemsTable.tsx:2045-2064).
 */
export const PARTIDAS: readonly { clave: string; nombre: string }[] = [
    { clave: "1", nombre: "PRELIMINARES" },
    { clave: "2", nombre: "CIMENTACIÓN" },
    { clave: "3", nombre: "MUROS Y HERRERÍA" },
];

/** La partida de una actividad: "2.2" va en la 2. */
export function partidaDe(clave: string): string {
    return clave.split(".")[0];
}

/** Las que tienen que terminar antes de una actividad: las de su `despuesDe` y las de cada una, en el orden de la lista. */
export function antecesoras(clave: string, actividades: readonly ActividadEjemplo[] = BARDA): string[] {
    const halladas = new Set<string>();
    const pendientes = [...buscar(actividades, clave).despuesDe];
    while (pendientes.length > 0) {
        const c = pendientes.pop() as string;
        if (halladas.has(c)) continue;
        halladas.add(c);
        pendientes.push(...buscar(actividades, c).despuesDe);
    }
    return actividades.map((a) => a.clave).filter((c) => halladas.has(c));
}

/**
 * El ejemplo de una actividad completada. El retraso se reporta en el cimiento: las que van antes de
 * él (fin a inicio) ya terminaron, al 100 %, y la app pinta en verde la barra que llega a 100
 * (getBarColor, GanttCanvas.tsx:172-177; el relleno, :546-552). En el programa original no hay
 * avance (la pestaña Original lo dibuja sin él: BaselineGanttTab.tsx, `showProgress={false}`) y en el
 * borrador del bloque B tampoco.
 */
export const TERMINADAS_AL_RETRASO: readonly string[] = antecesoras(RETRASO.clave);

export type TipoFila = "critica" | "holgura" | "completada" | "partida" | "hito";

/** Una fila del Gantt de la app, ya escrita. Los días cuentan desde el día 0 (lunes 7 de junio). */
export interface FilaGantt {
    /** "1" en la partida, "1.1" en la actividad y "M.FIN" en el hito (la tabla no la escribe en el hito). */
    clave: string;
    /** Como lo escribe la tabla: "PRELIMINARES", "Trazo y nivelación" o "FIN DE OBRA" (sin el emoji del servidor). */
    nombre: string;
    tipo: TipoFila;
    /** En la ruta crítica: el punto rojo de la tabla. Una completada lleva el punto verde aunque lo esté. */
    critica: boolean;
    /** Dónde va la barra (o el rombo). En la partida, de su primera a su última actividad. */
    inicio: number;
    fin: number;
    /**
     * Columna DUR de la tabla: "4d". En la partida, los días de trabajo de punta a punta de lo que va
     * debajo de ella: en la última, hasta el hito.
     */
    duracion: string;
    /** Columnas INICIO y FIN de la tabla: "08/06" y "11/06". En la última partida, FIN es el día del hito. */
    inicioTabla: string;
    finTabla: string;
    /** Avance en %: en una actividad, 0 o 100; en la partida, el de sus actividades ponderado por su duración. */
    avance: number;
    /** Lo escrito en la barra de una actividad: su duración ("4d") o su avance ("100%"). */
    etiqueta?: string;
    /** Cuántas actividades tiene la partida (el "· 2" de su renglón). */
    actividades?: number;
    /** Claves de las que van antes: una flecha de cada una. */
    despuesDe: readonly string[];
    /** Dónde estaba en el programa original, si se movió: el contorno de detrás (solo en actividades). */
    antes?: { inicio: number; fin: number };
    /** La fila en palabras, para la lista de lectores de pantalla. */
    lectura: string;
}

/** "08/06": como la tabla de la app escribe INICIO y FIN (fmtShort, StagingGanttItemsTable.tsx:203-215), sin año. */
export function fechaTabla(dia: number): string {
    const f = fechaDe(dia);
    return `${String(f.dia).padStart(2, "0")}/${String(f.mes + 1).padStart(2, "0")}`;
}

/** " Va después de 3.2 y 3.3." o nada. */
function vaDespuesDe(despuesDe: readonly string[]): string {
    return despuesDe.length > 0 ? ` Va después de ${enLista(despuesDe)}.` : "";
}

/** " En el programa original: …" si se movió, " No se movió." si no; nada sin original. */
function enElOriginal(actual: { inicio: number; fin: number }, original?: { inicio: number; fin: number }): string {
    if (!original) return "";
    return original.inicio !== actual.inicio || original.fin !== actual.fin
        ? ` En el programa original: ${rangoLargo(original.inicio, original.fin)}.`
        : " No se movió.";
}

interface OpcionesFilas {
    /** El programa original: cada fila dice si se movió y las actividades movidas llevan su contorno. */
    original?: readonly Programada[];
    /** Claves de las actividades terminadas, al 100 %. */
    terminadas?: readonly string[];
}

function filaActividad(p: Programada, { original, terminadas = [] }: OpcionesFilas): FilaGantt {
    const o = original ? buscar(original, p.clave) : undefined;
    const seMovio = Boolean(o && (o.inicio !== p.inicio || o.fin !== p.fin));
    const terminada = !p.hito && terminadas.includes(p.clave);
    const despuesDe = buscar(BARDA, p.clave).despuesDe;
    const tipo: TipoFila = p.hito ? "hito" : terminada ? "completada" : p.critica ? "critica" : "holgura";
    const enPalabras = p.hito ? p.nombre : `${p.clave} ${p.nombre}`;
    const estado = terminada ? "completada" : p.critica ? "ruta crítica" : `con ${diasTexto(p.holgura)} de holgura`;
    const como = p.hito ? `hito, ${rangoLargo(p.inicio, p.fin)}` : `${rangoLargo(p.inicio, p.fin)}, ${diasTexto(p.dias)}, ${estado}`;
    return {
        clave: p.clave,
        nombre: p.nombre,
        tipo,
        critica: p.critica,
        inicio: p.inicio,
        fin: p.fin,
        duracion: `${p.dias}d`,
        inicioTabla: fechaTabla(p.inicio),
        finTabla: fechaTabla(p.fin),
        avance: terminada ? 100 : 0,
        // Como la app: el avance gana a la duración (GanttCanvas.tsx:620-643).
        etiqueta: p.hito ? undefined : terminada ? "100%" : `${p.dias}d`,
        despuesDe,
        antes: o && seMovio && !p.hito ? { inicio: o.inicio, fin: o.fin } : undefined,
        lectura: `${enPalabras}: ${como}.${vaDespuesDe(despuesDe)}${enElOriginal(p, o)}`,
    };
}

/** De la que empieza primero a la que acaba al último. */
function rangoDe(programadas: readonly Programada[]): { inicio: number; fin: number } {
    return { inicio: Math.min(...programadas.map((a) => a.inicio)), fin: Math.max(...programadas.map((a) => a.fin)) };
}

/** Una partida con sus actividades (`suyas`) y lo que va debajo de ella en la tabla (`debajo`). */
interface GrupoPartida {
    partida: { clave: string; nombre: string };
    suyas: Programada[];
    debajo: Programada[];
}

/**
 * Las partidas que tienen actividades, en su orden. Para la tabla de la app, una partida abarca todas las
 * filas que van después de ella y antes de la siguiente, sin ver su tipo: "hitos incluidos" (decisión de
 * JC del 16-10, useGanttWorker.ts:29-31; rangosDePartidas, edicionFechas.ts:243-270). El hito va al final
 * de la lista, así que a la última partida le toca también el hito.
 */
function gruposPorPartida(programa: readonly Programada[]): GrupoPartida[] {
    const grupos = PARTIDAS.map((partida) => ({
        partida,
        suyas: programa.filter((p) => !p.hito && partidaDe(p.clave) === partida.clave),
    })).filter((g) => g.suyas.length > 0);
    const hitos = programa.filter((p) => p.hito);
    return grupos.map((g, i) => ({ ...g, debajo: i === grupos.length - 1 ? [...g.suyas, ...hitos] : g.suyas }));
}

/**
 * El renglón de la partida.
 * - Su barra va del inicio de su primera actividad al fin de la última.
 * - DUR, INICIO y FIN, como la tabla de la app: el rango de lo que va debajo de ella, y en DUR sus días de
 *   trabajo de punta a punta (StagingGanttItemsTable.tsx:1984-1991; duracionEntre, edicionFechas.ts:112-120).
 *   En la última partida llegan hasta el hito: FIN dice el día del hito y la barra acaba con 3.4, como en
 *   la app (su barra mide fin menos inicio, GanttCanvas.tsx:412-415). La lectura dice lo que la tabla.
 * - Su avance, como la app: el de sus actividades ponderado por su duración, redondeado, sin el hito y solo
 *   si alguna lleva avance (avancePonderadoPorPartida, edicionFechas.ts:277-305).
 * - "· 4" cuenta solo sus actividades (childCountByHeader, StagingGanttItemsTable.tsx:859-868).
 */
function filaPartida(
    { partida, suyas, debajo }: GrupoPartida,
    debajoEnOriginal: readonly Programada[] | undefined,
    { terminadas = [] }: OpcionesFilas,
): FilaGantt {
    const { inicio, fin } = rangoDe(suyas);
    const tabla = rangoDe(debajo);
    const pesos = suyas.reduce((suma, a) => suma + Math.max(1, a.dias), 0);
    const ganado = suyas.reduce((suma, a) => suma + (terminadas.includes(a.clave) ? 100 * Math.max(1, a.dias) : 0), 0);
    const avance = ganado > 0 ? Math.round(ganado / pesos) : 0;
    const enOriginal = debajoEnOriginal ? rangoDe(debajoEnOriginal) : undefined;
    const cuantas = suyas.length === 1 ? "1 actividad" : `${suyas.length} actividades`;
    return {
        clave: partida.clave,
        nombre: partida.nombre,
        tipo: "partida",
        critica: false,
        inicio,
        fin,
        duracion: `${diasDeTrabajoEntre(tabla.inicio - 1, tabla.fin)}d`,
        inicioTabla: fechaTabla(tabla.inicio),
        finTabla: fechaTabla(tabla.fin),
        avance,
        actividades: suyas.length,
        despuesDe: [],
        lectura: `Partida ${partida.clave} ${partida.nombre}: ${cuantas}, ${rangoLargo(tabla.inicio, tabla.fin)}${
            avance > 0 ? `, ${avance}% de avance` : ""
        }.${enElOriginal(tabla, enOriginal)}`,
    };
}

/**
 * Las filas en el orden de la app: cada partida y debajo sus actividades; al final el hito. Con
 * `original`, cada fila dice si se movió; con `terminadas`, esas van al 100 %.
 */
export function filasGantt(programa: readonly Programada[], opciones: OpcionesFilas = {}): FilaGantt[] {
    const originales: GrupoPartida[] = opciones.original ? gruposPorPartida(opciones.original) : [];
    const filas: FilaGantt[] = [];
    for (const grupo of gruposPorPartida(programa)) {
        const debajoEnOriginal = originales.find((g) => g.partida.clave === grupo.partida.clave)?.debajo;
        filas.push(filaPartida(grupo, debajoEnOriginal, opciones));
        filas.push(...grupo.suyas.map((p) => filaActividad(p, opciones)));
    }
    filas.push(...programa.filter((p) => p.hito).map((p) => filaActividad(p, opciones)));
    return filas;
}

/** Una dependencia fin a inicio, como la dibuja la app. */
export interface FlechaGantt {
    /** La que va antes y la que sigue. */
    de: string;
    a: string;
    /** Sus filas (índices en la lista de filas). */
    filaDe: number;
    filaA: number;
    /** Sale del fin de la que va antes (el borde derecho de su último día) y llega al inicio de la que sigue, en días. */
    x0: number;
    x1: number;
}

/**
 * Las flechas de un Gantt: una por cada actividad de `despuesDe`, en el orden en que la app las
 * recorre (GanttCanvas.tsx:880-961). Las partidas no llevan.
 */
export function flechasGantt(filas: readonly FilaGantt[]): FlechaGantt[] {
    const indice = new Map(filas.map((f, i) => [f.clave, i] as const));
    return filas.flatMap((f, filaA) =>
        f.despuesDe.map((de) => {
            const filaDe = indice.get(de);
            if (filaDe === undefined) throw new Error(`${f.clave} va después de ${de}, que no está en el Gantt`);
            return { de, a: f.clave, filaDe, filaA, x0: filas[filaDe].fin + 1, x1: f.inicio };
        }),
    );
}

/**
 * El trazo de una flecha (atributo `d` de un path): la curva de Bézier de la app (GanttCanvas.tsx:930
 * y :939), con los puntos de control corridos a cada lado lo que sea mayor, `controlMinimo` o el
 * 30 % de la distancia. En la app el mínimo son 20 px; aquí todo va en días, y quien dibuja pasa
 * esos 20 px en días. Con tres decimales: el mismo texto en el servidor y en el navegador.
 */
export function trazoFlecha(x0: number, y0: number, x1: number, y1: number, controlMinimo: number): string {
    const c = Math.max(controlMinimo, Math.abs(x1 - x0) * 0.3);
    const n = (v: number) => Number(v.toFixed(3));
    return `M ${n(x0)} ${n(y0)} C ${n(x0 + c)} ${n(y0)} ${n(x1 - c)} ${n(y1)} ${n(x1)} ${n(y1)}`;
}

/** La regla de fechas del Gantt. */
export interface EjeGantt {
    /** Su primer día, contado desde el día 0: dos antes de la primera actividad, como la app. */
    desde: number;
    /** Cuántos días mide: llega a tres después del último, como la app (computeDateRangeSync, useGanttWorker.ts:85-104). */
    dias: number;
    /** Los meses que abarca, con su nombre sin año, su primer día en la regla y cuántos días ocupan. */
    meses: { texto: string; desde: number; dias: number }[];
    /** El número de cada día, con dos cifras ("05", "06"…), como la regla de la app (GanttCanvas.tsx:338-342). */
    numeros: string[];
    /** Los domingos, contados desde el día 0: no se trabaja. */
    domingos: number[];
}

/** La regla del primer día de trabajo al último, con la orilla de la app: 2 días antes y 3 después. */
export function ejeGantt(primero: number, ultimo: number): EjeGantt {
    const desde = primero - 2;
    const todos = Array.from({ length: ultimo + 3 - desde + 1 }, (_, i) => desde + i);
    const meses: { mes: number; texto: string; desde: number; dias: number }[] = [];
    for (const d of todos) {
        const { mes } = fechaDe(d);
        const actual = meses[meses.length - 1];
        if (actual && actual.mes === mes) actual.dias += 1;
        else meses.push({ mes, texto: MESES[mes], desde: d, dias: 1 });
    }
    return {
        desde,
        dias: todos.length,
        meses: meses.map(({ texto, desde: inicio, dias }) => ({ texto, desde: inicio, dias })),
        numeros: todos.map((d) => String(fechaDe(d).dia).padStart(2, "0")),
        domingos: todos.filter((d) => !seTrabaja(d)),
    };
}

/**
 * Los títulos de la tabla del Gantt, como los escribe la app (StagingGanttItemsTable.tsx:1937-1943; los
 * pasa a mayúsculas con su clase). ANTES y DESPUÉS (:1944-1948) no caben en la réplica: lo que dicen va en
 * la lista para lectores de pantalla ("Va después de…").
 */
export const COLUMNAS_GANTT = ["Clave", "Tarea", "Dur", "Inicio", "Fin"] as const;

/**
 * Leyenda: "Ruta Crítica", "Con Holgura" y "Resumen Partida" como las escribe la app al pie del Gantt
 * (StagingGanttItemsTable.tsx:2474-2485); "Completada", como su panel de la actividad cuando llega a
 * 100 (TaskInspector.tsx:238-242). Las dos últimas son de esta página.
 */
export const LEYENDA_GANTT = {
    critica: "Ruta Crítica",
    holgura: "Con Holgura",
    partida: "Resumen Partida",
    completada: "Completada",
    domingo: "Domingo, no se trabaja",
    original: "Programa original",
} as const;

/**
 * El pie del Gantt de la app (StagingGanttItemsTable.tsx:2472): cuántas filas no son partida (la app
 * cuenta también el hito) y si el cronograma es borrador o ya está aprobado.
 */
export const PIE_GANTT = {
    borrador: `${BARDA.length} actividades · Borrador editable`,
    aprobado: `${BARDA.length} actividades · Cronograma aprobado`,
} as const;

/* ═══ Bloque A: primero te pregunta cómo trabajas (réplica) ═══ */

export const CABECERA_PREGUNTAS: CabeceraTexto = {
    etiqueta: "Antes de empezar",
    titulo: { texto: "Primero te pregunta cómo trabajas.", destacado: "cómo trabajas." },
    bajada: "Tu fecha de arranque, tus días y tus horas. Con eso y tu catálogo aprobado arma el cronograma.",
};

/** "Trabajará 48 horas por semana, 6 días." (horarioObra.ts:46-50 de la app, la misma cuenta). */
export function resumenHorario(horas: readonly number[]): string {
    const total = horas.reduce((suma, h) => suma + (h > 0 ? h : 0), 0);
    const dias = horas.filter((h) => h > 0).length;
    return `Trabajará ${total} horas por semana, ${dias === 1 ? "1 día" : `${dias} días`}.`;
}

/**
 * La ventana "Configurar cronograma" de la app (CalendarOptionsModal.tsx y DiasSinTrabajo.tsx de
 * main ebe6848), con el ejemplo ya puesto. No lleva "Fecha de entrega" (plan 8.3: hoy no cambia
 * nada). Sin fecha de entrega, la app lista los días de costumbre del inicio a 365 días después
 * (CalendarOptionsModal.tsx:116-118): aquí van los siete de ese periodo, en su orden y sin año.
 */
export const CONFIGURAR_CRONOGRAMA = {
    /** :172 y :175. */
    titulo: "Configurar cronograma",
    subtitulo: "Personaliza cómo se construirá tu obra",
    fechas: {
        /** :195 y :201. La fecha va escrita sin año, como todo el ejemplo. */
        titulo: "Fechas de la obra",
        inicio: "Inicio de obra",
        valorInicio: fechaConDia(0),
    },
    horario: {
        /** :251. */
        titulo: "Horario de trabajo",
        /** horarioObra.ts:31, :32 y :35, y "Personalizado" (:284). Marcado el del ejemplo. */
        opciones: [
            { texto: "Lunes a sábado · 8 h", marcada: true },
            { texto: "Lunes a viernes · 8 h", marcada: false },
            { texto: "Doble turno · 16 h", marcada: false },
            { texto: "Personalizado", marcada: false },
        ],
        resumen: resumenHorario(HORAS_LUNES_A_SABADO),
        /** :343-347. */
        restricciones: {
            titulo: "Obra con restricciones urbanas",
            texto: "Limita horarios de acarreo y colado. Penaliza el tiempo de estructura y cimentación.",
        },
    },
    descansos: {
        /** DiasSinTrabajo.tsx:109 y :119 (marcada de inicio: CalendarOptionsModal.tsx:76). */
        titulo: "Días que no se trabaja",
        festivos: "Descansar los días festivos oficiales",
        /**
         * :149-158; nombres de calendario_obra.py:97-109 del servidor, apagados de inicio. Del lunes 7
         * de junio de 2027 al 6 de junio de 2028, el servidor junta los de los dos años, deja los que
         * caen en el periodo y los ordena por fecha (routers/calendario_obra.py:58-62); la Pascua de
         * 2028 es el 16 de abril. La app escribe el año ("2 nov 2027", DiasSinTrabajo.tsx:34-37);
         * aquí va sin año, como todo el ejemplo. comoFuncionaCalendar.test.ts los vuelve a sacar.
         */
        costumbre: {
            titulo: "De costumbre en obra",
            dias: [
                { fecha: "2 nov", nombre: "Día de Muertos" },
                { fecha: "12 dic", nombre: "Día de la Virgen de Guadalupe" },
                { fecha: "24 dic", nombre: "Nochebuena" },
                { fecha: "31 dic", nombre: "Fin de año" },
                { fecha: "13 abr", nombre: "Jueves Santo" },
                { fecha: "14 abr", nombre: "Viernes Santo" },
                { fecha: "3 may", nombre: "Día de la Santa Cruz" },
            ],
        },
        /** :163, :165 y :186. */
        propios: {
            titulo: "Días propios de la obra",
            ejemplo: "Por ejemplo la feria del pueblo o un paro.",
            agregar: "Agregar día",
        },
    },
    /** :382 y :399. */
    botones: { cancelar: "Cancelar", generar: "Generar Cronograma" },
} as const;

/** Lo que muestra la réplica, para lectores de pantalla (la ventana va sin barra de título: la de la app trae la suya). */
export const VENTANA_CONFIGURAR = {
    descripcion:
        "La ventana Configurar cronograma de la app, con sus tres grupos: Fechas de la obra, con el inicio de obra; Horario de trabajo, con Lunes a sábado · 8 h marcado y la casilla Obra con restricciones urbanas sin marcar; y Días que no se trabaja, con los festivos oficiales marcados y los días de costumbre en obra sin marcar. Abajo, el botón Generar Cronograma.",
} as const;

/** Las tres frases al lado de la ventana: el rótulo y lo que sigue a los dos puntos. */
export const FRASES_PREGUNTAS: { titulo: string; texto: string }[] = [
    { titulo: "Tu fecha de arranque", texto: "de ella salen todas las demás." },
    {
        titulo: "Tus días y tus horas",
        texto: "el cronograma se arma contando solo tus días de trabajo. Si trabajas doble turno, lo dices aquí.",
    },
    { titulo: "Tus descansos", texto: "los festivos oficiales y los días propios de tu obra." },
];

/* ═══ Bloque B: de tus cantidades a tus días (oscuro, con el Gantt en réplica) ═══ */

export const CABECERA_DURACION: CabeceraTexto = {
    etiqueta: "Cómo saca la duración",
    titulo: { texto: "De tus cantidades a tus días.", destacado: "tus días." },
    bajada:
        "Cuando reconoce el trabajo, BitacorIA calcula cuántos días lleva cada actividad con la cantidad de tu catálogo y un rendimiento de referencia. Donde no tiene un rendimiento confiable, la IA propone la duración y tú la ajustas.",
};

/** Una cuenta de duración: la actividad y su cuenta escrita. */
export interface FichaDuracion {
    actividad: string;
    terminos: TerminoCuenta[];
}

function fichaDe(clave: string, rotulo: string): FichaDuracion {
    const a = buscar(BARDA, clave);
    const cantidad = a.cantidad ?? 0;
    const porJornada = a.porJornada ?? 1;
    return {
        actividad: `${a.clave} ${a.nombre}`,
        terminos: [
            { valor: numero(cantidad, 0), unidad: a.unidad, rotulo },
            { signo: "÷", valor: numero(porJornada, 0), unidad: a.unidad, rotulo: "por jornada" },
            { signo: "=", valor: numero(Math.ceil(cantidad / porJornada), 0), unidad: "días", resultado: true },
        ],
    };
}

/** "84 m² de muro ÷ 12 m² por jornada = 7 días" y "16 m³ de excavación ÷ 4 m³ por jornada = 4 días". */
export const FICHAS_DURACION: FichaDuracion[] = [fichaDe("3.1", "de muro"), fichaDe("1.2", "de excavación")];

/** El Gantt del bloque B: el borrador con el programa original, sin avance, hasta el fin de obra. */
export const EJE_DURACION: EjeGantt = ejeGantt(0, FIN_ORIGINAL);
export const FILAS_DURACION: FilaGantt[] = filasGantt(PROGRAMA_ORIGINAL);

export const GANTT_DURACION = {
    descripcion: `El Gantt de la app con el ejemplo, una barda perimetral de 40 m: ${PARTIDAS.length} partidas con ${
        BARDA.filter((a) => !a.hito).length
    } actividades y el hito FIN DE OBRA, ${rangoLargo(0, FIN_ORIGINAL)}. Cada flecha va de una actividad a la que sigue. Abajo, cada fila en palabras.`,
} as const;

/** Lo que se marca con su muestra junto a una llamada: una barra del Gantt o una flecha. */
export type MarcaGantt = "critica" | "holgura" | "completada" | "partida" | "flecha";

/** Las llamadas junto al Gantt del bloque B. */
export const LLAMADAS_DURACION: { tipo: MarcaGantt; texto: string }[] = [
    { tipo: "critica", texto: "Las barras rojas son la ruta crítica: si una se atrasa, se atrasa la obra." },
    { tipo: "holgura", texto: `La dala tiene ${diasTexto(DALA.holgura)} de holgura.` },
    { tipo: "partida", texto: "Las barras verdes delgadas son las partidas: van de su primera a su última actividad." },
    { tipo: "flecha", texto: "Cada flecha va del fin de una actividad al inicio de la que sigue." },
];

export const NOTA_DURACION =
    "Ejemplo: barda perimetral de 40 m. Números de ejemplo. En la app revisas todas las duraciones del borrador, y en computadora las ajustas.";

/* ═══ Bloque C: el original se queda, el real se mueve con la obra (oscuro y réplicas) ═══ */

/**
 * Solo el primer cronograma que se aprueba en la obra se guarda como programa original: si la obra ya
 * tiene uno, aprobar otro no lo reemplaza (StagingGanttItemsTable.tsx:2569-2572 de la app;
 * programa_original.py:9 del servidor).
 */
export const CABECERA_ORIGINAL: CabeceraTexto = {
    etiqueta: "Original y real",
    // «con la obra.» va junto, así «OBRA.» nunca se queda sola. Desde 768 la segunda frase cabe en un renglón (desde
    // 1024, con la cabecera más ancha de CalendarComoFunciona); en el teléfono no cabe y queda «EL REAL SE MUEVE /
    // CON LA OBRA.».
    titulo: { texto: "El original se queda.\nEl real se mueve con\u00A0la\u00A0obra.", destacado: "se mueve con\u00A0la\u00A0obra." },
    bajada:
        "Al aprobar tu primer cronograma, BitacorIA guarda una copia congelada: el programa original. El cronograma real se sigue moviendo con la obra; cuando quieras ves los dos encimados y cuántos días de trabajo se corrió la entrega.",
};

/** La regla del bloque C: hasta el fin de obra después del retraso, para que no cambie al conmutar. */
export const EJE_ORIGINAL_REAL: EjeGantt = ejeGantt(0, FIN_CON_RETRASO);
/** La copia congelada: sin avance, como la pestaña Original de la app. */
export const FILAS_ORIGINAL: FilaGantt[] = filasGantt(PROGRAMA_ORIGINAL);
/** El real después del sí: lo que se movió, con su contorno del original, y lo ya terminado en verde. */
export const FILAS_RETRASO: FilaGantt[] = filasGantt(DESPUES_DEL_RETRASO, {
    original: PROGRAMA_ORIGINAL,
    terminadas: TERMINADAS_AL_RETRASO,
});

export type VistaGantt = "original" | "retraso";

/** El conmutador del bloque C: un control de verdad. `estado` es lo que anuncia la región aria-live. */
export const CONMUTADOR: {
    etiqueta: string;
    opciones: { id: VistaGantt; texto: string }[];
    estado: Record<VistaGantt, string>;
} = {
    etiqueta: "Qué cronograma se ve en el Gantt",
    opciones: [
        { id: "original", texto: "Programa original" },
        { id: "retraso", texto: "Después del retraso" },
    ],
    estado: {
        original: `Programa original. FIN DE OBRA: ${fechaConDia(FIN_ORIGINAL)}.`,
        retraso: `Después del retraso. FIN DE OBRA: ${fechaConDia(FIN_CON_RETRASO)}, ${diasDeTrabajoTexto(
            CORRIMIENTO,
        )} más. Se movieron ${MOVIDAS.length} actividades; ${enLista(SIN_MOVER)} se quedan donde estaban.`,
    },
};

export const GANTT_ORIGINAL_REAL = {
    descripcion:
        "El Gantt de la app con el programa original o con el cronograma real después del retraso, según lo que marque el conmutador. Después del retraso, lo ya terminado va en verde y el original queda detrás, en contorno, en lo que se movió. Abajo, cada fila en palabras.",
} as const;

/** El ejemplo de lo completado, junto al Gantt del bloque C. */
export const LLAMADA_TERMINADAS = `Después del retraso, ${enLista(TERMINADAS_AL_RETRASO)} van en verde: ya estaban terminadas.`;

/** La conversación, en su orden real: el mensaje, la respuesta del chat y la tarjeta. */
export const MENSAJE_RETRASO = `el cimiento se retrasó ${RETRASO.dias} días por ${RETRASO.motivo}`;

/** capture_flow.py:3792-3795 del servidor, con la actividad del ejemplo. */
export const RESPUESTA_RETRASO = `Confirmo: ${NOMBRE_RETRASADA} se retrasó ${RETRASO.dias} días por ${RETRASO.motivo}. ¿Recorro las tareas que dependen de ella y actualizo el Gantt?`;

/**
 * ChatMessage.tsx:105-119 de la app (buildCaptureDecision): Confirmar es la recomendada, con su
 * insignia, y Denegar va en rojo. La propuesta no trae cuántas actividades ni fechas (plan 7.2).
 */
export const TARJETA_RETRASO: TarjetaChat = {
    titulo: "¿Confirmo el retraso?",
    subtitulo: `Recorre ${NOMBRE_RETRASADA} ${RETRASO.dias} días por ${RETRASO.motivo} y recalcula las tareas que dependen de ella en el Gantt.`,
    botones: [
        { texto: "Confirmar", detalle: `Recorre el cronograma +${RETRASO.dias} días`, principal: true, insignia: "RECOMENDADA" },
        { texto: "Denegar", detalle: "No se mueve nada.", peligro: true },
    ],
};

export const VENTANA_CHAT = {
    descripcion: `El chat de la app: la persona escribe que el cimiento se retrasó ${RETRASO.dias} días por ${RETRASO.motivo}; BitacorIA lo confirma, pregunta si recorre las tareas que dependen de ella y deja la tarjeta ¿Confirmo el retraso?, con Confirmar y Denegar.`,
} as const;

/**
 * Lo que se lee en Variación con el sí, en la réplica de su panel: el título del panel
 * (VarianceControlRoom.tsx:615), su tarjeta "Ruta crítica" (:1094) con el renglón de la entrega
 * (:1077-1078) y el renglón del plan de su tarjeta de salud (:254). Lo demás del panel (la salud, los
 * días de atraso en lo que no puede esperar, En Tiempo, Retrasadas…) depende del día de corte y no se
 * dibuja: el ejemplo va sin "hoy" (plan 7.2). El recibo del chat escribe la fecha como año-mes-día y no
 * se dibuja literal.
 */
const ENTREGA = `La entrega pasó del ${fechaLarga(FIN_ORIGINAL)} al ${fechaLarga(FIN_CON_RETRASO)}: ${diasDeTrabajoTexto(CORRIMIENTO)} más.`;
const PLAN_REPROGRAMADO = `Plan reprogramado: ${MOVIDAS.length === 1 ? "1 actividad movida" : `${MOVIDAS.length} actividades movidas`}`;

export const VARIACION = {
    titulo: "Control de Variación",
    tarjeta: "Ruta crítica",
    entrega: ENTREGA,
    movidas: PLAN_REPROGRAMADO,
    descripcion: "El panel Control de Variación de la app, con dos de sus renglones después del sí.",
} as const;

export const FRASE_RETRASO =
    "Cuando la obra se atrasa, BitacorIA no decide por ti: te propone recorrer las actividades que siguen y solo lo hace con tu sí. Después te dice cuántas movió, y en Variación ves la nueva fecha de entrega.";

/** La dala tiene holgura: si es ella la que se atrasa esos días, la entrega no se mueve. */
export const LLAMADA_DALA = `La dala tenía ${diasTexto(DALA.holgura)} de holgura: si la que se atrasa ${diasTexto(
    DALA.holgura,
)} es ella, la entrega no se mueve.`;

/**
 * La primera opción mueve las tareas activas ese día y también las que dependen de ellas
 * (dia_sin_trabajo.py:1515 del servidor); si ese día no había nada en curso, esa opción no sale (:1509).
 */
export const TARJETA_DIA_SIN_TRABAJO = {
    titulo: "Si un día no se trabajó",
    texto: "Te enseña cuántas actividades se recorren y en qué fecha terminaría la obra, y te da a elegir: lo que estaba en curso y lo que depende de ello, todo lo pendiente o nada.",
} as const;

export const NOTA_ORIGINAL =
    "Solo el dueño o un administrador puede guardar una versión nueva del original, con su motivo. La anterior queda en el historial.";

/* ═══ Bloque D: a mano en borrador, por el chat cuando ya está en obra (oscuro) ═══ */

export const CABECERA_CAMBIOS: CabeceraTexto = {
    etiqueta: "Cómo lo cambias",
    titulo: { texto: "A mano en borrador. Por\u00A0el\u00A0chat cuando ya está en obra.", destacado: "Por\u00A0el\u00A0chat" },
};

/**
 * "En computadora": en el teléfono la tabla solo trae punto, clave y tarea, sin duración, inicio, fin,
 * antes ni después (StagingGanttItemsTable.tsx:140 y :2069 de la app), y las barras se arrastran con
 * el mouse (GanttCanvas.tsx:1718). No dice "o tableta": desde md la tabla sí se edita, pero con el
 * dedo el lienzo solo se desliza (touchAction, GanttCanvas.tsx:1707; se deduce del código).
 */
export const COLUMNAS_CAMBIOS: { titulo: string; texto: string }[] = [
    {
        titulo: "En borrador",
        texto: "En computadora, cambias duración, inicio y fin en la tabla, arrastras las barras, mueves una partida completa y decides qué va antes y qué va después. Cada vez que mueves una fecha, la ruta crítica se vuelve a calcular y se pinta en rojo.",
    },
    {
        titulo: "Ya aprobado",
        texto: "Los cambios de fechas se piden al chat y nada se mueve sin tu sí. El avance que confirmas en la bitácora queda anotado en su actividad.",
    },
];

/**
 * El plan gratis trae 10 consultas de prueba en total, que no se renuevan (DRAFT_CHAT_TOTAL_LIMIT del
 * servidor; Luis 2026-12-22, antes 2). Un avance con fotos sí cuenta como consulta (turno_gratis.py:571): por eso dice "con
 * botones o con tus palabras".
 */
export const NOTA_CAMBIOS =
    "Pedirle cambios al chat usa las consultas de tu plan; el plan gratis trae 10 de prueba. Registrar avance con botones o con tus palabras y reportar un retraso no gastan consultas.";

/** La misma franja que cierra Smart BIM (bim.ts), con su nota: el reporte con IA es de pago. */
export const FRANJA_AVANCE = "Una sola cuenta de avance: la misma en el cronograma, en el chat y en el reporte con IA.";

/** En el plan gratis el servidor no genera el reporte con IA (implementations.py:622-624). */
export const NOTA_REPORTE_IA = "El reporte con IA viene en los planes de pago.";
