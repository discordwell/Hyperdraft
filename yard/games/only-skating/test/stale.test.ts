// A trick again is worth less (mechanics/line/stale.ts): the very same card in one line counts whole, half, a quarter and
// then for nothing, in all it does, the cards it draws and the energy it gives too. So no turn goes on for ever.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, gameForRun, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { game as pack } from "../content/index.ts";
import { PONY_TIMES } from "../mechanics/line/boards.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { glanceOf } from "../mechanics/line/glance.ts";
import { PRINTED, cardFxOf } from "../mechanics/line/data.ts";
import { clauseWords } from "../mechanics/line/effects.ts";
import { lineObserve } from "../mechanics/line/observe.ts";
import { wornFx } from "../mechanics/line/stale.ts";
import { SPENT } from "../mechanics/line/words.ts";
import { edit, endTurn, fightOf, flat, lineIn, play, read } from "./helpers/fight.ts";
import type { LineView } from "../mechanics/types.ts";
import { LoopFinder } from "../../../packages/sim/src/index.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(pack);
const line = (s: GameState) => lineIn(game, s);
const uidOf = (s: GameState, k: CardKey): CardUid => Object.values(read(game, s).run.deck).find((c) => c.card === cardId(k))!.uid;

/** A fight with this deck, all of it in hand, and energy to spare. */
const at = (deck: readonly CardKey[], fixed: readonly CardKey[] = [], parts: readonly string[] = []): GameState =>
  edit(game, fightOf(game, testFight("dummy"), deck, { fixed: deck.flatMap((k, i) => (fixed.includes(k) ? [i] : [])), parts }), (es) => {
    const p = es.enc.piles;
    for (const uid of [...p.window.splice(0), ...p.unseen.splice(0)]) p.hand.push({ uid, paired: false });
    es.enc.player.energy = 30;
  });
/** The very same card played again from wherever it went. */
const again = (s: GameState, k: CardKey): GameState => {
  const uid = uidOf(s, k);
  const back = edit(game, s, (es) => {
    for (const pile of [es.enc.piles.discard, es.enc.piles.unseen, es.enc.piles.window]) for (let i = pile.length - 1; i >= 0; i--) if (pile[i] === uid) pile.splice(i, 1);
    if (!es.enc.piles.hand.some((h) => h.uid === uid)) es.enc.piles.hand.push({ uid, paired: false });
    es.enc.player.energy = 30;
  });
  return play(game, back, uid).state;
};
const times = (s: GameState, k: CardKey, n: number): readonly GameState[] => Array.from({ length: n }).reduce<GameState[]>((all) => [...all, again(all.at(-1) ?? s, k)], []);
const steps = (all: readonly number[]): readonly number[] => all.map((n, i) => n - (all[i - 1] ?? 0));

