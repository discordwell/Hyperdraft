// The client's store: one object that wires the Session (the game), the
// Timeline (what the screen shows) and the client's own state (staging,
// selection, drawers), and the one path every press takes (SPEC §3.2, §6.10).
// React reads it through useSyncExternalStore; the stage and audio subscribe
// to the timeline's cues. No state library (SPEC §12).

import type { Action, ActNo, CardUid, Difficulty, EncounterView, EndTurnPlan, EnemyId, EventBlock, Game, GameState, IntentView, DealId, LogEntry, Observation, ScreenView, SentTo, StepKey, TuningName, View } from "@yard/core";
import { dealNamed, defaultTuning, knownVariant, parseSpendPayload, playerEvents, playerView, statusTableOf, takesMore, tuningOf } from "@yard/core";
import { toldDayOff, type JournalEntry } from "../session/journal.ts";
import type { CaseReceipt } from "../session/receipt.ts";
import type { NoteDay } from "../session/found.ts";
import { unread } from "../session/found.ts";
import type { Committed, Session, Stands } from "../session/session.ts";
import { NO_LONGER_POSSIBLE, Session as SessionClass } from "../session/session.ts";
import { firstKey } from "../session/first.ts";
import type { ClientProfile } from "../session/profile.ts";
import { ENEMY_PRESS, NEW_CLIENT_PROFILE } from "../session/profile.ts";
import type { Past, RunEnd } from "../session/past.ts";
import type { WayList } from "../session/lines.ts";
import { wayOf } from "../session/lines.ts";
import type { Eve } from "../session/eve.ts";
import type { Gone } from "../session/undo.ts";
import { firstPast, storedPast, whereSaid, withRun, withoutRun, writePast } from "../session/past.ts";
import type { EndedRun, Keeps } from "../session/kept.ts";
import { figureOf, keepsOf, keptDrawer, keptIn, keptRunOf } from "../session/kept.ts";
import type { KeyValueStore, Laid, SaveLoad, Settings } from "../session/save.ts";
import { DEFAULT_SETTINGS, profileOf, readSave, readSettings, slotEnvelope, writeSettings } from "../session/save.ts";
import type { Clock } from "../timeline/clock.ts";
import type { Delivered } from "../timeline/cue.ts";
import { CASE_NAME_MS, READ_MS_PER_WORD, beatTimings, wordsIn } from "../timeline/durations.ts";
import { Timeline, type Replay } from "../timeline/timeline.ts";
import type { PresentedStage } from "./stage.ts";
import { stageAtReplay, stageOf, stageOnEvent, stageSettled } from "./stage.ts";
import { newcomer } from "../assets/resolve.ts";
import type { CityDistrict, Told } from "@yard/content-noir";
import { INTRO_VERSION, noirStory } from "@yard/content-noir";
import type { RunLogBox } from "../session/runlog.ts";
import type { ClientInfo } from "@yard/protocol";
import type { NextRun } from "../../../../shell/src/app/newest.ts";
import { onLook } from "./looks.ts";
import type { Weight } from "../theme/weight.ts";
import { weightOf } from "../theme/weight.ts";
import { setText } from "../theme/text.ts";
import { motionLevel, systemReduced } from "../../stage/level.ts";
import { stageReach } from "../../stage/reach.ts";
import { firstDeal } from "./opening.ts";
import type { PageView } from "./hold.ts";
import { plainView } from "./hold.ts";
import { goesBack, paced } from "./pace.ts";
import type { Cutscene, CutsceneId, Seam, SeamPhase } from "./seam.ts";
import { endingScene, firstPhase, lastSeam, nextPhase, scenePictures, seamPlanOf, withoutSeen } from "./seam.ts";
import { cardName } from "../ui/card/words.ts";

export type ScreenKind = "title" | "encounter" | "board" | "reward" | "fence" | "study" | "room9" | "over";

export type DrawerKind = "deck" | "relics" | "casebook" | "log" | "notebook" | "draw" | "discard" | "exhausted" | "window" | "map" | "help" | "settings" | "credits" | `kept:${string}`;

export type Staging = { readonly spend: readonly CardUid[]; /** The step each card was put on by hand. */ readonly sent: SentTo };

/** END TURN's guards (SPEC §6.8): an end of turn that kills, and the first encounter's empty end of turn. */
export type EndGuard = "kills" | "ask";

/** An enemy the session has shown: its plate's words and its max HP, kept while it dies off the newest observation. */
/**
 * `enemy`: its kind, which the stage sizes its figure by once the newest observation no longer names it. `figure`: the
 * person a cast enemy is drawn as (art top-up 3: the Debtor as June Lacey or one of three yard men), fixed as it comes
 * in (resolve.ts `newcomer`), or null for its own kind's art. `coat`: how many in this fight wore that picture before him,
 * the beaten among them (stage/coats.ts). `floor`: how many lots of them had come into an emptied room before his
 * (layout/encounter.ts `enemyCentres`). `comes`: the replay that brings him in has not shown it yet.
 */
export type KnownEnemy = { readonly title: string; readonly name: string; readonly cast: string | null; readonly maxHp: number; readonly enemy: string; readonly figure: string | null; readonly coat: number; readonly floor: number; readonly comes?: true };


/** A card's reference is its held explanation (shared/ui/TipLayer.tsx), which every card face opens. */
export type InspectTarget =
  | { readonly kind: "enemy"; readonly uid: number }
  /** A figure of a wave still to come (encounter/model.ts `Extra`), by its key. */
  | { readonly kind: "waiting"; readonly key: string }
  | { readonly kind: "scene" }
  | { readonly kind: "step"; readonly key: string };

/**
 * A case's name over its fight's first frame for a moment, as the hand is dealt (BUILD-WORDS W3), for a case no lead
 * card named: each act's cold open, a boss, a street case walked to. A followed lead goes straight to its fight; there
 * is no case card.
 */
export type CaseName = { readonly name: string };

/**
 * An act's card (rule 186): its number alone, between the heal and the opening cutscene (Act 1's after the intro). No
 * act's name reads plainly cold (the words table cuts all three), so the card shows none (VOICE.md, the act card).
 */
export type ActCard = { readonly act: number };

/**
 * Where the player stands between cases (office-and-city.md §1.1): the close scene of what was just done, the walk home
 * across the map, the office, the map, a district, or the case file. Client state: the rules see only the actions taken
 * from these places.
 */
export type Hub =
  | { readonly at: "close" }
  | { readonly at: "walk" }
  /** The office; `calendar`: with its calendar held large. */
  | { readonly at: "office"; readonly calendar?: true }
  /** The map; with `lead`, that lead's card turned up over it (an arrival pressed in the office). */
  | { readonly at: "map"; readonly lead?: string }
  | { readonly at: "district"; readonly district: CityDistrict }
  | { readonly at: "file" };

/**
 * The run's opening (§1.2): the cold open frozen, Augie's line on black, then the four panels (`panel` 0 to 3) and after
 * the last of them Act 1's card (`act`, story v3 7.1: ACT ONE · ON ACCOUNT).
 */
export type Prologue = ({ readonly phase: "freeze" } | { readonly phase: "black" } | { readonly phase: "panel"; readonly panel: number } | { readonly phase: "act" }) & {
  /** Settings' PROLOGUE: the panels again over the run, which goes on where it was after them. */
  readonly replay?: true;
};

/** A wordless panel as a beat opens (core `beatOpened.panel`: the Ball's rupture, `panel.ball`), until the beat's turn plays. */
export type BeatPanel = { readonly panel: string; /** Until when in the running replay it stands. */ readonly till?: number };

/** Everything React draws from, rebuilt on every change. */
export type Snapshot = {
  readonly screen: ScreenKind;
  /** The newest observation; decisions read it as soon as step returns (§3.2 rule 3). */
  readonly obs: Observation | null;
  /**
   * The observation of the screen presented now: the newest, or during a replay the one the step started on, whose
   * screen stays up until a cut (§3.4). A run screen draws from it, so it never goes blank while a step that leaves
   * it replays. Regression (2026-12-03, VERIFY-client defect 10): the board, the reward and the end of a run drew
   * nothing for the length of the cue that left them, because the newest observation was already the next screen.
   */
  readonly shown: Observation | null;
  /** The presented View: every number that animates. */
  readonly view: View | null;
  /** The encounter whose names, steps and intents the encounter screen draws (the newest that is one). */
  readonly encounter: EncounterView | null;
  /** The presented encounter, kept as a still picture after encounterEnded until the cut (§4.2). */
  readonly stillEncounter: NonNullable<View["encounter"]> | null;
  /** Each actor's intent as presented, by "e<uid>" or "scene"; flips as `intent` cues land. */
  readonly intents: ReadonlyMap<string, IntentView | null>;
  /** The stage as presented (shared/app/stage.ts): its picture, people, waiting figures, tell and line move as their events land. */
  readonly stage: PresentedStage | null;
  /** Every enemy this session has shown, by uid (a dying one is gone from the newest observation). */
  readonly knownEnemies: ReadonlyMap<number, KnownEnemy>;
  readonly busy: boolean;
  readonly replayKind: "own" | "other" | null;
  /** The action whose events are on show, until they are told: what a page he leaves by it goes by. */
  readonly acting: Action | null;
  /** The 300 ms after a replay the player did not start, when commit buttons ignore presses (§6.10). */
  readonly inert: boolean;
  readonly caseName: CaseName | null;
  readonly actCard: ActCard | null;
  readonly beatPanel: BeatPanel | null;
  readonly resting: boolean;
  /**
   * The case today has of its own, by name, on the morning of a day that has one (the boss's, an act's late case): he is
   * at home, and the office's door goes to it (`Store.toDayCase`). Null at any other time.
   */
  readonly dayCase: string | null;
  readonly staging: Staging;
  /** END TURN's guard after its first press, for this staging and this observation only. */
  readonly endArmed: EndGuard | null;
  readonly selected: CardUid | null;
  /** The card being aimed (§6.2). */
  readonly aiming: CardUid | null;
  /** While aiming, the enemy pointed at or moved to with Left and Right; null means the first target. */
  readonly aimAt: number | null;
  /** The card being aimed is given to a man for what stops him, and not played: on a phone, where more than one would take it. */
  readonly aimStops: boolean;
  readonly drawer: DrawerKind | null;
  /** The Fence's REMOVE A CARD dialog and the card picked in it (SPEC §7.4). */
  readonly removal: { readonly pick: CardUid | null } | null;
  /** The key of what is picked up to be looked at, which a second press sends: a card at the desk (run/PickedUp.tsx), or what somebody at the office door has (run/hub/AtTheDoor.tsx). */
  readonly pickedUp: string | null;
  readonly inspect: InspectTarget | null;
  /** One line under the controls: "That is no longer possible.", "2 of 2 spends used." */
  readonly status: string | null;
  /** How often he has been refused something he asked for (`refuse`): each is seen and heard once (shared/ui/No.tsx, audio/pages.ts). */
  readonly noes: number;
  /** The newest narration lines, for the polite live region. */
  readonly announce: readonly string[];
  readonly mode: Session["mode"] | null;
  /** The run began at a start the address names (`openStart`): every way to begin another from its end leads there again (`askFor`), so its end offers only that. */
  readonly fromStart: boolean;
  /** The key a lesson marks as the next to press (session.ts `Guide`), or null. */
  readonly suggested: string | null;
  readonly undoDepth: number;
  /** What the next UNDO takes back, by name ("Kickflip bought"), or null. */
  readonly undoTakes: string | null;
  /** Why his last step stands where nothing goes back, or null. */
  readonly stands: Stands | null;
  /** He can open the way back as a list (REGULAR), and it is open. */
  readonly wayThere: boolean;
  readonly wayOpen: boolean;
  /** Whether he has done anything yet in the turn he is in. */
  readonly turnBegun: boolean;
  /** How often he has gone back a step: a page he comes to by that is heard as nothing (audio/pages.ts). */
  readonly wentBack: number;
  readonly settings: Settings;
  readonly save: SaveLoad;
  readonly saveError: string | null;
  readonly profile: ClientProfile;
  /** The runs this browser remembers (session/past.ts): the wins in a row on REGULAR and on HARD. */
  readonly past: Past;
  /** What the run on the page did to them, once it has ended. */
  readonly runEnd: RunEnd | null;
  readonly revision: number;
  /** The last step's player events (the board's day line reads its leadGone events). */
  readonly lastEvents: readonly EventBlock[];
  readonly journal: readonly JournalEntry[];
  readonly receipt: CaseReceipt | null;
  /** The run's seed, once the run is over (§7.8). */
  readonly seed: number | null;
  /** Counts the sessions this store has begun: a new run, a continue, a fixture. The stage starts afresh with each. */
  readonly session: number;
  /** Between cases: where the player stands (§1.1). */
  readonly hub: Hub;
  /** The lead whose card is turned up over the map: the case most likely next, whose people are fetched first. */
  readonly reading: string | null;
  /** How many of the office's passages the player has read today (§2: a click folds each back into the notebook). */
  readonly page: number;
  /** The newest day's telling (§11.4). */
  readonly told: Told | null;
  /** The picture the newest close scene stands on. */
  readonly toldPlace: string | null;
  /** The painted place of the fight just finished (Session.room). */
  readonly room: string | null;
  /** The run's opening, while it plays (§1.2), or null. */
  readonly prologue: Prologue | null;
  /** Augie tells the run's hook over its first case (`noirStory.opening`): the run began with no black page that told it. */
  readonly hook: boolean;
  /**
   * The seam between two acts while it plays (rule 186), or null: the boss's close, the closing cutscene, the heal, the
   * act card, the opening cutscene, then the next act's day 1.
   */
  readonly seam: Seam | null;
  /** The cutscene on screen: the seam's closing or opening, or one the notebook plays again; null with none. */
  readonly cutscene: Cutscene | null;
  /**
   * The variant a new run starts under (BUILD.md V1; the named tunings, BRIEF 5.11): the page's, by its address or its
   * build, else the saved run's, else the game's default. Null for a game with no variants.
   */
  readonly variant: TuningName | null;
  /** The run he has asked for, while the page finds out whether a newer build stands there to begin it on (newest.ts), by its difficulty, or by whoever tells it, or null. */
  readonly coming: Difficulty | TuningName | null;
  /**
   * The day off the player is asked about before it spends the day (hub look, defect 2: one click on the cot rested at
   * once, and on touch with no hover tag first), or null.
   */
  readonly ask: DayOffAsk | null;
};

