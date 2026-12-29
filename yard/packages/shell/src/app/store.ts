// The shell's store: one object that wires the session (the game's engine), the replayer (what the screen presents,
// the stage builder's) and the shell's own state (game.ts `ShellState`) with the game's slice of it (`Slice`: its local
// state and the model its views draw from), and the one path every press takes (SPEC §3.2, §6.10; game.ts `Input`).
// React reads it through useSyncExternalStore; the stage subscribes to the replayer's cues. No state library (SPEC §12).

import type { ClientInfo } from "@yard/protocol";
import type { ActionKey, BoardsNow, Clock, Coached, CoachedAt, Committed, Deal, DealMark, Delivered, Difficulty, Envelope, EventOf, FigureId, GameClient, GameShape, Input, Intro, Legal, LocalOf, ModelOf, MsgOf, Namespace, ObsOf, ProfileOf, Replayer, ReplayerDeps, ReplayProgress, Settings, Settled, ShellState, Skin, Slice, StageApi, StageScene, ViewOf } from "../game.ts";
import { DEFAULT_SETTINGS, KEY, SAVE_REFUSED, introScreens, lessonOf, offeredAs, pageName, storageKey, undoStands } from "../game.ts";
import type { Checks } from "../hooks/checks.ts";
import { checksOf, fetchChecks } from "../hooks/checks.ts";
import type { RunLogBox } from "../session/runlog.ts";
import type { RecordLine } from "../session/record.ts";
import type { KeptRun } from "../kept/shelf.ts";
import { keptDrawer, keptRunOf, Shelf } from "../kept/shelf.ts";
import type { Tale } from "../kept/story.ts";
import type { Beater, GivenUp, Past, PastRun, RunEnd, RunSaid } from "../session/past.ts";
import type { HardNow, HardRule, LevelKept } from "../session/harder.ts";
import { hardNow, hardWon, levelKept } from "../session/harder.ts";
import { calledNow, levelName, withRun, withoutRun } from "../session/past.ts";
import type { KeyValueStore } from "../session/save.ts";
import { bringBack, firstPast, parseSettings, playedBefore, readLast, readSeed, readSettings, readSlot, storedPast, writeLast, writePast, writeSeed, writeSettings, writeSlot } from "../session/save.ts";
import type { Accepted } from "../session/session.ts";
import type { WayList } from "../session/lines.ts";
import { endsWith, linesOf, stepLines } from "../session/lines.ts";
import { seenIn } from "../session/seen.ts";
import type { Leads, Stood } from "../session/stood.ts";
import { stoodAt, stopOf } from "../session/stood.ts";
import { NO_LONGER_POSSIBLE, Session, expectOf } from "../session/session.ts";
import { readTold, writeTold } from "../session/told.ts";
import type { FightKept } from "../lookback/kept.ts";
import type { Told } from "../lookback/talk.ts";
import type { DesignBox } from "../layout/screens.ts";
import type { EffectsOptions } from "../stage/fx/fx.ts";
import { Effects } from "../stage/fx/fx.ts";
import { levelOf } from "../stage/level.ts";
import { CLEARS, speedFactor } from "../stage/timing.ts";
import { playLesson } from "../lesson/play.ts";
import { figureAt } from "../stage/figure-box.ts";
import { HAND_MOVES } from "../ui/hand/way.ts";
import type { PressAt } from "../ui/again.ts";
import type { Settling } from "../ui/settle.ts";
import { CORNER_DRAWERS } from "./corner.ts";
import { pageHeld } from "./held.ts";
import type { FightEnd } from "./fight-over.ts";
import { FightOver, OVER } from "./fight-over.ts";
import type { Later } from "./later.ts";
import { onLook } from "./looks.ts";
import type { NextRun } from "./newest.ts";
import { inPlace, standsAt } from "./stands.ts";
import type { Said } from "../lesson/lead.ts";

/** Why a press behind the run's introduction is refused. */
export const INTRO_OPEN = "the introduction is drawn over the page";
/** Why nothing is done while the way back shows an earlier moment (`peek`). */
const ONLY_SHOWN = "the page is only shown";
export const COACHED_OVER = "the lesson is over";

/** SPEC §6.10: how long controls that commit ignore presses once a replay the player did not start is over, or once the page it led to stands or the player last hurried it. */
export const INERT_MS = 300;

/** How long a replay waits at most for its scene (`Views.waits`), in ms: a stage that never draws never stops a fight. */
export const WAIT_MOST_MS = 12_000;

/** How long a page that has nothing else to do steps an older part of a run again at a time, in ms: under one frame. */
const RECALL_MS = 8;

/** The shell's drawer: the game's are named by the game (Views.drawers). */
export const SETTINGS_DRAWER = "settings";

/** The engines `goesOn` has asked, once each. */
const asked = new WeakSet<object>();

/**
 * Throws, in development and in a test, for an engine that gives no `contentHash` for one of its deals: a run on it is
 * saved, and refused as another build's once the page is loaded again. A deal's tuning is none of the `variants`.
 * Regression (a game's lead, 2026-12-23): a player's second run, on a deal, could not be gone on with.
 */
function goesOn<G extends GameShape>(engine: GameClient<G>["engine"]): void {
  if (asked.has(engine)) return;
  asked.add(engine);
  const lost = (engine.deals?.list ?? []).filter((d) => engine.contentHash(d.tuning) === null);
  if (lost.length > 0) throw new Error(`contentHash knows no ${lost.map((d) => d.tuning).join(", ")}: a run on that deal is refused after a reload (core's knownVariant knows them)`);
}

/** Everything React draws from, rebuilt on every change. */
export type Snapshot<G extends GameShape> = {
  readonly shell: ShellState;
  readonly model: ModelOf<G>;
  /** The newest observation, and the legal actions on it. */
  readonly obs: ObsOf<G> | null;
  readonly legal: readonly Legal<G>[];
  /** What the page that stands offers: `legal`, and while a step plays that leaves the page, what was on it (`Store.leftWith`). */
  readonly offered: readonly Legal<G>[];
  /** The observation the page is drawn from while a step plays (§3.4): the step's first until a cut, then the newest. */
  readonly shown: ObsOf<G> | null;
};

export type StoreDeps<G extends GameShape> = {
  readonly game: GameClient<G>;
  readonly clock: Clock;
  readonly storage: KeyValueStore | null;
  /** Development and tests throw on a fold that does not end on the expected view (§3.2 rule 4). */
  readonly strict: boolean;
  readonly randomSeed: () => number;
  /** The replayer (the stage builder's `createReplayer`, a fake in tests). */
  readonly replayer: (deps: ReplayerDeps<G>) => Replayer<G>;
  /** Where runs are recorded (BRIEF 5.13; session/runlog.ts), or null for a page that records nothing (tests, fixtures). */
  readonly runlog?: RunLogBox | null;
  /** The variant the page plays when its address (`?variant=`) or its build names one: it preselects the new-run page's choice. */
  readonly variant?: string | null;
  /** The page's address is told the variant a new run plays, when the page names one. */
  readonly onVariant?: (name: string) => void;
  /** The page's address is told the start it opens (Engine.starts), so a reload opens it again and its link can be passed on; null as the page leaves it. */
  readonly onStart?: (name: string | null) => void;
  /** The client a new run's record names, or null (a test). */
  readonly clientInfo?: () => ClientInfo | null;
  /** The skin the page's address names (`?skin=`), or null: the page draws with it over the saved setting. */
  readonly skinFromAddress?: string | null;
  /**
   * The game is still in tuning (its manifest's `inTuning`): the new-run page offers its named tunings. Otherwise it
   * shows one tuning, Regular and Hard the only choice, and a variant is played by the page's address alone.
   */
  readonly inTuning?: boolean;
  /** The build wrote the page a run is planned from beside this one (packages/wiki/src/plan/): the title and the wiki lead to it. */
  readonly planned?: boolean;
  /** The build's commit (app/build.ts), for the page's title and a variant's mark; null when unknown. */
  readonly commit?: string | null;
  /** The page's first script, by which a save says what build wrote it (game.ts `Envelope.by`). */
  readonly by?: string;
  /** The runs played on this page are nobody's (a page under test hooks): they count in no row and among no last runs. */
  readonly uncounted?: boolean;
  /** Where the pointer let a card go (ui/drag.ts `DragStore.letGo`); a store with no page has none. */
  readonly letGo?: EffectsOptions["letGo"];
  /** Draws the page an undo leaves by `draw`, with what a card it gives back does (ui/hand/undone.ts), or, a whole `turn` taken back, the hands of both. None: it is drawn, and no more. */
  readonly undone?: (draw: () => void, turn: boolean) => void;
  /** Begins a new run on the newest build (app/newest.ts `Newest.begin`): by `here`, or on the page that comes. None, and a run begins at once. */
  readonly newest?: (run: NextRun, here: () => void) => () => void;
};

/**
 * A run's end as its page says it: whether it was won (null for a frame's, whose last step this page never saw), where,
 * what beat it, and what it did to the count (null: it does not count).
 */
export type Ended = { readonly won: boolean | null; readonly where: string | null; readonly by: Beater | null; readonly end: RunEnd | null };

const NOT_SAID: RunSaid = { where: null, by: null };
const NOTHING_TOLD: ReadonlySet<string> = new Set();

/** What this device keeps across runs (Slice.device), as stored under `yard.<ns>.device`, or null. */
function readDevice(storage: KeyValueStore | null, ns: Namespace): { raw: unknown; text: string | null } {
  try {
    const text = storage?.getItem(storageKey(ns, KEY.device)) ?? null;
    return text === null ? { raw: null, text: null } : { raw: JSON.parse(text) as unknown, text };
  } catch {
    return { raw: null, text: null };
  }
}

/** How a run comes to where it begins (Engine.begins). */
type Opening<G extends GameShape> = ReturnType<NonNullable<GameClient<G>["engine"]["begins"]>>;

/** The seed of the Tutorial's one fight, and how many steps of a run are gone at most to come to it. */
const TUTORIAL_SEED = 1;
const TUTORIAL_STEPS = 60;

type OnBoards = {
  readonly now: BoardsNow;
  readonly came: boolean | null;
  readonly back: "run" | "title";
  /** The replay of the try has come to its cut: the page is told nothing more of this board. */
  readonly cut?: true;
  /** The cue that shows the thing done has been told (`LessonBoard.done`), and its mark is on its way: the next board opens on that, not on the replay. */
  readonly fills?: true;
};
/** How long (ms at Normal) a step's full mark stands before the next board opens. */
const MARK_STANDS = 420;

/** The slot as the title reads it, the profile stored in it, and its envelope when this page may continue it. */
type SaveRead<G extends GameShape> = { readonly view: ShellState["save"]; readonly profile: unknown; readonly env: Envelope<G> | null };

/** A run that has ended, as it is kept: what the index says of it, and its lines. */
export type EndedRun = { readonly run: KeptRun; readonly lines: readonly RecordLine[]; /** Its story, as it was told on the way (kept/tale.ts). */ readonly tale: Tale | null };

