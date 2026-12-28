// early.ts: what a run of Harrow on Hard is like that has a certain relic, or a pair, from its second fight on. In yard/:
//
//   node tools/pairs/early.ts play FROM N THING... > rows     each on the same N seeds, through Act 1; a thing is a relic, or
//                                                             several with a + ("corner_booth+field_glasses"), cards too;
//                                                             "none" is the run without
//   node tools/pairs/early.ts sum ROWS...                     a line a thing, against the run without it
//
//   AFTER=2  they come after the second fight, for the third.
//
// The player lives as a person tends to and fights by the quick search (fight.ts). It takes cards as it always does and
// builds nothing round the thing, so a relic that asks for a deck shows here what it is worth until there is one.

import { readFileSync } from "node:fs";
import type { CardId, GameEvent, GameState, RelicId } from "../../packages/core/src/index.ts";
import { createCard, deckCards, legalAction, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { hpAfterFight } from "../../packages/sim/src/harness.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { seedsOf } from "../../packages/sim/src/seeds.ts";
import { makeBot } from "../../packages/sim/src/task.ts";
import type { Kind } from "./fight.ts";
import { QUICK, kindOf, noir } from "./fight.ts";
import { isRelic } from "./pairs.ts";

/** How many fights are behind him as the thing comes. */
const AFTER = Number(process.env["AFTER"] ?? 1);

/** The run with the thing in it. */
function given(state: GameState, thing: string): GameState {
  const run = structuredClone(state.run);
  for (const id of thing.split("+")) {
    if (!isRelic(id)) createCard(run, id as CardId, 0, "run", `early/${id}` as never);
    else if (!run.relics.includes(id as RelicId)) run.relics.push(id as RelicId);
  }
  return { ...state, run };
}

type Fought = { readonly c: string; readonly kind: Kind; readonly day: number; readonly hpIn: number; readonly cost: number; readonly turns: number; readonly fires: number };
type Row = { readonly relic: string; readonly s: number; readonly past: boolean; readonly fights: readonly Fought[]; readonly deck: readonly string[]; readonly relics: readonly string[] };
const flat = (xs: readonly unknown[], out: GameEvent[] = []): GameEvent[] => { for (const x of xs as { children?: unknown[] }[]) if (x.children !== undefined) flat(x.children, out); else out.push(x as GameEvent); return out; };

function played(relic: string, s: number): Row {
  const bot = makeBot(noir, parseFlags([...QUICK, "--habits", "full"]).spec);
  let state: GameState = newRun(noir, { seed: seed(s), difficulty: "hard" });
  bot.reset();
  const fights: Fought[] = []; const its = relic.split("+");
  let now: { c: string; kind: Kind; day: number; hpIn: number; hp: number; turns: number; fires: number } | null = null;
  for (let i = 0; i < 20000 && state.screen.screen !== "over" && state.run.act === 1; i++) {
    const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
    if (enc !== null && now === null) now = { c: enc.caseId, kind: kindOf(enc.caseId), day: state.run.day, hpIn: state.run.hp, hp: state.run.hp, turns: 1, fires: 0 };
    const r = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: enc !== null });
    if (!r.ok) throw new Error("rejected");
    if (now !== null && enc !== null) {
      const events = flat(r.events);
      now.turns = enc.turn; now.hp = hpAfterFight(events, now.hp);
      const was = state.run.deck;
      now.fires += events.filter((e) => e.e === "triggered" && ((e.by.src === "relic" && its.includes(e.by.relic)) || (e.by.src === "habit" && its.includes(was[e.by.card]?.card ?? "")))).length;
    }
    state = r.state;
    if (now !== null && (state.screen.screen !== "encounter" || state.screen.enc.caseId !== now.c)) {
      fights.push({ c: now.c, kind: now.kind, day: now.day, hpIn: now.hpIn, cost: now.hpIn - (state.screen.screen === "over" ? 0 : now.hp), turns: now.turns, fires: now.fires }); now = null;
      if (fights.length === AFTER && relic !== "none") state = given(state, relic);
    }
  }
  return { relic, s, past: state.run.act > 1, fights, deck: deckCards(state.run).map((c) => c.card), relics: state.run.relics };
}

const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
function sum(files: readonly string[]): void {
  const rows = files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Row));
  const bare = new Map(rows.filter((r) => r.relic === "none").map((r) => [r.s, r]));
  const after = (r: Row): readonly Fought[] => r.fights.slice(AFTER);
  const said = (rs: readonly Row[]): string => {
    const fs = rs.flatMap(after), boss = rs.flatMap((r) => r.fights.filter((f) => f.kind === "boss"));
    return `past Act 1 ${rs.filter((r) => r.past).length} of ${rs.length}, health a fight ${mean(fs.map((f) => f.cost)).toFixed(1)}, turns ${mean(fs.map((f) => f.turns)).toFixed(1)}, over by turn 2 ${Math.round(100 * mean(fs.map((f) => (f.turns <= 2 ? 1 : 0))))}%, at the boss with ${mean(boss.map((f) => f.hpIn)).toFixed(0)}, he took ${mean(boss.map((f) => f.cost)).toFixed(0)} in ${mean(boss.map((f) => f.turns)).toFixed(1)}`;
  };
  console.log(`none: ${said([...bare.values()])}`);
  for (const relic of [...new Set(rows.map((r) => r.relic))].filter((r) => r !== "none")) {
    const mine = rows.filter((r) => r.relic === relic && bare.has(r.s)); const second = mine.map((r) => r.fights[AFTER]).filter((f) => f !== undefined);
    const third = mine.flatMap((r) => r.fights.slice(AFTER, AFTER + 3)), third0 = mine.flatMap((r) => bare.get(r.s)!.fights.slice(AFTER, AFTER + 3));
    console.log(`${relic} [${mine.length}]: ${said(mine)}; without, the same seeds: ${said(mine.map((r) => bare.get(r.s)!))}; went off ${mean(mine.flatMap(after).map((f) => f.fires)).toFixed(1)} a fight, ${mean(second.map((f) => f.fires)).toFixed(1)} in the first; the next three: ${mean(third.map((f) => f.cost)).toFixed(1)} health and ${mean(third.map((f) => f.turns)).toFixed(1)} turns, without ${mean(third0.map((f) => f.cost)).toFixed(1)} and ${mean(third0.map((f) => f.turns)).toFixed(1)}`);
  }
}

const [how, ...rest] = process.argv.slice(2);
if (how === "sum") sum(rest);
else { const [from, n, ...relics] = rest as [string, string, ...string[]]; for (const s of seedsOf("dev", Number(n), Number(from))) for (const r of relics) console.log(JSON.stringify(played(r, s))); }
