// The fourth answer's list: every choice, in a fight and between fights, that was open often enough and that the player
// took, or refused, nearly always. It says nothing yet about whether the choice is right: turned.ts plays the other answer.
//
//   node always.ts DIR WHO [--least 30] [--share 0.95] [--all 1]

import { columns, share } from "./count.ts";
import { flag } from "./build.ts";
import type { FightRow, RunRow } from "./runs.ts";
import { read } from "./turns.ts";

export type Line = { readonly where: string; readonly what: string; readonly open: number; readonly took: number };
/** A choice without what it was made of: a part in general, a stop of a kind. */
const kindly = (k: string): string => (/^(graft|take|home|over|pick|way|buy:part|buy:person|lift|down|arm|yes|choose)\b/.test(k) ? (/^buy:(part|person)/.exec(k)?.[0] ?? (k.split(":")[0] as string)) : k);
export function lines(dir: string, who: string, fine = false): Line[] {
  const at = new Map<string, { open: number; took: number }>();
  const add = (key: string, took: boolean): void => { const x = at.get(key) ?? { open: 0, took: 0 }; x.open++; if (took) x.took++; at.set(key, x); };
  for (const r of read<RunRow>(dir, "runs", who)) for (const c of r.choices) {
    if (c.open.length < 2) continue;
    const open = new Set(c.open.map((k) => (fine ? k : kindly(k))));
    // One kind of thing and nothing else open is no choice of a kind.
    if (open.size < 2) continue;
    for (const k of open) add(`${c.at}|${k}`, k === (fine ? c.took : kindly(c.took)));
  }
  for (const f of read<FightRow>(dir, "fights", who)) for (const [k, x] of Object.entries(f.kinds)) {
    const had = at.get(`a turn of a fight|${k}`) ?? { open: 0, took: 0 };
    at.set(`a turn of a fight|${k}`, { open: had.open + x.open, took: had.took + x.took });
  }
  return [...at].map(([k, x]) => { const [where = "", what = ""] = k.split("|"); return { where, what, ...x }; });
}
if (import.meta.main) {
  const least = Number(flag("least", "30")), most = Number(flag("share", "0.95")), all = lines(process.argv[2] as string, process.argv[3] as string, flag("fine", "") !== "");
  const rows = all.filter((l) => flag("all", "") !== "" || (l.open >= least && (l.took >= most * l.open || l.took <= (1 - most) * l.open))).sort((a, b) => (a.where < b.where ? -1 : a.where > b.where ? 1 : b.took / b.open - a.took / a.open));
  console.log(columns([["where", "what", "taken when open"], ...rows.map((l) => [l.where, l.what, share(l.took, l.open)])]));
}
