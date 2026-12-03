// The result of a session so far, read from a replay of its log, never from
// the player's own account: won, lost or in progress, where the run stands,
// and HP lost and turns taken in each encounter.

import { observe } from "@yard/core";
import type { Game, GameEvent, LogEntry } from "@yard/core";
import { replay } from "./session.ts";
import type { LogLine, SessionMeta } from "./session.ts";

export type EncounterSummary = {
  readonly case: string;
  readonly name: string;
  readonly act: number;
  readonly day: number;
  /** The log lines played in it: from the first action taken in it to the one that ended it. */
  readonly lines: readonly [number, number];
  readonly result: "victory" | "loss" | "in progress";
  readonly turns: number;
  readonly hpStart: number;
  readonly hpEnd: number;
  /** Damage, Bleeding and Stalling taken; heals are not netted out. */
  readonly hpLost: number;
};

export type Summary = {
  readonly seed: number;
  readonly difficulty: string;
  readonly result: "won" | "lost" | "in progress";
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  readonly lines: number;
  readonly rejected: number;
  readonly encounters: readonly EncounterSummary[];
};

function flat(entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] {
  for (const e of entries) {
    if ("block" in e) flat(e.children, out);
    else out.push(e);
  }
  return out;
}

type Open = { case: string; name: string; act: number; day: number; first: number; hpStart: number; hpLost: number };

export function summarize(game: Game, meta: SessionMeta, lines: readonly LogLine[], rejected: number): Summary {
  const done: EncounterSummary[] = [];
  let open: Open | null = null;
  // The cold open starts inside newRun, which logs nothing.
  const startState = replay(game, meta, lines, { to: 0 });
  const begin = (caseId: string, name: string, act: number, day: number, line: number, hp: number): Open => ({ case: caseId, name, act, day, first: line, hpStart: hp, hpLost: 0 });
  if (startState.screen.screen === "encounter") {
    const obs = observe(game, startState);
    const name = obs.screen.view === "encounter" ? obs.screen.case.name : startState.screen.enc.caseId;
    open = begin(startState.screen.enc.caseId, name, startState.run.act, startState.run.day, 1, startState.run.hp);
  }
  const final = replay(game, meta, lines, {
    visit: ({ line, before, after, events }) => {
      let hp = before.run.hp;
      for (const e of flat(events)) {
        if (e.e === "hp" && e.unit.unit === "player") {
          if (open !== null && e.delta < 0) open.hpLost -= e.delta;
          hp = e.after;
        } else if (e.e === "encounterStarted") {
          const obs = observe(game, after);
          const name = obs.screen.view === "encounter" && obs.screen.case.id === e.case ? obs.screen.case.name : e.case;
          // An encounter started by this line is played from the next line on.
          open = begin(e.case, name, after.run.act, after.run.day, line.line + 1, hp);
        } else if (e.e === "encounterEnded" && open !== null) {
          done.push({ case: open.case, name: open.name, act: open.act, day: open.day, lines: [Math.min(open.first, line.line), line.line], result: e.result, turns: e.turn, hpStart: open.hpStart, hpEnd: hp, hpLost: open.hpLost });
          open = null;
        }
      }
    },
  });
  const o = open as Open | null;
  if (o !== null && final.screen.screen === "encounter") {
    done.push({ case: o.case, name: o.name, act: o.act, day: o.day, lines: [o.first, lines.length], result: "in progress", turns: final.screen.enc.turn, hpStart: o.hpStart, hpEnd: final.run.hp, hpLost: o.hpLost });
  }
  const obs = observe(game, final);
  return {
    seed: meta.seed,
    difficulty: meta.difficulty,
    result: final.screen.screen === "over" ? final.screen.result : "in progress",
    act: final.run.act,
    day: final.run.day,
    hp: final.run.hp,
    maxHp: final.run.maxHp,
    gold: final.run.gold,
    deck: obs.run.deck.map((c) => `${c.name}${c.upgraded ? "+" : ""}`),
    relics: obs.run.relics.map((r) => r.name),
    lines: lines.length,
    rejected,
    encounters: done,
  };
}
