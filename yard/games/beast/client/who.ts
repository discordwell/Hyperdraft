// Who a thing is in the page's own lines (a first-time player, 2026-12-22): the Site Security's hover said "he cuts 3 of
// your bars", then "at 14 it runs into the cage" and "Its moves". The page's lines are written of an "it"; here they are
// said of him where the thing's own words call it "he", and of her for O-5, who has no words of her own.

import type { EnemyDef } from "../../../packages/core/src/index.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";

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

/** Each kind by its name: who it is, and those of its moves named with one of these words (Wipe It Clean, Hold Him), which stay as they are. */
const BY_NAME = new Map(
  Object.values(game.content.enemies as Readonly<Record<string, EnemyDef>>).map((d) => [d.name, { who: whoOf(d), moves: d.pattern.actions.map((a) => a.name).filter((n) => SOMEBODY.test(n)) }] as const),
);

const kindOf = (name: string) => BY_NAME.get(name.replace(/ \d+$/, ""));

/** Who a thing on the board is, by the name it stands under: "Site Security", or "Site Security 2" beside another. */
export const whoIs = (name: string): Who => kindOf(name)?.who ?? "it";

/**
 * What "it" is where it is no thing: its Fright, its panic, or a mark on it. Regression (played by finger, 2026-12-23): the
 * Site Security's words said "Your scares and your noise raise he" and "When he reaches what the thing breaks at".
 */
const OTHER = /\b(?:adds to|cashes|fill|for|half of|none of|puts?|raises?|takes?) it\b|\bwhen it reaches what\b/gi;
/** The words "it" is told after when something is done to it. */
const DONE_TO = /\b(aim|around|at|behind|calms?|catch|catches|frightens?|from|gives?|hits?|holds?|hugging|in|keeps?|leaves?|makes?|on|past|reaches|runs?|shuts?|stops?|to|with|you cage) it\b/gi;

/**
 * A line of the page's about the thing of this name, said of who it is. The names of its moves stay as they are, and so
 * does a sentence that already speaks of him: it is his own.
 */
export function asWho(name: string, line: string): string {
  const kind = kindOf(name);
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

/** A hover's words about the thing of this name, said of who it is. */
export const tipOf = (name: string, tip: TipWords): TipWords => ({ ...tip, title: asWho(name, tip.title), line: asWho(name, tip.line) });
