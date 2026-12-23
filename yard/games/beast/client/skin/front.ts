// The picture over the cage and the cells (fight.tsx `InFront`) of whoever goes out over the stage to strike: the page puts
// its canvas here, and the stage (theatre.tsx) draws on it. No three, so that the page may import it.

let on: HTMLCanvasElement | null = null;

/** The page's own canvas for it, as a ref. */
export const inFront = (el: HTMLCanvasElement | null): void => {
  on = el;
};
export const frontNow = (): HTMLCanvasElement | null => on;
