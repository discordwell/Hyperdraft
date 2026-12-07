// A run log against a named bot (BRIEF 5.13): at each decision the player made, what the bot would have chosen from
// the same observation; the agreement by kind of decision; and the disagreements a rollout measures, the player's
// choice and the bot's each played on by the bot from the same state (the same seed-keyed rolls follow both, so the
// pair differs only by the choice). A fight's choice is measured by the HP the fight ends on; a choice between fights
// by how the run ends. Each pair is played over several futures, the run's own and others with its seed changed, and
// the cost is their mean: one playout of the rest of a run is one draw of the cards to come, not a measure (ux look,
// 2026-12-06, defect 5). The disagreements where the player's choice came out ahead are what the bots do not know.

import type { Action, Game, GameState } from "@yard/core";
import { legalAction, observe, seed, step } from "@yard/core";
import { nameActions } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { publicModel } from "./model.ts";
import type { DecisionKind, ReadRun } from "./runlog-read.ts";
import { decisionKind, flatEvents } from "./runlog-read.ts";

export type CompareRow = {
  readonly run: string;
  readonly n: number;
  readonly kind: DecisionKind;
  readonly act: number;
  readonly day: number;
  readonly case: string | null;
  readonly turn: number | null;
  readonly player: string;
  readonly bot: string;
  /** The two choices as the text game names them. */
  readonly playerName: string;
  readonly botName: string;
  readonly agree: boolean;
  /**
   * Measured disagreements only: what the player's choice cost against the bot's, in the rollout's units (a fight: HP
   * at the fight's end; between fights: points, 10 a case won and 100 the run won, plus HP/10), the mean over
   * `futures` paired playouts. Positive: the bot's choice came out ahead; negative: the player's did.
   */
  readonly cost?: number;
  /** How many futures the cost is the mean of, and the lowest and highest cost among them. */
  readonly futures?: number;
  readonly range?: readonly [number, number];
  /** The pair's playouts in the run's own future. */
  readonly rollout?: { readonly player: RolloutOutcome; readonly bot: RolloutOutcome };
};

/** How a rollout ended: a fight's HP (and whether it was lost), or the run's result, cases won and HP. */
export type RolloutOutcome =
  | { readonly fight: true; readonly hp: number; readonly lost: boolean; readonly turns: number }
  | { readonly fight: false; readonly result: string; readonly casesWon: number; readonly act: number; readonly hp: number };

export type CompareOptions = {
  /** A fresh bot of the named preset. */
  readonly makeBot: () => Bot;
  /** Disagreements measured per run: in fights, and between them (a rollout of the rest of the run each side). */
  readonly fightRollouts: number;
  readonly runRollouts: number;
  /** Actions a rollout may take before it stops where it is. */
  readonly cap?: number;
  /**
   * Futures each measured pair is played over (default 1): the run's own, then the state with its seed changed, the
   * same for both sides, so each pair still differs only by the choice while the cards to come differ between pairs.
   */
  readonly futures?: number;
};

const FIGHT: ReadonlySet<DecisionKind> = new Set(["play", "spend", "scry", "hand"]);

/** The bot plays on from `state` after `first`, until the fight ends (fight) or the run does. */
function rollout(game: Game, state: GameState, first: Action, makeBot: () => Bot, fight: boolean, cap: number): RolloutOutcome {
  const enc0 = state.screen.screen === "encounter" ? state.screen.enc.key : null;
  let hp = state.run.hp;
  let turns = state.screen.screen === "encounter" ? state.screen.enc.turn : 0;
  let casesWon = 0;
  let s = state;
  const bot = makeBot();
  bot.reset();
  let action: Action | null = first;
  for (let i = 0; i < cap && action !== null; i++) {
    const r = step(game, s, action, { events: true });
    if (!r.ok) break;
    for (const e of flatEvents(r.events)) {
      if (e.e === "hp" && e.unit.unit === "player") hp = e.after;
      if (e.e === "turnStarted") turns = e.turn;
      if (e.e === "encounterEnded") {
        if (e.result === "victory") casesWon++;
        if (fight) return { fight: true, hp: e.result === "loss" ? 0 : hp, lost: e.result === "loss", turns: e.turn };
      }
    }
    s = r.state;
    if (s.screen.screen === "over") break;
    if (fight && (s.screen.screen !== "encounter" || s.screen.enc.key !== enc0)) break;
    const d = bot.decide(observe(game, s), publicModel(game, s));
    action = legalAction(game, s, d.key)?.action ?? null;
  }
  if (fight) return { fight: true, hp: s.run.hp, lost: s.screen.screen === "over" && s.screen.result === "lost", turns };
  return { fight: false, result: s.screen.screen === "over" ? s.screen.result : "unfinished", casesWon, act: s.run.act, hp: s.run.hp };
}

