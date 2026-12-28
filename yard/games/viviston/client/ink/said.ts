// What the battle over the board says of the city's lights, for the strip at the top and for the board, which both show it.

/** As many as there will be with what is pointed at, and in words. Null: nobody says anything. */
export type Said = { readonly left: number; readonly line: string };
let said: Said | null = null;
const heard = new Set<() => void>();
export const hears = (one: () => void): (() => void) => { heard.add(one); return () => heard.delete(one); };
export function tellsLights(now: Said | null): void { if (now?.left === said?.left && now?.line === said?.line) return; said = now; tells(); }
export const saidNow = (): Said | null => said;
/** Whoever hears looks again. */
export const tells = (): void => { for (const one of heard) one(); };
