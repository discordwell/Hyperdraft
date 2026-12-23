// Where the lever belongs in an act's fights: at each turn of a fight the best line ending on each notch (End turn, Highball,
// Wide open) is found, played on the same samples of what is to come, and the fight played out from there. Prints, for each
// fight, how often each notch left the most health, and what pulling it cost or saved against the plain end, early and late.
//
//   node games/last-train/players/levers.ts --set act1 [--fights a1_drive,...] [--builds firebox,...] [--seeds 2] [--from 0]
//        [--samples 6] [--threads 4] [--fittings bigger_whistle] [--beam 6] [--with 'enemies.ramrod.hardBaseHp=90'] [--out rows.jsonl]
//
// - A line is the turn search's (t2) with only the ends on that notch in its list; a notch the turn cannot pay for is not read.
// - A line is worth the health left when the fight is over, none if it is lost, a mean over the samples; every notch of a turn
//   is read on the same ones. The best is the one ahead by `NEAR` or more; a turn where none is counts as "even".
// - --beam: a narrower search of each line than the bot's own, for a reading of many turns.
// - --fittings: held by every build beside its own, so that a fitting that changes the lever's price can be asked about.
// - The fight then goes on by the best line, so the turns read are those of a player who pulls the lever where it pays.

import { appendFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, mix, mixString, publicModel } from "../../../packages/sim/src/index.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { EAR_TAG } from "../content/words.ts";
import type { Lever } from "../mechanics/types.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { ACT_SETS } from "./act-builds.ts";
import { applySets, loadPack } from "./forks.ts";
import { fightStart, playFight } from "./record.ts";

/** Health a notch must leave over the next best to be called the best. */
const NEAR = 1;
const NOTCHES: readonly Lever[] = ["end", "highball", "wide"];

type Unit = { readonly set: string; readonly build: string; readonly fight: FightKey; readonly nth: number };
/** One turn read: the mean health left by the best line on each notch, null where the turn could not end on it. */
type Row = Unit & { readonly turn: number; readonly left: Readonly<Record<Lever, number | null>> };

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: {
    set: { type: "string", default: "act1" }, builds: { type: "string" }, fights: { type: "string" }, seeds: { type: "string", default: "2" }, from: { type: "string", default: "0" },
    samples: { type: "string", default: "6" }, threads: { type: "string", default: "4" }, fittings: { type: "string", default: "" }, beam: { type: "string" }, with: { type: "string", multiple: true, default: [] }, out: { type: "string" },
  },
});

const GIVEN = o.fittings.split(",").filter((k) => k !== "") as FittingKey[];

/** The game with only the ends on one notch in the turn search's list. */
function onNotch(game: Game, notch: Lever): Game {
  const { mechanics } = game.rules;
  const end = mechanics.defining.endTurn!;
  const at = (ps: readonly string[]): string[] => ps.filter((p) => (parsePayload(p)?.lever ?? "end") === notch);
  const search = { seeds: (es, all) => at(end.search.seeds(es, all)), ...(end.search.grow === undefined ? {} : { grow: (es, p) => at(end.search.grow!(es, p)) }) } satisfies typeof end.search;
  return { ...game, rules: { ...game.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, endTurn: { ...end, search } } } } };
}

/** Plays a turn out by `bot`: where it leaves the fight, and the notch it ended on (null when the fight was over before the turn was). */
function playTurn(game: Game, bot: Bot, from: GameState): { readonly state: GameState; readonly notch: Lever | null } {
  let state = from;
  bot.reset();
  const turn = from.screen.screen === "encounter" ? from.screen.enc.turn : 0;
  for (;;) {
    if (state.screen.screen !== "encounter" || state.screen.enc.turn !== turn) throw new Error("the turn went by without an end");
    const a = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key)!;
    const r = step(game, state, a.action, { events: false });
    if (!r.ok) throw new Error(r.rejected.reason);
    state = r.state;
    if (a.action.t === "endTurn") return { state, notch: parsePayload(a.action.payload)?.lever ?? "end" };
    if (state.screen.screen !== "encounter") return { state, notch: null };
  }
}

