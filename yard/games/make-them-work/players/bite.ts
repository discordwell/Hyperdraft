// Where a fight hurts and who does the work: whole runs of whoever knows the game, a line of JSON for each, read by bites.ts.
//   node games/make-them-work/players/bite.ts --seed 1 --runs 2 [--mode chairs|people] [--who knows|looks] [--difficulty hard|regular]
//       [--row power|shrugs|heads|emails|calls|days|taste|any]   whom he takes along: whoever the counts say is worth most, or whoever goes with one way of winning
//       [--cards good|any|none|bare]   how he takes cards: `none` passes every reward and still buys, `bare` does neither
//       [--most 5]                    where his people are cards: how many of them at the most
//       [--patience 105] [--rule late=10,mends=4] [--tune '{"certain":3}']     other numbers, for this count only
//       [--change '{"you":{"up":[{"cost":0}]}}']     other cards, for this count only
//       [--taste '{"over":1}']     another test player (run.ts `TASTE`)
//       [--round '{"who":"night","mates":["lawyer","newsletter","working","banker"],"cards":["emails"]}']     a run built round one list: these people before all others, and these cards by kind or by name (run.ts `Round`; `"way":"emails"` or `"outdoing"`: by what they are worth there)

import { parseArgs } from "node:util";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { game, withChairs } from "../content/index.ts";
import { words } from "../content/words.ts";
import type { Shown } from "../fight/door.ts";
import { CARDS } from "../fight/cards.ts";
import { TUNE, whoOf } from "../fight/joins.ts";
import { BUILDINGS, HIGHER_THERE, HIGHER_TODAY, type Higher, PEOPLE, SHRUGS, howMany, readWho } from "../fight/people.ts";
import { type Fight, apply, clone } from "../fight/rules.ts";
import { POWER } from "./people.ts";
import { lot } from "./power.ts";
import { type How, type Round, TASTE, kit, whole } from "./run.ts";
import { EXPERT, NEWCOMER } from "./think.ts";

/** Whoever is good beside anybody, and whom somebody takes who goes for one way of winning: the first of each is who hands the hours over. Anybody else counts a tenth of what they are worth. */
const BESIDE = { morning: 8, vest: 7.5, partner: 7, brand: 6, efficiency: 5 };
export const ROWS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  shrugs: { ...BESIDE, recovery: 10 },
  heads: { ...BESIDE, poster: 10, runclub: 5.5 },
  emails: { ...BESIDE, night: 10, lawyer: 9, banker: 6.5 },
  calls: { ...BESIDE, hustles: 10, chief: 8.5, consultant: 7.6 },
  days: { ...BESIDE, triathlon: 10 },
};
const likesOf = (row: string, seed: number): How["likes"] => {
  if (row === "taste") return undefined;
  if (row === "any") return ((n) => (who: string) => 3 + lot(seed, n++, who))(0);
  const some = ROWS[row];
  return some === undefined ? (who) => POWER[who]! : (who) => some[who] ?? POWER[who]! / 10;
};

export type Day = {
  /** Whether it ended with a night; the hours of each, by who they are, a card's under "card"; what it cost him: what the room took, what Doug's own work took, and how much of it whoever sits at the top took. */
  readonly night: boolean; readonly by: Readonly<Record<string, number>>; readonly room: number; readonly tired: number; readonly top: number; readonly held: number;
  /** How often whoever sits at the top worked, how many cards were played, and how many sat in both rows as it ended. */
  readonly topWorks: number; readonly plays: number; readonly crew: number; readonly up: number;
  /** Whether a night would have won it as the day began, before any card. */
  readonly sure: boolean;
  /** How many of theirs sat in his row as it ended, and who went home that day: whoever signed and found no seat, an Intern for somebody who signed, somebody he sent or set another one down on. */
  readonly theirs: number; readonly noSeat: number; readonly madeRoom: number; readonly sent: number;
};
export type Bite = { readonly group: string; readonly act: number; readonly rank: string; readonly won: boolean; readonly from: number; readonly bore: number; readonly to: number; readonly came: number; /** What came back after it, of so much. */ readonly back: number; readonly of: number; readonly days: readonly Day[]; readonly along: readonly string[] };
export type Bitten = { readonly seed: number; readonly won: boolean; readonly act: number; readonly most: number; readonly lostTo: string | null; readonly people: readonly string[]; readonly deck: readonly string[]; readonly fights: readonly Bite[] };