describe("the same trick again in one line", () => {
  it("counts whole, half, a quarter and then for nothing: its points, its symbols and its Block", () => {
    const flips = times(at(["kickflip"]), "kickflip", 5);
    const [whole] = steps(flips.map((s) => line(s).trickPoints)) as [number];
    expect(steps(flips.map((s) => line(s).trickPoints))).toEqual([whole, Math.round(whole / 2), Math.round(whole / 4), 0, 0]);
    expect(steps(flips.map((s) => line(s).bar.flip))).toEqual([1, 1, 0, 0, 0]);
    const block = steps(times(at(["brace"]), "brace", 5).map((s) => read(game, s).enc.player.block));
    expect(block).toEqual([block[0], Math.round(block[0]! / 2), Math.round(block[0]! / 4), 0, 0]);
  });
  it("goes by the very same card: another of its name is fresh", () => {
    const s = at(["kickflip", "kickflip"]);
    const [a, b] = Object.values(read(game, s).run.deck).map((c) => c.uid) as [CardUid, CardUid];
    const both = play(game, play(game, s, a).state, b).state;
    expect(line(both).trickPoints).toBe(2 * line(play(game, s, a).state).trickPoints);
  });
  it("draws and gives energy by the same share, a half rounded up", () => {
    // Its cards lie in her draw pile, more than it can draw; what it costs is given back.
    const gives = (k: CardKey, fixed: boolean): readonly { readonly cards: number; readonly energy: number }[] => {
      let s = edit(game, at([k, ...Array.from({ length: 12 }, () => "ollie" as const)], fixed ? [k] : []), (es) => {
        lineIn(game, es.state).grip = 20;
        const p = es.enc.piles;
        p.unseen.push(...p.hand.splice(0).map((h) => h.uid));
      });
      return Array.from({ length: 5 }, () => {
        const was = edit(game, s, (es) => void es.enc.piles.hand.splice(0));
        s = again(was, k);
        const { enc } = read(game, s);
        return { cards: enc.piles.hand.length, energy: enc.player.energy - 30 + POOL[k].cost[fixed ? 1 : 0] };
      });
    };
    const [cards, energy] = [(k: CardKey, fixed = false) => gives(k, fixed).map((x) => x.cards), (k: CardKey, fixed = false) => gives(k, fixed).map((x) => x.energy)];
    expect(cards("pop_shove_it", true)).toEqual([1, 1, 0, 0, 0]);
    expect(cards("scout")).toEqual([2, 1, 1, 0, 0]);
    expect(cards("drop_in")).toEqual([3, 2, 1, 0, 0]);
    for (const k of ["mixtape", "not_a_scratch", "look_no_hands"] as const) expect(energy(k), k).toEqual([1, 1, 0, 0, 0]);
  });
  it("and the card says so, in its words and in its signs", () => {
    const text = (s: GameState, k: CardKey): string => {
      const uid = uidOf(s, k);
      const back = edit(game, s, (es) => void (es.enc.piles.discard.splice(0), es.enc.piles.hand.push({ uid, paired: false })));
      const h = observe(game, back).screen as unknown as { readonly hand: readonly { readonly uid: number; readonly text: string }[] };
      return h.hand.find((x) => x.uid === uid)!.text;
    };
    const said = (k: CardKey): readonly string[] => times(at([k]), k, 3).map((s) => text(s, k));
    expect(said("scout")).toEqual(["Draw 1 card.", "Draw 1 card.", SPENT]);
    expect(said("manual").slice(0, 2)).toEqual([expect.stringContaining("Draw 1 card for every 2 kinds"), expect.stringContaining("Draw 1 card for every 4 kinds")]);
    expect(said("mixtape").map((x) => [/draw/i.test(x), /energy/.test(x)])).toEqual([[true, true], [false, false], [false, false]]);
    const icons = (k: CardKey, worn: number): readonly number[] => {
      const { draw, energy } = glanceOf(game, game.content.cards[cardId(k)]!, 0, { ...PRINTED, worn: { 1: worn } }, 1);
      return [draw, energy];
    };
    expect([1 / 2, 1 / 4, 0].map((x) => icons("mixtape", x))).toEqual([[1, 1], [0, 0], [0, 0]]);
    expect([1 / 2, 1 / 4, 0].map((x) => icons("drop_in", x))).toEqual([[2, 0], [1, 0], [0, 0]]);
  });
  it("and one with no symbol of it left still says that its points go to the line, and how many, on the board that counts a trick double too", () => {
    for (const [g, points] of [[game, 1], [withTestFoes(gameForRun(pack, { tuning: "deal-no" })), 2]] as const) {
      const first = at(["boneless"], ["boneless"]), uid = uidOf(first, "boneless"), up = (s: GameState): GameState => edit(g, s, (es) => void (es.enc.piles.discard.splice(0), es.enc.piles.hand.splice(0), es.enc.piles.hand.push({ uid, paired: false })));
      const s = [0, 1].reduce((was) => up(play(g, was, uid).state), first);
      expect((observe(g, s).screen as unknown as { readonly hand: readonly { readonly text: string }[] }).hand[0]!.text).toMatch(new RegExp(`^\\+${points} to the line\\.`));
      expect(line(play(g, s, uid).state).cards.at(-1)).toMatchObject({ points, plain: false });
    }
  });
  // Regression, 2026-12-23: a Powerslide with nothing left in it still emptied the bar, and Primo beside it cost nothing for ever.
  it("takes symbols off the bar until it counts for nothing", () => {
    const flips = Array.from({ length: 4 }).reduce<GameState[]>((all) => [...all, again(edit(game, all.at(-1)!, (es) => void (lineIn(game, es.state).bar.flip = 2)), "powerslide")], [at(["powerslide"])]);
    expect(flips.slice(1).map((s) => line(s).bar.flip)).toEqual([0, 0, 0, 2]);
  });
  // Regression, 2026-12-23: at a quarter there was nothing left of it to pay for.
  it("asks no price for what it has nothing left of", () => {
    const s = edit(game, at(["kickflip", "fingerflip"]), (es) => void (lineIn(game, es.state).grip = 20));
    expect(times(again(s, "kickflip"), "fingerflip", 4).map((x) => line(x).grip)).toEqual([18, 16, 16, 16]);
  });
  it("is fresh again with the next line, and not with a ride", () => {
    const [once, twice] = times(at(["kickflip", "ollie"]), "kickflip", 2) as [GameState, GameState];
    const [whole, half] = steps([once, twice].map((s) => line(s).trickPoints)) as [number, number];
    const foe = read(game, once).enc.enemies[0]!.uid;
    expect(line(again(endTurn(game, once, `land:${foe}`).state, "kickflip")).trickPoints).toBe(whole);
    const rode = endTurn(game, once).state;
    expect(line(again(rode, "kickflip")).trickPoints - line(rode).trickPoints).toBe(half);
  });
  it("is not made fresh by a landing in the middle of the same turn", () => {
    const s = at(["kickflip", "stomp"]);
    const once = again(s, "kickflip");
    const foe = read(game, once).enc.enemies[0]!.uid;
    const stomped = play(game, once, uidOf(once, "stomp"), foe).state;
    expect(line(stomped).cards.some((c) => c.key === "kickflip")).toBe(false);
    expect(line(again(stomped, "kickflip")).cards.at(-1)!.share).toBe(1 / 2);
    const next = endTurn(game, stomped).state;
    expect(line(again(next, "kickflip")).cards.at(-1)!.share ?? 1).toBe(1);
  });
  it("counts a trick that happens again as its play did, and that uses nothing up", () => {
    const s = again(at(["one_foot"], [], ["twin_tail"]), "one_foot");
    expect(line(s).cards.map((c) => c.share ?? 1)).toEqual([1, 1]);
    expect(line(again(s, "one_foot")).cards.map((c) => c.share ?? 1)).toEqual([1, 1, 1 / 2, 1 / 2]);
  });
  it("Primo never goes stale", () => {
    const all = times(at(["primo"]), "primo", 5);
    expect(line(all.at(-1)!).cards.map((c) => c.share ?? 1)).toEqual([1, 1, 1, 1, 1]);
  });
  it("is said by the card in hand, with the numbers it has now, and the strip knows which were worn", () => {
    const s = times(at(["kickflip"]), "kickflip", 2).at(-1)!;
    const uid = uidOf(s, "kickflip");
    const back = edit(game, s, (es) => void (es.enc.piles.discard.splice(0), es.enc.piles.hand.push({ uid, paired: false })));
    const view = lineObserve(read(game, back), line(back)) as unknown as LineView;
    expect(view.worn).toEqual({ [uid]: 1 / 4 });
    expect(view.wornBefore).toEqual([]);
    expect(view.cards.map((c) => c.stale ?? 1)).toEqual([1, 1 / 2]);
  });
});