export class Store<G extends GameShape> {
  readonly game: GameClient<G>;
  readonly replayer: Replayer<G>;
  /** The skin the page draws with, chosen at start-up (game.ts `SkinSet.pick`). */
  readonly skin: Skin;
  readonly errors: string[] = [];
  /** Whether the new-run page offers the game's named tunings (StoreDeps.inTuning). */
  readonly inTuning: boolean;
  /** Whether a run of the game can be planned from a page of its own (StoreDeps.planned). */
  readonly planned: boolean;
  /** The build's commit (StoreDeps.commit, or `nameCommit` once the file beside the page answers), or null. */
  commit: string | null;
  /** What only a page under test reads of the game: null on a player's page as the site has it. */
  checks: Checks<G> | null;
  private readonly deps: StoreDeps<G>;
  /** The last step the player took in this session (`lastStep`). */
  private lastCommitted: Committed<G> | null = null;
  private taken: Committed<G> | null = null;
  private session: Session<G> | null = null;
  private snap: Snapshot<G>;
  /** The start on the page (`openStart`), or null. */
  private started: string | null = null;
  private readonly listeners = new Set<() => void>();
  private screen: ShellState["screen"] = "title";
  /** The observation the presented page draws from (§3.4): a step's first until a cut, then the newest. */
  private shownObs: ObsOf<G> | null = null;
  /**
   * What was to be pressed on the page the last step was taken on, for as long as that page stands (`show`); null where the
   * newest page stands, and in a fight that goes on (`fightsOn`). The page that goes keeps its own controls, and the next
   * one's never stand on it. Regression (a player's film and four games' leads, 2026-12-23): for 70 to 480 ms a page that was
   * being left drew the next one's moves as plain buttons, "Go to the Fight" on the find before it, thirteen "Fix" in a row on
   * the stash; and with them kept off, its own went pale.
   */
  private leftWith: readonly Legal<G>[] | null = null;
  /** Whether UNDO stood on the page a step leaves, while that page stands (`ShellState.undoStood`); null for a step that leaves none. */
  private leftUndo: boolean | null = null;
  /** The fight the last step ended, for as long as its page stands (fight-over.ts). */
  private readonly over: FightOver;
  private local: LocalOf<G>;
  private drawer: string | null = null;
  /** The page's own drawer (a pile looked through in a fight) that a sign of the corner was pressed over. */
  private beneath: string | null = null;
  /**
   * The drawers the corner's signs open here: the shell's names for them, and each a game has for its own (`DeckButton` `opens`).
   * Regression (two players' looks at a phone, 2026-12-26): a deck of another name counted as a pile of the page: the map was
   * opened over it and the settings after that, and as these were shut the deck stood there, and a press meant for the page went into it.
   */
  private readonly signs = new Set<string>(CORNER_DRAWERS);
  /** The introduction drawn over the page (ShellState.intro; null for none), and the screen of it drawn (ShellState.introAt). */
  intro: Intro | null = null;
  /** The introduction that was opened last: the page it stands on may be drawn on after it is closed, until the next one can come (app/turn.ts). */
  introduced: Intro | null = null;
  private introAt = 0;
  /** The screen of it he was on as the script came, which stands there as it did before (app/early-story.ts); null for none. */
  introHad: number | null = null;
  /** The lesson on the page (GameClient.boards), what its last try came to, and whether it goes back to a run; or null. */
  private board: OnBoards | null = null;
  private status: string | null = null;
  private announce: readonly string[] = [];
  private inertUntil = 0;
  /** When the page last turned in the replay that plays, by the page's clock; null while it has not. */
  private turnedAt: number | null = null;
  /** When the player last hurried a replay, by the page's clock. */
  private pushedAt = 0;
  /** When a step of the game, or its replay as it ended, last changed what the page shows (the page's clock). */
  changedAt = -Infinity;
  private lastKind: "own" | "other" = "other";
  private inertTimer: ReturnType<typeof setTimeout> | null = null;
  private settings: Settings;
  private slot: SaveRead<G>;
  private sessions = 0;
  /** The page's variant (StoreDeps.variant), moved to a new run's when the page names one. */
  private pageVariant: string | null;
  /** The new-run page's choice (ShellState.variant). */
  private variantChoice: string | null;
  /** The difficulty of the last run started here (session/save.ts `readLast`): the new-run page opens on it. */
  private last: Difficulty;
  /** The seed of the run he has not begun yet (`nextRun`), as this page has it where nothing can be stored. */
  private seedNext: number | null = null;
  /** Whom the pages are drawn for, whatever the profile says (`openDeals`). */
  private dealsOpen: boolean | "lost" = false;
  /** The runs this browser remembers (session/past.ts): as stored when a page opens, and with each run counted since. */
  private pastNow: Past;
  /** The runs he keeps in this browser (kept/shelf.ts). */
  readonly shelf: Shelf;
  /** What the stage does for the page, while one draws (StageProps.onApi). */
  stageApi: StageApi | null = null;
  /** Whether the stage that stands there now has said that it draws, or that it does not (app/whole.ts). */
  stageSays = false;
  /** Whether nobody sees that stage: something he reads first lies over it, or its scene draws nothing (app/whole.ts). */
  stageCovered = false;
  /**
   * A step held at its moment of action (hooks.ts, a frame's `moment:` tag): on a frozen page its moves play on the held
   * clock instead of snapping to their end. Cleared when the next save is loaded.
   */
  holding = false;
  /** The effects over the page (cards flying, numbers, stamps), laid from the replay's cues. */
  readonly fx: Effects;
  /** Who the stage says stands in their place (StageProps.onPresent), or null with no stage drawing. */
  private present: ReadonlySet<FigureId> | null = null;
  private along: ReadonlySet<FigureId> = new Set();
  /** The page the last step that left nothing to undo was taken on (`nothingToUndo`), or null this session. */
  private keptOn: string | null = null;
  /**
   * The game's slice and `keptOn` as they stood when each moment one can go back to was left, by its observation; none for a
   * moment that came from a save. Going back brings the page back as it stood: a game's opening scene of a fight, gone
   * through, came back over the page when its first play was undone, since the play's `onStep` had counted no picture of it
   * seen (2026-12-19).
   */
  private readonly stood = new WeakMap<object, { readonly local: LocalOf<G>; readonly keptOn: string | null }>();
  /** The page was gone back to, or forward to again, and no step was taken since (ShellState.back). */
  private back = false;
  /** Counts the times one went back or forward to another page or fight (ShellState.jump). */
  private jumps = 0;
  /**
   * What the replay playing waits for (`ReplayerDeps.held`): the player, at a panel that holds it (`Views.over`), or the
   * scene (`Views.waits`), and since when.
   */
  private wait: { readonly for: "panel" | "scene"; readonly since: number } | null = null;
  /** Whether the player has pressed to go on from a scene this replay waited for: it holds to the replay's end. */
  private hurried = false;
  /** Where the replay stood at the player's last press to hurry one on, or null before any. */
  hurriedAt: ReplayProgress | null = null;
  /** Whether this replay has waited for its scene as long as it may: it waits for it no more. */
  private waited = false;
  /** When each figure that stands in its place came to stand there (`setPresent`), on the page's clock. */
  private readonly stoodAt = new Map<FigureId, number>();
  /**
   * The lesson on the page (game.ts `Coached`): its step, his wrong tries at it, where the step began, and the run to go
   * back to as it stood, or null where it was opened from the title.
   */
  private coached: (CoachedAt & { readonly began: Session<G>; readonly run: { readonly session: Session<G>; readonly local: LocalOf<G> } | null }) | null = null;
  /** The run last started, until its first step: how it comes to where it begins (Engine.begins). */
  private opens: { readonly session: Session<G>; readonly begins: () => Opening<G> } | null = null;
  private clearing = false;
  /** Whether the run on the page is one he took up again. */
  private resumed = false;
  /** Whether a stage draws the fights (the app's parts): with none, every figure stands. */
  hasStage = false;
  /** What its fights are drawn with and the title is not (stage/Stage.tsx `stagePart`), as the app draws them; null where the page has it all. */
  stagePart: Later<unknown> | null = null;
  /** When each control came into the open, of a game whose controls settle before they take a press (ui/settle.ts); else null. */
  settling: Settling | null = null;

  constructor(deps: StoreDeps<G>) {
    this.deps = deps;
    this.game = deps.game;
    if (deps.strict) goesOn<G>(deps.game.engine);
    lessonOf(deps.game);
    this.checks = checksOf(deps.game);
    this.inTuning = deps.inTuning === true;
    this.planned = deps.planned === true;
    this.commit = deps.commit ?? null;
    this.settings = readSettings(deps.storage, deps.game.ns);
    this.skin = deps.game.skin.pick(deps.skinFromAddress ?? null, this.settings.skin);
    this.pageVariant = this.knownVariant(deps.variant ?? null);
    this.slot = this.readSave();
    this.variantChoice = this.firstChoice();
    this.last = readLast(deps.storage, deps.game.ns);
    this.pastNow = calledNow(firstPast(deps.storage, deps.game.ns), deps.game.renamed);
    this.shelf = new Shelf(deps.game.ns, deps.storage);
    this.device = readDevice(deps.storage, deps.game.ns);
    this.pictures = readTold(deps.storage, deps.game.ns);
    this.local = this.withDevice(deps.game.slice.init());
    this.over = new FightOver(deps.clock, () => this.settings.speed, () => queueMicrotask(() => this.emit()));
    this.replayer = deps.replayer({
      clock: deps.clock,
      engine: deps.game.engine,
      cues: deps.game.cues,
      obs: () => this.session?.obs() ?? null,
      motion: () => this.settings.motion,
      held: (due) => this.held(due),
      decided: (what) => this.over.told(what),
      leaves: () => this.over.leaves(),
      strict: deps.strict,
    });
    this.replayer.setSpeed(this.settings.speed);
    this.replayer.subscribe((d) => this.onCue(d));
    this.replayer.onSettle((s) => this.onSettle(s));
    // After the store's own cue handler, so a card's flight is laid before the page draws the step's fold.
    const { handMoves, numbers, stamps } = this.game;
    this.fx = new Effects(this.replayer, deps.clock, {
      level: () => levelOf(this.settings.motion),
      ...(deps.letGo === undefined ? {} : { letGo: deps.letGo }),
      stands: (who) => figureAt(this.scene, who),
      ...(handMoves === false ? {} : { plays: () => handMoves?.plays ?? HAND_MOVES.plays, waits: handMoves?.waits ?? HAND_MOVES.waits, strikes: handMoves?.strikes ?? HAND_MOVES.strikes }),
      ...(numbers === undefined ? {} : { numbers, page: () => this.pageNow() }),
      ...(stamps === undefined ? {} : { stamps }),
    });
    this.deps.runlog?.setEnabled(this.settings.record);
    onLook((what) => this.look(what));
    this.snap = this.build();
  }

  /**
   * Whether the new-run page says runs are recorded (docs/yard/site/DESIGN.md 4.4): this page records and sends, and
   * this browser never started a recorded run of this game.
   */
  get recordNotice(): boolean {
    const box = this.deps.runlog ?? null;
    return box !== null && box.sending && !box.started;
  }

  /** Whether this page records runs at all, the switch aside: whether a title has the line about it. */
  get records(): boolean {
    return this.deps.runlog?.sends === true;
  }

  /** The difficulty that is lit, or that a new-run page opens on: the one it was asked for, else what the player started last in this browser, Regular for someone new. */
  get lastDifficulty(): Difficulty {
    return this.dealsOpen ? "hard" : (this.asked ?? this.last);
  }

  /** Whether somebody has played the game in this browser (session/save.ts `playedBefore`). */
  get played(): boolean {
    const { storage } = this.deps;
    return this.pastNow.last.length > 0 || (storage !== null && playedBefore(storage, this.game.ns));
  }

  // -------------------------------------------------------------------------
  // The runs this browser remembers (session/past.ts)

  /** His wins in a row and his last runs, as they stand now. */
  get past(): Past {
    return this.pastNow;
  }

  /**
   * Whether a run counts: a player's own, of the game as it is. Not one played under test hooks, nor one of a variant
   * the page's address names or named when it started (a game in tuning offers its own on the new-run page, and those
   * count). A run under one of the game's deals is the game as it is, and counts.
   */
  private counts(variant: string | null): boolean {
    return this.deps.uncounted !== true && this.pageVariant === null && (this.inTuning || this.game.harder !== undefined || variant === null || variant === this.defaultVariant() || this.dealNamed(variant) !== null);
  }

  /** Which of the run's stops a moment stands at, for how far UNDO goes (session/way.ts). */
  private readonly stop = (obs: ObsOf<G>): string | null => stopOf(this.game, obs);

  /** Counts a run, over what is stored now: another tab may have counted one since this page read it. */
  private remember(run: Omit<PastRun, "at">): RunEnd {
    const r = withRun(calledNow(storedPast(this.deps.storage, this.game.ns) ?? this.pastNow, this.game.renamed), { ...run, at: new Date().toISOString() });
    // How he stood before this win is counted, for a device that has kept nothing of it yet.
    const { harder } = this.game, was = this.hard();
    this.pastNow = r.past;
    writePast(this.deps.storage, this.game.ns, r.past);
    if (!run.won || run.difficulty !== "hard" || harder === undefined) return r.end;
    const now = hardWon(harder, was, run.level ?? 0);
    this.keepLevel(now);
    return now.open > (was?.open ?? 0) ? { ...r.end, opened: now.open } : r.end;
  }

  private said(obs: ObsOf<G>, end: Committed<G> | null): RunSaid {
    const said = this.game.runSaid?.(obs, end) ?? NOT_SAID;
    return said.where === null ? { ...said, where: inPlace(this.game, obs) } : said;
  }

  /** The run on the page as its ending says it, or null while it goes on. */
  ended(): Ended | null {
    const s = this.session;
    if (s === null || !s.over()) return null;
    const step = this.lastCommitted?.ended == null ? null : this.lastCommitted;
    const end = s.runKept()?.end ?? null;
    const won = step !== null ? step.ended === "won" : s.isWon() ? true : s.mode === "run" || s.lostFight() !== null ? false : null;
    const { where, by } = this.said(s.obs(), step);
    // Nothing beat a run that was won, whatever last hit him in it.
    return { won, where, by: won === true ? null : by, end };
  }

  private endedNow: EndedRun | null = null;
  /** The run on the page once it has ended, as he may keep it; null while it goes on, for a frame's, and for one that was not recorded. */
  endedRun(): EndedRun | null {
    const s = this.session;
    if (s === null || s.mode !== "run" || !s.over()) return null;
    const lines = s.recordLines(), end = lines?.at(-1);
    if (lines === null || end?.t !== "end") return null;
    if (this.endedNow?.lines.at(-1) !== end) this.endedNow = { run: keptRunOf(lines)!, lines, tale: s.tale() };
    return this.endedNow;
  }

  /** The fight the run on the page was lost in, or with none on it the last run (lookback/kept.ts): what "Why did I lose?" is asked about. Null for a run that goes on, or ended otherwise. */
  lostFight(): FightKept<G> | null {
    if (this.session !== null) return this.session.lostFight();
    const now = this.slot.env?.fights?.now ?? null;
    return now?.lost === true ? now : null;
  }

  /** What "Why did I lose?" found of a fight, whole: it is kept with that run, so that it stands on its last page in every later build too (lookback/kept.ts). One of a run he kept is no business of the slot's. */
  whyTold(fight: FightKept<G>, told: Told): void {
    if (this.session !== null) return this.session.whyTold(fight, told);
    const { env } = this.slot;
    if (env === null || this.deps.storage === null || this.lostFight() !== fight) return;
    this.slot = { ...this.slot, env: { ...env, fights: { ...env.fights!, now: { ...fight, told } } } };
    writeSlot(this.deps.storage, this.slot.env!);
  }

