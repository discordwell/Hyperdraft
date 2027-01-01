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

import type { Action, Difficulty, EventBlock, GameEvent, GameState, Observation, Profile, RunSetup } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, continueRetired, dealTable, foldEvents, gameForRun, knownVariant, legalAction, newRun, observe, parseDealBook, playerEvents, playerView, profileAfterRun, runBegins, seed, statusTableOf, step, variantsOf, withOpenStarted, withOpened } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Did, Engine, Log, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { giftPrice } from "../mechanics/debt/price.ts";
import { hisStops } from "../mechanics/debt/road.ts";
import { heldBy } from "../mechanics/line/fit.ts";
import { wholeSave } from "../mechanics/saved.ts";
import { lineRunOf } from "../mechanics/state.ts";
import { godOfFight } from "../mechanics/debt/daemons.ts";
import type { Kind, LineState } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { chanceOf } from "./chance.ts";
import { NEW_DIARY, diaryAfter } from "./diary.ts";
import { DEBTS, DOORS, ROOMS } from "./doors.ts";
import type { Shape, SkateState } from "./shape.tsx";
import { readHub } from "./shape.tsx";
import { goesBack, undoable, walk } from "./undo.ts";
import { traceIn } from "./trace.tsx";
import { freeInDeck, godsIn, seizedOf, turnIn } from "./turn.tsx";

export type { Local, Model, Msg, Shape } from "./shape.tsx";

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

const played = (state: GameState) => gameForRun(game, state.run);

/** The fight each observation was read from, for a card played ahead on a copy of it (would.ts); and what each state is read as. */
const readFrom = new WeakMap<Shape["obs"], GameState>();
const readAs = new WeakMap<GameState, Shape["obs"]>();
export const stateOf = (o: Shape["obs"]): GameState | null => readFrom.get(o) ?? null;
const readsAs = (state: SkateState, read: Shape["obs"]): Shape["obs"] => {
  const obs: Shape["obs"] = state.diary === undefined ? read : { ...read, diary: state.diary };
  readFrom.set(obs, state);
  readAs.set(state, obs);
  return obs;
};

/**
 * At the stop of one of the gods' daemons the fight is fought where whoever he drove out was to be met (mechanics/line/state.ts `groundOf`):
 * the page is told whose place it is with the fight's name (table.tsx `groundCase`).
 */
function onHisGround<O extends Observation>(state: GameState, obs: O): O {
  const { screen } = obs, map = state.run.map;
  if (screen.view !== "encounter" || godOfFight(String(screen.case.id)) === null) return obs;
  const was = map?.stops.find((s) => s.id === map.at)?.case ?? null, act = Number(state.run.act);
  // A stop that had nobody yet: the act's first plain fight, as good a ground as any.
  const ground = was ?? Object.values(game.content.cases).find((c) => Number(c.act) === act && c.tier === "normal" && godOfFight(String(c.id)) === null)!.id;
  return { ...obs, screen: { ...screen, case: { ...screen.case, ground: String(ground) } } };
}

/** A state as its page has it, but for what is written down of the run. */
function look(state: GameState): Shape["obs"] {
  const g = played(state);
  const obs = observe(g, state);
  const trace = traceIn(g, state, obs);
  const tally = obs.screen.view === "over" ? lineRunOf(state.run)?.tally : undefined;
  const barred = obs.screen.view === "over" || obs.screen.view === "encounter" ? undefined : lineRunOf(state.run)?.refused;
  const inFight = state.screen.screen === "encounter" ? (state.screen.enc.mech?.[LINE] as unknown as LineState | undefined) : undefined, marks = (inFight ?? lineRunOf(state.run))?.marks;
  const offered = "hub" in obs.screen ? (obs.screen.hub ?? []).flatMap((h) => ((x) => (x?.t === "take" ? [x.id] : []))(readHub(h.key as string))) : [];
  const gifts = Object.fromEntries(offered.map((id) => [id, giftPrice(g, state.run, blessingDef(id).god)])), his = inFight === undefined ? Object.fromEntries(hisStops(state.run)) : {};
  return { ...onHisGround(state, freeInDeck(state, obs)), turn: turnIn(g, state, obs), gods: godsIn(g, state, obs), ...(offered.length === 0 ? {} : { gifts }), ...(Object.keys(his).length === 0 ? {} : { his }), seized: seizedOf(state, obs), held: heldBy(state.run), ...(marks === undefined ? {} : { marks }), ...(trace === null ? {} : { trace }), ...(barred === undefined ? {} : { barred }), ...(tally === undefined ? {} : { tally }) };
}
const observed = (state: SkateState): Shape["obs"] => readAs.get(state) ?? readsAs(state, look(state));

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

