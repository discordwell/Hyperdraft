// F15, the draw (2026-12-21; mechanics/fall/hand.ts): each form played through the engine on the fixture's game. `even`
// spreads a shuffle's sources one to a stretch of the deck; `pick` shows the top three as each turn starts and she
// takes one, the others to the bottom, and the sim's searching player makes that choice; `redeal`, the draw as it was,
// is held by hand.test.ts.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { consistency, drawsOf } from "../mechanics/fall/button.ts";
import { fallDraw, openingSize, spread } from "../mechanics/fall/hand.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { DrawForm, FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { act, edit, endTurn, fallIn, read } from "./helpers/fight.ts";
import { ink } from "../mechanics/ink/index.ts";
import { inkNarrate } from "../mechanics/ink/observe.ts";
import { termsOf } from "../content/terms.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import { HUNT, deal, game as fixture } from "./helpers/fixture.ts";
import { fightOf } from "./helpers/fight.ts";
import { game as pack } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { fall } from "../mechanics/fall/index.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";

/** The fixture's game with the draw's form and numbers set. */
function drawing(form: DrawForm, more: Partial<FallTuning["draw"]> = {}): Game {
  const t = fixture.content.tuning as PelagicTuning;
  const fall: FallTuning = { ...t.mech.fall, draw: { ...t.mech.fall.draw, form, ...more } };
  const tuning: PelagicTuning = { ...t, mech: { ...t.mech, fall } };
  return { ...fixture, content: { ...fixture.content, tuning } };
}

const kindOf = (g: Game, s: GameState, uid: number): string | undefined => cardOf(g, read(g, s).run.deck[uid as CardUid]!.card)?.kind;
const isSource = (g: Game, s: GameState, uid: number): boolean => kindOf(g, s, uid) === "source";
/** Her cards in the order she meets them: the hand, then the deck from its top. */
const dealtOrder = (g: Game, s: GameState): number[] => {
  const p = read(g, s).enc.piles;
  return [...p.hand.map((h) => h.uid as number), ...p.window.map(Number), ...p.unseen.map(Number)];
};
const pending = (g: Game, s: GameState) => read(g, s).enc.pending;
const hand = (g: Game, s: GameState): number[] => read(g, s).enc.piles.hand.map((h) => h.uid as number);
/** A deck of the starter and more spells: 28 cards, six of them sources. */
const BIG = [...STARTER, ...STARTER.filter((k) => !Object.values(BASIC).includes(k)), ...STARTER.filter((k) => !Object.values(BASIC).includes(k)).slice(0, 6)];

describe("F15's standing arm on the pack (2026-12-21, the owner asked the game to fix the draw): four to open, two a turn, the sources spread", () => {
  it("opens on four and draws two on turn one and each later turn, the turn after the given ink one, and its rule lines say so", () => {
    expect(fallTuning(pack).draw).toEqual({ form: "even", perTurn: 2, shown: 3 });
    const s = fightOf(pack, idOf(FIGHTS[0]!.key), STARTER.map(idOf), { seed: 11 });
    expect(hand(pack, s)).toHaveLength(6);
    const t2 = endTurn(pack, s).state;
    expect(hand(pack, t2)).toHaveLength(7);
    const t3 = endTurn(pack, t2).state;
    expect(hand(pack, t3)).toHaveLength(9);
    const said = (id: string) => fall.rulesAt?.(pack).find((r) => r.id === `fall.${id}`)?.text;
    expect(said("opening")).toBe("A fight opens on 4 cards, and you draw two more as your first turn starts.");
    expect(said("draw")).toBe("You draw two cards as each later turn starts.");
    expect(said("even")).toBe("Each time your deck is shuffled, its sources are spread evenly through it, so they come at a steady pace.");
  });

  it("spreads the starter's sources: its first six cards hold two or three of its five sources on every seed", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const deck = STARTER.filter((k, i) => !(k === BASIC.drift && i === STARTER.indexOf(BASIC.drift))).map(idOf);
      const s = fightOf(pack, idOf(FIGHTS[0]!.key), deck, { seed });
      const held = hand(pack, s).filter((u) => isSource(pack, s, u)).length;
      expect([seed, held >= 2 && held <= 3]).toEqual([seed, true]);
    }
  });
});

