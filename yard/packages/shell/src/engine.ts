// The engine as the shell sees a game's rules (docs/yard/harness/X5-shell.md; game.ts re-exports all of it). Apart from
// game.ts because it needs no DOM: what reads a game's runs in Node (the shell's node/replay.ts, which `pnpm sim:runlog`
// and `pnpm yard owner-runs` call) types against this file alone.

import type { ClientInfo, RunMark } from "@yard/protocol";

// ---------------------------------------------------------------------------
// The engine: the browser's face of the game's rules. The session is the only holder of the state; everything else
// sees the observation, the presented view and the shown log.

/** An action's canonical key: the one thing a press sends. A control's key is read from the legal actions, never built. */
export type ActionKey = string & { readonly __actionKey: true };

/** The key a pressed one is offered by: the end of a turn may say more, past a "~" the hand as the player has laid it (core actions.ts `hand`, BRIEF 5.182). */
export const offeredAs = (key: string): string => key.split("~", 1)[0]!;

/**
 * A step in the three forms it is told in, small and with no stop: "lay X on carriage 2", "laid X on carriage 2" (you did), "laid X on carriage 2" (had you).
 * For "Why did I lose?" (packages/lookback) also `not`: what one did by leaving it out, where "did not" and all of the step would
 * say too much ("did not ink"); and `who`: the name in it that is "it" once it has been said.
 */
export type Did = { readonly do: string; readonly did: string; readonly done: string; readonly not?: string; readonly who?: string };

/** A game's event, tagged by its kind. A game event never has a `children` field: that marks a block. */
export type GameEvent = { readonly e: string };

/** A block of a step's log (a play, an enemy's act, a turn's start): its kind and label are the game's words. */
export type Block<E extends GameEvent> = { readonly block: string; readonly label: string; readonly children: Log<E> };
export type LogEntry<E extends GameEvent> = E | Block<E>;
export type Log<E extends GameEvent> = readonly LogEntry<E>[];

export const isBlock = <E extends GameEvent>(x: LogEntry<E>): x is Block<E> => "children" in x;

/** The types one game works in, and its views' own. One parameter, so the shell's code is generic over one name. */
export type GameShape = {
  /** The whole state, held by the session alone: what a save stores and a frame loads. */
  readonly state: unknown;
  /** What a player may see now. */
  readonly obs: unknown;
  readonly action: unknown;
  readonly event: GameEvent;
  /** The presented view: every number that animates, folded event by event as the replay plays. */
  readonly view: unknown;
  /** What a player carries from run to run. */
  readonly profile: unknown;
  /** What the game's views draw from (Slice.model). */
  readonly model: unknown;
  /** What a view does before an action: a card picked up, a slot aimed at, a cursor. Never sent to the engine. */
  readonly local: unknown;
  /** A view's message to its local state. */
  readonly msg: unknown;
  /** A place of the run layer as the game draws it: a cell of a dug row, a node of a map (game.ts `RunLayer`). */
  readonly place: unknown;
};

export type StateOf<G extends GameShape> = G["state"];
export type ObsOf<G extends GameShape> = G["obs"];
export type ActionOf<G extends GameShape> = G["action"];
export type EventOf<G extends GameShape> = G["event"];
export type ViewOf<G extends GameShape> = G["view"];
export type ProfileOf<G extends GameShape> = G["profile"];
export type ModelOf<G extends GameShape> = G["model"];
export type LocalOf<G extends GameShape> = G["local"];
export type MsgOf<G extends GameShape> = G["msg"];
export type PlaceOf<G extends GameShape> = G["place"];

export type Difficulty = "regular" | "hard";

/** A named tuning a run may play under (BRIEF 5.11). */
export type Variant = { readonly name: string; readonly title: string; readonly isDefault: boolean };

/**
 * A deal (2026-12-22): a gift with a catch the player takes at a run's start, and both last the whole run. A run plays it
 * as it plays a named tuning: `tuning` is the name its setup, its save and its log hold. `face` is all a page ever says of it.
 */
export type Deal = { readonly id: string; readonly tuning: string; readonly name: string; readonly face: string };

/** A deal on the wall: won with (how many times), tried, or never yet laid out (`seen` false: its name stays hidden). */
export type DealMark = { readonly deal: Deal; readonly won: number; readonly tried: boolean; readonly seen: boolean };

/** The game's deals over a player's profile (core deals.ts `dealTable` is one). */
export type DealTable<G extends GameShape> = {
  readonly list: readonly Deal[];
  /** The difficulties on which the page of deals comes before a run, for whoever is laid out any; Hard alone where a game does not say. */
  readonly on?: readonly Difficulty[];
  /** The deals laid out for a run on Hard now; none before the player has won on Hard, or lost there as far in as the game asks. */
  offered(profile: ProfileOf<G>): readonly Deal[];
  /** The one of them that the run just lost laid out, for its ending to lay beside the ways on; null for none, and absent for a game whose losses lay none. */
  fresh?(profile: ProfileOf<G>): Deal | null;
  /** Every deal of the game, in its own order. */
  wall(profile: ProfileOf<G>): readonly DealMark[];
  /** The profile of a player the page knows to have won on Hard before profiles kept it: the offer stands at once. */
  opened(profile: ProfileOf<G>): ProfileOf<G>;
};

