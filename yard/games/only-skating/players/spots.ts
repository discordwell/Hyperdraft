// What each fight's own trick does to it (mechanics/line/spots.ts): the ordinary fights fought from boards that whole runs
// came to them with, once with the trick and once as they were without it, by the careful player and by the habits one.
//
//   node games/only-skating/players/spots.ts --boards --act 2 --out DIR [--runs 6] [--from 0]
//   node games/only-skating/players/spots.ts --fight a2-gap,a2-pots --out DIR [--boards-of 12] [--players careful,habits] [--arms without,with,goes] [--part 0/3]
//   node games/only-skating/players/spots.ts --read DIR [DIR2 ...]
//   node games/only-skating/players/spots.ts --state a2-gap --out DIR [--board 3] [--players careful --arms goes [--before]]
//
// `--boards` plays whole runs on Hard to the end of the act and keeps the run as it stood at the door of each ordinary
// fight. `--fight` fights the named ones from those, the same boards and the same shuffles in every arm, a line as each is
// known; `--part` takes one share of them, for runs side by side. `--state` prints one such fight as it opens, for a page
// to go on from, and with a player the keys he pressed to its end; with `--before`, the fight as it stood the moment before
// he did the trick, and the key that does it. In the arm `goes` he goes for the trick
// wherever an end of his turn would do it. The players don't know a trick is there; what they see of it is what an end of the turn is worth
// (mechanics/line/value.ts), so a trick done by going for it for turns on end is done here less than by a person.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Action, CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, finishEndedEncounters, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import type { CaseLine, SpotNow } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { lineOf, lineView } from "./record.ts";
import { playerOf } from "./rows.ts";

type Board = { readonly seed: number; readonly act: number; readonly from: string; readonly run: GameState["run"] };
type Row = { readonly fight: string; readonly board: number; readonly player: string; readonly arm: "with" | "without" | "goes"; readonly hp: number; readonly took: number; readonly lost: boolean; readonly turns: number; readonly state: SpotNow["state"] | null; readonly won: number; readonly doneAt: number | null };

const plain = (key: string): boolean => FIGHTS[key]?.tier === "normal";
/** An act's opening fight, met with the deck she comes to the act with: it is fought from a run's boards at such a door, and every other from the boards at the others. */
const opening = (key: string): boolean => /^a\d-(first|new)-/.test(key);
const keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));

/** The game with every fight's trick taken off it: the kinds its spot favours count again, as they did before it had one. */
const without: Game = { ...game, content: { ...game.content, cases: Object.fromEntries(Object.entries(game.content.cases).map(([id, c]) => {
  const line = (c.mech as Readonly<Record<string, unknown>> | undefined)?.[LINE] as CaseLine | undefined;
  if (line?.trick === undefined) return [id, c];
  const { trick: _, ...rest } = line;
  return [id, { ...c, mech: { ...c.mech, [LINE]: rest } }];
})) } };

function next(g: Game, bot: Bot, state: GameState): { readonly key: string; readonly action: Action; readonly state: GameState } {
  const legal = legalAction(g, state, bot.decide(observe(g, state), publicModel(g, state)).key);
  if (legal === null) throw new Error("the player chose what is not legal");
  const r = step(g, state, legal.action, { events: false });
  if (!r.ok) throw new Error("a legal action was rejected");
  return { key: legal.key as string, action: legal.action, state: r.state };
}