  /**
   * The run a new one takes the place of: the one on the page, else the one in the slot; null when there is none, or it
   * has ended. `counts`: giving it up is a run lost, since its first fight has begun.
   */
  private leaving(): { readonly left: (profile: ProfileOf<G>) => ProfileOf<G>; readonly obs: ObsOf<G>; readonly difficulty: Difficulty; readonly variant: string | null; readonly counts: boolean } | null {
    // A start is no run: the run it left waiting in the slot is the one given up.
    const s = this.started === null ? this.session : null;
    if (s !== null) return s.mode !== "run" || s.over() ? null : { left: (p) => s.leftOn(p), obs: s.obs(), difficulty: s.runKept()?.difficulty ?? this.last, variant: s.variant(), counts: s.runKept()?.fought === true && this.counts(s.variant()) };
    const env = this.slot.env;
    if (env === null || this.isOver(env.state)) return null;
    return { left: (p) => this.game.engine.profiles.left?.(p, env.state) ?? p, obs: seenIn(this.game.engine, env.state), difficulty: env.run?.difficulty ?? this.last, variant: env.variant, counts: (env.run?.fought === true || this.opensOnFight(env.state)) && this.counts(env.variant) };
  }

  /** The run a new one gives up, for the new-run page to say so before he presses; null when it gives up none. */
  givesUp(): GivenUp | null {
    const run = this.leaving();
    return run === null ? null : { where: this.game.runSaid?.(run.obs, null).where ?? inPlace(this.game, run.obs, false), difficulty: run.difficulty, ...this.levelIn(run.variant), ends: run.counts ? this.pastNow.streaks[run.difficulty].now : 0 };
  }

  /** Where a run stands, for its save and the title to say (stands.ts); null with none to say. */
  private standsAt(state: G["state"]): string | null {
    try {
      return standsAt(this.game, seenIn(this.game.engine, state));
    } catch {
      return null;
    }
  }

  /** Whether a saved state's page is a fight: the first fight of a run left the moment it began, or of a save that says nothing of it. */
  private opensOnFight(state: G["state"]): boolean {
    try {
      return this.isFight(seenIn(this.game.engine, state), state);
    } catch {
      return false;
    }
  }

  /** Whether the page an observation is drawn on is a fight. */
  private isFight(obs: ObsOf<G>, state: G["state"] | null): boolean {
    const { engine, slice, views } = this.game;
    const shell = this.shellState(), view = state === null ? null : engine.present(state);
    return views.route(slice.model({ obs, shown: obs, view, legal: engine.legal(obs), local: slice.init(), shell, profile: this.profileNow() }), shell).view === "fight";
  }

  /** The run's first fight has begun once a page of it is a fight: from there, leaving the run for a new one loses it. */
  private noteFight(): void {
    const s = this.session;
    if (s !== null && s.mode === "run" && s.runKept()?.fought !== true && this.pageNow() === "fight") s.keepRun(this.last, { fought: true });
  }

  /** The shell's one clock (SPEC §1 #18): the replay and the stage run on it. */
  get clock(): Clock {
    return this.deps.clock;
  }

  // -------------------------------------------------------------------------
  // React

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = (): Snapshot<G> => this.snap;

  /**
   * What the page is drawn from: this store, or, while one page gives way to the next, its word of the page still on the
   * glass (app/turn.ts). `follow` is for one who draws nothing, as the page's sound: he is told once a change is drawn.
   */
  page: { readonly subscribe: (fn: () => void) => () => void; readonly getSnapshot: () => Snapshot<G>; readonly follow: (fn: () => void) => () => void } = { subscribe: this.subscribe, getSnapshot: this.getSnapshot, follow: this.subscribe };
  /**
   * A turn of the page under way. "goes": the page that goes is still the one on the glass and takes no press. "comes": the
   * one that comes is drawn and not on the glass yet, and a press falls on neither. "came": it is live under the picture of
   * the one that goes.
   */
  turning: "goes" | "comes" | "came" | null = null;
  /** The press that turned the page as it last turned, or null where it turned by itself (ui/kept-press.ts). */
  turnedBy: PressAt | null = null;
  /** The box the pages are drawn in (App.tsx), null before the first. */
  box: DesignBox | null = null;
  /** The page that goes stands there until the next one is whole (app/turn.ts): a click goes nowhere, a key's too. */
  waits = false;

  /** The build's commit once the file beside the page answers (main.tsx): the title is drawn again with it. */
  nameCommit(commit: string | null): void {
    if (commit === this.commit) return;
    this.commit = commit;
    this.emit();
  }

  /** Has the game's frames and facts here (hooks/hooks.ts), and draws the page again with what they say of it. */
  async wantChecks(): Promise<Checks<G>> {
    if (this.checks !== null) return this.checks;
    this.checks = await fetchChecks(this.game);
    this.emit();
    return this.checks;
  }

  private emit(): void {
    this.writeDevice();
    this.snap = this.build();
    if (this.asOneNow) return;
    for (const fn of [...this.listeners]) fn();
  }

  private asOneNow = false;
  /** Moves the page is told nothing of by themselves: whoever makes them tells it at their end. */
  private untold(moves: () => void): void {
    const outer = this.asOneNow;
    this.asOneNow = true;
    try {
      moves();
    } finally {
      this.asOneNow = outer;
    }
  }

  /** Several moves the page is told of once, at their end: none between is drawn, or turned to (app/turn.ts). */
  private asOne(moves: () => void): void {
    this.untold(moves);
    this.emit();
  }

  /** The story's pictures this browser has gone through, by the game's names for them (session/told.ts). */
  private pictures: ReadonlySet<string>;

  /** The run has gone through these pictures of its story: they do not stand in the way again. */
  private tell(what: readonly string[]): void {
    if (this.session?.mode !== "run" || what.every((x) => this.pictures.has(x))) return;
    this.pictures = new Set([...this.pictures, ...what]);
    writeTold(this.deps.storage, this.game.ns, this.pictures);
  }

  /** Whether pictures of the story went by here, which asking for the story again brings back (`readStory`). */
  get tells(): boolean {
    return this.pictures.size > 0;
  }

  /** Asked for the story before a run: it is read now, and the pictures on its way come again too. */
  readStory(): void {
    this.pictures = NOTHING_TOLD;
    writeTold(this.deps.storage, this.game.ns, this.pictures);
    this.openIntro();
  }

  /** What this device keeps across runs, as stored (Slice.device), and its text as last written. */
  private device: { raw: unknown; text: string | null } = { raw: null, text: null };

  /** The local state with what this device keeps read into it. */
  private withDevice(local: LocalOf<G>): LocalOf<G> {
    const d = this.game.slice.device;
    return d === undefined || this.device.raw === null ? local : d.read(this.device.raw, local);
  }

  /** Writes what this device keeps once it changes in a run or in the lesson, or `asked` for on the title (never from a frame or a test's fixture). */
  private writeDevice(asked = false): void {
    const d = this.game.slice.device;
    if (d === undefined || this.deps.storage === null || (!asked && this.session?.mode !== "run" && this.board === null)) return;
    const raw = d.write(this.local);
    const text = JSON.stringify(raw);
    if (text === this.device.text) return;
    try {
      this.deps.storage.setItem(storageKey(this.game.ns, KEY.device), text);
      this.device = { raw, text };
    } catch {
      // A store that refuses keeps the flags for this page only.
      this.device = { raw, text };
    }
  }

  /** Reads whether the replay waits now, and tells the page when that changed. */
  private held(due: boolean): boolean {
    const now = this.waitsFor(due);
    if (now === (this.wait?.for ?? null)) return now !== null;
    this.wait = now === null ? null : { for: now, since: this.deps.clock.now() };
    queueMicrotask(() => this.emit());
    return now !== null;
  }

  private waitsFor(due: boolean): "panel" | "scene" | null {
    if (this.screen !== "game" || this.session === null) return null;
    const m = this.modelNow();
    if (this.game.views.over(m)?.holds === true) return "panel";
    // A held clock moves no figure to its place, and nothing is waited for.
    const waits = this.game.views.waits;
    if (waits === undefined || this.waited || this.deps.clock.frozen()) return null;
    const now = this.deps.clock.now();
    const w = this.wait?.for === "scene" ? this.wait : null;
    if (w !== null && now - w.since > WAIT_MOST_MS) {
      this.waited = true;
      return null;
    }
    const stood = (id: FigureId): number | null => {
      if (!this.hasStage) return Number.POSITIVE_INFINITY;
      const at = this.stoodAt.get(id);
      return at === undefined ? null : now - at;
    };
    return waits(m, { stood, hurried: this.hurried, due }) ? "scene" : null;
  }

  private shellState(): ShellState {
    const s = this.session, decided = this.over.seen(), undoDepth = s?.undoDepth() ?? 0, aheadDepth = s?.aheadDepth() ?? 0;
    return {
      screen: this.screen,
      // A replay that waits behind a panel is the player's to go on from: the page is at rest.
      busy: this.replayer.busy() && this.wait?.for !== "panel",
      replayKind: this.replayer.kind(),
      inert: this.isInert(),
      drawer: this.drawer,
      status: this.status,
      announce: this.announce,
      undoDepth,
      aheadDepth,
      ...(this.leftUndo === null || this.turnedOn() ? {} : { undoStood: this.leftUndo }),
      // On a run's last page UNDO leads back into it, or is not there: a grey one stood on two games' last pages (the players' films, 2026-12-27).
      free: s?.difficulty === "regular" && (undoDepth + aheadDepth > 0 || !s.over()),
      back: this.back || this.peeked !== null,
      ...(this.wayOpen === null ? {} : { way: true }),
      jump: this.jumps,
      settings: this.settings,
      save: this.slot.view,
      saveError: s?.saveError ?? null,
      variant: this.variantChoice,
      mode: s?.mode ?? null,
      revision: s?.revision ?? 0,
      session: this.sessions,
      intro: this.intro !== null,
      introAt: this.intro === null ? 0 : this.introAt,
      boards: this.board?.now ?? null,
      coached: this.coached === null ? null : { at: this.coached.at, wrong: this.coached.wrong },
      ...(this.hurried ? { hurried: true } : {}),
      ...(decided === null ? {} : { decided }),
      told: s?.mode === "run" ? this.pictures : NOTHING_TOLD,
    };
  }

  private build(): Snapshot<G> {
    const shell = this.shellState();
    if (this.peeked !== null) {
      const { obs } = this.peeked, legal = this.game.engine.legal(obs);
      return { shell, model: this.modelNow(shell), obs, legal, offered: legal, shown: obs };
    }
    const obs = this.standsOn();
    return { shell, model: this.modelNow(shell), obs, legal: this.session?.legal() ?? [], offered: this.offered(), shown: this.shownObs ?? obs };
  }

  /** What the page that stands offers. */
  private offered(): readonly Legal<G>[] {
    return (this.turnedOn() ? null : this.leftWith) ?? this.session?.legal() ?? [];
  }

  /** Whether the game draws the next page already, while the step that led there still plays. */
  private turnedOn(): boolean {
    const obs = this.session?.obs() ?? null;
    return this.game.slice.turned?.({ obs, shown: this.shownObs ?? obs, local: this.local }) === true;
  }

  /** Whether the lesson's step has ended its fight: what comes after that is no board of the lesson, and never shown. */
  private offBoard(obs: ObsOf<G>): boolean {
    return this.under !== null && this.boardStands?.(obs) === false;
  }

  /** The observation the page draws: the newest, or the lesson's last board where its fight is over. */
  private standsOn(): ObsOf<G> | null {
    const obs = this.session?.obs() ?? null;
    return obs !== null && !this.replayer.busy() && this.offBoard(obs) ? this.shownObs : obs;
  }

  /** The game's model of this moment. */
  private modelNow(shell: ShellState = this.shellState()): ModelOf<G> {
    if (this.peeked !== null) {
      const { obs, view, local } = this.peeked;
      return this.game.slice.model({ obs, shown: obs, view, legal: this.game.engine.legal(obs), local, shell, profile: this.profileNow() });
    }
    const obs = this.standsOn();
    const view: ViewOf<G> | null = this.session === null ? null : this.replayer.view();
    const turnAt = this.session?.turnAt() ?? null;
    return this.game.slice.model({ obs, shown: this.shownObs ?? obs, view, legal: this.offered(), local: this.local, shell, profile: this.profileNow(), ...(turnAt === null ? {} : { turnAt }) });
  }

  // -------------------------------------------------------------------------
  // Reading the game (public data only)

  obs(): ObsOf<G> | null {
    return this.session?.obs() ?? null;
  }

  nameOf(key: string): string {
    // What the page that is going had is named as it was there.
    if (this.shownObs !== null && this.leftWith?.some((l) => l.key === key) === true) return this.game.engine.name(this.shownObs, key as ActionKey);
    return this.session?.nameOf(key) ?? key;
  }

  isLegal(key: string): boolean {
    return this.session?.isLegal(key) ?? false;
  }

  /**
   * Whether this action is a play of the fight on the page that UNDO could take back, were it taken now: a finger's slow
   * press on such a one still presses it (ui/Tip.tsx `slowPress`). A stop's choice can be taken back too, and is asked about.
   */
  putsDown(key: string): boolean {
    return this.pageNow() === "fight" && (this.session?.takesBack(key) ?? false);
  }

  /** The run's seed, once the run is over (§7.8). */
  seedIfOver(): number | null {
    return this.session?.seedIfOver() ?? null;
  }

  /** The current session, for the test hooks and tests. */
  currentSession(): Session<G> | null {
    return this.session;
  }

  /** Whether something he opened lies over the page: a drawer, the wiki. What plays waits under it (App.tsx `PageStands`). */
  covered(): boolean {
    return this.drawer !== null || pageHeld();
  }

