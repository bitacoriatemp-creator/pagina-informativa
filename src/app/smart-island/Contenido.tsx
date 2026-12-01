import SmartIslandShowcase from "@/components/ui/SmartIslandShowcase";

/* Contenido de /smart-island (plan de las páginas de módulos, 8.5): solo monta la
   sección. La isla flotante vieja (SmartIsland.tsx) ya no se monta aquí ni sigue el
   scroll: la página enseña la réplica de la isla de la app dentro de la sección.
   SmartIsland.tsx se queda en el repositorio porque la usan las carpetas _bitacora,
   _calendario y _smart-concepts. */
export default function Contenido() {
    return <SmartIslandShowcase />;
}