describe("F15 even: every shuffle spreads her sources one to a stretch of her deck", () => {
  const g = drawing("even");

  it("spread: each stretch of the deck's length over its sources holds one source; every card stays, and the rest keep the shuffle's order", () => {
    const s = deal(g, HUNT.alone, BIG, { seed: 5 });
    const es = read(g, s);
    const order = dealtOrder(g, s).map((u) => u as CardUid);
    const plain = [...order].reverse();
    const out = spread(es, plain);
    expect([...out].sort((a, b) => a - b)).toEqual([...plain].sort((a, b) => a - b));
    const k = out.filter((u) => isSource(g, s, u)).length;
    for (let j = 0; j < k; j++) {
      const stretch = out.slice(Math.floor((j * out.length) / k), Math.floor(((j + 1) * out.length) / k));
      expect(stretch.filter((u) => isSource(g, s, u)), `stretch ${j}`).toHaveLength(1);
    }
    expect(out.filter((u) => !isSource(g, s, u))).toEqual(plain.filter((u) => !isSource(g, s, u)));
    expect(spread(es, plain)).toEqual(out);
  });

  it("a fight opens with the deck's share of sources, one either way, and the deck never runs two stretches without one", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = deal(g, HUNT.alone, BIG, { seed });
      const order = dealtOrder(g, s);
      const k = order.filter((u) => isSource(g, s, u)).length;
      const stretch = order.length / k;
      const opening = order.slice(0, openingSize(g) + 1).filter((u) => isSource(g, s, u)).length;
      expect(Math.abs(opening - ((openingSize(g) + 1) * k) / order.length), `seed ${seed}`).toBeLessThanOrEqual(1);
      let gap = 0;
      for (const u of order) {
        gap = isSource(g, s, u) ? 0 : gap + 1;
        expect(gap, `seed ${seed}`).toBeLessThan(2 * stretch);
      }
    }
  });

  it("the spent pile shuffled back as a turn starts is spread too", () => {
    let s = deal(g, HUNT.alone, BIG, { seed: 9 });
    // Planted: every card not in the hand is spent, so the next turn's draw takes the spent pile back.
    s = edit(g, s, (es) => {
      const p = es.enc.piles;
      p.discard.push(...p.window, ...p.unseen);
      p.window = [];
      p.unseen = [];
    });
    s = endTurn(g, s).state;
    s = endTurn(g, s).state;
    const p = read(g, s).enc.piles;
    const left = p.unseen.map(Number);
    const k = left.filter((u) => isSource(g, s, u)).length;
    expect(k).toBeGreaterThan(0);
    for (let j = 0; j < k; j++) {
      const stretch = left.slice(Math.floor((j * left.length) / k), Math.floor(((j + 1) * left.length) / k));
      expect(stretch.filter((u) => isSource(g, s, u)), `stretch ${j}`).toHaveLength(1);
    }
    expect(fallIn(g, s).spreadAt).toBe(read(g, s).enc.shuffles);
  });
});

