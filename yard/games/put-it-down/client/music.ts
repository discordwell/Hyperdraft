// The game's music, over its sounds (sound.ts): one tune, played on its piano, in the state the run is in (music/tune.ts, the tune;
// music/states.ts, what becomes of it). The left hand of a fight is his and the right hand hers, and hers slips out of tune as rungs
// break. Nobody hears it put down before the piano is.

import type { AudioMix, BedAt, BedHand, GameAudio, ObsOf } from "../../../packages/shell/src/game.ts";
import type { Fight } from "../fight/beam.ts";
import { TOP } from "../fight/beam.ts";
import type { Shape } from "./engine.ts";
import { BEDS, type StateName } from "./music/states.ts";
import { audio as sounds } from "./sound.ts";

/** How far the strings have gone, 0 to 2, by the rungs that are broken, of sixteen. */
const slipsAt = (rungs: number): number => (rungs >= 9 ? 2 : rungs >= 4 ? 1 : 0);

/** `part`: how far the strings have slipped, and on the last page 1 for a piano put down and 0 for one that stays. `who`: which way in the way up has this time. */
function at(obs: ObsOf<Shape>): BedAt {
  const { page, act } = obs, turn = Object.values(obs.tally.stops).reduce((a, b) => a + b, 0) % 2 === 0 ? "picked" : "half";
  if ("at" in page && page.at === "end") return { act, boss: false, part: page.won ? 1 : 0 };
  if (!("at" in page) || page.at !== "fight") return { act, boss: false, part: slipsAt(obs.healthMax - obs.health), who: turn };
  const { reach } = page.fight as Fight;
  return { act, boss: page.rank === "boss", part: slipsAt(2 * TOP - reach[0] - reach[1]), who: turn };
}

const slips = (a: BedAt): 0 | 1 | 2 => (a.part === 2 ? 2 : a.part === 1 ? 1 : 0);
const wayUp = (a: BedAt): StateName => `${a.who === "half" ? "half" : "picked"}.${slips(a)}`;
const fight = (a: BedAt): readonly StateName[] => (a.boss ? ["hums", `stuck.${slips(a)}`] : ["his", `hers.${slips(a)}`]);
const worse = (a: BedAt): BedAt => ({ ...a, part: Math.min(2, slips(a) + 1) });

let hand: BedHand | null = null;
/** The two hands of the fight leave off as the last one goes, and what closes it (music/closing.ts) stands alone; the next page's music comes under its last chord. In the lesson the fight's own goes on with the next step. */
export const leavesOff = (done: boolean): void => (done ? hand?.end(LEAVES_MS) : hand?.again());
/** As long as a damper takes to fall. */
const LEAVES_MS = 420;

/** `master`: the whole game up to where the others stand (at 5, with the music at -2, 45 s of play came to -25.7 LUFS; the bar asks -20 to -16, 12-23). */
const mix: AudioMix = { ...sounds.mix, gain: { master: 8, music: 0 }, crossfadeMs: 1600, riseMs: 900 };

export const audio: GameAudio<Shape> = {
  ...sounds,
  bedHand: (given) => void (hand = given),
  beds: BEDS,
  mix,
  at,
  bed: (page, a): StateName | readonly StateName[] => {
    if (page === "title") return "whole";
    if (page === "ending") return a.part === 1 ? "home" : "theirs";
    return page === "fight" ? fight(a) : wayUp(a);
  },
  // Each takes a quarter of a second or so to draw, in small pieces: it is there when its page is. In a fight first of all the one of the page after it: the fight's own has left
  // off by then, so nothing goes on while that is drawn, and the page of keys was silent for 4.75 s (heard in a film, 12-24).
  soon: (page, a): readonly StateName[] => (page === "fight" ? [wayUp(a), "theirs", ...(a.boss ? ["home" as const] : []), fight(worse(a))[1]!] : page === "title" || page === "ending" ? [] : fight(a)),
  // A piano that hits the floor has nothing left to say.
  hush: (page, _obs, model) => (page === "fight" && (model?.view?.moment?.fight.down ?? null) !== null ? 60 : 0),
  early: true,
  loopsKept: 4,
};
