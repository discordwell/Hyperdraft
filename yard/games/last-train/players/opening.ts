// The first fight, read by a search: is a card laid early worth more than the card played? It plays the fight a run opens
// on, on many deals, and says what each way of playing it leaves her with.
//
//   node games/last-train/players/opening.ts [--runs 40] [--from 0] [--on hard|regular|both] [--beam 12] [--threads 7] [--brief] [--show SEED] [--try MODULE]
//
// `--try` plays the game a module's `tried(game)` returns, to read a change before it is made.
//
// The ways:
// - `never`: the best line there is with no card laid, on the deal as it falls.
// - `may`: the best line with cards laid wherever it likes, on the same deal.
// - `keeps`: a person who looks one turn ahead and likes a train: a carriage that will still stand as the next turn begins
//   counts for `STANDS` health to them, a card laid is no loss, and they know nothing of what will be drawn.
// - `two`: a person who lays two cards on turn 1 and after that plays what is in the hand, looking one turn ahead.
// - `none`: that person, laying nothing.
// The two best lines are found by a beam over whole turns: every turn there is, short of moving the sight, is played by
// the engine through the foes' turn, and the best few of each length of train go on. It knows the order of the piles, so
// it says what the deal held and not what a person would find; both ways know it alike. A line is worth the health it
// leaves, and of two that leave the same, the shorter.
//
// Where Buck's cards come before the fight, the run is played once with each of the three, and each is read apart.
//
// It also says what the page would: the best end of turn 1 that lays, against the best that lays nothing, by the health
// each leaves her and the foes as turn 2 begins.

import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, Difficulty, Game, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { cardDef, cloneState, endTurn, legalAction, newRun, observe, playActionsOf, seed, step } from "../../../packages/core/src/index.ts";
import { applyInPlace, flat, simIn } from "../../../packages/sim/src/index.ts";
import { game as built } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { cardData, layPriceOf } from "../mechanics/train/data.ts";
import { parsePayload, payloadOf } from "../mechanics/train/payload.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import type { Lay, Lever, TrainState } from "../mechanics/types.ts";
import { TRAIN, at } from "../mechanics/types.ts";

const WAYS = ["never", "may", "keeps", "two", "none"] as const;
export type Way = (typeof WAYS)[number];

/**
 * What a line came to: the health left (0 for a fight lost), its turns, the cards laid, how often a carriage activated,
 * how many the foes took, how many stood at the end, who landed the last blow, and what the train took of the foes'
 * health. A line that lays much and has few activations and none standing throws cards to the foes: it has no train.
 */
export type Line = {
  readonly hp: number;
  readonly turns: number;
  readonly laid: number;
  readonly laidOn1: number;
  /** The card Buck brought was laid on turn 1. */
  readonly gift1: boolean;
  readonly activated: number;
  readonly taken: number;
  readonly stood: number;
  readonly lastByTrain: boolean;
  readonly trainDid: number;
  readonly dealt: number;
  readonly actions: readonly Action[];
};

const TURNS = 14;
/** The cards every run starts with. */
const PLAIN: ReadonlySet<string> = new Set([...STARTER, "ear_tag"]);
const trainOf = (s: GameState): TrainState => (s.screen as { readonly enc: { readonly mech: Record<string, unknown> } }).enc.mech[TRAIN] as TrainState;
export const encOf = (s: GameState) => (s.screen as Extract<GameState["screen"], { readonly screen: "encounter" }>).enc;
export const kindOf = (s: GameState, uid: number): string => { const c = s.run.deck[uid as never]!; return `${c.card as string}${(c.tier ?? 0) > 0 ? "+" : ""}`; };

/** What two positions must share to be one: every pile by kind (the draw pile in its order), the train by kind, the foes. */
function keyOf(s: GameState): string {
  const e = encOf(s);
  const t = trainOf(s);
  const names = (xs: readonly number[]): string => xs.map((u) => kindOf(s, u)).join();
  const cars = Object.entries(t.cars).map(([f, u]) => `${f}${kindOf(s, u as number)}`).join();
  return [s.run.hp, e.turn, e.player.energy, e.player.block, names(e.piles.hand.map((h) => h.uid as number).sort((a, b) => kindOf(s, a).localeCompare(kindOf(s, b)))), names([...e.piles.discard] as number[]), names(e.piles.unseen as unknown as number[]), e.enemies.map((x) => `${x.uid}:${x.hp}:${x.block}:${JSON.stringify(x.statuses)}:${x.intent?.action}`).join(), cars, t.heat, t.drag, t.cab, JSON.stringify([Object.values(t.cows), t.alight, t.boarders, t.next, t.aim, t.turn.count])].join("|");
}

