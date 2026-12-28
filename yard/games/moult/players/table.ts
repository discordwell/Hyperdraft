// The table the balance is held by: whole runs on Hard by each player of run.ts, and what they come to.
//
//   node games/moult/players/table.ts play --pilots knows,keen,blind --seeds 1-60 --minutes 2 > runs.jsonl
//   node games/moult/players/table.ts read runs.jsonl more.jsonl
//
// `--shell stag`: in that boss's shell (deals/). `--regular`: on Regular. `--starts knows`: beside the runs, how each of that player's stood as an act began, for acts.ts `play`.
//
// Each act has its own part: of the runs that began it, how many came through, and with what they had then. `play` stops at its time, and a run at the end of the act `--to` names and gives what it has. Files from several machines read as one.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { gameForRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { dial } from "./dial.ts";
import { WAYS } from "./measured.ts";
import type { Way } from "./measured.ts";
import type { Fought, Ran } from "./run.ts";
import { PILOTS, run } from "./run.ts";

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };

if (mode === "play") {
  dial(game, flag("dial", ""));
  const pilots = flag("pilots", "knows,keen,blind").split(",");
  const [from, to] = flag("seeds", "1-40").split("-").map(Number) as [number, number];
  const minutes = Number(flag("minutes", "3"));
  const part = flag("part", ""), shell = flag("shell", ""), plays = shell === "" ? game : gameForRun(game, { tuning: `deal-${shell}` });
  if (part !== "") {
    const [k, n] = part.split("/").map(Number) as [number, number];
    const until = performance.now() + minutes * 60_000;
    let i = 0;
    for (let s = from; s <= to; s++) for (const p of pilots) if (i++ % n === k && performance.now() < until) {
      try { process.stdout.write(`${JSON.stringify(run(p, s, plays, undefined, Number(flag("to", "3")), (state) => { if (flag("starts", "") === p) process.stdout.write(`${JSON.stringify({ seed: s, act: state.run.act, state })}\n`); }, argv.includes("--regular") ? "regular" : "hard"))}\n`); } catch (e) { process.stdout.write(`${JSON.stringify({ pilot: p, seed: s, broke: String((e as Error).stack).slice(0, 700) })}\n`); }
    }
  } else {
    const n = Number(flag("workers", String(availableParallelism())));
    await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
  }
} else {
  const lines = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { const r = JSON.parse(l) as Ran & { broke?: string }; return r.pilot === undefined ? [] : [r]; } catch { return []; } }));
  const broke = lines.filter((l) => l.broke !== undefined);
  const runs = lines.filter((l) => l.broke === undefined) as Ran[];
  const pct = (n: number, of: number): string => (of === 0 ? "-" : `${Math.round((100 * n) / of)}%`);
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const at = (xs: readonly number[], q: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))] ?? 0;
  const out: string[] = [];
  const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): void => { out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`), ""); };
  const names = [...new Set(runs.map((r) => r.pilot))].sort((a, b) => Object.keys(PILOTS).indexOf(a) - Object.keys(PILOTS).indexOf(b));
  const acts = Math.max(1, ...Object.values(game.content.cases).filter((c) => c.tier === "boss").map((c) => c.act));
  const past = (r: Ran, act: number): boolean => r.act > act || r.won;
  const boss = (r: Ran): boolean => (game.content.cases[r.by as never] as { tier: string } | undefined)?.tier === "boss";

  out.push(`Measured on Hard, ${runs.length} runs. A run is won at the end of act ${acts}, the last there is now.${broke.length > 0 ? ` ${broke.length} runs broke: ${broke[0]!.broke!.split("\n").slice(0, 3).join(" ").replaceAll("|", "/")}` : ""}`, "");
  table(["player", "runs", ...Array.from({ length: acts }, (_, a) => `through act ${a + 1}`), "stuck"], names.map((p) => {
    const rs = runs.filter((r) => r.pilot === p);
    return [p, rs.length, ...Array.from({ length: acts }, (_, a) => `**${pct(rs.filter((r) => past(r, a + 1)).length, rs.length)}**`), rs.filter((r) => r.stuck !== null).map((r) => r.stuck).slice(0, 2).join(", ") || 0];
  }));

  for (let act = 1; act <= acts; act++) {
  // The act alone: who began it, with the cards and relics held as it ended.
  const all = runs.filter((r) => r.act >= act).map((r): Ran => {
    const won = past(r, act), end = r.ends[act - 1] ?? r;
    return { ...r, won, by: won ? null : r.by, stuck: won ? null : r.stuck, hp: end.hp, deck: end.deck, relics: end.relics, fights: r.fights.filter((f) => f.act === act), offers: r.offers.filter((o) => o.act <= act) };
  });
  if (all.length === 0) continue;
  const of = (p: string): Ran[] => all.filter((r) => r.pilot === p);
  out.push(`# Act ${act}`, "", "## How far each gets", "");
  const lost = (rs: readonly Ran[], f: (r: Ran) => boolean): string => pct(rs.filter((r) => !r.won && f(r)).length, rs.length);
  table(["player", "began it", "through it", "lost in fights 1 to 3", "in 4 to the boss", "at the boss", "health after it"], names.map((p) => {
    const rs = of(p);
    return [p, rs.length, `**${pct(rs.filter((r) => r.won).length, rs.length)}**`, lost(rs, (r) => !boss(r) && r.fights.length <= 3), lost(rs, (r) => !boss(r) && r.fights.length > 3), lost(rs, boss), Math.round(mean(rs.filter((r) => r.won).map((r) => r.hp)))];
  }));
  out.push("To whom: " + names.map((p) => { const by = new Map<string, number>(); for (const r of of(p)) if (r.by !== null) by.set(r.by, (by.get(r.by) ?? 0) + 1); return `**${p}** ${[...by].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k.slice(3)} ${n}`).join(", ") || "nobody"}`; }).join("; ") + ".", "");

  out.push("## Each fight", "", "Health lost is of those who came through; a lost fight counts all she had.", "");
  const main = ["knows", "keen", "blind"].filter((p) => names.includes(p));
  const fought = new Map<string, Map<string, Fought[]>>();
  for (const p of main) for (const r of of(p)) for (const f of r.fights) { const m = fought.get(f.id) ?? new Map<string, Fought[]>(); m.set(p, [...(m.get(p) ?? []), f]); fought.set(f.id, m); }
  const order = Object.keys(game.content.cases);
  table(["fight", "", ...main.flatMap((p) => [`${p}: met`, "died", "lost, half of them", "nine in ten", "turns"]), "moults a fight"], [...fought].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([id, m]) => [id, (game.content.cases[id as never] as { tier: string } | undefined)?.tier ?? "", ...main.flatMap((p) => {
    const fs = m.get(p) ?? [];
    const took = fs.map((f) => f.from - f.to);
    return fs.length === 0 ? ["", "", "", "", ""] : [fs.length, pct(fs.filter((f) => f.to <= 0).length, fs.length), at(took, 0.5), at(took, 0.9), mean(fs.map((f) => f.turns)).toFixed(1)];
  }), mean((m.get("knows") ?? [...m.values()][0]!).map((f) => f.moults.length)).toFixed(1)]));

  out.push("## The moult", "");
  table(["player", "moults a turn", "first on turn", "Shell shed, half of them", "Might each", "with a blow coming", "that turned a quiet foe on her", "blow left after it", "turns ended Soft", "above 20 Shell", "at a full shell"], names.map((p) => {
    const fs = of(p).flatMap((r) => r.fights), ms = fs.flatMap((f) => f.moults), turns = fs.reduce((n, f) => n + f.turns, 0);
    return [p, (ms.length / Math.max(1, turns)).toFixed(2), mean(fs.filter((f) => f.moults.length > 0).map((f) => f.moults[0]!.turn)).toFixed(1), at(ms.map((m) => m.shed), 0.5), mean(ms.map((m) => m.might)).toFixed(1), pct(ms.filter((m) => m.coming > 0).length, ms.length), pct(ms.filter((m) => m.after > m.coming).length, ms.length), Math.round(mean(ms.map((m) => m.after))), pct(fs.reduce((n, f) => n + f.soft, 0), turns), pct(fs.reduce((n, f) => n + (f.high ?? 0), 0), turns), pct(fs.reduce((n, f) => n + f.full, 0), turns)];
  }));

  out.push("## Ways to win", "", "A player told to go one way takes its cards first. A deck is of a way when three cards or more lean to it.", "");
  const leaning = (r: Ran, w: Way): number => r.deck.reduce((n, c) => n + (WAYS[w][c.replace("+", "")] ?? 0), 0);
  const strong = all.filter((r) => !["blind", "dull", "never", "always", "still", "full", "shiny"].includes(r.pilot));
  table(["way", "told to: runs", "came through", "had it by the end", "came through when they had it", "any deck of that way: runs", "came through"], (Object.keys(WAYS) as Way[]).map((w) => {
    const told = of(w), had = told.filter((r) => leaning(r, w) >= 3), any = strong.filter((r) => leaning(r, w) >= 3);
    return [w, told.length, pct(told.filter((r) => r.won).length, told.length), pct(had.length, told.length), pct(had.filter((r) => r.won).length, had.length), any.length, pct(any.filter((r) => r.won).length, any.length)];
  }));

  // ---- cards and relics: with it against passed, by those who play well ----------------------------------------------------------------
  const won = strong.filter((r) => r.won).length / Math.max(1, strong.length);
  const each = (relic: boolean): void => {
    const rows = new Map<string, { offered: number; took: number; had: Ran[]; passed: Ran[] }>();
    for (const r of strong) {
      const mine = relic ? r.relics : r.deck.map((c) => c.replace("+", ""));
      const seen = new Set<string>();
      for (const o of r.offers) if (o.relic === relic) for (const c of o.of) {
        const x = rows.get(c) ?? { offered: 0, took: 0, had: [], passed: [] };
        x.offered++;
        if (o.took === c) x.took++;
        if (!seen.has(c) && !mine.includes(c)) x.passed.push(r);
        seen.add(c);
        rows.set(c, x);
      }
      for (const c of new Set(mine)) { const x = rows.get(c) ?? { offered: 0, took: 0, had: [], passed: [] }; x.had.push(r); rows.set(c, x); }
    }
    const w = (rs: readonly Ran[]): number => rs.filter((r) => r.won).length / Math.max(1, rs.length);
    table([relic ? "relic" : "card", "offered", "taken", "runs with it", "came through", "runs that passed it", "came through", "with less passed", "sure to"], [...rows].filter(([c]) => !["cut", "plate", "crusher", "eyes", "grit_in", "wedge"].includes(c)).map(([c, x]) => {
      const a = w(x.had), b = w(x.passed);
      const se = Math.sqrt((a * (1 - a) + 0.02) / Math.max(1, x.had.length) + (b * (1 - b) + 0.02) / Math.max(1, x.passed.length));
      return { d: a - b, row: [c, x.offered, pct(x.took, x.offered), x.had.length, pct(x.had.filter((r) => r.won).length, x.had.length), x.passed.length, pct(x.passed.filter((r) => r.won).length, x.passed.length), `${Math.round(100 * (a - b))}`, `${Math.round(100 * se)}`] };
    }).sort((p, q) => q.d - p.d).map((x) => x.row));
  };
  out.push("## Cards", "", `Of the ${strong.length} runs by those who play well (${pct(won * 100, 100)} came through). "Sure to" is one standard error: a difference under twice that says nothing.`, "");
  each(false);
  out.push("## Relics", "");
  each(true);
  }
  out.push(`Time: ${Math.round(runs.reduce((n, r) => n + r.ms, 0) / 1000)} seconds of one thread; ${names.map((p) => `${p} ${(mean(runs.filter((r) => r.pilot === p).map((r) => r.ms)) / 1000).toFixed(1)}`).join(", ")} a run.`);
  console.log(out.join("\n"));
}
