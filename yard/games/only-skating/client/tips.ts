// Suet's pots going over (the Camp): how long each takes, for the stage that draws them (skin/cutouts/places.ts), the blows
// that come out of them (beats.tsx) and the page (spot-board.tsx), so that what comes down is seen to come as it counts.

/**
 * Ms at Normal. `down`: from the landing until the first pot lies on its side and what was in it is over them; `out`: from
 * there until it has rolled out of the picture. A landing with the heat for more than one tips the next that much later
 * (`apart`), each of which has stood behind the one before and `falls` faster. `along`: from the first of the row it
 * comes over to the last.
 */
export const TIPS = { down: 530, out: 420, apart: 330, falls: 230, along: 90 } as const;

/** The pots a landing tips, by the name of the move the place makes for it (mechanics/line/spots-bosses.ts `does`). */
export const TIPPED: Readonly<Record<string, number>> = { pot: 1, pot2: 2, pot3: 3, pot4: 4 };
/** How long it is until the last of so many is out of the picture. */
export const tipsFor = (pots: number): number => TIPS.down + TIPS.apart * (pots - 1) + TIPS.out;

/**
 * The Cook dips whoever rode on under his pot in it, ms at Normal: `lid`: until he has the lid off, as a boss's blow leaves
 * him (the shell's stage/weight.ts `ACT_LEAD`); `over`: from there until it is over her, and costs her; `ms`: until the pot
 * stands on its fire again.
 */
export const DIPS = { lid: 220, over: 230, ms: 1050 } as const;
