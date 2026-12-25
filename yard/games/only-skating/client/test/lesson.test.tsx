// The first lesson (lesson.ts): every way through each of its positions, by the game's own rules and with the orders the
// step leaves open. The asked act solves it and nothing else does, and every way that is over says what came of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { game } from "../../content/index.ts";
import type { At } from "../lesson.ts";
import { lesson, press, steps } from "../lesson.ts";
import { SHEET } from "../sheet.ts";
import client from "../index.tsx";
import type { SkateObs } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf, layoutFor } from "../table.tsx";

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
    expect(solve(3)).toEqual(["ollie_flip, ollie_180, land:1", "ollie_180, ollie_flip, land:1"]);
    // The card that adds to the line and blocks is the one: the bigger trick leaves the blow, and the bigger Block leaves both of them up.
    expect(solve(4)).toEqual(["boneless, land:1"]);
    expect(solve(5)).toEqual(["end"]);
    // The first cannot go wrong; the others can, by what they leave open.
    expect(all.map((w) => w.some((x) => !x.good))).toEqual([false, true, true, true, true, true]);
  });

  // Regression (two eyes, 2026-12-24): her words lay over her as she jumped, and over the place's sentence that they asked for.
  it("has its words clear of her, of the foes and of a place's sentence, at every step and size", () => {
    const rule = (selector: string): string => SHEET.split("\n").find((x) => x.startsWith(`[data-region="lesson"]${selector} {`))!;
    /** A rule's shares of the page, as the sheet has them. */
    const at = (selector: string, of: string): number => Number(new RegExp(`${of}: ([\\d.]+)%`).exec(rule(selector))![1]) / 100;
    // How far her arms go as she rides, in her heights, and half a foe's sign, to the side of where he shows it.
    const forms = { desk: { of: `[data-form="desk"]`, arms: 0.75, sign: 40 }, phone: { of: `[data-form="phone"]:not([data-low][data-waits])`, arms: 0.75, sign: 28 } };
    // They hang from the page's top: on the wall under her they lay over the line that they speak of.
    for (const { of } of Object.values(forms)) expect(rule(of)).not.toMatch(/\b(top|bottom):/);
    for (const [w, h, form] of [[1728, 934, "desk"], [1280, 720, "desk"], [1024, 768, "desk"], [844, 390, "phone"], [712, 300, "phone"], [932, 430, "phone"]] as const) {
      const got = boxFor({ w, h }, form);
      if (!got.ok) throw new Error(`${w}x${h} draws no box`);
      const { of, arms, sign } = forms[form], left = at(of, "left") * got.box.size.w, right = left + at(of, "max-width") * got.box.size.w;
      for (const [i, l] of six.entries()) {
        const { hero, foes } = layoutFor(got.box, encounterOf(l.state.obs)!), says = `step ${i + 1} at ${w} by ${h}`;
        // What the place asks is read at the page's top: the words stand low, on the tray, till it is done.
        if (mechOf(l.state.obs)!.line.spot.trick !== null) { expect(l.low, says).toBe(true); continue; }
        expect(left, says).toBeGreaterThanOrEqual(hero.feet.x + hero.height * arms);
        expect(right, says).toBeLessThanOrEqual(Math.min(...foes.map((f) => f.intent.x)) - sign);
      }
    }
    expect(six.filter((l) => l.low === true)).toHaveLength(1);
  });

  // A stranger (2026-12-24) had never been told that what a landing has left over runs on to the next of them: here it is
  // seen, one number through both, and the same number on the page before she lands it.
  it("fells two in a row with one landing, what the first leaves over being all that the second has", () => {
    const lay = ["ollie_flip", "ollie_180"].reduce((s, card) => press(s, legalActions(game, s).find((a) => a.action.t === "play" && s.run.deck[a.action.card]!.card === card)!.key), lesson.run(six[3]!.state) as GameState);
    const now = lesson.at(client.engine.observe(lay) as SkateObs)!, { landing } = mechOf(now.obs)!.line.lands[0]!, [first, second] = encounterOf(now.obs)!.enemies;
    expect(landing.deals).toBe((first!.hp as number) + (second!.hp as number));
    expect(landing.fells).toEqual([first!.uid, second!.uid]);
  });

  it("says what the rules did", () => {
    const say = (i: number, did: string): string => all[i]!.find((w) => w.did === did)!.says;
    expect(six.map((l) => told(l, l.state).text)).toEqual([
      "Click Ollie Flip, then the stage.",
      "One energy left. Play the one that drops somebody.",
      "He has 42 left, and this only hits for 20. RIDE ON: the line stays, less one flip.",
      "Same two again.",
      "One energy. Drop the front one, and don't let the other one hurt me.",
      "Every place has a trick. Read this one's, then do it.",
    ]);
    expect(say(1, "ollie_180, land:1")).toBe("A flip and a spin hit for 20. Two flips are only 15.");
    expect(say(1, "ollie_flip, land:1")).toBe("Two flips are only 15. A flip and a spin hit for 20.");
    expect(say(3, "ollie_flip, ollie_180, land:1")).toBe("Both down: what's left over hits the next one. Landed twice, it's only 40.");
    expect(say(4, "ollie, land:1")).toBe("He's down, but the other one got me for 3.");
    // A plain card's damage goes on after the multiplier, and the step says so while both numbers stand on the page.
    const boneless = legalActions(game, lesson.run(six[4]!.state) as GameState).find((a) => a.action.t === "play" && (lesson.run(six[4]!.state) as GameState).run.deck[a.action.card]!.card === "boneless")!;
    const line = lesson.at(client.engine.observe(press(lesson.run(six[4]!.state) as GameState, boneless.key)) as SkateObs)!;
    expect(told(six[4]!, line).text).toBe("The white 4 isn't multiplied. LAND it on the front one.");
    expect(say(5, "land:1")).toBe("All three hit me, for 15.");
    // "One energy less", and the line up, after the ride.
    const next = encounterOf(six[3]!.state.obs)!;
    expect(next.energy).toBe(next.energyPerTurn - 1);
    expect(mechOf(six[3]!.state.obs)!.line.cards).toHaveLength(2);
    // Nothing of the second step's landing runs on to the other one, which only the fourth step tells of (2026-12-24).
    const two = six[1]!.state, [one, other] = encounterOf(two.obs)!.enemies.map((e) => e.hp), hit = mechOf(lesson.at(client.engine.observe(press(lesson.run(two) as GameState, "play:3")) as SkateObs)!.obs)!.line.lands[0]!.landing.deals;
    expect([hit, one, other]).toEqual([20, 20, 20]);
    // And the flip that was on its bar is spent, while the spin it saved is still there.
    const bar = (i: number) => mechOf(six[i]!.state.obs)!.line.bar;
    expect([bar(2).flip, bar(2).spin, bar(3).flip, bar(3).spin]).toEqual([1, 1, 0, 1]);
  });
});
