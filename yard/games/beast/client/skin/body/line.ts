// Where the line is that goes through him (two.ts, 2026-12-24): the host is on its left, at his back, the beast on its right,
// where the foes are. No three here: numbers alone, worked out from the stage's own clock and from how far his act is.
//
//   at rest        through his nose; over the run it goes over from a little more host to a little more beast
//   a blow         it runs across him just before it lands, so that on the frame the number shows he is all beast, and
//                  slides back on his way home
//   no blow        (bars, his guard, a word, money) it runs the other way, and he is all host while he does it
//   he is hit      it jerks a hand's breadth and swings back
//   he loses       it leaves him, and the host is left
//   a boss is won  all beast for one breath, and then the smile
//
// An act cut short by the next leaves the line where it is and the next takes it on from there: one more blow finds him
// beast already and he stays it. With nothing after it it goes home by itself, in the time he does.

import type { Act } from "../../../../../packages/shell/src/stage/director.ts";
import { CHASE, DOOR, DOOR_WINS, FALLS, LEAVES, REARS, THUMB, WON, stays } from "../acts.ts";

const { abs, exp, cos, max, min } = Math;
const mix = (a: number, b: number, w: number): number => a + (b - a) * w;
const over = (from: number, to: number, v: number): number => { const u = min(1, max(0, (v - from) / (to - from))); return u * u * (3 - 2 * u); };

/** `at`: -1 it has left him on his back's side and he is all beast, 0 it is in its place, 1 it has left him on the other and he is all host. `off`: how far a hit has it out of that, in his heights, to the right. `runs`: how much it is on its way, 0 to 1: its handle shows by that. */
export type Line = { readonly at: number; readonly off: number; readonly runs: number };

/** The acts of the run, and how far from his nose the line rests in each, in his heights: right of it more of him is the host. */
export type InAct = 1 | 2 | 3;
export const RESTS: Readonly<Record<InAct, number>> = { 1: 0.017, 2: 0, 3: -0.017 };

/** What he does in an act of his: he strikes, he talks, he loses, he has won a boss's fight, or he only goes. */
export type Does = "strikes" | "talks" | "loses" | "wins" | "goes";
const OWN: Readonly<Record<string, Does>> = {
  [CHASE]: "strikes", [DOOR]: "strikes", [DOOR_WINS]: "strikes", [REARS]: "strikes", [FALLS]: "loses", [THUMB]: "wins", [LEAVES]: "goes",
  ...Object.fromEntries(Object.values(WON).filter((name) => name !== THUMB).map((name): [string, Does] => [name, "talks"])),
};
/** `blows`: how many it lands. */
export const doesIn = (name: string, blows: number): Does => OWN[name] ?? (blows > 0 ? "strikes" : "talks");

/** From when to when it runs, as shares of the act (0.5 is the blow's own frame), and when it is home again, as shares of what comes after. */
const BLOW = { from: 0.3, to: 0.46, home: [0.34, 0.92] } as const, WORD = { from: 0.05, to: 0.26, home: [0.5, 0.95] } as const;
/** By when what was left of the act before is behind it. */
const SETTLES = 0.22;
/** After a boss, in ms: all beast by, for a breath, and the host again by. */
const WINS = { by: 170, breath: 1150, smiles: 1500 } as const;
/** As he loses, in shares of his fall: he sits down without it. */
const GONE = 0.09;
/** How long it takes home with no act to carry it, in seconds. */
const HOME = 0.26;
/** A hit: how far it jerks, in his heights, how soon, and how it swings out, in ms. */
const JERK = { far: 0.075, by: 45, slower: 170, swings: 78, over: 900 } as const;

