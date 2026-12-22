
import type { Action, EventBlock, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, foldEvents, gameForRun, legalAction, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, ShellState, Variant } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { game } from "../content/index.ts";
import type { Lantern } from "../mechanics/wick.ts";
import { lanternOf } from "../mechanics/wick.ts";
import type { TurnEnd } from "./turn-end.ts";
import { turnEndOf } from "./turn-end.ts";

/** What the page reads: core's observation, the lantern the run carries (core shows a module's state in a fight alone), and what ending the turn now costs. */
export type MothObs = Observation & { readonly lantern: Lantern; readonly turnEnd: TurnEnd | null };

export type CellKind = "fight" | "find" | "rest" | "on";

export type Cell = {
  readonly kind: CellKind;
  readonly glyph: string;

  readonly n: number | null;
  readonly tip: { readonly title: string; readonly line: string };
  readonly col: number;
};

export type Dug = { readonly col: number; readonly what: CellKind };

/** What the fight just won gave back, before anything is chosen: null once the run goes on. */
export type Paid = { readonly gold: number; readonly health: number };

/** `fired`: the Habit that did something last in the step replayed, for its plaque to light. */
export type Local = { readonly fired: Fired | null; readonly paid: Paid | null; readonly aim: number | null; readonly dug: readonly Dug[]; readonly rest: { readonly heal: number } | null; readonly scene: number };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "scene" };

export type Model = {

  readonly obs: MothObs | null;
  readonly shown: MothObs | null;

  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  readonly rest: { readonly heal: number } | null;
  readonly paid: Paid | null;
  readonly fired: Fired | null;

  readonly scene: number;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: GameState;
  readonly obs: MothObs;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;

  readonly place: Cell;
};

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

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

const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

const played = (state: GameState) => gameForRun(game, state.run);

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => ({ ...observe(played(state), state), lantern: lanternOf(state.run), turnEnd: turnEndOf(state) }),
  legal: (obs) => obs.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.payload !== "" ? [] : [{ key: l.key as string as ActionKey, action: l.action }])),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  fold: (view, event) => foldEvents(view, [{ block: "play", label: "", children: [event] }], statusTableOf(game)),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  name: (obs, key) => spokenName(obs, key as string),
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
  marks: (log, before) => coreMarks(game, asBlocks(log), before),
  opening: (first) => coreOpening(first),
  seedIfOver: (state) => (state.screen.screen === "over" ? state.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    started: (profile, state) => (profile.coldOpensSeen.includes(state.run.coldOpen) ? profile : { ...profile, coldOpensSeen: [...profile.coldOpensSeen, state.run.coldOpen] }),
    afterRun: (profile, state) => profileAfterRun(profile, state),
  },
};
