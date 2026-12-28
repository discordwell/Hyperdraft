// What was asked of single cards, and what went wrong with them, each played in a fight as the page plays it (KEPT.md,
// rulings 5, 24, 41 to 55 and 62, bugs 5, 8, 32, 33, 36, 38, 41 to 43 and 56, promise 10). The Hall Monitor and the
// Thousand Eyes have no rule of their own.

import { afterEach, describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { addEnemy, cannotPlay, cloneState, createLog, enemyDef, faceNow, gameForRun, legalActions, makeMap, newRun, observe, relicId, seed, startEncounter, step, takesBack } from "../../../packages/core/src/index.ts";
import { LoopFinder, applyOverrides, encounterState } from "../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { cageOps } from "../mechanics/cage/data.ts";
import type { Foe } from "../mechanics/cage/foes/foe.ts";
import { FOES } from "../mechanics/cage/foes/index.ts";
import { asksAt } from "../mechanics/cage/index.ts";
import { isLetIn } from "../mechanics/cage/let-in.ts";
import { NOBODY_LOOSE } from "../mechanics/cage/ops/build.ts";
import { famOf } from "../mechanics/cage/ops/index.ts";
import { HIDES_ALREADY, NOBODY_TO_SWAP } from "../mechanics/cage/rules.ts";
import { stepView } from "../mechanics/cage/steps.ts";
import { cellPay } from "../mechanics/cage/value.ts";
import { REFUSED, cageAmounts, cageCardText, cardWith, endForecast, hornNow } from "../mechanics/cage/words.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import type { CageRun, Housed } from "../mechanics/types.ts";
import { CAGE, DARE, TROPHY_KEYS } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { act, cageIn, deckOf, edit, flat, inHand, play, putIn, read, toHand, won } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { asShown, foeFight, keyBy, lineOf, moveOf, plain, playIn, press, shown, thingId, viewOf } from "./helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech![CAGE] as { push: number }).push;
const loud = (k: KindKey): number => KINDS[k].base.loud;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });

const now = (f: FoeFight) => read(f.s, f.game);
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const piles = (f: FoeFight) => now(f).enc.piles;
const fright = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);
const left = (f: FoeFight, i: number): number => now(f).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
const uidsOf = (f: FoeFight): number[] => now(f).enc.enemies.map((e) => e.uid as number);
const kindOf = (f: FoeFight, uid: CardUid): KindKey => KIND_KEYS.find((k) => kindId(k) === f.s.run.deck[uid]!.card)!;
const hand = (f: FoeFight): KindKey[] => piles(f).hand.map((h) => kindOf(f, h.uid));
const door = (f: FoeFight) => endForecast(now(f))!;
const change = (f: FoeFight, to: Parameters<typeof edit>[1]): FoeFight => ({ ...f, s: edit(f.s, to, f.game) });
const then = (f: FoeFight, key: string): FoeFight => ({ ...f, s: act(f.s, key, f.game).state });
/** What a card of his hand may be aimed at, nobody among it, and why it cannot be played, as its hover says it. */
const ways = (f: FoeFight, uid: CardUid = f.hand[0]!): (number | null)[] => legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [l.action.target] : []));
const why = (f: FoeFight, uid: CardUid = f.hand[0]!): string | null => cannotPlay(now(f), uid);
const told = (events: Parameters<typeof flat>[0], ev: string): number => flat(events).filter((e) => e.e === "mech" && e.ev === ev).length;

describe("what a turn's cards are loud", () => {
  // Three cards of Loud 1 are as much as one of Loud 3 (2026-12-24, a run on Hard).
  it.each(["air_horn", "wall_of_sound", "going_live", "ringing_ears"] as const)("%s gives as much after three small noises as after a big one", (k) => {
    const after = (noise: readonly KindKey[]): unknown => {
      let f = foeFight(["eyes", "eyes"], [...noise, k], { before: (es) => es.enc.enemies.forEach((e) => (e.hp = e.maxHp = 900)) });
      noise.forEach((_, i) => (f = playIn(f, i, 0)));
      const g = playIn(f, noise.length), c = cage(g);
      return [left(f, 1) - left(g, 1), c.bars, c.hype, c.noise, Object.values(famOf(c, "dread").creep[String(f.things[1])] ?? {})];
    };
    expect(loud("jump_scare")).toBe(3 * loud("surprise"));
    expect(after(["surprise", "surprise", "surprise"])).toEqual(after(["jump_scare"]));
    expect(after(["jump_scare"])).not.toEqual(after([]));
  });

  // 2026-12-13: the turn's noise was read off the card as printed.
  it("a card The Bullhorn lifts counts in it as loud as it lands", () => {
    const [bare, held] = [[], ["bullhorn"] as const].map((trophies) => playIn(foeFight(["monitor", "eyes"], ["jump_scare"], { trophies }), 0, 0)) as unknown as [FoeFight, FoeFight];
    expect(cage(held).noise).toBeGreaterThan(cage(bare).noise);
    expect(cage(held).noise - cage(bare).noise).toBe(fright(held)[1]! - fright(bare)[1]!);
  });

  // 2026-12-24: "Turn It Up: this card is Loud 3 more" was said of a card that made no noise.
  it.each([["eleven", "put_up_bars", "volume:lifted"], ["superfan", "turn_it_up", "show:fan"]] as const)("nothing is said of what lifts a card's Loud while Quiet on Set! keeps it quiet, and it is said of the next (%s)", (by, card, ev) => {
    const quiet = playIn(playIn(playIn(foeFight(["monitor"], [by, "quiet_set", card, card]), 0), 1), 2);
    expect([told(quiet.events, ev), told(playIn(quiet, 3).events, ev)]).toEqual([0, 1]);
  });

  describe("Hold It In", () => {
    /** What a card's horn says now, and what a hush takes off that. */
    const horn = (f: FoeFight, i: number) => {
      const uid = f.hand[i]!, said = cageAmounts(now(f), uid).find((a) => a.op === faceNow(now(f), uid)!.effect.length - 1);
      return [said?.n ?? 0, said?.hushed ?? 0];
    };

    // As asked, 2026-12-24: the better face saves what the plain one saves, and the cage does not hear it when it comes out.
    it.each(TIERS)("keeps every other card quiet, the cage's too, and lands all their noise at once (tier %i)", (tier) => {
      const f = foeFight(["monitor", "eyes", caged("moth")], [["hold_it_in", tier], "surprise", "hello"]);
      expect([horn(f, 1), horn(f, 2)]).toEqual([[0, loud("surprise")], [0, loud("hello")]]);
      const g = playIn(playIn(f, 1, 0), 2), saved = loud("surprise") + loud("hello");
      expect([horn(g, 0), cage(g).noise, cage(g).panic]).toEqual([[saved, 0], 0, {}]);
      const h = playIn(g, 0);
      expect(fright(h).slice(0, 2)).toEqual(fright(g).slice(0, 2).map((n) => n + saved));
      expect([cage(h).noise, cage(h).panic[f.things[2]!]]).toEqual([saved, tier === 0 ? saved : undefined]);
    });

    // As asked, 2026-12-24. A second one saved up the first one's, and Encore's better face said the same number again for it to save.
    it("saves nothing on the turn one was played, so what came out is never saved again", () => {
      const f = playIn(foeFight(["monitor", "eyes"], ["hold_it_in", "hold_it_in", "hello", ["encore", 1]], { pile: Array(6).fill("hello") }), 2), saved = loud("hello");
      const out = playIn(f, 0);
      expect([cage(out).noise, horn(out, 1)[0]]).toEqual([saved, saved]);
      const g = playIn(out, 3);
      expect(horn(g, 1)[0]).toBe(saved);
      // From his next turn on it keeps the others quiet and saves again.
      const next = press(g).after, more = { ...next, hand: [f.hand[1]!, inHand(next.s, "hello", next.game)[0]!] };
      expect([horn(more, 0), horn(more, 1)]).toEqual([[saved, 0], [0, saved]]);
      expect(horn(playIn(more, 1), 0)[0]).toBe(2 * saved);
    });

    // As asked, 2026-12-24.
    it("lets out what Encore's better face does not say again, on its horn before it is played", () => {
      const f = playIn(playIn(playIn(foeFight(["monitor", "eyes"], ["hold_it_in", ["encore", 1], "hello", "hello", "lights_out"]), 2), 3), 0);
      const says = (x: FoeFight): number => hornNow(now(x), x.hand[1]!).n;
      expect([cage(f).noise, says(f), cage(playIn(f, 1)).noise]).toEqual([2 * loud("hello"), loud("encore"), 2 * loud("hello") + loud("encore")]);
      const g = playIn(f, 4);
      expect(says(g)).toBe(loud("lights_out"));
      expect(cage(playIn(g, 1)).noise).toBe(cage(g).noise + loud("lights_out"));
    });
  });
});

