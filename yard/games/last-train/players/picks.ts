// What each card Buck may hold out makes of the first fight: every fight a run may open on, on the same deals, with each of
// his cards (mechanics/train/runstate.ts `BUCKS_CARDS`), and with none, played by two players. No pick may make the first
// fight cost half as much again as the middle one.
//
//   node games/last-train/players/picks.ts [--runs 40] [--from 0] [--cards milk_run,whistle_stop] [--only] [--regular] [--threads 7] [--out rows.jsonl] [--try MODULE]
//   node games/last-train/players/picks.ts --read rows.jsonl [--read more.jsonl]
//
// - `new`: somebody who does not know the game yet. Each turn they lay one card, Buck's as soon as it is in the hand ("Couple
//   it on and see what it does"), play what the rest of the energy buys, looking one turn ahead at the numbers on the page,
//   and pull the lever only with energy that nothing in the hand can use.
// - `good`: the sim's greedy player, who lays or plays whatever is best.
//
// --cards adds cards Buck does not hold out, --only plays those alone, and --try plays the game a module's `tried(game)`
// makes of this one.

import { appendFileSync, readFileSync } from "node:fs";
import { cpus } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, endTurn, legalAction, newRun, observe, playActionsOf, seed, step } from "../../../packages/core/src/index.ts";
import { flat, makeBot, simIn } from "../../../packages/sim/src/index.ts";
import { game as built } from "../content/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, card, fight } from "../content/keys.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import { encOf, ends, layPrice, looks, played } from "./opening.ts";
import { fightOfRun, playFight, trainOf } from "./record.ts";

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: { runs: { type: "string", default: "40" }, from: { type: "string", default: "0" }, cards: { type: "string", default: "" }, only: { type: "boolean", default: false }, regular: { type: "boolean", default: false }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, out: { type: "string" }, try: { type: "string" }, read: { type: "string", multiple: true } },
});

const NONE = "none";
/** The fights a run opens on. */
const OPENS = FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "open" && k.startsWith("a1"));
type Row = { readonly n: number; readonly pick: string; readonly fight: string; readonly by: "new" | "good"; readonly won: boolean; readonly lost: number; readonly turns: number; readonly quiet: number };

/** The run as its first fight begins, with this card brought by Buck, or none. */
function begun(game: Game, n: number, pick: string, at: FightKey): GameState {
  const s = newRun(game, { seed: seed(n), difficulty: o.regular ? "regular" : "hard" });
  const { legal } = observe(game, s);
  const answer = pick === NONE ? legal.find((l) => l.key.endsWith(":pass"))! : legal.find((l) => l.key.startsWith("mech:train:buck:"))!;
  const r = step(game, s, answer.action);
  if (!r.ok) throw new Error(`${answer.key} was refused`);
  const run = cloneState(r.state);
  if (pick !== NONE) {
    const brought = (run.run.mech!["train" as never] as { readonly brought: number }).brought;
    (run.run.deck[brought as never] as { card: unknown }).card = card(pick as CardKey);
  }
  return fightOfRun(game, run, { fight: fight(at), hp: run.run.hp, seed: n });
}

/** A turn of somebody new: the best they see one turn ahead of the ways that lay one card, Buck's first. */
function turnOf(game: Game, from: GameState, bucks: number | null): readonly Action[] {
  const inHand = encOf(from).piles.hand.map((h) => h.uid as number);
  const first = bucks !== null && inHand.includes(bucks) ? bucks : null;
  let top: { readonly actions: readonly Action[]; readonly v: number } | null = null;
  const weigh = (actions: readonly Action[], s: GameState): void => {
    const v = s.run.hp <= 0 ? -1000 : looks(s);
    if (top === null || v > top.v) top = { actions, v };
  };
  const free = trainOf(from)!.flatcars > Object.keys(trainOf(from)!.cars).length;
  for (const lays of free ? [1, 0] : [0]) {
    for (const p of played(game, { s: from, actions: [] })) {
      if (encOf(p.s).outcome === "victory") {
        weigh(p.actions, p.s);
        continue;
      }
      const { energy } = encOf(p.s).player;
      for (const payload of ends(game, p.s, lays, lays, true)) {
        const end = parsePayload(payload)!;
        const laid = end.lays.map((l) => l.card);
        if (lays === 1 && first !== null && !laid.includes(first)) continue;
        const rest = energy - laid.reduce((k, uid) => k + layPrice(game, p.s, uid), 0);
        const playable = playActionsOf(simIn(game, p.s)).some((a) => a.t === "play" && !laid.includes(a.card as number) && layPrice(game, p.s, a.card as number) <= rest);
        if (end.lever !== "end" && playable) continue;
        const s = cloneState(p.s);
        endTurn(simIn(game, s), payload);
        weigh([...p.actions, { t: "endTurn", payload }], s);
      }
    }
    if (top !== null) break;
  }
  return (top as { readonly actions: readonly Action[] } | null)?.actions ?? [{ t: "endTurn", payload: "" }];
}

