// What turn one of every room costs at the least (2026-12-22). For each opening of a room, a search of the turn finds
// the least health any play of it loses, so a blow no play could have stopped shows as a loss here.
//
//   node games/beast/players/openings.ts --act 2 --act 3          every room of the two acts, on Regular and on Hard
//   node games/beast/players/openings.ts --room a2_lab --hard     one room on Hard
//   flags: --openings N (40), --nodes N (1500), --regular, --hard, --json FILE
//
// Decks (openings-decks.json). Act 1: the deck the game starts with, and that deck with the first two and the first four
// cards real runs took, turn about; its cold opens have the starting deck alone. Acts 2 and 3: the decks and trophies
// real Hard runs stood with. A room before the act's middle has a deck that had reached the boss of the act before, a
// room from the middle on one that had reached the boss of its own act.
//
// A loss is his health as the fight opens less his health after the things' turn, from full health. The price of a door
// he holds is a loss he chose, so it is taken off, and every other price he pays is counted; since any blow can be
// bought off that way when the things are in the cage, the least with the door's price counted is printed beside it
// (`with the door`). The search knows the order of his draw pile, as no player does: what it cannot save, nobody can. It
// stops at `nodes` states of the turn, and an opening it stopped in may have a better play than the one it found (`cut`).

import { readFileSync, writeFileSync } from "node:fs";
import type { Action, CardId, Difficulty, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, RelicId } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, endTurnThroughEnemyTurn, handChoiceOptions, newRun, payloadsOf, playActionsOf, seed } from "../../../packages/core/src/index.ts";
import { applyInPlace, encounterState, nodeKey, pendingChoice, simIn } from "../../../packages/sim/src/index.ts";
import type { Piece } from "../content/fights.ts";
import { OWN_ROWS, PIECES, pieceCaseId } from "../content/fights.ts";
import { game as pack } from "../content/index.ts";
import { PLAN } from "../content/map.ts";
import { CAGE } from "../mechanics/types.ts";

// ---- the least a turn loses ------------------------------------------------------------------------------------------

/** Whether the price of a held door is a loss he chose, taken off, or counted like any other. */
export type DoorPrice = "chosen" | "counted";

/** The least health the turn can lose, the plays that lose it (the last ends the turn), whether the search stopped before it had seen every play, and what the turn loses with nothing played. */
export type Least = { readonly loss: number; readonly line: readonly Action[]; readonly cut: boolean; readonly bare: number };

/** One way through the turn, by what it has played: a state, and what ending the turn there loses. */
type Way = { readonly state: GameState; readonly loss: number; readonly line: readonly Action[] };

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const heldFor = (blocks: readonly EventBlock[]): number =>
  flat(blocks).reduce((n, e) => (e.e === "mech" && e.by === CAGE && e.ev === "held" ? n + e.n : n), 0);

/** What ending the turn here loses, through the things' turn, with the way of ending it that loses least. */
function endedHere(game: Game, state: GameState, hp: number, door: DoorPrice): { readonly loss: number; readonly end: Action } {
  const menu = payloadsOf(game).menu(simIn(game, state));
  let least = { loss: Infinity, end: { t: "endTurn", payload: menu[0]! } as Action };
  for (const payload of menu) {
    const log = createLog(door === "chosen" && menu.length > 1);
    const es = encSim({ game, state: cloneState(state), log });
    if (!endTurnThroughEnemyTurn(es, payload) && es.enc.outcome === null) endTurnThroughEnemyTurn(es, payloadsOf(game).none(es));
    const chosen = log.enabled ? heldFor(log.take()) : 0;
    const loss = Math.max(0, hp - es.run.hp - chosen);
    if (loss < least.loss) least = { loss, end: { t: "endTurn", payload } };
    if (loss === 0) break;
  }
  return least;
}

/** The choices open in this state of his turn: his plays, or each answer to what a card asks (a look at the draw pile is answered as the search player answers it). */
function choices(es: EncSim): readonly Action[] {
  const pending = es.enc.pending;
  if (pending === null) return playActionsOf(es);
  return pending.choice.choice === "scryPlace" ? [pendingChoice(es)] : handChoiceOptions(es.enc);
}

/**
 * The least health any play of this turn loses, searched on from the way that loses least so far, and among equals from
 * the last one found. It stops at `enough`, which answers "can he lose no more than this?" at a fraction of
 * the work.
 */