describe("what a card gives", () => {
  // 2026-12-13: under Confetti Cannon it paid for the Hype he kept as well as for what he spent.
  it("Cool Down under Confetti Cannon pays for the Hype it spends", () => {
    const with_ = (hype: number, trophies: FoeFightOpts["trophies"] = []) => {
      const f = playIn(foeFight(["monitor"], ["cool_down"], { trophies, before: (_, c) => void (c.hype = hype) }), 0);
      return { block: now(f).enc.player.block, spent: hype - cage(f).hype };
    };
    const none = with_(0).block, each = with_(1).block - none, half = with_(11, ["confetti"]);
    expect(half.spent).toBeGreaterThan(0);
    expect(half.spent).toBeLessThan(11);
    expect(half.block).toBe(none + each * half.spent);
  });

  // 2026-12-17: core refused to take a kept card while the card itself was played, so it could not be played at all.
  it("Empty the Warehouse uses up all his hand but what he keeps for good, and pays for each", () => {
    const f = foeFight(["eyes", "monitor"], ["warehouse", "duck", "put_up_bars", "surprise", "surprise"]), g = playIn(f, 0), one = playIn(foeFight(["eyes", "monitor"], ["warehouse", "surprise"]), 0);
    expect([hand(g).sort(), piles(g).exhausted.length]).toEqual([["duck", "put_up_bars"], 3]);
    expect(fright(g)[0]! - fright(one)[0]!).toBe(fright(one)[0]! - loud("warehouse"));
  });

  // 2026-12-25, by mouse: its own noise ran the last one in, and the line stood still over "goes again".
  it("Conga Line goes again where it is its own noise that runs one in", () => {
    const once = fright(playIn(foeFight(["eyes"], ["conga_line"]), 0))[0]! - loud("conga_line");
    const f = playIn(foeFight(["eyes", { key: "moth", fright: nerve("moth") - loud("conga_line") - once }], ["conga_line"]), 0);
    expect([cage(f).inCage, fright(f)[0]]).toEqual([[f.things[1]], 2 * once + loud("conga_line")]);
  });

  // 2026-12-22: the number on the face left out who was shut in and let out again.
  it.each(TIERS)("Tally Marks says in the hand what it gives, whoever was let back out of a cell (tier %i)", (tier) => {
    const f = foeFight(["eyes"], [["tally_marks", tier]], { before: (_, c) => {
      famOf(c, "build").caught = 9;
      c.opened = [900];
      c.cells.push({ heads: 1, kinds: ["beast_moth"], classes: ["safe"], row: 0, hundred: false });
    } });
    const { screen } = observe(game, f.s);
    const says = screen.view === "encounter" ? Number(/\((\d+) now\)/.exec(screen.hand[0]!.text)?.[1]) : NaN;
    expect(cage(playIn(f, 0)).bars).toBe(says);
  });

  it.each(TIERS)("Got Your Nose! comes back when its thing runs in calm, to be played on the next (tier %i)", (tier) => {
    const f = foeFight([{ key: "moth", fright: nerve("moth") - 5 }, "monitor"], [["got_your_nose", tier]]), g = playIn(f, 0, 0);
    expect([cage(g).inCage, cage(g).panic, hand(g).includes("got_your_nose"), piles(g).hand.length]).toEqual([[f.things[0]], {}, true, 1 + tier]);
    expect(hand(playIn(g, 0, 1))).not.toContain("got_your_nose");
  });

  // As asked, 2026-12-27 and 12-28: with the cage alone to count, it lay dark at a lone boss.
  it.each(TIERS)("Just a Rehearsal takes back two cards of this turn and one more for each thing in the cage, those he picks, louder, the better face each made better, and is used up (tier %i)", (tier) => {
    const cards: readonly KindKey[] = ["surprise", "duck", "put_up_bars", "duck", "put_up_bars"];
    const after = (n: number, ...row: ThingPut[]): FoeFight => cards.slice(0, n).reduce((f, _, i) => playIn(f, i + 1, i === 0 ? 0 : null), foeFight(["monitor", ...row], [["just_a_rehearsal", tier], ...cards.slice(0, n)]));
    const take = (f: FoeFight, ...at: number[]): FoeFight => at.reduce<FoeFight>((g, i) => then(g, `chooseCard:${f.hand[i]}`), playIn(f, 0));
    const f = after(3), g = take(f, 3, 1);
    const held = piles(g).hand.map((h) => [kindOf(g, h.uid), g.s.run.deck[h.uid]!.tier, cageOps(faceNow(now(g), h.uid)!.effect).at(-1)!.n]);
    const more = held[0]![2] as number;
    expect(more).toBeGreaterThan(0);
    expect(held).toEqual([["put_up_bars", tier, more], ["surprise", tier, loud("surprise") + more]]);
    expect(piles(g).exhausted).toContain(f.hand[0]);
    expect(now(g).enc.pending).toBeNull();
    const five = after(5, caged("moth"), caged("moth")), four = take(five, 5, 1, 4, 2);
    expect([piles(four).hand.map((h) => h.uid), now(four).enc.pending]).toEqual([[5, 1, 4, 2].map((i) => five.hand[i]), null]);
    // With room for all of them nobody asks.
    expect(hand(playIn(after(3, caged("moth"), caged("moth")), 0))).toEqual(cards.slice(0, 3));
  });

  it.each(TIERS)("I'll Pay You to Get In has a thing walk in calm, for prize money by what it still needs (tier %i)", (tier) => {
    const f = foeFight([{ key: "monitor", fright: 7 }, "eyes", caged("moth")], [["pay_you_to_get_in", tier], ["pay_you_to_get_in", tier]], { before: (es) => void (es.run.gold = 90) });
    const price = (i: number): number => asksAt(now(f), cage(f), f.hand[0]!, f.things[i] as never)!.price!;
    const g = playIn(f, 0, 0);
    expect([90 - now(g).run.gold, cage(g).inCage, cage(g).panic]).toEqual([price(0), [f.things[2], f.things[0]], cage(f).panic]);
    expect(price(1) > price(0)).toBe(left(f, 1) > left(f, 0));
    expect([fright(g)[1], piles(g).exhausted]).toEqual([fright(f)[1], [f.hand[0]]]);
  });

  // Regression (a player, 2026-12-28): core said none could be aimed at, and the page that nothing was loose.
  it.each(["pay_you_to_get_in", "switcheroo"] as const)("%s says that it goes over SCP-4723, with nobody else loose", (card) => {
    const with4723 = (...more: readonly ThingPut[]): FoeFight => foeFight([caged("moth"), "suit", ...more], [card], { before: (es) => void (es.run.gold = 90) });
    expect([ways(with4723()), why(with4723())]).toEqual([[], "it goes over SCP-4723: only noise and cards you don't aim reach him"]);
    expect(ways(with4723("monitor"))).toHaveLength(1);
  });

  // Regression (a player, 2026-12-28): "(0 now)" and "(2 now)", and nothing said that it was for SCP-4723, whom only the noise reaches.
  it("a number for SCP-4723 alone says that the card goes over him, or that it is only its noise", () => {
    const f = foeFight(["suit"], ["previously_on", "short_circuit"]), g = foeFight(["suit", "monitor"], ["previously_on", "short_circuit"]);
    const said = (x: FoeFight, i: number): string => ((c) => cardWith(game, game.content.cards[c.card]!, c.tier, [], cageAmounts(now(x), x.hand[i] as CardUid))!)(now(x).run.deck[x.hand[i] as CardUid]!);
    expect([said(f, 0), said(f, 1)]).toEqual([expect.stringContaining("(0 now: it goes over)"), expect.stringMatching(/\([1-9]\d* now: only its noise\)/)]);
    expect(said(g, 0) + said(g, 1)).not.toMatch(/goes over|only its noise/);
  });

  // 2026-12-17: with nothing below them, a card's draw took the cards put back.
  it("a card put back waits for the next hand, on a pile with nothing else in it too", () => {
    let f = foeFight(["monitor"], ["triple_dog", "triple_dog", "surprise"], { pile: ["hello"] });
    const surprise = f.hand[2]!, hello = piles(f).unseen[0]!;
    f = then(playIn(f, 0), `chooseCard:${surprise}`);
    const pile = (): readonly CardUid[] => [...piles(f).window, ...piles(f).unseen];
    expect(pile()).toEqual([surprise]);
    f = playIn(f, 1);
    expect([piles(f).hand.map((h) => h.uid), pile()]).toEqual([[hello], [surprise]]);
    f = then(f, `chooseCard:${hello}`);
    expect(pile()).toEqual([hello, surprise]);
  });

  // 2026-12-23. The second half shows that this would find one.
  it("a turn ends, whatever draws or gives back: a card played stays out until the next", () => {
    const pair = ["beast_encore", "beast_encore"], finder = (g: Game) => new LoopFinder(g, pieceCaseId({ key: "moths" }));
    expect(finder(game).endless(pair)).toBeNull();
    expect(finder(applyOverrides(game, { tuning: [{ path: ["playedStaysOut"], value: false }], content: [] })).endless(pair)).not.toBeNull();
  });
});

