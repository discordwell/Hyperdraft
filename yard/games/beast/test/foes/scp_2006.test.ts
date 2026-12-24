// SCP-2006 (mechanics/cage/foes/scp_2006.ts): a card it has seen before in the fight scares it half as much, and the card in
// the hand says what it gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { FRIGHTENS } from "../../mechanics/cage/now.ts";
import { cageAmounts } from "../../mechanics/cage/words.ts";
import { edit, read } from "../helpers/cage-fixture.ts";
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

  // Held apart: a card that gives Chills too, for the first of them frighten it at once and in full, and Biggest Giveaway
  // Ever, which gives more for every card used up from then on, itself the first.
  it.each([0, 1])("gets what the card in the hand says from every card of the pool that it has seen (made better: %s)", (tier) => {
    const off: string[] = [];
    let held = 0;
    for (const k of KIND_KEYS.filter((x) => x !== "giveaway")) {
      const f = knowing(fight([[k, tier], "duck", "duck"], { bars: 6, before: (_es, c) => void Object.assign(c, { hype: 5, noise: 7, drawn: 2 }) }), k);
      const def = f.game.content.cards[kindId(k)]!;
      const g = plays(f, 0);
      if (g === null || def.type === "junk") continue;
      const got = fright(g) - fright(f);
      if (got === 0 || chills(g) !== chills(f)) continue;
      held++;
      const { effect } = tier > 0 ? def.upgraded : def.base;
      const words = effect.map((o) => (o.op === "mech" ? o.ev : "")), again = words.indexOf("aimAgain");
      const now = cageAmounts(read(f.s, f.game), f.hand[0]!);
      const frights = now.filter((a) => FRIGHTENS.has(words[a.op]!));
      // A card that hits more than once says one hit's number, and each hit gives it, unless each says its own.
      const times = again >= 0 && frights.every((a) => a.op < again) ? words.filter((w) => w === "aimAgain").length + 1 : 1;
      // Its Loud where the number said is not the one printed; a noise may land more than once (Make Some Noise!).
      const loud = words.indexOf("loud"), printed = loud < 0 ? 0 : (effect[loud] as { readonly n: number }).n;
      const said = frights.reduce((n, a) => n + a.n * times, 0), noise = now.find((a) => a.op === loud)?.n ?? printed;
      if (noise > 0 ? got <= said || (got - said) % noise !== 0 : got !== said) off.push(`${k}${tier > 0 ? "+" : ""} gives ${got} and says ${JSON.stringify(now)}`);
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
