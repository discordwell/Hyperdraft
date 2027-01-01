// What is told of a piece on offer beside its words: the cards of her deck of the kind those words name (names.ts), and for a
// part that goes by her coin, her gods or how few cards she has, what it would do as she stands. The page draws it
// (client/fit.tsx). A piece whose words name no kind of card has nothing here: what else it is good for is for her to find
// (the owner, 2026-12-28, BRIEF 5.237). That one of a choice of parts always suits her (`lineSuits`, core
// `Mechanic.relicSuits`) goes by the part's own row too (`parts.ts` `suits`, `now`), and no page says which.

import type { EncSim, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { capitalize } from "../../../../packages/core/src/index.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { blessingDef } from "../debt/blessings.ts";
import { debtRunOf, lineRunOf } from "../state.ts";
import type { BlessingId, Kind, LineState, LineTuning, Reader } from "../types.ts";
import { KINDS } from "../types.ts";
import { holds } from "./bar.ts";
import { POOL } from "./cards.ts";
import { filedAs } from "./kinds-of.ts";
import type { Name } from "./names.ts";
import { NAMES, namedBy } from "./names.ts";
import type { Held, HeldCard, PartNow } from "./parts.ts";
import { PART_ROWS, partKey } from "./parts.ts";
import { fightStarts } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** `named`: what the piece's words name, "Grinds in your deck"; null for one that names no kind of card. `each`: every card of the deck, those first; none without a name. `now`: what it would do as her run stands: the picture of what it gives, "+8", and the sentence that explains them. */
export type Fit = { readonly named: string | null; readonly each: readonly { readonly name: string; readonly kind: Kind | null; readonly lit: boolean }[]; readonly lit: number; readonly now: { readonly mark: PartNow["mark"]; readonly shown: string; readonly says: string } | null };

type InDeck = { readonly card: string; readonly upgraded: boolean; readonly free?: boolean };

/** A deck, and what else of her run is told, as the parts read them. */
export function heldOf(deck: readonly InDeck[], more: Partial<Omit<Held, "cards" | "size" | "kinds">> = {}): Held {
  const cards = deck.flatMap((c): HeldCard[] => {
    const card = (POOL as Readonly<Record<string, (typeof POOL)[CardKey] | undefined>>)[c.card];
    return card === undefined ? [] : [{ key: c.card as CardKey, card, tier: c.upgraded ? 1 : 0, ...(c.free === true ? { free: true as const } : {}) }];
  });
  // As the offers count them, whose word the No Skating Sign has.
  const many = (k: Kind): number => cards.filter(filedAs(k)).length;
  return { cards, size: deck.length, kinds: [...KINDS].sort((a, b) => many(b) - many(a)), coin: 0, debts: 0, letGo: 0, blessings: [], parts: [], startKinds: 0, ...more };
}

/** A strip's order: the kinds in theirs, the plain cards last. */
const rank = (k: Kind | null): number => (k === null ? KINDS.length : KINDS.indexOf(k));

/** Her cards of the kind a piece's words name. */
function counted(name: Name, held: Held): Fit {
  const { called, is } = NAMES[name];
  // A Pebble is none of the pool's, and is in her deck all the same.
  const others = Array.from({ length: held.size - held.cards.length }, () => ({ name: "", kind: null, lit: false }));
  const each = [...held.cards.map((c) => ({ name: `${c.card.name}${c.tier > 0 ? "+" : ""}`, kind: c.card.kind, lit: is(c, held) })), ...others].sort((a, b) => Number(b.lit) - Number(a.lit) || rank(a.kind) - rank(b.kind));
  return { named: `${capitalize(called(held))} in your deck`, each, lit: each.filter((c) => c.lit).length, now: null };
}

/** What a part offered says of her run under its words, or null for one whose words name no kind of card and go by no number of hers. */
export function fitOf(relic: string, held: Held, t: LineTuning): Fit | null {
  const key = partKey(relic);
  const row = key === null ? null : PART_ROWS[key];
  if (row === null || (row.names === undefined && row.now === undefined)) return null;
  return { ...(row.names === undefined ? { named: null, each: [], lit: 0 } : counted(row.names, held)), now: row.now === undefined ? null : nowOf(row.now, held, t.parts) };
}

/** The same of a card offered at its tier, and of a gift of the gods'. */
export function cardFit(card: string, tier: number, held: Held): Fit | null {
  const it = (POOL as Readonly<Record<string, (typeof POOL)[CardKey] | undefined>>)[card];
  if (it === undefined) return null;
  const at = tier > 0 ? 1 : 0, name = namedBy(it, at), now = countsOf(it.reader, at, held);
  return name === null && now === null ? null : { ...(name === null ? { named: null, each: [], lit: 0 } : counted(name, held)), now };
}
/** What a card that counts her blessings, or the debts she has let go, would add as she stands. Regression (played by thumb, 2026-12-28): Count Your Blessings in a shop said nowhere how many she has. */
function countsOf(reader: Reader | undefined, at: 0 | 1, held: Held): Fit["now"] {
  const of = reader?.count === "blessings" ? { n: held.blessings.length, what: "blessings" } : reader?.count === "debtsLetGo" ? { n: held.letGo, what: "debts you're rid of" } : null;
  if (reader === undefined || of === null || reader.pays !== "points") return null;
  const adds = of.n * reader.per[at];
  return { mark: "trick", shown: `+${adds}`, says: `You have ${of.n === 0 ? "no" : of.n} ${of.n === 1 ? of.what.replace(/s\b/, "") : of.what}: ${adds === 0 ? "it would add nothing" : `${adds} more to the line`}.` };
}
export function giftFit(id: BlessingId, held: Held): Fit | null {
  const { names } = blessingDef(id);
  return names === undefined ? null : counted(names, held);
}

function nowOf(now: PartNow, held: Held, p: LineTuning["parts"]): Fit["now"] {
  const n = now.of(held, p);
  if (n === null) return null;
  if (n <= 0) return { mark: now.mark, shown: "0", says: "As you stand, it would do nothing." };
  const shown = now.shown?.(n, p) ?? `+${n}`;
  return { mark: now.mark, shown, says: now.says(shown.replace("+", "")) };
}

/** How many cards of a deck make a part one for it. */
export function cardsFor(key: PartKey, held: Held): number {
  const is = PART_ROWS[key].suits;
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
    letGo: debt?.letGo.length ?? 0,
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
