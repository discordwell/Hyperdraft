// The engine as the browser sees it (packages/shell/src/game.ts `Engine`): the harness's chassis (packages/core) with
// the game's pack (../content/index.ts), and @yard/protocol's names and narration. The session in the shell is the only
// holder of the state; everything here is a function of it. The shell records the run itself, from the setup and the
// action keys (packages/shell/src/session/record.ts), so a game's engine carries no recorder.
//
// Only Skating's (T7 r1, unit engine, 2026-12-14; T4 r4 unit client, 2026-12-20; the contract is shape.tsx): the client
// template's engine with the pack's state, actions and keys unwrapped, so a landing (`endTurn:land:<uid>`), a ride
// (`endTurn:ride`) and the Last Park's skate (`endTurn:skate:<uid>`) are the pack's own ends of the turn and every one is
// offered. The observation is the pack's, with each end of the turn open now priced by its own step (`turn`), the run's
// gods (`gods`) and the tricks the Wrights hold (`seized`) beside it (turn.tsx). Every file is .tsx so the
// harness's own TypeScript project (harness/tsconfig.json, `**/*.ts`) does not compile it without the DOM.

import type { Action, EventBlock, GameEvent, GameState, LogEntry, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, foldEvents, gameForRun, legalAction, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Log, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Shape } from "./shape.tsx";
import { traceIn } from "./trace.tsx";
import { godsIn, seizedOf, turnIn } from "./turn.tsx";

export type { Local, Model, Msg, Shape } from "./shape.tsx";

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

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => {
    const g = played(state);
    const obs = observe(g, state);
    const trace = traceIn(g, state, obs);
    return { ...obs, turn: turnIn(g, state, obs), gods: godsIn(g, state, obs), seized: seizedOf(state, obs), ...(trace === null ? {} : { trace }) };
  },
  // Every end of the turn is offered, a landing on each foe and the ride among them: each is a control of its own
  // (shape.tsx `END`; every action offered has its control: packages/shell/gfx/run.ts).
  legal: (obs) => obs.legal.map((l) => ({ key: l.key as string as ActionKey, action: l.action })),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  // The game's own statuses: a fight's start and a foe coming in hold each of them at 0, as the engine gives them (X4c).
  fold: (view, event) => foldEvents(view, [{ block: "play", label: "", children: [event] }], statusTableOf(game)),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof typeof a)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  // A control's words are a player's, never the typed command's ids and arrows (WORDS.md rule 7): an end of the turn by
  // the pack's own name for it, any other by protocol `spokenName`.
  name: (obs, key) => obs.endTurnNames?.[key] ?? spokenName(obs, key as string),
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
  // Each fight, each card played in it and the hero's health, for `pnpm yard runs`: the chassis's events say them.
  marks: (log, before) => coreMarks(game, asBlocks(log), before),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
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
  // No `pack`: the state is the pack's and every key is the pack's, so a player of the sim plays this engine as it is
  // (`pnpm full`).
};
