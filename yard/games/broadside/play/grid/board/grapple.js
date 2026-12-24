// grapple.js: a Grapple that is at a great ship, as a thing of its own that can be hit: a frame round its space, its one point of hull, and a bar before the bow of the ship that does not go because of it.
// (The lead, 2026-12-23, letters 46 and 47: held, she lost 5 to a ram; a stranger sent a torpedo and two ships in the way, which cannot help, and nothing said what could.)

/** The Grapple that is at her (or at him), or null. */
export const clawAt = (seen, mine = true) => (seen.ships ?? []).find((q) => q.kind === 'claw' && (q.mine === false) === mine) ?? null

/** And all that its box says (the lead, 2026-12-23). */
export const holdsHer = (left) => `Holds her ${left > 2 ? 'from the next turn on, for two turns' : left === 2 ? 'this turn and the next' : 'this turn'}. One hit breaks it.`
