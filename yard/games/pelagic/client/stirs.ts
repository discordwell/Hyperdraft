// The seahorse stirs as a hunt does something that the page shows and only RULES explains, and RULES then opens at that very
// word. Each word once in a player's life (slice.tsx `device`). The first stranger, 2026-12-23: they found RULES by accident in
// their seventeenth fight, called them excellent, and had guessed until then at each of the things here.

import type { Committed } from "../../../packages/shell/src/game.ts";
import type { GameTerm } from "../../../packages/wiki/src/registry.ts";
import { TERM } from "../content/term-ids.ts";
import type { ToldOf } from "../mechanics/types.ts";
import { FALL_EV } from "../mechanics/types.ts";
import type { InkCard, PgObs, Shape } from "./shape.tsx";
import { mechOf } from "./shape.tsx";

/** A term (content/term-ids.ts), and the event it is seen in, or null where it is seen once the step has been told. */
export type Stir = { readonly word: string; readonly event: unknown };

type Told = { readonly event: unknown; readonly ev: string; readonly own: Partial<ToldOf> };
/** What the hunt's rules tell in a step's log, in order. */
const toldIn = (log: readonly unknown[]): readonly Told[] =>
  (log as readonly { readonly children?: readonly unknown[]; readonly e?: string; readonly ev?: string; readonly about?: { readonly own?: unknown } }[]).flatMap((x) =>
    x.children !== undefined ? toldIn(x.children) : x.e === "mech" ? [{ event: x, ev: x.ev ?? "", own: (x.about?.own ?? {}) as Partial<ToldOf> }] : []);

/** One strike of one foe. */
const strikeIn = ({ own }: Told): string => JSON.stringify([own.foe, own.strike?.ref]);

/** The hunts of a run and no others: the lesson's say what they teach themselves, and her line is not on their page. */
const inHunt = (o: PgObs | null): o is PgObs => o !== null && o.run.map !== undefined && mechOf(o) !== null;

/** The first word of a step that has not been `asked` for yet. */
export function stirIn({ before, after, shown }: Pick<Committed<Shape>, "before" | "after" | "shown">, asked: readonly string[]): Stir | null {
  if (!inHunt(before)) return null;
  const guarded = new Set<string>();
  const wordOf = (t: Told): string | null => {
    // A full floor: one of hers is pushed out for who comes.
    if (t.ev === FALL_EV.room) return TERM.floor;
    if (t.ev === FALL_EV.guard) guarded.add(strikeIn(t));
    // It had a guard, and hurt her all the same.
    return t.ev === FALL_EV.reaches && guarded.has(strikeIn(t)) ? TERM.through : null;
  };
  for (const t of toldIn(shown)) {
    const word = wordOf(t);
    if (word !== null && !asked.includes(word)) return { word, event: t.event };
  }
  const frenzies = (o: PgObs): boolean => mechOf(o)?.fall.hunter?.stage === 3;
  return inHunt(after) && frenzies(after) && !frenzies(before) && !asked.includes(TERM.stages) ? { word: TERM.stages, event: null } : null;
}

/** What is said of the word where the seahorse is pointed at: of the ink that it takes more each time, which is what was not known. */
export const saidOf = (t: GameTerm): string => (t.id === TERM.ink ? t.page[0]! : t.short);

/** A card given to her arms, and nothing comes of it: this ink takes more than one. */
export const inkStirs = (o: PgObs | null, arms: readonly InkCard[], asked: readonly string[]): boolean =>
  inHunt(o) && arms.length > 0 && arms.length < mechOf(o)!.fall.ink.takes && !asked.includes(TERM.ink);
