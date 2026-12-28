// Whether she has ever gone to a stop, in any run: from then on the chart says no more how it is read (asked for so, 2026-12-23).

import { ownKey } from "./keys.ts";

const KEY = ownKey("went");
let has = ((): boolean => { try { return localStorage.getItem(KEY) !== null; } catch { return false; } })();
export const went = (): boolean => has;
export function goes(): void { if (has) return; has = true; try { localStorage.setItem(KEY, "1"); } catch { /* It is said again another day. */ } }
