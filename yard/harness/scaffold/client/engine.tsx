// The engine as the browser sees it (packages/shell/src/game.ts `Engine`): the harness's chassis (packages/core) with
// the game's pack (../content/index.ts), and @yard/protocol's names, narration and run recorder. The session in the
// shell is the only holder of the state; everything here is a function of it.
//
// The client template (docs/yard/harness/X5-shell.md section 3): a game's T7 copies this folder to
// yard/games/<id>/client/, where every path below reaches the same files. Every file is .tsx so the harness's own
// TypeScript project (harness/tsconfig.json, `**/*.ts`) does not compile it without the DOM.

import type { Action, EventBlock, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, foldEvents, gameForRun, legalAction, newRun, observe, playerEvents, playerView, profileAfterRun, seed, step, variantsOf } from "../../../packages/core/src/index.ts";
import type { RecorderState } from "../../../packages/protocol/src/index.ts";
import { RunRecorder, actionNames, narrate } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, Recorder, ShellState, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";

/** What a cell of the run layer's grid holds: a fight, a find (goods or a lesson), a rest, or the way on. */
export type CellKind = "fight" | "find" | "rest" | "on";

/** A row of the run layer's grid already dug: the column the player dug through and what that cell held. */
export type Dug = { readonly col: number; readonly what: CellKind };

/**
 * What a view holds before an action: a card picked up, waiting for its target; the rows of the grid dug so far (kept
 * over a reload); and a rest just taken, shown on its own page until the next step.
 */
export type Local = { readonly aim: number | null; readonly dug: readonly Dug[]; readonly rest: { readonly heal: number } | null };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number };

/** What the views draw from (Slice.model). */
export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: Observation | null;
  readonly shown: Observation | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  readonly rest: { readonly heal: number } | null;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: GameState;
  readonly obs: Observation;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
};

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/**
 * Undo (SPEC §6.9): a play or a hand choice is undoable when its events revealed nothing: no card out of the unseen
 * pile or into `revealed`, no shuffle, no intent, no arrival, no new turn, no end of the fight or the run.
 */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "intent":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

const played = (state: GameState) => gameForRun(game, state.run);

function recorder(r: RunRecorder): Recorder<Shape> {
  return {
    commit: (key, s, undoable) => r.commit(key, s.action, asBlocks(s.log), s.state, undoable),
    undo: () => r.undo(),
    look: (what) => r.look(what),
    ready: () => r.ready(),
    finish: (state, at) => void r.finish(state, at),
    get finished() {
      return r.finished;
    },
    takeChunk: () => r.takeChunk(),
    allLines: () => r.allLines(),
    snapshot: () => r.snapshot(),
  };
}

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  content: game.content.name,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => observe(played(state), state),
  // END TURN is offered with nothing spent. Spending cards as a turn ends is a mechanic of the chassis's first game, for
  // cards with symbols; the scaffold's cards have none, so a spend changes nothing, and the template draws no control
  // for it (every action offered has its control: packages/shell/gfx/run.ts). A game whose cards spend draws it.
  legal: (obs) => obs.legal.flatMap((l) => (l.action.t === "endTurn" && (l.action.spend.length > 0 || l.action.optionalFirst) ? [] : [{ key: l.key as string as ActionKey, action: l.action }])),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  fold: (view, event) => foldEvents(view, [{ block: "play", label: "", children: [event] }]),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  name: (obs, key) => actionNames(obs).find((n) => (n.legal.key as string) === key)?.name ?? key,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule" }),
  own: (action) => OWN.has(action.t),
  undoable: (action, log) => UNDOABLE.has(action.t) && !walk(asBlocks(log), reveals),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(asBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(asBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  seedIfOver: (state) => (state.screen.screen === "over" ? state.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (profile, state) => (profile.coldOpensSeen.includes(state.run.coldOpen) ? profile : { ...profile, coldOpensSeen: [...profile.coldOpensSeen, state.run.coldOpen] }),
    afterRun: (profile, state) => profileAfterRun(profile, state),
  },
  record: {
    start: (init, state, now) =>
      recorder(
        RunRecorder.start(
          played(state),
          {
            runId: init.runId,
            playerId: init.playerId,
            who: { kind: "human" },
            commit: init.commit,
            startedAt: init.startedAt,
            setup: { seed: state.run.seed, difficulty: state.run.difficulty, coldOpen: state.run.coldOpen, ...(state.run.tuning === undefined ? {} : { tuning: state.run.tuning }) },
            ...(init.client === null ? {} : { client: init.client }),
          },
          state,
          now,
        ),
      ),
    resume: (saved, state, now) => {
      if (typeof saved !== "object" || saved === null || !Array.isArray((saved as Partial<RecorderState>).lines)) return null;
      return recorder(RunRecorder.resume(played(state), saved as RecorderState, now));
    },
  },
};