  /** Whether a press is a skip now: a replay the player did not start is playing (§6.10), or his own has decided the fight, and there is nothing left to do in it. */
  interceptsInput(): boolean {
    return this.replayer.busy() && (this.replayer.kind() === "other" || this.over.seen() !== null) && this.wait?.for !== "panel" && !this.covered();
  }

  /** Whether the still moment after a replay the player did not start holds (`INERT_MS`): no action is taken until it is over, or `goOn`. */
  isInert(): boolean {
    return this.deps.clock.now() < this.inertUntil;
  }

  /** The player looked at something between actions (BRIEF 5.13; looks.ts): the run's record keeps it. */
  look(what: string): void {
    this.session?.look(what);
  }

  /** The page is being hidden: the record's settled lines go now (Session.pageHidden). */
  pageHidden(): void {
    this.session?.pageHidden();
  }

  // -------------------------------------------------------------------------
  // The one input path

  /** Every press a view makes. `act` returns the refusal reason, "skipped" or "inert", or null when it was taken. */
  send = (input: Input<MsgOf<G>>): string | null => {
    // A moment shown from the way back is a picture: what its page would do as it comes is not done.
    if (this.peeked !== null && input.kind !== "undo" && input.kind !== "redo") return ONLY_SHOWN;
    switch (input.kind) {
      case "act":
        return this.press(input.key);
      case "local":
        this.local = this.game.slice.update(this.local, input.msg, this.obs());
        this.saveKept();
        // On the title no run keeps it: what the player asks for there is the device's, for the next run to read.
        if (this.session === null) this.writeDevice(true);
        this.emit();
        return null;
      case "drawer":
        if (input.sign === true && input.open !== null) this.signs.add(input.open);
        this.openDrawer(input.open);
        return null;
      case "skip":
        this.skip();
        return null;
      case "undo":
        // §6.10: during a replay the player did not start, a press only skips (UNDO stays live through it), but where the
        // step that plays can be taken back UNDO does it: a thing bought, and on Regular a foe's turn too.
        if (this.tried() || (this.interceptsInput() && !this.undoesNow())) {
          this.skip();
          return "skipped";
        }
        return this.undo() ? null : "nothing to undo";
      case "redo":
        if (this.interceptsInput()) {
          this.skip();
          return "skipped";
        }
        return this.redo() ? null : "nothing ahead";
      case "turnBack":
        if (this.interceptsInput()) {
          this.skip();
          return "skipped";
        }
        return this.turnBack() ? null : "no turn to take back";
      case "cancel":
        this.cancel();
        return null;
      case "settings":
        this.setSettings(input.patch);
        return null;
      case "look":
        this.look(input.what);
        return null;
      case "told":
        this.tell(input.what);
        this.emit();
        return null;
      case "newRun":
        // The ending's control stands where the presses that skipped the last replay fell: it waits out the still moment
        // after it, as an action does, so no such press throws the ending away.
        if (input.again === true && this.screen === "game" && (this.replayer.busy() || this.isInert())) return "inert";
        this.beginRun({ difficulty: input.difficulty, variant: this.knownVariant(input.variant) ?? this.variantChoice, again: input.again === true });
        return null;
      case "start":
        return this.openStart(input.name) ? null : "no such start";
      case "boards":
        if (input.open) return this.openBoards() ? null : "no lesson";
        this.leaveBoards();
        return null;
      case "continue":
        return this.continueRun() ? null : "no save to continue";
      case "title":
        this.toTitle();
        return null;
      case "newRunPage":
        this.openNewRun(input.difficulty);
        return null;
    }
  };

  /** Sends one action. Returns the refusal reason, or null when it was accepted. */
  press(key: string): string | null {
    const s = this.session;
    if (s === null) return NO_LONGER_POSSIBLE;
    if (this.peeked !== null) return ONLY_SHOWN;
    if (this.interceptsInput() || this.tried()) {
      this.skip();
      return "skipped";
    }
    if (this.isInert()) return "inert";
    // No action is taken behind the run's introduction: the player acts on the page once they can see it.
    if (this.intro !== null) return INTRO_OPEN;
    if (this.coachedOver()) return COACHED_OVER;
    // A press on what the page that is going had: a second one on the same thing is that step's, and one on anything else
    // hurries the page on, but for what the next page has too, which is taken now (another card of the shop).
    if (this.leftWith?.some((l) => l.key === offeredAs(key)) === true && !this.staysOn(key)) {
      if (this.lastCommitted === null || offeredAs(this.lastCommitted.key) !== offeredAs(key)) this.skip();
      return "skipped";
    }
    // §6.10: during the player's own replay, a new action first jumps it to its end.
    if (this.replayer.busy()) {
      this.fx.flyOn();
      this.replayer.finish();
    }
    const page = this.pageNow(), had = s.legal(), from = this.pageStands(), stood = undoStands(this.snap);
    const r = s.act(key, this.game.slice.holds?.(this.modelNow()) ?? null);
    if (!r.ok) {
      this.status = r.reason;
      this.emit();
      return r.reason;
    }
    const on = page === "fight" && this.fightsOn(r);
    this.leftUndo = on || this.pageOf(s) === from ? null : stood;
    this.over.begins(page === "fight" ? this.endOf(r, on) : null);
    this.afterCommit(r, on ? null : had);
    return null;
  }

  /** What a step taken in a fight ends of it: the fight, in what way, and with which words where the run is over with it; null where it goes on. `on`: a fight's page stands after it too. */
  private endOf(r: Accepted<G>, on: boolean): FightEnd | null {
    const { ended } = r.committed;
    // A game that marks no fights has ended one where its page goes.
    const how = r.fought?.result ?? (this.game.engine.marks !== undefined || on ? null : ended === "lost" ? "lost" : "won");
    if (how === null) return null;
    const run = ended ?? (r.fought?.last === true && how !== "away" ? how : null);
    // A lesson's fight is no run.
    const lesson = this.under !== null || this.board !== null || this.coached !== null;
    const own = run === null || lesson ? null : this.game.words.over?.[run];
    return { how, says: own === undefined ? OVER[run!] : own };
  }

  /**
   * The fights the run may come to next, as each will open, for what is made of one beforehand (next-fight.ts): the one it
   * stands in, under its story; else what each legal action leads to, null where that is no fight, so that whoever asks may
   * rest between two.
   */
  *fightsNext(): Generator<{ readonly obs: ObsOf<G>; readonly model: ModelOf<G> } | null, undefined> {
    const s = this.session;
    if (s === null || this.screen !== "game") return;
    const { engine, slice, views } = this.game, shell = this.shellState();
    const fight = (obs: ObsOf<G>, view: ViewOf<G>) => {
      const model = slice.model({ obs, shown: obs, view, legal: engine.legal(obs), local: slice.init(), shell, profile: this.profileNow() });
      return views.route(model, shell).view === "fight" ? { obs, model } : null;
    };
    const here = fight(s.obs(), s.view());
    if (here !== null) return void (yield here);
    for (const to of s.leads()) yield to === null ? null : fight(to.obs, to.view);
  }

  /** Whether a fight's page stands on after a step: the next card is played in the middle of the last one's blow. */
  private fightsOn(r: Accepted<G>): boolean {
    const { after } = r.committed, { engine, slice, views } = this.game, shell = this.shellState();
    return views.route(slice.model({ obs: after, shown: after, view: r.expected, legal: engine.legal(after), local: this.local, shell, profile: this.profileNow() }), shell).view === "fight";
  }

  /** Whether a control of the page that is going is the next page's too, and does the same there: a move told by its place, the first of three, is another's. */
  private staysOn(key: string): boolean {
    const s = this.session, was = this.shownObs;
    return s !== null && was !== null && s.isLegal(key) && this.game.engine.name(was, key as ActionKey) === s.nameOf(key);
  }

  private afterCommit(r: Accepted<G>, leftWith: readonly Legal<G>[] | null): void {
    const c = r.committed;
    if (this.opens?.session === this.session) this.opens = null;
    this.lastCommitted = this.taken = c;
    this.changedAt = this.deps.clock.now();
    this.back = false;
    this.leaves(c.before);
    // A step that leaves nothing to undo, and the page it was taken on (read before this step's snapshot is built).
    if (this.session?.undoDepth() === 0) this.keptOn = this.pageNow();
    this.status = null;
    this.announce = c.lines;
    this.shownObs = c.before;
    this.leftWith = leftWith;
    this.lastKind = r.kind;
    this.local = this.game.slice.onStep?.(c, this.local) ?? this.local;
    this.saveKept();
    this.hurried = false;
    this.waited = false;
    this.turnedAt = null;
    if (this.board !== null) this.board = { ...this.board, came: this.boards()[this.board.now.at]!.came(c) };
    this.countEnd(c);
    this.replayer.play({ shown: c.shown, expected: r.expected, kind: r.kind, panels: this.game.cues.panels(c), before: c.before, ...(this.offBoard(c.after) ? { stays: (e: EventOf<G>) => this.game.engine.closesChunk([e]) } : {}), ...(this.over.ends ? { decides: leftWith === null ? "cut" : "page" } : {}) });
    this.emit();
  }

  /** Once a run: the end is kept with the run's save (Envelope.run), which its ending reads after a reload too. */
  private countEnd(c: Committed<G>): void {
    const s = this.session;
    if (c.ended === null || s === null || s.mode !== "run" || s.runKept()?.end !== undefined || !this.counts(s.variant())) return;
    const difficulty = s.runKept()?.difficulty ?? this.last;
    const { where, by, best } = this.said(c.after, c), beat = c.ended === "won" ? null : by;
    const says = beat?.says, run = s.runId();
    const was: Omit<PastRun, "at"> = { won: c.ended === "won", difficulty, where, by: beat?.name ?? null, ...(says === undefined ? {} : { says }), ...(beat?.foe == null ? {} : { foe: beat.foe }), ...(best === undefined ? {} : { best }), ...(run === null ? {} : { run }) };
    s.keepRun(difficulty, { end: this.remember({ ...was, ...this.levelIn(s.variant()) }) });
  }

  /** The page is left as it stands now: going back to this moment brings it so. */
  private leaves(obs: ObsOf<G> | null): void {
    if (typeof obs === "object" && obs !== null) this.stood.set(obs, { local: this.local, keptOn: this.keptOn });
  }

  private onCue(d: Delivered<EventOf<G>>): void {
    this.local = this.game.slice.onCue?.(d, this.local, this.replayer.view()) ?? this.local;
    // A try of the lesson is over as its picture would change: the next board opens, and no page after the fight is drawn.
    // Regression (2026-12-23): what came in the same frame behind the cut, a won fight's ore, was told, and the board stood
    // without its table, dark, as it gave way.
    if (this.board?.cut === true) return;
    if (this.board !== null && this.tried() && d.beats.some((b) => b.beat === "cut")) {
      this.board = { ...this.board, cut: true };
      return this.board.fills === true ? undefined : queueMicrotask(() => this.boardsOn());
    }
    if (this.board?.came === true && this.board.fills !== true && !d.snap) this.marks(this.boards()[this.board.now.at]!.done?.(d) ?? null);
    this.clearing = false;
    // A cut is the picture changing: the page draws the newest observation from here.
    if (d.beats.some((b) => b.beat === "cut")) {
      this.turnedAt = this.deps.clock.now();
      this.show(this.session?.obs() ?? null);
    }
    if (!d.snap) this.emit();
  }

  private onSettle(s: Settled): void {
    const session = this.session;
    if (session === null) return;
    if (this.tried()) return this.board?.fills === true ? undefined : this.boardsOn();
    // The player can act again: the record times the next action from here (ux look, 2026-12-06, defect 6).
    session.ready();
    this.changedAt = this.deps.clock.now();
    this.show(session.obs());
    this.local = this.game.slice.onSettle?.(this.shownObs ?? session.obs(), this.local) ?? this.local;
    if (!s.foldOk) this.errors.push(s.mismatch ?? "a replay did not end on the expected view");
    // §6.10: controls that commit stay inert for 300 ms after a replay the player did not start. One that led to another
    // page has shown it for as long already. Regression (2026-12-23): a press 0.3 to 0.6 s after a page came did nothing.
    if (this.lastKind === "other") this.holdInert(this.turnedAt === null ? undefined : Math.max(this.turnedAt, this.pushedAt));
    this.saveKept();
    this.emit();
    this.noteFight();
  }

  /** The page is drawn from here on from this observation, the newest, but where a lesson's last board stays. */
  private show(obs: ObsOf<G> | null): void {
    if (obs === null || !this.offBoard(obs)) this.shownObs = obs;
    this.leftWith = this.leftUndo = null;
    this.over.begins(null);
  }

  private holdInert(since = this.deps.clock.now()): void {
    this.inertUntil = since + INERT_MS;
    if (this.inertTimer !== null) clearTimeout(this.inertTimer);
    const lapses = (ms: number): void => {
      this.inertTimer = setTimeout(() => {
        // A page that turned meanwhile stood the clock (stage/clock.ts `stand`), and the moment lasts by as much longer.
        const left = this.deps.clock.frozen() ? 0 : this.inertUntil - this.deps.clock.now();
        if (left > 0) return lapses(left);
        this.inertTimer = null;
        this.emit();
      }, ms + 10);
    };
    lapses(Math.max(0, this.inertUntil - this.deps.clock.now()));
  }

  /**
   * Publishes the page's state again once the still moment after a replay has lapsed on the page's clock. A held clock
   * moves by the test's steps, not by the timer `holdInert` sets, so the timer may fire before the held time has passed
   * and nothing would say the page is still again (the test hooks' `clock.advance`).
   */
  lapse(): void {
    if (this.inertUntil !== 0 && !this.isInert() && this.getSnapshot().shell.inert) this.emit();
  }

