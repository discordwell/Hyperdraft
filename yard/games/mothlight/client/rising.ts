// What a run is offered to carry comes up out of the sea (skin/wares.ts) and is heard doing it (audio/comes.ts). The page
// and the sound share only this: when each comes, and who wants to know.

/** When each comes after the page does and after the one before it, how long it is on its way up, and how long its fire takes to catch once it is there, in ms. */
export const COMES = { first: 120, next: 130, up: 620, catches: 260 } as const;
/** How far on its way up it is as its fire catches. */
export const CATCHES_AT = 0.7;

type Hears = (n: number, burns: boolean) => void;
let hears: Hears | null = null;
/** `fn` is told of each as the page brings it, `COMES.first` before the first moves: which in the row, and whether there is a fire in it. */
export const onRising = (fn: Hears | null): void => { hears = fn; };
export const rising: Hears = (n, burns) => hears?.(n, burns);
