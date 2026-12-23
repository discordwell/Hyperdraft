// What the answers at the events are worth, and which of them get taken.
//
//   node games/moult/tools/events.ts save --seeds 1-60 [--pilots knows,keen] > states.jsonl    the run before each fight and at each event
//   node games/moult/tools/events.ts play --from states.jsonl [--what limb,might] [--minutes 10] > fights.jsonl
//   node games/moult/tools/events.ts read fights.jsonl          each thing an event can take or give, in health a fight, by act
//   node games/moult/tools/events.ts took --from states.jsonl   every event of the act put before every run that stood at one
//
// `play`: each fight is played as it was met, and once more with the thing and nothing else changed: same deck, same deal,
// same foes, health full. Worth is the health kept with it over the health kept without; a fight lost costs 25 more.
// `took`: answers are chosen by `worthOf` (mechanics/road.ts), as somebody who knows the game would, and by people who
// misjudge each by up to a third. An answer that nearly all or nearly none of them take has the wrong price.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import type { Action, GameState, Json } from "../../../packages/core/src/index.ts";
import { actionKey, cardId, caseDef, cloneState, createCard, deckCards, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { Owed } from "../mechanics/road.ts";
import { eventAt, weighed } from "../mechanics/road.ts";
import { EVENTS } from "../content/events.ts";
import { PILOTS } from "../players/run.ts";
import { QUICK, think } from "../players/think.ts";

type Saved = { readonly at: "fight" | "event"; readonly pilot: string; readonly seed: number; readonly act: number; readonly row: number; readonly id: string; readonly state: GameState; readonly go?: Action; /** Fights the run still came to after this. */ ahead: number };
type Row = { readonly what: string; readonly act: number; readonly tier: string; readonly d: number; readonly died: number; readonly turns: number };

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const say = (x: unknown): void => void process.stdout.write(`${JSON.stringify(x)}\n`);
const still = (n: number): number => 0 % n;
const mixed = (n: number): number => { let t = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); t = Math.imul(t ^ (t >>> 12), 0x297a2d39); return ((t ^ (t >>> 15)) >>> 0) / 2 ** 32; };

/** The road by one of the players, the fights by one that thinks a turn ahead: eight times as fast as `knows`. */
function player(name: string): (s: GameState) => string {
  const road = PILOTS[name]!().road;
  let line: Action[] = [];
  return (s) => {
    const o = observe(game, s);
    if (o.screen.view !== "encounter") return road(game, s, o, still);
    const pending = s.screen.screen === "encounter" && s.screen.enc.pending !== null, next = pending ? undefined : line.shift();
    if (next !== undefined && o.legal.some((l) => l.key === actionKey(next))) return actionKey(next);
    const [first, ...rest] = think(game, publicModel(game, s), QUICK);
    if (!pending) line = rest;
    return actionKey(first!);
  };
}

// ---- the things ------------------------------------------------------------------------------------------------------

type Run = GameState["run"];
const owes = (what: Owed["what"], n: number) => (run: Run): void => {
  const road = run.mech?.[MOULT] as { owed?: readonly Owed[] } | undefined;
  run.mech = { ...run.mech, [MOULT]: { ...road, owed: [...(road?.owed ?? []), { what, n, lasts: 1, from: "" }] } as unknown as Json };
};
const holds = (card: string) => (run: Run): void => void createCard(run, cardId(card), 0, "run", "start" as never);
/** So many cards of the deck upgraded, each a different one, by chance as an event does it. */
const betters = (n: number) => (run: Run, chance: number): void => {
  const able = deckCards(run).filter((c) => c.tier === 0 && game.content.cards[c.card]?.type !== "junk").sort((a, b) => mixed(a.uid * 131 + chance) - mixed(b.uid * 131 + chance));
  for (const c of able.filter((x, i) => able.findIndex((o) => o.card === x.card) === i).slice(0, n)) run.deck[c.uid] = { ...c, tier: 1 };
};
const drafts = (rarity: string) => (run: Run, chance: number): void => {
  const pool = Object.values(game.content.cards).filter((c) => c.rarity === rarity);
  createCard(run, pool[Math.floor(mixed(chance) * pool.length)]!.id, 0, "run", "start" as never);
};
const loses = (card: string) => (run: Run): void => { const c = deckCards(run).find((x) => x.card === cardId(card) && x.tier === 0); if (c !== undefined) delete run.deck[c.uid]; };
const THINGS: Readonly<Record<string, (run: Run, chance: number) => void>> = {
  "wears -6": owes("wears", -6), "wears -10": owes("wears", -10), "wears 6": owes("wears", 6), "wears 12": owes("wears", 12),
  "limb 1": owes("limb", 1), "limb 2": owes("limb", 2), "holds -8": owes("holds", -8), "holds 6": owes("holds", 6), "holds 12": owes("holds", 12),
  "might 1": owes("might", 1), "might 2": owes("might", 2), "stands 8": owes("stands", 8), "stands 15": owes("stands", 15), "stands 25": owes("stands", 25),
  "foesMight 1": owes("foesMight", 1), "foesCracked 2": owes("foesCracked", 2), "foesLeaking 3": owes("foesLeaking", 3), "foesWear 8": owes("foesWear", 8),
  "curse grit_in": holds("grit_in"), "curse grub_in": holds("grub_in"), "better 1": betters(1), "better 2": betters(2), "draft uncommon": drafts("uncommon"), "draft rare": drafts("rare"),
  "without cut": loses("cut"), "without eyes": loses("eyes"),
};