export type Node = { readonly s: GameState; readonly actions: readonly Action[] };

/** Every position the hand's plays reach this turn, the turn not yet ended, one of each. A fight won by a play is among them. */
export function played(game: Game, from: Node): Node[] {
  const seen = new Set([keyOf(from.s)]);
  const all: Node[] = [from];
  for (let i = 0; i < all.length; i++) {
    const n = all[i]!;
    if (encOf(n.s).outcome !== null) continue;
    const tried = new Set<string>();
    for (const a of playActionsOf(simIn(game, n.s))) {
      if (a.t !== "play") continue;
      const same = `${kindOf(n.s, a.card as number)}>${a.target}`;
      if (tried.has(same)) continue;
      tried.add(same);
      const s = cloneState(n.s);
      applyInPlace(simIn(game, s), a);
      const next: Node = { s, actions: [...n.actions, a] };
      const key = encOf(s).outcome === null ? keyOf(s) : `over ${s.run.hp}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(next);
    }
  }
  return all;
}

const LEVER: Readonly<Record<Lever, number>> = { end: 0, highball: TRAIN_TUNING.highball, wide: TRAIN_TUNING.highball + TRAIN_TUNING.wideOpen };

/** The energy a card costs to lay. */
export const layPrice = (game: Game, s: GameState, uid: number): number => { const c = s.run.deck[uid as never]!; const d = cardDef(game.content, c.card); const up = (c.tier ?? 0) > 0; return d.type === "junk" ? 1 : layPriceOf(cardData(d), up ? 1 : 0, (up ? d.upgraded : d.base).cost as number, TRAIN_TUNING); };

/** Every end of the turn from a position, by kind: what is laid where, and the lever. `most` lays at the most, `least` at the least. */
export function ends(game: Game, s: GameState, most: number, least: number, levers: boolean): string[] {
  const e = encOf(s);
  const t = trainOf(s);
  const open = Array.from({ length: t.flatcars }, (_, i) => i + 1).filter((f) => t.cars[at(f)] === undefined);
  const hand = e.piles.hand.map((h) => h.uid as number);
  const price = (uid: number): number => layPrice(game, s, uid);
  const out: string[] = [];
  const go = (i: number, lays: readonly Lay[], left: readonly number[], energy: number): void => {
    if (i === open.length || lays.length === most) {
      if (lays.length < least) return;
      const cars = Object.keys(t.cars).length + lays.length;
      for (const lever of ["end", "highball", "wide"] as const) {
        if (lever !== "end" && (!levers || cars === 0 || LEVER[lever] > energy)) continue;
        // Energy left with a card in the hand to play is a turn that is never better than the one that plays it.
        const rest = energy - LEVER[lever];
        if (rest > 0 && left.some((u) => { const d = cardDef(game.content, s.run.deck[u as never]!.card); return d.type === "attack" && price(u) <= rest; })) continue;
        out.push(payloadOf({ lays, lever }));
      }
      return;
    }
    go(i + 1, lays, left, energy);
    const tried = new Set<string>();
    for (const u of left) {
      const k = kindOf(s, u);
      if (tried.has(k) || price(u) > energy) continue;
      tried.add(k);
      go(i + 1, [...lays, { card: u, flatcar: open[i]! }], left.filter((x) => x !== u), energy - price(u));
    }
  };
  go(0, [], hand, e.player.energy);
  return out;
}

export const loaded = (s: GameState): number => Object.keys(trainOf(s).cars).length;

/** How well a position stands, for the beam alone: her health, less what the foes would do before the hand and the train had felled them, one after the other. */
function standing(s: GameState): number {
  const e = encOf(s);
  const pace = 14 + 3 * loaded(s);
  let left = 0;
  let lost = 0;
  for (const f of [...e.enemies].sort((a, b) => a.hp - b.hp)) {
    left += f.hp;
    const turns = left / pace;
    lost += turns * (6 + (Number((f.statuses as Record<string, number>)["grit"] ?? 0) + turns / 2));
  }
  return s.run.hp - lost;
}

/** The best line on this deal: `lays` says whether a card may be laid. */
export function best(game: Game, start: GameState, lays: boolean, beam: number): Line {
  let level: Node[] = [{ s: start, actions: [] }];
  let won: { readonly hp: number; readonly turn: number; readonly actions: readonly Action[] } | null = null;
  const better = (hp: number, turn: number): boolean => won === null || hp > won.hp || (hp === won.hp && turn < won.turn);
  for (let turn = 1; turn <= TURNS && level.length > 0; turn++) {
    const next = new Map<string, Node>();
    for (const n of level) {
      for (const p of played(game, n)) {
        if (encOf(p.s).outcome === "victory") {
          if (better(p.s.run.hp, turn)) won = { hp: p.s.run.hp, turn, actions: p.actions };
          continue;
        }
        for (const payload of ends(game, p.s, lays ? 9 : 0, 0, lays)) {
          const s = cloneState(p.s);
          endTurn(simIn(game, s), payload);
          const a: Action = { t: "endTurn", payload };
          const { outcome } = encOf(s);
          if (outcome === "victory") {
            if (better(s.run.hp, turn)) won = { hp: s.run.hp, turn, actions: [...p.actions, a] };
          } else if (outcome === null && s.run.hp > 0 && better(s.run.hp, turn + 1)) {
            const key = keyOf(s);
            if (!next.has(key)) next.set(key, { s, actions: [...p.actions, a] });
          }
        }
      }
    }
    // The best few with each number of carriages loaded, so a train that pays later is not dropped for a hand that pays now.
    const by = new Map<number, { readonly n: Node; readonly v: number }[]>();
    for (const n of next.values()) {
      if (!better(n.s.run.hp, turn + 1)) continue;
      const k = loaded(n.s);
      by.set(k, [...(by.get(k) ?? []), { n, v: standing(n.s) }]);
    }
    level = [...by.values()].flatMap((xs) => xs.sort((a, b) => b.v - a.v).slice(0, beam).map((x) => x.n));
  }
  return told(game, start, won === null ? null : won.actions);
}

/** What a person who likes a train gives for a carriage that stands. */
const STANDS = 4;
/** What a turn leaves, as a person reading the page weighs it: her health against half the foes', and `stands` for each carriage loaded. */
export const looks = (s: GameState, stands = 0): number => (encOf(s).outcome === "victory" ? 1000 : 0) + s.run.hp - 0.5 * encOf(s).enemies.reduce((n, f) => n + f.hp, 0) + stands * loaded(s);

/** The best end of this turn one turn ahead, laying from `least` to `most` cards. */
function oneTurn(game: Game, from: GameState, least: number, most: number, stands = 0): { readonly actions: readonly Action[]; readonly s: GameState } | null {
  let top: { readonly actions: readonly Action[]; readonly s: GameState; readonly v: number } | null = null;
  const weigh = (actions: readonly Action[], s: GameState): void => {
    const v = s.run.hp <= 0 ? -1000 : looks(s, stands);
    if (top === null || v > top.v) top = { actions, s, v };
  };
  for (const p of played(game, { s: from, actions: [] })) {
    if (encOf(p.s).outcome === "victory") {
      if (least === 0) weigh(p.actions, p.s);
      continue;
    }
    for (const payload of ends(game, p.s, most, least, false)) {
      const s = cloneState(p.s);
      endTurn(simIn(game, s), payload);
      weigh([...p.actions, { t: "endTurn", payload }], s);
    }
  }
  return top;
}

/** A person who lays `first` cards on turn 1, and after that plays the hand; or, with "keeps", lays whenever it leaves a train. */
export function person(game: Game, start: GameState, first: number | "keeps"): Line {
  const actions: Action[] = [];
  let s = start;
  for (let turn = 1; turn <= 40; turn++) {
    const t = first === "keeps" ? oneTurn(game, s, 0, 9, STANDS) : oneTurn(game, s, turn === 1 ? first : 0, turn === 1 ? first : 0);
    if (t === null) break;
    actions.push(...t.actions);
    s = t.s;
    if (encOf(s).outcome !== null || s.run.hp <= 0) break;
  }
  return told(game, start, actions);
}

/** A line played again by the engine with its events told, and what came of it. */
function told(game: Game, start: GameState, actions: readonly Action[] | null): Line {
  const lost: Line = { hp: 0, turns: TURNS, laid: 0, laidOn1: 0, gift1: false, activated: 0, taken: 0, stood: 0, lastByTrain: false, trainDid: 0, dealt: 0, actions: actions ?? [] };
  if (actions === null) return lost;
  let s = start;
  let [turns, laid, laidOn1, trainDid, dealt, hp, activated, taken, stood] = [1, 0, 0, 0, 0, s.run.hp, 0, 0, 0];
  let lastByTrain = false;
  let gift1 = false;
  let over = false;
  for (const a of actions) {
    turns = encOf(s).turn;
    if (a.t === "endTurn") {
      const cards = parsePayload(a.payload)!.lays.map((l) => l.card);
      laid += cards.length;
      if (turns === 1) laidOn1 += cards.length;
      if (turns === 1 && cards.some((u) => !PLAIN.has(kindOf(s, u)))) gift1 = true;
    }
    stood = loaded(s);
    const r = step(game, s, legalAction(game, s, a.t === "endTurn" ? `endTurn:${a.payload}` : `play:${a.t === "play" ? `${a.card}${a.target === null ? "" : `>${a.target}`}` : ""}`)?.action ?? a, { events: true });
    if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused`);
    // The train's: a hit of a carriage in its turn, or one it lands on hearing a card. A card's own hit comes before any
    // carriage's in the step that plays it.
    let byTrain = a.t === "endTurn";
    for (const e of flat(r.events)) {
      if (e.e === "mech" && e.by === TRAIN) {
        byTrain = true;
        if (e.ev === "firing") activated += 1;
        if (e.ev === "loose") {
          taken += 1;
          stood -= 1;
        }
        if (e.ev === "couple") stood += 1;
      }
      if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) {
        dealt -= e.delta;
        if (byTrain) trainDid -= e.delta;
        lastByTrain = byTrain;
      }
      if (e.e === "encounterEnded") over = (e as Extract<GameEvent, { e: "encounterEnded" }>).result === "victory";
      // The health she ends the fight with, before what a fight won gives back.
      if (!over && e.e === "hp" && e.unit.unit === "player") hp = e.after;
    }
    s = r.state;
    if (over || s.screen.screen !== "encounter") break;
  }
  return { ...lost, laid, laidOn1, gift1, activated, taken, stood, trainDid, dealt, ...(over ? { hp, turns, lastByTrain } : {}) };
}