describe("the door and the bars", () => {
  // BRIEF 5.71, 2026-12-21.
  it("a thing that breaks out breaks a bar for each point of its hit; the bars past it stay, and a loose one's hit goes by them", () => {
    const hit = shown(foeFight(["monitor"])).lost, short = push("eyes") + 30 - 1;
    const f = foeFight([caged("eyes", 30), "monitor"], [], { bars: short }), end = asShown(f), broken = short - cage(end.after).bars;
    expect([end.does, end.lost]).toEqual(["burst", hit]);
    expect(broken).toBeGreaterThan(0);
    expect(broken).toBeLessThan(short);
  });

  it.each(TIERS)("Tug of War has what is loose hold the door this turn (tier %i)", (tier) => {
    const f = foeFight([caged("guard"), "monitor", "moth"], [["tug_of_war", tier]]), g = playIn(f, 0);
    expect([door(f).press, cage(g).bars]).toEqual(["burst", 0]);
    expect(door(g)).toMatchObject({ press: "shut", spare: (push("monitor") + push("moth")) * (tier + 1) - push("guard"), takes: 0 });
    const end = asShown(g);
    expect([end.does, end.heads, cage(end.after).fam?.build?.tug]).toEqual(["shut", 1, undefined]);
  });

  it.each(TIERS)("Foot in the Door keeps it open for a turn, and who is in there waits with every bar up (tier %i)", (tier) => {
    const f = foeFight([caged("moth"), caged("eyes"), "monitor"], [["foot_in_the_door", tier]], { bars: 40 });
    const { after, does } = asShown(playIn(f, 0));
    expect([does, cage(after).inCage, cage(after).cells]).toEqual(["open", f.things.slice(0, 2), []]);
    expect(cage(after).bars > 40).toBe(tier === 1);
    expect(asShown(after)).toMatchObject({ does: "shut", heads: 2 });
  });

  // 2026-12-24, BRIEF 5.160: the last one sat in there turn after turn and hurt nobody, while he drew.
  it("Foot in the Door is refused with nobody loose, and is not while somebody is still to come", () => {
    const f = foeFight([caged("moth"), caged("eyes")], ["foot_in_the_door"], { bars: 40 });
    expect([ways(f), why(f)]).toEqual([[], NOBODY_LOOSE]);
    expect(ways(change(f, (_, c) => void (c.waiting = [thingId("monitor")])))).toEqual([null]);
    expect(ways(change(f, (es) => void (es.enc.waves = [{ came: 0, due: null }] as unknown as typeof es.enc.waves)))).toEqual([null]);
  });

  it.each(TIERS)("Traffic Jam counts one push of the cage's, the hardest or, better, the weakest (tier %i)", (tier) => {
    const row = ["moth", "monitor", "eyes"], one = Math[tier === 0 ? "max" : "min"](...row.map(push));
    const g = playIn(foeFight([...row.map((k) => caged(k)), "rats"], [["traffic_jam", tier]], { bars: one }), 0);
    expect(viewOf(g).push).toBe(one);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 3 });
  });

  it.each(TIERS)("Stampede: a burst frightens everything by the push it had, and who got out makes no move (tier %i)", (tier) => {
    const g = playIn(foeFight([caged("moth"), caged("eyes"), "monitor"], [["stampede", tier]]), 0), n = viewOf(g).push * (tier + 1), end = asShown(g);
    expect([end.does, end.lost]).toEqual(["burst", asShown(playIn(foeFight(["monitor"], ["stampede"]), 0)).lost]);
    expect(left(end.after, 2)).toBe(Math.max(1, left(g, 2) - n));
    ["moth", "eyes"].forEach((key, i) => expect(left(end.after, i), key).toBe(Math.max(1, Math.ceil(nerve(key) / 2) - n)));
  });

  // 2026-12-24, by mouse: the rest got out and hit, so holding the door was the better end every time.
  it.each(TIERS)("Force It Shut takes the move of whoever gets out, for a turn or, better, two (tier %i)", (tier) => {
    const small = keyBy((n, p) => n < 12 && p > 2), turns: boolean[] = [];
    let f: FoeFight = foeFight([caged(small), caged(small)], [["final_round", tier]]);
    f = change({ ...f, s: plain(f.s) }, (_, c) => void (c.bars = lineOf(f, 0).push));
    expect(asShown(f).lost).toBeGreaterThan(0);
    for (f = playIn(f, 0); turns.length < 3; ) {
      const end = asShown(f);
      turns.push(end.lost > 0);
      f = end.after;
    }
    expect(turns).toEqual([false, tier === 0, true]);
  });

  describe("Switcheroo", () => {
    // 2026-12-24: core said "it needs a target, and none can be aimed at now", with one standing loose.
    it("is refused with only what stays for good in there, and where another keeps each loose one out, and says which", () => {
      const f = foeFight(["moth", "scp_2317"], ["switcheroo"], { bars: 90 }), g = foeFight([caged("hands"), "hands", "moth"], ["switcheroo"]);
      expect([ways(f), why(f)]).toEqual([[], NOBODY_TO_SWAP]);
      expect([ways(g), why(g)]).toEqual([[], "something keeps every loose thing from walking in"]);
      expect(ways(foeFight([caged("hands"), "monitor", "hands", "moth"], ["switcheroo"]))).toHaveLength(1);
    });

    // As asked, 2026-12-24: it was dead in the hand on two turns of three, and at a boss who stands alone.
    it("with nobody in the cage he goes in himself, once, and each hit on him there breaks bars first", () => {
      const hit = shown(foeFight(["monitor"])).lost, hides = (bars: number, row: readonly ThingPut[] = ["monitor"]): FoeFight => playIn(foeFight(row, ["switcheroo", "switcheroo"], { bars }), 0);
      const f = hides(0);
      expect([cage(f).heHides, why(f, f.hand[1]), ways(f, f.hand[1])]).toEqual([true, HIDES_ALREADY, []]);
      for (const bars of [0, hit - 1, hit, hit + 4]) {
        const { lost, after } = asShown(hides(bars));
        expect([lost, cage(after).bars, cage(after).heHides], `${bars} bars`).toEqual([Math.max(0, hit - bars), Math.max(0, bars - hit), undefined]);
      }
      // Of two who hit, the second meets what the first left. And outside it no bar stops a hit.
      expect(asShown(hides(hit + 1, ["monitor", "monitor"])).lost).toBe(hit - 1);
      expect(asShown(foeFight(["monitor"], [], { bars: hit })).lost).toBe(hit);
    });
  });
});