/** Whether pictures lie over the page: the intro's, the ones between two acts, an act's card. Nothing on the page under them is seen or heard yet. */
export const behindPictures = (s: Pick<Snapshot, "seam" | "cutscene" | "actCard" | "prologue">): boolean => s.seam !== null || s.cutscene !== null || s.actCard !== null || s.prologue !== null;

/** A day off a place offers. */
export type DayOffAsk = "rest" | "study" | "fence";

const NO_STAGING: Staging = { spend: [], sent: {} };

/** The drawers that are a fight's piles: looking in one is `pile:<name>` in the run's record. */
/** A fight's piles: a look at one is `pile:<kind>`; any other drawer, the deck's included, is `drawer:<kind>` (@yard/protocol's Look). */
const PILES: ReadonlySet<DrawerKind> = new Set(["draw", "discard", "exhausted", "window"]);

/** A card's name wherever the encounter shows it now. */
function nameIn(enc: EncounterView, uid: number): string {
  return [...enc.hand, ...enc.window, ...enc.discard, ...enc.exhausted].filter((c) => c.uid === uid).map(cardName)[0] ?? "A card";
}

/** Why a staged card cannot stay staged because the step took it from the hand (and the window), or null. */
function leftHandWhy(enc: EncounterView, uid: number): string | null {
  if (enc.hand.some((h) => h.uid === uid)) return null;
  const w = enc.window.findIndex((c) => c.uid === uid);
  if (w === 0) return null;
  const where = w > 0 ? "it is further down your draw pile now" : enc.discard.some((c) => c.uid === uid) ? "it was discarded" : enc.exhausted.some((c) => c.uid === uid) ? "it was Exhausted" : "it left your hand";
  return `${nameIn(enc, uid)} came out of its spend slot: ${where}.`;
}

/** Why a staged card goes back after a step, with no choice open: the step took it, or no end of turn spends it now. */
function unstagedWhy(enc: EncounterView, uid: number, spendable: ReadonlySet<number>): string | null {
  if (spendable.has(uid)) return null;
  if (enc.window[0]?.uid === uid && !enc.hand.some((h) => h.uid === uid)) {
    // A hand card put on top, or (Ahead of the Story) the window's front card no longer spendable from there.
    return `${nameIn(enc, uid)} came out of its spend slot: it went on top of your draw pile.`;
  }
  return leftHandWhy(enc, uid) ?? `${nameIn(enc, uid)} came out of its spend slot: it can't be spent now.`;
}

/** Where on the page he stands between cases: what the rules see nothing of, and what UNDO brings back with the step he took there. */
export type Place = {
  readonly hub: Hub;
  readonly page: number;
  readonly ask: DayOffAsk | null;
  readonly mapFrom: Hub | null;
  /** The enemies met by then, the case last seen and its last picture. */
  readonly known: ReadonlyMap<number, KnownEnemy>;
  readonly encounter: EncounterView | null;
  readonly still: NonNullable<View["encounter"]> | null;
};

/** The run's opening panels (office-and-city.md §12.2). */
export const PROLOGUE_PANELS = 4;

/** The words in some lines, as a reader counts them. */
export { wordsIn };

/** The act's Rest line (story v3 10.1), which Rest's beat shows as it goes dark. */
export const restLine = (act: number): readonly string[] => noirStory.daysOff.find((d) => d.act === act && d.kind === "rest")?.line ?? [];

/** How much of a page's frame goes to doing over what lies behind a run opened again, in ms. */
const RECALL_MS = 6;

/** How long the office takes to go dark as he lies down, in ms at Normal. */
export const REST_DARK_MS = 300;

/**
 * How long Rest's beat holds at Normal: the dark, and the time the act's Rest line takes to read. A press still
 * skips it. Regression (Her Mark 4a's look, finding 6): the beat held 1.2 s in every act, so Acts 2 and 3's 13- and
 * 12-word lines (and Act 1's) were gone before anyone could read them.
 */
export const restHold = (act: number): number => REST_DARK_MS + wordsIn(restLine(act)) * READ_MS_PER_WORD;

/** SPEC §6.10: how long commit controls ignore presses after a replay the player did not start. */
export const INERT_MS = 300;

/** Whether a step's events hold one: a fight that starts, a day that turned. */
function tells(entries: readonly LogEntry[], e: "encounterStarted" | "day"): boolean {
  return entries.some((x) => ("block" in x ? tells(x.children, e) : x.e === e));
}

function screenOf(s: ScreenView): ScreenKind {
  return s.view;
}

function intentsOf(obs: Observation | null): Map<string, IntentView | null> {
  const m = new Map<string, IntentView | null>();
  if (obs === null || obs.screen.view !== "encounter") return m;
  for (const e of obs.screen.enemies) m.set(`e${e.uid}`, e.intent);
  m.set("scene", obs.screen.scene.intent);
  return m;
}

/** Where a run stands, as the count keeps it (session/past.ts). */
type RunAt = { readonly difficulty: Difficulty; readonly act: ActNo; readonly day: number };

/** A run the page opens on that is nobody's (run/boss-doors.ts): its name in the address, and its first morning begun, another with each number. `from`: the night before; `events`: all that then comes, up to `state`. */
export type Start = { readonly name: string; readonly open: (of: number) => Opens };
export type Opens = { readonly from: GameState; readonly state: GameState; readonly events: readonly EventBlock[] };

export type StoreDeps = {
  readonly game: Game;
  readonly clock: Clock;
  readonly storage: KeyValueStore | null;
  /** Development and tests throw on a fold mismatch (§3.2 rule 4). */
  readonly strict: boolean;
  readonly randomSeed: () => number;
  /** Where runs are recorded (BRIEF 5.13; session/runlog.ts), or null for a page that records nothing (tests, fixtures). */
  readonly runlog?: RunLogBox | null;
  /**
   * The variant the page plays when its address (`?variant=`) or its build (`VITE_YARD_TUNING`) names one (BUILD.md
   * V1): a new run is played under it, and a save of another variant is refused. Absent or null: any.
   */
  readonly variant?: TuningName | null;
  /** The page's address is told the variant a new run plays, when the page names one (main.tsx rewrites `?variant=`). */
  readonly onVariant?: (name: TuningName) => void;
  /** The page's address is told the start it stands on, or null for none (game.tsx writes `?start=`), so a reload opens it again. */
  readonly onStart?: (name: string | null) => void;
  /** Whether the game's wiki lies over the page. Absent: never. */
  readonly wikiOpen?: () => boolean;
  /** A page whose runs are no player's (a test's): none counts to the wins in a row this browser remembers. */
  readonly uncounted?: boolean;
  /** Begins a new run on the newest build (newest.ts): by `here`, or on the page that comes. Gives back what takes it back. None, and a run begins at once. */
  readonly newest?: (run: NextRun, here: () => void) => () => void;
};

export class Store {
  readonly timeline: Timeline;
  private readonly deps: StoreDeps;
  private session: Session | null = null;
  private snap: Snapshot;
  private readonly listeners = new Set<() => void>();
  private appScreen: "title" | "game" = "title";
  private presentedScreen: ScreenKind = "title";
  private before: Observation | null = null;
  /** The observation the presented screen draws from (§3.4): the step's first until a cut, then the newest. */
  private shownObs: Observation | null = null;
  private lastEncounterObs: EncounterView | null = null;
  private still: NonNullable<View["encounter"]> | null = null;
  private intents = new Map<string, IntentView | null>();
  private scenery: PresentedStage | null = null;
  /** The action whose replay is running, or null: the stage reads an Attack's target from it. */
  private replayAction: Action | null = null;
  private caseName: CaseName | null = null;
  private actCard: ActCard | null = null;
  private beatPanel: BeatPanel | null = null;
  private resting = false;
  /** Rest's night is on the page, and its replay has not turned the day yet. */
  private slept = false;
  /** A close scene told as a beat (the boss's day, a new act), shown over the screen until it ends. */
  /** The page opens on his morning: he is in his office already, and nothing of the way there is told again (`wakes`). */
  private wakesHere = false;
  /** The morning of a day with a case of its own, while he has it: the run as its office shows it, and the case's name. */
  private morning: { readonly obs: Observation; readonly name: string } | null = null;
  /** The step on show turned the day and began the case that day has of its own. A lead he followed begins its case in the day's block too. */
  private ownCase = false;
  private room9 = false;
  private staging: Staging = NO_STAGING;
  /** The cards put in the spend slots this fight, in that order, each with how much of the run was done by then (the journal's length). */
  private laid: readonly { readonly uid: CardUid; readonly after: number }[] = [];
  private stagedTurn = -1;
  private endArm: { readonly kind: EndGuard; readonly revision: number; readonly staging: Staging } | null = null;
  /** Every enemy this session has shown, by uid: what the plates and the log need once it has left the board. */
  private enemies = new Map<number, KnownEnemy>();
  /** `enemies` as the snapshot hands it out, copied when it changes. */
  private known: ReadonlyMap<number, KnownEnemy> = new Map();
  private selected: CardUid | null = null;
  private aiming: CardUid | null = null;
  private aimAt: number | null = null;
  private aimStops = false;
  private drawer: DrawerKind | null = null;
  /** Where the wall map was gone to from by its sign, which goes back there. */
  private mapFrom: Hub | null = null;
  private removal: { readonly pick: CardUid | null } | null = null;
  private pickedUp: string | null = null;
  private inspectTarget: InspectTarget | null = null;
  private status: string | null = null;
  private noes = 0;
  private wentBack = 0;
  private wayOpen = false;
  /** His presses, counted: all that one of them did goes back by one UNDO. */
  private presses = 0;
  private announce: readonly string[] = [];
  private lastEvents: readonly EventBlock[] = [];
  private inertUntil = 0;
  /** His turn has begun in the replay that ended the last one, and its hand is still being dealt: END TURN hurries that along. */
  private dealing = false;
  /** Until when END TURN alone stays shut, once that hand lies. */
  private endsFrom = 0;
  private lastKind: "own" | "other" = "other";
  private inertTimer: ReturnType<typeof setTimeout> | null = null;
  private settings: Settings;
  private saveLoad: SaveLoad;
  private sessions = 0;
  private hub: Hub = { at: "office" };
  private reading: string | null = null;
  private page = 0;
  private prologue: Prologue | null = null;
  /** The run's hook is still to be told, or is being told, in its first case (`Snapshot.hook`). */
  private hook = false;
  private seam: Seam | null = null;
  private cutscene: Cutscene | null = null;
  private ask: DayOffAsk | null = null;
  /** The start the page stands on, or null. */
  private started: Start | null = null;
  /** The page's variant (StoreDeps.variant), moved to a new run's when the page names one. */
  private pageVariant: TuningName | null;
  /** The runs this browser remembers (session/past.ts): as stored when the page opens, and with each run counted since. */
  private pastNow: Past;
  /** The runs he has kept in this browser, and what tells them (session/kept.ts). */
  readonly keeps: Keeps;
  readonly errors: string[] = [];

