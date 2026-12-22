// A look shows the top cards of her deck and she takes one (mechanics/fall/cardop.ts `look`; the owner, 2026-12-21: "we
// always show them the next 3 cards and then let them pick one"). Played through the engine on the fixture's game: the
// card she takes is in her hand and the others lie at the bottom; the rest of the card's words come after her pick; the
// draw's promise of a source holds on the turns after a look, whatever she took; the words say it; and the sim's
// searching player picks by the turn each card makes.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { BASIC, FIGHTS, STARTER } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { act, edit, endTurn, fallIn, fightOf, play, read } from "./helpers/fight.ts";
import { HUNT, deal, game } from "./helpers/fixture.ts";

const piles = (s: GameState) => read(game, s).enc.piles;
const hand = (s: GameState): number[] => piles(s).hand.map((h) => h.uid as number);
const uidOf = (s: GameState, key: string): number => hand(s).find((u) => read(game, s).run.deck[u as CardUid]!.card === idOf(key))!;
const shownIn = (s: GameState): number[] => {
  const p = read(game, s).enc.pending;
  return p?.choice.choice === "scryPlace" ? p.choice.revealed.map(Number) : [];
};
const rich = (s: GameState): GameState => edit(game, s, (es) => void (fallIn(game, es.state).mana = { glow: 3, drift: 3, heat: 3, any: 3 }));
/** The fight with this card in her hand, brought up from the deck where it lies there. */
const holding = (s: GameState, card: string): GameState =>
  edit(game, s, (es) => {
    const p = es.enc.piles;
    const at = p.unseen.find((u) => es.run.deck[u]!.card === idOf(card));
    if (at === undefined || p.hand.some((h) => es.run.deck[h.uid]!.card === idOf(card))) return;
    p.unseen = p.unseen.filter((u) => u !== at);
    p.hand = [...p.hand, { uid: at, paired: false }];
  });
/** The card played with mana for it, from a hand that holds it. */
function looking(deck: readonly string[], card: string): GameState {
  const s = holding(deal(game, HUNT.alone, deck), card);
  return play(game, rich(s), uidOf(s, card)).state;
}
const DECK = ["pick-through", "feather-star", "goatfish", BASIC.drift, BASIC.glow, "nip", "nip", "rockfish", "rockfish", "grouper", "curl-up", "sinking", "spout", "jet", "settle", "dazzle"];

describe("a look takes a card", () => {
  it("shows as many as the card says and waits; the one she takes is in her hand, the others at the bottom in the order shown, none spent", () => {
    for (const [card, n] of [["goatfish", 2], ["feather-star", 3], ["pick-through", 4]] as const) {
      const s = looking(DECK, card);
      const shown = shownIn(s);
      expect(shown, card).toHaveLength(n);
      expect(legalActions(game, s).map((l) => l.key as string), card).toEqual(shown.map((u) => `scryPlace:${u}`));
      const before = hand(s);
      const spent = piles(s).discard.length;
      const took = act(game, s, `scryPlace:${shown[1]}`).state;
      expect(hand(took), card).toEqual([...before, shown[1]]);
      expect(piles(took).unseen.slice(-(n - 1)).map(Number), card).toEqual(shown.filter((u) => u !== shown[1]));
      expect(piles(took).window, card).toEqual([]);
      expect(piles(took).discard.length, card).toBe(spent + (card === "pick-through" ? 1 : 0));
      expect(fallIn(game, took).looks, card).toBe(1);
    }
  });

  it("takes one card and never none or two", () => {
    const s = looking(DECK, "pick-through");
    const shown = shownIn(s);
    for (const answer of ["scryPlace:", `scryPlace:${shown[0]},${shown[1]}`]) expect(() => act(game, s, answer)).toThrow();
  });

  it("Pick Through draws one more only after an earlier look this turn, and after her pick", () => {
    const first = looking(DECK, "pick-through");
    const alone = act(game, first, `scryPlace:${shownIn(first)[0]}`).state;
    expect(hand(alone).length).toBe(hand(first).length + 1);
    const star = looking(DECK, "feather-star");
    const looked = act(game, star, `scryPlace:${shownIn(star)[0]}`).state;
    const again = holding(looked, "pick-through");
    const second = play(game, rich(again), uidOf(again, "pick-through")).state;
    const took = act(game, second, `scryPlace:${shownIn(second)[0]}`).state;
    expect(hand(took).length).toBe(hand(second).length + 2);
  });

  it("with her hand full, the card she takes waits on top of her deck and is the next she draws", () => {
    const cap = game.content.economy.handCap;
    const s0 = looking(DECK, "goatfish");
    const s = edit(game, s0, (es) => {
      const p = es.enc.piles;
      while (p.hand.length < cap) p.hand.push({ uid: p.unseen.pop()!, paired: false });
    });
    const shown = shownIn(s);
    const took = act(game, s, `scryPlace:${shown[1]}`).state;
    expect(hand(took)).toHaveLength(cap);
    expect(piles(took).window.map(Number)).toEqual([shown[1]]);
  });

  it("is named by the card she takes, and told as what she saw and took", () => {
    const s = looking(DECK, "goatfish");
    const [, second] = shownIn(s);
    const key = `scryPlace:${second}`;
    const obs = observe(game, s);
    const named = cardOf(game, read(game, s).run.deck[second as CardUid]!.card);
    expect(named).not.toBeNull();
    expect(spokenName(obs, key)).toMatch(/^Take /);
    const r = act(game, s, key);
    const said = narrate(r.events, obs, observe(game, r.state)).join(" ");
    expect(said).toMatch(/You take [A-Z]/);
    expect(said).not.toMatch(/[Ss]cry|discard/);
  });
});

