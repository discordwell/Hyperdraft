// The footer's summary (format.ts RunSummary), folded over a run's steps: the recorder folds the steps as they are
// played and the reading tool folds the replayed ones, so the summary a log carries is the one its replay gives.
// Read from the events step returns, never from the screen: one step can end a case and start the next. The fold's
// state is plain JSON (TallyState), so a recorder saved with the run picks it up after a reload, and an undo puts back
// the copy taken before the step it takes back.

import type { Action, EventBlock, Game, GameState, LogEntry } from "@yard/core";
import type { CaseLine, EndedAt, RunSummary } from "./format.ts";

type OpenCase = {
  readonly case: string;
  readonly name: string;
  readonly tier: string;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  readonly turns: number;
  /** Damage the player dealt, as [turn, damage] pairs in turn order. */
  readonly dealt: readonly (readonly [number, number])[];
};

/** The fold as plain JSON. */
export type TallyState = {
  readonly lines: readonly CaseLine[];
  readonly open: OpenCase | null;
  readonly turn: number;
  readonly hp: number;
  readonly act: number;
  readonly day: number;
  readonly by: string | null;
  readonly result: "won" | "lost" | null;
};

function caseOf(game: Game, id: string, act: number, day: number, hp: number, turn: number): OpenCase {
  const def = (game.content.cases as Readonly<Record<string, { readonly name: string; readonly tier: string } | undefined>>)[id];
  return { case: id, name: def?.name ?? id, tier: def?.tier ?? "?", act, day, hpStart: hp, turns: turn, dealt: [] };
}

function closed(c: OpenCase, how: CaseLine["how"], hp: number): CaseLine {
  let biggest: CaseLine["biggest"] = null;
  for (const [turn, dealt] of c.dealt) if (dealt > 0 && (biggest === null || dealt > biggest.dealt)) biggest = { turn, dealt };
  return { case: c.case, name: c.name, tier: c.tier, act: c.act, day: c.day, how, turns: c.turns, hpLost: Math.max(0, c.hpStart - hp), biggest };
}

function addDealt(c: OpenCase, turn: number, n: number): OpenCase {
  const has = c.dealt.some(([t]) => t === turn);
  const dealt = has ? c.dealt.map(([t, d]) => [t, t === turn ? d + n : d] as const) : [...c.dealt, [turn, n] as const];
  return { ...c, dealt };
}

/** The fold before a run's first step: newRun starts inside the cold open with no events (core new-run.ts). */
export function startTally(game: Game, start: GameState): TallyState {
  const s = start.screen;
  const r = start.run;
  const open = s.screen === "encounter" ? caseOf(game, s.enc.caseId, r.act, r.day, r.hp, s.enc.turn) : null;
  return { lines: [], open, turn: s.screen === "encounter" ? s.enc.turn : 0, hp: r.hp, act: r.act, day: r.day, by: null, result: null };
}

type Label = { readonly block: string; readonly label: string };

/** The fold after one more step. */
export function tallyStep(game: Game, t0: TallyState, _action: Action, events: readonly EventBlock[], after: GameState): TallyState {
  let t: TallyState = t0;
  const lines: CaseLine[] = [...t0.lines];
  const walk = (entries: readonly LogEntry[], labels: readonly Label[]): void => {
    for (const x of entries) {
      if ("block" in x) {
        walk(x.children, [...labels, { block: x.block, label: x.label }]);
        continue;
      }
      switch (x.e) {
        case "day":
          t = { ...t, act: x.act, day: x.day };
          break;
        case "encounterStarted":
          t = { ...t, turn: 1, open: caseOf(game, x.case, t.act, t.day, t.hp, 1) };
          break;
        case "turnStarted":
          t = { ...t, turn: x.turn, open: t.open === null ? null : { ...t.open, turns: x.turn } };
          break;
        case "hp":
          if (x.unit.unit === "player") {
            t = { ...t, hp: x.after };
            if (x.delta < 0) {
              const actor = labels.findLast((l) => l.block === "enemyAct" || l.block === "sceneAct");
              t = { ...t, by: x.cause === "bleeding" ? "bleeding" : (actor?.label ?? labels[labels.length - 1]?.label ?? null) };
            }
          } else if (x.delta < 0 && t.open !== null) {
            t = { ...t, open: addDealt(t.open, t.turn, -x.delta) };
          }
          break;
        case "encounterEnded":
          if (t.open !== null) lines.push(closed({ ...t.open, turns: x.turn }, x.result === "loss" ? "lost" : (x.way ?? "cracked"), x.result === "loss" ? 0 : t.hp));
          t = { ...t, open: null };
          break;
        case "runEnded":
          t = { ...t, result: x.result };
          break;
        default:
          break;
      }
    }
  };
  walk(events, []);
  return { ...t, lines, hp: after.run.hp, act: after.run.act, day: after.run.day };
}

/**
 * The summary of the run as it stands in `state`: `open` unless it ended ("abandoned" for a footer; a reader reads a
 * log with no footer as "unfinished").
 */
export function tallySummary(t: TallyState, state: GameState, open: "abandoned" | "unfinished" = "abandoned"): RunSummary {
  const run = state.run;
  const s = state.screen;
  const result = s.screen === "over" ? s.result : (t.result ?? open);
  const enc = s.screen === "encounter" ? s.enc : null;
  const last = t.lines[t.lines.length - 1] ?? null;
  const lost = result === "lost";
  const ended: EndedAt = {
    screen: s.screen,
    act: run.act,
    day: run.day,
    case: enc?.caseId ?? (lost ? (last?.case ?? null) : null),
    turn: enc?.turn ?? (lost ? (last?.turns ?? null) : null),
    by: lost ? t.by : null,
  };
  const deck = Object.values(run.deck)
    .sort((a, b) => a.uid - b.uid)
    .map((c) => `${c.card}${c.tier > 0 ? "+" : ""}`);
  const cases = t.open === null ? t.lines : [...t.lines, closed(t.open, "open", run.hp)];
  return { result, act: run.act, day: run.day, hp: run.hp, maxHp: run.maxHp, gold: run.gold, deck, relics: [...run.relics], cases, ended };
}