  /** Whether the title says runs are recorded: this page records, and this browser never started a run. */
  get recordNotice(): boolean {
    const box = this.deps.runlog ?? null;
    return box !== null && box.sending && !box.started;
  }

  constructor(deps: StoreDeps) {
    this.deps = deps;
    this.settings = readSettings(deps.storage);
    this.pageVariant = this.variantNamed(deps.variant);
    this.saveLoad = deps.storage === null ? { kind: "none", profile: NEW_CLIENT_PROFILE } : readSave(deps.storage, deps.game, this.pageVariant);
    this.pastNow = firstPast(deps.storage);
    this.keeps = keepsOf(deps.game, deps.storage);
    this.timeline = new Timeline(deps.clock, { hp: 0, gold: 0, deck: [], encounter: null }, {
      strict: deps.strict,
      statuses: statusTableOf(deps.game),
      // Regression (2026-12-24, somebody who opened the map over every page): the foes' turn and the case's last moment
      // played on under it, unseen.
      waits: () => this.presentedScreen === "encounter" && this.covered(),
    });
    this.timeline.speed = this.settings.speed;
    setText(this.settings.text);
    this.timeline.subscribe((d) => this.onCue(d));
    this.timeline.onSettle(() => this.onSettle());
    this.deps.runlog?.setEnabled(this.settings.record);
    onLook((what) => this.look(what));
    this.snap = this.build();
  }

  /** The player looked at something between actions (BRIEF 5.13; looks.ts): the run's record keeps it. */
  look(what: string): void {
    this.session?.look(what);
  }

  /** The page is being hidden: the record's settled lines go now (session.pageHidden). */
  pageHidden(): void {
    this.session?.pageHidden();
  }

  /** The game the screens read content from: the session's (a fixture may stage a case), else the page's. */
  get game(): Game {
    return this.session?.game ?? this.deps.game;
  }

  /** The game the page loaded, which every run, save and fixture but a staged one starts from. */
  get pageGame(): Game {
    return this.deps.game;
  }

  /** The client's one clock (SPEC §1 #18); the stage animates on it. */
  get clock(): Clock {
    return this.deps.clock;
  }

  // -------------------------------------------------------------------------
  // React

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = (): Snapshot => this.snap;

  /** The page as React draws it: the one before it while one waits for its pictures (hold.ts `holdPages`). */
  drawn: PageView = plainView(this);

  /** While one press settles several choices (`pressAll`): the page he pressed it on. */
  private together: Observation | null = null;

  private emit(): void {
    this.snap = this.build();
    if (this.together === null) this.tell();
  }

  private tell(): void {
    for (const fn of this.listeners) fn();
  }

  private build(): Snapshot {
    const obs = this.morning?.obs ?? this.session?.obs() ?? null;
    const encounter = obs !== null && obs.screen.view === "encounter" ? obs.screen : this.lastEncounterObs;
    const presented = this.session === null ? null : this.timeline.view();
    const shown = this.shownObs ?? obs;
    // Rule 186: the seam stands for the cold open until its pin is followed (no fight shows before it).
    const screen = this.appScreen === "game" ? (this.room9 && !this.timeline.busy() ? "room9" : this.seam !== null ? "board" : this.presentedScreen) : this.appScreen;
    return {
      screen,
      obs,
      shown,
      view: presented,
      encounter,
      stillEncounter: presented?.encounter ?? this.still,
      intents: new Map(this.intents),
      stage: this.scenery,
      knownEnemies: this.known,
      busy: this.timeline.busy(),
      replayKind: this.timeline.kind(),
      acting: this.replayAction,
      inert: this.isInert(),
      caseName: this.caseName,
      actCard: this.actCard,
      beatPanel: this.beatPanel,
      resting: this.resting,
      dayCase: this.morning?.name ?? null,
      staging: this.staging,
      endArmed: this.endArmedNow(),
      selected: this.selected,
      aiming: this.aiming,
      aimAt: this.aiming === null ? null : this.aimAt,
      aimStops: this.aiming !== null && this.aimStops,
      drawer: this.drawer,
      removal: this.removal,
      pickedUp: this.pickedUp,
      inspect: this.inspectTarget,
      status: this.status,
      noes: this.noes,
      announce: this.announce,
      mode: this.session?.mode ?? null,
      fromStart: this.started !== null,
      suggested: this.session?.suggested() ?? null,
      undoDepth: (this.session?.undoDepth() ?? 0) + (this.lastLaid() === null ? 0 : 1),
      undoTakes: this.takesBack(),
      stands: this.session?.stands() ?? null,
      wayThere: this.session?.wayThere() ?? false,
      wayOpen: this.wayOpen,
      turnBegun: this.session?.turnBegun() ?? false,
      wentBack: this.wentBack,
      settings: this.settings,
      save: this.saveLoad,
      saveError: this.session?.saveError ?? null,
      profile: this.session?.profile ?? profileOf(this.saveLoad),
      past: this.pastNow,
      runEnd: this.session?.counted ?? null,
      revision: this.session?.revision ?? 0,
      lastEvents: this.lastEvents,
      journal: this.session?.journal ?? [],
      receipt: this.session?.receipt ?? null,
      seed: this.session?.seedIfOver() ?? null,
      session: this.sessions,
      hub: this.hub,
      reading: this.reading,
      page: this.page,
      told: this.session?.told() ?? null,
      toldPlace: this.session?.toldPlace() ?? null,
      room: this.session?.room() ?? null,
      prologue: this.prologue,
      hook: this.hook && screen === "encounter",
      seam: this.seam,
      cutscene: this.cutscene,
      ask: this.ask,
      variant: this.nextVariant(),
      coming: this.coming,
    };
  }

  // -------------------------------------------------------------------------
  // Reading the game (public data only)

  currentSession(): Session | null {
    return this.session;
  }

  /** The enemy the running replay's play of `card` is aimed at, or null: the stage walks Augie's Attack to it (ui-v2 section 9). */
  replayTarget(card: number): number | null {
    const a = this.replayAction;
    return a !== null && a.t === "play" && a.card === card ? a.target : null;
  }

  /** An enemy as the log names it ("Sewer Rat 2" beside another Sewer Rat, "Big Sal" alone), one that has left the board included. */
  enemyName(uid: number): string {
    const e = this.enemies.get(uid);
    if (e === undefined) return "an enemy";
    const obs = this.session?.obs() ?? null;
    const standing = obs?.screen.view === "encounter" ? obs.screen.enemies.map((x) => x.uid) : [];
    const shared = standing.some((o) => o !== uid && this.enemies.get(o)?.title === e.title);
    return shared ? `${e.title} ${uid}` : e.title;
  }

  private learnEnemies(...obs: readonly Observation[]): void {
    let fresh = false;
    for (const o of obs)
      if (o.screen.view === "encounter") {
        // A fight the page is opened on half way: who fell before was somebody, and who stands keeps the figure and the coat he came in as.
        const fell = this.enemies.size > 0 ? [] : (this.session?.fallen() ?? []).map((k) => ({ ...k, name: this.game.content.enemies[k.enemy]?.name ?? k.enemy, maxHp: 0 }));
        // In the order they came in (uids rise as enemies arrive), so the first of three yard men takes the first figure.
        for (const e of [...o.screen.enemies, ...fell].sort((a, b) => a.uid - b.uid)) {
          const had = this.enemies.get(e.uid);
          if (had !== undefined && had.maxHp === e.maxHp) continue;
          const seen = had ?? this.seen(e.uid, e.enemy, e.cast, o.screen.enemies.map((x) => x.uid));
          this.enemies.set(e.uid, { title: e.cast ?? e.name, name: e.name, cast: e.cast, maxHp: e.maxHp, enemy: e.enemy, figure: seen.figure, coat: seen.coat, floor: seen.floor });
          fresh = true;
        }
      }
    if (fresh) this.known = new Map(this.enemies);
  }

  /** What tells enemy `uid`, new here, from those before him in this fight. */
  private seen(uid: number, enemy: string, cast: string | null, standing: Iterable<number>): Pick<KnownEnemy, "figure" | "coat" | "floor"> {
    const before = [...this.enemies].flatMap(([u, k]) => (u === uid ? [] : [k]));
    const there = [...standing].flatMap((u) => (u === uid ? [] : (this.enemies.get(u) ?? [])));
    return { ...newcomer(enemy, cast, before, there), floor: Math.max(0, ...before.map((k) => k.floor)) };
  }

  /**
   * An enemy no screen shows: one that comes in during a spend that also closes the case (held symbols filling the next
   * beat as the Jungle's bull walks in). Its event says its kind, so it is named as the log names it ("Yard Bull 3"),
   * never "Enemy 3" (game2-check, 2026-12-04). Whoever comes into a room his mates before him have been cleared out of is
   * of the next lot (`KnownEnemy.floor`).
   */
  private learnArrivals(events: readonly LogEntry[], before: Observation): void {
    let fresh = false;
    const standing = new Set<number>(before.screen.view === "encounter" ? [...before.screen.enemies, ...(before.screen.down ?? [])].map((e) => e.uid) : []);
    let floor = Math.max(0, ...[...standing].map((uid) => this.enemies.get(uid)?.floor ?? 0));
    let been = standing.size > 0;
    const walk = (list: readonly LogEntry[]) => {
      for (const x of list) {
        if ("block" in x) walk(x.children);
        else if (x.e === "encounterStarted") {
          standing.clear();
          floor = 0;
          been = false;
        } else if (x.e === "defeated" && x.up === undefined) standing.delete(x.enemy);
        else if (x.e === "arrived") {
          if (been && standing.size === 0) floor++;
          standing.add(x.enemy);
          been = true;
          const name = this.game.content.enemies[x.def]?.name ?? x.def;
          const known = this.enemies.get(x.enemy) ?? { title: x.cast ?? name, name, cast: x.cast, maxHp: x.hp, enemy: x.def, ...this.seen(x.enemy, x.def, x.cast, standing) };
          this.enemies.set(x.enemy, { ...known, floor, comes: true });
          fresh = true;
        }
      }
    };
    walk(events);
    if (fresh) this.known = new Map(this.enemies);
  }

  /** The replay has shown enemy `uid` come in. */
  private hasCome(uid: number): void {
    const k = this.enemies.get(uid);
    if (k?.comes === undefined) return;
    const { comes: _, ...now } = k;
    this.enemies.set(uid, now);
    this.known = new Map(this.enemies);
  }

  nameOf(key: string): string {
    return this.session?.nameOf(key) ?? key;
  }

