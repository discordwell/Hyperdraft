// F15, the draw (2026-12-21; mechanics/fall/hand.ts): each form played through the engine on the fixture's game. `even`
// spreads a shuffle's sources one to a stretch of the deck; `pick` shows the top three as each turn starts and she
// takes one, the others to the bottom, and the sim's searching player makes that choice; `redeal`, the draw as it was,
// is held by hand.test.ts.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cardId, legalActions, observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { buttonAnswer, consistency, drawsOf, sureMet } from "../mechanics/fall/button.ts";
import { fallDraw, openingSize, spread, sureDraw } from "../mechanics/fall/hand.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { DrawForm, FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { act, edit, endTurn, fallIn, inkIn, read } from "./helpers/fight.ts";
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
function drawing(form: DrawForm, more: Partial<FallTuning["draw"]> = {}, hand: Partial<FallTuning["hand"]> = {}): Game {
  const t = fixture.content.tuning as PelagicTuning;
  const fall: FallTuning = { ...t.mech.fall, hand: { ...t.mech.fall.hand, ...hand }, draw: { ...t.mech.fall.draw, form, ...more } };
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

describe("F15's standing arm on the pack (2026-12-21, the owner asked the game to fix the draw): six on turn one, two a turn, never without a source or a card to play", () => {
  const t = fallTuning(pack);

  it("opens on six cards, two or three of them sources, and draws two each later turn, the turn after the given ink one; its rule lines and its term say so", () => {
    expect(t.draw.form).toBe("sure");
    const s = fightOf(pack, idOf(FIGHTS[0]!.key), STARTER.map(idOf), { seed: 11 });
    expect(hand(pack, s)).toHaveLength(6);
    const t2 = endTurn(pack, s).state;
    expect(hand(pack, t2)).toHaveLength(7);
    const t3 = endTurn(pack, t2).state;
    expect(hand(pack, t3)).toHaveLength(9);
    const said = (id: string) => fall.rulesAt?.(pack).find((r) => r.id === `fall.${id}`)?.text;
    expect(said("opening")).toBe("A fight opens on six cards, two or three of them sources.");
    expect(said("draw")).toBe("You draw two cards as each later turn starts.");
    expect(said("always-a-source")).toBe("You never start a turn without a source, or without a follower or a trick, while your deck still has one.");
    expect(said("most-sources")).toBe("The button asks for six sources at most: the draw brings one each turn while your deck has one.");
    expect(said("dealt-again")).toBeUndefined();
    const terms = termsOf(pack).terms;
    expect(terms.find((x) => x.id === "the-draw")?.short).toBe("Two cards each turn, and you never start one without a source, or without a follower or a trick, while your deck still has one.");
    expect(terms.some((x) => x.id === "dealt-again")).toBe(false);
  });

  it("break: the draw as T4 built it opens some fights of the same starter on one source or none", () => {
    const own = pack.content.tuning as PelagicTuning;
    const built: Game = { ...pack, content: { ...pack.content, tuning: { ...own, mech: { ...own.mech, fall: { ...t, hand: { ...t.hand, opening: 6 }, draw: { ...t.draw, form: "redeal", perTurn: 1 } } } } as PelagicTuning } };
    const few = (g: Game) =>
      Array.from({ length: 40 }, (_, i) => fightOf(g, idOf(FIGHTS[0]!.key), STARTER.map(idOf), { seed: i + 1 })).filter((s) => hand(g, s).filter((u) => isSource(g, s, u)).length < 2).length;
    expect(few(pack)).toBe(0);
    expect(few(built)).toBeGreaterThan(0);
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

describe("F15 sure: no turn starts without a source to lay, or without a card to play, while her deck holds one", () => {
  const g = drawing("sure", { perTurn: 2 }, { opening: 4 });
  const t = (g.content.tuning as PelagicTuning).mech.fall;
  const held = (s: GameState, kind: "source" | "spell"): number => hand(g, s).filter((u) => (kindOf(g, s, u) === undefined ? "neither" : isSource(g, s, u) ? "source" : "spell") === kind).length;
  const SPELLS = STARTER.filter((k) => !Object.values(BASIC).includes(k));
  /** Decks from the thinnest a run holds to a big one, and two that are all but one kind. */
  const DECKS: Readonly<Record<string, readonly string[]>> = {
    starter: STARTER,
    big: BIG,
    "few sources": [...SPELLS, ...SPELLS, ...SPELLS, BASIC.glow, BASIC.drift, BASIC.glow],
    "few spells": [...Array<string>(9).fill(BASIC.glow), "nip", "nip"],
  };

  it("turn one's hand holds two or three sources on every seed, from any deck that has them", () => {
    for (const [name, deck] of Object.entries(DECKS))
      for (let seed = 1; seed <= 25; seed++) {
        const s = deal(g, HUNT.alone, deck, { seed });
        expect(hand(g, s), name).toHaveLength(6);
        const n = held(s, "source");
        const most = Math.max(t.draw.sources[1], 6 - deck.filter((k) => !Object.values(BASIC).includes(k)).length);
        expect([name, seed, n >= t.draw.sources[0] && n <= most]).toEqual([name, seed, true]);
      }
  });

  it("no later turn starts without a source, or without a card to play, while the deck holds one: a source laid and the cheapest cards played each turn", () => {
    const kinds = (on: Game, s: GameState, uids: readonly number[], kind: "source" | "spell"): number => uids.filter((u) => kindOf(on, s, u) !== undefined && isSource(on, s, u) === (kind === "source")).length;
    // Hard's junk is neither a source nor a card to play: four Silt in the pack's starter, on the pack's own draw.
    const starts = [...Object.entries(DECKS).map(([name, deck]) => ({ name, on: g, start: (seed: number) => deal(g, HUNT.alone, deck, { seed, hp: 80 }) })), { name: "junk", on: pack, start: (seed: number) => fightOf(pack, idOf(FIGHTS[0]!.key), [...STARTER.map(idOf), "silt", "silt", "silt", "silt"], { seed, hp: 80 }) }];
    for (const { name, on, start } of starts)
      for (let seed = 1; seed <= 12; seed++) {
        let s = start(seed);
        for (let turn = 1; turn <= 7 && s.screen.screen === "encounter"; turn++) {
          const p = read(on, s).enc.piles;
          const deck = [...p.window, ...p.unseen].map(Number);
          if (turn > 1) for (const kind of ["source", "spell"] as const) expect([name, seed, turn, kind, kinds(on, s, hand(on, s), kind) > 0 || kinds(on, s, deck, kind) === 0]).toEqual([name, seed, turn, kind, true]);
          // She plays every card she can, the first listed first, and ends the turn.
          for (let i = 0; i < 12; i++) {
            const play = legalActions(on, s).find((l) => (l.key as string).startsWith("play:"));
            if (play === undefined || s.screen.screen !== "encounter") break;
            s = act(on, s, play.key as string).state;
            // A look's cards all go to the bottom, so none is left on top to come as she left it.
            if (s.screen.screen === "encounter" && pending(on, s) !== null) s = act(on, s, "scryPlace:").state;
          }
          if (s.screen.screen === "encounter") s = endTurn(on, s).state;
        }
      }
  });

  /** Her hand as spells `held` of the deck's, and the unseen pile as `order` picks it from its sources and spells, on turn 3 with no bill owed. */
  const planted = (heldSpells: number, order: (src: CardUid[], spells: CardUid[]) => CardUid[], more: (es: ReturnType<typeof read>, src: CardUid[], spells: CardUid[]) => void = () => {}): GameState =>
    edit(g, deal(g, HUNT.alone, BIG, { seed: 5 }), (es) => {
      const p = es.enc.piles;
      const all = [...p.hand.map((h) => h.uid), ...p.unseen];
      const src = all.filter((u) => isSource(g, es.state, u));
      const spells = all.filter((u) => !isSource(g, es.state, u));
      p.hand = spells.splice(0, heldSpells).map((uid) => ({ uid, paired: false }));
      p.unseen = order(src, spells);
      es.enc.turn = 3;
      inkIn(g, es.state).owed = null;
      more(es, src, spells);
    });
  const fixed = (s: GameState): GameState => edit(g, s, (es) => sureDraw(es, fallIn(g, es.state)));
  const window = (s: GameState): number[] => read(g, s).enc.piles.window.map(Number);
  const unseen = (s: GameState): number[] => read(g, s).enc.piles.unseen.map(Number);

  it("the next source of the deck comes in place of the draw's last card, which stays on top; a draw that holds what she needs is left as dealt", () => {
    const s = planted(3, (src, sp) => [sp[0]!, sp[1]!, sp[2]!, src[0]!, sp[3]!, src[1]!, ...sp.slice(4), ...src.slice(2)]);
    const was = unseen(s);
    const after = fixed(s);
    expect(window(after)).toEqual([was[3]]);
    expect(unseen(after)).toEqual(was.filter((u) => u !== was[3]));
    const fine = planted(3, (src, sp) => [sp[0]!, src[0]!, ...sp.slice(1), ...src.slice(1)]);
    expect([window(fixed(fine)), unseen(fixed(fine))]).toEqual([[], unseen(fine)]);
  });

  it("with nothing in hand, a draw of two sources, or of two cards to play, becomes one of each", () => {
    for (const s of [planted(0, (src, sp) => [src[0]!, src[1]!, ...sp, ...src.slice(2)]), planted(0, (src, sp) => [sp[0]!, sp[1]!, ...src, ...sp.slice(2)])]) {
      const after = fixed(s);
      const comes = [...window(after), ...unseen(after)].slice(0, 2);
      expect(comes.map((u) => isSource(g, s, u)).sort()).toEqual([false, true]);
    }
  });

  it("a single card to draw, with nothing in hand, is the source: the ink's bill takes the other", () => {
    const s = planted(0, (src, sp) => [...sp, ...src], (es) => void (inkIn(g, es.state).owed = { draw: true, health: 0 }));
    const after = fixed(s);
    expect(window(after).map((u) => isSource(g, s, u))).toEqual([true]);
  });

  it("cards a look left on top come as she left them, though they leave her without a source", () => {
    const s = planted(2, (src, sp) => [...src, ...sp.slice(2)], (es, _src, sp) => void (es.enc.piles.window = sp.slice(0, 2)));
    expect([window(fixed(s)), unseen(fixed(s))]).toEqual([window(s), unseen(s)]);
    // One left on top: it comes first, and the source after it.
    const one = planted(2, (src, sp) => [...sp.slice(1), ...src], (es, _src, sp) => void (es.enc.piles.window = sp.slice(0, 1)));
    const after = window(fixed(one));
    expect(after).toHaveLength(2);
    expect(after[0]).toBe(window(one)[0]);
    expect(isSource(g, one, after[1]!)).toBe(true);
  });

  it("the last card of the deck is drawn, and the spent pile comes back under it in time for the source it holds", () => {
    const s = planted(2, (_src, sp) => [sp[0]!], (es, src, sp) => void (es.enc.piles.discard = [...sp.slice(1), ...src]));
    const after = fixed(s);
    expect(isSource(g, s, window(after)[0]!)).toBe(true);
    expect(unseen(after)[0]).toBe(unseen(s)[0]);
    expect(read(g, after).enc.piles.discard).toHaveLength(0);
  });

  it("break: a draw left as dealt starts a turn with no source while the deck holds some", () => {
    const plain = drawing("redeal", { perTurn: 2 }, { opening: 4 });
    let without = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = deal(plain, HUNT.alone, DECKS["few sources"]!, { seed });
      if (hand(plain, s).filter((u) => isSource(plain, s, u)).length < t.draw.sources[0]) without += 1;
    }
    expect(without).toBeGreaterThan(0);
  });
});

describe("the button under F15 sure", () => {
  const spells = (n: number) => Array.from({ length: n }, (_, i) => ({ card: cardId(idOf(["nip", "grouper", "goatfish", "rockfish"][i % 4]!)) }));

  it("asks for six sources at most, however big the deck grows; T4's draw goes on asking for more", () => {
    expect([8, 11, 20, 30].map((n) => buttonAnswer(pack, spells(n)).total)).toEqual([5, 6, 6, 6]);
    expect([8, 11, 20, 30].map((n) => buttonAnswer(fixture, spells(n)).total)).toEqual([5, 7, 12, 18]);
  });

  it("the sources it reckons she has met by a turn: turn one's exactly, and never more than the fight deals her later", () => {
    const g = drawing("sure", { perTurn: 2 }, { opening: 4 });
    const N = 20;
    const deck = [BASIC.glow, BASIC.glow, BASIC.glow, BASIC.drift, BASIC.drift, BASIC.drift, ...Array.from({ length: N - 6 }, (_, i) => ["nip", "grouper", "rockfish"][i % 3]!)];
    const seeds = 400;
    const met = [1, 2, 3, 4].map((): number[] => []);
    for (let seed = 1; seed <= seeds; seed++) {
      let s = deal(g, HUNT.alone, deck, { seed });
      for (const m of met) {
        const held = hand(g, s).filter((u) => isSource(g, s, u));
        m.push(held.length + fallIn(g, s).sources.length);
        s = endTurn(g, act(g, s, `play:${held[0]}`).state).state;
      }
    }
    met.forEach((dealt, i) => {
      const said = sureMet(N, 6, i + 1, { ...drawsOf(g), sure: [2, 3] });
      const ways = Number([...said.values()].reduce((a, b) => a + b, 0n));
      for (let n = 1; n <= 6; n++) {
        const p = [...said].reduce((sum, [j, w]) => sum + (j >= n ? Number(w) / ways : 0), 0);
        const got = dealt.filter((j) => j >= n).length / seeds;
        const off = 4 * Math.sqrt((p * (1 - p)) / seeds) + 1e-9;
        expect([i + 1, n, got >= p - off, i > 0 || got <= p + off, got, p]).toEqual([i + 1, n, true, true, got, p]);
      }
    });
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
