// SCP-2006 (mechanics/cage/foes/scp_2006.ts): a card it has seen before in the fight scares it half as much, and the card in
// the hand says what it gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { edit, read } from "../helpers/cage-fixture.ts";
import { faceFright } from "../helpers/face-fright.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const fight = (hand: Parameters<typeof foeFight>[1], opts: FoeFightOpts = {}): FoeFight => foeFight(["scp_2006"], hand, opts);
/** The Fright on it, and what of it is panic. */
const fright = (f: FoeFight): number => lineOf(f, 0).fright + lineOf(f, 0).panic;
/** The fight after he plays a card of his hand, on it where the card is aimed; null where he cannot. */
function plays(f: FoeFight, card: number): ReturnType<typeof playIn> | null {
  const { legal } = observe(f.game, f.s);
  const on = [0, null].find((x) => legal.some((l) => l.key === `play:${f.hand[card]}${x === null ? "" : `:e${f.things[x]}`}`));
  return on === undefined ? null : playIn(f, card, on);
}
/** What each of these cards gives it, played one after the other. */
function gives(f: FoeFight, ...cards: readonly number[]): readonly number[] {
  let at = f;
  return cards.map((c) => {
    const was = fright(at);
    at = plays(at, c)!;
    return fright(at) - was;
  });
}
/** The Chills on it. */
const chills = (f: FoeFight): number => lineOf(f, 0).family.find((m) => m.id === "creeped")?.n ?? 0;
/** A card of the hand as it is read. */
function words(f: FoeFight, card: number): string {
  const { screen } = observe(f.game, f.s);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen.hand.find((c) => c.uid === f.hand[card])!.text;
}
/** The same fight with these cards seen before. */
const knowing = (f: FoeFight, ...kinds: readonly KindKey[]): FoeFight => ({ ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.own = Object.fromEntries(kinds.map((k) => [kindId(k), 1]))), f.game) as GameState });
/** The cards of the hand it has seen, by their places. */
const seen = (f: FoeFight): readonly number[] => (viewOf(f).seen ?? []).map((uid) => f.hand.indexOf(uid as (typeof f.hand)[number]));

describe("SCP-2006", () => {
  it("takes a card's Fright whole the first time and half from then on, by the card's name, with or without its +", () => {
    const f = fight(["surprise", "surprise", ["surprise", 1], "hello"]);
    const [first, again, better, other] = gives(f, 0, 1, 2, 3) as [number, number, number, number];
    const [plain, plus, hello] = [gives(f, 0), gives(f, 2), gives(f, 3)].map(([n]) => n) as [number, number, number];
    expect([first, other]).toEqual([plain, hello]);
    // Its Fright and its Loud are halved each by itself and rounded up.
    for (const [half, whole] of [[again, plain], [better, plus]] as const) expect([half, half >= whole / 2 && half <= whole / 2 + 1]).toEqual([half, true]);
  });

  it("shows which cards of the hand it has seen, and signs the one it learns", () => {
    const f = fight(["surprise", "surprise", ["surprise", 1], "hello", "put_up_bars"]);
    const once = playIn(f, 0, 0);
    expect([seen(f), seen(once)]).toEqual([[], [1, 2]]);
    expect(once.signs.map((x) => x.kind)).toEqual(["learns"]);
    expect(playIn(once, 1, 0).signs).toEqual([]);
    // A card that gives it nothing teaches it nothing.
    expect(playIn(f, 4).signs).toEqual([]);
  });

  it("takes every hit of a card whole the first time, and half of each after", () => {
    const f = fight([["over_shoulder", 0], ["over_shoulder", 0]]);
    const [first, again] = gives(f, 0, 1);
    expect(first).toBeGreaterThan(0);
    expect(again).toBeGreaterThanOrEqual(first! / 2);
    expect(again).toBeLessThan(first!);
  });

  it.each([0, 1])("gets what the card in the hand says from every card of the pool that it has seen (made better: %s)", (tier) => {
    const off: string[] = [];
    let held = 0;
    for (const k of KIND_KEYS) {
      const f = knowing(fight([[k, tier], "duck", "duck"], { bars: 6, before: (_es, c) => void Object.assign(c, { hype: 5, noise: 7, drawn: 2 }) }), k);
      const g = plays(f, 0);
      const got = g === null ? 0 : fright(g) - fright(f);
      const text = words(f, 0), noise = /Loud (\d+)[^.(]*(?:\((\d+) now\))?/.exec(text);
      const said = faceFright(text), loud = Number(noise?.[2] ?? noise?.[1] ?? 0);
      // Of a card that says no Fright its noise is all it gives; it may land more than once (Make Some Noise!). One with
      // neither gives Chills, which frighten by themselves.
      if (got === 0 || (said === null && loud === 0)) continue;
      held++;
      // A prize that its lost hits frighten it by gives half of what it was about to hit for beside the noise.
      const lost = text.includes("lost hits frighten") ? Math.ceil(Number(/\d+$/.exec(moveOf(f, 0))![0]) / 2) : 0;
      if (said !== null ? got !== said : (got - lost) % loud !== 0) off.push(`${k}${tier > 0 ? "+" : ""} gives ${got} and says ${text}`);
    }
    expect(off).toEqual([]);
    expect(held).toBeGreaterThan(40);
  });

  it("takes a card's Loud by half with it, whatever makes it louder", () => {
    const [first, again] = gives(fight(["jump_scare", "jump_scare"]), 0, 1);
    const [, loud, more] = gives(fight(["louder", "jump_scare", "jump_scare"]), 0, 1, 2);
    expect(again).toBeGreaterThanOrEqual(first! / 2);
    expect(again).toBeLessThan(first!);
    expect(loud).toBeGreaterThan(first!);
    expect(more).toBeLessThan(loud!);
  });

  it("feels Chills in full, however often it has seen the card that gives them", () => {
    const f = fight(["knitted", "knitted"]);
    const once = playIn(f, 0, 0), twice = playIn(once, 1, 0);
    expect(chills(once)).toBeGreaterThan(0);
    expect(chills(twice)).toBe(2 * chills(once));
  });

  it("forgets nothing in the cage, nor when the cage bursts", () => {
    const f = foeFight([{ key: "scp_2006", in: true }], ["hello", "hello"], { bars: 4 });
    const [first, again] = gives(f, 0, 1);
    expect(again).toBe(Math.ceil(first! / 2));
    const out = asShown(playIn(f, 0));
    expect(out.does).toBe("burst");
    const back = edit(out.after.s, (es) => void (es.enc.piles.hand = [{ uid: f.hand[1]!, paired: false }]), f.game) as GameState;
    expect(gives({ ...f, s: back }, 1)).toEqual([again]);
  });

  it.each([false, true])("hits every turn for what it says, and each of its two moves harder the next time round (Hard: %s)", (hard) => {
    let f = fight(["duck"], { hard, room: "boss_2006" });
    const lost: number[] = [];
    for (const name of ["Say Boo", "Drop the Sheet", "Say Boo", "Drop the Sheet"]) {
      const said = moveOf(f, 0), turn = asShown(f);
      expect(said).toBe(`${name} ${turn.lost}`);
      lost.push(turn.lost);
      f = turn.after;
    }
    expect(lost[1]).toBeGreaterThan(lost[0]!);
    expect(lost[2]).toBeGreaterThan(lost[0]!);
    expect(lost[3]).toBeGreaterThan(lost[1]!);
  });
});
