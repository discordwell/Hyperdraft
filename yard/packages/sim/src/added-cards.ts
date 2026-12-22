// What a card that is only middling costs a deck that was CHOSEN (the owner, 2026-12-22, BRIEF 5.101: "adding a card
// that's kind of mid is a cost"). In a run whose cards are drawn at random a new card is as good as the rest of the deck,
// so such runs cannot show that cost. Here a player's own decks are kept as they reach a fight, and the same fight is
// played again on the same seeds with nothing added, with one more of the cards that player nearly always leaves, with
// three, and with three dead cards. The dead cards are the check: where even they cost nothing, the measure sees nothing.

import type { CardId, Difficulty, Game, GameState } from "@yard/core";
import { caseDef, cloneState, createCard, gainPlace, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { CaseTier } from "@yard/core";
import type { CaseBoard } from "./case-bench.ts";
import { replayBoards } from "./case-bench.ts";
import { RunRecord } from "./kit-record.ts";
import { mix, publicModel, unit } from "./model.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

export type Offer = { readonly act: number; readonly offered: readonly string[]; readonly took: string | null };
export type Kept = CaseBoard & { readonly act: number; readonly deck: readonly string[] };
/** One whole run: how it ended, what it was offered, and its board at every fight of the tiers asked for. */
export type BoardRun = { readonly seed: number; readonly result: string; readonly act: number; readonly offers: readonly Offer[]; readonly boards: readonly Kept[] };

export const ARMS = { none: 0, one: 1, three: 3, dead: 3 } as const;
export type Arm = keyof typeof ARMS;
/** One board in one arm: a fight a shuffle, health lost (a lost fight costs all it came with). */
export type ArmRow = { readonly seed: number; readonly act: number; readonly caseId: string; readonly arm: Arm; readonly cards: readonly string[]; readonly fights: readonly { readonly won: boolean; readonly lost: number; readonly turns: number }[] };

export type BoardRunJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seed: number; readonly difficulty: Difficulty; readonly tiers: readonly CaseTier[] };
export type ArmJob = { readonly game: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly board: Kept; readonly arm: Arm; readonly cards: readonly string[]; readonly samples: number };

export function boardRun(game: Game, spec: BotSpec, runSeed: number, difficulty: Difficulty, tiers: readonly CaseTier[]): BoardRun {
  const bot = makeBot(game, spec);
  bot.reset();
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty });
  const record = new RunRecord(game, state);
  const boards: Kept[] = [];
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    const { key } = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`${bot.name} chose ${key}, which is not legal`);
    const next = step(game, state, legal.action, { events: true });
    if (!next.ok) throw new Error(`the game refused ${key}, which it had listed`);
    record.step(state, obs, legal.action, next.state, next.events);
    if (state.screen.screen !== "encounter" && next.state.screen.screen === "encounter") {
      const caseId = next.state.screen.enc.caseId;
      if (tiers.includes(caseDef(game.content, caseId).tier)) {
        boards.push({ seed: runSeed, day: state.run.day, act: state.run.act, caseId, board: state, follow: legal.action, deck: Object.values(state.run.deck).map((c) => c.card) });
      }
    }
    state = next.state;
  }
  const { result, act, cards } = record.finish(state);
  return { seed: runSeed, result, act, offers: cards.filter((c) => c.from === "reward"), boards };
}

export async function boardRunJob(job: BoardRunJob): Promise<BoardRun> {
  return boardRun(await loadGame(job.game), job.spec, job.seed, job.difficulty, job.tiers);
}

export type Left = { readonly card: string; readonly offered: number; readonly took: number };

/** The cards the player nearly always leaves: offered `least` times or more, taken at most `share` of them; the most offered first. */
export function leftCards(offers: readonly Offer[], least = 10, share = 0.1): Left[] {
  const n = new Map<string, { offered: number; took: number }>();
  for (const o of offers) {
    for (const c of new Set(o.offered)) {
      const e = n.get(c) ?? { offered: 0, took: 0 };
      e.offered++;
      if (o.took === c) e.took++;
      n.set(c, e);
    }
  }
  return [...n].map(([card, e]) => ({ card, ...e })).filter((e) => e.offered >= least && e.took <= share * e.offered).sort((a, b) => b.offered - a.offered || (a.card < b.card ? -1 : 1));
}

/** The cards `arm` adds to `board`: `three` begins with the card of `one`, and every board draws its own. */
export function addedTo(board: Kept, arm: Arm, left: readonly string[], dead: string): string[] {
  if (arm === "dead") return [dead, dead, dead];
  const order = [...left].sort((a, b) => roll(board, a) - roll(board, b) || (a < b ? -1 : 1));
  return order.slice(0, ARMS[arm]);
}
const roll = (b: Kept, card: string): number => unit(mix(b.seed, b.act, ...[...card].map((c) => c.charCodeAt(0))));

/** `state` with `cards` added to the deck as a reward adds them, unimproved. */
export function withCards(state: GameState, cards: readonly string[]): GameState {
  const s = cloneState(state);
  for (const c of cards) createCard(s.run, c as CardId, 0, "run", gainPlace(s));
  return s;
}

export function armRow(game: Game, spec: BotSpec, job: Omit<ArmJob, "game" | "spec">): ArmRow {
  const { board, arm, cards, samples, difficulty } = job;
  const [played] = replayBoards(game, spec, [{ ...board, board: withCards(board.board!, cards) }], samples, difficulty);
  const fights = played!.fights.map((f) => ({ won: f.result === "won", lost: Math.max(0, f.hpStart - f.hpEnd), turns: f.turns }));
  return { seed: board.seed, act: board.act, caseId: board.caseId, arm, cards, fights };
}

export async function armJob(job: ArmJob): Promise<ArmRow> {
  return armRow(await loadGame(job.game), job.spec, job);
}

const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);

export type ArmRead = { readonly boards: number; readonly won: number; readonly lost: number; readonly wonGap: readonly [number, number, number]; readonly lostGap: readonly [number, number, number] };

/** Each arm of one fight against `none`, board by board; the gap and its 95% interval from drawing the boards again. */
export function readArms(rows: readonly ArmRow[], tries = 1000): Map<Arm, ArmRead> {
  const by = new Map<string, Map<Arm, ArmRow>>();
  for (const r of rows) by.set(`${r.seed}`, (by.get(`${r.seed}`) ?? new Map<Arm, ArmRow>()).set(r.arm, r));
  const out = new Map<Arm, ArmRead>();
  for (const arm of Object.keys(ARMS) as Arm[]) {
    const pairs = [...by.values()].flatMap((m) => (m.has("none") && m.has(arm) ? [[m.get("none")!, m.get(arm)!] as const] : []));
    if (pairs.length === 0) continue;
    const won = (r: ArmRow): number => mean(r.fights.map((f) => (f.won ? 1 : 0)));
    const lost = (r: ArmRow): number => mean(r.fights.map((f) => f.lost));
    const gap = (f: (r: ArmRow) => number): readonly [number, number, number] => {
      const d = pairs.map(([a, b]) => f(b) - f(a));
      const again = Array.from({ length: tries }, (_, t) => mean(d.map((_, i) => d[Math.floor(unit(mix(t, i)) * d.length)]!))).sort((a, b) => a - b);
      return [mean(d), again[Math.floor(0.025 * tries)]!, again[Math.floor(0.975 * tries)]!];
    };
    out.set(arm, { boards: pairs.length, won: mean(pairs.map(([, b]) => won(b))), lost: mean(pairs.map(([, b]) => lost(b))), wonGap: gap(won), lostGap: gap(lost) });
  }
  return out;
}
