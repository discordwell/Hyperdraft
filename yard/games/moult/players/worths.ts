// What each card is worth, in health a fight. Fights are taken out of whole runs, and each is played again with the card
// added to the deck and nothing else changed: added, because that is what a reward page asks, take it or go without. The
// decks are the ones of a player with no plan, and those of the way or ways the card serves.
//
//   node games/moult/players/worths.ts play --seeds 1-40 --minutes 8 [--cards rope,eat] > worths.jsonl
//       [--shell stag]                                              in a boss's shell (deals/)
//   node games/moult/players/worths.ts read worths.jsonl [...]      a table, best first
//   node games/moult/players/worths.ts keep worths.jsonl [...]      the CARDS of measured.ts, to be put there

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { actionKey, caseDef, cloneState, createCard, gameForRun, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { leans } from "../content/cards/index.ts";
import { game as pack } from "../content/index.ts";
import { dial } from "./dial.ts";
import { WAYS } from "./measured.ts";
import type { Pilot } from "./run.ts";
import { PILOTS } from "./run.ts";

type Row = { readonly card: string; readonly up: boolean; readonly deck: string; readonly seed: number; readonly id: string; readonly tier: string; readonly d: number; readonly turns: number; readonly died: number };
type Before = { readonly state: GameState; readonly go: Action; readonly id: string; readonly tier: string };

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const NONE = "knows", worn = flag("shell", ""), game = worn === "" ? pack : gameForRun(pack, { tuning: `deal-${worn}` });
/** A fight lost, against one won with nothing left. */
const LOST = 25;
/** The bare fight is played on more deals than the others: every card is set against it. */
const BARE = 4;
const still = (): number => 0;

function key(p: Pilot, s: GameState): string {
  const o = observe(game, s);
  const m = o.screen.view === "encounter" ? p.fight(game, s, o, still) : p.road(game, s, o, still);
  return typeof m === "string" ? m : actionKey(m);
}
const pilot = (name: string): Pilot => ({ fight: PILOTS["hasty"]!().fight, road: PILOTS[name]!().road });

/** The fights a run comes to, from the third on, whole again before each: a run lost early would leave only easy ones. */
function befores(name: string, n: number): Before[] {
  const p = pilot(name), out: Before[] = [];
  let state = newRun(game, { seed: seed(n), difficulty: "hard" }), k = 0;
  for (let i = 0; i < 4000 && state.screen.screen !== "over"; i++) {
    if (state.screen.screen !== "encounter") state.run.hp = state.run.maxHp;
    const { action } = legalAction(game, state, key(p, state) as never)!;
    const went = step(game, state, action);
    if (!went.ok) break;
    if (state.screen.screen !== "encounter" && went.state.screen.screen === "encounter" && ++k > 2) {
      const id = went.state.screen.enc.caseId;
      out.push({ state, go: action, id, tier: caseDef(game.content, id).tier });
    }
    state = went.state;
  }
  return out;
}

function played(b: Before, deal: number, add: { readonly card: string; readonly up: boolean } | null): { readonly hp: number; readonly turns: number } {
  const p = pilot(NONE);
  let state = cloneState({ ...b.state, run: { ...b.state.run, seed: seed(deal) } });
  if (add !== null) createCard(state.run, add.card as never, add.up ? 1 : 0, "run" as never, "start");
  state = (step(game, state, b.go) as { state: GameState }).state;
  let turns = 0;
  while (state.screen.screen === "encounter") {
    turns = state.screen.enc.turn;
    if (turns > 45) return { hp: -LOST, turns };
    state = (step(game, state, legalAction(game, state, key(p, state) as never)!.action) as { state: GameState }).state;
  }
  const lost = state.screen.screen === "over" && (state.screen as { result: string }).result === "lost";
  return { hp: lost ? -LOST : state.run.hp, turns };
}

const all = Object.values(game.content.cards).filter((c) => leans[c.id] !== undefined && c.rarity !== ("starter" as never)).map((c) => c.id as string);

if (mode === "play" && flag("part", "") === "") {
  const n = Number(flag("workers", String(availableParallelism())));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
} else if (mode === "play") {
  dial(game, flag("dial", ""));
  const [part, of] = flag("part", "0/1").split("/").map(Number) as [number, number];
  const [from, to] = flag("seeds", "1-40").split("-").map(Number) as [number, number];
  const until = performance.now() + Number(flag("minutes", "8")) * 60_000;
  const cards = flag("cards", all.join(",")).split(",");
  const ways = Object.keys(WAYS);
  let i = 0;
  for (let n = from; n <= to; n++) for (const deck of [NONE, ...ways, NONE]) {
    if (i++ % of !== part || performance.now() > until) continue;
    const seedOf = n * 100 + (i % 7);
    for (const [k, b] of befores(deck, seedOf).entries()) {
      if (performance.now() > until) break;
      const bare = Array.from({ length: BARE }, (_, d) => played(b, seedOf * 1000 + k * 10 + d, null));
      const hp = bare.reduce((a, x) => a + x.hp, 0) / BARE, turns = bare.reduce((a, x) => a + x.turns, 0) / BARE;
      const some = cards.filter((c) => deck === NONE || (leans[c] as readonly string[]).includes(deck));
      for (const [j, card] of some.entries()) for (const up of [false, true]) {
        // Half of them on each fight, upgraded or not, so that more fights are seen.
        if ((j + k + (up ? 1 : 0)) % 2 === 0 || performance.now() > until) continue;
        try {
          const x = played(b, seedOf * 1000 + k * 10 + 5 + (j % 5), { card, up });
          const row: Row = { card, up, deck, seed: seedOf, id: b.id, tier: b.tier, d: x.hp - hp, turns: x.turns - turns, died: (x.hp < 0 ? 1 : 0) - bare.filter((y) => y.hp < 0).length / BARE };
          process.stdout.write(`${JSON.stringify(row)}\n`);
        } catch (e) { process.stdout.write(`${JSON.stringify({ card, broke: String((e as Error).stack).slice(0, 400) })}\n`); }
      }
    }
  }
} else {
  const lines = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row & { broke?: string }));
  const rows = lines.filter((l) => l.broke === undefined);
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
  const off = (xs: readonly number[]): number => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)) / Math.max(1, xs.length)); };
  const d = (rs: readonly Row[]): number => mean(rs.map((r) => r.d));
  const cards = [...new Set(rows.map((r) => r.card))].map((card) => {
    const rs = rows.filter((r) => r.card === card);
    const bare = rs.filter((r) => r.deck === NONE), own = rs.filter((r) => r.deck !== NONE);
    return { card, rs, plain: d(bare.filter((r) => !r.up)), up: d(bare.filter((r) => r.up)), own: d(own.filter((r) => !r.up)), ownUp: d(own.filter((r) => r.up)), n: bare.length, m: own.length, off: off(bare.filter((r) => !r.up).map((r) => r.d)) };
  }).sort((a, b) => b.plain + b.up - a.plain - a.up);
  const f = (x: number): string => (Number.isNaN(x) ? "-" : (x >= 0 ? "+" : "") + x.toFixed(1));
  if (mode === "keep") for (const c of cards) console.log(`  ${c.card}: [${[c.plain, c.up, c.own, c.ownUp].map((x, i, xs) => (Number.isNaN(x) ? xs[i - 2]! : x).toFixed(1)).join(", ")}],`);
  else {
    console.log("| card | rarity | ways | no plan | upgraded | (+-) | in its way | upgraded | turns | fights |\n|---|---|---|---|---|---|---|---|---|---|");
    for (const c of cards) console.log(`| ${c.card} | ${game.content.cards[c.card as never]?.["rarity"]} | ${leans[c.card]?.join(" ")} | ${f(c.plain)} | ${f(c.up)} | ${c.off.toFixed(1)} | ${f(c.own)} | ${f(c.ownUp)} | ${f(mean(c.rs.map((r) => r.turns)))} | ${c.n}+${c.m} |`);
    console.log(`\n${rows.length} fights.`);
  }
  for (const b of lines.filter((l) => l.broke !== undefined).slice(0, 5)) console.error(b.card, b.broke);
}