// ---- played ----------------------------------------------------------------------------------------------------------

function saves(name: string, n: number): Saved[] {
  const next = player(name), out: Saved[] = [];
  let state = newRun(game, { seed: seed(n), difficulty: "hard" });
  for (let k = 0; k < 5000 && state.screen.screen !== "over"; k++) {
    // Everybody comes to the end of the road here: what stands in Act 3 is wanted too.
    if (state.screen.screen === "encounter") state.run.hp = Math.max(state.run.hp, Math.ceil(state.run.maxHp / 2));
    const key = next(state), went = step(game, state, legalAction(game, state, key as never)!.action);
    if (!went.ok) break;
    const base = { pilot: name, seed: n, act: state.run.act, row: state.run.day, ahead: 0 };
    const here = state.screen.screen === "encounter" ? null : eventAt(game, state);
    if (here !== null) out.push({ ...base, at: "event", id: here.id, state });
    if (state.screen.screen !== "encounter" && went.state.screen.screen === "encounter") {
      for (const o of out) o.ahead++;
      out.push({ ...base, at: "fight", id: went.state.screen.enc.caseId, state, go: legalAction(game, state, key as never)!.action });
    }
    if (went.state.screen.screen === "encounter" && went.state.screen.enc.turn > 60) break;
    state = went.state;
  }
  return out;
}

function fight(b: Saved, deal: number, thing: ((run: Run, chance: number) => void) | null): { readonly hp: number; readonly turns: number } {
  const next = player(b.pilot);
  let state = cloneState({ ...b.state, run: { ...b.state.run, seed: seed(deal) } }), turns = 0;
  state.run.hp = state.run.maxHp;
  thing?.(state.run, deal);
  const begun = step(game, state, b.go!);
  if (!begun.ok) throw new Error("the fight does not begin");
  state = begun.state;
  while (state.screen.screen === "encounter" && turns < 60) {
    turns = state.screen.enc.turn;
    const went = step(game, state, legalAction(game, state, next(state) as never)!.action);
    if (!went.ok) throw new Error("refused");
    state = went.state;
  }
  const lost = turns >= 60 || (state.screen.screen === "over" && (state.screen as { result: string }).result === "lost");
  return { hp: lost ? -25 : state.run.hp, turns };
}

const lines = <T>(file: string): T[] => readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as T);
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const sure = (xs: readonly number[]): number => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)) / Math.max(1, xs.length)); };

