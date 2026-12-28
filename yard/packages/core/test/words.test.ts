// What a card and a foe's move are said to do is what they do (KEPT.md, bug 31).

import { describe, expect, it } from "vitest";
import type { ActionDef, CardDef, Effect, Game, GameState, TextCtx } from "../src/index.ts";
import { actionId, actionText, cardText, createLog, effectText, encSim, observe } from "../src/index.ts";
import { noir } from "../../content-noir/src/index.ts";
import { changed, first, press, start } from "./play.ts";

const game = noir as unknown as Game;
type Enc = Extract<GameState["screen"], { screen: "encounter" }>["enc"];
const fight = (change: (enc: Enc, s: GameState) => void = () => {}): GameState => changed(first(game, (s) => s.screen.screen === "encounter"), (s) => void (s.screen.screen === "encounter" && change(s.screen.enc, s)));
const within = (s: GameState, src: object, g = game): TextCtx => ({ game: g, combat: { es: encSim({ game: g, state: s, log: createLog(false) }), ctx: { source: src, target: null, subject: null, paired: false } as never } });

describe("a number that is counted", () => {
  // 2026-12-06: "Deal 0 damage." and "Deal 5 damage 0 times.", where the card waits on something.
  const per = (of: string, n = 1) => ({ base: 0, per: n, of: { count: of } });
  it.each<[string, unknown, (enc: Enc) => void]>([
    ["damage", { op: "damage", amount: per("windowSize", 3), times: 1, target: { sel: "chosen" } }, (enc) => void (enc.piles.window = enc.piles.unseen.splice(0, 2))],
    ["blows", { op: "damage", amount: 5, times: per("playedThisTurn"), target: { sel: "chosen" } }, (enc) => void (enc.turnState.played = 2)],
    ["energy", { op: "gainEnergy", n: per("playedThisTurn") }, (enc) => void (enc.turnState.played = 2)],
  ])("says what it waits on while it comes to nothing, and the number once it does not (%s)", (_what, op, some) => {
    const said = (s: GameState) => effectText(within(s, { src: "card", card: 1, attack: false }), [op] as Effect, null);
    const none = said(fight((enc) => void Object.assign(enc.turnState, { played: 0 })));
    expect(none).toMatch(/for each/);
    expect(none).not.toMatch(/\b0\b/);
    expect(said(fight(some))).toMatch(/^(Deal 6 damage|Deal 5 damage twice|Deal 5 damage 2 times|Gain 2 energy)\.$/);
  });
});

// 2026-12-27, two newcomers to a game on the engine: with two foes there a card said 8, dealt 8 to the one and 12 to the other.
it("a card that hits one foe harder than another says both, from the least to the most, and aimed at one what that one takes", () => {
  const s = changed(first(game, (x) => x.screen.screen === "encounter" && x.screen.enc.enemies.length > 1 && x.screen.enc.piles.hand.some((h) => x.run.deck[h.uid]!.card === "jab")), (x) => {
    if (x.screen.screen !== "encounter") return;
    for (const e of x.screen.enc.enemies) Object.assign(e, { hp: 500, maxHp: 500, block: 0 });
    x.screen.enc.enemies[0]!.statuses.exposed = 2;
  });
  const foes = (x: GameState) => (x.screen.screen === "encounter" ? x.screen.enc.enemies : []), seen = observe(game, s).screen, card = seen.view === "encounter" ? seen.hand.find((h) => h.card === "jab")! : null!;
  const takes = foes(s).map((e, i) => ({ target: e.uid, n: e.hp - foes(press(game, s, `play:${card.uid}:e${e.uid}`).s)[i]!.hp })), least = Math.min(...takes.map((t) => t.n)), most = Math.max(...takes.map((t) => t.n));
  expect(least).toBeLessThan(most);
  expect(card.text).toBe(`Deal ${least} to ${most} damage.`);
  expect(card.against).toEqual(takes.map(({ target, n }) => ({ target, text: `Deal ${n} damage.` })));
});

// 2026-12-18: "gains 35 Guard, 4 Rise and mends 12, unless you have the bucket", as if the bucket stopped all of it.
it("a move of which a part is stopped says what lands, and apart from it what does not and why", () => {
  const block = (amount: number) => ({ op: "gainBlock", amount, target: { sel: "self" } });
  const move = { id: actionId("stand"), name: "Stands", effect: [block(35), { op: "if", cond: { cond: "piece", kind: "bell", held: false }, then: [block(12)], else: [] }] } as unknown as ActionDef;
  const g = { ...game, words: { ...game.words, heldParts: "stopped" } } as Game;
  const said = (kit: object[]) => {
    const s = fight((_enc, x) => void Object.assign(x.run, { kit }));
    return actionText(within(s, { src: "enemy", enemy: s.screen.screen === "encounter" ? s.screen.enc.enemies[0]!.uid : 0 }, g), move, "enemy");
  };
  const [held, not] = [said([{ kind: "bell", name: "bell" }]), said([])];
  expect(held).toMatch(/^Stands: gains 35 Block\. .*bell, which stops “gains 12 Block”$/);
  expect(not).toMatch(/^Stands: gains 35 Block and unless .*bell, gains 12 Block$/);
});

// 2026-12-17: what Hard puts in the deck said "Can never be removed." and nothing of why it is there.
it("a card that only takes up room says why it is there, where its game or the card has words for it", () => {
  const junk = game.content.cards[game.content.hardJunk!]!, why = "Hard's price.";
  const says = (g: Game, card: CardDef) => cardText({ game: g, combat: null }, card, false);
  expect(says({ ...game, words: { ...game.words, hardJunk: why } } as Game, junk)).toBe(why);
  const other = { ...junk, id: "other" } as CardDef;
  expect(says(game, { ...other, says: why } as CardDef)).toBe(`${says(game, other)} ${why}`);
  expect(start(game, 1, "hard").run.deck).not.toEqual(start(game, 1).run.deck);
});
