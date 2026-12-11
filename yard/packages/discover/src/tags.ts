// What a card does, read from its data and named by the engine's own operation kinds. The tool never names a
// mechanic: a tag is built from the fields an operation carries (its kind, the status it applies, who it is aimed at,
// whether it repeats), so a new game's mechanics are tagged without a change here.

import type { CardDef, Game } from "@yard/core";

type Json = null | boolean | number | string | readonly Json[] | { readonly [k: string]: Json };

function isRecord(x: Json | undefined): x is { readonly [k: string]: Json } {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** The tag of one operation: kind, then ":status" when it names one, "@aim" when it is not aimed at a chosen target, and "*n" when it repeats. */
function opTag(op: { readonly [k: string]: Json }): string {
  let tag = String(op["op"]);
  if (typeof op["status"] === "string") tag += `:${op["status"]}`;
  const aim = op["target"];
  if (isRecord(aim) && typeof aim["sel"] === "string" && aim["sel"] !== "chosen") tag += `@${aim["sel"]}`;
  const times = op["times"];
  if ((typeof times === "number" && times > 1) || isRecord(times)) tag += "*n";
  return tag;
}

function walk(x: Json | undefined, prefix: string, out: Set<string>): void {
  if (Array.isArray(x)) {
    for (const item of x as readonly Json[]) walk(item, prefix, out);
    return;
  }
  if (!isRecord(x)) return;
  let inner = prefix;
  if (typeof x["op"] === "string") out.add(prefix + opTag(x));
  if (typeof x["on"] === "string") inner = `${prefix}on ${x["on"]}> `;
  if (typeof x["mod"] === "string") out.add(`${prefix}always ${x["mod"]}`);
  for (const [k, v] of Object.entries(x)) {
    if (k === "target" || k === "times") continue;
    walk(v, k === "spent" ? `${inner}spent> ` : inner, out);
  }
}

/** Tags of anything shaped like content data (a face, a relic's passives). */
export function tagsOf(data: unknown): string[] {
  const out = new Set<string>();
  walk(data as Json, "", out);
  return [...out].sort();
}

export function cardTags(game: Game, card: string, upgraded: boolean): string[] {
  const def = (game.content.cards as Record<string, CardDef>)[card];
  if (def === undefined || def.type === "junk") return ["(no face)"];
  return tagsOf(upgraded ? def.upgraded : def.base);
}

export function relicTags(game: Game, relic: string): string[] {
  const def = (game.content.relics as Record<string, { passives: unknown }>)[relic];
  return def === undefined ? [] : tagsOf(def.passives);
}

/** Cards whose face holds a text for being spent: the cards whose second use may be the card. */
export function hasSpentText(def: CardDef): boolean {
  return def.type !== "junk" && (def.base.spent !== undefined || def.upgraded.spent !== undefined);
}

/** How many slots of a deck carry each tag. */
export function tagCounts(game: Game, deck: readonly (readonly [string, boolean, number?])[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const [card, up] of deck) for (const t of cardTags(game, card, up)) out.set(t, (out.get(t) ?? 0) + 1);
  return out;
}