describe("F15 pick: as each turn starts she sees the top three and takes one; the others go to the bottom", () => {
  const g = drawing("pick");

  it("turn one opens on six and waits on a pick of three, each card one answer; the card taken joins the hand and the others go to the bottom in the order shown", () => {
    const s = deal(g, HUNT.alone, BIG, { seed: 3 });
    expect(hand(g, s)).toHaveLength(openingSize(g));
    expect(fallDraw(read(g, s), fallIn(g, s), g.content.tuning.draw)).toBe(openingSize(g));
    const p = pending(g, s);
    expect(p?.choice).toMatchObject({ choice: "scryPlace", take: 1 });
    const shown = p!.choice.choice === "scryPlace" ? p!.choice.revealed.map(Number) : [];
    expect(shown).toHaveLength(FALL_TUNING.draw.shown);
    const answers = legalActions(g, s).map((l) => l.key as string).filter((k) => k.startsWith("scryPlace:"));
    expect(answers).toEqual(shown.map((u) => `scryPlace:${u}`));
    const obs = observe(g, s);
    expect(obs.screen.view === "encounter" && obs.screen.pending?.choice === "scryPlace" && obs.screen.pending.take).toBe(1);
    const after = act(g, s, `scryPlace:${shown[1]}`).state;
    expect(pending(g, after)).toBeNull();
    expect(hand(g, after)).toEqual([...hand(g, s), shown[1]]);
    const unseen = read(g, after).enc.piles.unseen.map(Number);
    expect(unseen.slice(-2)).toEqual([shown[0], shown[2]]);
    expect(read(g, after).enc.piles.discard).toHaveLength(0);
  });

  it("an answer that keeps no card takes the first shown", () => {
    const s = deal(g, HUNT.alone, BIG, { seed: 4 });
    const p = pending(g, s)!;
    const shown = p.choice.choice === "scryPlace" ? p.choice.revealed.map(Number) : [];
    const after = act(g, s, "scryPlace:").state;
    expect(hand(g, after)).toContain(shown[0]);
    expect(read(g, after).enc.piles.unseen.map(Number).slice(-2)).toEqual(shown.slice(1));
  });

  it("the turn whose draw the ink's bill takes has no pick; the turn after has one", () => {
    let s = deal(g, HUNT.alone, BIG, { seed: 6 });
    s = act(g, s, legalActions(g, s).find((l) => (l.key as string).startsWith("scryPlace:"))!.key as string).state;
    // The first ink is given as turn 1 ends, and its bill is turn 2's draw.
    s = endTurn(g, s).state;
    expect(pending(g, s)).toBeNull();
    s = endTurn(g, s).state;
    expect(pending(g, s)?.choice).toMatchObject({ choice: "scryPlace", take: 1 });
  });

  it("the sim's searching player takes a source when her hand holds none, and a spell when it holds two", () => {
    const bot = makeBot(g, { bot: "t2" });
    const planted = (held: number): GameState => {
      const s = deal(g, HUNT.alone, BIG, { seed: 7 });
      return edit(g, s, (es) => {
        const p = es.enc.piles;
        const pend = es.enc.pending!;
        if (pend.choice.choice !== "scryPlace") throw new Error("no pick");
        const all = [...p.hand.map((h) => h.uid), ...pend.choice.revealed, ...p.unseen];
        const src = all.filter((u) => isSource(g, es.state, u));
        const spells = all.filter((u) => !isSource(g, es.state, u));
        // The hand: six spells but one for each source held, and `held` sources; the pick shows a source and two spells.
        const inHand = [...spells.slice(0, 6 - held), ...src.slice(1, 1 + held)];
        const shown = [spells[6]!, src[0]!, spells[7]!];
        p.hand = inHand.map((uid) => ({ uid, paired: false }));
        p.unseen = all.filter((u) => !inHand.includes(u) && !shown.includes(u));
        es.enc.pending = { ...pend, choice: { ...pend.choice, revealed: shown } };
      });
    };
    const take = (s: GameState): number => {
      bot.reset();
      const d = bot.decide(observe(g, s), publicModel(g, s));
      return Number(d.key.slice("scryPlace:".length));
    };
    const none = planted(0);
    expect(isSource(g, none, take(none))).toBe(true);
    const two = planted(2);
    expect(isSource(g, two, take(two))).toBe(false);
  });
});

describe("F15 perTurn: the cards a turn's draw brings", () => {
  it("draws that many on turn one beside the opening, and that many each later turn", () => {
    const g = drawing("redeal", { perTurn: 2 });
    const s = deal(g, HUNT.alone, BIG, { seed: 2 });
    expect(hand(g, s)).toHaveLength(openingSize(g) + 2);
    expect(fallDraw(read(g, s), fallIn(g, s), g.content.tuning.draw)).toBe(openingSize(g) + 2);
    const t3 = endTurn(g, endTurn(g, s).state).state;
    expect(fallDraw(read(g, t3), fallIn(g, t3), g.content.tuning.draw)).toBe(2);
    // The button's sums read the same draw: two cards a turn, so a colour's need is met sooner.
    expect(drawsOf(g).perTurn).toBe(2);
    expect(consistency(20, 7, 3, 3, 2, drawsOf(g))!.num * consistency(20, 7, 3, 3, 2, drawsOf(fixture))!.den).toBeGreaterThan(consistency(20, 7, 3, 3, 2, drawsOf(fixture))!.num * consistency(20, 7, 3, 3, 2, drawsOf(g))!.den);
  });

  it("the ink's bill takes one card of the two, and every line that says the bill says so", () => {
    const g = drawing("redeal", { perTurn: 2 });
    const s = deal(g, HUNT.alone, BIG, { seed: 2 });
    const t1 = hand(g, s).length;
    // The first ink is given as turn 1 ends: turn 2 draws one card of its two.
    const t2 = endTurn(g, s).state;
    expect(hand(g, t2).length).toBe(t1 + 1);
    expect(ink.rulesAt?.(g).find((r) => r.id === "bill")?.text).toContain("she draws one card fewer");
    expect(ink.rulesAt?.(fixture).find((r) => r.id === "bill")?.text).toContain("she draws no card");
    const screen = observe(g, s).screen as unknown as { readonly mech: Readonly<Record<string, Json>> };
    expect(inkNarrate(screen.mech["ink"]!, wordsOf(g))).toContain("As this turn ends the first ink is given. Its bill: one card fewer.");
    const bill = termsOf(g).terms.find((x) => x.id === "the-bill")!;
    expect(bill.short).toContain("draws one card fewer");
    expect(bill.page.join(" ")).toContain("one card of Maren's draw");
    void idOf;
  });
});