type Open = { group: string; act: number; rank: string; from: number; bore: number; along: readonly string[]; days: Day[]; day: Loose; last: Fight };
type Loose = { noSeat: number; madeRoom: number; sent: number; by: Record<string, number>; room: number; tired: number; top: number; held: number; topWorks: number; plays: number; sure: boolean };
const sure = (f: Fight): boolean => apply(clone(f), "ot").over === "won";
const fresh = (f: Fight): Loose => ({ noSeat: 0, madeRoom: 0, sent: 0, by: {}, room: 0, tired: 0, top: 0, held: 0, topWorks: 0, plays: 0, sure: sure(f) });

export function bite(seed: number, mode: string, who: "knows" | "looks", difficulty: Difficulty, how: How, patience?: number, /** Cards he neither takes nor buys. */ never: ReadonlySet<string> = new Set(), round: Round | null = null): Bitten {
  const run = game.rules, player = whole(kit[who](seed), who === "knows" ? EXPERT : NEWCOMER, who === "knows" ? Infinity : null, never, round, how), fights: Bite[] = [];
  let s = run.newRun({ seed, difficulty }), now: Open | null = null;
  if (mode === "chairs") s = withChairs(s);
  if (patience !== undefined) s = { ...s, health: patience, healthMax: patience };
  const most = s.healthMax;
  while (run.ended(s) === null) {
    const key = player(s), { place, act, health } = s, r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, ${key}: ${r.why}`);
    if (place.at === "fight" && s.asks.length === 0) {
      const was = place.fight as Fight;
      const at: Open = (now ??= { group: was.group, act, rank: place.rank, from: health, bore: health - was.patience, along: was.crew.slice(1).map((m) => m.who), days: [], day: fresh(was), last: was });
      if (key.startsWith("f:play")) at.day.plays++;
      for (const e of r.events) if (e.e === "fight") {
        const { ev, fight } = e.event as Shown, names = new Map([...was.crew, ...was.room, ...was.lift].map((m) => [m.id, m])), d = at.day;
        for (const x of ev) {
          if (x.t === "join" || x.t === "arrive" || x.t === "poach") names.set(x.man.id, x.man);
          if (x.t === "work" && x.side === 1 && names.get(x.id)?.top === true) d.topWorks++;
          if (x.t === "tired") d.tired += x.n;
          if (x.t === "home") {
            if (!was.crew.some((m) => m.id === x.id) && names.get(x.id)?.who !== undefined && !key.includes("seat")) d.noSeat++;
            else if (key.startsWith("f:seat") || key.startsWith("f:play")) d.sent++;
            else d.madeRoom++;
          }
          if (x.t !== "strike") continue;
          const m = names.get(x.by), whose = x.by === 0 ? "card" : (m?.who ?? "?");
          if (x.side === 0) d.by[whose] = (d.by[whose] ?? 0) + x.n - x.held;
          else (d.room += x.n - x.held), (d.held += x.held), m?.top === true && (d.top += x.n - x.held);
        }
        at.last = fight;
        if (key === "f:end" || key === "f:ot" || fight.over !== null) (at.days.push({ night: key === "f:ot", ...d, crew: fight.crew.length, up: fight.room.length, theirs: fight.crew.filter((m) => m.who !== "doug" && m.card === undefined && m.id > fight.along + 1).length }), (at.day = fresh(fight)));
        if (fight.over !== null) {
          const { last, day: _, ...rest } = at, back = r.state.act > act || run.ended(r.state) !== null ? 0 : r.state.health - fight.patience;
          fights.push({ ...rest, won: last.over === "won", to: last.patience, came: last.came, back, of: most - fight.patience });
          now = null;
        }
      }
    }
    s = r.state;
  }
  return { seed, won: run.ended(s) === "won", act: s.act, most, lostTo: s.tally.lostTo, people: mode === "people" ? s.deck.flatMap((c) => (whoOf(c.id) === null ? [] : [whoOf(c.id)! + "+".repeat(c.level)])) : s.own.along, deck: s.deck.filter((c) => whoOf(c.id) === null).map((c) => c.id + "+".repeat(c.level)), fights };
}

/**
 * Numbers of the fight, of people and of buildings, for one count only: `late=10,mends=4`, `recovery.n=1`, `act3.weeks=1.5` (everybody's but the boss's), `act3.top=1.2`,
 * `act3.day=1` (when he comes down), `act3.first=5`, `act3.least=6`, `act3.step=1` (so many steps more for everybody but him), `act3.boss=1` (and for him).
 */
export function turned(rule: string): void {
  for (const [name, x] of rule.split(",").filter(Boolean).map((x) => x.split("=") as [string, string])) {
    const [who, what] = name.split("."), n = Number(x);
    if (name === "shrugs") SHRUGS.every = n;
    else if (what === undefined) (game.content.numbers.rules as Record<string, number>)[name] = n;
    else if (!who!.startsWith("act")) (PEOPLE[who!] as unknown as Record<string, number>)[what] = n;
    else for (const b of Object.values(BUILDINGS)) {
      if (!who!.slice(3).includes(String(b.act))) continue;
      const w = b as { weeks: readonly number[]; top: readonly [string, number, number]; first: number; least: number; who: readonly (readonly string[])[] };
      if (what === "weeks") w.weeks = w.weeks.map((k) => k * n);
      else if (what === "top") w.top = [w.top[0], w.top[1], Math.round(w.top[2] * n)];
      else if (what === "day") w.top = [w.top[0], n, w.top[2]];
      else if (what === "boss") w.top = [((r) => `${r[0]}*${r[1] + n}`)(readWho(w.top[0])), w.top[1], w.top[2]];
      else if (what === "step") w.who = w.who.map((g) => g.map((id) => ((r) => `${r[0]}*${r[1] + n}${howMany(id) > 1 ? ` x${howMany(id)}` : ""}`)(readWho(id))));
      else (w as unknown as Record<string, number>)[what] = n;
    }
  }
}

/** Other cards, for one count only. The kit keeps each face from the first time it was asked for, and some are while the game loads: without the second half two counts of 60 runs with a changed card were the same to the letter (30 December 2026). */
export function changed(json: string): void {
  for (const [id, card] of Object.entries(JSON.parse(json) as Record<string, object>)) {
    const c = Object.assign(CARDS[id]!, card);
    for (let level = 0; level <= c.up.length; level++) Object.assign(words.face(id, level), { cost: c.cost, does: c.does }, ...c.up.slice(0, level));
  }
}

if (process.argv[1] === import.meta.filename) {
  const { values: v } = parseArgs({ options: { mode: { type: "string", default: "people" }, seed: { type: "string", default: "1" }, runs: { type: "string", default: "1" }, who: { type: "string", default: "knows" }, difficulty: { type: "string", default: "hard" }, row: { type: "string", default: "power" }, cards: { type: "string", default: "good" }, most: { type: "string", default: "8" }, patience: { type: "string" }, rule: { type: "string", default: "" }, tune: { type: "string", default: "{}" }, change: { type: "string", default: "{}" }, taste: { type: "string", default: "{}" }, round: { type: "string" } } });
  const t = JSON.parse(v.tune) as Partial<typeof TUNE> & { readonly higher?: Partial<Higher>; readonly today?: Partial<Higher> };
  Object.assign(HIGHER_THERE, t.higher);
  Object.assign(HIGHER_TODAY, t.today);
  Object.assign(TUNE, t, { takes: { ...TUNE.takes, ...t.takes }, costs: { ...TUNE.costs, ...t.costs } });
  turned(v.rule);
  Object.assign(TASTE, JSON.parse(v.taste));
  changed(v.change);
  const round = v.round === undefined ? null : (JSON.parse(v.round) as Round), first = round === null ? [] : [round.who, ...round.mates];
  for (let seed = Number(v.seed); seed < Number(v.seed) + Number(v.runs); seed++) {
    const plain = likesOf(v.row, seed), likes: How["likes"] = round === null ? plain : (who) => (first.includes(who) ? 20 - first.indexOf(who) : (plain?.(who) ?? 1)), cards: How["cards"] = v.cards === "good" ? undefined : v.cards === "none" || v.cards === "bare" ? () => null : (of, s) => `card:${of[Math.floor(lot(seed, s.path.length, s.deck.length) * of.length)]}`;
    console.log(JSON.stringify(bite(seed, v.mode, v.who as "knows", v.difficulty as Difficulty, { ...(likes === undefined ? {} : { likes }), ...(cards === undefined ? {} : { cards }), most: Number(v.most), least: v.row === "power" || v.row === "taste" ? 2 : 0 }, v.patience === undefined ? undefined : Number(v.patience), v.cards === "bare" ? new Set(Object.keys(CARDS)) : undefined, round)));
  }
}
