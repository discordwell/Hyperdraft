// Where an answer's drawing (deeds.tsx) goes to and comes from in a place that stands on the stage: the stage says it
// (skin/theatre.tsx), in the window's px, as it is seen when it is asked. A painting has its own in spots.ts.

type Spot = { readonly x: number; readonly y: number };
export type Marks = Readonly<Record<"pip" | "lamp" | "gives" | "from", Spot>> & { readonly [K in "burns" | "flame"]?: Spot } & { readonly takes?: Readonly<Record<string, Spot>> };

let says: (() => Marks | null) | null = null;
export const marksSaid = (at: (() => Marks | null) | null): void => { says = at; };
export const marksNow = (): Marks | null => says?.() ?? null;