/** The fight as somebody new plays it. */
function byNew(game: Game, start: GameState, bucks: number | null): Omit<Row, "n" | "pick" | "fight" | "by"> {
  let s = start;
  /** The last turn that cost her health. */
  let hurt = 0;
  for (let turn = 1; turn <= 40; turn++) {
    const { hp: atFirst } = s.run;
    for (const a of turnOf(game, s, bucks)) {
      const key = a.t === "endTurn" ? `endTurn:${a.payload}` : a.t === "play" ? `play:${a.card}${a.target === null ? "" : `>${a.target}`}` : "";
      const before = s.run.hp;
      const r = step(game, s, legalAction(game, s, key)?.action ?? a, { events: true });
      if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
      s = r.state;
      if (s.screen.screen === "encounter") continue;
      // The health she ends it with, before what a fight won gives back.
      const told = flat(r.events);
      const over = told.findIndex((e) => e.e === "encounterEnded");
      const left = told.slice(0, over).reduce((hp, e) => (e.e === "hp" && e.unit.unit === "player" ? e.after : hp), before);
      const won = s.run.lastEncounter?.result === "victory";
      return { won, lost: won ? start.run.hp - left : start.run.hp, turns: turn, quiet: turn - (left < atFirst ? turn : hurt) };
    }
    if (s.run.hp < atFirst) hurt = turn;
  }
  return { won: false, lost: start.run.hp, turns: 40, quiet: 40 - hurt };
}

function rowsOf(game: Game, n: number, pick: string): Row[] {
  return OPENS.flatMap((at): Row[] => {
    const start = begun(game, n, pick, at);
    const bucks = pick === NONE ? null : (Object.values(start.run.deck).findLast((c) => c.card === card(pick as CardKey))!.uid as number);
    const { record: r } = playFight({ game, bot: makeBot(game, { bot: "greedy" }) }, start, { tag: "picks", deck: pick, player: "good", seed: n }, { probe: false });
    return [
      { n, pick, fight: at, by: "new", ...byNew(game, start, bucks) },
      { n, pick, fight: at, by: "good", won: r.won, lost: r.won ? r.hpStart - r.hpEnd : r.hpStart, turns: r.turns.length, quiet: r.turns.length - 1 - r.turns.findLastIndex((t, i) => (r.turns[i + 1]?.hp ?? r.hpEnd) < t.hp) },
    ];
  });
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

function print(rows: readonly Row[]): void {
  const picks = [...new Set(rows.map((r) => r.pick))];
  for (const by of ["new", "good"] as const) {
    const of = (pick: string, at?: string): Row[] => rows.filter((r) => r.by === by && r.pick === pick && (at === undefined || r.fight === at));
    const held = picks.filter((p) => BUCKS_CARDS.flat().includes(p as CardKey)).map((p) => mean(of(p).map((r) => r.lost))).sort((a, b) => a - b);
    const middle = held.length === 0 ? 0 : (held[Math.floor((held.length - 1) / 2)]! + held[Math.ceil((held.length - 1) / 2)]!) / 2;
    console.log(`${by === "new" ? "somebody new" : "the good player"}: health lost, turns, and turns after the last health lost; the middle one of Buck's costs ${middle.toFixed(1)}, so none may cost over ${(1.5 * middle).toFixed(1)}`);
    for (const p of [...picks].sort((a, b) => mean(of(a).map((r) => r.lost)) - mean(of(b).map((r) => r.lost)))) {
      const tell = (rs: readonly Row[]): string => `${mean(rs.map((r) => r.lost)).toFixed(1).padStart(5)} in ${mean(rs.map((r) => r.turns)).toFixed(1).padStart(4)}, ${mean(rs.filter((r) => r.won).map((r) => r.quiet)).toFixed(1)} quiet`;
      const all = of(p);
      console.log(`  ${(BUCKS_CARDS.flat().includes(p as CardKey) ? "" : "* ") + p}`.padEnd(20) + `${tell(all)}  | ${OPENS.map((at) => `${at.slice(3)} ${tell(of(p, at))}`).join(" | ")} | one in ten ${[...all.map((r) => r.lost)].sort((a, b) => a - b)[Math.floor(all.length * 0.9)]} or more, lost ${all.filter((r) => !r.won).length} of ${all.length}`);
    }
  }
}

if (isMainThread) {
  if (o.read !== undefined) print(o.read.flatMap((f) => readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Row)));
  else {
    const extra = o.cards.split(",").filter((k) => k !== "");
    const picks = o.only ? extra : [NONE, ...BUCKS_CARDS.flat(), ...extra];
    const jobs = Array.from({ length: Number(o.runs) }, (_, i) => Number(o.from) + i + 1).flatMap((n) => picks.map((pick) => ({ n, pick })));
    const rows: Row[] = [];
    await Promise.all(Array.from({ length: Math.min(jobs.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
      w.on("message", (m: Row[]) => {
        rows.push(...m);
        if (o.out !== undefined) for (const r of m) appendFileSync(o.out, `${JSON.stringify(r)}\n`);
        w.postMessage(jobs.shift() ?? null);
      });
      w.on("error", fail);
      w.on("exit", () => done());
    })));
    print(rows);
  }
} else {
  const game = o.try === undefined ? built : ((await import(pathToFileURL(resolve(o.try)).href)) as { readonly tried: (g: Game) => Game }).tried(built);
  parentPort!.on("message", (j: { readonly n: number; readonly pick: string } | null) => {
    if (j === null) parentPort!.close();
    else parentPort!.postMessage(rowsOf(game, j.n, j.pick));
  });
  parentPort!.postMessage([]);
}