/** A turn as the page forecasts it: what the best end that lays leaves her and the foes, against the best that lays nothing. */
type Side = { readonly hp: number; readonly foes: number };
type Look = { readonly lay: Side; readonly no: Side };
/** Turns 1 and 2, the second as a person who laid nothing on turn 1 comes to it (null where the fight is over). */
export type FirstLook = readonly [Look, Look | null];
function firstLook(game: Game, s: GameState): FirstLook {
  const read = (t: { readonly s: GameState } | null): Side => (t === null ? { hp: 0, foes: 0 } : { hp: t.s.run.hp, foes: encOf(t.s).enemies.reduce((n, f) => n + f.hp, 0) });
  const look = (at: GameState): Look => ({ lay: read(oneTurn(game, at, 1, 9)), no: read(oneTurn(game, at, 0, 0)) });
  const second = oneTurn(game, s, 0, 0)?.s;
  return [look(s), second === undefined || encOf(second).outcome !== null ? null : look(second)];
}
/** The lay is the better by what the page shows: more left to her for no more left to the foes, or the other way about. */
const shows = (l: Look | null): boolean => l !== null && l.lay.hp - l.no.hp > (l.lay.foes - l.no.foes) / 2;

/** The fights a run opens on, on a seed: one, or one for each card Buck holds out before it. */
export function openings(game: Game, runSeed: number, difficulty: Difficulty): readonly { readonly with: string; readonly s: GameState }[] {
  const s = newRun(game, { seed: seed(runSeed), difficulty });
  if (s.screen.screen === "encounter") return [{ with: "-", s }];
  return observe(game, s)
    .legal.filter((l) => l.key.startsWith("mech:train:buck:") && !l.key.endsWith(":pass"))
    .map((l) => {
      let r = step(game, s, l.action);
      for (let i = 0; i < 4 && r.ok && r.state.screen.screen === "board"; i++) r = step(game, r.state, observe(game, r.state).legal[0]!.action);
      if (!r.ok) throw new Error(`${l.key} was refused`);
      return { with: l.key.split(":").at(-1)!, s: r.state };
    });
}

