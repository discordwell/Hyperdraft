// What the title and the chart are drawn without: the fight, and all other pages. They are two files that come behind the title, for the first press waited five seconds longer when all of it came first
// (measured 2026-12-24: 850 KB of script on a line of 130 KB a second). A page that is drawn with one of them does not come before it is here (`needs.ts`), and that one is asked for first.
import { type Later, later, useLater } from "../../../packages/shell/src/app/later.ts";
import { lettersCome } from "./theme.ts";

export const FIGHTS = later(() => import("./fights.tsx"));
const REST = later(() => import("./rest.tsx"));
/** Settles when it is here, however often the line fails: whoever waits for it can do nothing without it. */
const sure = <T,>(part: Later<T>) => async (): Promise<T> => { while (!(await part.want())) await new Promise((done) => setTimeout(done, 2000)); return part.now().it!; };
export const fightsCome = sure(FIGHTS), restComes = sure(REST);
export type Fights = typeof import("./fights.tsx");
export type Rest = typeof import("./rest.tsx");
/** It, once it is here; a component is drawn again when it comes. */
export const useFights = (): Fights | null => useLater(FIGHTS).it;
export const useRest = (): Rest | null => useLater(REST).it;
export const fights = (): Fights | null => FIGHTS.now().it;
export const rest = (): Rest | null => REST.now().it;
/** Now, where the fight is here, and else as soon as it is. */
export const withFights = (goes: () => void): void => { if (fights() !== null) goes(); else void fightsCome().then(goes); };

const BOOK = later(async () => { const [all] = await Promise.all([import("./handbook/all.tsx"), lettersCome()]); return all; });
/** The wiki, as `restComes`: the last of all, or as somebody opens it. */
export const bookComes = sure(BOOK);
export const useBook = (): typeof import("./handbook/all.tsx") | null => useLater(BOOK).it;
