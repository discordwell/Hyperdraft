// What the player last used: the pointer, a finger or the keys.

export type By = "mouse" | "finger" | "keys";
let by: By = "mouse";
export const lastBy = (): By => by;
export const uses = (it: By): void => { by = it; };
