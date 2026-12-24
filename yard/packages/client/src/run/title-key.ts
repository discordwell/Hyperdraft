// Enter on the title, with nothing focused, takes the choice that is lit.

/** How long after a run or the tutorial has ended it takes nothing, in ms: the Enter that ended it is often pressed twice. */
export const RESTS_MS = 1000;
let restsTill = 0;

/** The title has come up; `after`: out of a run or the tutorial. */
export function titleComes(after: boolean): void {
  restsTill = after ? performance.now() + RESTS_MS : 0;
}

export function enterOnTitle(): void {
  const on = document.activeElement;
  if ((on !== null && on !== document.body) || performance.now() < restsTill) return;
  document.querySelector<HTMLElement>("[data-region=title] [data-lit]")?.click();
}