describe("a card that opens a page to pick from", () => {
  const ROW = ["monitor", "eyes"] as const;
  /** The page that is open: its cards in its order, and why one is pale. */
  function page(f: FoeFight) {
    const { screen } = observe(f.game, f.s) as Observation;
    const open = screen.view === "encounter" && screen.pending?.choice === "exhaustFromHand" ? screen.pending.list : undefined;
    return open === undefined ? null : { cards: open.cards.map((c) => kindOf(f, c.card.uid as CardUid)), pale: open.cards.map((c) => c.why ?? null), uids: open.cards.map((c) => c.card.uid) };
  }
  const take = (f: FoeFight, k: KindKey): FoeFight => then(f, `chooseCard:${page(f)!.uids[page(f)!.cards.indexOf(k)]}`);
  const leave = (f: FoeFight): FoeFight => then(f, "doneChoosing");

  // BRIEF 5.68, 2026-12-20.
  it("The Big Reveal tells nothing of the pile's order, and leaves it as it lay", () => {
    const pile: readonly Entry[] = ["selfie", "hello", "big_reveal", "duck", ["duck", 1], "surprise"];
    const pages = [pile, [...pile].reverse(), [...pile.slice(3), ...pile.slice(0, 3)]].map((p) => {
      const f = playIn(foeFight(ROW, ["big_reveal"], { pile: p, before: (_, c) => void (c.hype = 7) }), 0), g = take(f, "hello");
      expect(piles(leave(g)).unseen.map((uid) => kindOf(f, uid))).toEqual(p.map((e) => (typeof e === "string" ? e : e[0])).filter((k) => k !== "hello"));
      return [page(f)!.cards, page(g)!.cards];
    });
    expect(pages[1]).toEqual(pages[0]);
    expect(pages[2]).toEqual(pages[0]);
  });

  it("The Big Reveal takes Hype for each card, and closes once he cannot pay", () => {
    const at = (hype: number): FoeFight => playIn(foeFight(ROW, ["big_reveal"], { pile: ["selfie", "hello", "surprise"], before: (_, c) => void (c.hype = hype) }), 0);
    const price = 9 - cage(take(at(9), "surprise")).hype;
    expect(price).toBeGreaterThan(0);
    const one = take(at(2 * price + 1), "surprise"), two = take(one, "hello");
    expect([page(one) === null, hand(one)]).toEqual([false, ["surprise"]]);
    expect([page(two), cage(two).hype, hand(two)]).toEqual([null, 1, ["surprise", "hello"]]);
  });

  it("Lost Episodes takes back one card used up, never another of itself", () => {
    const f0 = foeFight(ROW, ["bury_tape", "duck", "prize", "gift_card", "bury_tape"]);
    const f = playIn(change(f0, ({ enc: { piles: p } }) => void (p.exhausted = p.hand.splice(2).map((h) => h.uid))), 0), { cards, pale } = page(f)!;
    expect(cards.filter((_, i) => pale[i] !== null)).toEqual(["bury_tape"]);
    expect(hand(leave(f))).toEqual(["bury_tape", "duck"]);
    expect([page(take(f, "prize")), hand(take(f, "prize"))]).toEqual([null, ["duck", "prize"]]);
  });

  // As asked, 2026-12-24: or he could shake the box until it gives what he wants.
  it("Free Samples shows the same three he does not own for the whole fight, and others once one was taken", () => {
    // He owns three kinds in four, so one of his would be among them if they were not kept out.
    const fresh = foeFight(ROW, ["free_samples", "duck", "free_samples"], { pile: KIND_KEYS.filter((_, i) => i % 4 > 0) });
    let f: FoeFight = playIn(fresh, 0);
    const first = page(f)!.cards;
    expect(first.filter((k) => deckOf(fresh.s, k).length > 0)).toEqual([]);
    f = leave(f);
    f = leave(playIn(f, 2));
    expect(page(playIn(f, 0))!.cards).toEqual(first);
    const later = press(f).after, again = change(later, (es) => toHand(es, f.hand[0]!));
    expect(page(playIn(again, 0))!.cards).toEqual(first);
    const second = page(playIn(take(playIn(f, 0), first[0]!), 2))!.cards;
    expect(second).not.toContain(first[0]);
    expect(second).not.toEqual(first);
  });

  // As asked, 2026-12-24: UNDO takes back what showed him nothing, and no draw.
  it("Free Samples' draw stands, and UNDO takes back the choice among the three, and the page opened again", () => {
    const undone = (f: FoeFight, key: string): boolean => {
      const { action } = legalActions(f.game, f.s).find((l) => l.key === key)!, r = step(f.game, f.s, action);
      return r.ok && takesBack(f.game, f.s, action, r.events);
    };
    const f = foeFight(ROW, ["free_samples"]), open = playIn(f, 0), key = `play:${f.hand[0]}`;
    expect([undone(f, key), undone(open, `chooseCard:${page(open)!.uids[2]}`), undone(leave(open), key)]).toEqual([false, true, true]);
  });
});

