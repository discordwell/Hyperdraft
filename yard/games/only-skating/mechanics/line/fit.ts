// What a board part would do for the deck she holds, before she takes it: the cards its words name, lit among the rest, and
// for a part that goes by her coin, her gods or how few cards she has, what it would do as she stands. The offer draws it
// (client/fit.tsx), a choice of parts always has one that suits her (`lineSuits`, core `Mechanic.relicSuits`), and all of it
// is the part's own row (`parts.ts` `works`, `suits`, `now`), beside its words and its worth.

import type { EncSim, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { debtRunOf, lineRunOf } from "../state.ts";
import type { Kind, LineState, LineTuning } from "../types.ts";
import { KINDS } from "../types.ts";
import { holds } from "./bar.ts";
import { POOL } from "./cards.ts";
import { filedAs } from "./kinds-of.ts";
import type { Held, HeldCard, PartNow } from "./parts.ts";
import { PART_ROWS, partKey } from "./parts.ts";
import { fightStarts } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** `each`: every card of the deck, those its words name first; none for a part that names no card. `now`: what it would do as her run stands: the picture of what it gives, "+8", and the sentence that explains them. */
export type Fit = { readonly each: readonly { readonly name: string; readonly kind: Kind | null; readonly lit: boolean }[]; readonly lit: number; readonly now: { readonly mark: PartNow["mark"]; readonly shown: string; readonly says: string } | null };

type InDeck = { readonly card: string; readonly upgraded: boolean; readonly free?: boolean };

/** A deck, and what else of her run is told, as the parts read them. */
export function heldOf(deck: readonly InDeck[], more: Partial<Omit<Held, "cards" | "size" | "kinds">> = {}): Held {
  const cards = deck.flatMap((c): HeldCard[] => {
    const card = (POOL as Readonly<Record<string, (typeof POOL)[CardKey] | undefined>>)[c.card];
    return card === undefined ? [] : [{ key: c.card as CardKey, card, tier: c.upgraded ? 1 : 0, ...(c.free === true ? { free: true as const } : {}) }];
  });
  // As the offers count them, whose word the No Skating Sign has.
  const many = (k: Kind): number => cards.filter(filedAs(k)).length;
  return { cards, size: deck.length, kinds: [...KINDS].sort((a, b) => many(b) - many(a)), coin: 0, debts: 0, blessings: [], parts: [], startKinds: 0, ...more };
}

/** A strip's order: the kinds in theirs, the plain cards last. */
const rank = (k: Kind | null): number => (k === null ? KINDS.length : KINDS.indexOf(k));

/** What a part offered says of her run under its words, or null for a part whose words name no card and go by no number of hers. */
export function fitOf(relic: string, held: Held, t: LineTuning): Fit | null {
  const key = partKey(relic);
  const row = key === null ? null : PART_ROWS[key];
  if (row === null || (row.works === undefined && row.now === undefined)) return null;
  const { works } = row;
  // A Pebble is none of the pool's, and is in her deck all the same.
  const others = Array.from({ length: held.size - held.cards.length }, () => ({ name: "", kind: null, lit: false }));
  const each = works === undefined ? [] : [...held.cards.map((c) => ({ name: `${c.card.name}${c.tier > 0 ? "+" : ""}`, kind: c.card.kind, lit: works(c, held) })), ...others].sort((a, b) => Number(b.lit) - Number(a.lit) || rank(a.kind) - rank(b.kind));
  return { each, lit: each.filter((c) => c.lit).length, now: row.now === undefined ? null : nowOf(row.now, held, t.parts) };
}

function nowOf(now: PartNow, held: Held, p: LineTuning["parts"]): Fit["now"] {
  const n = now.of(held, p);
  if (n === null) return null;
  if (n <= 0) return { mark: now.mark, shown: "0", says: "As you stand, it would do nothing." };
  const shown = now.shown?.(n, p) ?? `+${n}`;
  return { mark: now.mark, shown, says: now.says(shown.replace("+", "")) };
}

/** How many cards of a deck make a part one for it: those its words name, or those it goes well with. */
export function cardsFor(key: PartKey, held: Held): number {
  const is = PART_ROWS[key].works ?? PART_ROWS[key].suits;
  return is === undefined ? 0 : held.cards.filter((c) => is(c, held)).length;
}

/** The share of a deck, and the fewest cards, that make a part one for that deck; a part most cards work with names its own share (`PartRow.wants`). */
const SHARE = 0.25;
const FEWEST = 3;

/** What the run holds, as the parts read it: her deck (no card that is hers for a fight alone), her coin, her gods and her board, and what the last fight left. */
export function heldBy(run: RunState): Held {
  const debt = debtRunOf(run);
  const line = lineRunOf(run);
  const starts = fightStarts(line);
  const free = new Set(line?.company?.stamped ?? []);
  const deck = Object.entries(run.deck).filter(([, c]) => c.lifetime === "run");
  return heldOf(deck.map(([uid, c]) => ({ card: c.card, upgraded: c.tier > 0, free: free.has(Number(uid)) })), {
    coin: run.gold,
    debts: debt?.owed.length ?? 0,
    blessings: debt?.blessings.map((b) => b.id) ?? [],
    parts: run.relics,
    startKinds: KINDS.filter((k) => starts[k] > 0).length,
  });
}

/** Whether a part is for the run as it stands. */
export function lineSuits(game: Game, run: RunState): (relic: RelicId) => boolean {
  const held = heldBy(run);
  const { parts } = lineTuning(game);
  return (relic) => {
    const key = partKey(relic);
    if (key === null || PART_ROWS[key].tidies === true) return false;
    const row = PART_ROWS[key];
    return (row.now?.of(held, parts) ?? 0) >= (row.least ?? 1) || cardsFor(key, held) >= Math.max(FEWEST, (row.wants ?? SHARE) * held.size);
  };
}

/** What a part that goes by her run does as it stands (its row's `now`): the rule reads the number the offer shows. */
export const partNow = (es: EncSim, key: PartKey): number => PART_ROWS[key].now?.of(heldBy(es.run), lineTuning(es.game).parts) ?? 0;
/** The health Bail Money has her stand up at where she would die now, never over her most (`maxHp`); 0 without it, or once it has paid this turn. */
export const bailsAt = (es: EncSim, s: LineState, maxHp = es.run.maxHp): number => (s.bailed || !holds(es, "bail_money") ? 0 : Math.min(maxHp, partNow(es, "bail_money")));
