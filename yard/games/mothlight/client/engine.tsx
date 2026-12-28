
import type { Action, EnemyView, EventBlock, GameEvent, GameState, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, dealTable, foldEvents, gameForRun, knownVariant, legalAction, newRun, observe, parseDealBook, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf, withOpened } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, FigureId, Legal, Log, ShellState, Variant } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { game } from "../content/index.ts";
import { baggedIn } from "../mechanics/road.ts";
import { relicNow } from "../mechanics/tells.ts";
import type { Lantern } from "../mechanics/wick.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";
import type { Locks } from "./locks.tsx";
import type { PlayedCard } from "./flight.tsx";
import type { Flares, Gust } from "./line.ts";
import type { Acted } from "./sign.ts";
import { readFrom } from "./outcome.tsx";
import { played } from "./played.ts";
import { goOn } from "./saved.ts";
import type { Deed, PartKind } from "./road/deed.ts";
import type { RoadView } from "./road/view.ts";
import { roadView } from "./road/view.ts";
import { BOSS_STARTS } from "./trial.ts";
import type { TurnEnd } from "./turn-end.ts";
import { turnEndOf } from "./turn-end.ts";
import { undoable, walk } from "./undo.ts";

/** An act's keeper comes: who of them have come up so far, by their figures; whether the page holds back its hand and its plates for them; when it was told, on the replay's clock. */
export type Comes = { readonly who: readonly FigureId[]; readonly hides: boolean; readonly at: number };

/** What the page reads: core's observation, the lantern the run carries (core shows a module's state in a fight alone), the road, and what ending the turn now costs. */
export type MothObs = Observation & { readonly lantern: Lantern; readonly road: RoadView; readonly turnEnd: TurnEnd | null; /** The deck without what this fight made. */ readonly owned: Observation["run"]["deck"] };

/** What the fight just won gave back, before anything is chosen: null once the run goes on. */
export type Paid = { readonly gold: number; readonly health: number };

/**
 * `rest`: what the cove just healed, said once on the chart. `lit`: the act whose beacon has just been lit, as the page
 * was before the next act's chart, until it has swept. `fired`: the Power that did something last in the step replayed,
 * for its plaque to light. `locks`: the Verger's, as that step tells
 * of them. `burnt`: the cards it burned off the draw pile, so far (burnt.tsx). `flares`: how often each relic has gone
 * off, and `gust`: the last heavy blow, for the string of lights (string.tsx). `acted`: the foes who have had their turn (sign.ts).
 */
export type Local = { /** Who still stood there as the run was lost: they stand on the last page too. */ readonly stood: Stood | null; readonly burnt: readonly number[]; /** How many cards this step had no room for in the hand. */ readonly crowded: number; /** The lights this step has spent at a beacon, so far (spend.tsx). */ readonly spends: number; readonly fired: Fired | null; readonly paid: Paid | null; readonly aim: number | null; readonly rest: { readonly heal: number } | null; readonly lit: MothObs | null; readonly scene: number; readonly locks: Locks; /** The last foe is down, and the fight is on its way out. */ readonly won: boolean; readonly played: PlayedCard | null; /** A fight comes in, or the foes have their turn: the hand is not dealt yet. */ readonly waits: boolean; /** What the last stop's answer gave and took. */ readonly got: string | null; /** The answer being told, before the chart comes. */ readonly deed: Deed | null; /** What of it has got where it goes, and has no event to say so. */ readonly landed: readonly PartKind[]; readonly comes: Comes | null; readonly flares: Flares; readonly gust: Gust | null; readonly acted: Acted };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "swept" } | { readonly t: "scene" } | { readonly t: "landed"; readonly part: PartKind };

/** Foes by their place in the fight and what they are. */
/** `maxHp`: what it had grown to, which its size shows (table.tsx); a run taken up later no longer knows. */
export type Stood = readonly (Pick<EnemyView, "uid" | "enemy"> & Partial<Pick<EnemyView, "maxHp">>)[];

export type Model = {

  readonly obs: MothObs | null;
  readonly shown: MothObs | null;

  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly rest: { readonly heal: number } | null;
  readonly lit: MothObs | null;
  readonly paid: Paid | null;
  readonly fired: Fired | null;
  readonly burnt: readonly number[];
  readonly crowded: number;
  readonly spends: number;
  readonly locks: Locks;
  readonly won: boolean;
  readonly played: PlayedCard | null;
  readonly waits: boolean;
  readonly got: string | null;
  readonly comes: Comes | null;
  readonly deed: Deed | null;
  readonly landed: readonly PartKind[];
  readonly flares: Flares;
  readonly gust: Gust | null;
  readonly stood: Stood | null;
  readonly acted: Acted;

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

  readonly place: null;
};

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);


const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

/**
 * What an action is called, on its own control and by Undo ("Back to turn 3: before you played Cocoon"): what a board asks for it
 * stands on the board, and what End turn brings on its sign.
 */
function named(obs: MothObs, key: string): string {
  const spoken = spokenName(obs, key), choice = obs.road.choice, does = "hub" in obs.screen ? obs.screen.hub?.find((h) => (h.key as string) === key)?.name : undefined;
  if (does !== undefined) return choice !== null && does.startsWith(`${choice.name}: `) ? does.slice(choice.name.length + 2) : does;
  return key.startsWith("endTurn") ? "End turn" : key === "offDuty:study" ? "Practise" : spoken;
}

/** The lantern as it is now: in a fight a card may have put it out (Blow Out the Lamp), and the run hears of it at its end. */
const litNow = (state: GameState, { screen }: Observation): Lantern => ({ ...lanternOf(state.run), ...(screen.view === "encounter" ? { lit: wickOf(screen)?.lit ?? 0 } : {}) });

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : knownVariant(game, variant) === null ? null : contentHash(gameForRun(game, { tuning: variant }).content)),
  migrateSave: (state) => goOn(state as GameState),
  variants: VARIANTS,
  deals: dealTable(game),
  starts: BOSS_STARTS,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => {
    const obs = observe(played(state), state);
    const owned = obs.run.deck.filter((c) => state.run.deck[c.uid]!.lifetime !== "encounter");
    const wick = obs.screen.view === "encounter" ? wickOf(obs.screen) : null, bag = baggedIn(game, state.run);
    const relics = obs.run.relics.map((r) => ({ ...r, text: r.text + relicNow(r.relic, wick, bag) }));
    return readFrom({ ...obs, run: { ...obs.run, relics }, owned, lantern: litNow(state, obs), road: roadView(played(state), state), turnEnd: turnEndOf(state) }, state);
  },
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
  name: (obs, key) => named(obs, key as string),
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule" }),
  own: (action) => OWN.has(action.t),
  undoable: (action, log, before) => undoable(action, asBlocks(log), before),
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
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [], ...(typeof r.met === "object" && r.met !== null ? { met: r.met } : {}), ...(Array.isArray(r.opened) ? { opened: r.opened } : {}), ...(r.deals === undefined ? {} : { deals: parseDealBook(r.deals) }) };
    },
    started: (profile, state) => (profile.coldOpensSeen.includes(state.run.coldOpen) ? profile : { ...profile, coldOpensSeen: [...profile.coldOpensSeen, state.run.coldOpen] }),
    afterRun: (profile, state) => profileAfterRun(profile, state, game),
    left: withOpened,
  },
};
