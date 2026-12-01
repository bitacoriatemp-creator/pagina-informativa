/* ══════════════════════════════════════════════════════════════
   menu — los enlaces del menú del sitio, en un solo lugar
   (JC 2026-12-01)
   ──────────────────────────────────────────────────────────────
   Los usan el menú del logo en computadora (LogoMenu) y el menú de
   la hamburguesa en celular y tableta (GlobalNavbar). Antes el de
   celular tenía su propia lista de cuatro enlaces y no llevaba a
   las páginas de módulos ni a "El problema" ni a "Dónde
   trabajamos". JC: "en el celular el menú desplegable no salen
   todas las opciones… es urgente porque la mayoría usa el celular".

   Anclas con "/" delante: desde una página que no es la home, un
   href "#soluciones" no lleva a ninguna parte porque esa sección no
   existe ahí. Con "/#soluciones" el navegador vuelve a la home y
   salta; estando ya en la home no recarga, solo desplaza.

   Aquí solo van datos: sin clases de Tailwind ni rutas "@/" (las
   pruebas lo importan con rutas relativas).
   ══════════════════════════════════════════════════════════════ */

export interface ElementoMenu {
    label: string;
    /** Destino real, existente hoy. */
    href: string;
}

export interface ColumnaMenu {
    titulo: string;
    elementos: readonly ElementoMenu[];
}

export const COLUMNAS_MENU: readonly ColumnaMenu[] = [
    {
        titulo: "Producto",
        elementos: [
            { label: "Smart Concepts", href: "/smart-concepts" },
            { label: "Smart Log", href: "/smart-log" },
            { label: "Smart Calendar", href: "/smart-calendar" },
            { label: "Smart BIM", href: "/smart-bim" },
            { label: "Smart Island", href: "/smart-island" },
        ],
    },
    {
        titulo: "Descubre",
        /* JC 2026-11-30: los tres primeros viven en una sola página, cada uno en su
           parte (src/lib/comoFunciona/general.ts, ANCLAS). Antes "Cómo funciona"
           abría una ventana emergente y los otros dos eran páginas sueltas. La parte
           del mundo se llama "Dónde trabajamos": el nombre de antes está en las
           promesas sin respaldo de la rama de Luis (hoy solo México). */
        elementos: [
            { label: "Cómo funciona", href: "/como-funciona#pasos" },
            { label: "El problema", href: "/como-funciona#el-problema" },
            { label: "Dónde trabajamos", href: "/como-funciona#donde-trabajamos" },
            { label: "Planes y precios", href: "/#soluciones" },
        ],
    },
    {
        titulo: "Compañía",
        elementos: [
            { label: "Quiénes somos", href: "/nosotros" },
            { label: "Contacto", href: "/#contacto" },
        ],
    },
];
