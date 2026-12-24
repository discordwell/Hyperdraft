// The events that are dug (rule course.dig-event; content/digs.ts, mechanics/course/digsite.ts): what each swing gives and
// wakes, and what the way out costs, against what the page said before it (client/event.ts), on real maps.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { rngKeys, rollBelow, seed } from "../../../packages/core/src/index.ts";
import type { DigView, Sign } from "../client/event.ts";
import type { DigKey } from "../content/digs.ts";
import { game } from "../content/index.ts";
import { freeOf } from "../mechanics/course/forge.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { beside, eyes, openAt, reach, siteOf } from "../mechanics/course/digsite.ts";
import type { Dig } from "../mechanics/course/digsite.ts";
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
  it.each(SITES)("$key, act $act: every swing and the way out do what the page said", ({ key, act }) => {
    const runs = atDigs(key, act, 12);
    expect(runs.length).toBe(12);
    runs.forEach((run, n) => {
      let s = run;
      for (let i = 0; ; i++) {
        const near = within(digPage(s)!);
        if (near.length === 0 || i === 2 + n) break;
        s = swing(s, near[rollBelow(run.run.seed, rngKeys.event(act, "test", "way"), i, near.length)]!);
      }
      leave(s);
    });
  });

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

  it.each(SITES.filter((x) => DIGS[x.key].gold !== undefined))("$key, act $act: the gold in a block no open space touches is spread evenly over what the page says it holds", ({ key, act }) => {
    const rolls = new Map<string, { readonly range: readonly [number, number]; readonly fell: number[] }>();
    for (const run of atDigs(key, act, 60)) {
      let s = run;
      const first = digPage(s)!;
      // All of it, sleepers and all: every block's gold as it was first shown, then as it was found.
      for (let near = within(digPage(s)!); near.length > 0; near = within(digPage(s)!)) {
        const at = near[0]!;
        const was = s.run.gold;
        s = digStep(s, digPage(s)!.blocks[at]!.swing!.payload).state;
        const holds = first.blocks[at]!.holds;
        if (holds?.k !== "between") continue;
        const row = rolls.get(`${holds.from} to ${holds.to}`) ?? { range: [holds.from, holds.to] as const, fell: [] };
        row.fell.push(s.run.gold - was);
        rolls.set(`${holds.from} to ${holds.to}`, row);
      }
    }
    expect(rolls.size).toBeGreaterThan(0);
    for (const [says, { range: [from, to], fell }] of rolls) {
      expect([says, Math.min(...fell) >= from, Math.max(...fell) <= to]).toEqual([says, true, true]);
      const mean = fell.reduce((a, n) => a + n, 0) / fell.length;
      // Three standard errors of a mean over that many even rolls.
      const slack = (3 * (to - from + 1)) / Math.sqrt(12 * fell.length);
      expect([says, Math.abs(mean - (from + to) / 2) <= slack], `${says}: ${mean} over ${fell.length}`).toEqual([says, true]);
    }
  });

  it("the lampstone's rock has a short way that wakes a stone, and a longer one that wakes none", () => {
    for (const face of DIGS.seam.faces) {
      const site = siteOf(DIGS.seam, face);
      const d: Dig = { key: "seam", def: DIGS.seam, site, drawn: seed(1), stop: "test", dug: [] };
      const heart = site.kinds.indexOf("find");
      const shortest = (quiet: boolean): number => {
        let ways: number[][] = [[]];
        for (let n = 1; ways.length > 0; n++) {
          const next = new Map<string, number[]>();
          for (const way of ways)
            for (const at of reach(d, way)) {
              const dug = [...way, at];
              if (quiet && site.sleepers.some((x) => eyes(x, dug) >= x.wakes)) continue;
              if (at === heart) return n;
              next.set([...dug].sort((a, b) => a - b).join(), dug);
            }
          ways = [...next.values()];
        }
        return Infinity;
      };
      const [loud, quiet] = [shortest(false), shortest(true)];
      expect([face, loud < quiet, quiet < 10]).toEqual([face, true, true]);
    }
  });

  it("every block of a site that holds something can be dug out", () => {
    for (const key of KEYS)
      for (const face of DIGS[key].faces) {
        const site = siteOf(DIGS[key], face);
        const seen = new Set(site.kinds.flatMap((k, at) => (k === "open" ? [at] : [])));
        for (const at of seen) for (const x of beside(site, at)) if (site.kinds[x] !== "solid" && site.kinds[x] !== "sleeper") seen.add(x);
        expect([key, site.kinds.flatMap((k, at) => ((k === "gold" || k === "find" || k === "past") && !seen.has(at) ? [at] : []))]).toEqual([key, []]);
      }
  });

  it("the chalk arrow is true as often as not, one of the four blocks hides a mark, and what the mark says is so", () => {
    const n = 200;
    let hers = 0, first = 0;
    for (const run of atDigs("chalk", 2, n)) {
      const page = digPage(run)!;
      const looks = within(page).filter((at) => page.blocks[at]!.kind === "mark");
      const arrow = page.blocks.findIndex((b) => b.kind === "arrow");
      expect([looks.length, page.blocks[arrow]!.either]).toEqual([4, { gives: DIGS.chalk.arrow!.gives, words: "6 lake-iron ore", hp: DIGS.chalk.arrow!.bites }]);
      const tells = looks.filter((at) => digPage(swing(run, at))!.arrow!.drew !== null);
      expect(tells.length).toBe(DIGS.chalk.arrow!.marks);
      if (tells.includes(looks[0]!)) first++;
      const told = swing(run, tells[0]!);
      const says = digPage(told)!.arrow!.drew!.is;
      if (says === "true") hers++;
      const s = swing(told, arrow);
      expect([says, oreIn(s) > oreIn(run), s.run.hp < run.run.hp]).toEqual([says, says === "true", says === "den"]);
      // Struck with nobody asked, it does the same.
      expect(swing(run, arrow).run.hp).toBe(s.run.hp);
    }
    // Four standard errors of so many tosses, an even one and one in four.
    const near = (got: number, p: number): boolean => Math.abs(got - n * p) <= 4 * Math.sqrt(n * p * (1 - p));
    expect([near(hers, 1 / 2), near(first, 1 / 4)], `${hers} true, ${first} at the first look, of ${n}`).toEqual([true, true]);
  });

  it("each star of the low sky brings stones down on her, and each can be cleared of them first", () => {
    for (const face of DIGS.sky.faces) {
      const site = siteOf(DIGS.sky, face);
      const d: Dig = { key: "sky", def: DIGS.sky, site, drawn: seed(1), stop: "test", dug: [] };
      const over = (at: number, dug: readonly number[]) => site.kinds.filter((k, x) => k === "loose" && x !== at && !openAt(d, x, dug) && openAt(d, x, [...dug, at])).length;
      for (const star of site.finds.keys()) {
        expect([face, reach(d).includes(star), over(star, []) > 0]).toEqual([face, true, true]);
        // Every loose stone and block she can break without one falling, and never a star: then the star falls alone.
        let dug: number[] = [];
        for (let next: number | undefined; (next = reach(d, dug).find((at) => site.kinds[at] !== "find" && over(at, dug) === 0)) !== undefined; ) dug = [...dug, next];
        expect([face, over(star, dug)]).toEqual([face, 0]);
      }
    }
  });

  it("a run saved at one before it was dug, its choice taken, still reads what came of it and goes on", () => {
    const [run] = atDigs("well", 1, 1);
    const s = structuredClone(run!);
    const stop = s.run.map!.at!;
    (s.run.mech as Record<string, object>)["course"] = { ...courseRun(s), met: [{ act: 1, stop, event: "well", choice: 0 }] };
    expect(digPage(s)).toBeNull();
    expect(digPage(digStep(s, "event:on").state)).toBeNull();
  });
});
