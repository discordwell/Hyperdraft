// A trick again is worth less (mechanics/line/stale.ts): the very same card in one line counts whole, half, a quarter and
// then for nothing; what it draws and the energy it gives stay.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { game as pack } from "../content/index.ts";
import { lineObserve } from "../mechanics/line/observe.ts";
import { edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import type { LineView } from "../mechanics/types.ts";
import type { Asked } from "../players/loops.ts";
import { askAll, everyLoop, goOn, loopFight } from "../players/loops.ts";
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
  it("leaves the cards it draws and the energy it gives", () => {
    let s = at(["scout", "mixtape", ...Array.from({ length: 12 }, () => "ollie" as const)]);
    s = edit(game, s, (es) => {
      const p = es.enc.piles;
      p.unseen.push(...p.hand.splice(0).map((h) => h.uid));
    });
    const got = (k: CardKey) => (from: GameState): number => read(game, from).enc.piles.hand.length;
    const all = times(s, "scout", 4);
    expect(steps(all.map(got("scout"))).slice(1).every((n) => n === steps(all.map(got("scout")))[1] && n > 0)).toBe(true);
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

describe("a line that goes on for ever", () => {
  const adding = (asked: readonly Asked[]): readonly string[] =>
    asked.flatMap((a) => {
      const r = askAll(a);
      return Object.keys(r.adds).length === 0 ? [] : [`${r.asked.cards.join(" ")} ${r.asked.parts.join(" ")}: ${JSON.stringify(r.adds)}`];
    });
  it("adds nothing after its fourth lap, whatever cards come round in it", { timeout: 240_000 }, () => {
    expect(adding(everyLoop(false))).toEqual([]);
  });
  it("nor with any Style, nor with any part", { tags: ["sweep"], timeout: 3_600_000 }, () => {
    expect(adding(everyLoop(true))).toEqual([]);
  });
  it("Primo's costs a health more each time round, with Bail Money behind it too", () => {
    for (const parts of [[], ["bail_money"]]) {
      // Twelve of them cost 66 of her 70 health; the next is paid with all her coin, and four more with the 66 health it buys.
      const primos = goOn(loopFight(["scout", "scout", "primo"], parts), 150).played.filter((k) => k === "primo").length;
      expect(primos).toBe(parts.length === 0 ? 12 : 17);
    }
  });
});
