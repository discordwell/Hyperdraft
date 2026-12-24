// Alone in its file: `page.ts` makes its drawing as it is read, and whoever only says what her skin is must not wait for that (measured 2026-12-23: her first picture did, for a second and a half without a graphics card).
/** Her skin at a place of the page, for what grows out of her. The body says it, and whoever draws an arm asks. */
export const skin: { at(x: number, y: number): readonly [number, number, number] } = { at: () => [0.83, 0.64, 0.58] };