  isLegal(key: string): boolean {
    return this.session?.isLegal(key) ?? false;
  }

  /** Whether a press reaches controls now; false while a replay the player did not start runs (§6.10). */
  interceptsInput(): boolean {
    return this.timeline.busy() && this.timeline.kind() === "other";
  }

  /** Whether something he opened lies over the page: a drawer, the way back, the wiki. What tells itself waits until it is shut. */
  covered(): boolean {
    return this.drawer !== null || this.wayOpen || this.deps.wikiOpen?.() === true;
  }

  /** Whether END TURN is heard: not in the first moment of a hand that has just been dealt. */
  endsTurn(): boolean {
    return this.deps.clock.now() >= this.endsFrom;
  }

  private isInert(): boolean {
    return this.deps.clock.now() < this.inertUntil;
  }

  // -------------------------------------------------------------------------
  // Starting and leaving

  /** `straight`: from the end of the last run, into the first case at once. */
  private begin(session: Session, beats: boolean, straight = false, start: Start | null = null): void {
    this.noneComing();
    this.nameStart(start);
    this.session = session;
    this.sessions++;
    this.appScreen = "game";
    this.room9 = false;
    this.clearUi();
    this.enemies.clear();
    this.known = new Map();
    this.learnEnemies(session.obs());
    this.before = session.obs();
    this.shownObs = session.obs();
    this.lastEncounterObs = session.obs().screen.view === "encounter" ? (session.obs().screen as EncounterView) : null;
    this.intents = intentsOf(session.obs());
    this.scenery = stageOf(session.obs());
    this.replayAction = null;
    this.presentedScreen = screenOf(session.obs().screen);
    this.timeline.reset(session.view());
    this.hub = { at: "office" };
    this.page = 0;
    this.prologue = null;
    // A run that a witness opens before its first case (June Lacey's), gone on with there, has it still to come.
    this.hook = straight || (session.mode === "run" && !beats && session.obs().screen.view !== "encounter" && session.journal.every((e) => e.caseName === null));
    this.seam = null;
    // A session opened on a finished run (a save, a frame) shows its account; the ending plays on `ending` (K7).
    this.cutscene = null;
    // What the last session's events or seam laid over the stage goes with it: an act card from a seam's act beat stood
    // over every save loaded after it (Her Mark 4a, the integrator: 28 frames under ACT TWO · BLACK WATER).
    this.actCard = null;
    this.beatPanel = null;
    this.morning = null;
    this.wakesHere = false;
    // The next run from the end of the last has no opening again: the hand is dealt, and Augie tells the hook over it.
    if (beats && straight) this.goesIn();
    else if (beats && session.obs().screen.view === "encounter") {
      // office-and-city.md §1.2: a run opens frozen on its cold open, then cuts back (the panels once a profile), then
      // the fight with the case's name over it; a fixture or a lesson goes straight to the fight.
      if (session.mode === "run") this.prologue = { phase: "freeze" };
      else this.nameTheCase();
    }
    // June Lacey's opens on the pages his deck is picked from: there is no case yet to stand frozen.
    else if (beats && session.mode === "run") this.prologue = { phase: "black" };
    this.emit();
  }

  /**
   * BUILD-WORDS W3: the case on screen's name over its fight's first frame, for a moment as the hand is dealt: it goes
   * after CASE_NAME_MS on the client's clock, unless a later showing or a screen has taken it off first. The fight is
   * live under it: nothing waits for it, and the first card picked up takes it off. Regression (2026-12-21, looked at
   * at 750 by 340): a card picked up in that moment was raised under the name, which covered its rules.
   */
  private nameTheCase(): void {
    const named = this.caseNameNow();
    this.caseName = named;
    if (named === null) return;
    const clock = this.deps.clock;
    let left = CASE_NAME_MS;
    let last = clock.now();
    clock.loop(() => {
      if (this.caseName !== named) return false;
      const now = clock.now();
      if (!this.covered()) left -= now - last;
      last = now;
      if (left > 0) return true;
      this.caseName = null;
      this.emit();
      return false;
    });
  }

  private caseNameNow(): CaseName | null {
    // The name this run gives the case: the lead's title it followed in (Session.caseTitle).
    const name = this.session?.caseTitle() ?? null;
    return name === null ? null : { name };
  }

  /**
   * The run's opening moves on (story v3 7.1; the owner, 2026-12-08, BRIEF 5.17: black opens every run; 2026-12-20:
   * it carries Augie's line, the hook): the freeze to black, and while the profile has not seen this intro
   * (`INTRO_VERSION`) the panels first, which come in over the same black: his line gives away what the last of them turns
   * on (somebody's first evening, 2026-12-24). Esc (`toCard`) on the freeze or a panel goes to his line, and on that to the fight. The
   * last panel marks the intro seen, and so does Esc on any of them: what he has waved away once does not stand in his
   * way again. Settings' replay marks nothing.
   */
  advancePrologue(toCard = false): void {
    const p = this.prologue;
    const s = this.session;
    if (p === null || s === null) return;
    const replay = p.replay === true;
    const panels = replay || s.profile.introSeen < INTRO_VERSION ? PROLOGUE_PANELS : 0;
    const more = replay ? { replay: true as const } : {};
    const black: Prologue = { phase: "black", ...more };
    let next: Prologue | null;
    if (p.phase === "freeze") next = panels > 0 && !toCard ? { phase: "panel", panel: 0 } : black;
    else if (p.phase === "panel") next = !toCard && p.panel + 1 < panels ? { phase: "panel", panel: p.panel + 1, ...more } : black;
    // Act 1's card stands between his line and its cold open in every run (VOICE.md, the act card; BUILD-WORDS W3; the words
    // build's lookers, 2026-12-09, found a second run with no card). A replay ends on the line, and so does the opening of a
    // run that begins in no case of Act 1.
    else next = p.phase === "act" || toCard || replay || this.session?.obs().screen.view !== "encounter" ? null : { phase: "act" };
    if (!replay && ((next?.phase === "panel" && next.panel === PROLOGUE_PANELS - 1) || (toCard && p.phase === "panel"))) s.markIntroSeen(INTRO_VERSION);
    this.prologue = next;
    if (next === null && !replay) this.goesIn();
    this.emit();
  }

  /** The first press in the case where the run's hook is told folds it away for good. */
  foldHook(): void {
    if (!this.snap.hook) return;
    this.hook = false;
    this.emit();
  }

  /**
   * The run's first case is before him: its name stands over it a moment, and the hand is dealt. Where the hook is told
   * over the case it has the name's place and moment: on a phone the two, the odd rule and the numbers had no room beside
   * one another (2026-12-24). The name is on the receipt, on the map and in the notebook.
   */
  private goesIn(): void {
    if (!this.hook) this.nameTheCase();
    this.dealFirst();
  }

  /** The run's first hand is dealt as its opening lifts (opening.ts), where anything moves. */
  private dealFirst(): void {
    const expected = this.timeline.view();
    const deal = this.timeline.busy() || paced(1) === 0 ? null : firstDeal(expected);
    if (deal === null) return;
    this.lastKind = "own";
    this.timeline.reset(deal.from);
    this.timeline.play({ events: deal.events, expected, kind: "own" });
  }

  /**
   * Shows the current case's name over its fight's first frame and holds it there, as `showActCard` holds an act's card:
   * the graphics loop photographs it and the resize sweep resizes under it for longer than its moment.
   */
  showCaseName(): void {
    this.caseName = this.caseNameNow();
    this.emit();
  }

  /** Settings' PROLOGUE (office-and-city.md §1.2): the four panels and Augie's line again, over the run as it stands. Who asks for the story has the pictures between the acts again too, as they come. */
  replayPrologue(): void {
    if (this.session === null) return;
    this.session.markScenes(null);
    this.drawer = null;
    this.prologue = { phase: "panel", panel: 0, replay: true };
    this.emit();
  }

  /** Settings' SHOW TIPS AGAIN (§8): every pencil note shows once more. */
  clearTaught(): void {
    this.session?.clearTaught();
    if (this.settings.lessons === "learnt") return this.setSettings({ lessons: "met" });
    this.emit();
  }

  /** Shows the opening at a phase (the graphics loop photographs each). */
  showPrologue(p: Prologue | null): void {
    this.prologue = p;
    this.emit();
  }

  // -------------------------------------------------------------------------
  // The seam between acts (rule 186) and the cutscenes

  /** Puts the seam at `phase`: its place between cases, and the cutscene it plays there from its first picture. */
  private enterPhase(phase: SeamPhase): void {
    const seam = this.seam;
    if (seam === null) return;
    this.seam = { plan: seam.plan, phase };
    this.cutscene = phase === "closing" ? seam.plan.closing : phase === "opening" ? seam.plan.opening : null;
    this.hub = phase === "close" ? { at: "close" } : { at: "office" };
    this.actCard = phase === "act" && seam.plan.act !== null ? { act: seam.plan.act } : null;
  }

  /**
   * The seam's next beat (the close typed, the heal, the act card, the opening) in rule 186's order; after its last,
   * the act's office on its day 1.
   */
  advanceSeam(): void {
    const seam = this.seam;
    if (seam === null) return;
    this.toPhase(nextPhase(seam.plan, seam.phase));
    this.emit();
  }

  /** Puts the seam at `phase`, or after its last beat ends it on the act's day 1. */
  private toPhase(phase: SeamPhase | null): void {
    if (phase !== null) this.enterPhase(phase);
    else this.leaveSeam();
  }

  /**
   * The cutscene on screen goes on (a press, its hold): its next picture, or after its last, or at once on Esc
   * (`toEnd`), what follows it: the seam's next beat, or for one the notebook played, the place it was played from.
   */
  advanceCutscene(toEnd = false): void {
    const c = this.cutscene;
    if (c === null) return;
    if (!toEnd && c.at + 1 < c.panels.length) this.cutscene = { ...c, at: c.at + 1 };
    else if (this.seam !== null && (this.seam.phase === "closing" || this.seam.phase === "opening")) {
      this.session?.markScenes(scenePictures(c));
      this.toPhase(nextPhase(this.seam.plan, this.seam.phase));
    } else this.cutscene = null;
    this.emit();
  }

  /** The seam ends on the act's office: after its last beat, or an action sent while it stands (the page's hooks). */
  private leaveSeam(): void {
    this.seam = null;
    this.cutscene = null;
    this.actCard = null;
    this.hub = { at: "office" };
    this.ask = null;
  }

  /** The notebook plays a cutscene the run has seen again, from its first picture (K1). */
  replayCutscene(id: CutsceneId): void {
    const c = this.session?.scene(id) ?? null;
    if (c === null) return;
    this.drawer = null;
    this.cutscene = c;
    this.emit();
  }

  /**
   * Shows the seam at a beat on the run loaded (the graphics loop photographs each): its cutscenes from the run's own
   * (the notebook's), its heal from `heal`, its act card from the run's act; null ends it.
   */
  showSeam(at: { readonly phase: SeamPhase; readonly panel?: number; readonly heal?: { readonly from: number; readonly to: number } } | null): void {
    const s = this.session;
    if (at === null || s === null) {
      this.leaveSeam();
      this.emit();
      return;
    }
    const run = s.obs().run;
    const act = run.act;
    const closing = s.scene(`${act - 1}-closing`);
    const opening = s.scene(`${act}-opening`);
    const heal = at.heal === undefined ? null : { ...at.heal, max: run.maxHp };
    this.seam = { plan: { close: s.told()?.scene != null, closing, heal, act, opening, before: null }, phase: at.phase };
    this.enterPhase(at.phase);
    if (this.cutscene !== null && at.panel !== undefined) this.cutscene = { ...this.cutscene, at: Math.min(at.panel, this.cutscene.panels.length - 1) };
    this.emit();
  }

  /**
   * Shows a cutscene the run has seen at picture `panel`, as the notebook plays it, or a won run's ending (the graphics
   * loop photographs each).
   */
  showCutscene(id: CutsceneId, panel: number): void {
    if (id === "ending") return this.showEnding(panel);
    const c = this.session?.scene(id) ?? null;
    this.cutscene = c === null ? null : { ...c, at: Math.min(panel, c.panels.length - 1) };
    this.emit();
  }

