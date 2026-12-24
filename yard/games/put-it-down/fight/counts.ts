// What the keys of a way have made in this fight, and what the keys that count it are worth now: a sign and its number under the piano (board.tsx `Counts`),
// and the words for whoever points at it. A count is shown from the first turn on where a key of the deck counts it, and nowhere else.

import { words } from "../content/words.ts";
import type { Count, Fight } from "./beam.ts";
import { cardOf, countsOf } from "./door.ts";

/** `glyph`: ../client/glyphs.tsx. */
const SAYS: Readonly<Record<Count, { readonly glyph: string; readonly title: string; readonly line: string }>> = {
  swing: { glyph: "rock", title: "Swings", line: "How often you threw them the other way than the time before." },
  crate: { glyph: "crate", title: "Crates that fell", line: "How many crates went off an end of the piano." },
  music: { glyph: "note", title: "Music", line: "How often there was music." },
  rung: { glyph: "crack", title: "Rungs your keys broke", line: "Those that broke under a weight do not count." },
};
export type Counted = { readonly what: Count; readonly n: number; readonly glyph: string; readonly title: string; readonly line: string };

export function countedIn(f: Fight): readonly Counted[] {
  return (Object.keys(SAYS) as Count[]).flatMap((what) => {
    const ids = new Map(f.cards.filter((c) => countsOf(f, c.uid).includes(what)).map((c) => [`${c.id}+${c.level}`, c.uid]));
    if (ids.size === 0) return [];
    const n = f.made[what], { glyph, title, line } = SAYS[what];
    return [{ what, n, glyph, title: `${title}: ${n}`, line: `${line} ${[...ids.values()].map((uid) => ((c, [once, each]) => `${words.name(c.id)}${"+".repeat(c.level)} ${once} and ${each} for each: ${once + each * n} now.`)(cardOf(f, uid), paysOf(f, uid))).join(" ")}` }];
  });
}
/** What a key gives once, and for each it counts. */
function paysOf(f: Fight, uid: string): readonly [once: number, each: number] {
  const { id, level } = cardOf(f, uid);
  for (const u of words.face(id, level).does as readonly { readonly v: string; readonly n: number; readonly each?: number; readonly more?: number }[]) {
    if (u.each !== undefined) return [u.n, u.each];
    if (u.v === "tune") return [u.n, u.more!];
    if (u.v === "worn") return [u.n, u.n];
  }
  return [0, 0];
}
