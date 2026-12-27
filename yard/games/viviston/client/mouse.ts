// Where the mouse has come to rest. A page that opens or closes under it shows it something new, and the browser says that
// it has "entered" that; but nobody has pointed at anything until it moves.

export type Rest = { readonly x: number; readonly y: number } | null;
/** Whether it has left the place where it lay. */
export const moved = (rest: Rest, to: { readonly clientX: number; readonly clientY: number }): boolean => rest === null || Math.hypot(to.clientX - rest.x, to.clientY - rest.y) > 2;

/** Whether it points at what has come under it as it lay there. A hand that has just pressed trembles by a few pixels, and one press after another took parts nobody had read (2026-12-26). */
export const pointsAt = (rest: Rest, to: { readonly clientX: number; readonly clientY: number }): boolean => rest === null || Math.hypot(to.clientX - rest.x, to.clientY - rest.y) > 12;

let mouse: Rest = null;
if (typeof window !== "undefined") for (const what of ["pointermove", "pointerdown", "pointerup"] as const) addEventListener(what, (e) => { mouse = { x: e.clientX, y: e.clientY }; }, true);
/** Where it is now. */
export const mouseAt = (): Rest => mouse;

/** What was opened by pointing goes this long after the mouse has left it and what it belongs to, ms; unless the mouse comes nearer to it meanwhile, by so many pixels at a time: then it is on its way there. */
export const OFF = { ms: 700, nearer: 6 } as const;
/** Says when it goes. It is told at every move how far the mouse is from it, and null while the mouse is on it or on what it belongs to. */
export function astray(goes: () => void): (gap: number | null) => void {
  let wait: ReturnType<typeof setTimeout> | null = null, least = Infinity;
  const stop = (): void => { if (wait !== null) clearTimeout(wait); wait = null; least = Infinity; };
  return (gap) => {
    if (gap === null) return stop();
    if (wait !== null && gap > least - OFF.nearer) return;
    stop(); least = gap; wait = setTimeout(() => { stop(); goes(); }, OFF.ms);
  };
}
