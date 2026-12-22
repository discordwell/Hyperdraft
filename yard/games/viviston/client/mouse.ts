// Where the mouse has come to rest. A page that opens or closes under it shows it something new, and the browser says that
// it has "entered" that; but nobody has pointed at anything until it moves.

export type Rest = { readonly x: number; readonly y: number } | null;
/** Whether it has left the place where it lay. */
export const moved = (rest: Rest, to: { readonly clientX: number; readonly clientY: number }): boolean => rest === null || Math.hypot(to.clientX - rest.x, to.clientY - rest.y) > 2;

let mouse: Rest = null;
if (typeof window !== "undefined") for (const what of ["pointermove", "pointerdown", "pointerup"] as const) addEventListener(what, (e) => { mouse = { x: e.clientX, y: e.clientY }; }, true);
/** Where it is now. */
export const mouseAt = (): Rest => mouse;