  /** Plays what is playing to its end at once and lifts the still moment after it (the test hooks; a frozen page). */
  settleNow(): void {
    if (this.replayer.busy()) this.replayer.finish();
    if (this.board?.fills === true) this.boardsOn();
    this.fx.clear();
    this.inertUntil = 0;
    this.emit();
  }

  /**
   * A finger's tap on a control during a replay the player did not start (App.tsx): the replay jumps to its end, and
   * the still moment after it holds as after any other skip, until `goOn` lets the tap's own press through.
   */
  skipToEnd(): void {
    this.pushedAt = this.deps.clock.now();
    if (this.wait?.for === "scene") this.hurried = true;
    else if (!this.over.goesOn() && this.replayer.busy()) this.replayer.finish("waits");
    this.emit();
  }

  /**
   * What the page that has just come begins with is at its end, for a press kept for that page (ui/kept-press.ts), which goes on to what it is on
   * as one made there does. Not in a fight, whose first cards and foes nobody had seen as he pressed. Whether it is.
   */
  endsOpening(): boolean {
    if (this.pageNow() === "fight") return false;
    this.skipToEnd();
    this.goOn();
    return !this.interceptsInput();
  }

  /** The still moment after a replay is over at once: the tap that ended the replay presses what it landed on. */
  goOn(): void {
    this.inertUntil = 0;
    this.emit();
  }

  /** A press or Space during a replay: the first plays the rest at 4 times speed, the second jumps to the end. */
  skip(): void {
    this.pushedAt = this.deps.clock.now();
    if (this.board?.fills === true) return this.boardsOn();
    // A replay that waits for its scene goes on as soon as the scene lets it: there is nothing yet to play faster.
    if (this.wait?.for === "scene") this.hurried = true;
    else if (!this.over.goesOn()) {
      this.hurriedAt = this.replayer.progress() ?? this.hurriedAt;
      this.replayer.skip();
    }
    this.emit();
  }

  /** Esc: close a drawer first, then let go of what a view holds, then leave the Tutorial, then end a replay. Never skips a choice. */
  cancel(): void {
    // Escape over the run's introduction skips the rest of it, as SKIP does.
    if (this.intro !== null) return this.closeIntro();
    if (this.coachedOver()) return this.endCoached();
    this.pushedAt = this.deps.clock.now();
    const held = this.drawer === null ? (this.game.slice.cancel?.(this.local) ?? null) : null;
    if (this.drawer !== null) this.shutDrawer();
    else if (held !== null) this.local = held;
    else if (this.leaveTutorial()) return;
    else if (this.wait?.for === "scene") this.hurried = true;
    else if (!this.over.goesOn() && this.replayer.busy() && this.wait === null) this.replayer.finish("waits");
    this.emit();
  }

  /** The kind of page the presented snapshot draws (app/App.tsx `pageKindOf`'s route), or null off a run's pages. */
  private pageNow(): string | null {
    return this.snap.shell.screen === "game" ? this.game.views.route(this.snap.model, this.snap.shell).view : null;
  }

  /**
   * Why there is nothing to undo, for the Undo button's words (ask T7-undo-start, the second game's slice, 2026-12-09:
   * at a fight's start it said "the last step showed something new" where nothing had been played): "kept" when the last
   * step taken on this page cannot be taken back, "yet" when no step on this page stands (none taken, or each undone). On
   * Regular, where the way back begins: "yet" with the run, "came" with the fight or the stop he is at, "kept" after a wager,
   * and else that no more of it was kept ("end"), by a newer build ("changed"), as on Hard too.
   */
  nothingToUndo(): "yet" | "kept" | "came" | "changed" | "end" {
    const begins = this.session?.begins();
    if (begins === "changed") return "changed";
    const kept = this.keptOn !== null && this.keptOn === this.pageNow();
    if (this.session?.difficulty === "regular") return begins === "run" ? "yet" : begins === "stop" ? "came" : kept ? "kept" : "end";
    return kept ? "kept" : "yet";
  }

  /**
   * The step an undo would take back, by its action's name on the page it was taken on, or null for none. Regression (a
   * player's look, 2026-12-22): named on the page after it, where its card had left the hand, it read "card 24, Coal Car".
   */
  undoName(): string | null {
    return this.session?.undoName() ?? null;
  }

  /** Where one press of UNDO leads, and what the player did from there, for the button's words; null with nothing to take back. */
  undoLeads(): Leads | null {
    const obs = this.session?.undoTo() ?? null, before = this.session?.undoDone() ?? null;
    return obs === null || before === null ? null : { to: this.stoodIn(obs), before };
  }

  /** The turn one more press of UNDO goes back into, where it is not the one the run stands in; null else. */
  turnBefore(): number | null {
    const to = this.undoLeads()?.to ?? null, obs = this.session?.obs() ?? null, here = obs === null ? null : this.stoodIn(obs);
    return to !== null && here !== null && "turn" in to && "turn" in here && to.turn !== here.turn ? to.turn : null;
  }

  /** Where a moment stood, its stops by the names the game's map has for them now. */
  private stoodIn(obs: ObsOf<G>): Stood | null {
    const { model } = this.getSnapshot();
    return stoodAt(this.game, obs, () => (model === null ? undefined : this.game.views.layer(model).map));
  }

  undo(): boolean {
    // Nothing is taken back behind the run's introduction: the player has not seen the page (ask T7-intro-keys).
    if (this.intro !== null || this.coachedOver()) return false;
    const held = this.game.slice.undo?.(this.local) ?? null;
    if (held !== null) {
      this.local = held;
      this.emit();
      return true;
    }
    const s = this.session;
    const name = s?.undoName() ?? null;
    return s !== null && name !== null && this.goes(s, () => s.undo(), `Taken back: ${name}.`);
  }

  /** Where the hand is kept as the player has laid it (ui/hand/order.ts), and the fight it is kept for, by a name no other has; null off a run. */
  keepsHand(): { readonly fight: string; readonly read: () => string | null; readonly write: (laid: string) => void } | null {
    const s = this.session, { storage } = this.deps, key = storageKey(this.game.ns, KEY.hand);
    if (s === null) return null;
    return {
      fight: `${s.runId() ?? ""}/${s.stretch()}`,
      read: () => {
        try {
          return storage?.getItem(key) ?? null;
        } catch {
          return null;
        }
      },
      write: (laid) => {
        try {
          storage?.setItem(key, laid);
        } catch {
          // No room for it: the hand is laid so for as long as the page stands.
        }
      },
    };
  }

  /** Whether UNDO takes back what plays now, though the player did not start it: a run that goes back freely has the foes' turn to take back too, and on Hard the last step played is still open where it showed nothing. */
  undoesNow(): boolean {
    return (this.session?.undoDepth() ?? 0) > 0;
  }

  /** Takes again the step gone back over last: the page stands where it led to. */
  redo(): boolean {
    if (this.intro !== null || this.coachedOver()) return false;
    const s = this.session;
    const name = s?.redoName() ?? null;
    let step: Committed<G> | "over" | null = null;
    return s !== null && name !== null && this.goes(s, () => (step = s.redo()) !== null, `Taken again: ${name}.`, () => {
      if (step !== "over") this.countEnd((this.lastCommitted = step!));
    });
  }

  // -------------------------------------------------------------------------
  // The way back as a list (ui/WayBack.tsx)

  /** The list open now: what it says, and the element it stands by. */
  private wayOpen: { readonly by: HTMLElement | null; list: WayList; /** The page each moment was, and the step taken from it. */ on: (at: number) => { readonly obs: ObsOf<G>; readonly step: string | null } } | null = null;
  /** The moment of it the page shows while the player points at its line; null for where the run stands. */
  private peeked: { readonly at: number; readonly obs: ObsOf<G>; readonly view: ViewOf<G>; readonly local: LocalOf<G> } | null = null;

  /** The list open now, or null. */
  wayList(): Store<G>["wayOpen"] {
    return this.wayOpen;
  }

  private listed(s: Session<G>): Pick<NonNullable<Store<G>["wayOpen"]>, "list" | "on"> {
    const { moments, keys, at } = s.whole();
    const regular = s.difficulty === "regular";
    // On Hard what goes back is a few steps of one place: each has its line.
    const lines = regular ? linesOf(moments.map((o) => this.stoodIn(o)), at, this.game.words.turn) : stepLines(s.stepsDone(), at);
    return { list: { lines, at, ends: endsWith(s.begins(), s.difficulty) }, on: (i) => ({ obs: moments[i]!, step: keys[i] ?? null }) };
  }

  /** Opens the way back by the button pressed (`by`); false where nothing goes back or forward. */
  openWay(by: HTMLElement | null): boolean {
    const s = this.session;
    if (s === null || this.intro !== null || this.coachedOver() || this.drawer !== null || (s.undoDepth() === 0 && s.aheadDepth() === 0)) return false;
    // What plays stands at its end under it; on Hard a foe's turn is hurried on by the press, as by any other.
    if (this.replayer.busy()) this.skipToEnd();
    this.goOn();
    this.wayOpen = { by, ...this.listed(s) };
    this.emit();
    return true;
  }

  closeWay(): void {
    if (this.wayOpen === null) return;
    this.wayOpen = null;
    this.peek(null);
    this.emit();
  }

  /** Shows the page as it stood at a moment of the list, still and silent, or as it stands (null). The run does not move. */
  peek(at: number | null): void {
    const s = this.session;
    if (s === null || at === (this.peeked?.at ?? null)) return;
    const { moments, at: here } = s.whole();
    const obs = at === null || at === here ? undefined : moments[at];
    if (obs === undefined && this.peeked === null) return;
    this.peeked = obs === undefined ? null : { at: at!, obs, view: s.viewAt(at!), local: this.localAt(obs, false) };
    // The page looked away from is come back to as any other: it does not open once more.
    this.back = true;
    this.jumps++;
    this.fx.clear();
    this.emit();
  }

  /** Goes to a moment of the list, which stays open. */
  goTo(at: number): boolean {
    const s = this.session;
    if (s === null || this.wayOpen === null) return false;
    this.peeked = null;
    let step: Committed<G> | null = null;
    const line = this.wayOpen.list.lines.find((l) => l.at === at);
    const went = this.goes(s, () => s.goTo(at, (taken) => (step = taken)), `${at < this.wayOpen.list.at ? "Back to" : "Forward to"} ${line?.says ?? "where you were"}.`, () => {
      if (step !== null) this.countEnd((this.lastCommitted = step));
    });
    if (!went) this.emit();
    return went;
  }

  /** Takes back the whole turn the slice holds (`Slice.holds`), its end included: the page is where the turn began. */
  turnBack(): boolean {
    const s = this.session;
    return this.intro === null && s !== null && this.goes(s, () => s.turnBack(), "Taken back: the whole turn.", undefined, true);
  }

  /**
   * The run goes to another moment of its way by `move`, and the page stands there: nothing plays (ShellState.back). `says`:
   * the live region's line, by the action's name as the game says it (ask T7-undo-said, the second game's slice, 2026-12-09:
   * an undo changed the page and a screen reader heard nothing). `then`: what is kept of the moment before the page is drawn.
   */
  private goes(s: Session<G>, move: () => boolean, says: string, then: () => void = () => {}, turn = false): boolean {
    const page = this.pageStands();
    const [stretch, end] = [s.stretch(), s.runKept()?.end];
    const obs = s.obs(), left = { local: this.local, keptOn: this.keptOn };
    if (!move()) return false;
    if (typeof obs === "object" && obs !== null) this.stood.set(obs, left);
    // A run lost and gone back into has not ended: it counts when it does.
    if (end !== undefined && s.runKept()?.end === undefined) {
      this.pastNow = withoutRun(calledNow(storedPast(this.deps.storage, this.game.ns) ?? this.pastNow, this.game.renamed), end);
      writePast(this.deps.storage, this.game.ns, this.pastNow);
    }
    then();
    this.back = true;
    this.peeked = null;
    if (this.wayOpen !== null) this.wayOpen = { ...this.wayOpen, ...this.listed(s) };
    // A replay that still runs ends here, and the page hears of it with the rest. Regression (2026-12-24): told of it before the
    // jump was counted, the page took UNDO just after the map had come for a step from the map on, and turned it away so.
    this.untold(() => this.replayer.reset(s.view()));
    this.inertUntil = 0;
    this.show(s.obs());
    // Nothing changed by a step of the game just now: numbers stand (ui/count.ts).
    this.changedAt = -Infinity;
    this.status = null;
    this.announce = [says];
    this.keptOn = this.stood.get(s.obs() as object)?.keptOn ?? null;
    this.local = this.localAt(s.obs(), s.stretch() === stretch);
    this.saveKept();
    const other = s.stretch() !== stretch || this.pageOf(s) !== page;
    if (other) {
      this.jumps++;
      this.fx.clear();
    }
    const draw = () => this.emit();
    if (other || this.deps.undone === undefined) draw();
    else this.deps.undone(draw, turn);
    return true;
  }

  /**
   * The slice's local state for a moment one goes back to: as it was left there, else as it is now where `same` fight or
   * stop, else none. What was held as the step was taken (the card it played) is not in the player's hand again. Regression
   * (a player's look, 2026-12-22): a card played by a click and taken back stood picked up, and the next click played it again.
   */
  private localAt(obs: ObsOf<G>, same: boolean): LocalOf<G> {
    const { slice } = this.game;
    const held = this.stood.get(obs as object)?.local ?? (same ? this.local : slice.init());
    const free = this.withDevice(slice.cancel?.(held) ?? held);
    return slice.onSettle?.(obs, free) ?? free;
  }

