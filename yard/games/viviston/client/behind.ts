// What the title and the chart are drawn without: the fight, the other pages, the wiki. It is one file that comes behind the title, for the first press waited five seconds longer when all of it came first
// (measured 2026-12-24: 850 KB of script on a line of 130 KB a second). A page that is drawn with it does not come before it is here (`look/needs.ts`).
import { later, useLater } from "../../../packages/shell/src/app/later.ts";

export const BEHIND = later(() => import("./rest.tsx"));
/** Settles when it is here, however often the line fails: whoever waits for it can do nothing without it. */
export async function restComes(): Promise<Rest> { while (!(await BEHIND.want())) await new Promise((done) => setTimeout(done, 2000)); return BEHIND.now().it!; }
export type Rest = typeof import("./rest.tsx");
/** It, once it is here; a component is drawn again when it comes. */
export const useRest = (): Rest | null => useLater(BEHIND).it;
export const rest = (): Rest | null => BEHIND.now().it;
/** Now, where it is here, and else as soon as it is. */
export const withRest = (goes: () => void): void => { if (rest() !== null) goes(); else void restComes().then(goes); };
