// Pip's stay in a page's own place (places.ts), by the stage's clock: how far he has come into it, and what he does there.

import type { Friend } from "../../../content/road.ts";
import { ANSWERS } from "../../company.ts";
import { stallMoves } from "../../stall.ts";
import { TURNS } from "../../turning.ts";
import { Drift } from "../drift.ts";
import type { Does, Done } from "../light.ts";
import { doneIn } from "../light.ts";
import type { Doing, Place } from "../places.ts";

/** What a scene says of it. `pace`: how long all of it takes (pace.ts), 0 for no time at all. */
export type Said = { readonly place: Place; readonly does: Does; readonly warmed: boolean; /** The answer just given there (light.ts `doneSaid`). */ readonly deed: string | null; readonly pace: number };

/** In ms at the plain speed: the way in and out, and from the lantern to the bench and back. */
const MS = { comes: 700, goes: 420, works: 760 } as const;
const NEVER = -1e9;
/** How long what an answer set going goes on after its last part, under the page that comes. */
const AFTER = 2400;

export function makeStay() {
  let place: Place | null = null, warmed = false, deed: { readonly said: string; readonly done: Done; readonly at: number; readonly pace: number } | null = null, night: readonly [from: number, ms: number] = [NEVER, 1], pace = 1;
  const touched = new Map<Friend, number>();
  const comes = new Drift(0), sleeps = new Drift(0), works = new Drift(0), warm = new Drift(0), all = [comes, sleeps, works, warm];
  /** The night in a warm bed goes by while the page stays: he lies down, and is up again as long after. */
  const slept = (t: number): number => { const u = (t - night[0]) / night[1], k = Math.min(1, Math.max(0, Math.min(u / 0.92, (2 - u) / 0.92))); return k * k * (3 - 2 * k); };
  const nights = (t: number): boolean => t < night[0] + 2 * night[1];
  const answers = (t: number, who: Friend): boolean => t < (touched.get(who) ?? NEVER) + ANSWERS[who] * pace;
  const out = (): void => { place = null; warmed = false; deed = null; night = [NEVER, 1]; touched.clear(); for (const d of all) d.send(0, 0, 0); };
  return {
    /** `shown`: a picture of the place stood here till now, and he is in it already. `still`: nothing is seen to move. */
    set(t: number, said: Said, shown: boolean, still: boolean) {
      pace = still ? 0 : said.pace;
      const first = place !== said.place, over = (ms: number): number => (first ? 0 : ms * pace);
      if (first) out();
      place = said.place;
      comes.send(t, 1, shown ? 0 : MS.comes * pace);
      sleeps.send(t, said.does === "sleeps" ? 1 : 0, over(TURNS.sleeps));
      works.send(t, said.does === "works" ? 1 : 0, over(MS.works));
      if (said.deed !== null && said.deed !== deed?.said && pace > 0) deed = { said: said.deed, done: doneIn(said.deed), at: t, pace };
      if (said.warmed && !warmed && !first && pace > 0) night = [t, TURNS.sleeps * pace];
      warm.send(t, said.warmed ? 1 : 0, over(TURNS.sleeps));
      warmed = said.warmed;
    },
    /** Somebody there is touched, and answers; one who still does goes on with it. */
    touch(t: number, who: Friend) { if (place !== null && pace > 0 && !answers(t, who)) touched.set(who, t); },
    /** He leaves it, over the open sea; with no `pace` it is gone. */
    leave(t: number, over: number) { if (over === 0) out(); else if (place !== null) comes.send(t, 0, MS.goes * over); },
    at(t: number): { readonly place: Place; readonly doing: Doing } | null {
      if (place !== null && comes.to === 0 && comes.still(t)) out();
      return place === null ? null : { place, doing: { comes: comes.at(t), sleeps: Math.max(sleeps.at(t), slept(t)), warm: warm.at(t), works: works.at(t), bed: warmed, deed: deed === null ? null : { done: deed.done, ms: (t - deed.at) / deed.pace }, touched: Object.fromEntries([...touched].map(([who, at]) => [who, (t - at) / pace])) } };
    },
    moving: (t: number): boolean => place !== null && (nights(t) || (deed !== null && t - deed.at < (deed.done.ends + AFTER) * deed.pace) || all.some((d) => !d.still(t)) || [...touched.keys()].some((who) => answers(t, who)) || (place.startsWith("shop") && stallMoves())),
  };
}