/** A key as the text game names it in `s`, or the key. */
function nameOf(game: Game, s: GameState, key: string): string {
  const l = legalAction(game, s, key);
  return l === null ? key : (nameActions(game, s, [l])[0]?.name ?? key);
}

function score(o: RolloutOutcome): number {
  return o.fight ? o.hp : (o.result === "won" ? 100 : 0) + 10 * o.casesWon + o.hp / 10;
}

/** The state with every roll still to come drawn again (rule 129 keys each roll to the run's seed): future `k`, 0 the run's own. */
function future(s: GameState, k: number): GameState {
  return k === 0 ? s : { ...s, run: { ...s.run, seed: seed((s.run.seed ^ Math.imul(k, 0x9e3779b1)) >>> 0) } };
}

const tenth = (x: number) => Math.round(x * 10) / 10;

/** Evenly spread picks of `n` of `xs`, in order. */
function spread<T>(xs: readonly T[], n: number): T[] {
  if (xs.length <= n) return [...xs];
  if (n <= 0) return [];
  return Array.from({ length: n }, (_, i) => xs[Math.floor((i * xs.length) / n)]!);
}

/** The bot's choice at every decision of the run, and the measured disagreements. */
export function compareRun(run: ReadRun, o: CompareOptions): CompareRow[] {
  const bot = o.makeBot();
  bot.reset();
  const cap = o.cap ?? 4000;
  const rows: CompareRow[] = run.steps.map((st) => {
    const s = st.before;
    const kind = decisionKind(s, st.action);
    const d = bot.decide(st.obs, publicModel(run.game, s));
    const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
    return {
      run: run.log.header.runId,
      n: st.n,
      kind,
      act: s.run.act,
      day: s.run.day,
      case: enc?.caseId ?? null,
      turn: enc?.turn ?? null,
      player: st.entry.key,
      bot: d.key,
      playerName: nameOf(run.game, s, st.entry.key),
      botName: nameOf(run.game, s, d.key),
      agree: d.key === st.entry.key,
    };
  });
  const differ = rows.filter((r) => !r.agree);
  const measured = new Set([...spread(differ.filter((r) => FIGHT.has(r.kind)), o.fightRollouts), ...spread(differ.filter((r) => !FIGHT.has(r.kind)), o.runRollouts)].map((r) => r.n));
  return rows.map((r) => {
    if (!measured.has(r.n)) return r;
    const st = run.steps[r.n - 1]!;
    const botAction = legalAction(run.game, st.before, r.bot)?.action;
    if (botAction === undefined) return r;
    const fight = FIGHT.has(r.kind);
    const pairs = Array.from({ length: Math.max(1, o.futures ?? 1) }, (_, k) => {
      const s = future(st.before, k);
      return { player: rollout(run.game, s, st.action, o.makeBot, fight, cap), bot: rollout(run.game, s, botAction, o.makeBot, fight, cap) };
    });
    const costs = pairs.map((p) => score(p.bot) - score(p.player));
    const cost = tenth(costs.reduce((a, b) => a + b, 0) / costs.length);
    return { ...r, cost, futures: costs.length, range: [tenth(Math.min(...costs)), tenth(Math.max(...costs))] as const, rollout: pairs[0]! };
  });
}

/** Agreement by kind: decisions, agreed, and the rate. */
export function agreementOf(rows: readonly CompareRow[]): Map<DecisionKind, { n: number; agree: number }> {
  const m = new Map<DecisionKind, { n: number; agree: number }>();
  for (const r of rows) {
    const x = m.get(r.kind) ?? { n: 0, agree: 0 };
    x.n++;
    if (r.agree) x.agree++;
    m.set(r.kind, x);
  }
  return m;
}
