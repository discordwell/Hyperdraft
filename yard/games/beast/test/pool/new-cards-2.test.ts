// More cards of 2026-12-24, played in a fight as the page plays them: Hold It In keeps his other cards quiet and saves up
// their noise; Just a Rehearsal gives back what he played, louder; I'll Pay You to Get In lets a thing in for his prize money. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { enemyDef, faceNow, legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { taken } from "../../mechanics/cage/box.ts";
import { cageOps } from "../../mechanics/cage/data.ts";
import { landsNow } from "../../mechanics/cage/lands.ts";
import { asksAt } from "../../mechanics/cage/index.ts";
import { unmake } from "../../mechanics/cage/made.ts";
import { cageValue, moneyWorth } from "../../mechanics/cage/value.ts";
import { cageAmounts, cageCardText, hornNow } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { act, cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { foeFight, lineOf, playIn, press, thingId } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const now = (f: FoeFight) => read(f.s, f.game);
/** A card's words as it lies in his hand, by its place in the hand he was given. */
function says(f: FoeFight, i: number): string {
  const es = now(f), uid = f.hand[i] as CardUid, { card, tier } = es.run.deck[uid]!;
  return cageCardText(f.game, f.game.content.cards[card]!, tier, es.run.relics, { run: es.run, fight: es, inHand: uid, card: uid })!;
}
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
  it("says what it does, and what it has saved", () => {
    expect(TIERS.map((t) => cageCardText(game, game.content.cards[kindId("hold_it_in")]!, t))).toEqual([
      "While held, other cards are quiet and it saves up their Loud. Stays until played. Loud 0 so far.",
      "While held, other cards are quiet and it saves up their Loud. The cage doesn't hear it. Stays until played. Loud 0 so far.",
    ]);
    const f = playIn(holding(["surprise", "hello"]), 1, 0);
    expect([says(f, 0), says(f, 2)]).toEqual([
      "While held, other cards are quiet and it saves up their Loud. Stays until played. Loud 1 so far.",
      "Frighten every loose thing 2. Quiet.",
    ]);
  });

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

  it("goes on over his turns, and hushes nothing once it is played", () => {
    const f = playIn(holding(["surprise"], 0, { pile: ["hello", "duck", "duck", "duck", "duck", "duck"] }), 1, 0);
    const next = press(f).after;
    expect(horn(next, 0)).toEqual({ n: 1 });
    const hello = now(next).enc.piles.hand.map((h) => h.uid).find((uid) => now(next).run.deck[uid]!.card === kindId("hello"))!;
    const both = { ...next, hand: [f.hand[0]!, hello] };
    expect(horn(playIn(both, 1), 0)).toEqual({ n: 3 });
    // Played first, it lands what it had, and the next is as loud as it ever was.
    const after = playIn(both, 0);
    expect(horn(after, 1)).toEqual({ n: 0 });
    expect(cage(playIn(after, 1)).noise).toBe(1 + loudOf("hello"));
  });

  it("saves the number on the horn, with every lift in it, and none that Indoor Voice keeps in", () => {
    const loud = (trophies: FoeFightOpts["trophies"]): readonly [number | undefined, number] => {
      const f = holding(["surprise", "surprise"], 0, { trophies: trophies ?? [] });
      return [horn(f, 1).hushed, horn(playIn(playIn(f, 1, 0), 2, 0), 0).n];
    };
    expect(loud([])).toEqual([1, 2]);
    // Two of Loud 2, and The Bullhorn makes what lands one louder.
    expect(loud(["bullhorn"])).toEqual([2, 5]);
    expect(loud(["indoor"])).toEqual([undefined, 0]);
    // Turn It Up lifts quiet cards too.
    const f = playIn(holding(["eleven", "duck"]), 1);
    expect([horn(f, 0).n, horn(f, 2)]).toEqual([3 + 3, { n: 0, hushed: 3 }]);
    expect(horn(playIn(f, 2), 0).n).toBe(3 + 3 + 3);
  });

  it("does not hush the card that draws it, whose horn said its noise as he lifted it", () => {
    const f = foeFight(["monitor", "eyes"], ["encore", "hello"], { pile: ["hold_it_in", "duck"] });
    const before = horn(f, 0);
    const g = playIn(f, 0);
    expect(now(g).run.deck[now(g).enc.piles.hand.at(-1)!.uid]!.card).toBe(kindId("hold_it_in"));
    expect([before, fright(g), cage(g).noise]).toEqual([{ n: 0 }, [3, 3], 3]);
    expect(horn(g, 1)).toEqual({ n: 0, hushed: 2 });
  });

  it("starts at none each time it comes to his hand: out of the Cardboard Box, and given back by a thing", () => {
    const f = playIn(holding(["surprise", "cardboard_box"], 0, { pile: Array.from({ length: 12 }, () => "duck" as const) }), 1, 0);
    expect(horn(f, 0)).toEqual({ n: 1 });
    let g = playIn(f, 2);
    const into = legalActions(g.game, g.s).find((l) => l.action.t !== "play" && JSON.stringify(l.action).includes(String(f.hand[0])));
    expect(into, legalActions(g.game, g.s).map((l) => l.key).join(" ")).toBeDefined();
    g = { ...g, s: act(g.s, into!.key as string, g.game).state };
    expect(now(g).enc.piles.hand.some((h) => h.uid === f.hand[0])).toBe(false);
    const next = press(g).after;
    expect(now(next).enc.piles.hand.some((h) => h.uid === f.hand[0])).toBe(true);
    expect(horn(next, 0)).toEqual({ n: 0 });
  });

  it("two of them each save all of it, and neither keeps the other quiet", () => {
    const f = playIn(foeFight(["monitor", "eyes"], ["hold_it_in", "hold_it_in", "hello"]), 2);
    expect([horn(f, 0), horn(f, 1)]).toEqual([{ n: 2 }, { n: 2 }]);
    expect(says(f, 0)).toMatch(/Loud 2 so far\.$/);
    const g = playIn(f, 0);
    expect([fright(g), horn(g, 1)]).toEqual([fright(f).map((x) => x + 2), { n: 2 }]);
    expect(fright(playIn(g, 1))).toEqual(fright(f).map((x) => x + 4));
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

  it("at its better face goes past a cage that would make it dearer: the Quiet Thing in there eats none of it, and Feedback Loop asks nothing for it", () => {
    const out = (tier: 0 | 1, row: readonly ThingPut[], trophies: FoeFightOpts["trophies"] = []) => playIn(playIn(holding(["hello"], tier, { trophies: trophies ?? [] }, row), 1), 0);
    const eaten = (tier: 0 | 1): readonly string[] => out(tier, ["monitor", caged("quiet"), caged("moth")]).signs.map((x) => x.kind);
    expect([eaten(0), eaten(1)]).toEqual([["eatsInside"], []]);
    const price = (tier: 0 | 1): boolean => JSON.stringify(out(tier, ["monitor", caged("moth")], ["feedback_loop"]).events).includes("trophies:feedback_price");
    expect([price(0), price(1)]).toEqual([true, false]);
    // The card after it is heard in there again.
    const f = playIn(playIn(holding(["hello", "hype_man"], 1, {}, ["monitor", caged("moth")]), 1), 0);
    expect([cage(f).panic, cage(playIn(f, 2)).panic]).toEqual([{}, { [f.things[1]!]: 3 }]);
  });

  it("is one loud card: Make Some Noise! lands it once more", () => {
    const amp = playIn(holding(["make_noise", "surprise"]), 1);
    // The power went down quiet, and saved its own 3.
    const loud = playIn(playIn(amp, 2, 0), 0);
    expect(fright(loud)).toEqual([5 + 2 * 4, 2 * 4]);
  });

  it("the Quiet Thing eats it all, and a thing's nerve stops none of it", () => {
    expect(nerve("monitor")).toBeGreaterThan(8);
    const f = playIn(playIn(holding(["hello"], 0, {}, ["quiet", "monitor"]), 1), 0);
    expect(fright(f)[1]).toBe(2);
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

  it("says what it does, at both faces", () => {
    expect(TIERS.map((t) => cageCardText(game, game.content.cards[kindId("just_a_rehearsal")]!, t))).toEqual([
      "Take back the cards you played this turn from your discard pile, Loud +2 this fight. Used up. Quiet.",
      "Take back the cards you played this turn from your discard pile, upgraded and Loud +2 this fight. Used up. Quiet.",
    ]);
  });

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

  it("the cards are what they were again as the fight is over", () => {
    const f = playIn(played(1), 0);
    const run = structuredClone(now(f).run);
    expect(f.hand.slice(1).map((uid) => run.deck[uid]!.tier)).toEqual([1, 1, 1]);
    unmake(run);
    expect(f.hand.slice(1).map((uid) => run.deck[uid]!.tier)).toEqual([0, 0, 0]);
  });

  it("is refused while nothing he played this turn lies in his discard pile, and says so", () => {
    const f = foeFight(["monitor"], ["just_a_rehearsal", "surprise", "lights_out"], { before: (es) => void es.enc.piles.discard.push(...es.enc.piles.unseen.splice(0, 3)) });
    const why = (g: FoeFight): string | null | undefined => observe(g.game, g.s).screen.view === "encounter" ? (observe(g.game, g.s).screen as { hand: readonly { uid: number; why: string | null }[] }).hand.find((h) => h.uid === (g.hand[0] as number))?.why : undefined;
    expect(why(f)).toBe("no card you played this turn is in your discard pile");
    expect(legalActions(f.game, f.s).some((l) => l.key === `play:${f.hand[0]}`)).toBe(false);
    const next = playIn(f, 1, 0);
    expect(legalActions(next.game, next.s).some((l) => l.key === `play:${next.hand[0]}`)).toBe(true);
    // A turn later that card is one of an earlier turn.
    const later = press(next).after;
    expect(now(later).enc.piles.discard).toContain(f.hand[1]);
    expect(now(later).enc.turnState.out ?? []).toEqual([]);
  });

  it("leaves a used-up card where it is, and takes back none of an earlier turn", () => {
    const f = playIn(playIn(foeFight(["monitor"], ["just_a_rehearsal", "prize", "surprise"]), 1, 0), 2, 0);
    expect(held(playIn(f, 0)).map(([k]) => k)).toEqual(["surprise"]);
  });

  it("two of them give three rounds, and then no more", () => {
    let f = foeFight(["monitor"], ["just_a_rehearsal", "just_a_rehearsal", "duck"], { pile: [] });
    f = playIn(playIn(f, 2), 0);
    f = playIn(playIn(f, 2), 1);
    f = playIn(f, 2);
    expect(held(f)).toEqual([]);
    expect(cage(f).noise).toBe(0 + 2 + 4);
    expect(legalActions(f.game, f.s).filter((l) => l.action.t === "play")).toEqual([]);
  });

  it("Office Security's net takes what comes back past four cards", () => {
    const f = foeFight(["security", "monitor"], ["just_a_rehearsal", "duck", "duck", "hello"], { pile: Array.from({ length: 10 }, () => "duck" as const) });
    const g = playIn(playIn(playIn(playIn(f, 1), 2), 3), 0);
    expect(now(g).enc.piles.hand.length).toBeLessThanOrEqual(4);
    const more = { ...f, s: edit(playIn(playIn(playIn(f, 1), 2), 3).s, (es) => void es.enc.piles.hand.push(...es.enc.piles.unseen.splice(0, 3).map((uid) => ({ uid, paired: false }))), f.game) };
    const full = playIn(more, 0);
    expect([now(full).enc.piles.hand.length, taken(now(full)).length]).toEqual([4, 2]);
  });

  it("Hold It In keeps the louder cards quiet and saves all of it, and starts at none where it was played itself", () => {
    const f = playIn(playIn(foeFight(["monitor", "eyes"], ["just_a_rehearsal", "hold_it_in", "surprise", "duck"]), 2, 0), 3);
    const g = playIn(f, 0);
    expect([horn(g, 1), horn(g, 2), horn(g, 3)]).toEqual([{ n: 1 }, { n: 0, hushed: 3 }, { n: 0, hushed: 2 }]);
    expect(horn(playIn(playIn(g, 2, 0), 3), 1)).toEqual({ n: 1 + 3 + 2 });
    const own = playIn(playIn(f, 1), 0);
    expect(says(own, 1)).toMatch(/Loud 2 so far\.$/);
  });
});

describe("I'll Pay You to Get In", () => {
  const RATE = [3, 4] as const;
  const gold = (f: FoeFight): number => now(f).run.gold;
  const leftOf = (f: FoeFight, i: number): number => now(f).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
  /** A fight he walks into with so much prize money. */
  const rich = (n: number, row: readonly ThingPut[], hand: readonly Entry[] = ["pay_you_to_get_in"], opts: FoeFightOpts = {}): FoeFight =>
    foeFight(row, hand, { ...opts, before: (es, c) => { es.run.gold = n; opts.before?.(es, c); } });
  /** The things a card of his can be aimed at now, by their place in the row. */
  const takes = (f: FoeFight, i = 0): number[] =>
    legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === f.hand[i] && l.action.target !== null ? [f.things.indexOf(l.action.target as unknown as number)] : []));
  const asks = (f: FoeFight, on: number, i = 0) => asksAt(now(f), cage(f), f.hand[i]!, f.things[on] as never);
  const why = (f: FoeFight): string | null | undefined => (observe(f.game, f.s).screen as { hand: readonly { uid: number; why: string | null }[] }).hand.find((h) => h.uid === f.hand[0])?.why;

  it("says what it does, at both faces", () => {
    expect(TIERS.map((t) => cageCardText(game, game.content.cards[kindId("pay_you_to_get_in")]!, t))).toEqual(
      RATE.map((n) => `Pay a thing 1 prize money for every ${n} Fright it still needs to break, and it walks into your cage. Used up. Quiet.`),
    );
  });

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

  it("takes only whom he can pay, and to the last of his prize money", () => {
    const row = ["monitor", "moth", "eyes"] as const, price = (k: string): number => Math.ceil(nerve(k) / 3);
    expect(price("moth")).toBeLessThan(price("eyes"));
    expect(takes(rich(price("eyes"), row))).toEqual([1, 2]);
    const f = rich(price("eyes") - 1, row);
    expect(takes(f)).toEqual([1]);
    expect(asks(f, 2)).toEqual({ of: f.things[2], price: price("eyes"), not: "dear" });
    expect(gold(playIn(rich(price("eyes"), row), 0, 2))).toBe(0);
  });

  it("whom something keeps waiting is not let in and gets no money", () => {
    // The Hands hold the Monitor back.
    const f = rich(99, ["hands", "monitor", "eyes"]);
    expect(takes(f)).toEqual([0, 2]);
    expect(asks(f, 1)?.not).toBe("kept");
    // A Lab Specimen never goes in third.
    expect(takes(rich(99, [caged("rats"), caged("eyes"), "specimen", "monitor"]))).toEqual([3]);
  });

  it("the price is that of the thing the card lands on, where one steps in front", () => {
    const f = rich(99, ["runner", "moth"]);
    const price = Math.ceil(nerve("runner") / 3);
    expect([asks(f, 0), asks(f, 1)]).toEqual([{ of: f.things[0], price, not: null }, { of: f.things[0], price, not: null }]);
    const g = playIn(f, 0, 1);
    expect([cage(g).inCage.includes(f.things[0]!), gold(g)]).toEqual([true, 99 - price]);
    // The Moth's own price would do for the Moth, and it isn't the Moth that gets it.
    expect(takes(rich(price - 1, ["runner", "moth"]))).toEqual([]);
  });

  it("the price is what it still needs once the card is aimed at it: Star Power and Jittery land first", () => {
    const f = playIn(rich(99, ["monitor", "eyes"], ["pay_you_to_get_in", "peekaboo"]), 1, 0);
    const shown = asks(f, 0)!.price;
    expect(shown).toBeLessThan(Math.ceil(leftOf(f, 0) / 3));
    expect(99 - gold(playIn(f, 0, 0))).toBe(shown);
    // So it is let in for that much, though without it he could not pay.
    const just = { ...f, s: edit(f.s, (es) => void (es.run.gold = shown), f.game) };
    expect(takes(just)).toContain(0);
    expect(gold(playIn(just, 0, 0))).toBe(0);
  });

  it("whoever can be paid is let in for just the price that is shown, in every room there is a thing of", () => {
    for (const row of [["monitor", "moth", "moth"], ["scp_096", "monitor"], ["scp_173", "patient", "rats"], ["specimen", "specimen", "specimen"], ["quiet", "typewriter", "copy"], ["grey"]] as const)
      for (const tier of TIERS) {
        const f = rich(40, row, [["pay_you_to_get_in", tier]]);
        for (const i of takes(f)) {
          const { of, price } = asks(f, i)!, g = playIn(f, 0, i);
          expect([row[i], 40 - gold(g), cage(g).inCage.includes(of)]).toEqual([row[i], price, true]);
        }
        f.things.forEach((_, i) => expect([row[i], takes(f).includes(i)]).toEqual([row[i], asks(f, i)?.not === null]));
      }
  });

  it("whoever walks in has run in: a Hall Moth flies in behind, and Everybody Back In frightens the rest", () => {
    const f = rich(99, ["monitor", "moth", "eyes"], ["pay_you_to_get_in", "pile_in"]);
    expect(cage(playIn(f, 0, 0)).inCage).toEqual([f.things[0], f.things[1]]);
    const down = playIn(f, 1), g = playIn(down, 0, 0);
    expect(lineOf(g, 2).fright - lineOf(down, 2).fright).toBeGreaterThanOrEqual(Math.floor(nerve("monitor") / 3));
  });

  it("is refused while nobody would walk in, and says why", () => {
    expect(why(rich(2, ["monitor", "eyes"]))).toBe(`the cheapest here asks ${Math.ceil(nerve("eyes") / 3)} prize money, and you have 2`);
    expect(why(rich(99, [caged("rats"), caged("eyes"), "specimen"]))).toBe("something keeps every loose thing from walking in");
    expect(why(rich(99, [caged("rats")]))).toMatch(/target/);
    expect(why(rich(99, ["monitor"]))).toBeNull();
  });

  it("the money is worth something to who plays it for him: the price comes off the position", () => {
    const f = rich(99, ["monitor", "eyes"]), g = playIn(f, 0, 0), price = asks(f, 0)!.price;
    const worth = (paid: boolean): number => cageValue(now(g), paid ? cage(g) : { ...cage(g), spentOnThem: 0 }, 1);
    expect(worth(false) - worth(true)).toBeCloseTo(price * moneyWorth(game));
  });

  it("counts as a card used up for Biggest Giveaway Ever", () => {
    const f = playIn(rich(99, ["monitor", "eyes"], ["pay_you_to_get_in", "giveaway"]), 1);
    expect(lineOf(playIn(f, 0, 0), 1).fright).toBeGreaterThan(lineOf(f, 1).fright);
  });
});
