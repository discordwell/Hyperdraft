// What each fight's own trick does to it (mechanics/line/spots.ts): the ordinary fights fought from boards that whole runs
// came to them with, once with the trick and once as they were without it, by the careful player and by the habits one.
//
//   node games/only-skating/players/spots.ts --boards --act 2 --out DIR [--runs 6] [--from 0] [--by giftless]
//   node games/only-skating/players/spots.ts --fight a2-gap,a2-pots --out DIR [--boards-of 12] [--players careful,habits|own] [--arms without,with,goes] [--part 0/3]
//   node games/only-skating/players/spots.ts --read DIR [DIR2 ...]
//   node games/only-skating/players/spots.ts --costs DIR [DIR2 ...]
//   node games/only-skating/players/spots.ts --told a2-gap --out DIR --board 3 --players bold [--arms with]
//   node games/only-skating/players/spots.ts --state a2-gap --out DIR [--board 3] [--players careful --arms goes [--before]]
//
// `--boards` plays whole runs on Hard to the end of the act (`--act 2,3`: of the last) and keeps the run as it stood at the
// door of each ordinary fight. `--by` says who plays them (players/rows.ts): `giftless` owes nobody, `bold` and `habits` come
// with the dark gods' Bailiffs behind them. `--fight` fights the named ones from those, the same boards and the same shuffles in every arm, a line as each is
// known; `own` is whoever's run the board is out of; `--part` takes one share of them, for runs side by side. `--costs` reads the same files as a row of what single
// meetings cost (a mean hides the room that costs nothing five times and the run the sixth), and who took it. `--told`
// tells one fight turn by turn: what stood over their heads, what the page foretold of the end she chose, what came. `--state` prints one such fight as it opens, for a page
// to go on from, and with a player the keys he pressed to its end; with `--before`, the fight as it stood the moment before
// he did the trick, and the key that does it. In the arm `goes` he goes for the trick
// wherever an end of his turn would do it. The players don't know a trick is there; what they see of it is what an end of the turn is worth
// (mechanics/line/value.ts), so a trick done by going for it for turns on end is done here less than by a person.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Action, CardUid, CaseId, EnemyUid, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, encSim, finishEndedEncounters, forecastTurn, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { wholeSave } from "../mechanics/saved.ts";
import { bailiffsStanding } from "../mechanics/state.ts";
import type { CaseLine, SpotNow } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { debtRunOf, lineOf, lineView } from "./record.ts";
import { playerOf } from "./rows.ts";

type Board = { readonly seed: number; readonly by?: string; readonly act: number; readonly from: string; readonly run: GameState["run"] };
type Row = { readonly fight: string; readonly board: number; readonly player: string; readonly arm: "with" | "without" | "goes"; readonly hp: number; readonly took: number; readonly lost: boolean; readonly turns: number; readonly state: SpotNow["state"] | null; readonly won: number; readonly doneAt: number | null; readonly from?: Took; readonly most?: number; readonly unseen?: number; readonly shown?: number; readonly made?: number; /** What the gods' Bailiffs took, turn by turn. */ readonly gods?: readonly number[] };
/** The health a fight took, by who took it: a foe by his name, the line ("closing in", a fall), the place. */
type Took = Readonly<Record<string, number>>;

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

function next(g: Game, bot: Bot, state: GameState, events = false): { readonly key: string; readonly action: Action; readonly state: GameState; readonly events: readonly LogEntry[] } {
  const legal = legalAction(g, state, bot.decide(observe(g, state), publicModel(g, state)).key);
  if (legal === null) throw new Error("the player chose what is not legal");
  const r = step(g, state, legal.action, { events });
  if (!r.ok) throw new Error("a legal action was rejected");
  return { key: legal.key as string, action: legal.action, state: r.state, events: r.events };
}

/** Whoever stands there for a debt of hers, by uid: he is the gods' and no part of the room. */
const owedOnes = (g: Game, state: GameState): ReadonlySet<number> => new Set(state.screen.screen === "encounter" ? bailiffsStanding(encSim({ game: g, state, log: createLog(false) })).map((b) => b.uid) : []);
/** What a debt's Bailiff's blows go under, whatever his name. */
const GODS = "the gods";

