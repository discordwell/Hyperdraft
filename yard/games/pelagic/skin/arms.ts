// Maren's health is her arms (the owner, 2026-12-23: eighty health, eight arms). Alone in its file: a page asks this before anything is drawn.

/** How many of her eight arms are without strength: whole ones, and the part of the next that is gone. */
export const lostOf = (hp: number, most: number): number => 8*(1-Math.max(0, Math.min(1, hp/Math.max(1, most))))
