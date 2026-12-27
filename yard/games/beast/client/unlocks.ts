// The Doorman's change, in the cell he was shut in and nowhere else (mechanics/cage/gate.ts), in ms at Normal. The order
// is as asked (2026-12-23): the shut cell opens from inside, he stands in it as he was, he says his line, and only then he
// changes, on that spot; nobody walks out of the picture or into it. Read by what is heard and how long each part holds
// (beats.tsx), by the page (door.tsx) and by his body (skin/foe-acts.ts).

/** How long the cell stands shut on him where the door caught him, before its door is thrown open. */
export const STANDS_SHUT = 950;
/** When he is heard to knock on its lock in there, twice, from the slam; the bars tremble with each. Every door opens for him (2026-12-25, a ruling: no keys). */
export const KNOCKS_AT = [430, 680] as const;
/** Its whole front is thrown open. */
export const SWINGS = 240;
/** He stands in it as he was, and says his line; at the end of it he begins to swell. */
export const SPEAKS = 1500;
export const SWELLS = 320;
/** What was under his livery stands up there, as long as this; the cell gives way round it, this long into it. */
export const CHANGES = 1200;
export const GIVES_WAY = 260;
/** He steps out of what is left of it to his place, and it lies at the side, open and empty. */
export const GOES = 420;
/**
 * Where he comes back with his furnace (furnace.tsx), it comes up where he stood once he is past, this long after that
 * step begins, and its door swings open. (2026-12-24, seen on film: it came up over him while he still stood there.)
 */
export const FURNACE_COMES = { after: 260, ms: 240 } as const;
export const FURNACE_OPENS = { after: 500, ms: 400 } as const;
/**
 * Where he comes back with SCP-2317 (chained.tsx), it comes up through the floor of the open cage once that has come down
 * in its place again (door.tsx `DOWN`), this long after he begins to step out, and `locks` later its chains are seen on
 * the rail. (2026-12-26, seen on film: it stood behind him in his own cell before he had changed, and then in the room
 * with no cage round it.)
 */
export const CHAINED_COMES = { after: 660, locks: 260 } as const;

/**
 * The door that shuts him in for good (2026-12-24, as asked): the loudest and the stillest of all (audio/cues.ts `HIS_SLAM`).
 * It is dark and nobody stirs for so long from the slam; then his guests run, and the door of SCP-3125's room opens.
 */
export const HIS_STILL = 2000;
/** The seven locks of his chains spring open along the rail: from the slam to the first, and from each to the next (chained.tsx `Chains`). */
export const SPRINGS = { after: 140, next: 55 } as const;
/** The fire in his furnace goes `out` as the slam lands. He is seen there without it, and so long `after` the slam the iron door falls to on him (skin/scp_457.ts, furnace.tsx). */
export const FURNACE_SHUTS = { out: 340, after: 1500, ms: 420 } as const;
