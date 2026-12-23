// What is said: in a fight (client/fight/speak.ts) and between fights (client/say.ts), and that every line is said somewhere.

import { expect, test } from "vitest";
import type { Line, Moment } from "../client/fight/speak.ts";
import { speak } from "../client/fight/speak.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight } from "../client/fight/seam.ts";
import { answer, endOf } from "../client/say.ts";
import { book } from "../content/index.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import type { RunEvent, RunState } from "../rules/types.ts";
import { fighter } from "../players/fighter.ts";
import { SHE_SAYS, SHE_SAYS_IN, THEY_SAY } from "../story/said.ts";
import { begin, quick } from "./quick.ts";

type Spoken = { readonly m: Moment; readonly line: Line | null; readonly group: string };
const door = book.door;
const PARTS = Object.keys(book.cards).filter((id) => book.cards[id]?.family !== "start" && book.cards[id]?.rarity !== "burden");

/** One fight played through. `said` grows with every line; `patient`: she has blood for all of it. */
function fight(group: string, seed: number, said: Set<string>, patient = false): Spoken[] {
  const g = book.groups[group]!, blood = patient ? 400 : 70, had = Array.from({ length: g.act * 5 }, (_, i) => PARTS[(seed * 7 + i * 13) % PARTS.length]!);
  const deck: FightSetup["deck"] = [...book.starter.map((id) => ({ id, from: "start" })), ...had.map((id) => ({ id, from: "port" }))].map((c, i) => ({ ...c, uid: `c${i}`, level: 0, way: null }));
  let at = door.start({ seed, act: g.act, rank: g.rank, group, foes: g.foes, deck, people: [], arms: Array.from({ length: 4 + g.act }, () => "plain"), blood, bloodMax: blood, containers: 9, lights: 30, city: 0, rules: book.numbers.rules, begins: [], carry: {} });
  const next = fighter("QUICK", seed), out: Spoken[] = [];
  let spoke: Moment["spoke"] = { her: null, them: null };
  for (let i = 0; i < 400 && door.over(at) === null; i++) {
    const key = next(at), { state, events } = door.step(at, door.read(at, key)!), before = door.see(at) as Fight;
    const m: Moment = { key, events: events as readonly Ev[], before, after: door.see(state) as Fight, said: new Set(said), spoke };
    const line = speak(m);
    if (line !== null) { said.add(line.says); spoke = { ...spoke, [line.who === "her" ? "her" : "them"]: before.turn }; }
    out.push({ m, line, group }); at = state;
  }
  return out;
}
const GROUPS = Object.keys(book.groups);
/** Every group, one after another, as if it were one run. */
const all = (seed: number, said = new Set<string>()): Spoken[] => GROUPS.flatMap((g) => fight(g, seed, said));
const lines = (of: readonly Spoken[]): readonly (Spoken & { readonly line: Line })[] => of.filter((x): x is Spoken & { readonly line: Line } => x.line !== null);

/** What she says while a run goes by with presses as they fall, its fights over at once. */
function wander(seed: number, said: Set<string>): void {
  let s: RunState = begin(seed), dice = seed, seen = quick.observe(s);
  for (let i = 0; i < 400 && quick.ended(s) === null; i++) {
    const keys = quick.legal(s), roll = (dice = (Math.imul(dice, 48271) >>> 0) % 2147483647), won = keys.filter((a) => a.key !== "f:lose"), a = won[roll % won.length]!;
    const r = quick.step(s, a.key);
    if (!r.ok) throw new Error(r.why);
    const now = quick.observe(r.state), line = answer(r.events.filter((e): e is Exclude<RunEvent, { e: "fight" }> => e.e !== "fight"), a, now, seen, said);
    if (line !== null) said.add(line);
    [s, seen] = [r.state, now];
  }
}

test("every line she has and every line of theirs is said somewhere", () => {
  const every = [SHE_SAYS, SHE_SAYS_IN[2], SHE_SAYS_IN[3], THEY_SAY].flatMap((of) => Object.values(of).flat());
  expect(new Set(every).size).toBe(every.length);
  // What was heard counts as said, so that what is left comes up.
  const heard = new Set<string>(), left = (): string[] => every.filter((x) => !heard.has(x));
  for (let seed = 1; seed <= 15 && left().length > 0; seed++) {
    for (const g of GROUPS) fight(g, seed, heard, seed % 2 === 0);
    for (let i = 0; i < 12; i++) wander(seed * 12 + i, heard);
  }
  expect(left()).toEqual([]);
}, 240_000);