describe("a used card of her hand", () => {
  it("is known for one she did before this turn, on a line she rode on", () => {
    const rode = endTurn(game, again(at(["kickflip"]), "kickflip")).state;
    const uid = uidOf(rode, "kickflip");
    const back = edit(game, rode, (es) => {
      const p = es.enc.piles;
      es.enc.piles = { ...p, hand: [{ uid, paired: false }], window: [], unseen: [], discard: [] };
    });
    const view = lineObserve(read(game, back), line(back)) as unknown as LineView;
    expect([view.worn, view.wornBefore]).toEqual([{ [uid]: 1 / 2 }, [String(uid)]]);
  });
});

// Regression, 2026-12-23: with Bail Money behind her nothing cost her health for the rest of the turn, so Primo, whose price
// is what ends its line, came round for nothing for ever.
describe("Bail Money", () => {
  it("does not pay the health a card asks", () => {
    const s = edit(game, times(at(["primo"], [], ["bail_money"]), "primo", 3).at(-1)!, (es) => void (lineIn(game, es.state).bailed = true));
    expect(s.run.hp - again(s, "primo").run.hp).toBe(3);
  });
});

// Regression, 2026-12-23: what happens again was the last trick in the line, so with a card that lays another it was that other,
// whole, however often the card itself had been played: a Double Take with nothing left in it laid a Darkslide a play for ever.
describe("a trick that happens again by a part, a board or a Style", () => {
  const pony = withTestFoes(gameForRun(pack, { tuning: "deal-one-trick-pony" }));
  /** This card alone in hand at no cost, with everything it may ask for, and played; `first`: as the turn's first trick. */
  const plays = (g: Game, s: GameState, k: CardKey, first: boolean): { readonly was: GameState; readonly now: GameState } => {
    const uid = uidOf(s, k);
    const was = edit(g, s, (es) => {
      Object.assign(es.enc.piles, { hand: [{ uid, paired: false, free: true }], window: [], unseen: [], discard: [] });
      es.enc.player.energy = 30;
      lineIn(g, es.state).grip = 20;
      if (first) lineIn(g, es.state).tricksThisTurn = 0;
      for (const e of es.enc.enemies) Object.assign(e, { hp: 1e6, maxHp: 1e6 });
    });
    return { was, now: play(g, was, uid, POOL[k].aims === true ? read(g, was).enc.enemies[0]!.uid : null).state };
  };
  const twin = { name: "Twin Tail", g: game, parts: ["twin_tail"], styles: [], first: false } as const;
  const board = { name: "One-Trick Pony", g: pony, parts: [], styles: [], first: true } as const;
  const style = { name: "Déjà Vu", g: game, parts: [], styles: ["deja_vu"], first: true } as const;
  type Way = typeof twin | typeof board | typeof style;
  const begin = ({ g, parts, styles }: Way, deck: readonly CardKey[], fixed: boolean): GameState =>
    edit(g, fightOf(g, testFight("dummy"), [...deck, ...styles], { fixed: fixed ? deck.map((_, i) => i) : [], parts, hp: 70 }), (es) => {
      for (const k of styles) es.enc.piles.habits.push(uidOf(es.state, k));
    });
  const keys = (s: GameState): readonly string[] => line(s).cards.map((c) => c.key);

  it.each([[twin, 2], [board, PONY_TIMES], [style, 2]] as const)("is the card she played, all it does: $name", (way, n) => {
    const s = plays(way.g, begin(way, ["darkslide", "double_take"], true), "darkslide", false).now;
    const laid = keys(s).length;
    const did = keys(plays(way.g, s, "double_take", true).now).slice(laid);
    expect([...did].sort()).toEqual([...Array.from({ length: n }, () => "darkslide"), ...Array.from({ length: n }, () => "double_take")]);
  });
  it.each([twin, board, style])("adds nothing once that card counts for nothing, whatever trick it is: $name", { timeout: 120_000 }, (way) => {
    const { g, first } = way;
    const has = (s: GameState): Readonly<Record<string, number>> => {
      const [l, { player, enemies }] = [line(s), read(g, s).enc];
      const { bar, mult, grip, windUps } = l;
      return { ...bar, mult, grip, windUps, points: l.trickPoints + l.plainPoints, cardsNext: l.next.draw + l.next.back.length, energyNext: l.next.energy, asleep: l.flinch.length, block: player.block, energy: player.energy, health: s.run.hp, coin: s.run.gold, dealt: enemies.reduce((n, e) => n + 1e6 - e.hp, 0) };
    };
    // Primo is never stale, and pays for it.
    for (const k of CARD_KEYS.filter((x) => x !== "primo" && x !== "darkslide")) for (const fixed of [false, true]) {
      if (Object.keys(POOL[k].symbols?.[fixed ? 1 : 0] ?? {}).length === 0) continue;
      let s = plays(g, begin(way, ["darkslide", k], fixed), "darkslide", true).now;
      for (let i = 0; i < 3; i++) s = plays(g, s, k, first).now;
      for (let i = 0; i < 2; i++) {
        const { was, now } = plays(g, s, k, first);
        const before = has(was);
        expect(Object.entries(has(now)).filter(([what, n]) => n > before[what]!), `${k}${fixed ? "+" : ""}`).toEqual([]);
        s = now;
      }
    }
  });
});

