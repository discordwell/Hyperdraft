// More cards of 2026-12-24, played in a fight as the page plays them: Hold It In keeps his other cards quiet and saves up
// their noise; Just a Rehearsal gives back what he played, louder; I'll Pay You to Get In lets a thing in for his prize money. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { enemyDef, faceNow } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { cageOps } from "../../mechanics/cage/data.ts";
import { landsNow } from "../../mechanics/cage/lands.ts";
import { asksAt } from "../../mechanics/cage/index.ts";
import { cageAmounts, hornNow } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { foeFight, lineOf, playIn, press, thingId } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const now = (f: FoeFight) => read(f.s, f.game);
/** What its horn says now, and what a hush takes off that. */
function horn(f: FoeFight, i: number): { readonly n: number; readonly hushed?: number } {
  const es = now(f), uid = f.hand[i] as CardUid, loud = faceNow(es, uid)!.effect.length - 1;
  const said = cageAmounts(es, uid).find((a) => a.op === loud);
  return said === undefined ? { n: 0 } : { n: said.n, ...(said.hushed === undefined ? {} : { hushed: said.hushed }) };
}
const fright = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);
const loudOf = (k: KindKey): number => KINDS[k].base.loud;
/** A fight whose first card is Hold It In, before two that hear and nothing else. */
const holding = (rest: readonly Entry[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}, row: readonly ThingPut[] = ["monitor", "eyes"]): FoeFight => foeFight(row, [["hold_it_in", tier], ...rest], opts);

describe("Hold It In", () => {

  // As asked, 2026-12-24: the better face saves what the plain one saves, and the cage does not hear it when it comes out.
  it.each(TIERS)("keeps every other card quiet and lands all their noise at once, at the plain face in the cage too (tier %i)", (tier) => {
    const f = holding(["surprise", "hello", "duck"], tier, {}, ["monitor", "eyes", caged("moth")]);
    // Each card says before it is played what it will do now, and its horn what it does not.
    expect([horn(f, 1), horn(f, 2), horn(f, 3)]).toEqual([{ n: 0, hushed: loudOf("surprise") }, { n: 0, hushed: loudOf("hello") }, { n: 0 }]);
    expect(landsNow(now(f), f.hand[1]!, f.things[0] as never, false).it).toBe(5);
    let g = playIn(f, 1, 0);
    expect(fright(g).slice(0, 2)).toEqual([5, 0]);
    expect(horn(g, 0)).toEqual({ n: 1 });
    g = playIn(g, 2);
    expect(fright(g).slice(0, 2)).toEqual([7, 2]);
    g = playIn(g, 3);
    const saved = 3;
    expect([horn(g, 0), cage(g).noise, cage(g).panic]).toEqual([{ n: saved }, 0, {}]);
    const h = playIn(g, 0);
    expect(fright(h).slice(0, 2)).toEqual([7 + saved, 2 + saved]);
    expect([cage(h).noise, cage(h).panic[f.things[2]!]]).toEqual([saved, tier === 0 ? saved : undefined]);
    // It is played, and the next card is loud again.
    expect(cage(h).fam?.volume?.saved).toEqual({});
  });

  // As asked, 2026-12-24: the saved number may not be saved a second time by the very noise it makes. Regression: a second
  // Hold It In saved up the first one's, and Encore's better face said the same number again for it to save.
  it.each(TIERS)("saves nothing on the turn one was played, so what came out is never saved again (tier %i)", (tier) => {
    const f = playIn(foeFight(["monitor", "eyes"], [["hold_it_in", tier], ["hold_it_in", tier], "hello", ["encore", 1], "hype_man"], { pile: ["hello", "hello", "hello", "hello", "hello", "duck", "duck"] }), 2);
    const saved = 2;
    const out = playIn(f, 0);
    expect([cage(out).noise, ...[1, 3, 4].map((i) => hornNow(now(out), out.hand[i]!))]).toEqual([saved, { n: saved }, { n: 3 }, { n: 3 }]);
    const g = playIn(playIn(out, 3), 4);
    expect([cage(g).noise, horn(g, 1)]).toEqual([saved + 3 + 3, { n: saved }]);
    // From his next turn on it keeps the others quiet and saves again.
    const next = press(g).after;
    const at = now(next).enc.piles.hand.findIndex((h) => now(next).run.deck[h.uid]!.card === kindId("hello"));
    const more = { ...next, hand: [f.hand[1]!, now(next).enc.piles.hand[at]!.uid] };
    expect([horn(more, 0), horn(more, 1)]).toEqual([{ n: saved }, { n: 0, hushed: 2 }]);
    expect(horn(playIn(more, 1), 0)).toEqual({ n: 2 * saved });
  });

  // As asked, 2026-12-24: Encore's better face counts what a card is loud by itself, and its horn shows that before the press.
  it("lets out what Encore's better face does not say again, on its horn before it is played", () => {
    const f = playIn(playIn(playIn(holding([["encore", 1], "hello", "hello", "lights_out"]), 2), 3), 0);
    const loud = (x: FoeFight): number => hornNow(now(x), x.hand[1]!).n;
    expect([cage(f).noise, loud(f), cage(playIn(f, 1)).noise]).toEqual([4, 3, 4 + 3]);
    const g = playIn(f, 4);
    expect([loud(g), cage(playIn(g, 1)).noise]).toEqual([loudOf("lights_out"), 4 + 2 * loudOf("lights_out")]);
  });
});

