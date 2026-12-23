// The first answer: turn by turn, two players side by side, from the rows that runs.ts has written.
//
//   node turns.ts DIR TWO-looks FAIR-looks

import { readdirSync, readFileSync } from "node:fs";
import { columns, f1, f2, mean, pmBy, share } from "./count.ts";
import type { FightRow, RunRow } from "./runs.ts";
import type { TurnRow } from "./ledger.ts";

export const read = <T>(dir: string, what: string, who: string): T[] => readdirSync(dir).filter((f) => f.startsWith(`${what}-${who}.`)).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as T));
type Row = TurnRow & { readonly seed: number; readonly nth: number; readonly act: number; readonly tier: string; readonly case: string };

export function sheet(dir: string, whos: readonly string[]): string {
  const out: string[][] = [["", "fights", "turns a fight", "acts a turn", "acts a fight", "by itself a turn", "idle a turn", "their acts a fight", "denied", "held", "dead", "other", "blood a fight"]];
  for (const who of whos) {
    const fights = read<FightRow>(dir, "fights", who), turns = read<Row>(dir, "turns", who), runs = read<RunRow>(dir, "runs", who);
    const by = new Map<string, Row[]>();
    for (const t of turns) by.set(`${t.seed}/${t.nth}`, [...(by.get(`${t.seed}/${t.nth}`) ?? []), t]);
    out.push([`${who}: won ${share(runs.filter((r) => r.won).length, runs.length)}`]);
    const line = (name: string, of: readonly FightRow[]): void => {
      if (of.length === 0) return;
      const ts = of.flatMap((f) => by.get(`${f.seed}/${f.nth}`) ?? []), meant = ts.reduce((n, t) => n + t.foes.meant, 0), cut = (k: "held" | "dead" | "other"): number => ts.reduce((n, t) => n + t.foes.denied[k], 0);
      const pm = (xs: readonly number[]): string => pmBy(xs, of.map((f) => f.seed));
      const pct = (n: number): string => `${Math.round((100 * n) / Math.max(1, meant))}%`;
      out.push([`  ${name}`, `${of.length}`, pm(of.map((f) => f.turns)), f1(mean(ts.map((t) => t.done))), pm(of.map((f) => f.acts)), f1(mean(ts.map((t) => t.self))), f2(mean(ts.map((t) => t.idle))), pm(of.map((f) => f.theirs)), pct(cut("held") + cut("dead") + cut("other")), pct(cut("held")), pct(cut("dead")), pct(cut("other")), pm(of.map((f) => f.from - f.to))]);
    };
    for (const act of [1, 2, 3]) for (const tier of ["fight", "hard", "boss"]) line(`act ${act} ${tier}`, fights.filter((f) => f.act === act && f.tier === tier));
    line("all", fights);
    const wrong = fights.reduce((n, f) => n + f.wrong, 0);
    if (wrong > 0) out.push([`  ${wrong} steps or rows of these are not true: the tool is at fault`]);
  }
  return columns(out);
}
if (import.meta.main) console.log(sheet(process.argv[2] as string, process.argv.slice(3)));
