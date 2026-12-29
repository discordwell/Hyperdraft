/** The times of a break-in, once for the style sheet and for the sounds. All are in ms at their full length; a faster pace
 *  makes them shorter, all by the same part (`--k` on the page). */
import { still } from '../../kit/motion';

/** The full length of a way past a door, and of a curtain that is torn aside. */
const FULL_MS = { blow: 1100, reveal: 1350, burning: 1740, arrest: 1300 } as const;
/** `burning`: a curtain whose card burns others, and does not go before they have. */
export const part = (beatMs: number, of: keyof typeof FULL_MS): number => (beatMs ? Math.max(0.42, Math.min(1, beatMs / FULL_MS[of])) : 1);

/** When the door gives way to each of them (`whoIs`), and with what weight: 0 is a lock that is only turned. */
const GIVES: Record<string, [ms: number, weight: number]> = {
  helix: [430, 1.4], venn: [510, 1], kane: [510, 1.15], king: [560, 0.35], redline: [500, 0.3],
};
export const givesTo = (act: string | undefined): [ms: number, weight: number] => GIVES[act ?? ''] ?? [600, 0];

/** A door that slams meets its other half after this long. */
export const SLAM_MS = 190;

/** The bolts of a door that has them (`fronts/`): each `goes` its way, the next `each` later; before the leaves part, or `after` they have met. `lock`: the padlock springs so long before
 *  that. A door one only walks through `opens` when they are back. The style sheet has the same as `--bolt-…`. */
export const BOLTS = { goes: 90, each: 85, after: 20, lock: 330, opens: 250 } as const;

/** The halves of a wrecked door lie on the floor so long after they begin to fall, one after the other (`scp-topples`; `wreck` in `sound.ts`). */
export const LIE_MS = [260, 420] as const;

/** What the guards build before their own eyes. The frame brings the card to its place (`flies`). A door then stands there as large as a door (`up`) for as long as it takes to swing
 *  shut and be held, everything `quicker` than in the corridor, and is small again (`down`): `door` from when the card has come. A card is hung with a cloth that falls, `stirs` if there
 *  is a monster behind it, and is drawn `aside` again: `laid` in all. The style sheet has the same in hundredths of `--laid`. */
export const BUILDS = { flies: 230, up: 110, down: 110, door: 560, quicker: 1.7, stirs: 230, aside: 420, laid: 800 } as const;

/** The curtain: it comes up from where it hangs, holds, tears. `bars`: the shutters fall on what is locked up; `ashes`: the cards catch fire; `spills`: the purse gives; `lunges`: 47% of `scp-looms`; `counts`: the number that ends the match is full. `searches`: there is no card to burn, and it is looked for; `dooms`: the skull comes down; `takes`: the fire has the picture. */
export const CURTAIN = { comes: 190, tears: 330, bars: 900, words: 560, spills: 820, ashes: 860, lunges: 1400, counts: 900, runs: 1240, searches: 760, dooms: 1560, takes: 2050 } as const;

/** One of the thieves is arrested in the house: a torch finds them (`beam`), they stand in its light with their hands up, they are seized and pulled up out of the picture, and are `gone`. */
export const ARREST = { beam: 0, seized: 560, gone: 1080 } as const;

/** Whoever you hire: out of the card to over their place, where they `hangs`, and down into the water (`splash`); then they stand. */
export const HIRED = { hangs: 230, splash: 440, stands: 620 } as const;

/** What is burnt of your hand is pulled out of it (`CURTAIN.ashes`) and is ash when it is there. */
export const TORN_MS = 800;

/** The thieves have won. The lid meets the box (`shuts`), and with that it is over: the whole page is red. Then nothing moves until they are off with it (`runs`, for `takes`),
 *  and behind them one place after the other goes black, from the one they robbed outwards (`next`). */
export const STOLEN = { shuts: 460, runs: 820, takes: 1040, next: 110 } as const;

/** A coin out of the purse until it lies: down, up once, and down. */
export const FALLS_MS = 520;

/** Theirs on their way in, as the guards see it: through the water to the ladder, rung after rung up it, and in under the curtain (`--way` on the page). */
export const wayUp = (pace: number): number => pace * 0.6;

const CORRIDOR = '.scp-hall, .scp-world, .scp-scene > .scp-stage';
export const HOUSE = '.scp-dive';
/** Everything there shakes under a blow, `after` ms: down and back, less each time. */
export function shake(from: Element | null, weight: number, after = 0, where = CORRIDOR): void {
  if (!weight || still()) return;
  const board = from?.closest('.scp');
  const d = 9 * weight;
  for (const el of board?.querySelectorAll<HTMLElement>(where) ?? []) {
    el.animate?.([ // a hair larger, so that no edge shows
      { transform: 'none' }, { transform: `translate(${d * 0.35}px, ${d}px) scale(1.014)`, offset: 0.12 }, { transform: `translate(${-d * 0.4}px, ${-d * 0.5}px) scale(1.014)`, offset: 0.36 },
      { transform: `translate(${d * 0.15}px, ${d * 0.25}px) scale(1.007)`, offset: 0.62 }, { transform: 'none' },
    ], { duration: 260 + 90 * weight, delay: after, easing: 'ease-out' });
  }
}
