"use client";

import { createContext, useContext } from "react";
import type { Tema } from "./tokens";

/* El tema de la réplica lo pone la VentanaApp que la envuelve. Una pieza que
   recibe `tema` por propiedad manda sobre el de su ventana. */
export const TemaAppContext = createContext<Tema>("claro");

export function useTemaApp(tema?: Tema): Tema {
    const delContexto = useContext(TemaAppContext);
    return tema ?? delContexto;
}
