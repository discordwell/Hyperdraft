// The events that are dug (rule course.dig-event; content/digs.ts, mechanics/course/digsite.ts): what each swing gives and
// wakes, and what the way out costs, against what the page said before it (client/event.ts), on real maps.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import type { DigView, Sign } from "../client/event.ts";
import type { DigKey } from "../content/digs.ts";
import { game } from "../content/index.ts";
import { freeOf } from "../mechanics/course/forge.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { waitsView } from "../mechanics/noise/index.ts";
import { DIGS, atDigs, courseRun, digPage, digStep, eventOf } from "./helpers/dig-site.ts";

const KEYS = Object.keys(DIGS) as DigKey[];
const SITES = KEYS.flatMap((key) => eventOf(key).acts.map((act) => ({ key, act })));

/** The act's count, in noises, all of it. */
const heardOf = (s: GameState): number => ((s.run.mech?.["noise" as never] ?? { count: 0 }) as { readonly count: number }).count / 10;
const cardsOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card).sort();
const oreIn = (s: GameState): number => Object.values(courseRun(s).ore).reduce((a, n) => a + n, 0);

/** What a run has of all that a sign can say, and what signs would make of it. */
const hasOf = (s: GameState) => ({ hp: s.run.hp, gold: s.run.gold, noise: heardOf(s), ore: oreIn(s), raise: freeOf(courseRun(s)), card: Object.keys(s.run.deck).length, keepsake: s.run.relics.length });
const after = (s: GameState, xs: readonly Sign[]) => xs.reduce((a, x) => ("n" in x ? { ...a, [x.k]: a[x.k] + x.n } : { ...a, [x.k]: a[x.k as "card"] + 1 }), hasOf(s));

/** One swing, with everything the page said of it checked against what it did. */
function swing(s: GameState, at: number): GameState {
  const was = digPage(s)!;
  const block = was.blocks[at]!;
  const said = block.swing!;
  const { state: now } = digStep(s, said.payload);
  const is = digPage(now)!;
  expect(block.open).toBe(false);
  expect(is.blocks[at]!.open).toBe(true);
  // It is heard for what the page said, and gives what lay there.
  expect(heardOf(now) - heardOf(s)).toBe(said.noise);
  const holds = block.either === null ? block.holds : is.arrow!.drew!.is === "true" ? block.either.gives : null;
  const gold = now.run.gold - s.run.gold;
  if (holds?.k === "between") expect([gold >= holds.from, gold <= holds.to]).toEqual([true, true]);
  else expect(gold).toBe(holds?.k === "gold" ? holds.n : 0);
  expect(oreIn(now) - oreIn(s)).toBe(holds?.k === "ore" ? holds.n : 0);
  expect(freeOf(courseRun(now)) - freeOf(courseRun(s))).toBe(holds?.k === "raise" ? holds.n : 0);
  const card = holds?.k === "card" ? [kindId(holds.kind)] : [];
  expect(cardsOf(now)).toEqual([...cardsOf(s), ...card].sort());
  const keepsakes = now.run.relics.length - s.run.relics.length;
  expect([keepsakes, is.got === (now.run.relics.at(-1) ?? null)]).toEqual(holds?.k === "keepsake" ? [1, true] : [0, is.got !== null || now.run.relics.length === 0]);
  const den = said.den || (block.either !== null && is.arrow!.drew!.is === "den");
  const takes = block.either !== null && den ? block.either.hp : said.hp;
  expect(now.run.hp).toBe(Math.min(s.run.maxHp, s.run.hp + (holds?.k === "hp" ? holds.n : 0)) - takes);
  // Its signs say as much, an arrow's one of its two ways; each swing's noise is the page's to say.
  const signs = block.signs ?? { pays: [], ways: [{ gets: [] }] };
  expect(signs.ways.map((x) => ({ ...after(s, [...signs.pays, ...x.gets]), noise: heardOf(now) }))).toContainEqual(hasOf(now));
  for (const x of said.falls) expect(is.blocks[x]!.open).toBe(true);
  expect(is.blocks.filter((b) => b.open).length - was.blocks.filter((b) => b.open).length).toBe(1 + said.falls.length + (was.woken.k === "waits" ? said.wakes : 0));
  // As many opened an eye, and as many woke, as it said.
  const turned = (f: (x: DigView["sleepers"][number]) => boolean): number => is.sleepers.filter((x, i) => f(x) && !f(was.sleepers[i]!)).length;
  expect([turned((x) => x.stirs && !x.awake), turned((x) => x.awake)]).toEqual([said.stirs, said.wakes]);
  // Who goes on ahead is who it said would.
  const next = waitsView(game, now.run, "next");
  if ((said.wakes === 1 || den) && was.woken.k === "waits") expect(next).toEqual(was.woken.who);
  if ((said.wakes === 0 && !den) || was.woken.k === "bites") expect(next).toEqual(was.next);
  // Who drew an arrow is told once, by a mark or by the arrow's own block, and never told otherwise.
  if (was.arrow?.drew != null) expect(is.arrow!.drew).toEqual(was.arrow.drew);
  else if (is.arrow?.drew != null) expect([is.arrow.drew.at, ["mark", "arrow"].includes(block.kind)]).toEqual([at, true]);
  return now;
}

/** Walks on, with the noise and the health the page said the way out takes. */
function leave(s: GameState): GameState {
  const { out } = digPage(s)!;
  const { state: now } = digStep(s, out.payload);
  expect([heardOf(now) - heardOf(s), s.run.hp - now.run.hp]).toEqual([out.noise, out.hp]);
  // What it takes of her is below 0, and noise is only ever made.
  expect(after(s, out.pays)).toEqual(hasOf(now));
  expect(digPage(now)).toBeNull();
  return now;
}

/** The blocks she can break now. */
const within = (d: DigView): number[] => d.blocks.flatMap((b, at) => (b.swing === null ? [] : [at]));

// Up to 200 runs are walked to a dig: seconds here, and a minute and a half on a full machine (2026-12-22).
describe("the events that are dug", { timeout: 300_000 }, () => {

  // Regression (found as its signs were made the places' own, 2026-12-24): to one with 9 health a star said "14 health" and took 8.
  it.each(SITES)("$key, act $act: the same with too little health for all it would take", ({ key, act }) => {
    for (const run of atDigs(key, act, 4)) {
      let s: GameState = { ...run, run: { ...run.run, hp: 9 } };
      for (let i = 0; i < 6; i++) {
        const v = digPage(s)!, near = within(v);
        if (near.length === 0) break;
        s = swing(s, near.find((at) => v.blocks[at]!.swing!.hp > 0 || v.blocks[at]!.either !== null) ?? near[0]!);
      }
      leave(s);
    }
  });
});