describe("Just a Rehearsal", () => {
  /** The cards of his hand now, by key, in its order, each with its tier and its Loud. */
  const held = (f: FoeFight) => now(f).enc.piles.hand.map((h) => {
    const es = now(f), { card, tier } = es.run.deck[h.uid]!;
    return [KIND_KEYS.find((k) => kindId(k) === card)!, tier, cageOps(faceNow(es, h.uid)!.effect).at(-1)!.n] as const;
  });
  const HAND: readonly Entry[] = ["surprise", "duck", "put_up_bars"];
  const played = (tier: 0 | 1, opts: FoeFightOpts = {}, row: readonly ThingPut[] = ["monitor", "eyes"]): FoeFight =>
    playIn(playIn(playIn(foeFight(row, [["just_a_rehearsal", tier], ...HAND], opts), 1, 0), 2), 3);

  it.each(TIERS)("gives back every card played this turn, each Loud 2 more, and its better face each made better (tier %i)", (tier) => {
    const f = playIn(played(tier), 0);
    const loud = (k: KindKey): number => (tier === 0 ? KINDS[k].base : KINDS[k].upgraded).loud + 2;
    expect(held(f)).toEqual(HAND.map((k) => [k, tier, loud(k as KindKey)]));
    // The second round is played as the first was, only louder.
    const before = fright(f);
    const again = playIn(f, 2);
    expect(fright(again)).toEqual(before.map((x) => x + loud("duck")));
    // Used up, so it lies in no discard pile.
    expect(now(f).enc.piles.exhausted).toContain(f.hand[0]);
  });
});

describe("I'll Pay You to Get In", () => {
  const RATE = [3, 4] as const;
  const gold = (f: FoeFight): number => now(f).run.gold;
  const leftOf = (f: FoeFight, i: number): number => now(f).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
  /** A fight he walks into with so much prize money. */
  const rich = (n: number, row: readonly ThingPut[], hand: readonly Entry[] = ["pay_you_to_get_in"], opts: FoeFightOpts = {}): FoeFight =>
    foeFight(row, hand, { ...opts, before: (es, c) => { es.run.gold = n; opts.before?.(es, c); } });
  const asks = (f: FoeFight, on: number, i = 0) => asksAt(now(f), cage(f), f.hand[i]!, f.things[on] as never);

  it.each(TIERS)("a thing walks in whatever its Fright, with no panic, for what it still needs, rounded up (tier %i)", (tier) => {
    const f = rich(30, [{ key: "monitor", fright: nerve("monitor") - 17 }, "eyes", caged("moth")], [["pay_you_to_get_in", tier]]);
    const price = Math.ceil(leftOf(f, 0) / RATE[tier]);
    expect(leftOf(f, 0) % RATE[tier]).not.toBe(0);
    expect(asks(f, 0)).toEqual({ of: f.things[0], price, not: null });
    const g = playIn(f, 0, 0);
    expect(gold(g)).toBe(30 - price);
    expect([cage(g).inCage, cage(g).panic]).toEqual([[f.things[2], f.things[0]], cage(f).panic]);
    // Quiet: nobody else heard it. And used up.
    expect(lineOf(g, 1).fright).toBe(lineOf(f, 1).fright);
    expect(now(g).enc.piles.exhausted).toContain(f.hand[0]);
  });
});
