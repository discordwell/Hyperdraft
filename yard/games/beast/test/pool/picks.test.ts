// The three cards that open a page to pick from (as asked, 2026-12-24), played as the page and the text game play them:
// The Big Reveal looks through the draw pile and pays Hype for each card, Lost Episodes takes back what was used up, and
// Free Samples lays out three cards he does not own. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CardUid, Observation } from "../../../../packages/core/src/index.ts";
import { deckOnScreen, isOffered, legalActions, observe, step, takesBack } from "../../../../packages/core/src/index.ts";
import { cannotPlay } from "../../../../packages/core/src/engine/encounter.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { remake } from "../../mechanics/cage/made.ts";
import { cageCardText } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { act, cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { foeFight, playIn } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const ROW = ["monitor", "eyes"] as const;
const now = (f: FoeFight) => read(f.s, f.game);
const keyOf = (id: string): KindKey => KIND_KEYS.find((k) => kindId(k) === id)!;
const kinds = (f: FoeFight, uids: readonly CardUid[]): KindKey[] => uids.map((uid) => keyOf(now(f).run.deck[uid]!.card));
const hand = (f: FoeFight): KindKey[] => kinds(f, now(f).enc.piles.hand.map((h) => h.uid));
const used = (f: FoeFight): KindKey[] => kinds(f, now(f).enc.piles.exhausted);
const hype = (f: FoeFight): number => cageIn(f.s, f.game).hype;
const says = (k: KindKey, tier: number): string | null => cageCardText(game, game.content.cards[kindId(k)]!, tier);

/** The page that is open: its cards in its order, each with why it is pale, and its two keys. */
function page(f: FoeFight) {
  const { screen } = observe(f.game, f.s) as Observation;
  const open = screen.view === "encounter" && screen.pending?.choice === "exhaustFromHand" ? screen.pending : undefined;
  if (open?.list === undefined) return null;
  const { title, cost, cards } = open.list;
  return { title, cost, out: open.own!.done, cards: cards.map((x) => keyOf(now(f).run.deck[x.card.uid]!.card)), pale: cards.map((x) => x.why), uids: cards.map((x) => x.card.uid as CardUid), tiers: cards.map((x) => now(f).run.deck[x.card.uid]!.tier) };
}
const then = (f: FoeFight, key: string): FoeFight => ({ ...f, s: act(f.s, key, f.game).state });
const take = (f: FoeFight, k: KindKey): FoeFight => then(f, `chooseCard:${page(f)!.uids[page(f)!.cards.indexOf(k)]}`);
const leave = (f: FoeFight): FoeFight => then(f, "doneChoosing");
const canPlay = (f: FoeFight, i: number): boolean => legalActions(f.game, f.s).some((l) => l.action.t === "play" && l.action.card === f.hand[i]);
/** Why his hand says the card cannot be played. */
const refused = (f: FoeFight, i: number): string | null => cannotPlay(now(f), f.hand[i]!);
const fightWith = (cards: readonly Entry[], opts: FoeFightOpts & { readonly hype?: number } = {}): FoeFight => foeFight(ROW, cards, { ...opts, before: (es, c) => (void (c.hype = opts.hype ?? 0), opts.before?.(es, c)) });

describe("The Big Reveal", () => {
  const PILE: readonly Entry[] = ["selfie", "hello", "big_reveal", "duck", ["duck", 1], "surprise"];
  const open = (points: number, tier: 0 | 1 = 0, more: FoeFightOpts = {}): FoeFight => fightWith([["big_reveal", tier], "put_up_bars"], { pile: PILE, hype: points, ...more });

  // Exact wording asked for, 2026-12-24.
  it("says what it does, at both faces", () => {
    expect(TIERS.map((t) => says("big_reveal", t))).toEqual([
      "Look through your draw pile. Every 3 Hype you spend takes a card of your choice. Quiet.",
      "Look through your draw pile. Every 2 Hype you spend takes a card of your choice. Quiet.",
    ]);
  });

  it("lists the draw pile by name, never by its order, and pays nothing until a card is taken", () => {
    const f = playIn(open(7), 0);
    expect(page(f)).toMatchObject({ title: "Pick a card", cost: "3 Hype each", out: "go back", cards: ["duck", "duck", "hello", "selfie", "surprise", "big_reveal"] });
    // Another of itself stays pale, and says why.
    expect(page(f)!.pale).toEqual([null, null, null, null, null, "a card can't take another of itself"]);
    expect([hype(f), hand(f)]).toEqual([7, ["big_reveal", "put_up_bars"]]);
    const back = leave(f);
    expect([page(back), hype(back), hand(back), canPlay(back, 0)]).toEqual([null, 7, ["big_reveal", "put_up_bars"], true]);
  });

  it("tells nothing of the pile's order, before a card is taken or after: every order gives one page", () => {
    const shown = [PILE, [...PILE].reverse(), [...PILE.slice(3), ...PILE.slice(0, 3)]].map((pile) => {
      const f = playIn(open(7, 0, { pile }), 0);
      const names = (g: FoeFight) => page(g)!.cards.map((k, i) => [k, page(g)!.tiers[i]]);
      return [names(f), names(take(f, "hello"))];
    });
    expect(shown[1]).toEqual(shown[0]);
    expect(shown[2]).toEqual(shown[0]);
    // And the pile that is left lies as it lay.
    const f = open(7), before = now(f).enc.piles.unseen;
    const g = leave(take(playIn(f, 0), "hello"));
    expect(now(g).enc.piles.unseen).toEqual(before.filter((uid) => keyOf(now(f).run.deck[uid]!.card) !== "hello"));
  });

  it.each(TIERS)("takes a card for its Hype and stays open while he can pay (tier %i)", (tier) => {
    const price = 3 - tier;
    let f = take(playIn(open(2 * price + 1, tier), 0), "surprise");
    expect([hype(f), hand(f), page(f)!.out]).toEqual([price + 1, ["put_up_bars", "surprise"], "done"]);
    f = take(f, "hello");
    // The Hype is gone, so the page closes by itself, and the card lies in the discard pile.
    expect([page(f), hype(f), hand(f), kinds(f, now(f).enc.piles.discard)]).toEqual([null, 1, ["put_up_bars", "surprise", "hello"], ["big_reveal"]]);
  });

  it("stops where he likes, and what he took stays his", () => {
    const f = leave(take(playIn(open(9), 0), "hello"));
    expect([page(f), hype(f), hand(f)]).toEqual([null, 6, ["put_up_bars", "hello"]]);
  });

  it("takes no card past a full hand", () => {
    const most = game.content.economy.handCap;
    const full = fightWith(["big_reveal", ...Array.from({ length: most - 1 }, (): Entry => "duck")], { pile: ["selfie", "hello"], hype: 9 });
    const f = take(playIn(full, 0), "hello");
    expect([page(f), hype(f), hand(f).length, kinds(f, now(f).enc.piles.unseen)]).toEqual([null, 6, most, ["selfie"]]);
  });

  it("stays dark in the hand where it could take nothing, and says why", () => {
    expect([canPlay(open(2), 0), refused(open(2), 0)]).toEqual([false, expect.stringContaining("a card costs 3 Hype, and you have 2")]);
    expect(canPlay(open(2, 1), 0)).toBe(true);
    const empty = open(9, 0, { pile: ["big_reveal"] });
    expect([canPlay(empty, 0), refused(empty, 0)]).toEqual([false, expect.stringContaining("your draw pile has no card it could take")]);
  });

  it("costs what it says with Confetti Cannon and Second Camera held too", () => {
    for (const trophies of [["confetti"], ["second_camera"]] as const) expect(hype(take(playIn(open(9, 0, { trophies }), 0), "hello"))).toBe(6);
  });

  it("is no cheaper once a thing has halved its card", () => {
    const f = open(9);
    const s = edit(f.s, (es) => {
      remake(es, f.hand[0]!, "half", 0);
      const p = es.enc.piles;
      p.discard = p.discard.filter((uid) => uid !== f.hand[0]);
      if (!p.hand.some((h) => h.uid === f.hand[0])) p.hand.push({ uid: f.hand[0]!, paired: false });
    }, f.game);
    expect(page(playIn({ ...f, s }, 0))!.cost).toBe("3 Hype each");
  });
});

describe("Lost Episodes", () => {
  /** Two gone before it, and another of itself. */
  const open = (tier: 0 | 1, gone: readonly Entry[] = ["prize", "gift_card", "bury_tape"]): FoeFight => {
    const f = fightWith([["bury_tape", tier], "duck", ...gone]);
    const s = edit(f.s, (es) => {
      const p = es.enc.piles;
      p.exhausted = p.hand.slice(2).map((h) => h.uid);
      p.hand = p.hand.slice(0, 2);
    }, f.game);
    return { ...f, s };
  };

  // Exact wording asked for, 2026-12-24.
  it("says what it does, at both faces", () => {
    expect(TIERS.map((t) => says("bury_tape", t))).toEqual(["Take back a card that was used up this fight. Used up. Quiet.", "Take back 2 cards that were used up this fight. Used up. Quiet."]);
  });

  it("takes back one card, never another of itself, and is used up", () => {
    const f = playIn(open(0), 0);
    expect(page(f)).toMatchObject({ title: "Pick a card", cost: undefined, out: "go back", cards: ["gift_card", "bury_tape", "prize"], pale: [null, "a card can't take another of itself", null] });
    expect(hand(leave(f))).toEqual(["bury_tape", "duck"]);
    const g = take(f, "prize");
    expect([page(g), hand(g), used(g)]).toEqual([null, ["duck", "prize"], ["gift_card", "bury_tape", "bury_tape"]]);
  });

  it("takes back a second with its better face, or stops at one", () => {
    const f = take(playIn(open(1), 0), "prize");
    expect([page(f)!.out, page(f)!.cards]).toEqual(["done", ["gift_card", "bury_tape"]]);
    expect([hand(leave(f)), used(leave(f))]).toEqual([["duck", "prize"], ["gift_card", "bury_tape", "bury_tape"]]);
    const both = take(f, "gift_card");
    expect([page(both), hand(both), used(both)]).toEqual([null, ["duck", "prize", "gift_card"], ["bury_tape", "bury_tape"]]);
  });

  it("stays dark while nothing it could take back was used up", () => {
    for (const gone of [[], ["bury_tape"]] as const) expect([canPlay(open(0, gone), 0), refused(open(0, gone), 0)]).toEqual([false, expect.stringContaining("no card it could take back was used up this fight")]);
  });
});

describe("Free Samples", () => {
  const open = (tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => fightWith([["free_samples", tier], "duck", ["free_samples", 0]], opts);
  const owned = (f: FoeFight): Set<string> => new Set(Object.values(f.s.run.deck).map((c) => c.card));

  // Exact wording asked for, 2026-12-24: "you don't own".
  it("says what it does, at both faces", () => {
    expect(TIERS.map((t) => says("free_samples", t))).toEqual([
      "Pick one of three cards you don't own. It is yours for this fight. Used up. Quiet.",
      "Pick one of three cards you don't own, upgraded. It is yours for this fight. Used up. Quiet.",
    ]);
  });

  it.each(TIERS)("lays out three cards he does not own, with better faces at its better one, and gives him the one he takes for this fight (tier %i)", (tier) => {
    const f0 = open(tier), f = playIn(f0, 0), p = page(f)!;
    expect([new Set(p.cards).size, p.tiers, p.pale, p.out]).toEqual([3, [tier, tier, tier], [null, null, null], "go back"]);
    for (const k of p.cards) expect([k, owned(f0).has(kindId(k)), isOffered(game, kindId(k))]).toEqual([k, false, true]);
    // None of them is his while they lie there.
    expect([deckOnScreen(f.s).length, deckOnScreen(f0.s).length]).toEqual([deckOnScreen(f0.s).length, Object.keys(f0.s.run.deck).length]);
    const g = take(f, p.cards[1]!);
    expect([page(g), hand(g), used(g)]).toEqual([null, ["duck", "free_samples", p.cards[1]], ["free_samples"]]);
    const got = Object.values(g.s.run.deck).filter((c) => c.lifetime === "encounter");
    expect(got.map((c) => [keyOf(c.card), c.tier])).toEqual([[p.cards[1], tier]]);
  });

  // As asked, 2026-12-24: or he could shake the box until it gives what he wants.
  it.each([false, true])("shows the same three after GO BACK for the whole fight, and three others once one was taken (hard: %s)", (hard) => {
    let f: FoeFight = playIn(open(0, { hard }), 0);
    const first = page(f)!.cards;
    f = leave(f);
    for (let i = 0; i < 3; i++) {
      f = playIn(f, i % 2 === 0 ? 2 : 0);
      expect(page(f)!.cards).toEqual(first);
      f = leave(f);
    }
    // A turn later too, and after another card.
    const later = then(playIn(f, 1), "endTurn:press");
    const again = legalActions(later.game, later.s).find((l) => l.action.t === "play" && keyOf(later.s.run.deck[l.action.card]!.card) === "free_samples");
    const g = again === undefined ? null : { ...later, s: act(later.s, again.key, later.game).state };
    if (g !== null) expect(page(g)!.cards).toEqual(first);
    const second = playIn(take(playIn(f, 0), first[0]!), 2);
    expect(page(second)!.cards).not.toEqual(first);
    expect(page(second)!.cards).not.toContain(first[0]);
  });

  it("is the same three for the same run, whatever else he played before", () => {
    const f = open();
    expect(page(playIn(playIn(f, 1), 0))!.cards).toEqual(page(playIn(f, 0))!.cards);
  });

  it("changes nothing of what later pages offer", () => {
    const f = open();
    expect(take(playIn(f, 0), page(playIn(f, 0))!.cards[0]!).s.run.rarePity).toBe(f.s.run.rarePity);
  });
});

describe("UNDO on a page of cards (as asked, 2026-12-24)", () => {
  const undone = (f: FoeFight, key: string): boolean => {
    const { action } = legalActions(f.game, f.s).find((l) => l.key === key)!;
    const r = step(f.game, f.s, action);
    if (!r.ok) throw new Error(key);
    return takesBack(f.game, f.s, action, r.events);
  };

  it("takes back the opening and the card taken where the page showed nothing nobody could know", () => {
    const reveal = fightWith(["big_reveal"], { pile: ["selfie", "hello"], hype: 9 });
    expect(undone(reveal, `play:${reveal.hand[0]}`)).toBe(true);
    const f = playIn(reveal, 0);
    expect(undone(f, `chooseCard:${page(f)!.uids[0]}`)).toBe(true);
  });

  it("keeps the draw of Free Samples' three and takes back the choice among them; the page opened again is no news", () => {
    const f = fightWith(["free_samples"]);
    expect(undone(f, `play:${f.hand[0]}`)).toBe(false);
    const p = playIn(f, 0);
    expect(undone(p, `chooseCard:${page(p)!.uids[2]}`)).toBe(true);
    expect(undone(leave(p), `play:${f.hand[0]}`)).toBe(true);
  });
});

describe("the text game (as asked, 2026-12-24)", () => {
  it("prints the page, its price, and why a card cannot be taken", () => {
    const f = playIn(fightWith(["big_reveal"], { pile: ["selfie", "big_reveal"], hype: 4 }), 0);
    const text = renderObservation(observe(f.game, f.s));
    for (const said of ["Pick a card", "3 Hype each", "Selfie", "a card can't take another of itself", "go back"]) expect(text).toContain(said);
  });
});