// ---- the look meets the draw (the join, 2026-12-21) ----------------------------------------------------------------------

describe("the draw's promise after a look", () => {
  it("no later turn starts without a source, or without a card to play, while her deck holds one, whatever each look took", () => {
    const kind = (s: GameState, u: number) => (cardOf(pack, read(pack, s).run.deck[u as CardUid]!.card)?.kind === "source" ? "source" : "spell");
    const deck = [...STARTER, "goatfish", "goatfish", "pick-through", "pick-through", "feather-star"].map(idOf);
    let looks = 0;
    for (const worst of ["source", "spell"] as const)
      for (let seed = 1; seed <= 12; seed++) {
        let s = fightOf(pack, idOf(FIGHTS[0]!.key), deck, { seed });
        for (let turn = 1; turn <= 6 && s.screen.screen === "encounter"; turn++) {
          const p = read(pack, s).enc.piles;
          const held = p.hand.map((h) => kind(s, h.uid as number));
          const left = [...p.window, ...p.unseen].map((u) => kind(s, u as number));
          if (turn > 1) for (const k of ["source", "spell"] as const) expect([worst, seed, turn, k, held.includes(k) || !left.includes(k)]).toEqual([worst, seed, turn, k, true]);
          for (let i = 0; i < 14 && s.screen.screen === "encounter"; i++) {
            const enc = read(pack, s).enc;
            if (enc.pending !== null) {
              // She takes a card of the other kind where the look shows one, so what the draw owes her lies at the bottom.
              const shown = enc.pending.choice.choice === "scryPlace" ? enc.pending.choice.revealed.map(Number) : [];
              s = act(pack, s, `scryPlace:${shown.find((u) => kind(s, u) !== worst) ?? shown[0]}`).state;
              looks++;
              continue;
            }
            const next = legalActions(pack, s).find((l) => (l.key as string).startsWith("play:"));
            if (next === undefined) break;
            s = act(pack, s, next.key as string).state;
          }
          if (s.screen.screen === "encounter") s = endTurn(pack, s).state;
        }
      }
    expect(looks).toBeGreaterThan(20);
  });
});

describe("the searching player's pick", () => {
  it("is the card whose turn is worth most: a source where she holds none, a card to play where she holds sources enough", () => {
    const bot = makeBot(game, { bot: "t2" });
    const planted = (sources: number): GameState => {
      const s = looking([...STARTER, ...STARTER, "pick-through"], "pick-through");
      return edit(game, s, (es) => {
        const p = es.enc.piles;
        const f = fallIn(game, es.state);
        f.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
        f.laid = false;
        const pend = es.enc.pending!;
        if (pend.choice.choice !== "scryPlace") throw new Error("no look");
        const all = [...p.hand.map((h) => h.uid), ...pend.choice.revealed, ...p.unseen];
        const is = (u: CardUid, k: string) => cardOf(game, es.run.deck[u]!.card)?.kind === k;
        const src = all.filter((u) => is(u, "source"));
        const spells = all.filter((u) => !is(u, "source"));
        const inHand = [...spells.slice(0, 5), ...src.slice(1, 1 + sources)];
        const shown = [spells[5]!, src[0]!, spells[6]!];
        p.hand = inHand.map((uid) => ({ uid, paired: false }));
        p.unseen = all.filter((u) => !inHand.includes(u) && !shown.includes(u));
        es.enc.pending = { ...pend, choice: { ...pend.choice, revealed: shown } };
      });
    };
    const takes = (s: GameState): string => {
      bot.reset();
      const d = bot.decide(observe(game, s), publicModel(game, s));
      return cardOf(game, read(game, s).run.deck[Number(d.key.slice("scryPlace:".length)) as CardUid]!.card)!.kind;
    };
    expect(takes(planted(0))).toBe("source");
    expect(takes(planted(3))).not.toBe("source");
  });
});