/** Who took how much of her health in a step's log: the foe whose act it fell in, a debt's Bailiff as the gods, else the line's own (they close in, she falls, the place). */
function tookIn(g: Game, state: GameState, entries: readonly LogEntry[], out: Record<string, number>): void {
  if (state.screen.screen !== "encounter") return;
  const gods = owedOnes(g, state);
  const acting = state.screen.enc.enemies.filter((e) => !e.justIn);
  const walk = (xs: readonly LogEntry[], who: string): void => {
    const names = [...acting];
    for (const x of xs) {
      if (!("block" in x)) {
        if (x.e === "hp" && x.unit.unit === "player" && x.delta < 0) out[who] = (out[who] ?? 0) - x.delta;
        continue;
      }
      if (x.block !== "enemyAct") {
        walk(x.children, who);
        continue;
      }
      // They act in the row's order; one felled on the way there has no act.
      while (names.length > 1 && g.content.enemies[names[0]!.enemy]?.name !== x.label) names.shift();
      const e = names.shift();
      walk(x.children, e !== undefined && gods.has(e.uid as number) ? GODS : x.label);
    }
  };
  walk(entries, "the line");
}

/** Those of the room, not the gods', who are to make a move this turn. */
function due(g: Game, state: GameState): readonly number[] {
  if (state.screen.screen !== "encounter") return [];
  const gods = owedOnes(g, state);
  return state.screen.enc.enemies.filter((e) => e.hp > 0 && !e.justIn && e.intent !== null && !e.intent.hesitate && !gods.has(e.uid as number)).map((e) => e.uid as number);
}

