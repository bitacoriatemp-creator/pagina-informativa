import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ALFA_BARRA, MEDIDAS_GANTT, PALETA_GANTT } from "../../components/ui/como-funciona/piezas/paletaGantt";
import { FRANJA_UNA_CUENTA, NOTA_REPORTE_IA as NOTA_REPORTE_IA_BIM } from "../comoFunciona/bim";
import type { TerminoCuenta } from "../comoFunciona/concepts";
import * as calendario from "../comoFunciona/calendar";
import {
    BARDA,
    CABECERA_CAMBIOS,
    CABECERA_DURACION,
    CABECERA_ORIGINAL,
    CABECERA_PREGUNTAS,
    COLUMNAS_CAMBIOS,
    COLUMNAS_GANTT,
    CONFIGURAR_CRONOGRAMA,
    CONMUTADOR,
    DESPUES_DEL_RETRASO,
    EJE_DURACION,
    EJE_ORIGINAL_REAL,
    FICHAS_DURACION,
    FILAS_DURACION,
    FILAS_ORIGINAL,
    FILAS_RETRASO,
    FRANJA_AVANCE,
    FRASE_RETRASO,
    FRASES_PREGUNTAS,
    GANTT_DURACION,
    GANTT_ORIGINAL_REAL,
    HORAS_LUNES_A_SABADO,
    LEYENDA_GANTT,
    LLAMADA_DALA,
    LLAMADA_TERMINADAS,
    LLAMADAS_DURACION,
    MENSAJE_RETRASO,
    NOTA_CAMBIOS,
    NOTA_DURACION,
    NOTA_ORIGINAL,
    NOTA_REPORTE_IA,
    PARTIDAS,
    PIE_GANTT,
    PROGRAMA_ORIGINAL,
    RESPUESTA_RETRASO,
    RETRASO,
    TARJETA_DIA_SIN_TRABAJO,
    TARJETA_RETRASO,
    TERMINADAS_AL_RETRASO,
    VARIACION,
    actividadesMovidas,
    diasDeTrabajoEntre,
    fechaConDia,
    fechaTabla,
    finDeObra,
    flechasGantt,
    programar,
    rangoCorto,
    resumenHorario,
    trazoFlecha,
    type FilaGantt,
} from "../comoFunciona/calendar";

/**
 * Smart Calendar, "cómo funciona" (plan de las páginas de módulos, 8.3 y 7.2).
 *
 * 1. El ejemplo 7.2, la barda perimetral de 40 m: los datos son los de la tabla y
 *    las fechas se rehacen aquí, día por día con el calendario de 2027 (lunes a
 *    sábado), sin usar las cuentas de calendar.ts; las dos tienen que dar las
 *    fechas escritas en el plan, con el retraso de 3 días del cimiento y sin él.
 * 2. El Gantt de la app en claro (GanttApp.tsx): las filas de partida con su
 *    rango, las flechas de qué va antes, lo terminado en verde solo después del
 *    retraso, la regla con la orilla de la app y la paleta clara de su lienzo.
 * 3. Los textos de la app que copian las réplicas, y lo que el plan pide.
 * 4. Candados de la página: sin año, sin "Fecha de entrega" ni "Simular", el
 *    conmutador es el único control, las réplicas no tienen ninguno, el código
 *    guarda el alto de lo que va arriba de las barras y los domingos van en una
 *    capa detrás de las filas.
 *
 * Imports relativos: vitest no resuelve el alias "@/". GanttApp.tsx se lee como
 * texto (importa con "@/"); su paleta, paletaGantt.ts, sí se importa.
 */

const RAIZ = process.cwd();

/** Lo que se ve en pantalla, sin comentarios (como textoVisible de comoFunciona.test.ts). */
function textoVisible(fuente: string): string {
    const SALTO = String.fromCharCode(10);
    return fuente
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(SALTO)
        .filter((l) => !l.trim().startsWith("//"))
        .join(SALTO);
}

function leer(ruta: string): string {
    return readFileSync(resolve(RAIZ, ruta), "utf8");
}

const CALENDAR_COMO_FUNCIONA = "src/components/ui/como-funciona/CalendarComoFunciona.tsx";
const GANTT_APP = "src/components/ui/como-funciona/piezas/GanttApp.tsx";
const PALETA_GANTT_TS = "src/components/ui/como-funciona/piezas/paletaGantt.ts";

/* ═══ El calendario de 2027, día por día, en UTC ═══ */

const DIA_MS = 86400000;
const INICIO = Date.UTC(2027, 5, 7);
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** El día `d` del ejemplo (0 = lunes 7 de junio de 2027). */
const fecha = (d: number) => new Date(INICIO + d * DIA_MS);
/** De lunes a sábado; el domingo no se trabaja. */
const laborable = (d: number) => fecha(d).getUTCDay() !== 0;
const corta = (d: number) => `${DIAS[fecha(d).getUTCDay()]} ${fecha(d).getUTCDate()} ${MESES[fecha(d).getUTCMonth()]}`;
const rango = (a: number, b: number) => {
    if (a === b) return corta(a);
    const mismoMes = fecha(a).getUTCMonth() === fecha(b).getUTCMonth();
    return `${mismoMes ? `${DIAS[fecha(a).getUTCDay()]} ${fecha(a).getUTCDate()}` : corta(a)} a ${corta(b)}`;
};

/**
 * Los días, a la manera del servidor pero escritos aquí: cada actividad empieza el día
 * laborable que sigue al último fin de las que van antes y dura sus días de trabajo.
 */
function diasRehechos(diasDeMas: Record<string, number> = {}): Record<string, [inicio: number, fin: number]> {
    const salida: Record<string, [number, number]> = {};
    for (const [clave, , , , , dias, despuesDe] of TABLA_7_2) {
        let inicio = 0;
        if (despuesDe.length > 0) {
            inicio = Math.max(...despuesDe.map((c) => salida[c][1])) + 1;
            while (!laborable(inicio)) inicio += 1;
        }
        let ultimo = inicio;
        for (let hechos = 1; hechos < dias + (diasDeMas[clave] ?? 0); hechos += 1) {
            ultimo += 1;
            while (!laborable(ultimo)) ultimo += 1;
        }
        salida[clave] = [inicio, ultimo];
    }
    return salida;
}

/** Las mismas, escritas como las del plan: "mar 8 a vie 11 jun". */
function fechasRehechas(diasDeMas: Record<string, number> = {}): Record<string, string> {
    return Object.fromEntries(Object.entries(diasRehechos(diasDeMas)).map(([clave, [a, b]]) => [clave, rango(a, b)]));
}