  /** The page on the glass now, by its name; null off a run. */
  private pageStands(): string | null {
    const { model, shell } = this.snap;
    return shell.screen === "game" ? pageName(this.game.views.route(model, shell)) : null;
  }

  /** The page the run stands on now, by its name: from one part of a reward to the one before it is to another page too. */
  private pageOf(s: Session<G>): string {
    const { engine, slice, views } = this.game, shell = this.shellState();
    return pageName(views.route(slice.model({ obs: s.obs(), shown: s.obs(), view: s.view(), legal: engine.legal(s.obs()), local: this.local, shell, profile: this.profileNow() }), shell));
  }

  openDrawer(name: string | null): void {
    if (name === null || this.drawer === name) this.shutDrawer();
    else {
      this.look(`drawer:${name}`);
      const over = this.game.views.corner !== undefined && this.signs.has(name);
      if (!over) this.beneath = null;
      else if (this.drawer !== null && !this.signs.has(this.drawer)) this.beneath = this.drawer;
      this.drawer = name;
    }
    this.emit();
  }

  /**
   * The page stands as it was once the map is shut (app/corner.ts, the owner's words), the pile open on it too.
   * Regression (2026-12-24, walked): the map opened over the discard pile and shut, the pile was gone.
   */
  private shutDrawer(): void {
    this.drawer = this.beneath;
    this.beneath = null;
  }

  /** The page of a run he kept, over whatever is on screen (kept/Layer.tsx); null shuts it. */
  openKept(runId: string | null): void {
    this.beneath = null;
    this.drawer = runId === null ? null : keptDrawer(runId);
    this.emit();
  }

  /** The scene the page's stage stands now (app/App.tsx), for what flies to a figure of it; null with none. */
  scene: StageScene | null = null;

  /** The stage's word on who stands in their place; null when it goes. */
  setPresent(ids: readonly FigureId[] | null): void {
    const next = ids === null ? null : new Set(ids);
    const same = next === null ? this.present === null : this.present !== null && next.size === this.present.size && [...next].every((x) => this.present!.has(x));
    if (same) return;
    this.present = next;
    const now = this.deps.clock.now();
    for (const id of [...this.stoodAt.keys()]) if (next?.has(id) !== true) this.stoodAt.delete(id);
    for (const id of next ?? []) if (!this.stoodAt.has(id)) this.stoodAt.set(id, now);
    this.emit();
  }

  /** The stage's word on who is on their way from one place in the fight to another. */
  setAlong(ids: ReadonlySet<FigureId>): void {
    if (ids.size === this.along.size && [...ids].every((x) => this.along.has(x))) return;
    this.along = ids;
    this.emit();
  }

  /** Who the stage says is on their way there (ui/presence.ts `AlongContext`). */
  stageAlong(): ReadonlySet<FigureId> {
    return this.along;
  }

  /** Who the stage says stands in their place, or null with no stage drawing. */
  stagePresent(): ReadonlySet<FigureId> | null {
    return this.present;
  }

  setStatus(line: string | null): void {
    this.status = line;
    this.emit();
  }

  setSettings(patch: Partial<Settings>): void {
    this.settings = parseSettings({ ...this.settings, ...patch });
    if (patch.record !== undefined) {
      this.deps.runlog?.setEnabled(this.settings.record);
      // Off, nothing more of the run is sent, though it be switched on again (session.ts).
      if (!this.settings.record) this.session?.stayHome();
    }
    this.replayer.setSpeed(this.settings.speed);
    writeSettings(this.deps.storage, this.game.ns, this.settings);
    this.emit();
  }

  resetSettings(): void {
    this.setSettings(DEFAULT_SETTINGS);
  }

  // -------------------------------------------------------------------------
  // Starting and leaving

  /** The tuning a run may play by this name, a deal's among them; null for a name the game has none by. */
  private knownVariant(name: string | null | undefined): string | null {
    return name == null ? null : (this.game.engine.variants.find((v) => v.name === name)?.name ?? this.dealNamed(name)?.tuning ?? null);
  }

  /** The deal a run plays by its tuning's name, or null for a run with none. */
  dealNamed(tuning: string | null): Deal | null {
    return (tuning !== null && this.game.engine.deals?.list.find((d) => d.tuning === tuning)) || null;
  }

  /** The deal the current run plays, or null. */
  deal(): Deal | null {
    return this.dealNamed(this.session?.variant() ?? null);
  }

  /** The tuning a run with no deal plays: the new-run page's choice. */
  withoutDeal(difficulty: Difficulty = "hard"): string | null {
    return this.grown(difficulty) ?? this.oldChoice();
  }

  /** The tuning a run plays in a game that is harder by its wins on Hard (game.ts `harder`): the level he stands at, and the game as it is on Regular. Null in any other, and where the page names one. */
  private grown(difficulty: Difficulty): string | null {
    if (this.pageVariant !== null || this.game.harder === undefined) return null;
    return this.knownVariant((difficulty === "hard" ? this.hard()?.rules.at(-1)?.variant : undefined) ?? this.defaultVariant());
  }

  /** How he stands with the rules that his wins on Hard have opened (session/harder.ts); null where none is, and where the page's address names a tuning. */
  hard(): HardNow | null {
    if (this.pageVariant !== null || this.game.harder === undefined) return null;
    let kept: string | null = null;
    try {
      kept = this.deps.storage?.getItem(storageKey(this.game.ns, KEY.level)) ?? null;
    } catch {
      // Nothing kept: he stands at the last one.
    }
    return hardNow(this.game.harder, this.pastNow.streaks.hard.wins, levelKept(kept));
  }

  /** He goes down to fewer of them, or up again: this device keeps it. */
  stepHard(by: -1 | 1): void {
    const now = this.hard();
    if (now === null) return;
    this.keepLevel({ at: Math.max(0, Math.min(now.open, now.at + by)), open: now.open, fresh: false });
    this.emit();
  }

  private keepLevel(level: LevelKept): void {
    try {
      this.deps.storage?.setItem(storageKey(this.game.ns, KEY.level), JSON.stringify(level));
    } catch {
      // No room for it: he stands at the last one.
    }
  }

  /** How many of the rules a run under this tuning has. */
  levelOf(variant: string | null): number {
    return (this.game.harder ?? []).findIndex((r) => r.variant === variant) + 1;
  }

  private levelIn(variant: string | null): { readonly level?: number } {
    const level = this.levelOf(variant);
    return level === 0 ? {} : { level };
  }

  /** The rules the run on the page began with, and what that is called; null for a run with none. */
  runLevel(): { readonly name: string; readonly rules: readonly HardRule[] } | null {
    const level = this.levelOf(this.session?.variant() ?? null);
    return level === 0 ? null : { name: levelName("hard", level), rules: this.game.harder!.slice(0, level) };
  }

  /** Where a run stands, and that it is on Hard, by its level's name: "Act 2, 41 health, Hard +2". */
  private withLevel(at: string | null, difficulty: Difficulty, variant: string | null): string | null {
    if (difficulty !== "hard") return at;
    const level = levelName("hard", this.levelOf(variant));
    return at === null ? level : at.endsWith(".") ? `${at} ${level}.` : `${at}, ${level}`;
  }

  private oldChoice(): string | null {
    return this.dealNamed(this.variantChoice) === null ? this.variantChoice : this.defaultVariant();
  }

  /**
   * The game's deals as the player stands with them: those laid out for a run on Hard now, the one of them that the run
   * just lost laid out, and every one of them on the wall. Null for a game with none.
   */
  dealsNow(): { readonly offered: readonly Deal[]; readonly fresh: Deal | null; readonly wall: readonly DealMark[] } | null {
    const { deals } = this.game.engine;
    if (deals === undefined) return null;
    const profile = this.dealsOpen === "lost" && this.session !== null ? this.session.firstLost() : this.dealsOpen === true ? deals.opened(this.profileNow()) : this.profileNow();
    return { offered: deals.offered(profile), fresh: deals.fresh?.(profile) ?? null, wall: deals.wall(profile) };
  }

  /**
   * The pages drawn as for a player who has won on Hard and plays there (true), or for one whose first deal the lost run
   * on the page laid out ("lost"), or again as the profile says (false): what a frame's tags ask (page.ts `dealsDrawn`).
   */
  openDeals(on: boolean | "lost"): void {
    if (this.dealsOpen === on) return;
    this.dealsOpen = on;
    this.emit();
  }

  private defaultVariant(): string | null {
    return this.game.engine.variants.find((v) => v.isDefault)?.name ?? null;
  }

  /** The variant a new run plays: the one the page's address names, else the game's default (null with none). A new-run page of the game's own opens on the saved run's before that. */
  private firstChoice(): string | null {
    if (this.pageVariant !== null) return this.pageVariant;
    if (this.game.views.newRun === undefined) return this.defaultVariant();
    // A saved run's deal was taken for that run alone.
    const saved = this.knownVariant(this.slot.env?.variant);
    return (this.dealNamed(saved) === null ? saved : null) ?? this.defaultVariant();
  }

  /** The slot as the title reads it. A run of another variant than the page names is kept in the slot and not offered. */
  private readSave(): SaveRead<G> {
    const engine = this.game.engine;
    const { storage } = this.deps;
    if (storage === null) return { view: { kind: "none" }, profile: null, env: null };
    const expect = expectOf(this.game, this.deps.by);
    const o = readSlot<G>(storage, expect);
    const over = (env: Envelope<G>): boolean => this.isOver(env.state) && env.won !== true;
    // No run here to go on with: one that was set aside may be this build's to open.
    if ((o.kind !== "ok" || over(o.envelope)) && bringBack<G>(storage, expect, (env) => !over(env), o.kind === "ok" ? o.envelope.profile : o.kind === "stale" ? o.profile : null)) return this.readSave();
    if (o.kind === "none") return { view: { kind: "none" }, profile: null, env: null };
    if (o.kind === "stale") return { view: { kind: "stale", why: o.why, said: o.said }, profile: o.profile, env: null };
    const env = o.envelope;
    if (this.pageVariant !== null && this.dealNamed(env.variant) === null && (env.variant ?? this.defaultVariant()) !== this.pageVariant) {
      const title = engine.variants.find((v) => v.name === env.variant)?.title ?? env.variant ?? "the default";
      return { view: { kind: "stale", why: `the save plays ${title}`, said: SAVE_REFUSED.plays(title) }, profile: env.profile, env: null };
    }
    // A run that has ended is not offered: CONTINUE would open its last page, whose only control goes back to the
    // title (ask T7-title-pages). Its profile is kept for the next run. A won run is offered still: its ending is
    // pictures and a summary, and CONTINUE opens them where the player was (ask G2-won-reload).
    // So is a run lost in a fight the game can look back at, whose ending is where he asks why, one he can go back into, and
    // one that was recorded, whose ending is where he keeps it (the owner, 2026-12-24). The title before the script has the same rule (early.ts `keptNow`).
    const lost = over(env) && ((this.game.lookback !== undefined && env.fights?.now?.lost === true) || env.undo !== null || env.rec !== null);
    if (over(env) && !lost) return { view: { kind: "none" }, profile: env.profile, env: null };
    const at = env.won === true || lost ? null : this.withLevel(this.standsAt(env.state), env.run?.difficulty ?? "regular", env.variant);
    return { view: { kind: "ok", variant: env.variant, ...(at === null ? {} : { at }), ...(env.won === true ? { won: true } : {}), ...(lost ? { lost: true } : {}) }, profile: env.profile, env };
  }

  /** Whether a saved run has ended: nothing is legal in it. */
  private isOver(state: G["state"]): boolean {
    try {
      return this.game.engine.legal(seenIn(this.game.engine, state)).length === 0;
    } catch {
      return false;
    }
  }

  /** The profile a new run starts from: a finished run's on its session, else the slot's read again by the engine. */
  private profileNow(): ProfileOf<G> {
    const { deals } = this.game.engine;
    const p = this.session !== null && this.session.mode === "run" ? this.session.profile : this.slotProfile();
    // A player who won on Hard before profiles kept it is offered deals at once: his count has the runs an older build stored too (past.ts `pastFromIndex`).
    return deals !== undefined && this.pastNow.streaks.hard.wins > 0 ? deals.opened(p) : p;
  }

  /** The slot's profile, read again by the engine: fresh with none, and beside a save it refuses, what `refused` makes of it. */
  private slotProfile(): ProfileOf<G> {
    const { profiles } = this.game.engine;
    if (this.slot.profile === null) return profiles.fresh;
    const kept = profiles.parse(this.slot.profile);
    return this.slot.view.kind === "stale" ? (profiles.refused?.(kept) ?? kept) : kept;
  }

  private keptNow(): unknown {
    return this.game.slice.kept?.write(this.local) ?? null;
  }

  /** The slice changed what a reload keeps: the save is written again (a run's only). */
  private saveKept(): void {
    if (this.game.slice.kept !== undefined) this.session?.save();
  }

  /** What takes back the new run he asked for, while the page finds out whether a newer build stands there to begin it on; null with none asked for. */
  private takeBack: (() => void) | null = null;

  /** Whether the title and the new-run page are only gone through: the run he asked for before the script stood is about to begin (main.tsx). No stage is built for them, so its canvas does not come before what the run opens with. */
  passing = false;
  /**
   * The page he is on is the one he stays on, unless the run he asked for begins within a few pictures of it (`next`): a game
   * may hold its button down itself before it does. Regression (2026-12-24): one did, so the title before the script went with
   * its button half filled, and the story came seconds later by a turn of its own.
   */
  stay(next: (then: () => void) => void = (then) => then(), pictures = 3): void {
    if (!this.passing || this.atWork()) return;
    if (pictures > 0) return next(() => this.stay(next, pictures - 1));
    this.passing = false;
    this.emit();
  }