  /** Moves between the places of the city (§1.1); the rules see nothing of it. */
  readLead(lead: string | null): void {
    if (lead === this.reading) return;
    this.reading = lead;
    this.emit();
  }

  /** Whether he is between cases with nothing else in hand: the wall map itself is his to go to, and leads are followed there. */
  private atHome(): boolean {
    const s = this.shownObs?.screen;
    return this.presentedScreen === "board" && s?.view === "board" && s.caller === undefined && this.seam === null && this.cutscene === null && this.ask === null && this.pickedUp === null && this.hub.at !== "close" && this.hub.at !== "walk";
  }

  /**
   * The map, from any page, and by the same press back. Between cases it is the wall map; on any other page the same map
   * lies over what he is at, to be looked at (run/hub/MapOver.tsx).
   */
  toggleMap(): void {
    if (this.drawer === "map") this.openDrawer(null);
    else if (this.atHome()) {
      const from = this.hub;
      const under = this.drawer !== null;
      this.drawer = null;
      // The wall map with his deck over it: the map again.
      if (from.at === "map" && under) this.emit();
      else if (from.at === "map") this.goHub(this.mapFrom ?? { at: "office" });
      else {
        this.goHub({ at: "map" });
        this.mapFrom = from;
      }
    } else if (this.session !== null && this.session.mode !== "guided") this.openDrawer("map");
  }

  goHub(h: Hub): void {
    this.mapFrom = null;
    // Rule 186: between two acts the places are behind the seam; the close goes on to the closing.
    if (this.seam !== null && (h.at === "map" || h.at === "district")) return;
    if (this.seam !== null && this.seam.phase === "close" && h.at !== "close") {
      this.advanceSeam();
      return;
    }
    if (h.at !== this.hub.at) this.look(h.at === "district" ? `place:district:${h.district}` : `place:${h.at}`);
    this.backOutOfDayOff();
    this.hub = h;
    this.ask = null;
    this.pickedUp = null;
    if (h.at === "close") this.page = 0;
    this.emit();
  }

  /**
   * Opens a day off's look (its place pressed): Study, the Fence or Rest as they would be, the day not yet taken; null
   * goes back (the owner, 2026-12-06: "I should be able to back out if I want to check the study to see what I can
   * upgrade before forcing a spend").
   */
  askDayOff(off: DayOffAsk | null): void {
    if (off !== this.ask) this.backOutOfDayOff();
    this.ask = off;
    this.removal = null;
    this.pickedUp = null;
    this.emit();
  }

  /**
   * A day off's look left without taking it is the look the record keeps (`dayoff:<what>`, @yard/protocol's Look): a day
   * off taken is its own action (ux look, 2026-12-06, defect 10: every look was kept, the taken ones too).
   */
  private backOutOfDayOff(): void {
    if (this.ask !== null) this.look(`dayoff:${this.ask}`);
  }

  /**
   * The first thing done in a day off's look takes the day: its offDuty action, then `then`, a key legal in the look
   * (session.lookDayOff), which the day off's screen then shows as done. Returns the refusal reason, or null.
   */
  takeDayOff(then: string): string | null {
    const off = this.ask;
    const key = off === null ? undefined : this.session?.obs().legal.find((l) => l.action.t === "offDuty" && l.action.what === off)?.key;
    if (key === undefined) return NO_LONGER_POSSIBLE;
    const r = this.press(key);
    if (r !== null) return r;
    // One press does both: the day off's own replay ends at once, and its settle leaves the second press live.
    if (this.timeline.busy()) this.timeline.finish();
    this.inertUntil = this.endsFrom = 0;
    return this.send(then);
  }

  /** The office's next passage (§2): a click or Space folds the page back into the notebook; `all` folds every one. */
  readPassage(all = false): void {
    const n = this.session?.told()?.office.length ?? 0;
    this.page = all ? n : Math.min(n, this.page + 1);
    this.emit();
  }

  /** What he has found out, as the casebook has it (session/found.ts). */
  casebook(): readonly NoteDay[] {
    return this.session?.casebook() ?? [];
  }

  /** Its lines he has not looked at. */
  unread(): ReadonlySet<string> {
    return this.session === null ? new Set() : unread(this.session.casebook(), this.session.read);
  }

  /** The casebook lies open. */
  readCasebook(): void {
    if (this.session?.readCasebook() === true) this.emit();
  }

  /** A first-time teaching line has shown (§8). */
  markTaught(id: string): void {
    this.session?.markTaught(id);
    this.emit();
  }

  /** A person's name has shown under their face (BUILD-WORDS W9). */
  markNamed(who: string): void {
    this.session?.markNamed(who);
    this.emit();
  }

  /** The variant of this name, or null: a witness's telling is no variant, and no page is of it. */
  private variantNamed(name: string | null | undefined): TuningName | null {
    return dealNamed(this.deps.game, name) === null ? knownVariant(this.deps.game, name) : null;
  }

  /** The variant a new run starts under (Snapshot.variant). */
  private nextVariant(): TuningName | null {
    if (this.pageVariant !== null) return this.pageVariant;
    const saved = this.saveLoad.kind === "ok" ? (this.saveLoad.envelope.variant ?? null) : null;
    return this.variantNamed(saved) ?? defaultTuning(this.deps.game);
  }

  /** What takes back the new run he asked for, while the page finds out whether a newer build stands there to begin it on. */
  private takeBack: (() => void) | null = null;
  private coming: Snapshot["coming"] = null;

  private noneComing(): void {
    this.takeBack?.();
    this.coming = null;
  }

  /** Begins the run he asked for, on the newest build (StoreDeps.newest): every press that begins a run comes here. From a start it is the start again: a run would take the place of the one in the slot. */
  private askFor(run: NextRun): void {
    if (this.started !== null) return this.openStart(this.started);
    this.noneComing();
    if (this.deps.newest === undefined) return this.beginAsked(run);
    this.coming = dealNamed(this.deps.game, run.variant)?.tuning ?? run.difficulty;
    this.emit();
    this.takeBack = this.deps.newest(run, () => this.beginAsked(run));
  }

  /** Begins here a run asked for on this page, or on the one before it (newest.ts). `again`: from a run's end, straight into its first case. */
  beginAsked(run: NextRun): void {
    this.newRun(run.difficulty, { straight: run.again, tuning: run.variant });
  }

  /** REGULAR or HARD on the title. */
  startRun(difficulty: Difficulty): void {
    this.askFor({ difficulty, variant: this.nextVariant(), again: false });
  }

  /**
   * A new run under `opts.tuning`, else under `Snapshot.variant` (BUILD.md V1; "Play again" passes the run's own).
   * A run started under another variant than the page's address names moves the address with it, so a reload loads it.
   */
  newRun(difficulty: Difficulty, opts: { readonly seed?: number; readonly coldOpen?: string; readonly mode?: "run" | "fixture"; readonly tuning?: TuningName | null; readonly straight?: boolean } = {}): void {
    const mode = opts.mode ?? "run";
    const tuning = knownVariant(this.deps.game, opts.tuning) ?? this.nextVariant();
    // A witness's telling lasts one run: the page stays the variant's.
    const variant = this.variantNamed(tuning);
    // The profile a finished run just updated lives on its session until the next save is read (SPEC §3.6).
    const profile = this.session !== null && this.session.mode === "run" ? this.session.profile : profileOf(this.saveLoad);
    const gone = mode === "run" ? this.leaving() : null;
    if (gone !== null) this.remember(false, gone, true);
    // A run left for a new one is abandoned, and its record kept (BRIEF 5.13).
    if (mode === "run" && this.session?.mode === "run") this.session.abandon();
    const session = SessionClass.newRun(
      this.deps.game,
      { seed: opts.seed ?? this.deps.randomSeed(), difficulty, ...(opts.coldOpen === undefined ? {} : { coldOpen: opts.coldOpen }), ...(tuning === null ? {} : { tuning }) },
      { mode, store: mode === "run" ? this.deps.storage : null, profile, runlog: mode === "run" ? (this.deps.runlog ?? null) : null, client: this.clientInfo() },
    );
    if (mode === "run") {
      this.saveLoad = { kind: "none", profile: session.profile };
      if (variant !== null && this.pageVariant !== null && variant !== this.pageVariant) {
        this.pageVariant = variant;
        this.deps.onVariant?.(variant);
      }
    }
    this.begin(session, true, opts.straight === true);
  }

  /** The run that has just ended, begun again: its difficulty, and as the same witness tells it. */
  again(): void {
    const run = this.session?.obs().run;
    if (run === undefined) return;
    this.askFor({ difficulty: run.difficulty, variant: run.tuning?.name ?? null, again: true });
  }

  /** REGULAR or HARD on the page a run ended on: as Augie tells it. */
  next(difficulty: Difficulty): void {
    this.askFor({ difficulty, variant: this.pageVariant ?? defaultTuning(this.deps.game), again: true });
  }

  /** A witness is called: a run on Hard as they tell it, from the title with the opening every run from there has. */
  callWitness(tuning: TuningName): void {
    this.askFor({ difficulty: "hard", variant: tuning, again: this.appScreen !== "title" });
  }

  /** The witnesses laid out on a page have been called by name, `first` with a word from Strand. */
  markCalled(ids: readonly DealId[], first: DealId | null): void {
    this.session?.markCalled(ids, first);
    this.emit();
  }

  // -------------------------------------------------------------------------
  // The runs this browser remembers (session/past.ts)

  /** Whether a run counts: a player's own, of the game as it is or as a witness tells it. Not a test's, nor one of another variant. */
  private counts(variant: TuningName | null): boolean {
    return this.deps.uncounted !== true && (variant === tuningOf(this.deps.game) || dealNamed(this.deps.game, variant) !== null);
  }

  /** Counts a run, over what is stored now: another tab may have counted one since this page read it. */
  private remember(won: boolean, run: RunAt, left: boolean): RunEnd {
    const at = new Date().toISOString();
    const by = won || left ? undefined : this.session?.profile.beatenBy, id = left ? undefined : this.session?.runId();
    const r = withRun(storedPast(this.deps.storage) ?? this.pastNow, {
      won,
      difficulty: run.difficulty,
      at,
      where: whereSaid(run),
      by: by === undefined ? null : (by.cast ?? this.deps.game.content.enemies[by.enemy as EnemyId]?.name ?? null),
      ...(by === undefined ? {} : { foe: figureOf(by.enemy, by.cast) }),
      ...(left ? { left: true as const } : {}),
      ...(id === undefined ? {} : { run: id }),
    });
    this.pastNow = r.past;
    writePast(this.deps.storage, r.past);
    return r.end;
  }

  private endedNow: EndedRun | null = null;
  /** The run on the page once it has ended, as he may keep it; null while it goes on, for a frame's, and for one that was not recorded. */
  endedRun(): EndedRun | null {
    const s = this.session;
    if (s === null || s.mode !== "run" || s.obs().screen.view !== "over") return null;
    const lines = s.recordLines(), end = lines?.at(-1), run = lines === null ? null : keptRunOf(lines);
    if (lines === null || run === null || end?.t !== "end") return null;
    if (this.endedNow?.lines.at(-1) !== end) this.endedNow = { run, lines, tale: s.storyNow() };
    return this.endedNow;
  }

  /** The page of a run he kept, over whatever is on screen; null shuts it. */
  openKept(runId: string | null): void {
    this.drawer = runId === null ? null : keptDrawer(runId);
    this.emit();
  }

  /**
   * The run a new one takes the place of, when giving it up is a run lost: the one on the page, else the one in the slot.
   * Every run opens inside its first fight, so any run left before its end counts.
   */
  private leaving(): RunAt | null {
    const s = this.session;
    if (s !== null) return s.mode === "run" && s.obs().screen.view !== "over" && this.counts(tuningOf(s.game)) ? s.obs().run : null;
    const env = slotEnvelope(this.saveLoad);
    return env !== null && env.state.screen.screen !== "over" && this.counts(env.variant ?? tuningOf(this.deps.game)) ? env.state.run : null;
  }