/** Domingo de Pascua, con el algoritmo del servidor (domingo_de_pascua, calendario_obra.py:81-94), en UTC. */
function pascua(anio: number): number {
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return Date.UTC(anio, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Los días de costumbre en obra de un año, con su nombre (festivos_costumbre, calendario_obra.py:97-109). */
function costumbreDe(anio: number): [number, string][] {
    const p = pascua(anio);
    return [
        [p - 3 * DIA_MS, "Jueves Santo"],
        [p - 2 * DIA_MS, "Viernes Santo"],
        [Date.UTC(anio, 4, 3), "Día de la Santa Cruz"],
        [Date.UTC(anio, 10, 2), "Día de Muertos"],
        [Date.UTC(anio, 11, 12), "Día de la Virgen de Guadalupe"],
        [Date.UTC(anio, 11, 24), "Nochebuena"],
        [Date.UTC(anio, 11, 31), "Fin de año"],
    ];
}

/* ═══ 1. El ejemplo 7.2 ═══ */

type Fila72 = [
    clave: string,
    nombre: string,
    cantidad: number | undefined,
    unidad: string | undefined,
    porJornada: number | undefined,
    dias: number,
    despuesDe: string[],
    fechas: string,
    dibujo: "critica" | "holgura" | "hito",
];

/** La tabla de 7.2, tal cual (las unidades, como se escriben en prosa). */
const TABLA_7_2: Fila72[] = [
    ["1.1", "Trazo y nivelación", 40, "m²", 50, 1, [], "lun 7 jun", "critica"],
    ["1.2", "Excavación de zanja a mano", 16, "m³", 4, 4, ["1.1"], "mar 8 a vie 11 jun", "critica"],
    ["2.1", "Plantilla de concreto pobre", 20, "m²", 25, 1, ["1.2"], "sáb 12 jun", "critica"],
    ["2.2", "Cimiento de mampostería", 12, "m³", 3, 4, ["2.1"], "lun 14 a jue 17 jun", "critica"],
    ["3.1", "Muro de block de 15 cm", 84, "m²", 12, 7, ["2.2"], "vie 18 a vie 25 jun", "critica"],
    ["3.2", "Portón de herrería", 1, "pza", undefined, 4, ["3.1"], "sáb 26 a mié 30 jun", "critica"],
    ["3.3", "Dala de cerramiento", 40, "m", 20, 2, ["3.1"], "sáb 26 a lun 28 jun", "holgura"],
    ["3.4", "Limpieza final y entrega", undefined, undefined, undefined, 1, ["3.2", "3.3"], "jue 1 jul", "critica"],
    ["M.FIN", "FIN DE OBRA", undefined, undefined, undefined, 1, ["3.4"], "vie 2 jul", "hito"],
];

/** Punto 4 de 7.2: las fechas con el cimiento atrasado 3 días. */
const CON_RETRASO: Record<string, string> = {
    "1.1": "lun 7 jun",
    "1.2": "mar 8 a vie 11 jun",
    "2.1": "sáb 12 jun",
    "2.2": "lun 14 a lun 21 jun",
    "3.1": "mar 22 a mar 29 jun",
    "3.2": "mié 30 jun a sáb 3 jul",
    "3.3": "mié 30 jun a jue 1 jul",
    "3.4": "lun 5 jul",
    "M.FIN": "mar 6 jul",
};

const fechasDe = (programa: readonly calendario.Programada[]) =>
    Object.fromEntries(programa.map((p) => [p.clave, rangoCorto(p.inicio, p.fin)]));

describe("ejemplo 7.2: la barda perimetral de 40 m", () => {
    it("el día 0 es el lunes 7 de junio de 2027", () => {
        expect(fecha(0).getUTCDay()).toBe(1);
        expect(calendario.INICIO_OBRA).toEqual({ anio: 2027, mes: 6, dia: 7 });
        expect(fechaConDia(0)).toBe("lunes 7 de junio");
    });

    it("las actividades son las de la tabla, con su cantidad, lo que se hace por jornada, sus días y qué va antes", () => {
        expect(
            BARDA.map((a) => [a.clave, a.nombre, a.cantidad, a.unidad, a.porJornada, a.dias, [...a.despuesDe]]),
        ).toEqual(TABLA_7_2.map(([clave, nombre, cantidad, unidad, porJornada, dias, despuesDe]) => [clave, nombre, cantidad, unidad, porJornada, dias, despuesDe]));
        // El hito lo agrega el servidor: uno solo, al final, de un día y sin emoji.
        expect(BARDA.filter((a) => a.hito).map((a) => [a.clave, a.nombre, a.dias])).toEqual([["M.FIN", "FIN DE OBRA", 1]]);
    });

    it("los días salen de la cantidad entre lo que se hace por jornada, hacia arriba; el portón y la limpieza los propone la IA", () => {
        for (const a of BARDA) {
            if (a.porJornada !== undefined) expect(a.dias).toBe(Math.ceil((a.cantidad ?? 0) / a.porJornada));
        }
        expect(BARDA.filter((a) => !a.hito && a.porJornada === undefined).map((a) => a.clave)).toEqual(["3.2", "3.4"]);
    });

    it("en el periodo no cae ningún festivo oficial ni día de costumbre", () => {
        // Art. 74 de la LFT en 2027 (calendario_obra.py:48-62 del servidor): 1 de enero, primer lunes de febrero,
        // tercer lunes de marzo, 1 de mayo, 16 de septiembre, tercer lunes de noviembre y 25 de diciembre.
        const lunes = (mes: number, n: number) => {
            let d = 1;
            while (new Date(Date.UTC(2027, mes, d)).getUTCDay() !== 1) d += 1;
            return Date.UTC(2027, mes, d + 7 * (n - 1));
        };
        const ley = [
            Date.UTC(2027, 0, 1),
            lunes(1, 1),
            lunes(2, 3),
            Date.UTC(2027, 4, 1),
            Date.UTC(2027, 8, 16),
            lunes(10, 3),
            Date.UTC(2027, 11, 25),
        ];
        // De costumbre (calendario_obra.py:97-109): Jueves y Viernes Santo (Pascua de 2027, el 28 de marzo),
        // Santa Cruz, Muertos, Guadalupe, Nochebuena y fin de año.
        expect(pascua(2027)).toBe(Date.UTC(2027, 2, 28));
        const costumbre = costumbreDe(2027).map(([t]) => t);
        const fin = INICIO + finDeObra(DESPUES_DEL_RETRASO) * DIA_MS;
        expect([...ley, ...costumbre].filter((t) => t >= INICIO && t <= fin)).toEqual([]);
    });

    it("el programa original da las fechas de la tabla 7.2 (rehechas aquí y en calendar.ts)", () => {
        const esperadas = Object.fromEntries(TABLA_7_2.map((f) => [f[0], f[7]]));
        expect(fechasRehechas()).toEqual(esperadas);
        expect(fechasDe(PROGRAMA_ORIGINAL)).toEqual(esperadas);
    });

    it("FIN DE OBRA el viernes 2 de julio", () => {
        const fin = finDeObra(PROGRAMA_ORIGINAL);
        expect(fecha(fin).getUTCDay()).toBe(5);
        expect([fecha(fin).getUTCMonth(), fecha(fin).getUTCDate()]).toEqual([6, 2]);
        expect(fechaConDia(fin)).toBe("viernes 2 de julio");
    });

    it("ruta crítica y holgura: todas rojas menos la dala, con 2 días de holgura", () => {
        const dibujo = Object.fromEntries(TABLA_7_2.map((f) => [f[0], f[8]]));
        for (const p of PROGRAMA_ORIGINAL) {
            if (p.hito) continue;
            expect([p.clave, p.critica ? "critica" : "holgura"]).toEqual([p.clave, dibujo[p.clave]]);
        }
        expect(PROGRAMA_ORIGINAL.find((p) => p.clave === "3.3")?.holgura).toBe(2);
        expect(PROGRAMA_ORIGINAL.filter((p) => p.holgura > 0).map((p) => p.clave)).toEqual(["3.3"]);
    });

    it("con el cimiento atrasado 3 días: las fechas del punto 4 de 7.2", () => {
        expect(RETRASO).toEqual({ clave: "2.2", dias: 3, motivo: "lluvia" });
        expect(fechasRehechas({ "2.2": 3 })).toEqual(CON_RETRASO);
        expect(fechasDe(DESPUES_DEL_RETRASO)).toEqual(CON_RETRASO);
    });

    it("FIN DE OBRA pasa al martes 6 de julio: 3 días de trabajo más (4 naturales, cruza un domingo)", () => {
        const antes = finDeObra(PROGRAMA_ORIGINAL);
        const despues = finDeObra(DESPUES_DEL_RETRASO);
        expect(fechaConDia(despues)).toBe("martes 6 de julio");
        expect(fecha(despues).getUTCDay()).toBe(2);
        expect(despues - antes).toBe(4);
        let deTrabajo = 0;
        for (let d = antes + 1; d <= despues; d += 1) if (laborable(d)) deTrabajo += 1;
        expect(deTrabajo).toBe(3);
        expect(diasDeTrabajoEntre(antes, despues)).toBe(3);
    });

    it("5 actividades movidas (como las cuenta Variación, sin el hito); 1.1, 1.2 y 2.1 no se mueven", () => {
        expect(actividadesMovidas(DESPUES_DEL_RETRASO)).toEqual(["2.2", "3.1", "3.2", "3.3", "3.4"]);
        for (const clave of ["1.1", "1.2", "2.1"]) {
            expect(fechasDe(DESPUES_DEL_RETRASO)[clave]).toBe(fechasDe(PROGRAMA_ORIGINAL)[clave]);
        }
    });

    it("la dala conserva sus 2 días de holgura; la ruta crítica es la misma cadena", () => {
        expect(DESPUES_DEL_RETRASO.find((p) => p.clave === "3.3")?.holgura).toBe(2);
        expect(DESPUES_DEL_RETRASO.map((p) => p.critica)).toEqual(PROGRAMA_ORIGINAL.map((p) => p.critica));
    });

    it("si la dala se atrasa 2 días la entrega no se mueve; con 3, se corre al sábado 3 de julio", () => {
        expect(finDeObra(programar(BARDA, { "3.3": 2 }))).toBe(finDeObra(PROGRAMA_ORIGINAL));
        expect(programar(BARDA, { "3.3": 2 }).find((p) => p.clave === "3.3")?.critica).toBe(true);
        expect(fechaConDia(finDeObra(programar(BARDA, { "3.3": 3 })))).toBe("sábado 3 de julio");
    });
});

/* ═══ 2. El Gantt de la app ═══ */

/** Las partidas de 7.2 y sus actividades; la app escribe su nombre en mayúsculas (calendar_generation_service.py:1621). */
const PARTIDAS_7_2: [clave: string, nombre: string, actividades: string[]][] = [
    ["1", "PRELIMINARES", ["1.1", "1.2"]],
    ["2", "CIMENTACIÓN", ["2.1", "2.2"]],
    ["3", "MUROS Y HERRERÍA", ["3.1", "3.2", "3.3", "3.4"]],
];

/** El orden de las filas en la app: cada partida y debajo sus actividades; el hito al final. */
const ORDEN_FILAS = [...PARTIDAS_7_2.flatMap(([clave, , actividades]) => [clave, ...actividades]), "M.FIN"];

/** Del inicio de su primera actividad al fin de la última, con los días rehechos aquí. */
function rangoDePartida(actividades: string[], dias: Record<string, [number, number]>): [number, number] {
    return [Math.min(...actividades.map((c) => dias[c][0])), Math.max(...actividades.map((c) => dias[c][1]))];
}

function fila(filas: readonly FilaGantt[], clave: string): FilaGantt {
    const encontrada = filas.find((f) => f.clave === clave);
    if (!encontrada) throw new Error(`No está la fila ${clave}`);
    return encontrada;
}

describe("el Gantt de la app: filas, partidas y regla", () => {
    it("las filas van como en la app: cada partida y debajo sus actividades; al final el hito", () => {
        for (const filas of [FILAS_DURACION, FILAS_ORIGINAL, FILAS_RETRASO]) {
            expect(filas.map((f) => f.clave)).toEqual(ORDEN_FILAS);
        }
        expect(PARTIDAS.map((p) => [p.clave, p.nombre])).toEqual(PARTIDAS_7_2.map(([clave, nombre]) => [clave, nombre]));
        expect(FILAS_DURACION.filter((f) => f.tipo === "partida").map((f) => [f.clave, f.nombre, f.actividades])).toEqual(
            PARTIDAS_7_2.map(([clave, nombre, actividades]) => [clave, nombre, actividades.length]),
        );
        // Las actividades y el hito, con el nombre, el dibujo y las fechas de la tabla 7.2.
        expect(
            FILAS_DURACION.filter((f) => f.tipo !== "partida").map((f) => [f.clave, f.nombre, f.tipo, rangoCorto(f.inicio, f.fin)]),
        ).toEqual(TABLA_7_2.map(([clave, nombre, , , , , , fechas, dibujo]) => [clave, nombre, dibujo, fechas]));
        // El original del bloque C es la misma copia congelada del bloque B.
        expect(FILAS_ORIGINAL).toEqual(FILAS_DURACION);
    });

    it("la barra de cada partida va del inicio de su primera actividad al fin de la última, también después del retraso", () => {
        const vistas: [readonly FilaGantt[], Record<string, [number, number]>][] = [
            [FILAS_DURACION, diasRehechos()],
            [FILAS_RETRASO, diasRehechos({ "2.2": 3 })],
        ];
        for (const [filas, dias] of vistas) {
            for (const [clave, , actividades] of PARTIDAS_7_2) {
                expect([clave, fila(filas, clave).inicio, fila(filas, clave).fin]).toEqual([clave, ...rangoDePartida(actividades, dias)]);
            }
        }
        const rangos = (filas: readonly FilaGantt[]) => PARTIDAS_7_2.map(([clave]) => rangoCorto(fila(filas, clave).inicio, fila(filas, clave).fin));
        expect(rangos(FILAS_DURACION)).toEqual(["lun 7 a vie 11 jun", "sáb 12 a jue 17 jun", "vie 18 jun a jue 1 jul"]);
        expect(rangos(FILAS_RETRASO)).toEqual(["lun 7 a vie 11 jun", "sáb 12 a lun 21 jun", "mar 22 jun a lun 5 jul"]);
        // La partida no lleva flecha, ni contorno del original, ni nada escrito en su barra.
        for (const f of [...FILAS_DURACION, ...FILAS_RETRASO].filter((x) => x.tipo === "partida")) {
            expect([f.clave, f.despuesDe, f.antes, f.etiqueta]).toEqual([f.clave, [], undefined, undefined]);
        }
    });

    it('la tabla: DUR, INICIO y FIN como los escribe la app ("4d", "08/06"); en la partida, los de lo que va debajo de ella, con el hito en la última', () => {
        const columnas = (filas: readonly FilaGantt[]) => filas.map((f) => `${f.clave} ${f.duracion} ${f.inicioTabla} ${f.finTabla}`);
        expect(columnas(FILAS_DURACION)).toEqual([
            "1 5d 07/06 11/06",
            "1.1 1d 07/06 07/06",
            "1.2 4d 08/06 11/06",
            "2 5d 12/06 17/06",
            "2.1 1d 12/06 12/06",
            "2.2 4d 14/06 17/06",
            "3 13d 18/06 02/07",
            "3.1 7d 18/06 25/06",
            "3.2 4d 26/06 30/06",
            "3.3 2d 26/06 28/06",
            "3.4 1d 01/07 01/07",
            "M.FIN 1d 02/07 02/07",
        ]);
        expect(columnas(FILAS_RETRASO)).toEqual([
            "1 5d 07/06 11/06",
            "1.1 1d 07/06 07/06",
            "1.2 4d 08/06 11/06",
            "2 8d 12/06 21/06",
            "2.1 1d 12/06 12/06",
            "2.2 7d 14/06 21/06",
            "3 13d 22/06 06/07",
            "3.1 7d 22/06 29/06",
            "3.2 4d 30/06 03/07",
            "3.3 2d 30/06 01/07",
            "3.4 1d 05/07 05/07",
            "M.FIN 1d 06/07 06/07",
        ]);
        // La partida, rehecha aquí. La tabla de la app junta todas las filas que van después de ella y antes de la
        // siguiente, sin ver su tipo (rangosDePartidas; "hitos incluidos", decisión de JC del 16-10): FIN DE OBRA va
        // al final y le toca a la última. DUR cuenta sus días de lunes a sábado.
        const ddmm = (d: number) =>
            `${String(fecha(d).getUTCDate()).padStart(2, "0")}/${String(fecha(d).getUTCMonth() + 1).padStart(2, "0")}`;
        const esPartida = (clave: string) => PARTIDAS_7_2.some(([p]) => p === clave);
        const vistas: [readonly FilaGantt[], Record<string, [number, number]>][] = [
            [FILAS_DURACION, diasRehechos()],
            [FILAS_RETRASO, diasRehechos({ "2.2": 3 })],
        ];
        for (const [filas, dias] of vistas) {
            for (const [clave] of PARTIDAS_7_2) {
                const desde = ORDEN_FILAS.indexOf(clave) + 1;
                const siguiente = ORDEN_FILAS.findIndex((c, i) => i >= desde && esPartida(c));
                const debajo = ORDEN_FILAS.slice(desde, siguiente === -1 ? ORDEN_FILAS.length : siguiente);
                const [a, b] = rangoDePartida(debajo, dias);
                let deTrabajo = 0;
                for (let d = a; d <= b; d += 1) if (laborable(d)) deTrabajo += 1;
                const f = fila(filas, clave);
                expect([clave, f.duracion, f.inicioTabla, f.finTabla]).toEqual([clave, `${deTrabajo}d`, ddmm(a), ddmm(b)]);
            }
        }
        // En la última partida la tabla llega al hito y la barra se queda en el fin de 3.4, como en la app.
        expect(ORDEN_FILAS.slice(ORDEN_FILAS.indexOf("3") + 1)).toEqual(["3.1", "3.2", "3.3", "3.4", "M.FIN"]);
        expect([fila(FILAS_DURACION, "3").finTabla, fechaTabla(fila(FILAS_DURACION, "3").fin)]).toEqual(["02/07", "01/07"]);
        expect(fechaTabla(-2)).toBe("05/06");
    });

    it("la regla: dos días antes de la primera actividad y tres después de la última, como la app; los meses sin año", () => {
        // El primer día es el sábado 5 de junio.
        expect(fecha(EJE_DURACION.desde).getUTCDay()).toBe(6);
        expect([EJE_DURACION.desde, EJE_DURACION.desde + EJE_DURACION.dias - 1]).toEqual([-2, finDeObra(PROGRAMA_ORIGINAL) + 3]);
        expect(EJE_DURACION.dias).toBe(31);
        expect(EJE_DURACION.meses).toEqual([
            { texto: "junio", desde: -2, dias: 26 },
            { texto: "julio", desde: 24, dias: 5 },
        ]);
        expect(EJE_DURACION.numeros.join(" ")).toBe(
            "05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 01 02 03 04 05",
        );
        expect(EJE_DURACION.domingos.map(corta)).toEqual(["dom 6 jun", "dom 13 jun", "dom 20 jun", "dom 27 jun", "dom 4 jul"]);
        // Bloque C: no cambia al conmutar y llega a tres días después del martes 6 de julio.
        expect([EJE_ORIGINAL_REAL.desde, EJE_ORIGINAL_REAL.desde + EJE_ORIGINAL_REAL.dias - 1]).toEqual([
            -2,
            finDeObra(DESPUES_DEL_RETRASO) + 3,
        ]);
        expect(EJE_ORIGINAL_REAL.dias).toBe(35);
        expect(EJE_ORIGINAL_REAL.meses.map((m) => [m.texto, m.dias])).toEqual([
            ["junio", 26],
            ["julio", 9],
        ]);
        expect(EJE_ORIGINAL_REAL.numeros[EJE_ORIGINAL_REAL.numeros.length - 1]).toBe("09");
    });
});

describe("el Gantt de la app: lo completado", () => {
    it("después del retraso, lo que terminó antes de que empezara el cimiento va al 100 % y en verde: 1.1, 1.2 y 2.1", () => {
        // Las que acaban antes de que empiece la retrasada, con los días rehechos aquí.
        const dias = diasRehechos({ [RETRASO.clave]: RETRASO.dias });
        const antesDelCimiento = TABLA_7_2.map(([clave]) => clave).filter((c) => c !== "M.FIN" && dias[c][1] < dias[RETRASO.clave][0]);
        expect(antesDelCimiento).toEqual(["1.1", "1.2", "2.1"]);
        expect([...TERMINADAS_AL_RETRASO]).toEqual(antesDelCimiento);
        const completadas = FILAS_RETRASO.filter((f) => f.tipo === "completada");
        expect(completadas.map((f) => [f.clave, f.avance, f.etiqueta])).toEqual(antesDelCimiento.map((c) => [c, 100, "100%"]));
        // Iban en la ruta crítica: la app las pinta en verde porque llegaron a 100 (getBarColor).
        expect(completadas.every((f) => f.critica)).toBe(true);
        // Las demás actividades no llevan avance y escriben su duración.
        for (const f of FILAS_RETRASO.filter((x) => x.tipo === "critica" || x.tipo === "holgura")) {
            expect([f.clave, f.avance, f.etiqueta]).toEqual([f.clave, 0, f.duracion]);
        }
    });

    it("en el programa original y en el borrador no hay nada completado ni avance", () => {
        for (const filas of [FILAS_DURACION, FILAS_ORIGINAL]) {
            expect(filas.filter((f) => f.tipo === "completada")).toEqual([]);
            expect(filas.filter((f) => f.avance > 0)).toEqual([]);
        }
    });

    it("el % de la partida es el de la app: el de sus actividades ponderado por su duración y redondeado (100, 13 y nada)", () => {
        const duracion = (clave: string) =>
            (TABLA_7_2.find(([c]) => c === clave)?.[5] ?? 0) + (clave === RETRASO.clave ? RETRASO.dias : 0);
        for (const [clave, , actividades] of PARTIDAS_7_2) {
            const pesos = actividades.reduce((suma, c) => suma + duracion(c), 0);
            const ganado = actividades.reduce((suma, c) => suma + (TERMINADAS_AL_RETRASO.includes(c) ? 100 * duracion(c) : 0), 0);
            expect([clave, fila(FILAS_RETRASO, clave).avance]).toEqual([clave, ganado > 0 ? Math.round(ganado / pesos) : 0]);
        }
        expect(PARTIDAS_7_2.map(([clave]) => fila(FILAS_RETRASO, clave).avance)).toEqual([100, 13, 0]);
    });

    it("la llamada del ejemplo", () => {
        expect(LLAMADA_TERMINADAS).toBe("Después del retraso, 1.1, 1.2 y 2.1 van en verde: ya estaban terminadas.");
    });
});

describe("el Gantt de la app: las flechas", () => {
    /** Las de la tabla 7.2: de cada una de las que van antes a la que sigue. */
    const DE_LA_TABLA = TABLA_7_2.flatMap(([clave, , , , , , despuesDe]) => despuesDe.map((antes) => `${antes} → ${clave}`));

    it("son las dependencias de la tabla 7.2, en las dos vistas; las partidas no llevan", () => {
        expect(DE_LA_TABLA).toEqual([
            "1.1 → 1.2",
            "1.2 → 2.1",
            "2.1 → 2.2",
            "2.2 → 3.1",
            "3.1 → 3.2",
            "3.1 → 3.3",
            "3.2 → 3.4",
            "3.3 → 3.4",
            "3.4 → M.FIN",
        ]);
        const partidas = PARTIDAS_7_2.map(([clave]) => clave);
        for (const filas of [FILAS_DURACION, FILAS_RETRASO]) {
            const flechas = flechasGantt(filas);
            expect(flechas.map((f) => `${f.de} → ${f.a}`)).toEqual(DE_LA_TABLA);
            expect(flechas.filter((f) => partidas.includes(f.de) || partidas.includes(f.a))).toEqual([]);
        }
    });

    it("cada flecha sale del fin de la que va antes y llega al inicio de la que sigue, hacia abajo y nunca hacia atrás", () => {
        for (const filas of [FILAS_DURACION, FILAS_RETRASO]) {
            for (const f of flechasGantt(filas)) {
                expect([filas[f.filaDe].clave, filas[f.filaA].clave]).toEqual([f.de, f.a]);
                expect([f.x0, f.x1]).toEqual([filas[f.filaDe].fin + 1, filas[f.filaA].inicio]);
                expect(f.filaDe).toBeLessThan(f.filaA);
                expect(f.x1).toBeGreaterThanOrEqual(f.x0);
            }
        }
        // Del cimiento al muro: después del retraso, la flecha se corre 4 días naturales (cruza un domingo).
        const antes = flechasGantt(FILAS_DURACION).find((f) => f.a === "3.1");
        const despues = flechasGantt(FILAS_RETRASO).find((f) => f.a === "3.1");
        expect([(despues?.x0 ?? NaN) - (antes?.x0 ?? NaN), (despues?.x1 ?? NaN) - (antes?.x1 ?? NaN)]).toEqual([4, 4]);
    });

    it("el trazo es la curva de Bézier de la app: los puntos de control a lo que sea mayor, el mínimo o el 30 % de la distancia", () => {
        expect(trazoFlecha(1, 57, 1, 95, 2)).toBe("M 1 57 C 3 57 -1 95 1 95");
        expect(trazoFlecha(0, 0, 10, 38, 1)).toBe("M 0 0 C 3 0 7 38 10 38");
        // Con tres decimales: el mismo texto en el servidor y en el navegador.
        expect(trazoFlecha(1, 0, 1, 46, 20 / (325 / 35))).toBe("M 1 0 C 3.154 0 -1.154 46 1 46");
    });
});

describe("el Gantt de la app: la lista para lectores de pantalla", () => {
    it("dice las fechas en palabras, qué va antes, lo terminado y dónde estaba en el original", () => {
        expect(fila(FILAS_RETRASO, "2.2").lectura).toBe(
            "2.2 Cimiento de mampostería: del lunes 14 al lunes 21 de junio, 7 días, ruta crítica. Va después de 2.1. En el programa original: del lunes 14 al jueves 17 de junio.",
        );
        expect(fila(FILAS_DURACION, "3.3").lectura).toBe(
            "3.3 Dala de cerramiento: del sábado 26 al lunes 28 de junio, 2 días, con 2 días de holgura. Va después de 3.1.",
        );
        expect(fila(FILAS_DURACION, "3.4").lectura).toBe(
            "3.4 Limpieza final y entrega: el jueves 1 de julio, 1 día, ruta crítica. Va después de 3.2 y 3.3.",
        );
        expect(fila(FILAS_RETRASO, "M.FIN").lectura).toBe(
            "FIN DE OBRA: hito, el martes 6 de julio. Va después de 3.4. En el programa original: el viernes 2 de julio.",
        );
        expect(fila(FILAS_RETRASO, "1.2").lectura).toBe(
            "1.2 Excavación de zanja a mano: del martes 8 al viernes 11 de junio, 4 días, completada. Va después de 1.1. No se movió.",
        );
        // La partida se lee como la escribe la tabla: la última llega al hito.
        expect(fila(FILAS_DURACION, "3").lectura).toBe(
            "Partida 3 MUROS Y HERRERÍA: 4 actividades, del viernes 18 de junio al viernes 2 de julio.",
        );
        expect(fila(FILAS_RETRASO, "3").lectura).toBe(
            "Partida 3 MUROS Y HERRERÍA: 4 actividades, del martes 22 de junio al martes 6 de julio. En el programa original: del viernes 18 de junio al viernes 2 de julio.",
        );
        expect(fila(FILAS_RETRASO, "2").lectura).toBe(
            "Partida 2 CIMENTACIÓN: 2 actividades, del sábado 12 al lunes 21 de junio, 13% de avance. En el programa original: del sábado 12 al jueves 17 de junio.",
        );
    });

    it("bloque C: el contorno del original solo en las actividades que se movieron, nunca en el hito ni en la partida", () => {
        expect(FILAS_RETRASO.filter((f) => f.antes).map((f) => f.clave)).toEqual(["2.2", "3.1", "3.2", "3.3", "3.4"]);
        const cimiento = fila(FILAS_RETRASO, "2.2");
        expect(cimiento.antes && rangoCorto(cimiento.antes.inicio, cimiento.antes.fin)).toBe("lun 14 a jue 17 jun");
        expect(FILAS_DURACION.filter((f) => f.antes)).toEqual([]);
        // Las fechas de las actividades después del retraso son las del punto 4 de 7.2.
        expect(
            FILAS_RETRASO.filter((f) => f.tipo !== "partida").map((f) => [f.clave, rangoCorto(f.inicio, f.fin)]),
        ).toEqual(TABLA_7_2.map(([clave]) => [clave, CON_RETRASO[clave]]));
    });
});

describe("el Gantt de la app: pie, leyenda y descripciones", () => {
    it("el pie de la app cuenta también el hito: 8 actividades y FIN DE OBRA son 9 filas que no son partida", () => {
        expect(PIE_GANTT).toEqual({
            borrador: "9 actividades · Borrador editable",
            aprobado: "9 actividades · Cronograma aprobado",
        });
        expect(FILAS_DURACION.filter((f) => f.tipo !== "partida")).toHaveLength(9);
    });

    it("los títulos de la tabla son los de la app y GanttApp los toma de calendar.ts", () => {
        // StagingGanttItemsTable.tsx:1937-1943 de la app, que los pasa a mayúsculas con su clase.
        expect([...COLUMNAS_GANTT]).toEqual(["Clave", "Tarea", "Dur", "Inicio", "Fin"]);
        const gantt = textoVisible(leer(GANTT_APP));
        const cabecera = gantt.slice(gantt.indexOf("function CabeceraTabla("), gantt.indexOf("function Regla("));
        expect(cabecera).toContain("= COLUMNAS_GANTT;");
        // Ningún título tecleado en la pieza.
        expect(cabecera.match(/>\s*(Clave|Tarea|Dur|Inicio|Fin)\s*</g) ?? []).toEqual([]);
    });

    it("la leyenda lleva los textos de la app", () => {
        expect([LEYENDA_GANTT.critica, LEYENDA_GANTT.holgura, LEYENDA_GANTT.partida, LEYENDA_GANTT.completada]).toEqual([
            "Ruta Crítica",
            "Con Holgura",
            "Resumen Partida",
            "Completada",
        ]);
    });

    it("lo que dicen las dos ventanas a los lectores de pantalla", () => {
        expect(GANTT_DURACION.descripcion).toBe(
            "El Gantt de la app con el ejemplo, una barda perimetral de 40 m: 3 partidas con 8 actividades y el hito FIN DE OBRA, del lunes 7 de junio al viernes 2 de julio. Cada flecha va de una actividad a la que sigue. Abajo, cada fila en palabras.",
        );
        expect(GANTT_ORIGINAL_REAL.descripcion).toBe(
            "El Gantt de la app con el programa original o con el cronograma real después del retraso, según lo que marque el conmutador. Después del retraso, lo ya terminado va en verde y el original queda detrás, en contorno, en lo que se movió. Abajo, cada fila en palabras.",
        );
    });
});

describe("el Gantt de la app: la paleta clara y las medidas del lienzo", () => {
    /** GANTT_CANVAS_PALETTE.light de la app (ganttTheme.ts:148-194, main ebe6848): los colores que usa la réplica. */
    const LIGHT = {
        canvasBg: "#F8F6F0",
        rowEven: "#F8F6F0",
        rowOdd: "#F4EFE6",
        domingoBg: "rgba(42,36,30,0.09)",
        domingoBorde: "rgba(42,36,30,0.18)",
        critical: "#DC2626",
        slack: "#3B82F6",
        completed: "#10B981",
        milestone: "#6B635A",
        summaryEdge: "#059669",
        summaryMid: "#10B981",
        summaryShadow: "rgba(5,150,105,0.25)",
        summaryPctText: "rgba(42,36,30,0.75)",
        rulerBg: "#F4EFE6",
        rulerBorder: "rgba(42,36,30,0.12)",
        rulerText: "#706860",
        rulerDomingoBg: "rgba(42,36,30,0.08)",
        rulerTextDomingo: "rgba(42,36,30,0.9)",
        rulerMonthText: "#6B635A",
        barLabelColor: "rgba(42,36,30,0.9)",
        barLabelStrongColor: "#2A241E",
        depLine: "rgba(42,36,30,0.22)",
        depArrow: "rgba(42,36,30,0.45)",
        depLineActive: "rgba(42,36,30,0.6)",
    };

    it("el claro es el de la app, color por color", () => {
        expect(PALETA_GANTT.claro).toEqual({
            fondo: LIGHT.canvasBg,
            filaPar: LIGHT.rowEven,
            filaNon: LIGHT.rowOdd,
            domingo: LIGHT.domingoBg,
            domingoBorde: LIGHT.domingoBorde,
            critica: LIGHT.critical,
            holgura: LIGHT.slack,
            completada: LIGHT.completed,
            hito: LIGHT.milestone,
            partidaOrilla: LIGHT.summaryEdge,
            partidaCentro: LIGHT.summaryMid,
            partidaSombra: LIGHT.summaryShadow,
            partidaAvance: LIGHT.summaryPctText,
            regla: LIGHT.rulerBg,
            reglaBorde: LIGHT.rulerBorder,
            reglaTexto: LIGHT.rulerText,
            reglaDomingo: LIGHT.rulerDomingoBg,
            reglaTextoDomingo: LIGHT.rulerTextDomingo,
            reglaMes: LIGHT.rulerMonthText,
            rotulo: LIGHT.barLabelColor,
            rotuloFuerte: LIGHT.barLabelStrongColor,
            flecha: LIGHT.depLine,
            puntaFlecha: LIGHT.depArrow,
            // El contorno del original es de esta página: va en el tono de la flecha activa.
            contorno: LIGHT.depLineActive,
        });
        // El oscuro trae las mismas entradas.
        expect(Object.keys(PALETA_GANTT.oscuro).sort()).toEqual(Object.keys(PALETA_GANTT.claro).sort());
    });

    it("las transparencias y las medidas son las del lienzo y la tabla de la app", () => {
        // GanttCanvas.tsx:533, :552, :577 y :432.
        expect(ALFA_BARRA).toEqual({ relleno: 0.3, avance: 0.6, terminada: 0.75, bordeCritica: 0.9, borde: 0.5, partidaConAvance: 0.35 });
        // StagingGanttItemsTable.tsx:136-137 y GanttCanvas.tsx:150-152, :524, :435, :964 y :930.
        expect(MEDIDAS_GANTT).toEqual({
            fila: 38,
            regla: 44,
            barra: 20,
            partida: 9,
            hito: 12,
            radioBarra: 5,
            radioPartida: 3,
            punta: 4,
            controlFlecha: 20,
        });
    });

    it("GanttApp.tsx dibuja con esas medidas", () => {
        const gantt = textoVisible(leer(GANTT_APP));
        // Fila de 38 desde md y regla de 44 (h-11).
        expect(gantt).toContain(`md:h-[${MEDIDAS_GANTT.fila}px]`);
        expect(gantt).toContain('className="relative h-11 min-w-0 flex-1"');
        // Barra de 20 (h-5), partida de 9 y rombo de 12 (h-3), cada uno centrado en su pista.
        expect(gantt).toContain('className="absolute top-1/2 -mt-2.5 h-5 overflow-hidden border"');
        expect(gantt).toContain('className="absolute top-1/2 -mt-[4.5px] h-[9px]"');
        expect(gantt).toContain('className="block h-3 w-3 shrink-0 rotate-45"');
        // La punta de flecha, de 8 por 8.
        expect(gantt).toContain('viewBox="0 0 8 8"');
    });
});

/* ═══ 3. Los textos ═══ */

/** La cuenta escrita en una línea, con sus rótulos. */
function enTexto(terminos: TerminoCuenta[]): string {
    return terminos
        .map((t) => [t.signo, t.unidad ? `${t.valor} ${t.unidad}` : t.valor, t.rotulo].filter(Boolean).join(" "))
        .join(" ");
}

describe("bloque A: la ventana Configurar cronograma", () => {
    it("lleva los textos literales de la app", () => {
        const c = CONFIGURAR_CRONOGRAMA;
        expect([c.titulo, c.subtitulo]).toEqual(["Configurar cronograma", "Personaliza cómo se construirá tu obra"]);
        expect([c.fechas.titulo, c.fechas.inicio]).toEqual(["Fechas de la obra", "Inicio de obra"]);
        expect(c.horario.titulo).toBe("Horario de trabajo");
        expect(c.horario.opciones.map((o) => o.texto)).toEqual([
            "Lunes a sábado · 8 h",
            "Lunes a viernes · 8 h",
            "Doble turno · 16 h",
            "Personalizado",
        ]);
        expect(c.horario.opciones.filter((o) => o.marcada).map((o) => o.texto)).toEqual(["Lunes a sábado · 8 h"]);
        expect(c.horario.restricciones).toEqual({
            titulo: "Obra con restricciones urbanas",
            texto: "Limita horarios de acarreo y colado. Penaliza el tiempo de estructura y cimentación.",
        });
        expect(c.descansos.titulo).toBe("Días que no se trabaja");
        expect(c.descansos.festivos).toBe("Descansar los días festivos oficiales");
        expect(c.descansos.costumbre.titulo).toBe("De costumbre en obra");
        expect(c.descansos.propios).toEqual({
            titulo: "Días propios de la obra",
            ejemplo: "Por ejemplo la feria del pueblo o un paro.",
            agregar: "Agregar día",
        });
        expect(c.botones).toEqual({ cancelar: "Cancelar", generar: "Generar Cronograma" });
    });

    it('el resumen del horario es la cuenta de la app: "Trabajará 48 horas por semana, 6 días."', () => {
        expect([...HORAS_LUNES_A_SABADO]).toEqual([8, 8, 8, 8, 8, 8, 0]);
        expect(resumenHorario(HORAS_LUNES_A_SABADO)).toBe("Trabajará 48 horas por semana, 6 días.");
        expect(CONFIGURAR_CRONOGRAMA.horario.resumen).toBe("Trabajará 48 horas por semana, 6 días.");
        // El mismo horario con el que se cuentan las fechas: de lunes a sábado.
        expect([0, 1, 2, 3, 4, 5, 6].map((d) => calendario.seTrabaja(d))).toEqual([true, true, true, true, true, true, false]);
    });

    it("la fecha de inicio va sin año y «De costumbre en obra» trae los siete días que la app lista para el periodo", () => {
        expect(CONFIGURAR_CRONOGRAMA.fechas.valorInicio).toBe("lunes 7 de junio");
        // La Pascua, con el algoritmo del servidor: 28 de marzo de 2027 y 16 de abril de 2028.
        expect([pascua(2027), pascua(2028)]).toEqual([Date.UTC(2027, 2, 28), Date.UTC(2028, 3, 16)]);
        // Sin fecha de entrega, la app pide los del inicio a 365 días después (CalendarOptionsModal.tsx:116-118):
        // hasta el 6 de junio de 2028. El servidor junta los de cada año del periodo, deja los que caen dentro
        // y los ordena por fecha (routers/calendario_obra.py:58-62). La réplica los escribe sin año.
        const hasta = INICIO + 365 * DIA_MS;
        expect(hasta).toBe(Date.UTC(2028, 5, 6));
        const delPeriodo = [...costumbreDe(2027), ...costumbreDe(2028)]
            .filter(([t]) => t >= INICIO && t <= hasta)
            .sort(([a], [b]) => a - b)
            .map(([t, nombre]) => ({ fecha: `${new Date(t).getUTCDate()} ${MESES[new Date(t).getUTCMonth()]}`, nombre }));
        expect(delPeriodo.map((d) => `${d.fecha} · ${d.nombre}`)).toEqual([
            "2 nov · Día de Muertos",
            "12 dic · Día de la Virgen de Guadalupe",
            "24 dic · Nochebuena",
            "31 dic · Fin de año",
            "13 abr · Jueves Santo",
            "14 abr · Viernes Santo",
            "3 may · Día de la Santa Cruz",
        ]);
        expect(CONFIGURAR_CRONOGRAMA.descansos.costumbre.dias).toEqual(delPeriodo);
    });

    it("las tres frases de al lado", () => {
        expect(FRASES_PREGUNTAS.map((f) => `${f.titulo}: ${f.texto}`)).toEqual([
            "Tu fecha de arranque: de ella salen todas las demás.",
            "Tus días y tus horas: el cronograma se arma contando solo tus días de trabajo. Si trabajas doble turno, lo dices aquí.",
            "Tus descansos: los festivos oficiales y los días propios de tu obra.",
        ]);
    });

    it("cabecera", () => {
        expect(CABECERA_PREGUNTAS).toEqual({
            etiqueta: "Antes de empezar",
            titulo: { texto: "Primero te pregunta cómo trabajas.", destacado: "cómo trabajas." },
            bajada: "Tu fecha de arranque, tus días y tus horas. Con eso y tu catálogo aprobado arma el cronograma.",
        });
    });
});

describe("bloque B: de tus cantidades a tus días", () => {
    it("las dos cuentas", () => {
        expect(FICHAS_DURACION.map((f) => f.actividad)).toEqual(["3.1 Muro de block de 15 cm", "1.2 Excavación de zanja a mano"]);
        expect(FICHAS_DURACION.map((f) => enTexto(f.terminos))).toEqual([
            "84 m² de muro ÷ 12 m² por jornada = 7 días",
            "16 m³ de excavación ÷ 4 m³ por jornada = 4 días",
        ]);
    });

    it("cabecera, llamadas y nota", () => {
        expect(CABECERA_DURACION.etiqueta).toBe("Cómo saca la duración");
        expect(CABECERA_DURACION.titulo).toEqual({ texto: "De tus cantidades a tus días.", destacado: "tus días." });
        expect(CABECERA_DURACION.bajada).toBe(
            "Cuando reconoce el trabajo, BitacorIA calcula cuántos días lleva cada actividad con la cantidad de tu catálogo y un rendimiento de referencia. Donde no tiene un rendimiento confiable, la IA propone la duración y tú la ajustas.",
        );
        // Las dos de antes y dos para lo nuevo del Gantt: las barras verdes de las partidas y las flechas.
        expect(LLAMADAS_DURACION.map((l) => [l.tipo, l.texto])).toEqual([
            ["critica", "Las barras rojas son la ruta crítica: si una se atrasa, se atrasa la obra."],
            ["holgura", "La dala tiene 2 días de holgura."],
            ["partida", "Las barras verdes delgadas son las partidas: van de su primera a su última actividad."],
            ["flecha", "Cada flecha va del fin de una actividad al inicio de la que sigue."],
        ]);
        // "en computadora las ajustas": en el teléfono la tabla no trae la duración (StagingGanttItemsTable.tsx:2069 de la app).
        expect(NOTA_DURACION).toBe(
            "Ejemplo: barda perimetral de 40 m. Números de ejemplo. En la app revisas todas las duraciones del borrador, y en computadora las ajustas.",
        );
    });
});

describe("bloque C: el original y el real", () => {
    it("la conversación, en su orden real, con los textos de la app", () => {
        expect(MENSAJE_RETRASO).toBe("el cimiento se retrasó 3 días por lluvia");
        // capture_flow.py:3792-3795 del servidor.
        expect(RESPUESTA_RETRASO).toBe(
            "Confirmo: 2.2 Cimiento de mampostería se retrasó 3 días por lluvia. ¿Recorro las tareas que dependen de ella y actualizo el Gantt?",
        );
        // ChatMessage.tsx:105-119 de la app.
        expect(TARJETA_RETRASO.titulo).toBe("¿Confirmo el retraso?");
        expect(TARJETA_RETRASO.subtitulo).toBe(
            "Recorre 2.2 Cimiento de mampostería 3 días por lluvia y recalcula las tareas que dependen de ella en el Gantt.",
        );
        expect(TARJETA_RETRASO.botones?.map((b) => [b.texto, b.detalle, b.principal ?? false, b.insignia, b.peligro ?? false])).toEqual([
            ["Confirmar", "Recorre el cronograma +3 días", true, "RECOMENDADA", false],
            ["Denegar", "No se mueve nada.", false, undefined, true],
        ]);
        // La propuesta no trae cuántas actividades ni fechas (plan 7.2).
        expect(TARJETA_RETRASO.renglones).toBeUndefined();
        expect(TARJETA_RETRASO.opciones).toBeUndefined();
    });

    it("lo que se lee en Variación sale de las cuentas, con los textos de su panel", () => {
        // VarianceControlRoom.tsx:615, :1094, :1077-1078 y :254 de la app.
        expect(VARIACION).toEqual({
            titulo: "Control de Variación",
            tarjeta: "Ruta crítica",
            entrega: "La entrega pasó del 2 de julio al 6 de julio: 3 días de trabajo más.",
            movidas: "Plan reprogramado: 5 actividades movidas",
            descripcion: "El panel Control de Variación de la app, con dos de sus renglones después del sí.",
        });
    });

    it("el conmutador: sus dos posiciones y lo que anuncia", () => {
        expect(CONMUTADOR.opciones.map((o) => o.texto)).toEqual(["Programa original", "Después del retraso"]);
        expect(CONMUTADOR.estado.original).toBe("Programa original. FIN DE OBRA: viernes 2 de julio.");
        expect(CONMUTADOR.estado.retraso).toBe(
            "Después del retraso. FIN DE OBRA: martes 6 de julio, 3 días de trabajo más. Se movieron 5 actividades; 1.1, 1.2 y 2.1 se quedan donde estaban.",
        );
    });

    it("cabecera, frase, llamada, tarjeta y nota", () => {
        expect(CABECERA_ORIGINAL.etiqueta).toBe("Original y real");
        // Un salto después de «El original se queda.» (whitespace-pre-line en su cabecera), como el bloque B de Smart Log.
        expect(CABECERA_ORIGINAL.titulo).toEqual({
            texto: "El original se queda.\nEl real se mueve con\u00A0la\u00A0obra.",
            destacado: "se mueve con\u00A0la\u00A0obra.",
        });
        expect(textoVisible(leer(CALENDAR_COMO_FUNCIONA))).toContain(
            '<CabeceraBloque acento={A} nivel="h3" {...CABECERA_ORIGINAL} className="[&_h3]:whitespace-pre-line lg:max-w-3xl" />',
        );
        // Solo el primer cronograma aprobado se guarda como programa original (StagingGanttItemsTable.tsx:2569-2572 de la app).
        expect(CABECERA_ORIGINAL.bajada).toBe(
            "Al aprobar tu primer cronograma, BitacorIA guarda una copia congelada: el programa original. El cronograma real se sigue moviendo con la obra; cuando quieras ves los dos encimados y cuántos días de trabajo se corrió la entrega.",
        );
        expect(FRASE_RETRASO).toBe(
            "Cuando la obra se atrasa, BitacorIA no decide por ti: te propone recorrer las actividades que siguen y solo lo hace con tu sí. Después te dice cuántas movió, y en Variación ves la nueva fecha de entrega.",
        );
        expect(LLAMADA_DALA).toBe("La dala tenía 2 días de holgura: si la que se atrasa 2 días es ella, la entrega no se mueve.");
        // La primera opción mueve también lo que depende de lo que estaba en curso (dia_sin_trabajo.py:1515 del servidor).
        expect(TARJETA_DIA_SIN_TRABAJO).toEqual({
            titulo: "Si un día no se trabajó",
            texto: "Te enseña cuántas actividades se recorren y en qué fecha terminaría la obra, y te da a elegir: lo que estaba en curso y lo que depende de ello, todo lo pendiente o nada.",
        });
        expect(NOTA_ORIGINAL).toBe(
            "Solo el dueño o un administrador puede guardar una versión nueva del original, con su motivo. La anterior queda en el historial.",
        );
    });
});

describe("bloque D: cómo lo cambias", () => {
    it("las dos columnas, la nota y la franja", () => {
        expect(CABECERA_CAMBIOS).toEqual({
            etiqueta: "Cómo lo cambias",
            // «Por el chat» va junto (espacios duros): a 768 px ya no se parte.
            titulo: { texto: "A mano en borrador. Por\u00A0el\u00A0chat cuando ya está en obra.", destacado: "Por\u00A0el\u00A0chat" },
        });
        // "En computadora": en el teléfono la tabla no trae duración, inicio ni fin (StagingGanttItemsTable.tsx:2069 de la app).
        expect(COLUMNAS_CAMBIOS).toEqual([
            {
                titulo: "En borrador",
                texto: "En computadora, cambias duración, inicio y fin en la tabla, arrastras las barras, mueves una partida completa y decides qué va antes y qué va después. Cada vez que mueves una fecha, la ruta crítica se vuelve a calcular y se pinta en rojo.",
            },
            {
                titulo: "Ya aprobado",
                texto: "Los cambios de fechas se piden al chat y nada se mueve sin tu sí. El avance que confirmas en la bitácora queda anotado en su actividad.",
            },
        ]);
        // El plan gratis trae 2 consultas de prueba en total; un avance con fotos sí cuenta (piloto.flags.env:401-405 del servidor).
        expect(NOTA_CAMBIOS).toBe(
            "Pedirle cambios al chat usa las consultas de tu plan; el plan gratis trae 2 de prueba. Registrar avance con botones o con tus palabras y reportar un retraso no gastan consultas.",
        );
        expect(FRANJA_AVANCE).toBe("Una sola cuenta de avance: la misma en el cronograma, en el chat y en el reporte con IA.");
        expect(NOTA_REPORTE_IA).toBe("El reporte con IA viene en los planes de pago.");
    });

    it("la franja y su nota dicen lo mismo que las que cierran Smart BIM", () => {
        expect(FRANJA_AVANCE).toBe(FRANJA_UNA_CUENTA);
        expect(NOTA_REPORTE_IA).toBe(NOTA_REPORTE_IA_BIM);
    });

    it("debajo de la franja va la nota de que el reporte con IA es de pago", () => {
        const bloques = textoVisible(leer(CALENDAR_COMO_FUNCIONA)).replace(/\s+/g, " ");
        const franja = bloques.indexOf("{FRANJA_AVANCE}");
        expect(franja).toBeGreaterThan(-1);
        expect(bloques.indexOf("{NOTA_REPORTE_IA}")).toBeGreaterThan(franja);
        expect(bloques).toMatch(/<Nota acento=\{A\}[^>]*> \{NOTA_REPORTE_IA\} <\/Nota>/);
    });
});

/* ═══ 4. Candados de la página ═══ */

const ARCHIVOS_CALENDAR = [
    "src/lib/comoFunciona/calendar.ts",
    "src/components/ui/CronogramaSection.tsx",
    CALENDAR_COMO_FUNCIONA,
    GANTT_APP,
    PALETA_GANTT_TS,
    "src/components/ui/como-funciona/piezas/ConfigurarCronograma.tsx",
    "src/components/ui/como-funciona/piezas/MensajeChat.tsx",
];

/** Todos los textos que exporta calendar.ts, recorriendo objetos y listas. */
function textosDe(valor: unknown, vistos = new Set<unknown>()): string[] {
    if (typeof valor === "string") return [valor];
    if (valor === null || typeof valor !== "object" || vistos.has(valor)) return [];
    vistos.add(valor);
    return Object.values(valor as Record<string, unknown>).flatMap((hijo) => textosDe(hijo, vistos));
}

describe("candados de Smart Calendar", () => {
    it("ningún texto lleva año: las fechas del ejemplo van sin 2027", () => {
        const conAnio = textosDe(calendario).filter((t) => /20\d\d/.test(t));
        expect(conAnio).toEqual([]);
    });

    it('no se dibujan "Fecha de entrega" ni "Simular", ni se dice que pregunta cuadrillas', () => {
        for (const ruta of ARCHIVOS_CALENDAR) {
            const visible = textoVisible(leer(ruta));
            // "Fecha de entrega" con mayúscula es el campo de la ventana; "la nueva fecha de entrega" de
            // Variación (FRASE_RETRASO) sí va.
            const hallado = [
                ...(visible.includes("Fecha de entrega") ? ["Fecha de entrega"] : []),
                ...["simular", "cuadrilla"].filter((f) => visible.toLowerCase().includes(f)),
            ];
            expect({ ruta, hallado }).toEqual({ ruta, hallado: [] });
        }
    });

    it('el Gantt no tiene línea de "hoy"', () => {
        for (const ruta of [GANTT_APP, PALETA_GANTT_TS]) {
            expect({ ruta, hoy: textoVisible(leer(ruta)).toLowerCase().includes("hoy") }).toEqual({ ruta, hoy: false });
        }
    });

    it("el conmutador es el único control: un botón con aria-pressed, 44 px y su región aria-live", () => {
        const bloques = textoVisible(leer(CALENDAR_COMO_FUNCIONA));
        expect(bloques.match(/<button\b/g) ?? []).toHaveLength(1);
        expect(bloques).toContain("aria-pressed={activa}");
        expect(bloques).toContain("min-h-[44px]");
        expect(bloques).toContain('aria-live="polite"');
    });

    it("los dos Gantt van en una VentanaApp con el tema de las réplicas; el conmutador va fuera de la ventana", () => {
        const bloques = textoVisible(leer(CALENDAR_COMO_FUNCIONA)).replace(/\s+/g, " ");
        expect(bloques).toContain("<VentanaApp tema={TEMA_REPLICAS} descripcion={GANTT_DURACION.descripcion} sinRelleno>");
        expect(bloques).toContain('<VentanaApp className="mt-5" tema={TEMA_REPLICAS} descripcion={GANTT_ORIGINAL_REAL.descripcion} sinRelleno>');
        expect(bloques.match(/<GanttApp\b/g) ?? []).toHaveLength(2);
        // El conmutador va antes de la ventana del bloque C y no adentro de ella.
        const conmutador = bloques.indexOf("<Conmutador vista={vista} alCambiar={setVista} />");
        const ventana = bloques.indexOf("descripcion={GANTT_ORIGINAL_REAL.descripcion}");
        expect(conmutador).toBeGreaterThan(-1);
        expect(ventana).toBeGreaterThan(conmutador);
        expect(bloques.slice(ventana, bloques.indexOf("</VentanaApp>", ventana))).not.toContain("<Conmutador");
        // MiniGantt, el de antes, ya no está.
        expect(existsSync(resolve(RAIZ, "src/components/ui/como-funciona/piezas/MiniGantt.tsx"))).toBe(false);
        expect(bloques).not.toContain("MiniGantt");
    });

    it("el código guarda el alto de la línea de estado, de cada fila y del pie", () => {
        // Solo revisa el código: que las barras no salten al conmutar se mide en el navegador.
        const bloques = textoVisible(leer(CALENDAR_COMO_FUNCIONA));
        // La línea de estado guarda el alto de sus dos textos: copias invisibles en la misma celda de la rejilla.
        expect(bloques).toContain("{CONMUTADOR.estado[opcion.id]}");
        expect(bloques).toContain('className="invisible col-start-1 row-start-1"');
        expect(bloques).toContain('role="status"');
        // El pie, abajo, guarda el lugar de «Completada» y «Programa original» mientras se ve el original.
        expect(bloques).toContain('leyendaOculta={vista === "original" ? ["completada", "original"] : []}');
        const gantt = textoVisible(leer(GANTT_APP));
        expect(gantt).toContain("leyendaOculta.includes(entrada)");
        // Cada fila mide lo mismo en las dos vistas: alto fijo (en el teléfono, 20 del renglón y 26 de la pista)
        // y el renglón en una sola línea, que se corta con puntos suspensivos si no cabe.
        const [, alto, renglon, centro] = (/FILA_TELEFONO = \{ alto: (\d+), renglon: (\d+), centro: (\d+) \}/.exec(gantt) ?? []).map(Number);
        expect([alto, renglon, centro]).toEqual([20 + 26, 20, 20 + 26 / 2]);
        expect(gantt).toContain(`const ALTO_FILA = "h-[${alto}px] md:h-[${MEDIDAS_GANTT.fila}px]";`);
        expect(gantt).toContain('className="relative flex h-5 items-center gap-1.5 px-3 md:hidden"');
        expect(gantt).toContain('className="relative h-[26px] md:h-full"');
        expect(gantt).toContain("min-w-0 truncate");
        // Las barras se recorren de lado con `layout`; lo demás que cambia al conmutar solo se apaga y se prende.
        expect(gantt.match(/<motion\.span\s+layout\s/g) ?? []).toHaveLength(1);
        expect(gantt.match(/initial=\{\{[^}]*\}\}/g)).toEqual(["initial={{ opacity: 0 }}", "initial={{ opacity: 0 }}"]);
        expect(gantt).not.toMatch(/scaleX|animateMotion|layoutId/);
    });

    it("los domingos se pintan una sola vez, en una capa absoluta detrás de las filas y encima de su cebra", () => {
        const gantt = textoVisible(leer(GANTT_APP));
        // La capa no ocupa lugar; desde md, solo en la columna de la línea de tiempo.
        expect(gantt).toMatch(/const CAPA_DE_LA_LINEA = "absolute inset-y-0 left-0 right-0 md:left-\[\d+px\] lg:left-\[\d+px\]";/);
        // La capa va ANTES de las filas: si fuera después, se pintaría encima de los nombres y las barras.
        const capa = gantt.indexOf("${CAPA_DE_LA_LINEA}");
        const lasFilas = gantt.indexOf("<Fila key={fila.clave}");
        expect(capa).toBeGreaterThan(-1);
        expect(lasFilas).toBeGreaterThan(capa);
        // Adentro van los domingos, una vez, y las flechas (la del teléfono y la de la tabla).
        const enLaCapa = gantt.slice(capa, lasFilas);
        expect(enLaCapa.match(/eje\.domingos\.map\(/g) ?? []).toHaveLength(1);
        expect(enLaCapa.match(/<Flechas\b/g) ?? []).toHaveLength(2);
        // La fila no va posicionada: su cebra queda debajo de la capa. Lo de adentro (relative) queda encima.
        const fuenteFila = gantt.slice(gantt.indexOf("function Fila("), gantt.indexOf("function Pista("));
        expect(fuenteFila).toContain("<div className={`${ALTO_FILA} ${REJILLA}`} style={{ background: par ? p.filaPar : p.filaNon }}>");
        // La pista de cada fila no pinta domingos: salían como cuadritos sueltos, una cuadrícula.
        const pista = gantt.slice(gantt.indexOf("function Pista("), gantt.indexOf("function BarraActividad("));
        expect(pista).not.toContain("eje.domingos");
        // Fuera de la capa, el domingo solo sale en la regla: su celda.
        const regla = gantt.slice(gantt.indexOf("function Regla("), gantt.indexOf("function Flechas("));
        expect(gantt.match(/eje\.domingos\.map\(/g) ?? []).toHaveLength(2);
        expect(regla.match(/eje\.domingos\.map\(/g) ?? []).toHaveLength(1);
    });

    it("las flechas: un SVG que se estira solo de lado sin cambiar el grosor del trazo, y las puntas aparte, en px", () => {
        const gantt = textoVisible(leer(GANTT_APP));
        const flechas = gantt.slice(gantt.indexOf("function Flechas("), gantt.indexOf("function Aparece("));
        expect(flechas).toContain('preserveAspectRatio="none"');
        expect(flechas).toContain('vectorEffect="non-scaling-stroke"');
        expect(flechas).toContain("trazoFlecha(");
        // La punta no va en ese SVG (se deformaría): va en la pista de la que sigue, de 8 por 8 px.
        expect(flechas).not.toContain("<polygon");
        const pista = gantt.slice(gantt.indexOf("function Pista("), gantt.indexOf("function BarraActividad("));
        expect(pista).toContain('viewBox="0 0 8 8"');
        expect(pista).toContain("fila.despuesDe.map(");
        // El rombo de FIN DE OBRA se pinta después de la punta que le llega: queda encima cuando su día es más
        // angosto que él (en el teléfono la punta se le metía hasta 4 px).
        expect(pista.indexOf("rotate-45")).toBeGreaterThan(pista.indexOf('viewBox="0 0 8 8"'));
    });

    it("la tabla mide en sus clases lo que dice ANCHO_TABLA, y su columna TAREA deja lugar al nombre más largo", () => {
        const gantt = textoVisible(leer(GANTT_APP));
        const [, md, lg] = /ANCHO_TABLA = \{ md: (\d+), lg: (\d+) \}/.exec(gantt) ?? [];
        expect(gantt).toContain(`"md:grid md:grid-cols-[${md}px_minmax(0,1fr)] lg:grid-cols-[${lg}px_minmax(0,1fr)]"`);
        expect(gantt).toContain(`md:left-[${md}px] lg:left-[${lg}px]";`);
        // TAREA es lo que queda de la tabla: menos las columnas fijas, 4 px entre columnas, 8 de cada lado y el
        // borde derecho de la fila, de 1 px.
        const [, enMd, enLg] = /COLUMNAS_TABLA = "md:grid-cols-\[([^\]]+)\] lg:grid-cols-\[([^\]]+)\]"/.exec(gantt) ?? [];
        const tarea = (ancho: number, plantilla: string) => {
            const pistas = plantilla.split("_");
            const fijas = pistas.filter((p) => p.endsWith("px")).reduce((suma, p) => suma + parseFloat(p), 0);
            return ancho - fijas - 4 * (pistas.length - 1) - 16 - 1;
        };
        // «Excavación de zanja a mano», el más largo, mide 155.1 px en Kumbh Sans a 12 px; lleva 12 de sangría.
        expect(tarea(Number(md), enMd)).toBeGreaterThanOrEqual(168);
        expect(tarea(Number(lg), enLg)).toBeGreaterThanOrEqual(168);
    });

    it("las réplicas no tienen controles: sin botones, sin tabIndex, sin cursor de mano ni hover", () => {
        const comoFunciona = textoVisible(leer(CALENDAR_COMO_FUNCIONA));
        // La ventana Control de Variación se dibuja en CalendarComoFunciona, junto al conmutador (que sí es control).
        const variacion = comoFunciona.slice(comoFunciona.indexOf("function LineasVariacion("), comoFunciona.indexOf("function Conmutador("));
        expect(variacion.length).toBeGreaterThan(0);
        const fuentes: [string, string][] = [
            [GANTT_APP, textoVisible(leer(GANTT_APP))],
            ["src/components/ui/como-funciona/piezas/ConfigurarCronograma.tsx", textoVisible(leer("src/components/ui/como-funciona/piezas/ConfigurarCronograma.tsx"))],
            ["src/components/ui/como-funciona/piezas/MensajeChat.tsx", textoVisible(leer("src/components/ui/como-funciona/piezas/MensajeChat.tsx"))],
            ["LineasVariacion (CalendarComoFunciona.tsx)", variacion],
        ];
        for (const [ruta, visible] of fuentes) {
            expect({ ruta, controles: ["<button", "tabIndex", "cursor-pointer", "hover:", "onClick", "href="].filter((f) => visible.includes(f)) }).toEqual({
                ruta,
                controles: [],
            });
        }
    });

    it("sin h1 (el único es el oculto de page.tsx); en lo nuevo, letra de 12 px o más y opacidades que generan CSS", () => {
        for (const ruta of ARCHIVOS_CALENDAR.filter((r) => r.endsWith(".tsx"))) {
            const visible = textoVisible(leer(ruta));
            expect({ ruta, h1: visible.includes("<h1") }).toEqual({ ruta, h1: false });
            // La cabecera de la sección se queda con su formato (etiqueta de 11 px y text-white/92): solo lo nuevo.
            if (ruta.endsWith("CronogramaSection.tsx")) continue;
            const chicas = (visible.match(/text-\[(\d+(?:\.\d+)?)px\]/g) ?? []).filter((c) => parseFloat(c.slice(6)) < 12);
            expect({ ruta, chicas }).toEqual({ ruta, chicas: [] });
            // white/92, /78, /58 o /38 no generan CSS: múltiplos de 5 o corchetes.
            const opacidades = (visible.match(/white\/\d+/g) ?? []).filter((o) => Number(o.slice(6)) % 5 !== 0);
            expect({ ruta, opacidades }).toEqual({ ruta, opacidades: [] });
        }
    });

    it("los textos de arriba de la sección: la bajada nueva y «Borrador antes de aprobar»; se fueron Staging, Commit y los escenarios", () => {
        const seccion = textoVisible(leer("src/components/ui/CronogramaSection.tsx"));
        expect(seccion).toContain("Lo ajustas a mano en borrador y desde el chat cuando ya está en obra.");
        expect(seccion).toContain("Cuando reportas un retraso, te propone recorrer lo que sigue y lo aplica solo con tu sí.");
        expect(seccion).toContain('title: "Borrador antes de aprobar"');
        expect(seccion).toContain(
            "Revisa y ajusta tu cronograma en borrador. Al aprobarlo pasa a la obra y, si la obra todavía no tiene programa original, se guarda como tal: el plan contra el que se miden los retrasos.",
        );
        // Las otras dos ventajas se quedan.
        expect(seccion).toContain('title: "Bitácora y cronograma conectados"');
        expect(seccion).toContain('title: "Visualización clara"');
        for (const vieja of ["Staging", "Commit", "escenarios", "Ver siguiente módulo", "te propone cómo ajustarse"]) {
            expect(seccion).not.toContain(vieja);
        }
        // Los bloques nuevos van después de las ventajas.
        expect(seccion.indexOf("<CalendarComoFunciona />")).toBeGreaterThan(seccion.indexOf("FEATURES.map"));
    });
});
