// A card's and a piece of clothing's words as the pages have them, with nothing that has to be drawn: whoever plays by a command line reads the same (packages/players/src/work).

import type { ActionKey, CardFace } from "../../../packages/shell/src/game.ts";
import type { Rules } from "../../../packages/run/src/index.ts";
import { slotOf } from "../content/gear.ts";
import { GOES, SLOT_NAMES, words } from "../content/words.ts";
import { dropOn } from "../fight/cards.ts";
import { whoOf } from "../fight/joins.ts";
import { PEOPLE } from "../fight/people.ts";
import { cardSigns } from "../fight/signs.ts";
import { terms } from "../wiki/terms.ts";
import type { Model } from "./engine.ts";

export const key = (k: string): ActionKey => k as ActionKey;

/** The shell's parts tell cards apart by a number; the run's are "c12". */
export const uidOf = (uid: string): number => Number(uid.slice(1));

/** What the things he wears add to a card's own number, and what the run has added to the one long thread. */
const PLAIN: Rules = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, louder: 0, thicker: 0 };
const LOUDER = ["louder"], THICKER = ["thicker"];
const ADDS: Readonly<Record<string, readonly string[]>> = { thread: ["thread", "louder"], hand: LOUDER, hands: LOUDER, perEmail: LOUDER, handCans: LOUDER, handSteps: LOUDER, allhands: LOUDER, shrug: THICKER, outOfOffice: THICKER, shrugSteps: THICKER, shrugRivals: THICKER, shrugSleep: THICKER };
/** The same for the run on the page. */
export const addsOf = (obs: Model["obs"]): Rules => (obs === null ? PLAIN : { ...words.rules(PLAIN, obs.artifacts.map((x) => x.id)), thread: obs.own.thread ?? 0 });

/** A card as it is played now: it says the number that will count, with whatever he wears in it. */
export function faceOf(id: string, level: number, uid = 0, adds: Rules = PLAIN): CardFace {
  const said = words.card(id, level), counts = words.face(id, level).does.map((u) => ((by) => (by === undefined ? u : { ...u, n: by.reduce((n, k) => n + (adds[k] ?? 0), Number((u as { readonly n?: number }).n)) }))(ADDS[u.v]));
  const c = { ...said, text: ["louder", "thicker", "thread"].some((by) => (adds[by] ?? 0) > 0) && said.cost !== null ? words.words(counts) : said.text };
  const kind = GOES[dropOn(id)], who = whoOf(id);
  return { uid, id, tier: level, title: c.name, text: c.text, kind, rarity: who !== null ? ({ white: "common", executive: "uncommon", owner: "rare" } as const)[PEOPLE[who]!.rung] : c.rarity === "curse" ? "special" : c.rarity, art: `card/${id}`, glyph: null, cost: c.cost, upgraded: level > 0, marks: cardSigns(counts) };
}
/** As the shell shows one (ui/Offer.tsx `Thing`). */
export const thingOf = (id: string): { readonly picture: string; readonly name: string; readonly text: string } => ({ picture: `relic/${id}`, name: words.name(id), text: `${SLOT_NAMES[slotOf(id)]}. ${words.artifactWords(id)}` });
/** What the marked words of a card or of a thing to wear mean, a line for each: said as one points at it, and not at the word alone (a player by hand, 2026-12-27). */
export const meaning = (text: string): string => terms.terms.filter((t) => (t.forms ?? []).some((form) => new RegExp(`\\b(?:${form})\\b`).test(text))).map((t) => `${t.name}: ${t.short}`).join("\n");