/** A fight as it opens, from the run as it stood at another's door. */
export function startOn(g: Game, key: string, run: GameState["run"]): GameState {
  // A board an earlier build kept is made whole, as a saved run is.
  const state = wholeSave(g, { schema: SCHEMA, contentHash: contentHash(g.content), run: structuredClone(run), screen: { screen: "board" } });
  const sim = { game: g, state, log: createLog(false) };
  startEncounter(sim, { caseId: fight(key) as CaseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

function boards(by: string, acts: readonly number[], runs: number, from: number, out: (act: number) => string): void {
  const bot = playerOf(by);
  for (let n = from; n < from + runs; n++) {
    bot.reset();
    let state = newRun(game, { seed: seed(n * 7919 + 11), difficulty: "hard" });
    // The first act's opening fight is where a run begins.
    const first = state.screen.screen === "encounter" ? keyOf.get(state.screen.enc.caseId as string) : undefined;
    if (acts.includes(1) && first !== undefined && plain(first)) appendFileSync(out(1), `${JSON.stringify({ seed: n, by, act: 1, from: first, run: state.run } satisfies Board)}\n`);
    for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act <= Math.max(...acts); i++) {
      const to = next(game, bot, state).state;
      const key = state.screen.screen !== "encounter" && to.screen.screen === "encounter" ? keyOf.get(to.screen.enc.caseId as string) : undefined;
      const act = to.run.act;
      if (acts.includes(act) && key !== undefined && plain(key)) appendFileSync(out(act), `${JSON.stringify({ seed: n, by, act, from: key, run: state.run } satisfies Board)}\n`);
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
  const from: Record<string, number> = {};
  let [most, unseen, shown, made] = [0, 0, 0, 0];
  let opened = 0;
  const gods: number[] = [];
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= TURNS) {
    now = lineOf(state)?.spot.trick ?? now;
    turn = state.screen.enc.turn;
    if (turn !== opened) (opened = turn), (shown += due(g, state).length);
    const { key: pressed, action, state: to, events } = next(g, bot, state, true);
    keys.push(pressed);
    if (action.t === "endTurn") {
      made += acted(g, state, action.payload);
      const told = toldOf(g, state, action.payload);
      const lost = state.run.hp - (to.screen.screen === "over" && to.screen.result !== "won" ? 0 : to.run.hp);
      most = Math.max(most, lost);
      unseen = Math.max(unseen, lost - told.lost);
    }
    const paid = from[GODS] ?? 0;
    tookIn(g, state, events, from);
    gods[turn - 1] = (gods[turn - 1] ?? 0) + (from[GODS] ?? 0) - paid;
    // A trick is done by an end of her turn; what a place does by itself may come of a card, and so may a fall.
    if (doneAt === null && now !== null && (action.t === "endTurn" || rowOf(now.key)?.place === true || rowOf(now.key)?.falls !== undefined)) {
      if (trickIn(g, state, action, rowOf(now.key)?.place === true)) (doneAt = turn), (door.state = state), (door.key = pressed), (door.at = keys.length - 1);
    }
    state = to;
  }
  const lost = state.screen.screen === "over" ? state.screen.result !== "won" : state.screen.screen === "encounter";
  return { hp, took: hp - (lost ? 0 : state.run.hp), lost, turns: turn, state: doneAt === null ? (now?.state ?? null) : "done", won: now?.won ?? 0, doneAt, from, most, unseen, shown, made, gods };
}

/** What the page foretells of an end of her turn, from the engine's own forecast. */
function toldOf(g: Game, state: GameState, payload: string | undefined): ReturnType<typeof forecastTurn> {
  return forecastTurn(encSim({ game: g, state, log: createLog(false) }), payload === undefined ? {} : { payload });
}

/** How many of the room make their move after this end of her turn. */
function acted(g: Game, state: GameState, payload: string | undefined): number {
  const told = toldOf(g, state, payload);
  return due(g, state).filter((uid) => {
    const then = told.enemies.get(uid as EnemyUid);
    return then?.came === true && then.intent?.hesitate !== true;
  }).length;
}

/** What she could have done with a turn at best: of every order her hand can be played in (`most` of them at the most), the end that costs the least health, and of those the biggest landing. */
function atBest(g: Game, start: GameState, most = 1500): { readonly lost: number; readonly how: string; readonly whole: boolean } {
  let best = { lost: Infinity, deals: -1, how: "" };
  let tried = 0;
  const seen = new Set<string>();
  const walk = (state: GameState, how: readonly string[]): void => {
    if (tried >= most || state.screen.screen !== "encounter") {
      // The fight ended on a card of hers.
      if (state.screen.screen !== "encounter" && state.screen.screen !== "over" && best.lost > 0) best = { lost: 0, deals: Infinity, how: [...how, "the fight is over"].join(", ") };
      return;
    }
    const key = JSON.stringify([state.screen.enc.piles.hand.map((h) => h.uid).sort(), state.screen.enc.player.energy, lineOf(state)?.bar, lineOf(state)?.trickPoints, state.screen.enc.player.block, state.screen.enc.pending]);
    if (seen.has(key)) return;
    seen.add(key);
    tried += 1;
    const obs = observe(g, state);
    const line = lineView(obs);
    for (const { action: a, key: k } of obs.legal) {
      if (a.t === "endTurn") {
        const { lost } = toldOf(g, state, a.payload);
        const deals = line?.lands.find((l) => (k as string).endsWith(`land:${l.foe}`))?.landing.deals ?? 0;
        if (lost < best.lost || (lost === best.lost && deals > best.deals)) best = { lost, deals, how: [...how, `${(k as string).replace("endTurn:", "")}${deals > 0 ? ` for ${deals}` : ""}`].join(", ") };
        continue;
      }
      const r = step(g, state, a, { events: false });
      if (r.ok) walk(r.state, [...how, "card" in a ? String(state.run.deck[a.card as CardUid]?.card ?? a.card) : (k as string)]);
    }
  };
  walk(start, []);
  return { lost: best.lost, how: best.how, whole: tried < most };
}

/** One fight told turn by turn, a line for each end of her turn: what she had, who stood there and what each showed, every end she could have chosen with what it would take, the one she chose, and what came. */
export function toldTurns(g: Game, bot: Bot, key: string, board: Board): string {
  const out: string[] = [];
  let state = startOn(g, key, board.run);
  bot.reset();
  const cards: string[] = [];
  let opened = state;
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= TURNS) {
    const enc = state.screen.enc;
    const line = lineView(observe(g, state));
    const { key: pressed, action, state: to, events } = next(g, bot, state, true);
    if (action.t === "endTurn" && line !== null) {
      const ends = [...line.lands.map((l) => ({ key: `land:${l.foe}`, n: `${l.landing.deals}${l.landing.fells.length === 0 ? "" : ` fells ${l.landing.fells.length}`}` })), ...(line.thing === null || line.thing === undefined ? [] : [{ key: "thing", n: String(line.thing.each) }]), { key: "ride", n: line.ride.words }];
      const told = toldOf(g, state, action.payload);
      const from: Record<string, number> = {};
      tookIn(g, state, events, from);
      const foes = enc.enemies.filter((e) => e.hp > 0).map((e) => {
        const a = told.enemies.get(e.uid);
        const plain = toldOf(g, state, "ride").enemies.get(e.uid);
        return `${g.content.enemies[e.enemy]?.name}#${e.uid} ${e.hp}/${e.maxHp}${e.justIn ? " just in" : ` hits ${plain?.hits ?? "?"}`}${a !== undefined && a.hits !== plain?.hits ? ` (then ${a.hits})` : ""}`;
      });
      out.push(`T${enc.turn} health ${state.run.hp}/${state.run.maxHp} Block ${enc.player.block} Grip ${line.grip} energy ${enc.player.energy} | ${foes.join("; ")}`);
      out.push(`   played ${cards.join(", ") || "nothing"} | left ${enc.piles.hand.map((h) => String(state.run.deck[h.uid]?.card)).join(", ") || "none"}`);
      for (const e of ends) out.push(`   ${pressed.endsWith(e.key) ? ">" : " "} ${e.key}: ${e.n} => foretold to take ${toldOf(g, state, e.key).lost}`);
      const best = atBest(g, opened);
      out.push(`   at best: ${best.lost} by ${best.how}${best.whole ? "" : " (not every order tried)"}`);
      out.push(`   came: ${state.run.hp - (to.screen.screen === "over" && to.screen.result !== "won" ? 0 : to.run.hp)} health, by ${JSON.stringify(from)}`);
      cards.length = 0;
      opened = to;
    } else {
      const uid = "card" in action ? String((state.run.deck as Readonly<Record<string, { card: unknown }>>)[String(action.card)]?.card ?? action.card) : pressed;
      cards.push(uid);
    }
    state = to;
  }
  out.push(state.screen.screen === "over" ? `LOST (${JSON.stringify((state.screen as { result?: unknown }).result)})` : state.screen.screen === "encounter" ? "NO END" : `won with ${state.run.hp}`);
  return out.join("\n");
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

/** What single meetings cost, by row: none, under 5, 5 to 14, 15 to 35, over 35, and the run; and who took it. */
export function costsOf(rows: readonly Row[]): string {
  const out = ["| fight | player | arm | met | none | under 5 | 5 to 14 | 15 to 35 | over 35 | dead | mean | median | dearest tenth | turns | most in a turn | their moves made | without the gods: mean, dearest tenth | taken by |", `|${"---|".repeat(18)}`];
  for (const key of new Set(rows.map((r) => r.fight)))
    for (const player of new Set(rows.map((r) => r.player)))
      for (const arm of new Set(rows.map((r) => r.arm))) {
        const rs = rows.filter((r) => r.fight === key && r.player === player && r.arm === arm);
        if (rs.length === 0) continue;
        const alive = rs.filter((r) => !r.lost);
        const n = (f: (took: number) => boolean): number => alive.filter((r) => f(r.took)).length;
        const sorted = rs.map((r) => r.took).sort((a, b) => a - b);
        const by: Record<string, number> = {};
        const room = rs.map((r) => r.took - (r.from?.[GODS] ?? 0)).sort((a, b) => a - b);
        const sum = (f: (r: Row) => number): number => rs.reduce((n, r) => n + f(r), 0);
        for (const r of rs) for (const [who, k] of Object.entries(r.from ?? {})) by[who] = (by[who] ?? 0) + k;
        out.push(
          `| ${key} | ${player} | ${arm} | ${rs.length} | ${n((x) => x <= 0)} | ${n((x) => x > 0 && x < 5)} | ${n((x) => x >= 5 && x < 15)} | ${n((x) => x >= 15 && x <= 35)} | ${n((x) => x > 35)} | ${rs.length - alive.length} | ${mean(sorted).toFixed(1)} | ${sorted[Math.floor(sorted.length / 2)]} | ${sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))]} | ${mean(rs.map((r) => r.turns)).toFixed(1)} | ${Math.max(...rs.map((r) => r.most ?? 0))} | ${sum((r) => r.made ?? 0)} of ${sum((r) => r.shown ?? 0)} | ${mean(room).toFixed(1)}, ${room[Math.min(room.length - 1, Math.floor(room.length * 0.9))]} | ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([who, k]) => `${who} ${(k / rs.length).toFixed(1)}`).join(", ")} |`,
        );
      }
  return out.join("\n");
}

function main(argv: readonly string[]): void {
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? undefined : argv[i + 1];
  };
  if (argv[0] === "--read") return console.log(tableOf(argv.slice(1).flatMap((d) => linesOf<Row>(join(d, "fights.jsonl")))));
  if (argv[0] === "--costs") return console.log(costsOf(argv.slice(1).flatMap((d) => linesOf<Row>(join(d, "fights.jsonl")))));
  const dir = flag("out");
  if (dir === undefined) throw new Error("--out DIR");
  mkdirSync(dir, { recursive: true });
  const file = (act: number): string => join(dir, `boards-${act}.jsonl`);
  if (argv.includes("--boards")) {
    return boards(flag("by") ?? "giftless", (flag("act") ?? "2").split(",").map(Number), Number(flag("runs") ?? 6), Number(flag("from") ?? 0), file);
  }
  const keys = (flag("fight") ?? flag("state") ?? flag("told") ?? "").split(",").filter((k) => FIGHTS[k] !== undefined);
  if (keys.length === 0) throw new Error("--fight or --state, --told: a fight's key");
  if (flag("told") !== undefined) {
    const board = boardsOf(keys[0]!, dir)[Number(flag("board") ?? 0)]!;
    const arm = flag("arms") ?? "with";
    console.log(`${keys[0]!}, board ${flag("board") ?? 0} (seed ${board.seed}, ${board.by ?? "giftless"}, from ${board.from}): ${JSON.stringify(debtRunOf(board.run).blessings.map((b) => b.id))}, owes ${debtRunOf(board.run).owed.length}, parts ${JSON.stringify(board.run.relics)}`);
    for (const p of (flag("players") ?? board.by ?? "careful").split(",")) console.log(`== ${p}\n${toldTurns(arm === "without" ? without : game, arm === "goes" ? goes(playerOf(p)) : playerOf(p), keys[0]!, board)}`);
    return;
  }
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
  const bots = new Map<string, Bot>();
  const botOf = (p: string): Bot => bots.get(p) ?? (bots.set(p, playerOf(p)), bots.get(p)!);
  let n = 0;
  for (const key of keys) {
        const held = boardsOf(key, dir);
    // Spread over the runs, not the first run's stops one after another.
    const by = Math.max(1, Math.floor(held.length / Number(flag("boards-of") ?? 12)));
    for (let i = 0; i < Number(flag("boards-of") ?? 12) && i * by < held.length; i++)
      for (const named of players)
        for (const arm of arms) {
          const player = named === "own" ? (held[i * by]!.by ?? "giftless") : named;
          if (n++ % of !== share || seen.has(`${key}|${i}|${player}|${arm}`)) continue;
          const row: Row = { fight: key, board: i, player, arm, ...fought(arm === "without" ? without : game, arm === "goes" ? goes(botOf(player)) : botOf(player), key, held[i * by]!) };
          appendFileSync(join(dir, "fights.jsonl"), `${JSON.stringify(row)}\n`);
        }
  }
}

if (process.argv[1]?.endsWith("players/spots.ts")) main(process.argv.slice(2));
