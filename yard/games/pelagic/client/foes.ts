// What a foe is and what a mark means, for the parts of the client that are drawn with no fight on the page: the beats, the
// words, the page's facts. Nothing here takes the water's drawing with it (deep.ts), which comes behind the title.

import type { EnemyView } from "../../../packages/core/src/index.ts";
import type { Weight } from "../../../packages/shell/src/game.ts";
import { TERM } from "../content/term-ids.ts";
import { game } from "../content/index.ts";
import { foeOf } from "../mechanics/fall/data.ts";
import { terms } from "../wiki/terms.ts";
import type { OrderChoice } from "./shape.tsx";

/** Whether a foe is a boss (core EnemyDef.role). */
export const isBoss = (e: Pick<EnemyView, "enemy">): boolean => game.content.enemies[e.enemy]?.role === "boss";

/** Whether a foe is the hunt's hunter (its fall data's role), not a kin. */
export const isHunter = (e: Pick<EnemyView, "enemy">): boolean => foeOf(game, e.enemy)?.role === "hunter";

/** How heavy a foe moves, by its role. */
export function weightOf(enemy: string): Weight {
  const role = game.content.enemies[enemy as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** A status's line for its tooltip: the game's own note (content statuses), else its name. */
export const statusLine = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.note ?? (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** A term's popout sentence (the game's terms, LN2087), by its id: the one place a mark's meaning is said. */
export function termShort(id: string): string {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/foes.ts: the game's terms have no ${id}`);
  return t.short;
}

const order = (word: string, term: string) => ({ word, term, line: () => termShort(term) });
/** Each thing a fish may be put to do: the place's word, and its term's own sentence (LN2087). */
export const ORDER: Readonly<Record<OrderChoice["kind"], ReturnType<typeof order>>> = {
  s: order("Attack", TERM.strike),
  g: order("Guard", TERM.guard),
  e: order("Eat", TERM.eat),
  w: order("Wait", TERM.wait),
};
/** A fish that goes up to the hand, said the same way. */
export const RISE = order("Rise", TERM.rise);