if ((mode === "save" || mode === "play") && flag("part", "") === "") {
  const n = Number(flag("workers", String(availableParallelism())));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), mode, ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
} else if (mode === "save") {
  const [part, of] = flag("part", "0/1").split("/").map(Number) as [number, number], [from, to] = flag("seeds", "1-40").split("-").map(Number) as [number, number];
  let i = 0;
  for (let n = from; n <= to; n++) for (const pilot of flag("pilots", "knows,keen").split(",")) if (i++ % of === part) for (const s of saves(pilot, n)) say(s);
} else if (mode === "play") {
  const [part, of] = flag("part", "0/1").split("/").map(Number) as [number, number], what = flag("what", Object.keys(THINGS).join(",")).split(",");
  const until = performance.now() + Number(flag("minutes", "10")) * 60_000, from = Number(flag("from-line", "0"));
  // Fights in an order by chance, so that wherever the clock stops it, each act and each tier has its share.
  const all = lines<Saved>(flag("from", "")).filter((s) => s.at === "fight" && s.row > 1).map((s, i) => ({ s, i })).sort((a, b) => mixed(a.i + 7) - mixed(b.i + 7)).slice(from);
  for (const [k, { s, i }] of all.entries()) {
    if (k % of !== part) continue;
    if (performance.now() > until) break;
    const deal = 100_000 + i, plain = fight(s, deal, null), { tier } = caseDef(game.content, s.id as never);
    for (const w of what) {
      const has = fight(s, deal, THINGS[w]!);
      say({ what: w, act: s.act, tier, d: has.hp - plain.hp, died: (has.hp < 0 ? 1 : 0) - (plain.hp < 0 ? 1 : 0), turns: has.turns - plain.turns } satisfies Row);
    }
  }
} else if (mode === "read") {
  const rows = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => lines<Row>(f)), f = (n: number): string => `${n >= 0 ? "+" : ""}${n.toFixed(1)}`;
  console.log("| thing | health a fight | Act 1 | Act 2 | Act 3 | normal | hard | boss | deaths in 100 | turns | fights |\n|---|---|---|---|---|---|---|---|---|---|---|");
  for (const what of Object.keys(THINGS)) {
    const rs = rows.filter((r) => r.what === what), by = (keep: (r: Row) => boolean): string => { const d = rs.filter(keep).map((r) => r.d); return `${f(mean(d))} (${sure(d).toFixed(1)})`; };
    if (rs.length > 0) console.log(`| ${what} | ${by(() => true)} | ${[1, 2, 3].map((a) => by((r) => r.act === a)).join(" | ")} | ${["normal", "elite", "boss"].map((t) => by((r) => r.tier === t)).join(" | ")} | ${f(100 * mean(rs.map((r) => r.died)))} | ${f(mean(rs.map((r) => r.turns)))} | ${rs.length} |`);
  }
} else if (mode === "took") {
  const states = lines<Saved>(flag("from", "")).filter((x) => x.at === "event"), JUDGES = 12, out: string[] = [];
  let bad = 0;
  console.log("| event | answer | can | knows | others | worth | half of them |\n|---|---|---|---|---|---|---|");
  for (const def of EVENTS) {
    const at = states.filter((x) => x.act === def.act), knows = [...def.choices.map(() => 0), 0], others = [...def.choices.map(() => 0), 0], can = def.choices.map(() => 0), worths = def.choices.map((): number[] => []);
    for (const [i, x] of at.entries()) {
      const ws = weighed(game, x.state, def);
      ws.forEach((w, k) => { if (w !== null) { can[k]!++; worths[k]!.push(w); } });
      const best = (judge: (w: number, k: number) => number): number => { let b = def.choices.length, v = 0; ws.forEach((w, k) => { const j = w === null ? -1 : judge(w, k); if (j > v) { v = j; b = k; } }); return b; };
      knows[best((w) => w)]!++;
      // Each judges each answer on their own: off by 6 health either way, about.
      for (let j = 0; j < JUDGES; j++) others[best((w, k) => w + 6 * Math.sqrt(-2 * Math.log(mixed(i * 977 + j * 31 + k * 7 + 1) || 1e-9)) * Math.cos(2 * Math.PI * mixed(i * 733 + j * 57 + k * 13 + 2)))]!++;
    }
    const pc = (n: number, of: number): string => `${Math.round((100 * n) / Math.max(1, of))}`;
    [...def.choices.map((c) => c.label), `(${def.leave})`].forEach((label, k) => {
      const share = others[k]! / (at.length * JUDGES), leave = k === def.choices.length, wrong = share > 0.75 || (!leave && share < 0.1);
      if (wrong) bad++;
      const half = worths[k]?.sort((a, b) => a - b);
      out.push(`| ${k === 0 ? `${def.act} ${def.id}` : ""} | ${label}${wrong ? " **!**" : ""} | ${leave ? "" : pc(can[k]!, at.length)} | ${pc(knows[k]!, at.length)} | ${pc(others[k]!, at.length * JUDGES)} | ${leave ? "" : mean(half!).toFixed(1)} | ${leave || half!.length === 0 ? "" : `${half![Math.floor(half!.length * 0.25)]!.toFixed(0)} to ${half![Math.floor(half!.length * 0.75)]!.toFixed(0)}`} |`);
    });
  }
  console.log(out.join("\n"));
  console.log(`\n${bad} answers that nearly everybody or nearly nobody takes (more than 75 or less than 10 in 100), of ${EVENTS.reduce((n, d) => n + d.choices.length, 0)}, over ${states.length} runs as they stood at an event`);
}