export type Row = { readonly seed: number; readonly on: Difficulty; readonly with: string; readonly lines: Readonly<Record<Way, Line>>; readonly look: FirstLook };

export function rowsOf(game: Game, runSeed: number, on: Difficulty, beam: number): Row[] {
  return openings(game, runSeed, on).map((o) => ({
    seed: runSeed,
    on,
    with: o.with,
    lines: { never: best(game, o.s, false, beam), may: best(game, o.s, true, beam), keeps: person(game, o.s, "keeps"), two: person(game, o.s, 2), none: person(game, o.s, 0) },
    look: firstLook(game, o.s),
  }));
}

// ---- the numbers ---------------------------------------------------------------------------------------------------------

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
/** Half the width of the range the mean of these is in 19 times in 20. */
const give = (xs: readonly number[]): number => { const m = mean(xs); return (1.96 * Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))) / Math.sqrt(Math.max(1, xs.length - 1)); };
const share = (rs: readonly Row[], f: (r: Row) => boolean): number => Math.round(100 * mean(rs.map((r) => (f(r) ? 1 : 0))));
const n1 = (x: number): string => x.toFixed(1);

export function print(rows: readonly Row[]): void {
  for (const on of ["regular", "hard"] as const) {
    const here = rows.filter((r) => r.on === on);
    if (here.length === 0) continue;
    const withs = [...new Set(here.map((r) => r.with))].sort();
    for (const w of withs.length > 1 ? ["", ...withs] : [""]) {
      const rs = here.filter((r) => w === "" || r.with === w);
      const of = (way: Way, f: (l: Line) => number): string => n1(mean(rs.map((r) => f(r.lines[way]))));
      console.log(`${on}${w === "" ? "" : `, with ${w}`}: ${rs.length} fights`);
      for (const way of WAYS) console.log(`  ${way.padEnd(6)} health ${of(way, (l) => l.hp).padStart(5)}  turns ${of(way, (l) => l.turns)}  laid ${of(way, (l) => l.laid)} (${of(way, (l) => l.laidOn1)} on turn 1), ${of(way, (l) => l.activated)} activations, ${of(way, (l) => l.taken)} taken, ${of(way, (l) => l.stood)} standing  the train did ${Math.round(100 * mean(rs.map((r) => r.lines[way].trainDid / Math.max(1, r.lines[way].dealt))))}%  last blow the train's ${share(rs, (r) => r.lines[way].lastByTrain)}%${withs.length > 1 ? `  Buck's card laid on turn 1 ${share(rs, (r) => r.lines[way].gift1)}%` : ""}  lost ${rs.filter((r) => r.lines[way].hp <= 0).length}`);
      const gain = rs.map((r) => r.lines.may.hp - r.lines.never.hp);
      const sooner = rs.map((r) => r.lines.never.turns - r.lines.may.turns);
      const plain = rs.map((r) => r.lines.two.hp - r.lines.none.hp);
      console.log(`  laying is worth ${n1(mean(gain))} health (give or take ${n1(give(gain))}) and ${n1(mean(sooner))} turns to the best line; two laid on turn 1 ${n1(mean(plain))} (${n1(give(plain))}) to a person`);
      for (const t of [0, 1] as const) {
        const look = rs.flatMap((r) => r.look[t] ?? []);
        console.log(`  turn ${t + 1} on the page: a lay leaves her ${n1(mean(look.map((l) => l.lay.hp)))} and the foes ${n1(mean(look.map((l) => l.lay.foes)))}; no lay ${n1(mean(look.map((l) => l.no.hp)))} and ${n1(mean(look.map((l) => l.no.foes)))}; the lay is the better in ${look.filter(shows).length} of ${look.length}`);
      }
    }
  }
}

/** The same in a line for each difficulty and each of Buck's cards, to hold one try of the fight against another. */
export function brief(rows: readonly Row[]): void {
  for (const on of ["regular", "hard"] as const) {
    const all = rows.filter((r) => r.on === on);
    const withs = [...new Set(all.map((r) => r.with))].sort();
    for (const w of withs.length > 1 ? ["", ...withs] : withs) {
      const rs = all.filter((r) => w === "" || r.with === w);
      const of = (way: Way, f: (l: Line) => number): string => n1(mean(rs.map((r) => f(r.lines[way]))));
      const ends = (way: Way): string => `${way} ${of(way, (l) => l.hp)}/${of(way, (l) => l.turns)}`;
      const train = (way: Way): string => `[laid ${of(way, (l) => l.laid)}, ${of(way, (l) => l.laidOn1)} on 1; active ${of(way, (l) => l.activated)}; taken ${of(way, (l) => l.taken)}; stood ${of(way, (l) => l.stood)}; did ${Math.round(100 * mean(rs.map((r) => r.lines[way].trainDid / Math.max(1, r.lines[way].dealt))))}%; last ${share(rs, (r) => r.lines[way].lastByTrain)}%; Buck's on 1 ${share(rs, (r) => r.lines[way].gift1)}%]`;
      console.log(`${on === "hard" ? "H" : "R"} ${w.padEnd(11)} ${ends("never")}  ${ends("may")} ${train("may")}  ${ends("keeps")} ${train("keeps")}  ${ends("two")}  ${ends("none")}  page: turn 1 ${share(rs, (r) => shows(r.look[0]))}%, turn 2 ${share(rs, (r) => shows(r.look[1]))}%`);
    }
  }
}

/** A line in words, as the text game tells it. */
function story(game: Game, start: GameState, l: Line): string {
  let s = start;
  const out: string[] = [];
  for (const a of l.actions) {
    const e = encOf(s);
    const name = (uid: number): string => kindOf(s, uid);
    if (a.t === "play") out.push(`T${e.turn} play ${name(a.card as number)}${a.target === null ? "" : ` at ${a.target}`}`);
    if (a.t === "endTurn") out.push(`T${e.turn} end ${a.payload.replace(/(\d+)@/g, (_, u: string) => `${name(Number(u))}@`)}`);
    const r = step(game, s, a);
    if (!r.ok || r.state.screen.screen !== "encounter") break;
    s = r.state;
    if (a.t === "endTurn") out.push(`   -> hp ${s.run.hp}, foes ${encOf(s).enemies.map((f) => f.hp).join(" ")}`);
  }
  return out.join("\n");
}

/** The game to read: this tree's, or what the module at `--try` makes of it (`export const tried = (game) => game`). */
async function gameFor(path: string | undefined): Promise<Game> {
  return path === undefined ? built : ((await import(path)) as { readonly tried: (g: Game) => Game }).tried(built);
}


type Job = { readonly try?: string; readonly beam: number };
if (isMainThread && process.argv[1]?.endsWith("opening.ts")) {
  const { values: o } = parseArgs({ options: { runs: { type: "string", default: "40" }, from: { type: "string", default: "0" }, on: { type: "string", default: "both" }, beam: { type: "string", default: "12" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, show: { type: "string" }, try: { type: "string" }, brief: { type: "boolean", default: false } } });
  const on: Difficulty[] = o.on === "both" ? ["regular", "hard"] : [o.on as Difficulty];
  if (o.show !== undefined) {
    const game = await gameFor(o.try);
    for (const d of on)
      for (const op of openings(game, Number(o.show), d))
        for (const [name, l] of Object.entries(rowsOf(game, Number(o.show), d, Number(o.beam)).find((r) => r.with === op.with)!.lines)) console.log(`${d} seed ${o.show} with ${op.with}, ${name}: health ${l.hp}, ${l.turns} turns\n${story(game, op.s, l)}`);
  } else {
    const started = performance.now();
    const jobs = on.flatMap((d) => Array.from({ length: Number(o.runs) }, (_, i) => ({ seed: Number(o.from) + i + 1, on: d })));
    const rows: Row[] = [];
    await Promise.all(
      Array.from({ length: Math.min(jobs.length, Number(o.threads)) }, () =>
        new Promise<void>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { ...(o.try === undefined ? {} : { try: o.try }), beam: Number(o.beam) } satisfies Job });
          w.on("message", (m: Row[]) => {
            rows.push(...m);
            const j = jobs.shift();
            w.postMessage(j ?? null);
            if (j === undefined) ok();
          });
          w.once("error", no);
        }),
      ),
    );
    (o.brief ? brief : print)(rows);
    console.log(`${Math.round((performance.now() - started) / 1000)} s.`);
  }
} else if (!isMainThread && (workerData as Job | null)?.beam !== undefined) {
  const j = workerData as Job;
  const game = await gameFor(j.try);
  parentPort!.on("message", (m: { readonly seed: number; readonly on: Difficulty } | null) => {
    if (m === null) return parentPort!.close();
    parentPort!.postMessage(rowsOf(game, m.seed, m.on, j.beam));
  });
  parentPort!.postMessage([]);
}