describe("who comes in or goes out by a card", () => {
  const PIZZA = "leave_the_light_on" as const;
  const enemies = (f: FoeFight) => now(f).enc.enemies;
  const uids = uidsOf;
  const guests = (f: FoeFight): number[] => uids(f).filter((uid) => isLetIn(cage(f), uid));
  const run = (f: FoeFight): CageRun => f.s.run.mech![CAGE] as unknown as CageRun;
  /** What the room's bonus says of itself now. */
  const bonus = (f: FoeFight): string => stepView(now(f), cage(f)).step!.now;
  const moved = (f: FoeFight): boolean[] => viewOf(f).things.map((x) => x.marks.some((m) => m.id === "moved"));

  /** A run in this room of it, his deck these cards and Ducks, with whoever waits for him there. */
  function entered(room: string, deck: readonly Entry[] = [], housed: readonly Housed[] = [], from?: GameState): FoeFight {
    const s = cloneState(from ?? newRun(game, { seed: seed(1), difficulty: "regular" })), [first] = Object.values(s.run.deck);
    if (from === undefined) {
      s.run.deck = Object.fromEntries([...deck, ...Array.from({ length: 8 }, (): Entry => "duck")].map((e, i) => [i + 1, { ...first!, uid: i + 1, card: kindId(typeof e === "string" ? e : e[0]), tier: typeof e === "string" ? 0 : e[1] }])) as never;
      s.run.mech = { ...s.run.mech, [CAGE]: { cells: [], ...(housed.length === 0 ? {} : { housed }) } as never };
      delete (s.run as { map?: unknown }).map;
    }
    startEncounter({ game, state: s, log: createLog(false) }, { caseId: pieceCaseId({ key: room }), soured: false, street: null });
    return { game, s, things: read(s, game).enc.enemies.map((e) => e.uid as number), hand: [] };
  }
  /** The fight after this card of his, whatever the deal gave him. */
  function cast(f: FoeFight, k: KindKey, on: number | null = null): FoeFight {
    const g = inHand(f.s, k, f.game).length > 0 ? f : change(f, (es) => toHand(es, deckOf(f.s, k)[0]!));
    return { ...g, s: play(g.s, inHand(g.s, k, g.game)[0]!, on as never, g.game).state };
  }
  /** His turn ended with these in the cage too, and so many bars up. */
  const shut = (f: FoeFight, who: readonly number[], bars = 300): FoeFight => asShown(change(f, (es, c) => {
    for (const uid of who) if (!c.inCage.includes(uid as never)) putIn(es, c, uid as never);
    c.bars = bars;
  })).after;

  it.each(TIERS)("Group Photo makes one cell of all that are shut in, and it pays as one (tier %i)", (tier) => {
    let f: FoeFight = foeFight(["eyes", "monitor", "monitor", "monitor"], [["group_photo", tier]]);
    for (const i of [0, 1]) f = shut(f, [f.things[i]!], 200);
    f = change(f, (_, c) => void (c.bars = 0));
    const g = cast(f, "group_photo"), inside = viewOf(g).things.filter((x) => x.inCage);
    expect([cage(g).cells, cage(g).panic, inside.map((x) => x.fright)]).toEqual([[], {}, [nerve("eyes"), nerve("monitor")]]);
    expect(viewOf(g).push < push("eyes") + push("monitor")).toBe(tier > 0);
    const over = shut(g, f.things.slice(2));
    expect(won(over.s)).toBe(true);
    expect(run(over).cells.map((x) => [x.heads, cellPay(x)])).toEqual([[4, 4 * 4]]);
  });

  it.each(TIERS)("You Won a House! has a thing leave this fight for nothing, and the next, a saved one too, holds it and pays for it (tier %i)", (tier) => {
    const f = entered("moths", [["house", tier]]), [mover, ...stay] = f.things as [number, ...number[]], g = cast(f, "house", mover), kind = enemies(f)[0]!.enemy;
    expect([uids(g), cage(g).cells]).toEqual([stay, []]);
    const over = shut(g, stay);
    expect([won(over.s), run(over).cells.at(-1)!.heads]).toEqual([true, stay.length]);
    const next = entered("guards", [], [], JSON.parse(JSON.stringify(over.s)) as GameState), along = viewOf(next).things.at(-1)!;
    expect([next.things.length, enemies(next).at(-1)!.enemy, moved(next).at(-1), along.inCage]).toEqual([entered("guards").things.length + 1, kind, true, tier > 0]);
    const end = shut(next, next.things);
    expect([won(end.s), run(end).cells.at(-1)!.heads, run(end).housed]).toEqual([true, next.things.length, undefined]);
  });

  // 2026-12-24, played in text: "Shut all three in behind one door" was met by a door on two with the third moved out, and with one more in
  // the room a door on all three of its own did not meet it.
  it("the room's bonus is lost with one of its own gone, and is met by a door on all of its own, whoever came along", () => {
    const f = entered("moths", ["house"]), [mover, ...stay] = f.things as [number, ...number[]], gone = cast(f, "house", mover);
    const paid = (x: FoeFight): boolean => (run(x).extra ?? []).some((e) => e.from === "step");
    expect([bonus(f), bonus(gone), paid(shut(gone, stay)), paid(shut(f, f.things))]).toEqual(["open", "lost", false, true]);
    const two = entered("moths", ["house"], [{ enemy: thingId("chair") }]), along = two.things.at(-1)!, own = two.things.slice(0, -1);
    expect([bonus(shut(two, own)), bonus(shut(two, own.slice(1))), bonus(cast(two, "house", along))]).toEqual(["kept", "lost", "open"]);
    expect([paid(shut(shut(two, own), [along])), paid(shut(shut(two, [along]), own)), paid(shut(two, two.things))]).toEqual([true, true, true]);
  });

  // 2026-12-24: the last one left moved out too, so it was better to leave one for the next fight than to win with it; and under One More
  // Crisp the one card he holds is always played, and it sent a boss out of his own fight.
  it("You Won a House! leaves the last one where it is, and a boss, under One More Crisp too", () => {
    for (const row of [["monitor"], ["monitor", caged("eyes")]] satisfies ThingPut[][]) {
      const f = foeFight(row, ["house"], { bars: 60 });
      expect([ways(f), why(f)]).toEqual([[], REFUSED.lastStays()]);
    }
    const crisp = gameForRun(game, newRun(game, { seed: seed(1), difficulty: "hard", tuning: "deal-one-more-crisp" }).run);
    const sent = (row: readonly ThingPut[], at: number): boolean => {
      const f = foeFight(row, ["house"], { game: crisp, bars: 60 }), g = cast(f, "house", f.things[at]!);
      return won(g.s) || uids(g).length < row.length;
    };
    expect([sent(["scp_939"], 0), sent(["monitor"], 0), sent(["scp_939", "eyes"], 0), sent(["scp_939", "eyes"], 1)]).toEqual([false, false, false, true]);
  });

  // As asked, 2026-12-24: in the next act's first room one more cost far too much, and at the run's end nobody is met any more.
  it("You Won a House! is refused where a boss's fight is his next, and in the boss's room, and nowhere else on the plan", () => {
    const acts = game.content.acts.map((a) => a.act), f = foeFight(["monitor", "eyes"], ["house"]), { run } = newRun(game, { seed: seed(1), difficulty: "regular" });
    for (const act of acts) {
      const map = makeMap(game, { ...run, act }, act), boss = map.stops.at(-1)!;
      for (const stop of map.stops) {
        // Every way runs through the last guard post, so before it a fight is always ahead.
        const no = stop === boss ? (act === acts.at(-1) ? "last" : "act") : stop.row < map.stops.find((x) => x.kind === "post")!.row ? null : "boss";
        const at = change(f, (es) => void Object.assign(es.run, { act, map: { ...map, at: stop.id } }));
        expect([ways(at).length, why(at)], `act ${act}, ${stop.kind} on row ${stop.row}`).toEqual(no === null ? [2, null] : [0, REFUSED.noHouse[no]]);
      }
    }
  });

  it("FREE PIZZA! brings no prize money for who comes, and is refused in a room that is over with this hand", () => {
    const row = ["monitor", "eyes"], paid = (f: FoeFight, who: readonly number[]): number => shut(f, who).s.run.gold - f.s.run.gold;
    const f = foeFight(row, [PIZZA]), come = playIn(f, 0);
    expect(guests(come).length).toBeGreaterThan(0);
    expect(paid(come, uids(come))).toBe(paid(f, uids(f)));
    expect(ways(foeFight(["monitor"], [PIZZA], { before: (_, c) => void (c.oneHand = { asks: 9 } as never) }))).toEqual([]);
  });

  // 2026-12-24: as number 4 moved out, 1, 2 and 3 were called 2, 3 and 4.
  it("whoever stays keeps his number, whoever moves out", () => {
    const f = cast(entered("two_guards", [PIZZA, "house"], [{ enemy: thingId("moth") }]), PIZZA), alike = viewOf(f).things.filter((x) => x.name.startsWith("D-Class"));
    expect(alike.length).toBeGreaterThan(2);
    for (const { uid } of alike)
      expect(viewOf(cast(f, "house", uid)).things.flatMap((x) => (x.name.startsWith("D-Class") ? [[x.uid, x.name]] : []))).toEqual(alike.filter((x) => x.uid !== uid).map((x) => [x.uid, x.name]));
  });

  // 2026-12-24: out of a cell everybody has a new number, and with it whoever came along was the room's own.
  describe("whoever came along stays who he was", () => {
    const table = FOES as Record<string, Foe>, guard = table["guard"]!;
    afterEach(() => void (table["guard"] = guard));
    const who = (f: FoeFight) => viewOf(f).things.map((x, i) => [x.letIn === true, moved(f)[i]]);

    it("after Group Photo brought him back: a chair, and one like the room's own", () => {
      for (const kind of ["chair", "moth"]) {
        const f = entered("moths", ["group_photo"], [{ enemy: thingId(kind) }]), own = f.things.slice(0, -1), back = cast(shut(f, [f.things.at(-1)!]), "group_photo");
        expect(moved(back)).toEqual([...own.map(() => false), true]);
        // He gets out again, and one door on all of the room's own is that.
        const out = shut(back, [], 0);
        expect([cage(out).inCage, cage(out).escaped ?? 0, bonus(shut(out, own))]).toEqual([[], 0, "kept"]);
      }
    });

    it.each([[0, 1], [1, 0]])("of two alike in one cell, one who moved in and one who came for the pizza, shut in as %i and %i", (...order) => {
      const f = cast(entered("moths", [PIZZA, "group_photo"], [{ enemy: thingId("moth") }]), PIZZA), two = [f.things.at(-1)!, guests(f)[0]!];
      expect(who(cast(shut(f, order.map((i) => two[i]!)), "group_photo")).slice(-2)).toEqual(order.map((i) => (i === 0 ? [false, true] : [true, false])));
      // And out of a cell a thing burned open.
      table["guard"] = { says: () => "It opens a cell.", acts: (x) => x.kit.openCell() !== null };
      const g = entered("two_guards", [], [{ enemy: thingId("moth"), free: true }, { enemy: thingId("moth") }]), pair = g.things.slice(-2);
      expect(who(shut(g, order.map((i) => pair[i]!))).slice(-2)).toEqual(order.map((i) => [i === 0, true]));
    });
  });
});