const runOf = (setup: { readonly seed: number; readonly difficulty: Difficulty; readonly variant: string | null }, profile: Profile): RunSetup => ({ seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) });

/**
 * What an action is called. What the gods offer goes by its name alone: its price is a sentence or two, which no "for" goes before.
 * Regression (2026-12-25): the page of a kept run said "Regrowth, for Land 4 grinds in one line".
 */
const nameOf = (obs: Shape["obs"], key: ActionKey): string => obs.endTurnNames?.[key] ?? offeredName(obs, key) ?? spokenName(obs, key as string);
const offeredName = ({ screen }: Shape["obs"], key: ActionKey): string | null => ("hub" in screen ? (screen.hub?.find((h) => (h.key as string) === (key as string))?.name ?? null) : null);

const told = (does: string, did = does): Did => ({ do: does, did, done: did });
/** The ways out of a choice, and the last skate, which are no orders the shell can turn. */
const TOLD: Readonly<Record<string, Did>> = { "Done fixing": told("finish fixing", "finished fixing"), "That is all": told("put no more on top"), "Skate with her": told("skate with her", "skated with her") };

/** What she did by a step, for UNDO's words, where its name does not turn into that by itself (packages/shell/src/session/did.ts): a card sent up is "On top Ollie", and a scry names every card it kept. */
export function did(obs: Shape["obs"], key: ActionKey): Did | null {
  const hub = readHub(key as string), name = nameOf(obs, key);
  if (hub?.t === "walk") return told("walk on", "walked on");
  if (hub?.t === "take") return { do: `take ${name}`, did: `took ${name}`, done: `taken ${name}` };
  if ((key as string).startsWith("scryPlace")) return told("scry", "scried");
  return name.startsWith("On top ") ? told(`put ${name.slice("On top ".length)} on top`) : (TOLD[name] ?? null);
}

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  // A run on one of Wheels's boards names it here too: a deal is a tuning of the game, and no choice of the new-run page (`VARIANTS`).
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : knownVariant(game, variant) === null ? null : contentHash(gameForRun(game, { tuning: variant }).content)),
  variants: VARIANTS,
  deals: dealTable(game),
  starts: { ...DOORS, ...ROOMS, ...DEBTS },
  newRun: (setup, profile) => newRun(game, runOf(setup, profile)),
  begins: (setup, profile) => {
    const { before, log } = runBegins(game, runOf(setup, profile));
    return { before, log: log as unknown as Log<GameEvent> };
  },
  variantOf: (state) => state.run.tuning ?? null,
  // A run an earlier build saved goes on where this one can still show it and play it (the game says `anyBuild`).
  migrateSave: (state) => continueRetired(game, wholeSave(game, state as GameState)),
  observe: observed,
  // Every end of the turn is offered, a landing on each foe and the ride among them: each is a control of its own
  // (shape.tsx `END`; every action offered has its control: packages/shell/gfx/run.ts).
  legal: (obs) => obs.legal.map((l) => ({ key: l.key as string as ActionKey, action: l.action })),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    const before = observed(state), after = look(r.state);
    const chance = r.state.screen.screen === "over" && r.state.screen.result !== "won" ? chanceOf(g, state, key) : null;
    const diary = diaryAfter({ key, before, after, shown: playerEvents(r.events, before, after) as unknown as Log<GameEvent>, chance }, state.diary ?? NEW_DIARY);
    const now: SkateState = { ...r.state, diary };
    readsAs(now, after);
    return { ok: true, state: now, action: l.action, log: r.events };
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
  name: nameOf,
  did,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule" }),
  own: (action) => OWN.has(action.t),
  undoable: (action, log, before) => {
    if (before.screen.screen === "encounter") return undoable(action, asBlocks(log));
    const take = (from: GameState): GameState | null => ((r) => (r.ok ? r.state : null))(step(played(from), from, action));
    return goesBack({ before, take, shows: observed });
  },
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
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [], ...(r.deals === undefined ? {} : { deals: parseDealBook(r.deals) }), ...(typeof r.met === "object" && r.met !== null ? { met: r.met } : {}), ...(Array.isArray(r.opened) ? { opened: r.opened } : {}) };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (profile, state) => withOpenStarted(profile, state.run.coldOpen),
    afterRun: (profile, state) => profileAfterRun(profile, state, game),
    left: withOpened,
  },
  // No `pack`: the state is the pack's and every key is the pack's, so a player of the sim plays this engine as it is
  // (`pnpm full`).
};
