// The three cards that open a page to pick from (as asked, 2026-12-24), played as the page and the text game play them:
// The Big Reveal looks through the draw pile and pays Hype for each card, Lost Episodes takes back what was used up, and
// Free Samples lays out three cards he does not own. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CardUid, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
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
const fightWith = (cards: readonly Entry[], opts: FoeFightOpts & { readonly hype?: number } = {}): FoeFight => foeFight(ROW, cards, { ...opts, before: (es, c) => (void (c.hype = opts.hype ?? 0), opts.before?.(es, c)) });

describe("The Big Reveal", () => {
  const PILE: readonly Entry[] = ["selfie", "hello", "big_reveal", "duck", ["duck", 1], "surprise"];
  const open = (points: number, tier: 0 | 1 = 0, more: FoeFightOpts = {}): FoeFight => fightWith([["big_reveal", tier], "put_up_bars"], { pile: PILE, hype: points, ...more });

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

  it("takes back one card, never another of itself, and is used up", () => {
    const f = playIn(open(0), 0);
    expect(page(f)).toMatchObject({ title: "Pick a card", cost: undefined, out: "go back", cards: ["gift_card", "bury_tape", "prize"], pale: [null, "a card can't take another of itself", null] });
    expect(hand(leave(f))).toEqual(["bury_tape", "duck"]);
    const g = take(f, "prize");
    expect([page(g), hand(g), used(g)]).toEqual([null, ["duck", "prize"], ["gift_card", "bury_tape", "bury_tape"]]);
  });
});

describe("Free Samples", () => {
  const open = (tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => fightWith([["free_samples", tier], "duck", ["free_samples", 0]], opts);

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
});