// 2026-12-25: "This fight, loose things take 3 more Fright when aimed at", and the Doorman, who came in after it, took no more. As asked, 2026-12-27: and
// what is loose hits harder, as hard as its sign says.
it("Nowhere to Hide holds for whoever is loose only later: one who comes in, and one who gets out of the cage", () => {
  const row = (first: readonly KindKey[]): FoeFight => {
    const f = foeFight(["monitor", caged("monitor")], [...first, "surprise"]), g = first.length > 0 ? playIn(f, 0) : f;
    const later = change(g, (es, c) => {
      c.inCage = [];
      addEnemy(es, es.enc.enemies[0]!.enemy, { origin: es.enc.enemies[0]!.origin, cast: null, ownStep: null, from: null });
      for (const e of es.enc.enemies) [e.hp, e.intent, e.justIn] = [e.maxHp, es.enc.enemies[0]!.intent, false];
    });
    return { ...later, things: uidsOf(later) };
  };
  const takes = (f: FoeFight): readonly number[] => f.things.map((_, i) => fright(playIn(f, f.hand.length - 1, i))[i]!);
  const [bare, hunted] = [row([]), row(["musical_chairs"])], more = takes(hunted).map((n, i) => n - takes(bare)[i]!);
  expect([more.length, more[0]! > 0, new Set(more).size]).toEqual([3, true, 1]);
  const hits = (f: FoeFight): readonly number[] => f.things.map((_, i) => Number(/\d+/.exec(moveOf(f, i))![0]));
  expect([new Set(hits(bare)).size, new Set(hits(hunted)).size, hits(hunted)[0]! > hits(bare)[0]!]).toEqual([1, 1, true]);
  expect(asShown(hunted).lost).toBe(hits(hunted).reduce((a, b) => a + b));
});

