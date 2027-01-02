// The least health she can lose on the first two turns of every fight, whatever it costs her otherwise: each fight opened from the decks that runs bring to it (blows.ts `--gather`) or from the
// first ten cards, at full health, on several shuffles, and every way of playing each hand tried, as far as `--tries` goes. So a number here is what nobody could have helped. Told for a
// middling hand and for a poor one (three in four are kinder), in health and as a share of hers.
//
//   node games/only-skating/players/least.ts --doors tools/rules-counts/doors2.jsonl,tools/rules-counts/doors3.jsonl [--regular] [--hands 4] [--decks 6] [--tries 300] [--fight a2-gap] [--part 0/8] [--out rows.jsonl]
//   node games/only-skating/players/least.ts --read rows.jsonl

import { appendFileSync, readFileSync } from "node:fs";
import type { GameState, RunState } from "../../../packages/core/src/index.ts";
import { legalActions, seed, step } from "../../../packages/core/src/index.ts";
import { mix } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { fightOf } from "../test/helpers/fight.ts";
import type { Door } from "./blows.ts";
import { startOn } from "./spots.ts";

const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
type Row = { readonly fight: string; readonly deck: string; readonly max: number; readonly turns: readonly number[] };

const foesHp = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.enemies.reduce((n, e) => n + e.hp, 0) + 1e6 * s.screen.enc.waves.filter((w) => w.came === 0).length : -1);
/** Her hand as it has been played so far: two orders of the same cards that leave the same are one. */
const seen = (s: GameState): string => s.screen.screen !== "encounter" ? "over" : JSON.stringify([s.run.hp, s.screen.enc.player.block, s.screen.enc.player.energy, s.screen.enc.piles.hand.map((h) => h.uid), foesHp(s), (s.screen.enc.mech?.["line"] as { readonly cards?: readonly { readonly uid: number }[] } | undefined)?.cards?.map((c) => c.uid)]);

/** The best end of this turn: the least health lost, and of those the one that leaves them the least. */
export function bestTurn(from: GameState, tries: number): { readonly lost: number; readonly to: GameState } {
  let best: { lost: number; left: number; to: GameState } | null = null, left = tries;
  const had = new Set<string>(), stack = [from];
  while (stack.length > 0 && left > 0) {
    const s = stack.pop()!, key = seen(s);
    if (had.has(key)) continue;
    had.add(key);
    const acts = legalActions(game, s);
    for (const { action } of acts.filter((a) => a.action.t === "endTurn")) {
      const r = step(game, s, action, { events: false });
      if (!r.ok) continue;
      // What a won fight gives back is no part of it.
      const over = r.state.screen.screen !== "encounter", lost = Math.max(0, from.run.hp - (over && r.state.screen.screen !== "over" ? s.run.hp : r.state.run.hp)), leaves = foesHp(r.state);
      if (best === null || lost < best.lost || (lost === best.lost && leaves < best.left)) best = { lost, left: leaves, to: r.state };
    }
    for (const { action } of acts.filter((a) => a.action.t !== "endTurn")) {
      left--;
      const r = step(game, s, action, { events: false });
      if (r.ok && r.state.screen.screen === "encounter") stack.push(r.state);
      // A card that wins the fight as it is played; one she falls by is nobody's best.
      else if (r.ok && r.state.run.hp > 0) {
        const lost = Math.max(0, from.run.hp - s.run.hp);
        if (best === null || lost <= best.lost) best = { lost, left: -1, to: r.state };
      }
    }
  }
  return best ?? { lost: 0, to: from };
}

export function opened(key: string, run: RunState | null, hand: number, difficulty: "regular" | "hard"): GameState {
  const at = seed(mix(hand + 1, 4099) >>> 0);
  if (run === null) { const s = fightOf(game, fight(key), STARTER, { difficulty, act: FIGHTS[key]!.act, seed: at as never }); return { ...s, run: { ...s.run, hp: s.run.maxHp } }; }
  return startOn(game, key, { ...run, seed: at, difficulty, act: FIGHTS[key]!.act, hp: run.maxHp } as RunState);
}

if (!import.meta.main) {
  // Read by another.
} else if (process.argv.includes("--read")) {
  const rows = readFileSync(arg("--read")!, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Row), at = (xs: readonly number[], q: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * q))] ?? 0;
  const told = [...new Set(rows.map((r) => r.fight))].map((key) => {
    const rs = rows.filter((r) => r.fight === key), share = (r: Row, t: number): number => Math.round((100 * (r.turns[t] ?? 0)) / r.max);
    return { key, n: rs.length, first: [0.5, 0.75].map((q) => at(rs.map((r) => share(r, 0)), q)), second: [0.5, 0.75].map((q) => at(rs.map((r) => share(r, 1)), q)), both: [0.5, 0.75].map((q) => at(rs.map((r) => share(r, 0) + share(r, 1)), q)), health: at(rs.map((r) => (r.turns[0] ?? 0) + (r.turns[1] ?? 0)), 0.5) };
  }).sort((a, b) => Math.max(b.first[0]!, b.second[0]!) - Math.max(a.first[0]!, a.second[0]!) || b.both[1]! - a.both[1]!);
  console.log("| fight | met | turn 1, a middling hand and a poor one | turn 2 | both | health, both, middling |\n|---|---|---|---|---|---|");
  for (const x of told) console.log(`| ${x.key} ${game.content.cases[fight(x.key)]!.name} | ${x.n} | ${x.first.join("%, ")}% | ${x.second.join("%, ")}% | ${x.both.join("%, ")}% | ${x.health} |`);
} else {
  const doors = (arg("--doors") ?? "").split(",").filter((f) => f !== "").map((f) => readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Door)), [nth, of] = (arg("--part") ?? "0/1").split("/").map(Number) as [number, number];
  const decks = Number(arg("--decks") ?? 6), hands = Number(arg("--hands") ?? 4), tries = Number(arg("--tries") ?? 300), difficulty = process.argv.includes("--regular") ? "regular" : "hard", out = arg("--out") ?? "/dev/stdout";
  for (const [i, key] of FIGHT_KEYS.entries()) {
    if (i % of !== nth || (arg("--fight") ?? key) !== key) continue;
    const { act, tier } = FIGHTS[key]!, mine = act === 1 && tier === "normal" && !key.includes("under") ? [null] : (doors[act <= 2 ? 0 : 1] ?? []).slice(0, decks).map((d) => d.state.run);
    for (const [d, run] of mine.entries()) for (let hand = 0; hand < (run === null ? decks * hands : hands); hand++) {
      let s = opened(key, run, hand, difficulty);
      const turns: number[] = [], max = s.run.maxHp;
      for (let t = 0; t < 2 && s.screen.screen === "encounter"; t++) {
        const { lost, to } = bestTurn(s, tries);
        turns.push(lost);
        s = to;
      }
      appendFileSync(out, `${JSON.stringify({ fight: key, deck: run === null ? "first ten" : `${d}`, max, turns } satisfies Row)}\n`);
    }
  }
}