function readFight(u: Unit, game: Game, tell: (r: Row) => void): void {
  const set = ACT_SETS[u.set]!;
  const b = set.builds[u.build]!;
  const deck = [...b.deck.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), { card: EAR_TAG.id, tier: 0 }];
  let state = fightStart(game, { caseId: fight(u.fight), deck, hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: [...new Set([...(b.fittings ?? []), ...GIVEN])].map(fitting), seed: mix(mixString(u.fight), u.nth) >>> 0, difficulty: "hard" });
  const by = Object.fromEntries(NOTCHES.map((l) => [l, makeBot(onNotch(game, l), { bot: "t2", ...(o.beam === undefined ? {} : { t2: { beam: Number(o.beam), maxNodes: Number(o.beam) * 10, chanceSamples: 1 } }) })])) as Record<Lever, Bot>;
  const rest = makeBot(game, { bot: "t2", t2: { beam: 4, maxNodes: 20, chanceSamples: 1 } });
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= 20) {
    const turn = state.screen.enc.turn;
    const model = publicModel(game, state);
    const left: Record<Lever, number | null> = { end: null, highball: null, wide: null };
    let over = false;
    for (const l of NOTCHES) {
      let sum = 0;
      let read = true;
      for (let k = 1; k <= Number(o.samples) && read; k++) {
        const t = playTurn(game, by[l], cloneState(model.sample(k)));
        if (t.notch === null) over = true;
        else if (t.notch !== l) read = false;
        if (over || !read) break;
        sum += t.state.screen.screen !== "encounter" ? hpAt(t.state) : Math.max(0, playFight({ game, bot: rest }, t.state, { tag: "", deck: "", player: "", seed: 0 }, { probe: false }).record.hpEnd);
      }
      if (over) break;
      if (read) left[l] = sum / Number(o.samples);
    }
    // A turn that wins with its plays alone asks nothing of the lever.
    const best = NOTCHES.reduce<Lever>((a, l) => ((left[l] ?? -1) > (left[a] ?? -1) ? l : a), "end");
    if (!over) tell({ ...u, turn, left });
    state = playTurn(game, over ? by.end : by[best], state).state;
  }
}

/** Health as a fight ended on the turn's own end: the run's, the fight's reward screen being up, 0 for a lost one. */
const hpAt = (s: GameState): number => (s.run.hp > 0 ? s.run.hp : 0);

if (isMainThread) {
  const set = ACT_SETS[o.set]!;
  const builds = o.builds?.split(",") ?? Object.keys(set.builds);
  const fights = (o.fights?.split(",") as FightKey[] | undefined) ?? set.fights;
  const units = Array.from({ length: Number(o.seeds) }, (_, i) => i + Number(o.from)).flatMap((nth) => fights.flatMap((f) => builds.map((build): Unit => ({ set: o.set, build, fight: f, nth }))));
  const rows: Row[] = [];
  const next = units[Symbol.iterator]();
  const t0 = performance.now();
  await Promise.all(Array.from({ length: Math.min(units.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
    w.on("message", (r: Row | "next") => {
      if (r === "next") {
        const n = next.next();
        w.postMessage(n.done === true ? null : n.value);
        return;
      }
      rows.push(r);
      if (o.out !== undefined) appendFileSync(o.out, `${JSON.stringify(r)}\n`);
    });
    w.on("error", fail);
    w.on("exit", () => done());
  })));
  const mean = (xs: readonly number[]): string => (xs.length === 0 ? "   -" : (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1).padStart(5));
  const bestOf = (r: Row): Lever | "even" => {
    const [a, b] = NOTCHES.filter((l) => r.left[l] !== null).sort((x, y) => r.left[y]! - r.left[x]!);
    return b === undefined ? a! : r.left[a!]! - r.left[b]! < NEAR ? "even" : a!;
  };
  console.log("fight           turns | best: end  highball  wide  even | against the plain end, turns 1-3: highball  wide | turn 4 on: highball  wide");
  for (const f of [...fights, "all"]) {
    const xs = rows.filter((r) => f === "all" || r.fight === f);
    const n = (l: Lever | "even"): string => String(xs.filter((r) => bestOf(r) === l).length).padStart(5);
    const gain = (l: Lever, ys: readonly Row[]): string => mean(ys.flatMap((r) => (r.left[l] === null || r.left.end === null ? [] : [r.left[l]! - r.left.end])));
    const early = xs.filter((r) => r.turn <= 3);
    const late = xs.filter((r) => r.turn > 3);
    console.log(`${f.padEnd(16)}${String(xs.length).padStart(5)} | ${n("end")}     ${n("highball")} ${n("wide")} ${n("even")} |                                      ${gain("highball", early)} ${gain("wide", early)} |            ${gain("highball", late)} ${gain("wide", late)}`);
  }
  console.log(`\n${units.length} fights, ${o.samples} samples a line, Hard, ${Math.round((performance.now() - t0) / 1000)} s${GIVEN.length === 0 ? "" : `, holding ${GIVEN.join(", ")}`}${o.with.length === 0 ? "" : `, with ${o.with.join(" ; ")}`}`);
} else {
  const game = applySets(await loadPack(), Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json])), "--with");
  parentPort!.on("message", (u: Unit | null) => {
    if (u === null) {
      parentPort!.close();
      return;
    }
    readFight(u, game, (r) => parentPort!.postMessage(r));
    parentPort!.postMessage("next");
  });
  parentPort!.postMessage("next");
}