export type RunSetup = { readonly seed: number; readonly difficulty: Difficulty; readonly variant: string | null };

export type Legal<G extends GameShape> = { readonly key: ActionKey; readonly action: ActionOf<G> };

export type Stepped<G extends GameShape> = { readonly ok: true; readonly state: StateOf<G>; readonly action: ActionOf<G>; readonly log: Log<EventOf<G>> };
export type Refused = { readonly ok: false; readonly reason: string };

export type Engine<G extends GameShape> = {
  /** The state's schema: a save of another is refused. */
  readonly schema: number;
  /** The content's hash under a variant (null: the default) or a deal's tuning, or null when this build has neither by that name. */
  contentHash(variant: string | null): string | null;
  /**
   * A run an earlier build saved, as this build's state, or null where it cannot go on here: a game changes while people
   * are in the middle of runs, and without this each change of its content refuses them. A game on core says `anyBuild` in
   * its pack and hands the state to core's `continueRetired`. What `observe` or `legal` cannot read is refused by itself.
   */
  migrateSave?(state: unknown, previousHash: string, currentHash: string): StateOf<G> | null;
  /** The named tunings; empty for a game with none. */
  readonly variants: readonly Variant[];
  /** The game's deals; absent for a game with none, whose pages say nothing of them. */
  readonly deals?: DealTable<G> | undefined;
  newRun(setup: RunSetup, profile: ProfileOf<G>): StateOf<G>;
  /**
   * For a game whose run begins in a fight: how it comes to that, from the same setup and profile: its state before, and the
   * log of all that opens. The page plays it where the run waited under the first lesson (app/store.ts `endCoached`), so its
   * foes and cards come in as in any later fight. Absent: they stand there.
   */
  begins?(setup: RunSetup, profile: ProfileOf<G>): { readonly before: StateOf<G>; readonly log: Log<EventOf<G>>; readonly rate?: number };
  /**
   * What the game opens by itself, by name (the page's address, `?start=<name>`, or a control the game's title draws):
   * each its whole state for a seed. It is no run of the player's: nothing of it is saved, counted or recorded, and the
   * run in the slot waits as it was left.
   */
  readonly starts?: Readonly<Record<string, (seed: number) => StateOf<G>>>;
  /** The variant a state plays, or null for the default. */
  variantOf(state: StateOf<G>): string | null;
  observe(state: StateOf<G>): ObsOf<G>;
  /**
   * `observe` without what each action would do from there, where that is a good part of its work: for a check that steps
   * through many states and reads what `facts` give of each (the sweep). Absent, it reads `observe`.
   */
  counted?(state: StateOf<G>): ObsOf<G>;
  legal(obs: ObsOf<G>): readonly Legal<G>[];
  /** One action by its key, read again against the state: the new state and the step's whole log, or why not. */
  step(state: StateOf<G>, key: ActionKey): Stepped<G> | Refused;
  /** The presented view of a state: where a replay starts. */
  present(state: StateOf<G>): ViewOf<G>;
  /** One event folded into the presented view, as its cue starts. */
  fold(view: ViewOf<G>, event: EventOf<G>): ViewOf<G>;
  /** Why two presented views differ, or null when they are equal: a replay ends on the new state's view. */
  differ(a: ViewOf<G>, b: ViewOf<G>): string | null;
  /** What a player may see of a step's log: the replay plays this, never the whole log. */
  shown(log: Log<EventOf<G>>, before: ObsOf<G>, after: ObsOf<G>): Log<EventOf<G>>;
  /** An action's name, for a control's label or tooltip and for the log. */
  name(obs: ObsOf<G>, key: ActionKey): string;
  /**
   * What a player did by it, for what is told of a step gone by ("before you pulled the lever to HIGHBALL"), where the name
   * does not turn into that by itself (session/did.ts `didOf`): one that begins with no verb, or with what is no order. Null for any other.
   */
  did?(obs: ObsOf<G>, key: ActionKey): Did | null;
  /** The step told in lines, for the log drawer and the live region. */
  narrate(log: Log<EventOf<G>>, before: ObsOf<G>, after: ObsOf<G>): readonly string[];
  /** Whether a step's replay is the player's own (their play): a press during it finishes it; any other replay a press skips. */
  own(action: ActionOf<G>): boolean;
  /**
   * Whether a step may be taken back on either difficulty: one that showed nothing hidden before it, and what one chose at a
   * stop until one moves on (session/way.ts has the owner's words, 2026-12-24). `before`: the state it was taken from (a game
   * on packages/core asks its `takesBack`). On Regular UNDO goes further, and the shell alone knows it: no game asks its
   * difficulty here.
   */
  undoable(action: ActionOf<G>, log: Log<EventOf<G>>, before: StateOf<G>): boolean;
  /**
   * Whether a step can't be taken back on Regular either, for it was a wager and the lot has fallen. Regression (a player by
   * hand, 2026-12-29): a bet that was lost was taken back, and "the bet has no risk". Absent: none.
   */
  stands?(action: ActionOf<G>, log: Log<EventOf<G>>, before: StateOf<G>): boolean;
  /**
   * How many of the steps undo can take back one press takes, and which of them it is named by (an index of `keys`, the
   * steps' keys from the oldest): for a game with a menu, whose opening and shutting are steps that plan nothing. Absent:
   * the newest step alone.
   */
  undoSpan?(keys: readonly ActionKey[]): { readonly steps: number; readonly named: number };
  /** How a step ended the run, or null. */
  ended(log: Log<EventOf<G>>): "won" | "lost" | null;
  /** Whether a step closes a chunk of the run's record (a fight's end, a new day, the run's end). */
  closesChunk(log: Log<EventOf<G>>): boolean;
  /**
   * What a step means to the reader of people's runs (`pnpm yard runs`, @yard/protocol RunMark): the fight it opens,
   * each card played, the fight's end, with the hero's health. Read when a run is replayed in Node, and on the page: by a
   * game that can look back at a lost fight (game.ts `GameClient.lookback`), and for where UNDO ends on Regular, the
   * start of a fight. A game that leaves it out has its runs counted with no table per fight, and the reader says so; UNDO
   * then goes back to the last stop, or to its run's start.
   */
  marks?(log: Log<EventOf<G>>, before: ObsOf<G>, after: ObsOf<G>): readonly RunMark[];
  /**
   * The fight a run begins in, from its first observation, or null when it begins anywhere else. No step opens that
   * fight, so `marks` never says it: a game with `marks` whose run can open on a fight gives this too, or the reader
   * counts every such run's first fight as never met.
   */
  opening?(first: ObsOf<G>): Extract<RunMark, { readonly t: "fight" }> | null;
  /** The run's seed once it is over, else null: a seed is public only then. */
  seedIfOver(state: StateOf<G>): number | null;
  readonly profiles: Profiles<G>;
  /**
   * How a player of the game's pack plays this engine. Absent when this engine's state is the pack's and its keys are
   * the pack's, as the client template's are.
   */
  readonly pack?: PackBridge<G>;
};

