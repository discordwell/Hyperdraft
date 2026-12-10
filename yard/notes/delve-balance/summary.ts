// The tables of his-runs.md, from the accounts extract.ts and bot-seeds.ts wrote (account.ts's JSON).
//
//   node notes/delve-balance/summary.ts <his accounts dir> [<bot accounts dir> <label> ...]
//
// Prints Markdown: the runs; each run's fights; hidden intent and lights by place; the cards he laid and never laid;
// the forge and the ore he carried; the card rewards; his time and his looks by the decision they came before; and for
// each bot label, its runs on his seeds beside his, fight by fight.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { FightRec, WorkRec } from "./account.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the accounts are JSON

const [hisDir, ...rest] = process.argv.slice(2);
const bots: { dir: string; label: string }[] = [];
for (let i = 0; i + 1 < rest.length; i += 2) bots.push({ dir: rest[i]!, label: rest[i + 1]! });

const load = (dir: string, suffix: (f: string) => boolean): Any[] =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".json") && suffix(f))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
const his = load(hisDir!, (f) => f.split(".").length === 2).sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
const runNo = new Map<string, number>(his.map((r, i) => [r.id, i + 1]));
const TIER = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const PLACE = ["", "Fell", "Salt", "Hall"];
const oreText = (o: Record<string, number>): string =>
  Object.entries(o)
    .filter(([, n]) => n > 0)
    .map(([m, n]) => `${n} ${TIER[Number(m)] ?? m}`)
    .join(", ") || "none";
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s.length % 2 === 1 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
const lostOf = (f: FightRec): number => sum(f.works.map((w) => w.parsedLoss));
const topSources = (f: FightRec): string => {
  const by: Record<string, number> = {};
  for (const w of f.works) for (const [k, v] of Object.entries(w.hp)) by[k] = (by[k] ?? 0) + v;
  return (
    Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k.replace("snap:", "snaps of ")} ${v}`)
      .join(", ") || "-"
  );
};
const out: string[] = [];
const p = (s = "") => out.push(s);

// ---- the runs --------------------------------------------------------------------------------------------------------
p("## Runs");
p("");
p("| Run | Seed | Result | Fights won | Where it ended | Works | His time | Median s a Work | HP lost in fights | To snaps | Walls took |");
p("|---|---|---|---|---|---|---|---|---|---|---|");
for (const r of his) {
  const fs: FightRec[] = r.fights;
  const works: WorkRec[] = fs.flatMap((f) => f.works);
  const last = fs.at(-1)!;
  const secs = sum(works.map((w) => w.ms)) / 1000 + sum(fs.flatMap((f) => f.after.map((x) => x.ms))) / 1000;
  const snaps = sum(works.flatMap((w) => Object.entries(w.hp).filter(([k]) => k.startsWith("snap:")).map(([, v]) => v)));
  p(`| ${runNo.get(r.id)} | ${r.seed} | ${r.result} | ${fs.filter((f) => f.result === "won").length} | ${last.name} (act ${last.act}, ${last.result}) | ${works.length} | ${(secs / 60).toFixed(0)} min | ${median(works.map((w) => w.ms / 1000)).toFixed(0)} | ${sum(fs.map(lostOf))} | ${snaps} | ${sum(works.map((w) => w.walls))} |`);
}
p("");

// ---- each run's fights -----------------------------------------------------------------------------------------------
for (const r of his) {
  p(`### Run ${runNo.get(r.id)}: seed ${r.seed}, ${r.result}`);
  p("");
  p("| # | Fight | Kind | Works | HP | Lost to | Walls took | Dug | Rang | Heard | Woke | Lights | Hidden foe-turns | After: forge, card |");
  p("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const f of r.fights as FightRec[]) {
    const ws = f.works;
    const woke = ws.flatMap((w) => w.arrived).length;
    const lights = ws.filter((w) => w.light).length;
    const hid = sum(ws.map((w) => w.hidden));
    const foeTurns = sum(ws.map((w) => w.foesN));
    const forge = f.after.filter((x) => x.kind === "forge").map((x) => x.what.replace(/^Forge /, "").replace(/, for .*$/, ""));
    const card = f.after.find((x) => x.kind === "take" || x.kind === "skip");
    p(`| ${f.i} | ${f.name} | ${f.kind} | ${ws.length} | ${f.hpStart}→${f.hpEnd} | ${topSources(f)} | ${sum(ws.map((w) => w.walls))} | ${sum(ws.map((w) => w.dug))} | ${sum(ws.map((w) => w.rang))} | ${sum(ws.map((w) => w.heard))} | ${woke} | ${lights}/${ws.length} | ${hid}/${foeTurns} | ${[...forge, card === undefined ? null : card.what.replace(/^Take /, "took ").replace("Skip the card", "skipped")].filter(Boolean).join("; ")} |`);
  }
  p(`Ore carried at the end: ${oreText(r.finalOre)}.`);
  p("");
}

