// His people as cards (fight/joins.ts) against the three chairs of today, played by whoever knows the game: whole runs, a line of JSON for each.
//   node games/make-them-work/players/people.ts --mode people|chairs --seed 1 --runs 2 [--who knows|looks] [--difficulty hard]
//       [--likes power|taste|any|worst]   whom he takes: whoever the counts say is worth most (players/power.ts), the test player's own taste, whoever comes, whoever is worth least
//       [--most 5] [--least 2]       how many of his people at the most, and nobody he likes less
//       [--cards good|any|none|same]      how he takes cards: by what they are worth, whichever, none
//       [--patience 105]             another patience than his difficulty gives him
//       [--tune '{"certain":3}']     other numbers than fight/joins.ts `TUNE`

import { parseArgs } from "node:util";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { game, withChairs } from "../content/index.ts";
import type { Shown } from "../fight/door.ts";
import { TUNE, whoOf } from "../fight/joins.ts";
import { HIGHER_THERE, type Higher } from "../fight/people.ts";
import { type Fight, freeSeats } from "../fight/rules.ts";
import { lot } from "./power.ts";
import { type How, kit, whole } from "./run.ts";
import { EXPERT, NEWCOMER } from "./think.ts";

/**
 * What each is worth beside two others: half of the patience they save in a fight (players/power.ts `with2`, 172 fights of all four acts, 30 December 2026, ±1 to 2 on this scale). By the values of the evening before,
 * from before whoever has others work passed over whoever else does, he took the Senior Partner and the Thought Leader first.
 */
export const POWER: Readonly<Record<string, number>> = {
  headofno: 8, brand: 8.2, chief: 7.4, vest: 6.5, rocket: 6, fund: 7.7, rival: 7.6, efficiency: 5.8, reception: 6.6, otherdept: 5.8, coach: 5.7, department: 5.7, copyowner: 5.5,
  review: 5.4, morning: 5.4, night: 5.1, podcast: 5.1, lobbyist: 4.9, newsletter: 4.9, growth: 4.8, founder: 4.7, angel: 4.5, assistant: 3.9, press: 3.8, carwash: 3.7, survey: 3.7,
  partner: 3.7, passive: 3.4, philanthropist: 3.3, triathlon: 3.1, middleman: 3, poster: 2.8, recruiter: 2.8, club: 2.7, lawyer: 2.7, valedictorian: 2.7, doctor: 2.2, recovery: 2.2, dean: 2,
  kinder: 1.7, covers: 1.7, remote: 1.5, consultant: 1.5, runclub: 1.4, hustles: 1.4, intern: 1.3, banker: 1.2, door: 1, earlybird: 0.9, hand: 0.7, interim: 0.5, retired: 0.2, working: 0,
  // Counted anew the same day, when each step of an executive added one: those of the third place of The Frontier, and the first in the list above. The Head of No is a guess: he saved 26 with 25 a day.
  rulekeeper: 8.8, yesman: 4, gardener: 2.9, bridge: 0.3,
};

export type Whole = { readonly seed: number; readonly won: boolean; readonly act: number; readonly lostTo: string | null; readonly people: readonly string[]; readonly things: number; readonly fights: readonly { readonly act: number; readonly rank: string; readonly won: boolean; readonly days: number; readonly cost: number; readonly days1: number; readonly end: number; readonly free: number; readonly home: number; /** Who was set down, and on which day. */ readonly sat: readonly (readonly [string, number])[]; readonly left: number }[] };

export function play(seed: number, mode: string, who: string, difficulty: Difficulty, how: How, patience?: number): Whole {
  const run = game.rules, player = whole(kit[who as "knows"](seed), who === "knows" ? EXPERT : NEWCOMER, who === "knows" ? Infinity : null, new Set(), null, how), fights: Whole["fights"][number][] = [];
  let s = run.newRun({ seed, difficulty }), now: { from: number; days1: number; home: number; sat: [string, number][]; free: number } | null = null;
  if (mode === "chairs") s = withChairs(s);
  if (patience !== undefined) s = { ...s, health: patience, healthMax: patience };
  while (run.ended(s) === null) {
    const key = player(s), { place, act, health } = s, r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, ${key}: ${r.why}`);
    if (place.at === "fight" && s.asks.length === 0) {
      const was = place.fight as Fight, at = (now ??= { from: health, days1: was.crew.length, home: 0, sat: [], free: 99 });
      for (const e of r.events) if (e.e === "fight") {
        const { ev, fight } = e.event as Shown;
        for (const x of ev) if (x.t === "home") at.home++; else if (x.t === "join" && x.man.card !== undefined) at.sat.push([x.man.who, was.day]);
        at.free = Math.min(at.free, freeSeats(fight));
        if (was.day === 1) at.days1 = fight.crew.length;
        if (fight.over !== null) (fights.push({ act, rank: place.rank, won: fight.over === "won", days: fight.day, cost: at.from - fight.patience, days1: at.days1, end: fight.crew.length, free: at.free, home: at.home, sat: at.sat, left: s.deck.filter((c) => whoOf(c.id) !== null).length - at.sat.length }), (now = null));
      }
    }
    s = r.state;
  }
  return { seed, won: run.ended(s) === "won", act: s.act, lostTo: s.tally.lostTo, people: mode === "people" ? s.deck.flatMap((c) => (whoOf(c.id) === null ? [] : [whoOf(c.id)! + "+".repeat(c.level)])) : s.own.along, things: s.deck.filter((c) => whoOf(c.id) === null).length, fights };
}

if (process.argv[1] === import.meta.filename) {
  const { values: v } = parseArgs({ options: { mode: { type: "string", default: "people" }, seed: { type: "string", default: "1" }, runs: { type: "string", default: "1" }, who: { type: "string", default: "knows" }, difficulty: { type: "string", default: "hard" }, likes: { type: "string", default: "taste" }, most: { type: "string", default: "8" }, least: { type: "string", default: "2" }, cards: { type: "string", default: "good" }, tune: { type: "string", default: "{}" }, patience: { type: "string" } } });
  const t = JSON.parse(v.tune) as Partial<typeof TUNE> & { readonly higher?: Partial<Higher> };
  Object.assign(HIGHER_THERE, t.higher);
  Object.assign(TUNE, t, { takes: { ...TUNE.takes, ...t.takes }, costs: { ...TUNE.costs, ...t.costs } });
  for (let seed = Number(v.seed); seed < Number(v.seed) + Number(v.runs); seed++) {
    const likes: How["likes"] = v.likes === "taste" ? undefined : v.likes === "any" ? ((n) => (who: string) => 3 + lot(seed, n++, who))(0) : v.likes === "worst" ? (who) => 9 - POWER[who]! : (who) => POWER[who]!;
    const cards: How["cards"] = v.cards === "good" ? undefined : v.cards === "none" ? () => null : (of, s) => `card:${of[Math.floor(lot(seed, s.path.length, s.deck.length) * of.length)]}`;
    console.log(JSON.stringify(play(seed, v.mode!, v.who!, v.difficulty as Difficulty, { ...(likes === undefined ? {} : { likes }), ...(cards === undefined ? {} : { cards }), most: Number(v.most), least: Number(v.least) }, v.patience === undefined ? undefined : Number(v.patience))));
  }
}