describe("a dare", () => {
  const dares = (f: FoeFight): DareView => {
    const { screen } = observe(f.game, f.s);
    if (screen.view !== "encounter") throw new Error("no fight");
    return screen.mech![DARE] as unknown as DareView;
  };

  // 2026-12-25: a second and a third dare cost more, and the cards in his hand said the first one's price till they were played.
  it("says on its card in his hand what it costs if he takes it now, whichever trophy sets the price", () => {
    for (const trophies of [[], ["stunt_mat"], ["prize_budget"], ["stunt_mat", "prize_budget"]] as const) {
      let f: FoeFight = foeFight(["eyes", "eyes"], ["last_to_leave", "nothing_up", "double_dare"], { trophies });
      const said = f.hand.map((uid, i) => {
        const { deck, relics } = now(f).run, { card, tier } = deck[uid as CardUid]!, words = cardWith(game, game.content.cards[card]!, tier, relics, cageAmounts(now(f), uid as CardUid))!;
        f = playIn(f, i);
        return Number(/^Dare (\d+) health/.exec(words)![1]);
      });
      expect(said, trophies.join()).toEqual(dares(f).open.map((d) => d.forfeit));
      expect(new Set(said).size, trophies.join()).toBeGreaterThan(1);
    }
  });

  // 2026-12-25: it landed before that Block was there, which stopped none of it.
  it("owed from the last fight is stopped by the Block each trophy starts a fight with, and the fight says what it took", () => {
    let stops = 0;
    for (const k of TROPHY_KEYS) {
      const [free, owes] = [[], [3, 7]].map((owed) => {
        const s = cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), { run } = s;
        run.map!.at = run.map!.stops.find((x) => x.row === 0)!.id;
        run.relics.push(relicId(trophyId(k)));
        // Some trophies give it by the cells the run has shut.
        run.mech = { ...run.mech, [CAGE]: { cells: Array.from({ length: 12 }, () => ({ heads: 2, kinds: [], classes: [], row: 1, hundred: false })) }, [DARE]: { owed } } as never;
        startEncounter({ game, state: s, log: createLog(false) }, { caseId: pieceCaseId({ key: "moths" }), soured: false, street: null });
        return { hp: s.run.hp, block: read(s, game).enc.player.block, view: dares({ game, s, things: [], hand: [] }) };
      });
      const took = Math.max(0, 10 - free!.block);
      expect([owes!.hp, owes!.block, owes!.view.took, owes!.view.due], k).toEqual([free!.hp - took, Math.max(0, free!.block - 10), took, []]);
      stops += free!.block > 0 ? 1 : 0;
    }
    expect(stops).toBeGreaterThan(2);
  });

  // 2026-12-24: the forecast counted things where the door counts heads, and called one lost that was then won.
  it("says before the turn ends how it will end, where one thing counts as two", () => {
    const f = playIn(playIn(foeFight([{ key: "clerk", fright: 11 }, "clerk"], ["plus_one", "last_to_leave"], { bars: 30 }), 0, 0), 1);
    expect(dares(f)).toMatchObject({ open: [{ now: "open", end: "won" }], lands: "turn" });
    expect(flat(press(f).events).flatMap((e) => (e.e === "mech" && e.by === DARE ? [e.ev] : []))).toEqual(["won"]);
  });

  // 2026-12-13: a lost one's price was said to land next turn where the held door cleared the run's last room.
  it("says so where the held door clears the run's last room, and the price of a lost one falls away", () => {
    const s0 = encounterState(game, { caseId: pieceCaseId({ key: "boss" }), act: 3, difficulty: "regular", soured: false, deck: [{ card: kindId("duck"), upgraded: false }], relics: [], flags: [], hp: 70 }, 1);
    const f: FoeFight = change({ game, s: s0, things: [1], hand: [] }, (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
      c.bars = 20;
      (es.enc.mech![DARE] as unknown as { due: number[] }).due.push(7);
    });
    const says = game.rules.mechanics.risk!.narrate!(dares(f) as never, game.words as never, read(f.s, game)).join(" "), held = then(f, "endTurn:hold");
    expect(says).toMatch(/if the cage bursts, and never if you hold the door/);
    expect([won(held.s), 70 - held.s.run.hp]).toEqual([true, door(f).hold]);
  });
});