// ---- hidden intent and lights by place -------------------------------------------------------------------------------
p("## Hidden intent and lights, by place (his runs)");
p("");
p("| Place | Works | Foe-turns | Hidden | Share hidden | HP lost | HP lost to hidden foes | Walls took from hidden foes | Works with a light standing or laid | Lampstones laid |");
p("|---|---|---|---|---|---|---|---|---|---|");
for (const act of [1, 2, 3]) {
  const ws: WorkRec[] = his.flatMap((r) => (r.fights as FightRec[]).filter((f) => f.act === act).flatMap((f) => f.works));
  const ft = sum(ws.map((w) => w.foesN));
  const hid = sum(ws.map((w) => w.hidden));
  const lamps = ws.filter((w) => w.row.some((l) => l.card === "Lampstone")).length;
  p(`| ${PLACE[act]} | ${ws.length} | ${ft} | ${hid} | ${ft === 0 ? "-" : `${Math.round((100 * hid) / ft)}%`} | ${sum(ws.map((w) => w.parsedLoss))} | ${sum(ws.map((w) => w.hiddenLoss))} | ${sum(ws.map((w) => w.hiddenWalls))} | ${ws.filter((w) => w.light).length} | ${lamps} |`);
}
p("");

// ---- cards laid ------------------------------------------------------------------------------------------------------
p("## Cards laid, by run (each card laid once in a Work counts one)");
p("");
const cards = new Set<string>();
const laid = his.map((r) => {
  const m: Record<string, number> = {};
  for (const w of (r.fights as FightRec[]).flatMap((f) => f.works))
    for (const l of w.row) {
      m[l.card] = (m[l.card] ?? 0) + 1;
      cards.add(l.card);
    }
  return m;
});
const held = his.map((r) => {
  const m: Record<string, number> = {};
  for (const c of r.finalDeck as string[]) {
    const k = c.replace(/\(.*\)$/, "");
    m[k] = (m[k] ?? 0) + 1;
    cards.add(k);
  }
  return m;
});
p(`| Card | ${his.map((r) => `Run ${runNo.get(r.id)} laid (held at end)`).join(" | ")} |`);
p(`|---|${his.map(() => "---").join("|")}|`);
for (const c of [...cards].sort()) p(`| ${c} | ${his.map((_, i) => `${laid[i]![c] ?? 0} (${held[i]![c] ?? 0})`).join(" | ")} |`);
p("");

// ---- order: what he laid first, and where the hits stood ------------------------------------------------------------
p("## Row shapes he used (his runs): the most common rows, left to right, slate to roots-metal marks dropped");
p("");
const shapes: Record<string, number> = {};
for (const r of his)
  for (const w of (r.fights as FightRec[]).flatMap((f) => f.works)) {
    const k = [...w.standing.map((x) => `[${x.replace(/\(.\)@\d+.*/, "")}]`), ...[...w.row].sort((a, b) => a.at - b.at).map((l) => l.card)].join(" ");
    shapes[k] = (shapes[k] ?? 0) + 1;
  }
for (const [k, n] of Object.entries(shapes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 12))
  p(`- ${n} times: ${k || "(empty row)"}`);
p("");

// ---- forge and ore ---------------------------------------------------------------------------------------------------
p("## The forge (his runs)");
p("");
p("| Run | Raises | Raises by card | Offers he saw and left | Ore carried at each act's end | At the run's end |");
p("|---|---|---|---|---|---|");
for (const r of his) {
  const fs = r.fights as FightRec[];
  const raises = fs.flatMap((f) => f.after.filter((x) => x.kind === "forge").map((x) => x.what.replace(/^Forge /, "").replace(/ to .*$/, "")));
  const byCard: Record<string, number> = {};
  for (const c of raises) byCard[c] = (byCard[c] ?? 0) + 1;
  // Offers seen on reward screens: each distinct forge offer name seen at least once and never taken.
  const seen = new Set<string>();
  for (const f of fs) for (const x of f.after) for (const o of x.options) if (o.startsWith("Forge ")) seen.add(o.replace(/^Forge /, "").replace(/ to .*$/, ""));
  const left = [...seen].filter((c) => !(c in byCard));
  const actEnds = [1, 2, 3]
    .map((a) => {
      const next = fs.find((f) => f.act === a + 1);
      return next === undefined ? null : `act ${a}: ${oreText(next.oreAtStart)}`;
    })
    .filter(Boolean)
    .join("; ");
  p(`| ${runNo.get(r.id)} | ${raises.length} | ${Object.entries(byCard).map(([k, v]) => `${k} ${v}`).join(", ")} | ${left.join(", ") || "-"} | ${actEnds || "-"} | ${oreText(r.finalOre)} |`);
}
p("");