/**
 * The game's pack (its rules on the chassis, which the sim's players play) inside an engine whose state or keys are its
 * own: a fight drawn as a bench the cards are placed on, say. The whole-game test (`pnpm full`, loops/whole.ts) asks a
 * player of the sim for the pack's actions and makes them on the page by this engine's keys.
 */
export type PackBridge<G extends GameShape> = {
  /** The pack's state inside this one (core's GameState): what a player of the pack reads. */
  state(s: StateOf<G>): unknown;
  /**
   * This engine's keys that make `keys`, the pack's actions a player takes from `state(s)`: one action between fights or
   * in a choice, or a fight's turn up to its end. Each key is legal when its turn comes. They may make the actions only
   * nearly (a bench fires its cards at targets of its own); the player is asked again from where they lead.
   */
  route(s: StateOf<G>, keys: readonly string[]): readonly ActionKey[];
  /**
   * A state of the pack's (core's GameState: a fight as the sim deals it, a reward offered) as this engine holds it: what
   * the generated sweep (node/sweep.tsx) starts each page from, so every card kind is drawn in hand, laid and offered.
   * Absent: the sweep cannot reach this engine's pages from the pack, and says so.
   */
  enter?(pack: unknown): StateOf<G>;
};

export type Profiles<G extends GameShape> = {
  readonly fresh: ProfileOf<G>;
  /** A stored profile read with every missing field filled; anything unreadable is `fresh`. */
  parse(raw: unknown): ProfileOf<G>;
  /** The profile once a run has started (what a new run counts as seen). */
  started(profile: ProfileOf<G>, state: StateOf<G>): ProfileOf<G>;
  afterRun(profile: ProfileOf<G>, state: StateOf<G>, result: "won" | "lost"): ProfileOf<G>;
  /** The profile once a run is left for a new one, where it stood (what the new one need not deal again). */
  left?(profile: ProfileOf<G>, state: StateOf<G>): ProfileOf<G>;
  /** The profile once the run saved with it was refused, a run of another build: the player did not give that run up. */
  refused?(profile: ProfileOf<G>): ProfileOf<G>;
};

/**
 * What a run's record starts with (BRIEF 5.13): who, from which build, on which client. The shell records every game's
 * run itself (session/record.ts): the engine is deterministic, so the setup, the profile and the action keys replay it.
 */
export type RecordStart = {
  readonly runId: string;
  readonly playerId: string;
  readonly commit: string | null;
  readonly startedAt: string;
  readonly setup: RunSetup;
  readonly client: ClientInfo | null;
};