  /** What a new run costs the count, for the title to ask first: the difficulty, and the wins in a row it ends. */
  givesUp(): { readonly difficulty: Difficulty; readonly ends: number } | null {
    const run = this.leaving();
    return run === null ? null : { difficulty: run.difficulty, ends: this.pastNow.streaks[run.difficulty].now };
  }

  /** He gives up the run he is in, with no other to take its place: it counts as one left for another does (`newRun`), and he is at the title. */
  giveUp(): void {
    const s = this.session;
    if (s === null || s.mode !== "run") return;
    const gone = this.leaving();
    if (gone !== null) this.remember(false, gone, true);
    s.giveUp();
    this.toTitle();
  }

  /** The client as a new run's record names it (@yard/protocol ClientInfo): the speed, the primary pointer, the window. */
  private clientInfo(): ClientInfo {
    const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
    const w = typeof window === "undefined" ? null : window;
    return { speed: this.settings.speed, input: coarse ? "touch" : "mouse", width: w?.innerWidth ?? 0, height: w?.innerHeight ?? 0, dpr: w?.devicePixelRatio ?? 1 };
  }

  continueRun(): boolean {
    if (this.saveLoad.kind !== "ok") return false;
    const s = SessionClass.resume(this.deps.game, this.saveLoad.envelope, this.deps.storage, this.deps.runlog ?? null);
    this.begin(s, false);
    if (s.laid !== null) this.laysAgain(s.laid);
    // On the morning of a day with a case of its own, with nothing done in that case yet, he is in his office again and has the way
    // in before him. Regression (2026-12-24, looked for beside the boss's lost entrance): a run left there and gone on with stood in the
    // middle of the boss's room, his first hand dealt: no morning, and nobody had come in.
    if (s.eve !== null) this.wakes(s, s.eve);
    // What lies behind him is done over between the page's frames, so that UNDO has it soon after.
    this.deps.clock.loop(() => {
      if (this.session !== s) return false;
      if (this.timeline.busy() || s.recall(RECALL_MS)) return true;
      this.emit();
      return false;
    });
    return true;
  }

  /** Starts any prepared session: a lesson, a fixture. */
  load(session: Session, beats = false): void {
    this.begin(session, beats);
  }

  /**
   * Opens a start: he is in his office on the morning of a day with a case of its own, as the step that turned the day
   * leaves him. Nothing of it is saved, recorded or counted, and the run in the slot stays as it is.
   */
  openStart(start: Start): void {
    const { from, state, events } = start.open(this.deps.randomSeed() >>> 0);
    const session = new SessionClass(this.deps.game, state, { mode: "fixture", store: null, profile: profileOf(this.saveLoad) });
    this.begin(session, false, false, start);
    this.wakes(session, { from: playerView(from), events: playerEvents(events, session.morning(), session.obs()) });
  }

  /** He is in his office on the morning of a day with a case of its own, as the step that turned the day leaves him: `eve`, what that told. */
  private wakes(session: Session, eve: Eve): void {
    this.wakesHere = true;
    this.timeline.reset(eve.from);
    this.afterCommit({ ok: true, replay: { events: eve.events, expected: session.view(), kind: "other" }, from: eve.from, action: { t: "walkBeat" }, before: session.morning(), after: session.obs(), lines: [], runEnded: null });
  }

  private nameStart(start: Start | null): void {
    if (this.started === start) return;
    this.started = start;
    this.deps.onStart?.(start?.name ?? null);
  }

  toTitle(): void {
    this.noneComing();
    this.nameStart(null);
    this.morning = null;
    this.timeline.end();
    this.appScreen = "title";
    this.prologue = null;
    this.seam = null;
    this.cutscene = null;
    if (this.deps.storage !== null) this.saveLoad = readSave(this.deps.storage, this.deps.game, this.pageVariant);
    this.pastNow = storedPast(this.deps.storage) ?? this.pastNow;
    this.session = null;
    this.shownObs = null;
    this.clearUi();
    this.emit();
  }

  /** What Strand can prove of the run just lost, or null. */
  readBack(): string | null {
    return this.session?.readBack() ?? null;
  }

  // -------------------------------------------------------------------------
  // The one path every press takes

  /**
   * Several choices settled by one press: each is sent once what the one before it did has landed. The first refusal stops
   * them. The page stands as he pressed it until the last has landed. Regression (28 December, an act played on the page by
   * program): while the fifth card of a draft landed, the page stood there without the four before it, the ticks on others,
   * and with the last card of the row among the five it went blank for good.
   */
  pressAll(keys: readonly string[]): string | null {
    this.presses++;
    this.together = this.session?.obs() ?? null;
    try {
      for (const key of keys) {
        this.timeline.finish();
        this.inertUntil = this.endsFrom = 0;
        const refused = this.send(key);
        if (refused !== null) return refused;
      }
      return null;
    } finally {
      this.together = null;
      this.tell();
    }
  }

  /** Sends one action. Returns the refusal reason, or null when it was accepted. */
  press(key: string): string | null {
    this.presses++;
    return this.send(key);
  }

  /** `press`, as a part of the press that is being answered. */
  private send(key: string): string | null {
    const s = this.session;
    if (s === null) return NO_LONGER_POSSIBLE;
    if (this.interceptsInput()) {
      this.skip();
      return "skipped";
    }
    if (this.isInert()) return "inert";
    if (key.startsWith("endTurn")) {
      if (this.dealing && this.timeline.busy()) {
        this.skip();
        return "skipped";
      }
      if (!this.endsTurn()) return "inert";
    }
    if (this.snap.hook) this.hook = false;
    const place = this.place();
    // An action sent while the seam stands (the page's hooks; no control on its screens sends one) follows its pin.
    if (this.seam !== null || this.cutscene !== null) this.leaveSeam();
    // One sent on the morning of a day with a case of its own is that case's.
    if (this.morning !== null) {
      s.setOut();
      this.morning = null;
      this.timeline.end();
    }
    // §6.10: during the player's own replay, a new action first jumps it to its end.
    if (this.timeline.busy()) this.timeline.finish();
    const rest = this.restBeat(key);
    const act = s.obs().run.act;
    const ends = key.startsWith("endTurn:") && s.isLegal(key) ? s.planOf(key) : null;
    const acted = s.act(key, rest, { press: this.presses, place });
    const r = acted.ok && rest.length > 0 ? { ...acted, replay: { ...acted.replay, holds: { ...acted.replay.holds, rest: restHold(act) } } } : acted;
    if (!r.ok) {
      this.refuse(r.reason);
      return r.reason;
    }
    this.afterCommit(r, ends);
    return null;
  }

  private restBeat(key: string): ("rest")[] {
    const l = this.session?.obs().legal.find((x) => x.key === key);
    return l !== undefined && l.action.t === "offDuty" && l.action.what === "rest" ? ["rest"] : [];
  }

  /** `ends`: what the page said the end of this turn does, where that is what he pressed. */
  private afterCommit(r: Committed, ends: EndTurnPlan | null = null): void {
    // A fight that starts numbers its enemies from 1 again: what the store remembered of the last fight's is no one's
    // now. The join's look (a trunk fault): the Jungle Buzzard, enemy 1, was laid out at the height of an earlier fight's
    // enemy 1, the memory keeping that enemy and its figure under the uid while the hit points matched.
    if (tells(r.replay.events, "encounterStarted")) {
      this.enemies.clear();
      this.known = new Map();
      this.learnEnemies(r.after);
    } else this.learnEnemies(r.before, r.after);
    this.learnArrivals(r.replay.events, r.before);
    this.before = r.before;
    this.shownObs = this.together ?? r.before;
    if (r.before.screen.view === "encounter") this.lastEncounterObs = r.before.screen;
    if (r.after.screen.view === "encounter") this.lastEncounterObs = r.after.screen;
    this.status = null;
    this.announce = r.lines;
    this.lastEvents = r.replay.events;
    this.room9 = r.runEnded === "lost";
    const s = this.session;
    if (r.runEnded !== null && s !== null && s.mode === "run" && s.counted === null && this.counts(tuningOf(s.game))) s.keepCounted(this.remember(r.runEnded === "won", r.after.run, false));
    this.intents = intentsOf(r.before);
    // What his cards make of a move is what comes. Regression (Tar Street, 2026-12-25): the fire's sign said 8 with the cards
    // laid that let Lottie's door go in, 4 from END TURN on, and 8 came off him.
    for (const a of ends?.actors ?? []) if (a.arrival === null && !a.justIn && a.intent !== null) this.intents.set(a.uid === null ? "scene" : `e${a.uid}`, a.intent);
    this.scenery = stageAtReplay(r.before);
    this.replayAction = r.action;
    this.ask = null;
    this.presentedScreen = screenOf(r.before.screen);
    if (r.replay.beats?.includes("rest") === true) this.resting = true;
    this.slept = false;
    this.selected = null;
    this.aiming = null;
    this.inspectTarget = null;
    this.removal = null;
    this.pickedUp = null;
    this.reconcileStaging();
    this.lastKind = r.replay.kind;
    this.dealing = false;
    // A heavy enemy's act and a boss's fall are timed by its class (theme/weight.ts; the owner, 2026-12-07, BRIEF 5.16),
    // when the stage moves: with motion off nothing winds up or falls slower, so every enemy is timed as before (motion
    // look, defect 6: elite and boss turns ran 133 ms longer at off with nothing drawn in that time).
    // An enemy that cannot reach Augie from where it stands steps out first, and Augie dashes to a far one, as long as
    // the stage says (stage/reach.ts).
    // Rule 186: the step that ends an act holds the next act's day 1 behind the seam. Its events fold at once (the seam
    // plays from what they said), and the seam plays from the boss's close to the office.
    const plan = r.after.screen.view === "board" ? seamPlanOf(r.replay.events, this.session?.closeSays() ?? false, r.before, r.after) : null;
    if (plan !== null) {
      this.timeline.play(r.replay);
      this.timeline.finish();
      const due = withoutSeen(plan, new Set(this.session?.profile.scenesSeen));
      this.seam = { plan: due, phase: firstPhase(due) };
      this.enterPhase(this.seam.phase);
      this.emit();
      return;
    }
    // Whatever is still on show runs out first, and gives him no morning: he has pressed on.
    this.ownCase = false;
    this.timeline.end();
    this.ownCase = r.after.screen.view === "encounter" && tells(r.replay.events, "day");
    const known = this.known;
    const moves = motionLevel(this.settings.motion, systemReduced()) !== "off";
    const reach = stageReach(this).get();
    const weighs = (uid: number): Weight | null => {
      const id = known.get(uid)?.enemy;
      return id === undefined ? null : weightOf(id, this.game.content.enemies[id as EnemyId]?.role);
    };
    this.timeline.play(moves ? { ...r.replay, weight: weighs, ...(reach === null ? {} : { step: reach.step, dash: reach.dash }) } : r.replay);
    if (this.timeline.busy()) this.emit();
  }