export function leastLoss(game: Game, opening: GameState, nodes: number, door: DoorPrice = "chosen", enough = 0): Least {
  const hp = opening.run.hp;
  const at = endedHere(game, opening, hp, door);
  let best = { loss: at.loss, line: [at.end] as readonly Action[] };
  // The ways through the turn still to be played on, by what they lose so far.
  const open = new Map<number, Way[]>([[at.loss, [{ state: opening, loss: at.loss, line: [] }]]]);
  const seen = new Set<string>([nodeKey(simIn(game, opening))]);
  while (best.loss > enough && open.size > 0) {
    const least = Math.min(...open.keys());
    const ways = open.get(least)!;
    const way = ways.pop()!;
    if (ways.length === 0) open.delete(least);
    for (const a of choices(simIn(game, way.state))) {
      if (seen.size >= nodes) return { ...best, cut: true, bare: at.loss };
      const state = cloneState(way.state);
      const es = simIn(game, state);
      applyInPlace(es, a);
      const over = es.enc.outcome !== null;
      const asks = es.enc.pending !== null && !over;
      const key = asks ? `${nodeKey(es)}?${JSON.stringify(es.enc.pending)}` : nodeKey(es);
      if (seen.has(key)) continue;
      seen.add(key);
      const line = [...way.line, a];
      // A card that still asks is no place to end the turn: the way stands where it stood before the card.
      const here = over ? { loss: Math.max(0, hp - es.run.hp), end: null } : asks ? null : endedHere(game, state, hp, door);
      if (here !== null && here.loss < best.loss) best = { loss: here.loss, line: here.end === null ? line : [...line, here.end] };
      if (best.loss <= enough) break;
      if (over) continue;
      const next: Way = { state, loss: here?.loss ?? way.loss, line };
      const into = open.get(next.loss);
      if (into === undefined) open.set(next.loss, [next]);
      else into.push(next);
    }
  }
  return { ...best, cut: false, bare: at.loss };
}

// ---- the rooms and their decks ---------------------------------------------------------------------------------------

type Board = { readonly deck: readonly string[]; readonly trophies: readonly string[] };
type Decks = { readonly takes: readonly (readonly string[])[]; readonly boards: Readonly<Record<"act1" | "act2" | "act3", readonly Board[]>> };
const DECKS = JSON.parse(readFileSync(new URL("./openings-decks.json", import.meta.url), "utf8")) as Decks;

/** The cards taken that Act 1's rooms are opened with, turn about. */
export const TAKEN = [0, 2, 4] as const;

/** The rooms a player can meet, in the acts' order (the probe's two measured fights are on no map). */
export const ROOMS: readonly Piece[] = PIECES.filter((p) => p.kind !== "probe");

/** The row the acts' middle room stands on, counted from 0 as the plan counts. */
const MIDDLE_ROW = PLAN.counts!["hard"]!.before!.row;
const pastMiddle = (p: Piece): boolean => p.kind === "middle" || p.kind === "post" || p.kind === "boss" || (OWN_ROWS[pieceCaseId(p)] ?? 0) >= MIDDLE_ROW;

/** What a deck of the room's nth opening holds: the words `card` and `card+tier`, and its trophies. */
export function boardOf(game: Game, p: Piece, nth: number, difficulty: Difficulty): Board {
  if (p.act > 1) {
    const from = DECKS.boards[p.act === 2 ? (pastMiddle(p) ? "act2" : "act1") : pastMiddle(p) ? "act3" : "act2"];
    return from[nth % from.length]!;
  }
  const { run } = newRun(game, { seed: seed(1), difficulty });
  const start = Object.values(run.deck).map((c) => (c.tier > 0 ? `${c.card}+${c.tier}` : c.card));
  const taken = p.kind === "open" ? 0 : TAKEN[nth % TAKEN.length]!;
  return { deck: [...start, ...DECKS.takes[nth % DECKS.takes.length]!.slice(0, taken)], trophies: run.relics };
}

/** The room's nth opening: the fight as his first turn starts, his hand dealt. */
export function openingOf(game: Game, p: Piece, nth: number, difficulty: Difficulty): GameState {
  const { deck, trophies } = boardOf(game, p, nth, difficulty);
  const cards = deck.map((c) => {
    const [card, tier] = c.split("+") as [CardId, string | undefined];
    return { card, upgraded: tier !== undefined, tier: Number(tier ?? 0) };
  });
  return encounterState(game, { caseId: pieceCaseId(p), difficulty, soured: false, deck: cards, relics: trophies as readonly RelicId[], flags: [], hp: game.content.economy.maxHp, act: p.act }, nth + 1);
}

