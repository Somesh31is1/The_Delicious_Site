import { createContext, useContext } from "react";

export const KitchenContext = createContext(null);

export function useKitchen() {
  return useContext(KitchenContext);
}