test("at most one line for an act, hers once a turn, theirs not two turns running, and none twice", () => {
  const spoken = all(3), said = lines(spoken).map((x) => x.line.says);
  expect(new Set(said).size).toBe(said.length);
  for (const { m, line, group } of lines(spoken)) {
    expect(line.at).toBeGreaterThanOrEqual(0);
    expect(line.at).toBeLessThanOrEqual(m.events.length);
    // But for the one that belongs to the story: the last ship comes open.
    if (line.who === "her") { if (line.says !== SHE_SAYS.brokenOpen[0]) expect(m.spoke.her).not.toBe(m.before.turn); }
    else {
      expect([...m.before.foes, ...m.after.foes].map((f) => f.id)).toContain(line.who);
      if (group !== "everythingInItsPlace" && m.spoke.them !== null) expect(m.before.turn - m.spoke.them).toBeGreaterThan(1);
    }
  }
  // Most moments pass without any.
  expect(said.length).toBeLessThan(spoken.length / 2);
});

test("an act taken back and done again says the same", () => {
  for (const { m, line } of all(5)) expect(speak(structuredClone(m))).toEqual(line);
});

test("the last ship: one department after another until it comes open, then what was in it, then him", () => {
  for (const seed of [1, 2, 3, 4]) {
    const them = lines(fight("everythingInItsPlace", seed, new Set(), true)).filter((x) => x.line.who !== "her" || x.line.says === SHE_SAYS.brokenOpen[0]).map((x) => x.line.says);
    const at = them.indexOf(SHE_SAYS.brokenOpen[0]), before = at < 0 ? them : them.slice(0, at), after = at < 0 ? [] : them.slice(at + 1);
    expect(before.length).toBeGreaterThan(0);
    expect(before).toEqual(THEY_SAY.departments.slice(0, before.length));
    expect(after).toEqual(THEY_SAY.provost.slice(0, after.length));
  }
});

test("a ship with nobody aboard says nothing, and neither does Seen and Not Heard", () => {
  for (const { m, line } of lines([1, 2, 3].flatMap((seed) => all(seed)))) {
    const who = [...m.before.foes, ...m.after.foes].find((f) => f.id === line.who)?.kind;
    expect(["blockship", "cable", "fireship", "seenAndNotHeard"]).not.toContain(who);
  }
});

test("a line of theirs folds into three beside the ship", () => {
  for (const line of Object.values(THEY_SAY).flat()) expect(line.length).toBeLessThanOrEqual(60);
});

// 2026-12-22: 40 of 93 won runs had him aboard and could print a card from him all the same.
test("no card comes from Wilf while he is aboard again", () => {
  const s = begin(1), home = { act: 2, day: 9, what: "home", id: "palm" } as const;
  const ends = (state: RunState): string => endOf(quick.observe(state), true).says.join(" ");
  expect(ends({ ...s, story: [home] })).toContain("card from Wilf");
  const back = ends({ ...s, story: [home], people: [{ id: "wilf", counts: {} }] });
  expect(back).not.toContain("card from Wilf");
  expect(back).toContain("Wilf's been to look at a flat");
  expect(ends(s)).not.toContain("card from Wilf");
});

test("she calls a wound shut or stopped only when it bleeds nothing", () => {
  // Player seven (2026-12-22): "It's shut.", over a wound of 14 under a hand of 4.
  let said = 0;
  for (let seed = 1; seed <= 6; seed++) for (const g of GROUPS) for (const { m, line } of lines(fight(g, seed, new Set(), seed % 2 === 0))) {
    if (!/It's shut|It's stopped/.test(line.says)) continue;
    const rib = Number(/^grab:[^:]+:w(\d)$/.exec(m.key)?.[1]);
    expect(rules.ends(m.after).events.filter((e) => e.t === "bleed" && e.rib === rib && (e.n ?? 0) > 0)).toEqual([]);
    said++;
  }
  expect(said).toBeGreaterThan(0);
});
