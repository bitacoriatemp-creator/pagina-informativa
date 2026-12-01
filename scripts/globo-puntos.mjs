// Genera public/globo-puntos.json: los puntos de tierra del globo de "Alcance global"
// (JC 2026-11-30: el mundo como nube de puntos).
//
//   node scripts/globo-puntos.mjs
//
// Sale de public/world-borders.json (Natural Earth 110m, dominio público, en TopoJSON).
// Reparte puntos parejos sobre la esfera (espiral de Fibonacci) y se queda con los que
// caen en tierra; los de México van aparte, para pintarlos en bronce. Se calcula aquí
// y no en el navegador: así el globo no gasta nada en preparar los puntos.
//
// Si se abre otro país, se agrega su código ISO numérico a ACTIVOS y se vuelve a correr.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const ENTRADA = join(RAIZ, "public", "world-borders.json");
const SALIDA = join(RAIZ, "public", "globo-puntos.json");

/** Distancia media entre puntos, en grados. */
const ESPACIADO = 1.6;
/** Sin la Antártida: con el globo inclinado se veía como un arco suelto en el borde de abajo. */
const LATITUD_MINIMA = -60;
/** Países que se pintan en bronce (ISO 3166 numérico). */
const ACTIVOS = new Set(["484"]); // México

const topo = JSON.parse(readFileSync(ENTRADA, "utf8"));

/* ── Decodificar el TopoJSON (mismo método que usaba WorldAdaptiveSection) ── */
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;
const arcos = topo.arcs.map((arco) => {
    let x = 0;
    let y = 0;
    return arco.map(([dx, dy]) => {
        x += dx;
        y += dy;
        return [x * sx + tx, y * sy + ty];
    });
});
function aplanar(refs) {
    const puntos = [];
    for (const ref of refs) {
        const invertido = ref < 0;
        const arco = arcos[invertido ? ~ref : ref];
        if (!arco) continue;
        const tramo = invertido ? arco.slice().reverse() : arco;
        for (let i = puntos.length > 0 ? 1 : 0; i < tramo.length; i++) puntos.push(tramo[i]);
    }
    return puntos;
}

function cajaDe(anillo) {
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    for (const [lng, lat] of anillo) {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
    }
    return [minLng, minLat, maxLng, maxLat];
}

/** Polígonos: [{ id, anillos: [[lng, lat]...][], caja: [minLng, minLat, maxLng, maxLat], cruza }] */
const poligonos = [];
for (const g of topo.objects.countries.geometries) {
    const partes = g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : [];
    for (const parte of partes) {
        let anillos = parte.map(aplanar);
        if (!anillos[0] || anillos[0].length < 3) continue;
        let caja = cajaDe(anillos[0]);
        /* Fiyi y Rusia cruzan los 180°: tomados en plano, sus contornos abarcan todo el
           ancho del mapa y pintaban como tierra una franja que da la vuelta al mundo (el
           arco suelto bajo el globo, 30-11). Se les suman 360° a las longitudes negativas
           para que queden continuos, y el punto se prueba igual. La Antártida también
           abarca todo el ancho, pero es un casquete polar: en plano sale bien, y además
           va fuera por LATITUD_MINIMA. */
        const cruza = caja[2] - caja[0] > 180 && caja[1] > LATITUD_MINIMA;
        if (cruza) {
            anillos = anillos.map((anillo) => anillo.map(([lng, lat]) => [lng < 0 ? lng + 360 : lng, lat]));
            caja = cajaDe(anillos[0]);
        }
        poligonos.push({ id: g.id ?? "", anillos, caja, cruza });
    }
}

/** Punto en anillo (rayo horizontal), en coordenadas lng/lat planas. */
function dentroDeAnillo(lng, lat, anillo) {
    let dentro = false;
    for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
        const [xi, yi] = anillo[i];
        const [xj, yj] = anillo[j];
        if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
}

/** El país del punto, o null si cae en el mar. Los huecos (anillos interiores) restan. */
function paisDe(lng, lat) {
    for (const p of poligonos) {
        const x = p.cruza && lng < 0 ? lng + 360 : lng;
        const [a, b, c, d] = p.caja;
        if (x < a || x > c || lat < b || lat > d) continue;
        if (!dentroDeAnillo(x, lat, p.anillos[0])) continue;
        let enHueco = false;
        for (let k = 1; k < p.anillos.length; k++) if (dentroDeAnillo(x, lat, p.anillos[k])) enHueco = true;
        if (!enHueco) return p.id;
    }
    return null;
}

/* ── Espiral de Fibonacci: N puntos casi equidistantes sobre la esfera ── */
const radianes = (ESPACIADO * Math.PI) / 180;
const N = Math.round((4 * Math.PI) / (radianes * radianes));
const AUREO = Math.PI * (3 - Math.sqrt(5));
const redondear = (v) => Math.round(v * 100) / 100;

const tierra = [];
const activos = [];
for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const lat = (Math.asin(y) * 180) / Math.PI;
    if (lat < LATITUD_MINIMA) continue;
    let lng = (((AUREO * i) % (2 * Math.PI)) * 180) / Math.PI;
    if (lng > 180) lng -= 360;
    const pais = paisDe(lng, lat);
    if (pais === null) continue;
    (ACTIVOS.has(pais) ? activos : tierra).push(redondear(lat), redondear(lng));
}

const salida = {
    fuente: "public/world-borders.json (Natural Earth 110m), scripts/globo-puntos.mjs",
    espaciadoGrados: ESPACIADO,
    /** [lat, lng, lat, lng, ...] de la tierra, sin los países activos. */
    tierra,
    /** Lo mismo, solo de los países activos (hoy, México). */
    activos,
};
writeFileSync(SALIDA, JSON.stringify(salida));
console.log(`esfera ${N} puntos; tierra ${tierra.length / 2}; activos ${activos.length / 2}; ${JSON.stringify(salida).length} bytes`);