  private onCue(d: Delivered): void {
    const obs = this.session?.obs() ?? null;
    const c = d.cue;
    // Nothing of the turn is told behind a beat's painting: it is gone as the next thing comes.
    if (this.beatPanel?.till !== undefined && d.at >= this.beatPanel.till) this.beatPanel = null;
    // His turn begins: what he takes up is his while the hand is dealt under it. A press meant for the foes' turn still
    // finds the buttons shut, and END TURN ends nothing until the hand lies.
    if (this.lastKind === "other" && !d.snap && this.timeline.kind() === "own") {
      this.lastKind = "own";
      this.dealing = true;
      this.shutsFor();
    }
    if (c.t === "beat") {
      // He sleeps from the dark on, and what the rest heals comes with the night's picture. A day with a case of its own
      // has its night at its day's end, and it stays dark until then.
      if (c.beat === "rest" && c.edge === "end" && obs?.screen.view === "board") {
        this.comeHome(obs);
        this.slept = true;
      }
    } else if (c.t === "block" && c.block === "day" && c.edge === "end" && this.ownCase && this.session !== null) {
      // A day with a case of its own starts it in the step that turned the day. He has his morning first: the close, the
      // walk home and the office, whose door goes on to the case. Regression (a player's log, 2026-12-22): "without a
      // press of mine, the next thing on the page was the last boss: no office, no morning, no look at my deck."
      this.ownCase = false;
      this.morning = { obs: this.session.morning(), name: this.caseNameNow()?.name ?? "" };
      this.comeHome(this.morning.obs);
      this.timeline.stop();
      this.emit();
      return;
    } else if (c.t === "block" && c.block === "encounterStart" && c.edge === "start" && obs !== null && obs.screen.view === "encounter") {
      this.actCard = null;
      // BUILD-WORDS W3: a followed lead goes straight to its fight (its card named the case); a case no lead card named
      // (a boss, a street case walked to) shows its name over the first frame.
      if (this.session?.followed() == null) this.nameTheCase();
      // The last case's picture is over. Regression (2026-12-03, VERIFY-client defect 10): the card before a followed
      // lead's fight played over the previous encounter's end (its turn, energy and last hand) under the new band.
      this.still = null;
    } else if (c.t === "event") {
      const e = c.event;
      if (e.e === "actStarted") {
        this.actCard = { act: e.act };
        this.still = null;
      } else if (e.e === "beatOpened" && e.panel !== undefined) {
        this.beatPanel = { panel: e.panel, till: d.at + d.dur };
      } else if (e.e === "ending" && obs !== null) {
        // The won run's ending (R9) plays through the cutscene player, over the account, from its first picture (K7); the last case's
        // close comes before it, where the step told one.
        if (this.session?.journal.at(-1)?.told?.scene == null) this.cutscene = endingScene(obs);
        else {
          this.seam = { plan: lastSeam(this.before, obs), phase: "close" };
          this.enterPhase("close");
        }
      }
      if (e.e === "arrived") this.hasCome(e.enemy);
      if (e.e === "encounterStarted") {
        this.presentedScreen = "encounter";
        this.still = null;
        this.shownObs = obs;
      } else if (e.e === "day" && obs !== null && obs.screen.view === "board") {
        if (!this.slept) this.comeHome(obs);
        this.slept = false;
      } else if (e.e === "intent" && obs !== null && obs.screen.view === "encounter") {
        const key = e.actor === null ? "scene" : `e${e.actor}`;
        const now = e.actor === null ? obs.screen.scene.intent : (obs.screen.enemies.find((x) => x.uid === e.actor)?.intent ?? null);
        this.intents.set(key, now);
      }
      this.scenery = stageOnEvent(this.scenery, e, obs, this.game.content);
    }
    // Keep the last presented encounter for the still picture after encounterEnded.
    if (d.view.encounter !== null) this.still = d.view.encounter;
    if (!d.snap) this.emit();
  }

  /**
   * A new day, `obs` the run on its board: what was done is told first where it tells a scene (§1.1; a day off's is its
   * picture with no words, W4), then the walk home to the office after a case. A case with nothing to tell or to show goes
   * straight to the walk.
   */
  private comeHome(obs: Observation): void {
    this.resting = false;
    this.presentedScreen = "board";
    this.shownObs = obs;
    const s = this.session;
    this.hub = this.wakesHere || s === null || s.told()?.scene == null ? { at: "office" } : toldDayOff(s.journal) || s.closeSays() ? { at: "close" } : { at: "walk" };
    this.wakesHere = false;
    this.page = 0;
  }

  /** From the office's door to the case today has of its own (`Snapshot.dayCase`). */
  toDayCase(): void {
    if (this.morning === null) return;
    this.session?.setOut();
    this.morning = null;
    this.drawer = null;
    this.timeline.goOn();
    this.emit();
  }

  private onSettle(): void {
    const s = this.session;
    if (s === null) return;
    // The player can act again: the record times the next action from here (ux look, 2026-12-06, defect 6).
    s.ready();
    const obs = s.obs();
    this.before = obs;
    this.shownObs = obs;
    // A fight that is over stands there still for a moment, as it ended.
    if (obs.screen.view === "encounter") this.intents = intentsOf(obs);
    this.scenery = stageSettled(obs, this.scenery) ?? this.scenery;
    this.replayAction = null;
    this.actCard = null;
    this.beatPanel = null;
    this.resting = false;
    this.presentedScreen = screenOf(obs.screen);
    if (obs.screen.view === "encounter") this.lastEncounterObs = obs.screen;
    if (this.timeline.lastFoldOk === false) this.errors.push(...this.timeline.errors.slice(-1));
    // §6.10: commit buttons stay inert for 300 ms after a replay the player did not start.
    if (this.lastKind === "other") this.shutsFor();
    if (this.dealing) this.endsFrom = this.deps.clock.now() + INERT_MS;
    this.dealing = false;
    this.emit();
  }

  private shutsFor(): void {
    this.inertUntil = this.deps.clock.now() + INERT_MS;
    if (this.inertTimer !== null) clearTimeout(this.inertTimer);
    this.inertTimer = setTimeout(() => {
      this.inertTimer = null;
      this.emit();
    }, INERT_MS + 10);
  }

  /** Shows the won run's ending at picture `n` (the graphics loop photographs each); a number past the last shows the account. */
  showEnding(n: number): void {
    const obs = this.session?.obs() ?? null;
    this.cutscene = obs === null ? null : endingScene(obs, n);
    this.emit();
  }

  /** Shows the card between acts over whatever is on screen (the graphics loop photographs it; R8). */
  showActCard(card: ActCard | null): void {
    this.actCard = card;
    this.emit();
  }

  /** Shows a beat's wordless panel (the graphics loop photographs the Ball's). */
  showBeatPanel(panel: BeatPanel | null): void {
    this.beatPanel = panel;
    this.emit();
  }

  /** A press or Space during a replay: the first plays the rest at 4 times speed, the second jumps to the end. Under a beat's painting it takes that away, and the turn goes on. */
  skip(): void {
    const till = this.beatPanel?.till;
    if (till !== undefined) {
      this.beatPanel = null;
      this.timeline.passes(till);
      this.emit();
      return;
    }
    this.timeline.skip();
    this.emit();
  }

  // -------------------------------------------------------------------------
  // Staging, selection, targeting (§6.1 to §6.3): client state, never sent until END TURN.

  /** Every card some legal end of turn can spend. */
  spendable(): ReadonlySet<number> {
    const out = new Set<number>();
    for (const l of this.session?.obs().legal ?? []) if (l.action.t === "endTurn") for (const u of parseSpendPayload(l.action.payload)!.spend) out.add(u);
    return out;
  }

  endTurnKey(): string | null {
    return this.session?.endTurnKey(this.staging.spend, false, this.staging.sent) ?? null;
  }

  /**
   * Puts a card in a spend slot, and on the step `to` if it was let go there: its symbols go to that one before any other.
   * A card in a slot already only goes to the other step.
   */
  stage(uid: CardUid, to: StepKey | null = null): void {
    const obs = this.session?.obs();
    if (obs === undefined || obs.screen.view !== "encounter") return;
    if (this.staging.spend.includes(uid)) {
      if (to === null) return;
      this.staging = { ...this.staging, sent: { ...this.staging.sent, [uid]: to } };
      this.reconcileStaging();
      return this.emit();
    }
    if (!this.spendable().has(uid)) {
      // The card goes back to the hand and the screen says no: words beside it say nothing more (a reader, 2026-12-24).
      return this.refuse(null);
    } else if (!takesMore(obs.screen, this.staging.spend.length)) {
      return this.refuse("Your spend slots are full.");
    } else {
      this.staging = { ...this.staging, spend: [...this.staging.spend, uid], sent: to === null ? this.staging.sent : { ...this.staging.sent, [uid]: to } };
      this.laid = [...this.laid.filter((x) => x.uid !== uid), { uid, after: this.session!.journal.length }];
      this.stagedTurn = obs.screen.turn;
      this.status = null;
      if (this.selected === uid) this.selected = null;
      this.reconcileStaging();
    }
    this.emit();
  }

  unstage(uid: CardUid): void {
    const { [uid]: _, ...sent } = this.staging.sent;
    this.staging = { ...this.staging, spend: this.staging.spend.filter((u) => u !== uid), sent };
    this.keepLaid();
    this.emit();
  }

  private endArmedNow(): EndGuard | null {
    const a = this.endArm;
    return a === null || a.staging !== this.staging || a.revision !== (this.session?.revision ?? -1) ? null : a.kind;
  }

  /**
   * The first press of a guarded END TURN (SPEC §6.8). It holds until the staging or the game changes, or Esc or BACK
   * takes it back. Regression (2026-12-06, hub look): a kill's arm lapsed after 3 seconds, so a second press made
   * after reading THIS KILLS YOU. PRESS AGAIN armed it again, and the turn would not end.
   */
  armEndTurn(kind: EndGuard): void {
    this.endArm = { kind, revision: this.session?.revision ?? -1, staging: this.staging };
    this.emit();
  }

  /** BACK on the first encounter's prompt, or Esc. */
  disarmEndTurn(): void {
    this.endArm = null;
    this.emit();
  }

  /**
   * A press on a step: it goes first with everything that comes, and a press on the one that does takes the mark off
   * (Session.putFirst). During a replay the press hurries that along, as every press does.
   */
  markFirst(key: StepKey): void {
    if (this.interceptsInput()) return this.skip();
    if (this.isInert()) return;
    const screen = this.session?.obs().screen;
    if (screen?.view === "encounter") this.putFirst(screen.first === key ? null : key);
  }

  /** The keyboard's way to the same: the next step that takes symbols is marked, and after the last none is. */
  markNext(): void {
    const screen = this.session?.obs().screen;
    if (screen?.view !== "encounter" || this.interceptsInput()) return;
    const steps = [...screen.beats.flatMap((b) => b.steps), ...(screen.optional === null ? [] : [screen.optional])].map((s) => s.key).filter((k) => this.session!.isLegal(firstKey(k)));
    if (steps.length > 0) this.putFirst(steps[steps.indexOf(screen.first!) + 1] ?? null);
  }

  private putFirst(key: StepKey | null): void {
    const s = this.session!;
    if (this.timeline.busy()) this.timeline.finish();
    if (!s.putFirst(key)) return;
    this.before = this.shownObs = s.obs();
    this.emit();
  }

  /** Sets the staging directly (the test hook `stage`), the optional step marked to go first or no step. */
  setStaging(spend: readonly CardUid[], optionalFirst = false): void {
    const screen = this.session?.obs().screen;
    const first = optionalFirst && screen?.view === "encounter" ? (screen.optional?.key ?? null) : null;
    if (screen?.view === "encounter" && (screen.first ?? null) !== first) this.putFirst(first);
    this.staging = { spend: [...spend], sent: {} };
    this.laid = spend.map((uid) => ({ uid, after: this.session?.journal.length ?? 0 }));
    this.stagedTurn = this.session?.obs().screen.view === "encounter" ? (this.session.obs().screen as EncounterView).turn : -1;
    this.emit();
  }

  /**
   * §6.3.5: after every step, keep what is staged while it can still be spent. While a card's choice waits (a scry, a
   * card to put on top, a card to Exhaust) no end of turn is legal, so the set is held as it stands until the choice is
   * answered (the owner, 2026-12-06, BRIEF 5.12: "When I do card scry it shouldn't move cards that I've placed in the
   * (I guess) symbol box back into the main deck"; every staged card went back the moment a card opened a choice, each
   * "returned: spend limit"). Then a staged card the step took away, or one no legal end of turn spends now, goes back
   * with a line saying why, and while the set is still too many the newest goes back.
   */
  private reconcileStaging(): void {
    this.staging = this.stillStaged();
    this.keepLaid();
  }

