// The first lesson (lesson.ts): every way through each of its positions, by the game's own rules and with the orders the
// step leaves open. The asked act solves it and nothing else does, and every way that is over says what came of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { game } from "../../content/index.ts";
import type { At } from "../lesson.ts";
import { fightIn, lesson, press, steps } from "../lesson.ts";
import client from "../index.tsx";
import type { SkateObs } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { FORMS, boxAt, markup, storeAt } from "./page.tsx";

const six = steps();
type Way = { readonly did: string; readonly good: boolean; readonly says: string };

/** Every way through a step: what is done, in cards' names and ends of the turn, until it is over. */
function ways(l: Step<At>): Way[] {
  const out: Way[] = [];
  const go = (s: GameState, did: readonly string[]): void => {
    const now = lesson.at(client.engine.observe(s) as SkateObs);
    // The fight is never over: the box would have nothing to say.
    if (now === null) throw new Error(`${did.join(", ")}: the fight is over`);
    if (played(l, now)) {
      const { text, good } = told(l, now);
      return void out.push({ did: did.join(", "), good: good!, says: text });
    }
    const seen = new Set<string>();
    for (const a of legalActions(game, s)) {
      const order = lesson.order(a.key as never);
      if (order === null || !opens(l, now, order)) continue;
      const word = a.action.t === "play" ? (s.run.deck[a.action.card]!.card as string) : order;
      if (!seen.has(word)) go(press(s, a.key), [...did, word]);
      seen.add(word);
    }
  };
  go(lesson.run(l.state) as GameState, []);
  return out;
}
const all = six.map(ways);
const solve = (i: number): string[] => all[i]!.filter((w) => w.good).map((w) => w.did);

describe("the lesson", () => {
  // Regression (2026-12-24): of 12 health the first line took 6, and the 6 on his bar could be what it takes or what it leaves.
  it("begins with a line that takes another number of a foe than it leaves him", () => {
    const now = lesson.at(client.engine.observe(press(lesson.run(six[0]!.state) as GameState, "play:1")) as SkateObs)!;
    for (const [i, l] of mechOf(now.obs)!.line.lands.entries()) {
      const hp = encounterOf(now.obs)!.enemies[i]!.hp as number;
      expect(l.landing.deals).toBeGreaterThan(0);
      expect(hp - l.landing.deals).toBeGreaterThan(0);
      expect(l.landing.deals).not.toBe(hp - l.landing.deals);
    }
  });

  it("is solved by the asked act in each step, and by no other", () => {
    expect(solve(0)).toEqual(["ollie_flip"]);
    // Whichever of the two she lands on goes down.
    expect(solve(1)).toEqual(["ollie_180, land:1", "ollie_180, land:2"]);
    expect(solve(2)).toEqual(["end"]);
    // In any order, and landed on the last of them it runs on to the captain too.
    expect(new Set(solve(3).map((w) => w.replace(/^.*(?=land)/, "")))).toEqual(new Set(["land:1", "land:3"]));
    expect(solve(3).every((w) => ["ollie_180", "five_o", "nose_grab"].every((c) => w.includes(c)))).toBe(true);
    // The card that adds to the line and blocks is the one: the bigger trick leaves the blow, and the bigger Block leaves both of them up.
    expect(solve(4)).toEqual(["boneless, land:1"]);
    expect(solve(5)).toEqual(["end"]);
    // The first cannot go wrong; the others can, by what they leave open.
    expect(all.map((w) => w.some((x) => !x.good))).toEqual([false, true, true, true, true, true]);
  });

  // Regression (three strangers, 2027-01-01): the lesson's ride cost 23 health and a wipe-out for 9 points more than two landings, and all three took RIDE ON for a mistake.
  it("rides on only where that costs nothing, and the line ridden on hits for at least twice what two landings do", () => {
    const rode = six.filter((l) => l.given(l.state) === false && l.then.length === 0 && opens(l, l.state, "end")), run = (l: (typeof six)[number]): GameState => lesson.run(l.state) as GameState;
    expect(rode).toHaveLength(2);
    for (const l of rode) {
      const was = run(l), foes = (s: GameState): number => fightIn(s).enemies.length;
      expect(press(was, "endTurn:ride").run.hp).toBe(was.run.hp);
      // Landing puts nobody down there.
      for (const e of fightIn(was).enemies) expect(foes(press(was, `endTurn:land:${e.uid}`))).toBe(foes(was));
    }
    const hits = (s: GameState): number => mechOf(client.engine.observe(s) as SkateObs)!.line.lands[0]!.landing.deals;
    const put = (s: GameState): GameState => { const k = legalActions(game, s).find((a) => a.action.t === "play"); return k === undefined ? s : put(press(s, k.key as string)); };
    const twoFlips = run(six[2]!), ridden = press(twoFlips, "endTurn:ride"), landed = press(twoFlips, "endTurn:land:1");
    expect(hits(put(ridden))).toBeGreaterThanOrEqual(2 * (hits(twoFlips) + hits(put(landed))));
    for (const l of six.filter((x) => !rode.includes(x))) expect(l.shut === true || l.then.length === 0, l.over).toBe(true);
  });
});

// Regression (a stranger's first hour, 2027-01-01): RIDE ON said 14 under two blows of 4, and where the other 6 came from stood nowhere.
it.each(FORMS)("what riding on costs in a first fight can be counted together where its parts stand (%s)", (form) => {
  let seen = 0;
  for (const laid of six.map((l) => lesson.run(l.state) as GameState)) for (const line of [laid, ...legalActions(game, laid).filter((l) => l.action.t === "play").map((l) => press(laid, l.key as string))]) {
    const html = markup(storeAt(line), boxAt(form)), price = /data-price="\u2212(\d+)"/.exec(html.slice(html.indexOf('data-tail=""')))?.[1];
    // A place may hold some of them off a ride, and says so over them.
    if (price === undefined || /data-blow-does="ride"/.test(html)) continue;
    const all = (of: RegExp): number => [...html.matchAll(of)].reduce((n, m) => n + Number(m[1]), 0);
    const block = Number(/data-value-of="hero\.block"[^>]*>(\d+)/.exec(html)?.[1] ?? 0);
    expect(all(/data-splash=""[^>]* data-chip-n="(\d+)"/g) + all(/data-part="(?:closes|falls)" data-part-n="(\d+)"/g) - block, line.screen.screen).toBe(Number(price));
    seen++;
  }
  expect(seen).toBeGreaterThan(4);
});
