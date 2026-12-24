// Turns with a card of the test's choice in the hand, for what is played by hand (aim.test.tsx, cards.browser.ts): the
// engine is handed in, for a script loads it through the page's own build.

import type { CardId } from "../../../../packages/core/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { cardOf } from "../../mechanics/fall/data.ts";
import type { FallView, HandView } from "../../mechanics/fall/observe.ts";
import type { PgState, Shape } from "../shape.tsx";
import type { GameClient } from "../../../../packages/shell/src/game.ts";

type Engine = GameClient<Shape>["engine"];

export const fallView = (e: Engine, s: PgState): FallView => (e.observe(s).screen as unknown as { mech: { fall: FallView } }).mech.fall;

const has = (id: string, kw: string): boolean => cardOf(game, id as CardId)?.faces.some((f) => f.keywords.some((k) => k.kw === kw)) === true;
/** Every guest of the pack. */
export const GUESTS: readonly string[] = Object.keys(game.content.cards).filter((id) => has(id, "guest"));
/** Every card of the pack that is let go on something, or in more ways than one: it asks for something to name, may come young, or is a guest. */
export const ASKING: readonly string[] = Object.keys(game.content.cards).filter((id) => cardOf(game, id as CardId)?.faces.some((f) => f.ask !== undefined) === true || has(id, "young") || has(id, "guest"));
/** One card of each kind with nothing to name and one way in. */
export const PLAIN: readonly string[] = [...new Map(Object.keys(game.content.cards).filter((id) => !ASKING.includes(id)).map((id) => [cardOf(game, id as CardId)?.kind, id])).values()];

/** A turn with fish, kin, sources and a spent pile, the fullest that the greedy player comes to in a short while. */
export function busyTurn(e: Engine): PgState {
  let best: { readonly s: PgState; readonly n: number } | null = null;
  for (const seed of [1, 4]) {
    const player = enginePlayer(e, game, makeBot(game, { bot: "greedy" }));
    let s = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
    let over = false;
    for (let i = 0; i < 90 && !over; i++)
      for (const key of player.next(s)) {
        const r = e.step(s, key);
        if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
        s = r.state;
        over = e.ended(r.log) !== null;
        const o = e.observe(s);
        if (o.screen.view !== "encounter" || o.turn === null || o.screen.pending !== null || !key.startsWith("endTurn")) continue;
        const f = fallView(e, s);
        const n = Math.min(4, f.followers.length) * 3 + Math.min(2, f.kin.length) * 4 + Math.min(3, f.sources.length) + Math.min(4, o.screen.discard.length);
        if (f.followers.length > 0 && f.followers.length < 6 && f.hand.length > 2 && o.screen.discard.length > 0 && (best === null || n > best.n)) best = { s: { ...s, draft: { orders: [], spend: [] } }, n };
      }
  }
  if (best === null) throw new Error("no turn with fish");
  return best.s;
}

/** The turn with `card` in place of its first hand card (same uid), a Wreckfish in the spent pile, and mana of every colour to pay with. */
export function holding(s: PgState, card: string, tier = 0): { readonly s: PgState; readonly uid: number } {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number }[]; discard: number[] }; mech: { fall: { mana: Record<string, number> } } } } };
  const { hand, discard } = inner.screen.enc.piles;
  const { uid } = hand[0]!;
  Object.assign(inner.run.deck[String(uid)]!, { card, tier });
  const spent = discard.flatMap((x) => inner.run.deck[String(x)] ?? [])[0];
  if (spent !== undefined) Object.assign(spent, { card: "wreckfish", tier: 0 });
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { s: { ...s, inner: inner as unknown as PgState["inner"] }, uid };
}

/** The turn with these cards for her hand, none of them the deck's own, and this much mana of every colour. */
export function handOf(s: PgState, ids: readonly string[], mana = 9): PgState {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { uid: number; card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] }; mech: { fall: { mana: object } } } } };
  const first = Object.values(inner.run.deck)[0]!, from = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  inner.screen.enc.piles.hand = ids.map((card, i) => {
    inner.run.deck[String(from + i)] = { ...structuredClone(first), uid: from + i, card, tier: 0 };
    return { uid: from + i, paired: false };
  });
  inner.screen.enc.mech.fall.mana = { glow: mana, drift: mana, heat: mana, any: mana };
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The turn with copies of its hand's first card (of the deck's, where the hand is empty) dealt in, to two past the hand's limit: END TURN asks which are spent. */
export function overLimit(e: Engine, s: PgState): PgState {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { uid: number }> }; screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] } } } };
  const { hand } = inner.screen.enc.piles;
  const first = inner.run.deck[String(hand[0]?.uid)] ?? Object.values(inner.run.deck)[0]!;
  let uid = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  for (const { handLimit } = fallView(e, s); hand.length < handLimit + 2; uid++) {
    inner.run.deck[String(uid)] = { ...structuredClone(first), uid };
    hand.push({ uid, paired: false });
  }
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The plays to try of a card, by client/play.ts: at one of what it can name, at two where it takes any number, at two foes, aboard two of hers, with none where it need not name one, and young. */
export function playsToTry(e: Engine, s: PgState, h: HandView, { namesOf, playKey }: Pick<typeof import("../play.ts"), "namesOf" | "playKey">): string[] {
  const [foes, things] = [namesOf(h).slice(0, h.aims.foes.length), namesOf(h).slice(h.aims.foes.length)];
  const all = [
    ...things.slice(0, 1).map((x) => playKey(h.card, [x])),
    ...((h.asks?.most === "any" || h.asks?.least === 2) && things.length > 1 ? [playKey(h.card, things.slice(0, 2))] : []),
    ...foes.slice(-2).map((foe) => playKey(h.card, [foe])),
    ...h.aboard.slice(0, 2).map((host) => playKey(h.card, [], { way: "guest", host })),
    ...((h.asks?.least ?? 0) > 0 ? [] : [playKey(h.card)]),
    ...(h.young === null ? [] : [playKey(h.card, [], { way: "young" })]),
  ];
  return [...new Set(all)].filter((k) => e.step(s, k as never).ok);
}

/** The turn with `inks` inks behind it this fight and none this turn: the next takes one card more than that. */
export function afterInks(s: PgState, inks: number): PgState {
  const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { ledger: { turn: { inked: number }; fight: { inks: number } } } } } } };
  const { ledger } = inner.screen.enc.mech.fall;
  ledger.fight.inks = inks;
  ledger.turn.inked = 0;
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The turn with `n` mana stones that have no colour yet, as a fight of Act 2 (one) or 3 (two) opens. */
export function withStones(s: PgState, n: number): PgState {
  const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { stones: object } } } } };
  inner.screen.enc.mech.fall.stones = { n, colours: null };
  return { ...s, inner: inner as unknown as PgState["inner"] };
}