/** A fight as it opens, from the run as it stood at another's door. */
export function startOn(g: Game, key: string, run: GameState["run"]): GameState {
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run: structuredClone(run), screen: { screen: "board" } };
  const sim = { game: g, state, log: createLog(false) };
  startEncounter(sim, { caseId: fight(key) as CaseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

function boards(act: number, runs: number, from: number, out: string): void {
  const bot = playerOf("giftless");
  for (let n = from; n < from + runs; n++) {
    bot.reset();
    let state = newRun(game, { seed: seed(n * 7919 + 11), difficulty: "hard" });
    // The first act's opening fight is where a run begins.
    const first = state.screen.screen === "encounter" ? keyOf.get(state.screen.enc.caseId as string) : undefined;
    if (act === 1 && first !== undefined && plain(first)) appendFileSync(out, `${JSON.stringify({ seed: n, act, from: first, run: state.run } satisfies Board)}\n`);
    for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act <= act; i++) {
      const to = next(game, bot, state).state;
      const key = state.screen.screen !== "encounter" && to.screen.screen === "encounter" ? keyOf.get(to.screen.enc.caseId as string) : undefined;
      if (to.run.act === act && key !== undefined && plain(key)) appendFileSync(out, `${JSON.stringify({ seed: n, act, from: key, run: state.run } satisfies Board)}\n`);
      state = to;
    }
  }
}

/** A player who goes for the spot's trick: one that is done once as soon as an end of his turn would do it, one that is done again and again wherever he would end his turn; and else he plays as he does. */
const goes = (inner: Bot): Bot => ({
  name: `${inner.name}, for the trick`,
  reset: () => inner.reset(),
  decide: (obs, model) => {
    const his = inner.decide(obs, model);
    const line = lineView(obs);
    if (line === null) return his;
    const ends = [...line.lands.map((l) => ({ key: `endTurn:land:${l.foe}`, did: l.landing.trick })), { key: "endTurn:thing", did: line.thing?.landing.trick }, { key: "endTurn:ride", did: line.ride.trick }];
    const row = line.spot.trick === null ? null : rowOf(line.spot.trick.key);
    const ending = (his.key as string).startsWith("endTurn");
    const open = ends.filter((e) => e.did !== undefined && (ending || (e.did.step !== true && row?.again !== true)));
    const legal = obs.legal.find((l) => (open.find((e) => e.did!.step !== true) ?? open[0])?.key === (l.key as string));
    return legal === undefined ? his : { ...his, key: legal.key };
  },
});

const TURNS = 40;
/** The fight as it stood the moment before the trick, the key that did it, and its place among the keys. */
type Door = { state?: GameState; key?: string; at?: number };
function fought(g: Game, bot: Bot, key: string, board: Board, keys: string[] = [], door: Door = {}): Omit<Row, "fight" | "board" | "player" | "arm"> {
  let state = startOn(g, key, board.run);
  bot.reset();
  const hp = state.run.hp;
  let now: SpotNow | null = null;
  let doneAt: number | null = null;
  let turn = 1;
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= TURNS) {
    now = lineOf(state)?.spot.trick ?? now;
    turn = state.screen.enc.turn;
    const { key: pressed, action, state: to } = next(g, bot, state);
    keys.push(pressed);
    // A trick is done by an end of her turn; what a place does by itself may come of a card, and so may a fall.
    if (doneAt === null && now !== null && (action.t === "endTurn" || rowOf(now.key)?.place === true || rowOf(now.key)?.falls !== undefined)) {
      if (trickIn(g, state, action, rowOf(now.key)?.place === true)) (doneAt = turn), (door.state = state), (door.key = pressed), (door.at = keys.length - 1);
    }
    state = to;
  }
  const lost = state.screen.screen === "over" ? state.screen.result !== "won" : state.screen.screen === "encounter";
  return { hp, took: hp - (lost ? 0 : state.run.hp), lost, turns: turn, state: doneAt === null ? (now?.state ?? null) : "done", won: now?.won ?? 0, doneAt };
}

/** Whether a step did the spot's trick, read from its events, since the line goes with a fight that ends on it; of a place that does a thing by itself, whether it did it. */
function trickIn(g: Game, state: GameState, action: Action, place: boolean): boolean {
  const r = step(g, state, action, { events: true });
  const said = r.ok ? JSON.stringify(r.events) : "";
  return said.includes('"spotDone"') || (place && said.includes('"spotMoved"'));
}

/** The boards kept for a fight (`--boards`): its act's, an opening fight's own or the others'. */
export const boardsOf = (key: string, dir: string): readonly Board[] => linesOf<Board>(join(dir, `boards-${FIGHTS[key]!.act}.jsonl`)).filter((b) => opening(b.from) === opening(key));

/** A fight played out from a board by the careful player: how it opened, each key he pressed, and which of them did the trick (-1: none). */
export function playedOut(key: string, board: Board, arm: "with" | "goes"): { readonly start: GameState; readonly keys: readonly string[]; readonly trickAt: number; readonly row: ReturnType<typeof fought> } {
  const [keys, door]: [string[], Door] = [[], {}];
  const bot = playerOf("careful");
  const row = fought(game, arm === "goes" ? goes(bot) : bot, key, board, keys, door);
  return { start: startOn(game, key, board.run), keys, trickAt: door.at ?? -1, row };
}

const linesOf = <T>(f: string): T[] => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []);
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