// Regression, 2026-12-23: three ways in which a turn went on for ever that the search does not look for: two were paid for with health, and the third wants four parts and Styles at once.
describe("a turn that lands itself, or buys back what it pays", () => {
  /** Against somebody who does not fall. */
  const tall = (s: GameState): GameState => edit(game, s, (es) => void es.enc.enemies.forEach((e) => Object.assign(e, { hp: 1e6, maxHp: 1e6 })));
  /** With this Style in play. */
  const under = (s: GameState, k: CardKey): GameState => edit(game, tall(s), (es) => {
    const uid = uidOf(es.state, k);
    es.enc.piles.hand.splice(es.enc.piles.hand.findIndex((h) => h.uid === uid), 1);
    es.enc.piles.habits.push(uid);
  });
  it("has Primo's price go on over a landing: under Hair Trigger it was three health for every landing, for ever", () => {
    const start = under(at(["primo", "hair_trigger"]), "hair_trigger");
    const all = times(start, "primo", 9);
    expect(line(all.at(-1)!).landings).toBe(3);
    expect(steps(all.map((s) => start.run.hp - s.run.hp))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it("has Bail Money pay once a turn: with Whiplash Claim the health she paid bought her more than that", () => {
    let [s, primos] = [edit(game, under(at(["primo", "whiplash_claim"], ["whiplash_claim"], ["bail_money"]), "whiplash_claim"), (es) => void Object.assign(es.run, { hp: 70, gold: 0 })), 0];
    for (; s.screen.screen === "encounter" && s.run.hp > 0 && primos < 30; primos++) s = again(s, "primo");
    expect(primos).toBe(18);
  });
  it("has the Stamp of Approval's copy as used as the card it was until the turn is over", () => {
    const s = again(again(tall(at(["kickflip", "double_flip", "stomp"], [], ["stamp_of_approval"])), "kickflip"), "double_flip");
    const stomped = play(game, s, uidOf(s, "stomp"), read(game, s).enc.enemies[0]!.uid).state;
    const made = Math.max(...Object.keys(stomped.run.deck).map(Number)) as CardUid;
    expect(stomped.run.deck[made]!.card).toBe(cardId("double_flip"));
    const drawn = (from: GameState): number | undefined => {
      const held = edit(game, from, (es) => {
        Object.assign(es.enc.piles, { hand: [{ uid: made, paired: false }], window: [], unseen: [], discard: [] });
        es.enc.player.energy = 9;
      });
      return line(play(game, held, made).state).cards.at(-1)!.share;
    };
    expect(drawn(stomped)).toBe(1 / 2);
    expect(drawn(endTurn(game, stomped).state)).toBeUndefined();
  });
});

// Regression, 2026-12-24: the cards a used card drew stayed whole, so any few cards at no cost that draw each other played on
// until the game's own limit of cards a turn, and nothing was asked for it.
describe("a turn that only goes on", () => {
  /** Of somebody who always plays what leaves her the most cards and energy, with all of a small deck in hand: how many cards her turn is, and the health it takes. */
  const goesOn = (deck: readonly string[]): { readonly plays: number; readonly health: number } => {
    const [cards, parts] = [deck.filter((k) => !k.startsWith("relic ")), deck.filter((k) => k.startsWith("relic ")).map((k) => k.slice(6))];
    const keys = cards.map((k) => k.replace("+", "") as CardKey);
    let s = edit(game, fightOf(game, testFight("dummy"), keys, { fixed: cards.flatMap((k, i) => (k.endsWith("+") ? [i] : [])), parts }), (es) => {
      const p = es.enc.piles;
      for (const uid of [...p.window.splice(0), ...p.unseen.splice(0)]) p.hand.push({ uid, paired: false });
      for (const e of es.enc.enemies) Object.assign(e, { hp: 1e6, maxHp: 1e6 });
    });
    const [hp, left] = [s.run.hp, (x: GameState): number => read(game, x).enc.piles.hand.length + 2 * read(game, x).enc.player.energy];
    for (let plays = 0; ; plays++) {
      const next = legalActions(game, s).filter((l) => l.action.t === "play").flatMap((l) => {
        const r = step(game, s, l.action, { events: false });
        return r.ok && r.state.screen.screen === "encounter" ? [r.state] : [];
      });
      if (next.length === 0) return { plays, health: hp - s.run.hp };
      s = next.reduce((a, b) => (left(b) > left(a) ? b : a));
    }
  };
  const LIMIT = game.content.economy.playsPerTurn.limit;
  const FEW = ["ollie", "five_o", "nose_grab"] as const;
  it.each([
    ["mixtape", "mixtape", ...FEW], ["drop_in", "drop_in+", ...FEW], ["scout", "scout", ...FEW], ["scout", "scout", "mixtape", ...FEW], ["not_a_scratch+", "mixtape", ...FEW],
    ["pop_shove_it+", "frontside_180+", "one_foot+", "scout", "mixtape"], ["relic twin_tail", "fingerflip", "fingerflip", "pop_shove_it+", "one_foot+", "scout"], ["say_yes+", "scout", ...FEW],
  ])("ends by itself: %s, %s, %s", (...deck) => {
    expect(goesOn(deck.filter((k) => k !== undefined)).plays).toBeLessThan(LIMIT);
  });
  it("or is paid for, more each time: Primo", () => {
    const { plays, health } = goesOn(["primo", "scout", ...FEW]);
    expect(plays < LIMIT && health > plays).toBe(true);
  });
  it("since no card gives one, or any energy, once it counts for nothing", { timeout: 60_000 }, () => {
    for (const k of CARD_KEYS.filter((x) => x !== "primo" && POOL[x].style !== true)) for (const fixed of [false, true]) {
      const has = (s: GameState): readonly number[] => [read(game, s).enc.piles.hand.length, read(game, s).enc.player.energy, lineIn(game, s).next.draw, lineIn(game, s).next.energy];
      let s = at([k, ...Array.from({ length: 12 }, () => "ollie" as const)], fixed ? [k] : []);
      const uid = uidOf(s, k);
      for (let i = 0; i < 5 && s.screen.screen === "encounter"; i++) {
        // One card in hand beside it, for one that asks for a card, and a bar and a purse for one that asks for those.
        const was = edit(game, s, (es) => {
          const [l, p] = [lineIn(game, es.state), es.enc.piles];
          const rest = Object.values(es.run.deck).map((c) => c.uid).filter((u) => u !== uid);
          Object.assign(p, { hand: [uid, rest[0]!].map((u) => ({ uid: u, paired: false, free: true })), window: [], unseen: rest.slice(1), discard: [], exhausted: [] });
          Object.assign(l, { grip: 20, bar: { spin: 2, grind: 2, hands: 2, flip: 2 } });
          es.enc.player.energy = 9;
          es.run.gold = 200;
          es.run.hp = es.run.maxHp = 70;
          for (const e of es.enc.enemies) Object.assign(e, { hp: 1e6, maxHp: 1e6 });
        });
        const legal = legalActions(game, was).find((l) => l.action.t === "play" && l.action.card === uid);
        if (legal === undefined) break;
        const r = step(game, was, legal.action, { events: false });
        if (!r.ok) throw new Error(`${k} is not played`);
        s = r.state;
        if (i >= 3) expect(has(s), `${k}${fixed ? "+" : ""}, time ${i + 1}`).toEqual(has(was).map((n, j) => (j === 0 ? n - 1 : n)));
      }
    }
  });
});

// Regression: a stale Handrail said "gain 2.5 Block", and gave 5 for two rides' worth.
it("says no half of a number, whatever the share, and gives what it says", () => {
  const halves = CARD_KEYS.flatMap((k) => [0, 1].flatMap((tier) => (cardFxOf(game.content.cards[cardId(k)]!) === null ? [] : [0.5, 0.25].flatMap((share) => wornFx(cardFxOf(game.content.cards[cardId(k)]!)!.fx, share)[tier]!.map((c) => clauseWords(c, false)).filter((t) => /\d\.\d/.test(t)).map((t) => `${k}: ${t}`)))));
  expect(halves).toEqual([]);
  const s = edit(game, again(again(at(["handrail"], ["handrail"]), "handrail"), "handrail"), (es) => void (es.enc.player.block = 0));
  const given = flat(endTurn(game, s, "ride").events as never).flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []));
  const says = [1, 0.5].map((share) => Number(/gain (\d+) Block/i.exec(clauseWords(wornFx(cardFxOf(game.content.cards[cardId("handrail")]!)!.fx, share)[1]![0]!, false))![1]));
  expect(given.slice(0, 2)).toEqual(says.map((n) => n * line(s).bar.grind));
});

describe("a line that goes on for ever", () => {
  // Some that the search (packages/sim/src/loops.ts) named: before a trick done again was worth less, and before one that counts for nothing gave no energy and nothing by the Twin Tail.
  it.each([
    ["quick_feet", "ollie_180+", "ollie_180+", "darkslide+"], ["quick_feet", "where_am_i", "japan+", "japan+"], ["push+", "where_am_i+", "where_am_i+"], ["duck+", "duck+"],
    ["mixtape", "mixtape"], ["drop_in", "drop_in+"], ["not_a_scratch", "not_a_scratch+"], ["relic twin_tail", "double_take+", "double_take+", "darkslide+"], ["relic twin_tail", "fingerflip", "fingerflip", "ollie_flip+"],
    ["relic twin_tail", "ghost_ride+", "where_am_i+", "scout"], ["relic twin_tail", "fingerflip", "ollie_flip+", "stomp+"], ["relic twin_tail", "triple_flip", "double_take+", "double_take+"],
    ["hair_trigger", "relic twin_tail", "relic cleaver", "relic stamp_of_approval", ...Array.from({ length: 6 }, () => "pop_shove_it+")],
  ])("adds nothing more in the end: %s %s %s %s", (...deck) => {
    expect(new LoopFinder(pack).endless(deck.filter((k) => k !== undefined))).toBeNull();
  });
  it("nor does Primo's beside a card that empties the bar", () => {
    const finder = new LoopFinder(pack);
    // What the search measures first: these give a card back.
    for (const k of ["scout", "scout+", "primo+"]) finder.feeds.set(k, 1);
    expect(finder.endless(["primo+", "powerslide", "scout", "scout+"])).toBeNull();
  });
  it("Primo's costs a health more each time round, with Bail Money behind it too", () => {
    for (const parts of [[], ["bail_money"]]) {
      // Twelve of them cost 66 of her 70 health; the next is paid with all her coin, and four more with the 66 health it buys.
      let [s, primos] = [edit(game, at(["primo"], [], parts), (es) => void Object.assign(es.run, { hp: 70, gold: 200 })), 0];
      for (; s.screen.screen === "encounter" && s.run.hp > 0 && primos < 30; primos++) s = again(s, "primo");
      expect(primos - 1).toBe(parts.length === 0 ? 12 : 17);
    }
  });
});