// Promise 10 (2026-12-22, 12-24).
describe("a fight saved before a card was changed goes on by what it was", () => {
  it("cards that left the game are offered nowhere, and whoever holds one plays it", () => {
    for (const k of ["got_you", "lean_in_hard", "steel_bars", "mosh_pit", "packed_house"] satisfies KindKey[]) {
      expect(game.content.notOffered).toContain(kindId(k));
      const f = foeFight(["monitor"], [k]);
      expect(playIn(f, 0, ways(f)[0] === null ? null : 0).events.length, k).toBeGreaterThan(0);
    }
  });

  it("Louder! played for the whole room, Brace Yourself for a cheaper door, and a card picked for Cardboard Box", () => {
    const heard = (louder: number): number[] => fright(playIn(foeFight(["monitor", "eyes"], ["encore"], { before: (_, c) => void (c.louder = louder) }), 0));
    expect(heard(1)).toEqual(heard(0).map((n) => 2 * n));

    const braced = (cheap: number): FoeFight => foeFight([caged("guard"), "monitor"], [], { bars: push("guard") - 2, before: (_, c) => void (famOf(c, "build").cheap = cheap) });
    expect(door(braced(1)).hold).toBeLessThan(door(braced(0)).hold!);
    expect(famOf(cage(press(braced(1), "hold").after), "build").cheap).toBe(0);

    const f = playIn(foeFight(["monitor"], ["read_rules", "jump_scare"]), 0), boxed = f.hand[1]!;
    const g = then(change(f, (es) => void ((es.enc.pending!.choice as { by: { ev: string } }).by.ev = "box")), `chooseCard:${boxed}`);
    expect(piles(g).hand.map((h) => h.uid)).not.toContain(boxed);
    expect(piles(press(g).after).hand.map((h) => h.uid)).toContain(boxed);
  });
});

// LN139, LN297, 2026-12-23: it drew on the starter's cards almost every turn.
it("Party Popper draws on a big card and on a fight's first loud one, and not on what every deck holds after that", () => {
  const drew = (cards: readonly KindKey[]): boolean => {
    let f = foeFight(["eyes"], cards, { trophies: ["popper"] });
    for (const [i, k] of cards.entries()) f = playIn(f, i, KINDS[k].aimed ? 0 : null);
    return piles(f).unseen.length < 10 - (cards.length > 1 ? 1 : 0);
  };
  expect([drew(["surprise"]), drew(["surprise", "surprise"]), drew(["surprise", "hello"]), drew(["surprise", "jump_scare"])]).toEqual([true, false, false, true]);
  expect([0, 1].map((tier) => Number(/Loud (\d)/.exec(cageCardText(game, game.content.cards[kindId("hello")]!, tier)!)![1]) < loud("jump_scare"))).toEqual([true, true]);
});