export function tableOf(rows: readonly Row[]): string {
  const out = ["| fight | player | boards | health without | with | going for it | lost without / with / for it | turns without / with / for it | done | on turn | done, going for it |", "|---|---|---|---|---|---|---|---|---|---|---|"];
  const of1 = (xs: readonly Row[], f: (r: Row) => number, n = 0): string => (xs.length === 0 ? "" : mean(xs.map(f)).toFixed(n));
  for (const key of new Set(rows.map((r) => r.fight)))
    for (const player of new Set(rows.map((r) => r.player))) {
      const of = (arm: Row["arm"]) => rows.filter((r) => r.fight === key && r.player === player && r.arm === arm);
      const [a, b, c] = [of("without"), of("with"), of("goes")];
      if (b.length === 0) continue;
      const done = (xs: readonly Row[]) => xs.filter((r) => r.doneAt !== null);
      const lost = (xs: readonly Row[]): number => xs.filter((r) => r.lost).length;
      out.push(`| ${key} | ${player} | ${b.length} | ${of1(a, (r) => r.took)} | ${of1(b, (r) => r.took)} | ${of1(c, (r) => r.took)} | ${lost(a)} / ${lost(b)} / ${lost(c)} | ${of1(a, (r) => r.turns, 1)} / ${of1(b, (r) => r.turns, 1)} / ${of1(c, (r) => r.turns, 1)} | ${done(b).length} | ${of1(done(b), (r) => r.doneAt!, 1)} | ${c.length === 0 ? "" : done(c).length} |`);
    }
  return out.join("\n");
}

function main(argv: readonly string[]): void {
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? undefined : argv[i + 1];
  };
  if (argv[0] === "--read") return console.log(tableOf(argv.slice(1).flatMap((d) => linesOf<Row>(join(d, "fights.jsonl")))));
  const dir = flag("out");
  if (dir === undefined) throw new Error("--out DIR");
  mkdirSync(dir, { recursive: true });
  const file = (act: number): string => join(dir, `boards-${act}.jsonl`);
  if (argv.includes("--boards")) {
    const act = Number(flag("act") ?? 2);
    return boards(act, Number(flag("runs") ?? 6), Number(flag("from") ?? 0), file(act));
  }
  const keys = (flag("fight") ?? flag("state") ?? "").split(",").filter((k) => plain(k));
  if (keys.length === 0) throw new Error("--fight or --state: an ordinary fight's key");
  if (flag("state") !== undefined) {
    const held = boardsOf(keys[0]!, dir);
    const board = held[Number(flag("board") ?? 0) % held.length]!;
    const player = flag("players");
    const pressed: string[] = [];
    const door: Door = {};
    if (player !== undefined) console.error(JSON.stringify(fought(game, flag("arms") === "goes" ? goes(playerOf(player)) : playerOf(player), keys[0]!, board, pressed, door)));
    if (argv.includes("--before")) return console.log(JSON.stringify(door));
    return console.log(JSON.stringify(player === undefined ? startOn(game, keys[0]!, board.run) : { state: startOn(game, keys[0]!, board.run), keys: pressed }));
  }
  const [share, of] = (flag("part") ?? "0/1").split("/").map(Number) as [number, number];
  const arms = (flag("arms") ?? "without,with,goes").split(",") as Row["arm"][];
  const seen = new Set(linesOf<Row>(join(dir, "fights.jsonl")).map((r) => `${r.fight}|${r.board}|${r.player}|${r.arm}`));
  const players = (flag("players") ?? "careful,habits").split(",");
  const bots = new Map(players.map((p) => [p, playerOf(p)]));
  let n = 0;
  for (const key of keys) {
    if (rowOf(key) === null) console.error(`${key} has no trick`);
    const held = boardsOf(key, dir);
    // Spread over the runs, not the first run's stops one after another.
    const by = Math.max(1, Math.floor(held.length / Number(flag("boards-of") ?? 12)));
    for (let i = 0; i < Number(flag("boards-of") ?? 12) && i * by < held.length; i++)
      for (const player of players)
        for (const arm of arms) {
          if (n++ % of !== share || seen.has(`${key}|${i}|${player}|${arm}`)) continue;
          const row: Row = { fight: key, board: i, player, arm, ...fought(arm === "without" ? without : game, arm === "goes" ? goes(bots.get(player)!) : bots.get(player)!, key, held[i * by]!) };
          appendFileSync(join(dir, "fights.jsonl"), `${JSON.stringify(row)}\n`);
        }
  }
}

if (process.argv[1]?.endsWith("players/spots.ts")) main(process.argv.slice(2));
