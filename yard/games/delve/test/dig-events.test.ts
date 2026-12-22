// The events that are dug (rule course.dig-event; content/digs.ts, mechanics/course/digsite.ts): what each swing gives and
// wakes, and what the way out costs, against what the page said before it (client/event.ts), on real maps.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../packages/core/src/index.ts";
import type { DigBlock, DigView } from "../client/event.ts";
import type { DigKey } from "../content/digs.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { beside, eyes, reach, siteOf } from "../mechanics/course/digsite.ts";
import type { Dig } from "../mechanics/course/digsite.ts";
import { waitsView } from "../mechanics/noise/index.ts";
import { DIGS, atDigs, courseRun, digPage, digStep, eventOf } from "./helpers/dig-site.ts";

const KEYS = Object.keys(DIGS) as DigKey[];
const SITES = KEYS.flatMap((key) => eventOf(key).acts.map((act) => ({ key, act })));

/** The act's count, in noises, all of it. */
const heardOf = (s: GameState): number => ((s.run.mech?.["noise" as never] ?? { count: 0 }) as { readonly count: number }).count / 10;
const cardsOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card).sort();
const goldIn = (b: DigBlock): readonly [number, number] => {
  const h = b.holds;
  return h === null ? [0, 0] : h.k === "between" ? [h.from, h.to] : h.k === "gold" ? [h.n, h.n] : [0, 0];
};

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
  const gold = now.run.gold - s.run.gold;
  expect([gold, gold]).toEqual(goldIn(block));
  const card = block.holds?.k === "card" ? [kindId(block.holds.kind)] : [];
  expect(cardsOf(now)).toEqual([...cardsOf(s), ...card].sort());
  const keepsakes = now.run.relics.length - s.run.relics.length;
  expect([keepsakes, is.got === (now.run.relics.at(-1) ?? null)]).toEqual(block.holds?.k === "keepsake" ? [1, true] : [0, is.got !== null || now.run.relics.length === 0]);
  expect(now.run.hp).toBe(s.run.hp);
  // As many opened an eye, and as many woke, as it said.
  const more = is.sleepers.filter((x, i) => x.heard > was.sleepers[i]!.heard);
  expect([more.filter((x) => !x.awake).length, more.filter((x) => x.awake).length]).toEqual([said.stirs, said.wakes]);
  // Who goes on ahead is who it said would.
  const next = waitsView(game, now.run, "next");
  if (said.wakes === 1 && was.woken.k === "waits") expect(next).toEqual(was.woken.who);
  if (said.wakes === 0 || was.woken.k === "bites") expect(next).toEqual(was.next);
  return now;
}

/** Walks on, with the noise and the health the page said the way out takes. */
function leave(s: GameState): GameState {
  const { out } = digPage(s)!;
  const { state: now } = digStep(s, out.payload);
  expect([heardOf(now) - heardOf(s), s.run.hp - now.run.hp]).toEqual([out.noise, out.hp]);
  expect(digPage(now)).toBeNull();
  return now;
}

/** The blocks she can break now. */
const within = (d: DigView): number[] => d.blocks.flatMap((b, at) => (b.swing === null ? [] : [at]));

describe("the events that are dug", () => {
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

  it.each(SITES)("$key, act $act: the gold in a block no open space touches is spread evenly over what the page says it holds", ({ key, act }) => {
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
      const d: Dig = { key: "seam", def: DIGS.seam, site, stop: "test", dug: [] };
      const heart = site.kinds.indexOf("prize");
      const shortest = (quiet: boolean): number => {
        let ways: number[][] = [[]];
        for (let n = 1; ways.length > 0; n++) {
          const next = new Map<string, number[]>();
          for (const way of ways)
            for (const at of reach(d, way)) {
              const dug = [...way, at];
              if (quiet && site.sleepers.some((x) => eyes(d, x, dug) >= d.def.wakes)) continue;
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
        expect([key, site.kinds.flatMap((k, at) => ((k === "gold" || k === "prize") && !seen.has(at) ? [at] : []))]).toEqual([key, []]);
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