/** What a room may cost on turn one under the best play (2026-12-22, the design's rule for a fight's first turn): an ordinary room nothing, a Hard fight or a boss 5, in nine openings of ten. */
export const MAY_COST = (p: Piece): number => (p.kind === "hard" || p.kind === "boss" ? 5 : 0);
export const NINE_OF_TEN = 0.9;

// ---- the script ------------------------------------------------------------------------------------------------------

export type RoomRead = {
  readonly act: number;
  readonly room: string;
  readonly kind: string;
  readonly difficulty: Difficulty;
  readonly may: number;
  /** The least loss of each opening, in order, the same with a held door's price counted, and what ending the turn at once would lose. */
  readonly loss: readonly number[];
  readonly door: readonly number[];
  readonly bare: readonly number[];
  /** The openings the search stopped in with a loss still standing. */
  readonly cut: number;
};

export function readRoom(game: Game, p: Piece, difficulty: Difficulty, openings: number, nodes: number): RoomRead {
  const all = Array.from({ length: openings }, (_, i) => {
    const opening = openingOf(game, p, i, difficulty);
    const chosen = leastLoss(game, opening, nodes);
    // The best line held no door: no line that counts the price loses less.
    const end = chosen.line.at(-1)!;
    const counted = end.t === "endTurn" && end.payload === "hold" ? leastLoss(game, opening, nodes, "counted", chosen.loss) : chosen;
    return { ...chosen, door: counted.loss, cut: chosen.cut || counted.cut };
  });
  return { act: p.act, room: p.key, kind: p.kind, difficulty, may: MAY_COST(p), loss: all.map((x) => x.loss), door: all.map((x) => x.door), bare: all.map((x) => x.bare), cut: all.filter((x) => x.cut).length };
}

const median = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[xs.length >> 1]!;
const share = (xs: readonly number[], over: number): number => xs.filter((x) => x > over).length / xs.length;
/** Whether the room keeps the rule on these openings. */
export const keeps = (r: Pick<RoomRead, "loss" | "may">): boolean => share(r.loss, r.may) <= 1 - NINE_OF_TEN + 1e-9;

const pct = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);

function lineOf(r: RoomRead): string {
  const taken = r.act > 1 || r.kind === "open" ? "" : `  by cards taken ${TAKEN.map((t, k) => `${t}: ${pct(share(r.loss.filter((_, i) => i % TAKEN.length === k), 0)).trim()}`).join(", ")}`;
  return `${keeps(r) ? "  " : "x "}act ${r.act} ${r.kind.padEnd(6)} ${r.room.padEnd(16)} ${r.difficulty.padEnd(7)} loses in ${pct(share(r.loss, 0))}  median ${String(median(r.loss)).padStart(2)}  worst ${String(Math.max(...r.loss)).padStart(2)}  over ${r.may}: ${pct(share(r.loss, r.may))}  with the door ${pct(share(r.door, 0))}, ${String(median(r.door)).padStart(2)}, ${String(Math.max(...r.door)).padStart(2)}  nothing played ${String(median(r.bare)).padStart(2)}${r.cut > 0 ? `  cut ${r.cut}` : ""}${taken}`;
}

function main(argv: readonly string[]): void {
  const all = (flag: string): string[] => argv.flatMap((a, i) => (a === flag ? [argv[i + 1] ?? ""] : []));
  const one = (flag: string, or: number): number => Number(all(flag).at(-1) ?? or);
  const acts = all("--act").map(Number);
  const rooms = all("--room");
  const both = argv.includes("--regular") === argv.includes("--hard");
  const difficulties: Difficulty[] = both ? ["regular", "hard"] : argv.includes("--hard") ? ["hard"] : ["regular"];
  const picked = ROOMS.filter((p) => (acts.length === 0 || acts.includes(p.act)) && (rooms.length === 0 || rooms.includes(p.key)));
  const out: RoomRead[] = [];
  for (const p of picked) {
    for (const d of difficulties) {
      const r = readRoom(pack, p, d, one("--openings", 40), one("--nodes", 1500));
      out.push(r);
      console.log(lineOf(r));
    }
  }
  const file = all("--json").at(-1);
  if (file !== undefined) writeFileSync(file, `${JSON.stringify(out)}\n`);
  console.log(`${out.filter((r) => !keeps(r)).length} of ${out.length} break the rule (x): over its number in more than one opening of ten`);
}

if (import.meta.main) main(process.argv.slice(2));