  /** Begins the run he asked for, on the newest build (StoreDeps.newest). */
  private beginRun(run: NextRun): void {
    let begun = false;
    const here = () => {
      begun = true;
      this.takeBack = null;
      this.newRun(run.difficulty, { variant: run.variant, intro: !run.again });
    };
    this.takeBack?.();
    if (this.deps.newest === undefined) return here();
    const stop = this.deps.newest(run, here);
    if (!begun)
      this.takeBack = () => {
        this.takeBack = null;
        this.passing = false;
        stop();
      };
  }

  /** Whether a press is still at its work: the run it asked for is on its way, or the page it was made on is on its way out. Until then its control stays down (ui/pressed.ts). */
  atWork(): boolean {
    return this.takeBack !== null || this.leftWith !== null || this.turning === "goes";
  }

  /**
   * The next run as it opens on a difficulty, for the last page of this one to show who is in it. Its seed is drawn by whoever asks first and
   * kept until that run begins, over a reload too: the run he starts, by whatever button, is the one he was shown.
   */
  nextRun(difficulty: Difficulty = this.last): ObsOf<G> {
    const { engine, ns } = this.game, seed = readSeed(this.deps.storage, ns) ?? this.seedNext ?? this.deps.randomSeed() >>> 0;
    this.seedNext = seed;
    writeSeed(this.deps.storage, ns, seed);
    return seenIn(engine, engine.newRun({ seed, difficulty, variant: this.withoutDeal(difficulty) }, this.profileNow()));
  }

  /** The seed for a run that begins now: the one drawn for it, which no later run has. */
  private takeSeed(): number {
    const { ns } = this.game, seed = readSeed(this.deps.storage, ns) ?? this.seedNext ?? this.deps.randomSeed();
    this.seedNext = null;
    writeSeed(this.deps.storage, ns, null);
    return seed;
  }

  /**
   * A new run under `opts.variant`, else the new-run page's choice. A run started under another variant than the
   * page's address names moves the address with it, so a reload loads it; a deal is one run's, and moves neither the
   * address nor the page's choice. `intro` false: no introduction (the ending's AGAIN).
   */
  newRun(difficulty: Difficulty, opts: { readonly seed?: number; readonly mode?: "run" | "fixture"; readonly variant?: string | null; readonly intro?: boolean } = {}): void {
    const mode = opts.mode ?? "run";
    this.passing = false;
    this.lift();
    const asked = this.knownVariant(opts.variant), variant = (this.dealNamed(asked) === null && mode === "run" ? this.grown(difficulty) : null) ?? asked ?? this.variantChoice;
    const gone = mode === "run" ? this.leaving() : null;
    const profile = gone?.left(this.profileNow()) ?? this.profileNow();
    if (gone?.counts === true) this.remember({ won: false, difficulty: gone.difficulty, where: this.said(gone.obs, null).where, by: null, left: true, ...this.levelIn(gone.variant) });
    // A run left for a new one is abandoned, and its record kept (BRIEF 5.13).
    if (mode === "run" && this.session?.mode === "run") this.session.abandon();
    const run = mode === "run", level = run && difficulty === "hard" ? this.hard() : null;
    // The rule that has just been opened is new until a run is begun with it.
    if (level !== null) this.keepLevel({ at: level.at, open: level.open, fresh: false });
    const setup = { seed: (opts.seed ?? (run ? this.takeSeed() : this.deps.randomSeed())) >>> 0, difficulty, variant };
    const session = Session.newRun(
      this.game,
      setup,
      { mode, store: run ? this.deps.storage : null, profile, runlog: run ? (this.deps.runlog ?? null) : null, client: this.deps.clientInfo?.() ?? null, kept: () => this.keptNow(), at: (obs) => this.withLevel(standsAt(this.game, obs), difficulty, variant), place: this.stop, by: this.deps.by, model: () => this.snap.model },
    );
    if (run) {
      this.slot = { view: { kind: "none" }, profile: session.profile, env: null };
      this.last = difficulty;
      writeLast(this.deps.storage, this.game.ns, difficulty);
      if (this.dealNamed(variant) === null) {
        this.variantChoice = variant;
        if (variant !== null && this.pageVariant !== null && variant !== this.pageVariant) {
          this.pageVariant = variant;
          this.deps.onVariant?.(variant);
        }
      }
    }
    const { begins } = this.game.engine;
    this.opens = begins === undefined ? null : { session, begins: () => begins(setup, profile) };
    const intro = run && opts.intro !== false && this.game.words.intro !== undefined && !this.told();
    this.asOne(() => {
      // Under the introduction nobody would see them come.
      this.begin(session, this.game.slice.init(), intro ? {} : { opens: this.comesIn(session) });
      // A new run opens with the game's introduction, when it has one (L109), until a run is behind him: from then on he
      // reads it when he asks for it (`story`). It stood before every run, between him and his first card (2026-12-23).
      if (intro) this.openIntro();
    });
  }

  /** Whether a run of his here has ended or was left, so that he has had the introduction. */
  private told(): boolean {
    return this.pastNow.last.length > 0;
  }

  /** Whether the introduction is offered to read, since the next run does not open with it by itself (ui/settings.ts; on a new-run page ui/RunBar.tsx `PageRules`). */
  get story(): boolean {
    return this.game.words.intro !== undefined && this.told();
  }

  /**
   * The pictures of the introduction he sees next, by their keys, nearest first: of one that stands there those after the
   * screen it is on, and on a title with no run to go on with, whose next run opens with it, all of them.
   */
  get storyNext(): readonly string[] {
    const intro = this.intro ?? (this.screen === "game" || this.slot.view.kind === "ok" || this.told() ? undefined : this.game.words.intro);
    return intro === undefined ? [] : introScreens(intro).slice(this.intro === null ? 0 : this.introAt + 1).flatMap((s) => s.picture ?? []);
  }

  /**
   * Draws the run's introduction over the page (a new run, somebody who asks for the story before one, or a frame tagged
   * `intro`), at its screen `at` (from 0, held to the screens it has); nothing for a game with none. Read before a run, what
   * the story has shown since follows it (GameClient.storySince).
   */
  openIntro(at = 0, had = false): void {
    const first = this.game.words.intro;
    if (first === undefined) return;
    const since = this.screen !== "game" ? (this.game.storySince?.(this.modelNow()) ?? []) : [];
    const intro: Intro = first.screens === undefined || since.length === 0 ? first : { ...first, screens: [...first.screens, ...since] };
    this.intro = this.introduced = intro;
    this.introAt = Math.max(0, Math.min(introScreens(intro).length - 1, Math.floor(at)));
    this.introHad = had ? this.introAt : null;
    this.emit();
  }

  /** The press that goes on: the next screen of the introduction, or past its last into the run. */
  introOn(): void {
    if (this.intro === null) return;
    if (this.introAt < introScreens(this.intro).length - 1) {
      this.introAt++;
      this.emit();
    } else this.closeIntro();
  }

  /** Closes the run's introduction, whatever screen is drawn: the press that skips the rest, and Escape. */
  closeIntro(): void {
    if (this.intro === null) return;
    this.intro = null;
    this.introAt = 0;
    // Read before a run, it leads back there.
    const { session } = this, opens = this.screen !== "game" || session === null ? undefined : this.comesIn(session);
    if (session === null || opens === undefined) this.emit();
    else this.asOne(() => this.begin(session, this.local, { opens }));
  }

  /** How the run nobody has seen yet comes to its first fight; undefined where it stands there: a run gone on with, or motion off. */
  private openingOf(session: Session<G>): Opening<G> | undefined {
    return this.opens?.session === session && levelOf(this.settings.motion) !== "off" ? this.opens.begins() : undefined;
  }

  /** The same, for a page that shows it every time (`GameClient.comesIn`). */
  private comesIn(session: Session<G>): Opening<G> | undefined {
    return this.game.comesIn === true ? this.openingOf(session) : undefined;
  }

  // -------------------------------------------------------------------------
  // The Tutorial (2026-12-24, the owner: "as well as a tutorial that you can click on"). It opens by a press and never by
  // itself, a run waits under it as it stands, and it can be left at every moment.

  /** How the game's Tutorial is played (game.ts `lessonOf`); null for a game with none. */
  get tutorial(): ReturnType<typeof lessonOf> {
    return lessonOf(this.game);
  }

  /** The Tutorial on the page, by its kind; null outside one. */
  inTutorial(): ReturnType<typeof lessonOf> {
    return this.board !== null ? "boards" : this.coached !== null ? "coached" : this.under === null ? null : this.guides ? "guided" : "lesson";
  }

  /** Opens it over the page, whatever that is. False for a game with none. */
  openTutorial(): boolean {
    switch (this.tutorial) {
      case "boards":
        return this.openBoards();
      case "coached":
        return this.openCoached(), true;
      case "lesson":
        return playLesson(this as unknown as Store<GameShape>), true;
      case "guided":
        return this.openGuided(), true;
      case null:
        return false;
    }
  }

  /** Out of it, wherever it is: his run as it stood, or the title. False outside one. */
  leaveTutorial(): boolean {
    switch (this.inTutorial()) {
      case "boards":
        return this.leaveBoards(), true;
      case "coached":
        return this.endCoached(), true;
      case "lesson":
        return this.saying?.buttons.find((b) => b.is === "skip")?.go(), this.lift(), true;
      case "guided":
        return this.lift(), true;
      case null:
        return false;
    }
  }

  /** This browser has had the Tutorial, or left it: from now on it is not what the title lights. */
  private hadTutorial(): void {
    try {
      this.deps.storage?.setItem(storageKey(this.game.ns, KEY.lesson), "1");
    } catch {
      // A store that refuses: the title lights it again.
    }
  }

  /** Whether the fight that is laid is the Tutorial's (game.ts `GameClient.guided`). */
  private guides = false;

  /** Lays the Tutorial's one fight on the page. It ends with that fight: the page keeps its last board until it is left. */
  private openGuided(): void {
    const { guided } = this.game;
    this.hadTutorial();
    this.asOne(() => {
      this.tutorialOn(guided?.begins?.() ?? this.firstFight());
      if (guided?.msg !== undefined) this.send({ kind: "local", msg: guided.msg });
    });
  }

  /** The Tutorial at another position of its own, for one that has several (game.ts `guided.own`): what waits under it waits on. */
  tutorialOn(state: G["state"]): void {
    this.lay(state, () => true, (obs) => this.isFight(obs, null));
    this.guides = true;
  }

  /** Whether the Tutorial's fight is over, and its last board stands. */
  guidedOver(): boolean {
    const obs = this.guides ? (this.session?.obs() ?? null) : null;
    return obs !== null && !this.replayer.busy() && this.offBoard(obs);
  }

  /** The first fight of a run on Regular, by a seed that never changes: the first way on is taken until one stands. */
  private firstFight(): G["state"] {
    const { engine } = this.game;
    let state = engine.newRun({ seed: TUTORIAL_SEED, difficulty: "regular", variant: this.defaultVariant() }, engine.profiles.fresh);
    for (let i = 0; i < TUTORIAL_STEPS; i++) {
      const obs = seenIn(engine, state);
      if (this.isFight(obs, state)) return state;
      const next = engine.legal(obs)[0];
      const r = next === undefined ? null : engine.step(state, next.key);
      if (r?.ok !== true) break;
      state = r.state;
    }
    throw new Error(`${this.game.ns}: no fight within ${TUTORIAL_STEPS} steps of a run, for its Tutorial to begin in (GameClient.guided.begins)`);
  }

  // The Tutorial as small boards (game.ts `LessonBoard`; app/Boards.tsx draws it)

  private boards(): NonNullable<GameClient<G>["boards"]> {
    return this.game.boards ?? [];
  }

  /** Whether the lesson's board was tried and its next one waits on the replay of that. */
  private tried(): boolean {
    return this.board !== null && this.board.came !== null;
  }

  /** Opens the lesson at a step, over a run (which waits in its slot as it stands) or from the title; false for a game with none. */
  openBoards(at = 0): boolean {
    if (this.boards()[at] === undefined) return false;
    this.hadTutorial();
    this.openBoard({ at, of: this.boards().length, wrong: 0 }, this.board?.back ?? (this.session?.mode === "run" ? "run" : "title"));
    return true;
  }

  private openBoard(now: BoardsNow, back: OnBoards["back"]): void {
    const start = this.game.engine.starts?.[this.boards()[now.at]!.start];
    if (start === undefined) throw new Error(`the lesson's board ${this.boards()[now.at]!.start} is none of the engine's starts`);
    const session = Session.fixture(this.game, start(this.deps.randomSeed() >>> 0), this.profileNow(), this.stop);
    this.asOne(() => this.begin(session, this.game.slice.init(), { board: { now, came: null, back } }));
  }

  /**
   * What the step asked for is seen done `after` ms from now: its mark fills, stands, and the next board opens. Regression
   * (played by mouse, 2026-12-24): a board waited till Wren had walked home and its pay was told, and past the last one the
   * title stood there with no mark ever full.
   */
  private marks(after: number | null): void {
    if (after === null || this.board === null) return;
    const { clock } = this.deps, { session } = this, pace = speedFactor[this.settings.speed], from = clock.now();
    this.board = { ...this.board, fills: true };
    clock.loop(() => {
      if (this.board === null || this.session !== session) return false;
      const gone = clock.now() - from;
      if (gone >= (after + MARK_STANDS) * pace) return this.boardsOn(), false;
      if (gone >= after * pace && this.board.now.done !== true) {
        this.board = { ...this.board, now: { ...this.board.now, done: true } };
        this.emit();
      }
      return true;
    });
  }