/** Where an act has the line, `t` through it and `ms` since it began, that began with it at `from`. */
export function during(does: Does, t: number, ms: number, from: number, waits = false): number {
  if (does === "goes") return mix(from, 0, over(0, 0.1, t));
  if (does === "loses") return mix(from, 1, over(0, GONE, t));
  if (does === "wins") return ms >= WINS.breath ? mix(-1, 1, over(WINS.breath, WINS.smiles, ms)) : mix(from, -1, over(0, WINS.by, ms));
  const to = does === "strikes" ? -1 : 1, when = does === "strikes" ? BLOW : WORD;
  // More than half on its way there already it goes on; else it is let go home first.
  const was = mix(from, from * to > 0.4 ? to : 0, over(0, SETTLES, t));
  const there = mix(was, to, over(when.from, when.to, t));
  return waits ? there : mix(there, 0, over(when.home[0], when.home[1], (t - 0.5) * 2));
}

/** How far a hit has it out of its place, `ms` after it landed: whoever strikes him stands on his right, so it goes to the left first. */
export function jerked(ms: number): number {
  if (ms < 0 || ms >= JERK.over) return 0;
  return -JERK.far * (ms < JERK.by ? ms / JERK.by : exp(-(ms - JERK.by) / JERK.slower) * cos((ms - JERK.by) / JERK.swings));
}

/** What the line goes by at one moment. */
export type Told = {
  /** The stage's clock, seconds; 0 on a page that is held still. */
  readonly time: number;
  readonly act: Act | null;
  /** How far through it he is by his own reckoning (hero.ts `throughOf`). */
  readonly through: number;
  /** How far the shell leans him into a blow that is no act of his. */
  readonly leans: number;
  /** How far a blow on him has him out of his stance, 1 as it lands to 0. */
  readonly hit: number;
  /** Whoever plays has asked for calm pictures: nothing runs. */
  readonly calm: boolean;
};

export type LineClock = { readonly now: (told: Told) => Line };
export function lineClock(): LineClock {
  let playing: { readonly name: string; readonly began: number; readonly since: number; readonly from: number } | null = null;
  let last = 0, left = { at: 0, time: 0 }, hurt = 0, hitAt = Number.NEGATIVE_INFINITY;
  return {
    now({ time, act, through, leans, hit, calm }) {
      const held = time === 0;
      let path: (sooner: number) => number;
      if (act !== null) {
        if (playing === null || playing.name !== act.name || playing.began !== act.began) playing = { name: act.name, began: act.began, since: time, from: calm || held ? 0 : last };
        const does = doesIn(act.name, act.blows.of), { since, from } = playing, waits = stays(act.name) || through >= 1;
        // A picture that opens on the end of an act finds it over.
        const ms = held || since > time ? Number.POSITIVE_INFINITY : (time - since) * 1000;
        const ends = does === "wins" || does === "loses" || (does === "talks" && OWN[act.name] !== undefined);
        const to = does === "goes" ? 0 : does === "strikes" ? -1 : 1;
        path = calm ? () => to : (sooner) => during(does, through - sooner / 640, ms - sooner, from, ends || waits && stays(act.name));
        left = { at: last, time };
      } else {
        if (playing !== null) { playing = null; left = { at: last, time }; }
        const lean = calm ? 0 : 0 - over(0.1, 0.8, leans), was = left;
        path = calm || held ? () => lean : (sooner) => { const home = was.at * (1 - over(0, HOME, time - sooner / 1000 - was.time)); return min(home, lean < 0 ? lean : home); };
      }
      last = path(0);
      if (hit > hurt + 0.05) hitAt = time;
      hurt = hit;
      const off = calm || held || time < hitAt ? 0 : jerked((time - hitAt) * 1000) * (1 - abs(last));
      // Its handle is there as long as it goes: by how far it was a sixtieth and a half of a second ago, the same however a frame is reached.
      const goes = calm || held && act === null ? 0 : max(abs(last - path(26)) / 0.12, off === 0 ? 0 : abs(off) / (0.25 * JERK.far));
      return { at: last, off, runs: min(1, goes) };
    },
  };
}
