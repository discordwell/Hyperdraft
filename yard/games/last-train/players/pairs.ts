// Every fitting beside every other, on three strong trains (builds.ts `STRONG`) that already stand with seven carriages
// coupled: the health the train alone takes of a foe in three turns, the lever where it takes the most and no card played.
// It ranks the pairs in under a minute, those that do more together than each does alone first; what a ranked pair does to
// a boss from the fight's start is `matchups.ts --set pairs-heat --cap 3 --builds "ash_pan bigger_whistle"`.
//
//   node games/last-train/players/pairs.ts [--top 15] [--threads 4] [--turns 3]

import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { FITTING_KEYS, card, fight, fitting } from "../content/keys.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { at } from "../mechanics/types.ts";
import { STRONG } from "./builds.ts";
import { fightStart, trainOf } from "./record.ts";

const HP = 100000;
type Job = { readonly train: string; readonly a: FittingKey | null; readonly b: FittingKey | null };
type Done = Job & { readonly dealt: number; readonly turns: number };

/** The train at the fight's first turn: its cards coupled from the front, in the order the build says, and a foe too big to fall. */
function standing(train: string, fittings: readonly FittingKey[]): GameState {
  const { deck, stands } = STRONG[train]!;
  const s = cloneState(fightStart(game, { caseId: fight("a2_town"), deck: deck.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), relics: fittings.map(fitting), hp: 70, maxHp: 80, flatcars: 7, seed: 7 }));
  const es = encSim({ game, state: s, log: createLog(false) });
  const t = trainOf(s)!;
  const { piles } = es.enc;
  const open = Array.from({ length: t.flatcars }, (_, i) => i + 1).filter((f) => t.cars[at(f)] === undefined);
  for (const [i, k] of stands.slice(0, open.length).entries()) {
    const uid = Object.values(s.run.deck).find((c) => c!.card === card(k) && !Object.values(t.cars).includes(c!.uid as number))!.uid;
    for (const pile of [piles.window, piles.unseen, piles.discard] as unknown as number[][]) if (pile.includes(uid)) pile.splice(pile.indexOf(uid), 1);
    piles.hand = piles.hand.filter((h) => h.uid !== uid);
    piles.exhausted.push(uid);
    t.cars[at(open[i]!)] = uid;
    t.order.push(uid);
  }
  for (const e of es.enc.enemies) Object.assign(e, { hp: HP, maxHp: HP });
  return s;
}
const left = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.enemies.reduce((n, e) => n + e.hp, 0) : 0);

function run({ train, a, b }: Job, turns: number): Done {
  let s = standing(train, [a, b].filter((k) => k !== null));
  const before = left(s);
  let n = 0;
  for (; n < turns && s.screen.screen === "encounter"; n++) {
    s = cloneState(s);
    s.run.hp = 70;
    const levers = ["", ":hb", ":wo"].flatMap((p) => {
      const said = turnAhead(game, s, p);
      return said === null ? [] : [{ p, foes: Object.values(said.foes).reduce((x, f) => x + f.n, 0) }];
    });
    const best = levers.sort((x, y) => x.foes - y.foes)[0]!;
    const r = step(game, s, legalAction(game, s, `endTurn:${best.p}`)!.action);
    if (!r.ok) throw new Error(`${best.p} is refused`);
    s = r.state;
  }
  return { train, a, b, dealt: before - left(s), turns: n };
}

const { values: o } = parseArgs({ args: isMainThread ? process.argv.slice(2) : (workerData as string[]), options: { top: { type: "string", default: "15" }, threads: { type: "string", default: "4" }, turns: { type: "string", default: "3" } } });
if (isMainThread) {
  const t0 = performance.now();
  const jobs: Job[] = Object.keys(STRONG).flatMap((train) => [
    { train, a: null, b: null },
    ...FITTING_KEYS.map((a): Job => ({ train, a, b: null })),
    ...FITTING_KEYS.flatMap((a, i) => FITTING_KEYS.slice(i + 1).map((b): Job => ({ train, a, b }))),
  ]);
  const done: Done[] = [];
  const threads = Number(o.threads);
  await Promise.all(Array.from({ length: threads }, (_, n) => new Promise<void>((resolve, reject) => {
    const w = new Worker(new URL(import.meta.url), { workerData: process.argv.slice(2) });
    w.on("message", (xs: Done[]) => (done.push(...xs), resolve(), void w.terminate()));
    w.on("error", reject);
    w.postMessage(jobs.filter((_j, i) => i % threads === n));
  })));
  for (const train of Object.keys(STRONG)) {
    const of = done.filter((d) => d.train === train);
    const alone = new Map(of.filter((d) => d.b === null).map((d) => [d.a, d.dealt]));
    const none = alone.get(null)!;
    console.log(`\n${train}: ${none} without a fitting; alone ${[...alone].filter(([k]) => k !== null).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => `${k} ${n}`).join(", ")}`);
    const pairs = of.filter((d) => d.b !== null).map((d) => ({ ...d, more: d.dealt - (alone.get(d.a)! + alone.get(d.b)! - none) }));
    for (const d of pairs.sort((x, y) => y.dealt - x.dealt).slice(0, Number(o.top))) console.log(`  ${String(d.dealt).padStart(5)}  ${d.a} + ${d.b}, ${d.more >= 0 ? `${d.more} more` : `${-d.more} less`} than the two alone`);
  }
  console.log(`\n${done.length} trains, ${done.reduce((n, d) => n + d.turns, 0)} turns, ${Math.round((performance.now() - t0) / 1000)} s`);
} else {
  parentPort!.on("message", (jobs: Job[]) => parentPort!.postMessage(jobs.map((j) => run(j, Number(o.turns)))));
}
