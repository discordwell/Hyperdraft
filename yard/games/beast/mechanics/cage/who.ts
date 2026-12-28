// Who a thing is in the lines about it (a first-time player, 2026-12-22): the Site Security's hover said "he cuts 3 of
// your bars", then "at 14 it runs into the cage" and "Its moves". The lines are written of an "it"; here they are
// said of him where the thing's own words call it "he", and of her for O5, who has no words of her own.

import type { EnemyDef, Game } from "../../../../packages/core/src/index.ts";
import { saysOf } from "./foes/index.ts";

export type Who = "he" | "she" | "it";

const FORMS = {
  he: { he: "he", him: "him", his: "his", himself: "himself" },
  she: { he: "she", him: "her", his: "her", himself: "herself" },
} as const;

/** Those with no rule and no trait, as the story speaks of them (bible/story.ts): "her guards", "he says", "everything he touches". */
const TOLD: Readonly<Record<string, Who>> = { beast_a2_director: "she", beast_a2_scp_049: "he", beast_a2_scp_106: "he", beast_a3_pole: "he", beast_a2_suit: "he" };

/** Who a kind of thing is, as its rule and its traits speak of it. */
export function whoOf(d: Pick<EnemyDef, "id" | "traits">): Who {
  const own = [saysOf(d.id, false) ?? "", ...(d.traits ?? []).map((t) => t.says)].join(" ");
  return /\bhe\b/i.test(own) ? "he" : (TOLD[d.id] ?? "it");
}

const SOMEBODY = /\b(?:it|he|him|his|she|her)\b/i;

type Kind = { readonly who: Who; readonly moves: readonly string[] };
const KINDS = new WeakMap<Game, ReadonlyMap<string, Kind>>();

/** Each kind of a game's by its name: who it is, and those of its moves named with one of these words (Wipe It Clean, Hold Him), which stay as they are. */
function kindsOf(g: Game): ReadonlyMap<string, Kind> {
  const had = KINDS.get(g);
  if (had !== undefined) return had;
  const all = new Map(Object.values(g.content.enemies as Readonly<Record<string, EnemyDef>>).map((d) => [d.name, { who: whoOf(d), moves: d.pattern.actions.map((a) => a.name).filter((n) => SOMEBODY.test(n)) }] as const));
  KINDS.set(g, all);
  return all;
}

/**
 * What "it" is where it is no thing: its Fright, its panic, or a mark on it. Regression (played by finger, 2026-12-23): the
 * Site Security's words said "Your scares and your noise raise he" and "When he reaches what the thing breaks at".
 */
const OTHER = /\b(?:adds to|cashes|fill|for|half of|none of|puts?|raises?|takes?) it\b|\bwhen it reaches what\b/gi;
/** The words "it" is told after when something is done to it. Regression (a player, 2026-12-28): the Doorman's words said "your dares and your cards all count he that way". */
const DONE_TO = /\b(aim|around|at|behind|calms?|catch|catches|counts?|frightens?|from|gives?|hits?|holds?|hugging|in|keeps?|leaves?|makes?|on|past|reaches|runs?|shuts?|stops?|to|with|you cage) it\b/gi;

/**
 * A line about the thing of this name, said of who it is. The names of its moves stay as they are, and so
 * does a sentence that already speaks of him: it is his own.
 */
export function asWho(g: Game, name: string, line: string): string {
  const kind = kindsOf(g).get(name.replace(/ \d+$/, ""));
  if (kind === undefined || kind.who === "it") return line;
  const w = FORMS[kind.who];
  const kept: string[] = [];
  const aside = (m: string): string => `\u0000${kept.push(m) - 1}\u0000`;
  const cap = (was: string, now: string): string => (was.startsWith("I") ? `${now[0]!.toUpperCase()}${now.slice(1)}` : now);
  const say = (s: string): string =>
    /\b(?:he|him|his|she|her)\b/i.test(s)
      ? s
      : s
          .replace(OTHER, aside)
          .replace(DONE_TO, (_, before: string) => `${before} ${w.him}`)
          .replace(/\bitself\b/g, w.himself)
          .replace(/\bits\b/gi, (m) => cap(m, w.his))
          .replace(/\bit\b/gi, (m) => cap(m, w.he));
  const bare = kind.moves.reduce((l, move) => l.replaceAll(move, aside), line);
  return bare.split(/(?<=[.!?]) /).map(say).join(" ").replace(/\u0000(\d+)\u0000/g, (_, n: string) => kept[Number(n)]!);
}