  private stillStaged(): Staging {
    const obs = this.session?.obs();
    if (obs === undefined || obs.screen.view !== "encounter") return NO_STAGING;
    const enc = obs.screen;
    if (enc.turn !== this.stagedTurn) {
      this.stagedTurn = enc.turn;
      return NO_STAGING;
    }
    const s = this.session!;
    if (this.staging.spend.length === 0) return this.staging;
    const spendable = this.spendable();
    const why: string[] = [];
    let spend = this.staging.spend.filter((u) => {
      const gone = enc.pending === null ? unstagedWhy(enc, u, spendable) : leftHandWhy(enc, u);
      if (gone !== null) why.push(gone);
      return gone === null;
    });
    // A card has to be chosen from the hand, and every card left in it is staged: they lie in the hand again to be chosen
    // from (a player's log, 2026-12-23: empty places, END TURN gray, and nothing to press).
    const waits = enc.pending !== null && enc.pending.choice !== "scryPlace" && !obs.legal.some((l) => l.action.t === "doneChoosing");
    // A card that may go on the case at once, over the limit, leaves the slot it was put in.
    const asked = enc.pending === null || enc.pending.choice === "scryPlace" ? [] : (enc.pending.cards ?? []).map((c) => c.card);
    spend = spend.filter((u) => !asked.includes(u));
    if (waits && enc.hand.length > 0 && enc.hand.every((h) => spend.includes(h.uid))) spend = spend.filter((u) => !enc.hand.some((h) => h.uid === u));
    if (enc.pending === null) {
      while (spend.length > 0 && s.endTurnKey(spend, false) === null) {
        const back = spend[spend.length - 1]!;
        spend = spend.slice(0, -1);
        why.push(`${nameIn(enc, back)} went back to your hand: a spend slot closed.`);
      }
    }
    if (why.length > 0) this.status = why.join(" ");
    return { spend, sent: enc.pending === null ? this.sentStill(spend) : this.staging.sent };
  }

  /**
   * What lies in the slots is saved with the run. Regression (a player by hand, 2026-12-27): a page opened again in the
   * middle of a turn had the money he had paid on a step, and the cards he had laid for it back in the hand, unsaid.
   */
  private keepLaid(): void {
    const { spend, sent } = this.staging;
    const cards = spend.flatMap((uid) => this.laid.filter((x) => x.uid === uid));
    this.session?.keepLaid(cards.length === 0 ? null : { turn: this.stagedTurn, cards, sent });
  }

  /** The cards of a run opened again, back in the slots he had laid them in: what still can lie there. */
  private laysAgain(was: Laid): void {
    this.laid = was.cards;
    this.stagedTurn = was.turn;
    this.staging = { spend: was.cards.map((c) => c.uid), sent: was.sent };
    this.reconcileStaging();
    this.emit();
  }

  /** Of the cards put on a step, those whose step still takes symbols: a step filled or passed over lets go of its cards. */
  private sentStill(spend: readonly CardUid[]): SentTo {
    return Object.fromEntries(spend.flatMap((u) => {
      const to = this.staging.sent[u];
      return to !== undefined && this.session!.endTurnKey([u], false, { [u]: to }) !== null ? [[u, to]] : [];
    }));
  }

  select(uid: CardUid | null): void {
    this.selected = this.selected === uid ? null : uid;
    this.aiming = null;
    if (this.selected !== null) {
      this.caseName = null;
      this.status = null;
      this.timeline.comeOn();
    }
    this.emit();
  }

  /**
   * He carries a card: why the last thing was refused is no longer said (on a phone it lay over the card), and a card that
   * was up lies down. Regression (played by finger, 2026-12-23): a card opened and then dragged stood on the page twice.
   */
  carries(): void {
    this.timeline.comeOn();
    if (this.status !== null) this.setStatus(null);
    if (this.selected !== null) this.select(null);
  }

  aim(uid: CardUid, stops = false): void {
    this.timeline.comeOn();
    this.selected = uid;
    this.caseName = null;
    this.aiming = uid;
    this.aimAt = null;
    this.aimStops = stops;
    this.emit();
  }

  /** Points the aim at an enemy (pointer, focus, or Left and Right); its preview draws on it (§6.2). */
  setAimAt(uid: number | null): void {
    if (this.aimAt === uid) return;
    this.aimAt = uid;
    this.emit();
  }

  /** Esc: close a panel first, then cancel aiming or selection (§6.12). Never skips a choice. */
  /** Puts down what is open or picked up, the last first. False where nothing was; what still plays then goes to its end. */
  cancel(): boolean {
    let put = true;
    if (this.drawer !== null) this.drawer = null;
    else if (this.endArmedNow() !== null) this.endArm = null;
    else if (this.inspectTarget !== null) this.inspectTarget = null;
    else if (this.removal !== null) this.removal = null;
    else if (this.pickedUp !== null) this.pickedUp = null;
    else if (this.aiming !== null) this.aiming = null;
    else if (this.selected !== null) this.selected = null;
    else {
      put = false;
      if (this.timeline.busy()) this.timeline.finish();
    }
    this.emit();
    return put;
  }

  /** The card whose laying in a spend slot was the last thing he did, or null: it lies there still, and nothing was done since. */
  private lastLaid(): CardUid | null {
    const last = this.laid.findLast((x) => this.staging.spend.includes(x.uid));
    return last !== undefined && last.after === this.session?.journal.length ? last.uid : null;
  }

  private takesBack(): string | null {
    const laid = this.lastLaid();
    const enc = this.session?.obs().screen;
    return laid !== null && enc?.view === "encounter" ? `${nameIn(enc, laid)} put in a spend slot` : (this.session?.undoTakes() ?? null);
  }

  /**
   * Takes back what his last press did. In the turn he is in, the table goes back by it; any other page, and another turn,
   * stands as it stood when he pressed: nothing on it is told, paid or played again. A card laid in a spend slot since then
   * comes back to the hand first. Regression (a first player on a phone, 2026-12-24): the act before it was taken back, and
   * the card stayed where it lay.
   */
  undo(): boolean {
    const laid = this.lastLaid();
    if (laid !== null) {
      this.unstage(laid);
      return true;
    }
    return this.goes((s) => s.undo(this.place()));
  }

  /** The way back as a list, or null: none is open. */
  way(): WayList | null {
    const way = this.wayOpen ? (this.session?.way() ?? null) : null;
    return way === null ? null : wayOf(way);
  }

  /** Opens the way back where a run has one (REGULAR), or shuts it. */
  openWay(open: boolean): void {
    const can = open && this.session?.wayThere() === true;
    if (can === this.wayOpen) return;
    this.wayOpen = can;
    this.emit();
  }

  /** A line of the way back was pressed: he stands there again, and the list stays. */
  goTo(at: number): void {
    this.goes((s) => s.goTo(at, this.place()));
  }

  /** Where on the page he stands. */
  private place(): Place {
    return { hub: this.hub, page: this.page, ask: this.ask, mapFrom: this.mapFrom, known: this.known, encounter: this.lastEncounterObs, still: this.still };
  }

  /** He goes back, or forward again, to another moment of the run, and the page stands as it stood there. */
  private goes(to: (s: Session) => Gone | false): boolean {
    const s = this.session;
    if (s === null) return false;
    const was = s.obs();
    const back = to(s);
    if (back === false) {
      this.emit();
      return false;
    }
    if (back.uncounts !== null) writePast(this.deps.storage, (this.pastNow = withoutRun(storedPast(this.deps.storage) ?? this.pastNow, back.uncounts)));
    const obs = s.obs();
    const sameTurn = was.screen.view === "encounter" && obs.screen.view === "encounter" && was.screen.turn === obs.screen.turn && was.run.day === obs.run.day && was.run.act === obs.run.act;
    if (sameTurn) {
      this.timeline.back(s.view());
      // Whoever had not come in yet is nobody again, and his number may be another's.
      this.enemies = new Map(back.place?.known ?? this.enemies);
      this.known = new Map(this.enemies);
      this.learnEnemies(obs);
    } else this.standsAgain(s, back.place);
    this.before = obs;
    this.shownObs = obs;
    this.intents = intentsOf(obs);
    this.scenery = stageOf(obs);
    this.presentedScreen = screenOf(obs.screen);
    this.selected = null;
    this.aiming = null;
    this.reconcileStaging();
    this.emit();
    return true;
  }

  /** The page of another turn, case or stop, still and with nothing over it, as he stood at `place`. */
  private standsAgain(s: Session, place: Place | null): void {
    goesBack();
    this.timeline.drop(s.view());
    this.wentBack++;
    const obs = s.obs();
    const { hub, page, ask, mapFrom, known, encounter, still } = place ?? { hub: { at: "office" }, page: 0, ask: null, mapFrom: null, known: new Map<number, KnownEnemy>(), encounter: null, still: null };
    this.hub = hub;
    this.page = page;
    this.mapFrom = mapFrom;
    this.ask = ask;
    this.enemies = new Map(known);
    this.known = known;
    this.learnEnemies(obs);
    this.lastEncounterObs = obs.screen.view === "encounter" ? obs.screen : encounter;
    this.still = still;
    this.room9 = false;
    this.seam = null;
    this.cutscene = null;
    this.actCard = null;
    this.beatPanel = null;
    this.morning = null;
    this.ownCase = false;
    this.resting = false;
    this.slept = false;
    this.removal = null;
    this.pickedUp = null;
    this.inspectTarget = null;
    this.drawer = null;
    this.status = null;
    this.announce = [];
    this.lastEvents = [];
    this.replayAction = null;
    this.caseName = null;
    this.inertUntil = this.endsFrom = 0;
  }

  openDrawer(k: DrawerKind | null): void {
    if (k !== null && this.drawer !== k && keptIn(k) === null) this.look(PILES.has(k) ? `pile:${k}` : `drawer:${k}`);
    this.drawer = this.drawer === k ? null : k;
    this.emit();
  }

  /** Opens or closes the Fence's removal dialog; `pick` chooses the card REMOVE will send. */
  setRemoval(r: { readonly pick: CardUid | null } | null): void {
    this.removal = r;
    this.emit();
  }

  /** Picks a card of the desk or a thing at the door up, by the key that would work on it or buy it, or puts it back. Nothing is spent by it. */
  pickUp(key: string | null): void {
    this.pickedUp = key;
    this.emit();
  }

  inspect(t: InspectTarget | null): void {
    if (t !== null) this.look(t.kind === "enemy" ? `enemy:e${t.uid}` : t.kind === "waiting" ? `enemy:${t.key}` : t.kind === "scene" ? "enemy:scene" : `step:${t.key}`);
    // Once an enemy's panel has opened, its plate's tooltip stops saying a press opens it (profile.ts ENEMY_PRESS).
    if (t?.kind === "enemy") this.session?.markTaught(ENEMY_PRESS);
    this.inspectTarget = t;
    this.emit();
  }

  /** He is refused what he asked for, and told why. */
  refuse(why: string | null): void {
    this.noes++;
    this.setStatus(why);
  }

  setStatus(line: string | null): void {
    this.status = line;
    this.emit();
  }

  setSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch };
    if (patch.record !== undefined) {
      this.deps.runlog?.setEnabled(patch.record);
      // Off, the run on screen stays home from here: nothing more of it is sent (session.ts).
      if (!patch.record) this.session?.stayHome();
    }
    this.timeline.speed = this.settings.speed;
    setText(this.settings.text);
    writeSettings(this.deps.storage, this.settings);
    this.emit();
  }

  resetSettings(): void {
    this.setSettings(DEFAULT_SETTINGS);
  }

  markRoom9(scene: string): void {
    this.session?.markRoom9(scene);
    this.emit();
  }

  private clearUi(): void {
    this.staging = NO_STAGING;
    this.selected = null;
    this.aiming = null;
    this.drawer = null;
    this.removal = null;
    this.pickedUp = null;
    this.inspectTarget = null;
    this.status = null;
    this.announce = [];
    this.caseName = null;
    this.resting = false;
    this.still = null;
    this.lastEvents = [];
    this.endArm = null;
    this.wayOpen = false;
  }
}