  /** After a try: the next board, the same one again where it went wrong, and past the last one where he came from. */
  private boardsOn(): void {
    const l = this.board;
    if (l === null || l.came === null) return;
    // What the try taught is kept before its board goes: at Instant no page is drawn between the two.
    this.writeDevice();
    // The replay's end, which `begin` calls for, finds the try read already.
    this.board = { now: l.now, came: null, back: l.back };
    const { at, of, wrong } = l.now;
    if (l.came === false) this.openBoard({ at, of, wrong: wrong + 1 }, l.back);
    else if (at + 1 < of) this.openBoard({ at: at + 1, of, wrong: 0 }, l.back);
    else this.leaveBoards();
  }

  /** Ends the lesson, at its last step or by SKIP: on to the run it opened over, or to the title. */
  leaveBoards(): void {
    const l = this.board;
    if (l === null) return;
    this.board = null;
    this.asOne(() => {
      this.toTitle();
      if (l.back === "run") this.continueRun();
    });
  }

  // The Tutorial on the fight page (game.ts `Coached`; wiki/Coached.tsx draws it and says when a step is done)

  /** Opens the lesson at its first step, over the run on the page or from the title. */
  openCoached(): void {
    const steps = this.game.coached?.steps ?? [];
    const begins = steps[0]?.begins;
    if (begins === undefined || this.coached !== null) return;
    const s = this.session;
    const run = s !== null && s.mode === "run" ? { session: s, local: this.local } : null;
    // Its foes come in and its cards are dealt, as in every fight (as asked, 2026-12-25); at motion off they stand there.
    const opens = levelOf(this.settings.motion) === "off" ? undefined : steps[0]?.comes?.();
    const clears = run !== null && this.pageNow() === "fight";
    if (clears && opens !== undefined) this.fx.handDrops(CLEARS.offMs);
    this.asOne(() => {
      this.hadTutorial();
      this.coachedOn({ at: 0, wrong: 0, began: Session.fixture(this.game, begins(), this.profileNow(), this.stop), run }, { opens, clears });
    });
  }

  /** The lesson at a step's beginning: a copy of it is played, so the step can begin again. */
  private coachedOn(to: NonNullable<Store<G>["coached"]>, comes: { readonly opens?: Opening<G> | undefined; readonly clears?: boolean } = {}): void {
    this.begin(to.began.copy(), this.game.slice.init(), { coached: to, ...comes });
  }

  /** The step is done: the next one, from where he stands if it `serves`, or from the position it `begins` on; after the last, out of it. */
  coachedNext(serves: boolean): void {
    const { coached, session } = this;
    if (coached === null || session === null) return;
    const steps = this.game.coached!.steps;
    const next = steps[coached.at + 1];
    if (next === undefined && this.game.coached!.end === undefined) return this.endCoached();
    if (!serves && next?.begins !== undefined) return this.coachedOn({ ...coached, at: coached.at + 1, wrong: 0, began: Session.fixture(this.game, next.begins(), session.profile, this.stop) });
    this.coached = { ...coached, at: coached.at + 1, wrong: 0, began: session.copy() };
    this.emit();
  }

  /** The last step is done, and what the lesson ends on (`Coached.end`) stands over the page. */
  coachedOver(): boolean {
    return this.coached !== null && this.coached.at >= this.game.coached!.steps.length;
  }

  /** The step can no longer be done: back to where it began. */
  coachedBack(): void {
    if (this.coached !== null) this.coachedOn({ ...this.coached, wrong: this.coached.wrong + 1 });
  }

  /** Where the step on the page began. */
  coachedFrom(): ObsOf<G> | null {
    return this.coached?.began.obs() ?? null;
  }

  /** Out of the lesson, done or skipped: his run as it stood, or the title. */
  endCoached(): void {
    if (this.coached === null) return;
    const { run } = this.coached;
    if (run === null) return this.toTitle();
    // A first fight nobody has seen begins now, and its foes and cards come in: at motion off they stand there.
    const opens = this.openingOf(run.session);
    if (opens !== undefined) this.fx.handDrops(CLEARS.offMs);
    this.asOne(() => this.begin(run.session, run.local, { opens, clears: true }));
  }

  /** The lesson's things leave the stage, and his first fight has yet to come in (stage/driver.ts `place`). */
  clears(): boolean {
    return this.clearing;
  }

  /** The run was taken up where he left it, and nothing has been done in it since: whoever is on the page has been there all along (game.ts `StageProps.stands`). */
  takenUp(): boolean {
    return this.resumed && this.lastCommitted === null;
  }

  continueRun(): boolean {
    const env = this.slot.env;
    if (env === null) return false;
    const kept = env.kept === null ? null : (this.game.slice.kept?.read(env.kept) ?? null);
    this.begin(Session.resume(this.game, env, { store: this.deps.storage, runlog: this.deps.runlog ?? null, kept: () => this.keptNow(), at: (obs) => this.withLevel(standsAt(this.game, obs), env.run?.difficulty ?? "regular", env.variant), place: this.stop, by: this.deps.by, model: () => this.snap.model }), kept ?? this.game.slice.init(), { resumed: true });
    this.recallSoon(this.session!);
    return true;
  }

  /** What a save's way back leaves to be stepped again is, a little at a time while the page has nothing else to do. */
  private recallSoon(s: Session<G>): void {
    const soon = (go: () => void): void => void (typeof requestIdleCallback === "function" ? requestIdleCallback(go) : setTimeout(go, 20));
    const go = (): void => {
      if (this.session !== s) return;
      const depth = s.undoDepth(), until = performance.now() + RECALL_MS;
      const all = s.recall(() => performance.now() < until);
      if (s.undoDepth() !== depth) this.emit();
      if (!all) soon(go);
    };
    soon(go);
  }

  /** Opens one of the game's starts by its name (Engine.starts); false for a name the game has none by. */
  openStart(name: string): boolean {
    const starts = this.game.engine.starts ?? {};
    if (!Object.hasOwn(starts, name)) return false;
    const step = this.boards().findIndex((s) => s.start === name);
    if (step >= 0) return this.openBoards(step);
    this.begin(Session.fixture(this.game, starts[name]!(this.deps.randomSeed() >>> 0), this.profileNow(), this.stop), this.game.slice.init());
    this.nameStart(name);
    return true;
  }

  /** The start on the page, told to its address as it changes. */
  private nameStart(name: string | null): void {
    if (this.started === name) return;
    this.started = name;
    this.deps.onStart?.(name);
  }

  /** What waits under the first lesson, as it stood (`lay`), or null outside one. */
  private under: { readonly session: Session<G> | null; readonly local: LocalOf<G>; readonly last: Committed<G> | null } | null = null;
  /** Whether an observation is a board of the step that is laid (`lay`). */
  private boardStands: ((obs: ObsOf<G>) => boolean) | null = null;
  private saying: Said | null = null;

  /** What the first lesson's box says now (lesson/lesson.tsx), or null outside one. */
  lesson(): Said | null {
    return this.under === null ? null : this.saying;
  }

  /** A word of the lesson that lies on the page; one that comes after it was left goes nowhere. */
  say(said: Said): void {
    if (this.under === null) return;
    this.saying = said;
    this.emit();
  }

  /**
   * Lays a position of the first lesson on the page, with only these actions open. The run waits under it as it stands:
   * nothing of the lesson is saved, recorded or counted. `stands`: whether an observation is still a board of the lesson.
   * Where a step ends the fight, what comes next is not, and the page keeps the last board, with nothing open on it.
   */
  lay(state: G["state"], opens: (obs: ObsOf<G>, key: string) => boolean, stands: (obs: ObsOf<G>) => boolean = () => true): void {
    const under = this.under ?? { session: this.session, local: this.local, last: this.lastCommitted };
    const { engine } = this.game;
    const only: GameClient<G>["engine"] = Object.assign(Object.create(engine) as GameClient<G>["engine"], {
      legal: (obs: ObsOf<G>) => engine.legal(obs).filter(({ key }) => opens(obs, key)),
      step: ((s, key) => (opens(seenIn(engine, s), key) ? engine.step(s, key) : { ok: false, reason: NO_LONGER_POSSIBLE })) as typeof engine.step,
    });
    this.begin(Session.fixture({ ...this.game, engine: only }, state, this.profileNow(), this.stop), this.game.slice.init());
    this.under = under;
    this.boardStands = stands;
  }

  /** The lesson is over: the page has what waited under it again. */
  lift(): void {
    const { under } = this;
    if (under === null) return;
    if (under.session === null) return this.toTitle();
    const opens = this.comesIn(under.session);
    if (opens !== undefined) this.fx.handDrops(CLEARS.offMs);
    this.begin(under.session, under.local, { opens, clears: true });
    // What a run ended by stays on its ending.
    if (under.session.over() && under.last !== null) {
      this.lastCommitted = under.last;
      this.emit();
    }
  }

  /** Opens a state as a fixture (a frame's save, a test): nothing is written or recorded. */
  loadFixture(state: G["state"]): void {
    this.begin(Session.fixture(this.game, state, this.profileNow(), this.stop), this.game.slice.init());
  }

  /** `on`: the lesson's board, or step, that the session is; or how a run nobody has seen yet comes to where it stands, and whether a lesson's things leave the page first. */
  private begin(session: Session<G>, local: LocalOf<G>, on: { readonly board?: OnBoards; readonly coached?: NonNullable<Store<G>["coached"]>; readonly opens?: Opening<G> | undefined; readonly clears?: boolean; readonly resumed?: true } = {}): void {
    this.takeBack?.();
    if (this.replayer.busy()) this.replayer.finish();
    this.board = on.board ?? null;
    this.nameStart(null);
    this.under = null;
    this.guides = false;
    this.saying = null;
    this.session = session;
    this.coached = on.coached ?? null;
    this.sessions++;
    this.lastCommitted = null;
    this.resumed = on.resumed === true;
    this.keptOn = null;
    this.back = false;
    this.screen = "game";
    this.clearUi();
    const { engine } = this.game;
    const { opens } = on;
    this.show(session.obs());
    this.replayer.reset(opens === undefined ? session.view() : engine.present(opens.before));
    // The player can act on the session's first observation, with what this device keeps read in.
    const fresh = this.withDevice(local);
    this.local = this.game.slice.onSettle?.(session.obs(), fresh) ?? fresh;
    this.saveKept();
    this.clearing = opens !== undefined && on.clears === true;
    if (opens !== undefined) {
      const from = seenIn(engine, opens.before);
      this.lastKind = "other";
      this.replayer.play({ shown: engine.shown(opens.log, from, session.obs()), expected: session.view(), kind: "other", panels: [], before: from, rate: opens.rate ?? 1, ...(this.clearing ? { after: CLEARS.offMs + CLEARS.emptyMs } : {}) });
    }
    this.emit();
    if (opens === undefined) this.noteFight();
  }

  toTitle(): void {
    this.takeBack?.();
    this.board = null;
    this.clearing = false;
    if (this.replayer.busy()) this.replayer.finish();
    this.screen = "title";
    this.nameStart(null);
    this.under = null;
    this.guides = false;
    this.asked = null;
    this.session = null;
    this.coached = null;
    this.back = false;
    this.show(null);
    this.local = this.withDevice(this.game.slice.init());
    this.slot = this.readSave();
    this.pastNow = calledNow(storedPast(this.deps.storage, this.game.ns) ?? this.pastNow, this.game.renamed);
    this.clearUi();
    this.emit();
  }

  /** The last step the player took in this session, or null before one (the first fight's guide reads it: wiki/Tutorial.tsx). */
  lastStep(): Committed<G> | null {
    return this.lastCommitted;
  }

  /** The last step a press took, which none that went back or forward over the steps is (ui/click.ts `useStepsOnce`). */
  lastTaken(): object | null {
    return this.taken;
  }

  /** This device's store, or null for none (a fixture's, a test's): the first fight's guide keeps its flag in it. */
  deviceStore(): KeyValueStore | null {
    return this.deps.storage;
  }

  /** The session's mode ("run" or "fixture"), or null on the title. */
  sessionMode(): "run" | "fixture" | null {
    return this.session?.mode ?? null;
  }

  /** The variant the page plays (`?variant=`), or null for the default: the variant its scripted frames are of. */
  pageVariantName(): string | null {
    return this.pageVariant;
  }

  /** The difficulty the page between the title and a run was asked for (`openNewRun`), or null. */
  private asked: Difficulty | null = null;

  /** Turns to the page between the title and a run (`ShellState.screen`): for a game whose title begins its runs, the one its deals lie on, and with none laid out the title stands. */
  openNewRun(difficulty?: Difficulty): void {
    this.takeBack?.();
    // The page is about the run in the slot from here, not the start he came from.
    if (this.started !== null) this.toTitle();
    if (this.game.views.newRun === undefined && (this.dealsNow()?.offered.length ?? 0) === 0) return this.toTitle();
    this.screen = "newRun";
    this.asked = difficulty ?? null;
    this.variantChoice = this.firstChoice();
    this.emit();
  }

  private clearUi(): void {
    this.drawer = this.beneath = null;
    this.intro = null;
    this.introAt = 0;
    this.status = null;
    this.announce = [];
    this.inertUntil = 0;
  }
}

/** The input a view may send, as its props type it (game.ts `Send`): the store's `send` with its result dropped. */
export const sendOf =
  <G extends GameShape>(store: Store<G>) =>
  (input: Input<MsgOf<G>>): void =>
    void store.send(input);