// ---- card rewards ----------------------------------------------------------------------------------------------------
p("## Card rewards (his runs): times offered, times taken");
p("");
const offered: Record<string, number> = {};
const taken: Record<string, number> = {};
let skips = 0;
let screens = 0;
for (const r of his)
  for (const f of r.fights as FightRec[]) {
    const pick = f.after.find((x) => x.kind === "take" || x.kind === "skip");
    if (pick === undefined) continue;
    screens++;
    for (const o of pick.options) if (o.startsWith("Take ")) offered[o.slice(5)] = (offered[o.slice(5)] ?? 0) + 1;
    if (pick.kind === "skip") skips++;
    else taken[pick.what.slice(5)] = (taken[pick.what.slice(5)] ?? 0) + 1;
  }
p(`${screens} card screens; skipped ${skips}.`);
p("");
p("| Card | Offered | Taken |");
p("|---|---|---|");
for (const [c, n] of Object.entries(offered).sort((a, b) => b[1] - a[1])) p(`| ${c} | ${n} | ${taken[c] ?? 0} |`);
p("");

// ---- time and looks --------------------------------------------------------------------------------------------------
p("## His time and his looks");
p("");
p("| Run | Works | Lays | Lifts | Lifts per Work | Median s a Work | Slowest Work | Block tips | Block tips before a lay / lift / Work / other |");
p("|---|---|---|---|---|---|---|---|---|");
for (const r of his) {
  const fs = r.fights as FightRec[];
  const ws = fs.flatMap((f) => f.works.map((w) => ({ w, f })));
  const slow = [...ws].sort((a, b) => b.w.ms - a.w.ms)[0];
  const looks = r.looks as Record<string, Record<string, number>>;
  const bt = (k: string) => looks[k]?.["tip:Block #"] ?? 0;
  const total = sum(Object.values(looks).map((m) => m["tip:Block #"] ?? 0));
  const other = total - bt("lay") - bt("lift") - bt("work");
  p(`| ${runNo.get(r.id)} | ${ws.length} | ${sum(ws.map((x) => x.w.lays))} | ${sum(ws.map((x) => x.w.lifts))} | ${(sum(ws.map((x) => x.w.lifts)) / Math.max(1, ws.length)).toFixed(1)} | ${median(ws.map((x) => x.w.ms / 1000)).toFixed(0)} | ${slow === undefined ? "-" : `${(slow.w.ms / 1000).toFixed(0)} s, ${slow.f.name} W${slow.w.turn}`} | ${total} | ${bt("lay")} / ${bt("lift")} / ${bt("work")} / ${other} |`);
}
p("");
const allLooks: Record<string, number> = {};
for (const r of his) for (const m of Object.values(r.looks as Record<string, Record<string, number>>)) for (const [k, v] of Object.entries(m)) allLooks[k] = (allLooks[k] ?? 0) + v;
p(`What he hovered most, all runs: ${Object.entries(allLooks)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15)
  .map(([k, v]) => `${k.replace("tip:", "")} ${v}`)
  .join(", ")}.`);
p("");

// ---- the bots on his seeds -------------------------------------------------------------------------------------------
for (const b of bots) {
  const runs = load(b.dir, (f) => f.includes(`.${b.label}.json`));
  p(`## ${b.label} on his seeds, fight by fight beside his`);
  p("");
  for (const r of his) {
    const br = runs.find((x) => x.his === r.id);
    if (br === undefined) continue;
    p(`### Run ${runNo.get(r.id)} (seed ${r.seed}): he ${r.result} at ${(r.fights as FightRec[]).at(-1)!.name}; ${b.label} ${br.result} at ${(br.fights as FightRec[]).at(-1)!.name}`);
    p("");
    p("| # | His fight | His HP | His Works | Bot's fight | Bot's HP | Bot's Works | Bot's card | Bot's forge |");
    p("|---|---|---|---|---|---|---|---|---|");
    const n = Math.max(r.fights.length, br.fights.length);
    for (let i = 0; i < n; i++) {
        const h: FightRec | undefined = r.fights[i];
        const o: FightRec | undefined = br.fights[i];
        const card = o?.after.find((x) => x.kind === "take" || x.kind === "skip");
        const forge = o?.after.filter((x) => x.kind === "forge").map((x) => x.what.replace(/^Forge /, "").replace(/, for .*$/, "")) ?? [];
        p(`| ${i + 1} | ${h === undefined ? "-" : `${h.name}${h.result === "lost" ? " (lost)" : ""}`} | ${h === undefined ? "-" : `${h.hpStart}→${h.hpEnd}`} | ${h?.works.length ?? "-"} | ${o === undefined ? "-" : `${o.name}${o.result === "lost" ? " (lost)" : ""}`} | ${o === undefined ? "-" : `${o.hpStart}→${o.hpEnd}`} | ${o?.works.length ?? "-"} | ${card === undefined ? "-" : card.what.replace(/^Take /, "took ").replace("Skip the card", "skipped")} | ${forge.join("; ") || "-"} |`);
    }
    p("");
  }
}
console.log(out.join("\n"));
