// The session (SPEC §3.1 `Session`): holds the GameState, calls core's `step`,
// and hands the rest of the client only what a player may see: the
// Observation, the legal actions by key and name, `playerEvents` for the
// timeline, `playerView` for the fold, narration lines, and previews run on
// public samples. Nothing outside this file reads the GameState.
//
// Every accepted step and every undo writes the save synchronously (§3.5),
// except in a lesson and fixtures, which never touch the slot.

import type { Action, ActionKey, BoardView, CardUid, CaseId, DealId, Difficulty, EndTurnPlan, EnemyId, EnemyUid, EventBlock, Game, GameState, LeadId, LogEntry, Observation, PatternView, SentTo, StepKey, TuningName, View } from "@yard/core";

import { NO_DEALS, actionKey, callerTomorrow, endTurnPlan, enemyPattern, gameForRun, legalAction, lookClosedOffDuty, lookOffDuty, newRun, observe, playerEvents, playerView, publicSample, redrawOtherwise, scenePattern, seed, spendAction, spendPayload, step, supposeHidden, turnsOnUnseen, waitingPattern, wastedSpend, waysHidden, waysUnseen, withFirst, withOpenStarted } from "@yard/core";
import type { ClientInfo, RecorderState, RunLogSetup, TallyState } from "@yard/protocol";
import { RunRecorder, actionNames, nameActions, narrate, runLogFromActions, setupOf, spokenName, stateHash } from "@yard/protocol";
import type { Replay, ReplayKind } from "../timeline/timeline.ts";
import type { BeatKind } from "../timeline/cue.ts";
import type { Preview } from "../preview/preview.ts";
import { PREVIEW_SEED, andThrown, eventsOf, pinsOwe, previewAction, revealOf } from "../preview/preview.ts";
import type { City } from "./city.ts";
import { cityOf } from "./city.ts";
import type { Filled, NoteDay } from "./found.ts";
import { casebook, filledIn, filledLately, findingsOf, flagsIn, unread } from "./found.ts";
import type { JournalEntry } from "./journal.ts";
import { goneIn, toldAtOnce } from "./journal.ts";
import { firstIn, firstKey } from "./first.ts";
import type { ClientProfile } from "./profile.ts";
import type { RunEnd } from "./past.ts";
import { afterRunEnded, beaterOf } from "./profile.ts";
import type { CaseReceipt } from "./receipt.ts";
import { findSettled, owedBy, receiptOf } from "./receipt.ts";
import type { Envelope, KeyValueStore } from "./save.ts";
import type { Eve } from "./eve.ts";
import { eveOf } from "./eve.ts";
import type { Laid } from "./save.ts";
import type { Tale } from "../../../../shell/src/kept/story.ts";
import type { Delta } from "../../../../shell/src/session/delta.ts";
import { deltaOf, patched } from "../../../../shell/src/session/delta.ts";
import { storyFits, taleBegins, taleGoesOn, talePickedUp } from "./kept.ts";
import { envelopeOf, writeSave } from "./save.ts";
import { takenBack } from "./takes.ts";
import type { Ahead, Gone, Step } from "./undo.ts";
import { isUndoable, movedOn } from "./undo.ts";
import { RunLogBox } from "./runlog.ts";
import { marksOf } from "./marks.ts";
import type { LastPress } from "../../run/hindsight.ts";
import { readBack } from "../../run/hindsight.ts";
import type { Told } from "@yard/content-noir";
import { noirCity, toldFromState, toldOf } from "@yard/content-noir";
import { plateKeyOf } from "../assets/resolve.ts";
import { pageStory, withoutHeld } from "../told.ts";
import type { Cutscene, CutsceneId } from "../app/seam.ts";
import type { Place } from "../app/store.ts";
import { flatEvents, sceneOf, scenesOf } from "../app/seam.ts";

/** Whose pattern a panel or a tooltip shows: an enemy on the board, the enemy of a waiting figure, or the Scene. */
export type PatternOwner = { readonly of: "enemy"; readonly uid: EnemyUid } | { readonly of: "waiting"; readonly enemy: EnemyId; readonly cast: string | null } | { readonly of: "scene" };

/** "run" writes the save; "guided" is one position of the lesson (run/teach); "fixture" is a test or example load. */
export type SessionMode = "run" | "guided" | "fixture";

/** A way through a lesson, as the keys of its actions in order: the page marks the next one while the player keeps to it. */
export type Guide = readonly ActionKey[];

export type Committed = {
  readonly ok: true;
  readonly replay: Replay;
  /** playerView of the state before the step: where the replay starts. */
  readonly from: View;
  readonly action: Action;
  readonly before: Observation;
  readonly after: Observation;
  readonly lines: readonly string[];
  /** The run ended with this step. */
  readonly runEnded: "won" | "lost" | null;
};

export type Refused = { readonly ok: false; readonly reason: string };

/** SPEC §3.2 rule 2. */
export const NO_LONGER_POSSIBLE = "That is no longer possible.";

/** Whether two samples end the turn alike in all the page says of it beforehand. */
function samePlan(a: EndTurnPlan | "over" | null, b: EndTurnPlan | "over" | null): boolean {
  const said = (p: EndTurnPlan | "over" | null) => (p === null || p === "over" ? p : [p.lost, p.falls, p.closes, p.closesThen, p.total, p.afterBlock, p.gold ?? 0, p.landing, p.foes, p.actors.map((x) => [x.uid, x.acts, x.hits])]);
  return JSON.stringify(said(a)) === JSON.stringify(said(b));
}

/** Why his last step stands (lines.ts `STANDS` says it): what ends the way on REGULAR, and on HARD outside a case and in one. */
export type Stands = "case" | "won" | "save" | "stop" | "seen";

/** One press of his: `press` is the same for all that one press does, and `place` is where on the page he stood (undo.ts `Step`). */
export type Pressed = { readonly press: number; readonly place: Place | null };

/** The moves whose doing the page shows beforehand (`previewPlay`). */
const PREVIEWED: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);

/**
 * The steps whose replay leaves the controls live (SPEC §6.10): what he does himself in his turn. Regression (a player's
 * log, 2026-12-22): a step is paid for "as often as you like", and the second press inside a second only hurried the
 * first one's replay along.
 */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "mech", "scryPlace", "chooseCard", "chooseStep", "doneChoosing"]);

function hasRunEnded(entries: readonly LogEntry[]): "won" | "lost" | null {
  for (const x of entries) {
    if ("block" in x) {
      const r = hasRunEnded(x.children);
      if (r !== null) return r;
    } else if (x.e === "runEnded") return x.result;
  }
  return null;
}

export type SessionInit = {
  readonly mode: SessionMode;
  readonly store: KeyValueStore | null;
  readonly profile: ClientProfile;
  readonly journal?: readonly JournalEntry[];
  readonly receipt?: CaseReceipt | null;
  readonly guide?: Guide;
  /** Where a run's record goes (runlog.ts); a run with none is not recorded. Only "run" sessions record. */
  readonly runlog?: RunLogBox | null;
  /** The recorder saved with the run; "off": the run is not recorded (save.ts Envelope.rec). */
  readonly rec?: RecorderState | "off" | null;
  /** The run's record is for this browser alone, as saved with it (save.ts Envelope.home). */
  readonly home?: boolean;
  /** What the run's end did to the player's count, as saved with it (save.ts Envelope.end). */
  readonly end?: RunEnd | null;
  /** The profile from before the run was lost, as saved with it (save.ts Envelope.unlost). */
  readonly unlost?: ClientProfile | null;
  /** What the day told that began the case he stands in, as saved with the run (save.ts Envelope.eve). */
  readonly eve?: Eve | null;
  /** How many of the run's last steps go back, as saved with it (save.ts Envelope.back). */
  readonly back?: number;
  /** The casebook's lines he has looked at, as saved with the run (save.ts Envelope.read). */
  readonly read?: readonly string[];
  /** The client the run is played on, named in a new run's record (format.ts ClientInfo). */
  readonly client?: ClientInfo;
  /** The run's story until here (kept.ts). */
  readonly tale?: Tale | null;
  /** The same as saved with the steps that go back (save.ts Envelope.was). */
  readonly was?: Delta | undefined;
};

/** After how many saves it is asked again whether the run's story still finds room in them. */
const ROOM_EVERY = 20;

/** A step's events that close a chunk of the record (BRIEF 5.13): a case's beginning, which settles all that was chosen before it, and its end, a new day, the run's end. */
function chunkEnds(entries: readonly LogEntry[]): boolean {
  for (const x of entries) {
    if ("block" in x) {
      if (chunkEnds(x.children)) return true;
    } else if (x.e === "encounterStarted" || x.e === "encounterEnded" || x.e === "day" || x.e === "runEnded") return true;
  }
  return false;
}

export class Session {
  /** The game the run plays: the page's game under the variant the run's state names (core gameForRun; BUILD.md V1). */
  readonly game: Game;
  readonly mode: SessionMode;
  private state: GameState;
  /** The state before the newest step. */
  private prior: GameState | null = null;
  private observation: Observation;
  private names: ReadonlyMap<string, string> | null = null;
  /** What he can take back, first to last: every step since the last that stands. Not saved: a run opened again does them over (`behind`). */
  private steps: Step[] = [];
  /** What he went back over, the next first: the way forward again, until he does something else. */
  private ahead: Ahead[] = [];
  /** Where on the page he stood as he first went back, and the run's day then: the last step may have ended the one it was taken on. */
  private newest: Place | null = null;
  private newestDay = 0;
  /** The way back of a run opened again, while it is being done over from the run's start (`recall`). */
  private behind: Generator<void, { readonly steps: readonly Step[]; readonly folds: readonly TallyState[] } | null> | null = null;
  /** How many steps `behind` will bring: a save written before it has, says so again. Undefined for a run on REGULAR saved before they were counted. */
  private readonly owed: number | undefined;
  /** Why the way back begins where it does, when that is not the run's start: it is where he is, or the save could not be done over. */
  private cut: "stop" | "save" = "stop";
  /** Of a run just lost that he can go back into: his profile as it was before it ended. */
  private unlost: ClientProfile | null;
  /** The day that began the case he stands in, until he does anything in it (eve.ts). */
  eve: Eve | null;
  /** What lies in his spend slots (save.ts). */
  laid: Laid | null = null;
  private readonly store: KeyValueStore | null;
  /** While he goes forward over many steps only where he comes to is worth a save. */
  private onTheWay = false;
  private readonly guide: Guide;
  /** How far along its guide the session is; past its end once the player has gone his own way. */
  private guideAt = 0;
  private readonly previews = new Map<string, unknown>();
  revision = 0;
  journal: JournalEntry[];
  profile: ClientProfile;
  /** The press that lost the run, and what it was pressed on; not kept in the save, since Room 9 follows it at once. */
  private lastPress: LastPress | null = null;
  receipt: CaseReceipt | null;
  /** What this run's end did to the player's count (past.ts), or null: it goes on, or it does not count. */
  counted: RunEnd | null;
  /** The casebook's lines he has looked at. */
  read: ReadonlySet<string>;
  /** The last save error, shown on the run bar ("Not saving: ..."). */
  saveError: string | null = null;
  /** The newest day's telling (office-and-city.md §11.4): the journal's last, else rebuilt from the state. */
  private toldNow: Step["told"] = null;
  /** The run's record (BRIEF 5.13) and where it goes; null when this session records nothing. */
  private readonly box: RunLogBox | null;
  private recorder: RunRecorder | null = null;
  /**
   * The run is not recorded, and never will be: it was saved so (`rec: "off"`), by a build that recorded nothing while
   * RECORD RUNS was off.
   */
  private unrecorded = false;
  /** The run's record is for this browser alone, and nothing more of it is sent: RECORD RUNS was off as it began, or has been since (`stayHome`). */
  private home = false;
  /** The run's story until here (kept.ts); null for a run that is not recorded, which nobody can keep. */
  private tale: Tale | null = null;
  private story = { room: false, saves: 0 };
  /** The story before the steps that `behind` will bring, as the save had it (save.ts Envelope.was). */
  private readonly storyOwed: Delta | undefined;

  constructor(game: Game, state: GameState, init: SessionInit) {
    // The retune's ask (gameplay-client-asks.md, named tunings): every step, observe and legal action of a run is on
    // the game under its variant, so a run started under extra loose plays extra loose after a reload too.
    this.game = gameForRun(game, state.run);
    this.state = state;
    this.mode = init.mode;
    this.store = init.store;
    this.profile = init.profile;
    this.journal = [...(init.journal ?? [])];
    this.receipt = init.receipt ?? null;
    this.counted = init.end ?? null;
    this.unlost = init.unlost ?? null;
    this.eve = init.eve ?? null;
    this.owed = init.back;
    this.tale = init.tale ?? null;
    this.storyOwed = init.was;
    this.read = new Set(init.read ?? []);
    this.guide = init.guide ?? [];
    this.observation = observe(this.game, state);
    this.toldNow = this.toldOfJournal();
    this.box = init.mode === "run" ? (init.runlog ?? null) : null;
    // Switched off since it was saved (on another page), the run stays home from here.
    this.home = init.home === true || this.box?.enabled === false;
    const rec = init.rec ?? null;
    if (this.box !== null && rec === "off") this.unrecorded = true;
    else if (this.box !== null && rec !== null && rec !== "off") this.recorder = RunRecorder.resume(this.game, rec, this.box.now);
  }

  /** The journal's last telling, or for a save with none (a frame) the day rebuilt from the state. */
  private toldOfJournal(): { readonly told: Told; readonly place: string | null } | null {
    const last = this.journal.findLast((e) => e.told !== undefined);
    if (last?.told !== undefined) return { told: withoutHeld(last.told), place: last.place ?? null };
    const r = this.state.run;
    if (this.state.screen.screen !== "board") return null;
    return toldFromState(pageStory, this.game.content, {
      act: r.act,
      day: r.day,
      flags: r.flags,
      offered: r.offered,
      board: r.leads.map((l) => l.lead),
      last: r.lastEncounter,
      closed: r.closed,
      lastOffDuty: r.actLog.lastOffDuty,
    });
  }

  /** The newest day's telling: the close scene and the office's passages (null before the first day turns). */
  told(): Told | null {
    return this.toldNow?.told ?? null;
  }

  /**
   * Whether the newest close has anything on it: words, a found thing, a lead, or the receipt of a case with no reward
   * screen. Regression (a player's log, 2026-12-22): Act 2's boss closed on his empty hall, "no word and no button".
   */
  closeSays(): boolean {
    const scene = this.told()?.scene ?? null;
    return scene !== null && (scene.lines.length > 0 || scene.picture !== undefined || scene.leads.length > 0 || toldAtOnce(this.journal));
  }

  /**
   * The morning of a day that has a case of its own (the boss's, an act's late case), which the rules have begun as the
   * day turned: the run as its office shows it, with no lead to follow, no day off to take and nobody waiting.
   */
  morning(): Observation {
    // Nor are the cards his own that the case has lent him. Regression (2026-12-25): on Captain Royce's day the deck on his
    // desk had the pen's "Sign It" in it, a card he had never seen.
    const deck = Object.fromEntries(Object.entries(this.state.run.deck).filter(([, c]) => c.lifetime === "run"));
    const o = observe(this.game, { ...this.state, run: { ...this.state.run, deck }, screen: { screen: "board" } });
    if (o.screen.view !== "board") return o;
    const { caller: _nobody, door: _noSeller, ...board } = o.screen;
    return { ...o, legal: [], screen: { ...board, leads: [], mustFollow: null, offDutyUsable: 0, offDutyNot: `“${this.caseTitle() ?? ""}” is today` } };
  }

  /**
   * The wall map as it is on any page of the run, to be looked at and nothing more (run/hub/MapOver.tsx): today's leads,
   * what the act holds and when, and where he is. A page that has taken the day counts his days off from tomorrow.
   * `past`: as it was before the newest step, for the pages between two acts that still stand in the one that ended.
   */
  city(past = false): City {
    const state = past && this.prior !== null ? this.prior : this.state;
    return this.cached(`city|${state === this.state ? "now" : "past"}`, () => cityOf(this.game, state));
  }

  /** The cutscenes this run has seen, in the order played (rule 186), as the notebook plays them again. */
  scenes(): Cutscene[] {
    return scenesOf(this.game, this.state.run);
  }

  /** One cutscene this run has seen, from its first picture, or null. */
  scene(id: CutsceneId): Cutscene | null {
    return sceneOf(this.game, this.state.run, id);
  }

  /** The painted place of the fight just finished, which its reward is chosen in (a gift, where whoever gives it stands: a caller's own place, else the office); null before the run's first ends. */
  room(): string | null {
    const s = this.state.screen;
    if ((s.screen === "reward" && s.stays === true) || (s.screen === "study" && s.then?.stays === true)) {
      if (s.screen === "reward" && s.queue[0]?.choice === "card" && s.queue[0].asked !== undefined) return this.game.content.informant!.at;
      const { called, door } = this.state.run;
      const caller = door?.now?.sold === true ? undefined : this.game.content.callers?.list.find((c) => c.id === called?.at(-1)?.id);
      return caller?.at ?? noirCity.office.picture;
    }
    const last = this.state.run.lastEncounter;
    return last === null ? null : plateKeyOf(last.case, this.state.run.act);
  }

  /** The picture the newest close scene stands on, or null. */
  toldPlace(): string | null {
    return this.toldNow?.place ?? null;
  }

  /** The lead followed into the current case and what it paid, as the board showed it, or null (a cold open, the beat). */
  followed(): JournalEntry["followed"] | null {
    const i = this.journal.findLastIndex((e) => e.followed !== undefined || e.t === "walkBeat" || e.told !== undefined);
    return i < 0 ? null : (this.journal[i]!.followed ?? null);
  }

  /**
   * The case on screen's name as this run says it: the title of the lead followed into it, else the case's own (a cold
   * open, a boss, the beat), or null off a case. The words table's rule (sections/act1.pictures.md: "the log and the
   * Casebook name a case by the lead the run followed ... so a run sees one name for one case"); the words build's
   * lookers (2026-12-09) followed The Fire Bell into a fight, receipt and log that said Smoke Over Tar Street.
   */
  caseTitle(obs: Observation = this.observation, lead: LeadId | null = this.followed()?.lead ?? null): string | null {
    if (obs.screen.view !== "encounter") return null;
    return this.leadTitle(lead, obs.screen.case.id) ?? obs.screen.case.name;
  }

  /** A followed lead's title when it leads to `caseId`, else null. */
  private leadTitle(lead: LeadId | null, caseId: CaseId): string | null {
    if (lead === null) return null;
    const def = this.game.content.leads[lead];
    if (def === undefined) return null;
    const cases = def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case);
    return cases.includes(caseId) ? def.title : null;
  }

  /** The steps filled so far in the case the run is in, or has just closed, in the order they filled, those that filled at once together. */
  filled(id: CaseId): readonly (readonly StepKey[])[] {
    return filledLately(this.journal, id);
  }

  /** Whether the current case was reached by walking the beat (rule 111). */
  walked(): boolean {
    const i = this.journal.findLastIndex((e) => e.followed !== undefined || e.t === "walkBeat" || e.told !== undefined);
    return i >= 0 && this.journal[i]!.t === "walkBeat";
  }

  /** A new run (§3.3): the state is already inside the cold open, with no events. `tuning` is its variant (default: the game's own). */
  static newRun(game: Game, setup: { readonly seed: number; readonly difficulty: Difficulty; readonly coldOpen?: string; readonly tuning?: TuningName }, init: SessionInit): Session {
    // The run in the slot this one overwrites is abandoned, and its record kept (BRIEF 5.13).
    if (init.mode === "run") init.runlog?.abandonSaved(game);
    const state = newRun(game, {
      seed: seed(setup.seed >>> 0),
      difficulty: setup.difficulty,
      profile: init.profile,
      ...(setup.coldOpen === undefined ? {} : { coldOpen: setup.coldOpen as GameState["run"]["coldOpen"] }),
      ...(setup.tuning === undefined ? {} : { tuning: setup.tuning }),
    });
    // Rule 150: a cold open counts as seen once started, so abandoning the run for a new one does not deal it again.
    const profile = init.mode === "run" ? withOpenStarted(init.profile, state.run.coldOpen) : init.profile;
    const s = new Session(game, state, { ...init, profile, rec: null });
    const box = s.box;
    if (box !== null)
      s.recorder = RunRecorder.start(
        s.game,
        {
          runId: box.newRunId(),
          // Nobody's: a run that is never sent makes no name for its player.
          playerId: s.home ? "" : box.playerId(),
          who: { kind: "human" },
          commit: box.commit,
          startedAt: box.iso(),
          setup: { seed: state.run.seed, difficulty: state.run.difficulty, coldOpen: state.run.coldOpen, ...(state.run.deal === undefined ? {} : { deal: state.run.deal }), ...(state.run.tuning === undefined ? {} : { tuning: state.run.tuning }), profile: { runsPlayed: init.profile.runsPlayed, coldOpensSeen: init.profile.coldOpensSeen } },
          ...(init.client === undefined ? {} : { client: init.client }),
          ...(state.run.difficulty === "regular" ? { free: true as const } : {}),
        },
        state,
        box.now,
      );
    if (box !== null) s.tale = taleBegins(s.game, s.observation);
    s.save();
    return s;
  }

  static resume(game: Game, env: Envelope, store: KeyValueStore | null, runlog: RunLogBox | null = null): Session {
    const s = new Session(game, env.state, { mode: "run", store, profile: env.profile, journal: env.journal, receipt: env.receipt, runlog, rec: env.rec ?? null, home: env.home === true, end: env.end ?? null, read: env.read ?? [], unlost: env.unlost ?? null, eve: env.eve ?? null, was: env.was, ...(env.back === undefined ? {} : { back: env.back }) });
    s.laid = env.laid ?? null;
    if (s.box !== null && s.recorder === null && !s.unrecorded) {
      s.recorder = recorderFromJournal(game, env, s.box);
      // One this build cannot replay goes on for his own browser alone, so that he can keep the run still. Regression (found by reading,
      // 2026-12-28): a run that went through two builds could not be kept at all.
      if (s.recorder === null && env.older?.lines?.[0]?.t === "head" && env.older.tally !== undefined) [s.recorder, s.home] = [RunRecorder.resume(s.game, env.older, s.box.now), true];
    }
    if (s.recorder !== null) s.tale = env.tale ?? talePickedUp(s.game, s.observation, s.recorder.snapshot());
    if ((s.owed ?? (s.free ? env.journal.length : 0)) > 0 && (env.state.screen.screen !== "over" || s.unlost !== null)) s.behind = Session.doneOver(game, env);
    return s;
  }

  /**
   * What lies behind a run opened again, as UNDO has it (undo.ts). The save keeps the run as it stands and every key he
   * pressed, and from the same seed the rules deal the same again: the run is done over from its start, and the
   * last `back` steps are kept, and no more: a case he has gone out to and seen stays behind him though he open the page
   * again. A run on REGULAR saved before they were counted has those since the last case was won. It gives way after each,
   * so that a page just opened does it while he looks. Null where it does not come out at the run as saved: a build that
   * plays it otherwise.
   */
  private static *doneOver(game: Game, env: Envelope): NonNullable<Session["behind"]> {
    const plays = gameForRun(game, env.state.run);
    const last = env.journal.length - (env.back ?? 0);
    const setup = setupOfSave(env.state);
    let state = newRun(game, setupOf(setup));
    const rec = RunRecorder.start(plays, { runId: "", playerId: "", who: { kind: "human" }, commit: null, startedAt: null, setup }, state);
    let from = { at: 0, state, rec: rec.snapshot() };
    for (const [at, { key }] of env.journal.entries()) {
      const legal = legalAction(plays, state, key);
      const r = legal === null ? null : step(plays, state, legal.action);
      if (legal === null || r === null || !r.ok) return null;
      // From the end of the last case before them, whose slip lies on the pages they were taken on.
      if (at < last && state.screen.screen === "encounter" && r.state.screen.screen !== "encounter" && r.state.screen.screen !== "over") from = { at, state, rec: rec.snapshot() };
      rec.commit(key, legal.action, r.events, r.state, false);
      state = r.state;
      yield;
    }
    // The step he has marked since he last did anything is in the save, and in no key yet.
    const { screen } = env.state;
    if (stateHash(withFirst(state, screen.screen === "encounter" ? (screen.enc.progress.first ?? null) : null)) !== stateHash(env.state)) return null;
    // Nothing of it is saved, kept or sent: it has no store, and its box goes nowhere.
    const box = new RunLogBox({ storage: null, url: null, transport: null, commit: null, now: () => 0, randomId: () => "", enabled: true });
    const s = new Session(game, from.state, { mode: "run", store: null, profile: env.unlost ?? env.profile, journal: env.journal.slice(0, from.at), runlog: box, rec: from.rec });
    let press = 0;
    for (const [i, { key, with: same }] of env.journal.slice(from.at).entries()) {
      if (same !== true) press--;
      if (from.at + i === last && env.tale !== undefined && env.was !== undefined) s.tale = patched(env.tale, env.was) as Tale;
      if (!s.act(key, [], { press, place: null }).ok) return null;
      yield;
    }
    const kept = Math.max(0, s.steps.length - (env.back ?? s.steps.length));
    return { steps: s.steps.slice(kept), folds: s.recorder!.before.slice(kept) };
  }

  /** Does over what lies behind a run opened again, for `ms` or to its end. Whether there is more of it. */
  recall(ms = Infinity): boolean {
    if (this.behind === null) return false;
    const until = performance.now() + ms;
    let r = this.behind.next();
    while (r.done !== true && performance.now() < until) r = this.behind.next();
    if (r.done !== true) return true;
    this.behind = null;
    if (r.value === null) this.cut = "save";
    else {
      this.steps = [...r.value.steps, ...this.steps];
      this.recorder?.refold(r.value.folds);
    }
    return false;
  }

  obs(): Observation {
    return this.observation;
  }

  /** Who fell in the fight he is in, or went from it, each by a number nobody there has (the rules keep the order they went in, not their numbers). */
  fallen(): readonly { readonly uid: EnemyUid; readonly enemy: EnemyId; readonly cast: string | null }[] {
    if (this.state.screen.screen !== "encounter") return [];
    const { arrived, enemies, down = [], defeated } = this.state.screen.enc;
    const there = new Set<number>([...enemies, ...down.map((d) => d.enemy)].map((e) => e.uid));
    const gone = arrived.map((_, i) => (i + 1) as EnemyUid).filter((uid) => !there.has(uid));
    return defeated.slice(0, gone.length).map((d, i) => ({ uid: gone[i]!, enemy: d.enemy, cast: d.cast }));
  }

  /** playerView of the current state: the View with the unseen pile in uid order. */
  view(): View {
    return playerView(this.state);
  }

  /** The action's name as the text game prints it (§6.13). */
  nameOf(key: string): string {
    if (this.names === null) this.names = new Map(actionNames(this.observation).map((n) => [n.legal.key, n.name]));
    const listed = this.names.get(key);
    if (listed !== undefined) return listed;
    // A scry's answers are many and the observation lists a few (core legalAction): any legal one is named as the text game names it.
    const legal = legalAction(this.game, this.state, key);
    return legal === null ? key : (nameActions(this.game, this.state, [legal])[0]?.name ?? key);
  }

  isLegal(key: string): boolean {
    return legalAction(this.game, this.state, key) !== null;
  }

  /** The next key of the guide, or null off it, after it or with none. */
  suggested(): string | null {
    return this.guide[this.guideAt] ?? null;
  }

  /** The step he marked to go first, or null. */
  private get first(): StepKey | null {
    return this.state.screen.screen === "encounter" ? (this.state.screen.enc.progress.first ?? null) : null;
  }

  /**
   * Marks the step everything that comes goes to first, or with null takes the mark off. It does nothing by itself, so no
   * UNDO is spent on it and UNDO leaves it where it is: the run has it at once, and the journal and the record with the
   * next thing he does (`act`). False: it cannot be marked now.
   */
  putFirst(key: StepKey | null): boolean {
    if (!this.isLegal(firstKey(key))) return false;
    this.state = withFirst(this.state, key);
    this.commit(observe(this.game, this.state));
    this.save();
    return true;
  }

  /** The step marked to go first as the journal has it, which knows nothing yet of what he marked since he last did anything. */
  private firstWritten(): StepKey | null {
    for (let i = this.journal.length - 1; i >= 0 && this.journal[i]!.turn !== undefined; i--) {
      const marked = firstIn(this.journal[i]!.key);
      if (marked !== null) return marked === "" ? null : (marked as StepKey);
    }
    return null;
  }

  /** One press, one action (§3.2 rule 2): the key is re-read against the current legal actions. */
  act(key: string, given: readonly BeatKind[] = [], pressed: Pressed = { press: -1 - this.journal.length, place: null }): Committed | Refused {
    // Any answer to a scry is legal though the observation lists a few (core legalAction).
    const legal = legalAction(this.game, this.state, key);
    if (legal === null) return { ok: false, reason: NO_LONGER_POSSIBLE };
    // What he does now may be the end of what lies behind him: it is known first.
    this.recall();
    if (firstIn(key) === null && this.first !== this.firstWritten()) this.act(firstKey(this.first), [], pressed);
    const before = this.observation;
    const fromView = playerView(this.state);
    const r = step(this.game, this.state, legal.action);
    if (!r.ok) return { ok: false, reason: NO_LONGER_POSSIBLE };
    const after = observe(this.game, r.state);
    const events = playerEvents(r.events, before, after);
    // The log a player looks at says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
    // The lead this step follows, or the one followed into the case it is in.
    const leadNow = legal.action.t === "follow" ? legal.action.lead : (this.followed()?.lead ?? null);
    const title = this.caseTitle(before, leadNow) ?? this.caseTitle(after, leadNow);
    const lines = narrate(r.events, before, after, { turns: "rule", content: this.game.content, caseName: (id) => this.leadTitle(leadNow, id as CaseId) });
    const found = receiptOf(r.events, before, after);
    const tale = this.tale === null ? null : taleGoesOn(this.game, this.tale, key, before, after, r.events);
    const steps = filledIn(r.events);
    const flags = flagsIn(r.events);
    const gone = goneIn(r.events);
    const at = before.screen.view === "encounter" ? before.screen : after.screen.view === "encounter" ? after.screen : null;
    const filled: Filled | null = at === null || steps.length === 0 ? null : { case: at.case.id, steps };
    const findings = found === null || before.screen.view !== "encounter" ? [] : findingsOf(before.screen, [...this.filled(before.screen.case.id).flat(), ...steps]);
    const favors = found === null ? [] : owedBy(r.events, r.state.screen);
    const receipt = found === null ? null : { ...found, ...(favors.length === 0 ? {} : { favors }), ...(title === null ? {} : { caseName: title }), ...(findings.length === 0 ? {} : { findings }) };
    const told = toldOf(pageStory, this.game.content, { before, after, action: legal.action, events: r.events, last: r.state.run.lastEncounter });
    const action = legal.action;
    const lead = action.t === "follow" && before.screen.view === "board" ? before.screen.leads.find((l) => l.lead === action.lead) : undefined;
    const entry: JournalEntry = {
      key,
      ...(this.steps.at(-1)?.press === pressed.press ? { with: true } : {}),
      name: this.nameOf(key),
      said: spokenName(before, key),
      t: legal.action.t,
      act: before.run.act,
      day: before.run.day,
      caseName: this.caseTitle(before, leadNow),
      lines,
      hp: after.run.hp,
      ...(before.screen.view === "encounter" ? { turn: before.screen.turn } : {}),
      ...(receipt !== null ? { closeHeal: receipt.heal } : {}),
      ...(told !== null ? { told: told.told, ...(told.place !== null ? { place: told.place } : {}), ...(told.dayOff === true ? { dayOff: true } : {}) } : {}),
      ...(lead !== undefined ? { followed: { lead: lead.lead, pays: lead.pays } } : {}),
      ...(filled !== null ? { filled } : {}),
      ...(flags.length > 0 ? { flags } : {}),
      ...(gone.length > 0 ? { gone } : {}),
    };
    const ended = hasRunEnded(r.events);
    const undoable = this.free ? !movedOn(this.state, r.state, r.events, ended) : isUndoable(this.game, this.state, legal.action, r.state, r.events);
    const { act, day } = before.run;
    const turn = before.screen.view === "encounter" ? before.screen.turn : null;
    if (this.ahead[0]?.key === key) this.ahead.shift();
    else this.ahead = [];
    if (!undoable) {
      this.steps = [];
      this.behind = null;
      this.cut = "stop";
    } else {
      this.movesOn(act, day, turn);
      this.steps.push({ key, state: this.state, obs: before, prior: this.prior, journal: this.journal.length, receipt: this.receipt, tale: this.tale, told: this.toldNow, guideAt: this.guideAt, at: { act, day, turn }, press: pressed.press, takes: takenBack(before, legal.action.t, key, entry.said ?? entry.name), place: pressed.place, ...(ended === null ? {} : { lost: this.profile }) });
    }
    if (firstIn(key) === null) this.guideAt = this.suggested() === key ? this.guideAt + 1 : this.guide.length;
    if (receipt !== null) this.receipt = receipt;
    // The piece a full kit left behind, picked after the case closed: the slip says it over the choices still to come.
    const settled = legal.action.t === "leavePiece" ? findSettled(r.events) : null;
    if (settled !== null && this.receipt !== null) this.receipt = { ...this.receipt, find: settled };
    if (ended === "lost" && undoable) this.unlost = this.profile;
    if (ended !== null && this.mode === "run") this.profile = afterRunEnded(this.profile, r.state, ended, beaterOf(this.state, r.events), this.game);
    if (ended === "lost") this.lastPress = { state: this.state, action: legal.action };
    this.eve = after.screen.view === "encounter" ? eveOf(this.game, fromView, events) : null;
    this.prior = this.state;
    this.state = r.state;
    this.tale = tale;
    this.commit(after);
    this.journal.push(entry);
    if (told !== null) this.toldNow = told;
    this.record(key, legal.action, r.events, r.state, undoable, ended);
    this.save();
    const kind: ReplayKind = OWN.has(legal.action.t) ? "own" : "other";
    return { ok: true, replay: { events, expected: playerView(r.state), kind, beats: given, marks: marksOf(before, legal.action, after) }, from: fromView, action: legal.action, before, after, lines, runEnded: ended };
  }

  /** What Strand can prove of the run just lost (run/hindsight.ts), or null. */
  readBack(): string | null {
    return readBack(this.game, this.lastPress, this.obs(), this.journal);
  }

  /** He goes back over whatever he did where he is, seen or not (undo.ts, the owner): in a run on REGULAR, in a lesson never. */
  private get free(): boolean {
    return this.mode !== "guided" && this.state.run.difficulty === "regular";
  }

  /** What he does now is done at another stop than the steps before it, another day's or a case: they stand. */
  private movesOn(act: number, day: number, turn: number | null): void {
    const last = this.steps.at(-1)?.at;
    if (last !== undefined && ((last.turn === null) !== (turn === null) || last.act !== act || last.day !== day)) this.setOut();
  }

  /** He has gone out to the next stop: nothing of the last goes back any more, and the record of it can go. */
  setOut(): void {
    if (this.steps.length === 0 && this.behind === null) return;
    this.steps = [];
    this.behind = null;
    this.cut = "stop";
    this.recorder?.settle();
    this.sendChunk();
    this.save();
  }

  /** How often UNDO can be pressed (§6.9). */
  undoDepth(): number {
    return new Set(this.steps.map((x) => x.press)).size + (this.behind === null ? 0 : 1);
  }

  /** Whether he has done anything yet in the turn he is in. */
  turnBegun(): boolean {
    const { run, screen } = this.observation;
    const last = this.journal.at(-1);
    return last !== undefined && screen.view === "encounter" && last.turn === screen.turn && last.day === run.day && last.act === run.act;
  }

  /** Why what he did last stands, where nothing goes back. Null: something goes back, he has done nothing yet, or it is a lesson. */
  stands(): Stands | null {
    if (this.mode === "guided" || this.journal.length === 0 || this.undoDepth() > 0) return null;
    const fights = this.observation.screen.view === "encounter";
    if (!this.free) return fights ? "seen" : "stop";
    return this.cut === "save" ? "save" : fights ? "case" : "won";
  }

  /** What the next UNDO takes back, by name, or null: nothing, or it is not known yet (`behind`). */
  undoTakes(): string | null {
    return this.steps.at(-1)?.takes ?? null;
  }

  /**
   * Takes the last press back: the run, its record and its save stand as they did before it. `here`: where on the page
   * he stands as he presses. False: there was nothing to take back.
   */
  undo(here: Place | null = null): Gone | false {
    if (this.steps.length === 0) this.recall();
    const press = this.steps.at(-1)?.press;
    if (press === undefined) return false;
    const { first } = this;
    const gone = this.goBack(this.steps.findIndex((x) => x.press === press), here);
    if (first !== this.first) this.putFirst(first);
    return gone;
  }

  /** Whether there is a way back to show as a list: REGULAR's, once a step of it was taken. */
  wayThere(): boolean {
    return this.free && this.steps.length + this.ahead.length + (this.behind === null ? 0 : 1) > 0;
  }

  /** The way he came where he is and went back over, a journal's line for each step of it, and the `day` it has come to; he stands before the step numbered `at`. */
  way(): { readonly steps: readonly JournalEntry[]; readonly at: number; readonly day: number; readonly begins: "run" | "stop" | "save" } | null {
    if (!this.free) return null;
    this.recall();
    const from = this.steps[0]?.journal ?? this.journal.length;
    return { steps: [...this.journal.slice(from), ...this.ahead.map((x) => x.entry)], at: this.steps.length, day: this.ahead.length === 0 ? this.state.run.day : this.newestDay, begins: from === 0 ? "run" : this.cut };
  }

  /** Goes to where he stood before the step of the way numbered `at`, back or forward again. */
  goTo(at: number, here: Place | null = null): Gone | false {
    if (at < this.steps.length) return this.goBack(at, here);
    this.onTheWay = true;
    // Forward he goes the way he came, with the step marked that was.
    this.state = withFirst(this.state, this.firstWritten());
    while (this.steps.length < at && this.ahead.length > 0) {
      const { key, press, place } = this.ahead[0]!;
      if (!this.act(key, [], { press, place }).ok) break;
    }
    this.onTheWay = false;
    this.save();
    return { place: this.ahead[0]?.place ?? this.newest, uncounts: null };
  }

  private goBack(to: number, here: Place | null): Gone | false {
    const back = this.steps.splice(to);
    const was = back[0];
    if (was === undefined) return false;
    for (const _ of back) this.recorder?.undo();
    if (this.ahead.length === 0) {
      this.newest = here;
      this.newestDay = this.state.run.day;
    }
    const over = this.state.screen.screen === "over";
    // The step he lost by is his to take again: nothing goes forward into the run's end.
    const again = back.flatMap((x, i): Ahead[] => (over && i === back.length - 1 ? [] : [{ key: x.key, press: x.press, place: x.place, entry: this.journal[x.journal]! }]));
    if (over) this.newest = back.at(-1)!.place;
    this.ahead = [...again, ...this.ahead];
    this.state = was.state;
    this.prior = was.prior;
    this.eve = null;
    this.journal.length = was.journal;
    this.receipt = was.receipt;
    if (this.tale !== null) this.tale = was.tale ?? talePickedUp(this.game, was.obs, null);
    this.guideAt = was.guideAt;
    this.toldNow = was.told;
    const uncounts = over ? this.counted : null;
    if (this.unlost !== null) {
      // The run has not ended: only what he has been shown since stays known.
      const { taught, named, introSeen, scenesSeen, room9Seen } = this.profile;
      this.profile = { ...this.unlost, taught, named, introSeen, room9Seen, ...(scenesSeen === undefined ? {} : { scenesSeen }) };
      this.unlost = null;
      this.counted = null;
      this.lastPress = null;
    }
    this.commit(was.obs);
    this.save();
    return { place: was.place, uncounts };
  }

  /** The run's seed, shown with COPY on the summary (§7.8): public only once the run is over. */
  seedIfOver(): number | null {
    return this.state.screen.screen === "over" ? this.state.run.seed : null;
  }

  /** The run's intro at `version` has been shown to its last panel (story v3 7.1): it plays again only for a newer one. */
  markIntroSeen(version: number): void {
    if (this.profile.introSeen >= version) return;
    this.profile = { ...this.profile, introSeen: version };
    this.save();
  }

  /** The pictures of a scene between two acts have been shown; and with none, he asks for the story again and all of them are new. */
  markScenes(pictures: readonly string[] | null): void {
    const seen = this.profile.scenesSeen ?? [];
    const now = pictures === null ? [] : [...new Set([...seen, ...pictures])];
    if (now.length === seen.length) return;
    this.profile = { ...this.profile, scenesSeen: now };
    this.save();
  }

  /** These witnesses have been called, `first` with a word from Strand: their names are not hidden any more, whoever's turn it was. */
  markCalled(ids: readonly DealId[], first: DealId | null): void {
    const book = this.profile.deals ?? NO_DEALS;
    const fresh = ids.filter((id) => !book.seen.includes(id));
    const lately = this.profile.lately;
    const said = first !== null && lately !== undefined && lately.called !== first;
    if (book.open && fresh.length === 0 && !said) return;
    this.profile = { ...this.profile, deals: { ...book, open: true, seen: [...book.seen, ...fresh] }, ...(said ? { lately: { ...lately, called: first } } : {}) };
    this.save();
  }

  /** A first-time teaching line has shown (§8): it never shows again on this profile. */
  markTaught(id: string): void {
    if (this.profile.taught.includes(id)) return;
    this.profile = { ...this.profile, taught: [...this.profile.taught, id] };
    this.save();
  }

  /** A person's name has shown under their face (BUILD-WORDS W9): it never shows again on this profile. */
  markNamed(who: string): void {
    if (this.profile.named.includes(who)) return;
    this.profile = { ...this.profile, named: [...this.profile.named, who] };
    this.save();
  }

  /** Settings' SHOW TIPS AGAIN: the teaching lines show once more. */
  clearTaught(): void {
    this.profile = { ...this.profile, taught: [] };
    this.save();
  }

  /** Room 9 marks a scene as played (§7.8). */
  markRoom9(scene: string): void {
    if (this.profile.room9Seen.includes(scene)) return;
    this.profile = { ...this.profile, room9Seen: [...this.profile.room9Seen, scene] };
    this.save();
  }

  /** What he has found out, as the casebook has it. */
  casebook(): readonly NoteDay[] {
    return this.cached("casebook", () => casebook(this.journal, this.observation.run, this.game.content));
  }

  /** He has the casebook open: every line in it is looked at. Whether one was new. */
  readCasebook(): boolean {
    const fresh = unread(this.casebook(), this.read);
    if (fresh.size === 0) return false;
    this.read = new Set([...this.read, ...fresh]);
    this.save();
    return true;
  }

  // -------------------------------------------------------------------------
  // The record (BRIEF 5.13; runlog.ts)

  /** The painting whoever calls tomorrow is met in, or null: fetched this evening, and told to nobody. */
  tomorrowsRoom(): string | null {
    return callerTomorrow(this.game, this.state.run)?.at ?? null;
  }

  private record(key: string, action: Action, events: readonly EventBlock[], after: GameState, undoable: boolean, ended: "won" | "lost" | null): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null) return;
    if (!box.enabled) this.home = true;
    rec.commit(key, action, events, after, undoable);
    if (ended !== null) rec.finish(after, box.iso());
    if (ended !== null || chunkEnds(events)) this.sendChunk();
  }

  /** The record's settled lines not sent yet go; none are taken while the box is not sending (runlog.ts), nor of a run that stays home. */
  private sendChunk(): void {
    const { box, recorder: rec } = this;
    if (box?.sending !== true || rec === null || this.home) return;
    for (let chunk = rec.takeChunk(); chunk !== null; chunk = rec.takeChunk()) box.send(chunk);
  }

  /** The client's replay of the last step has ended: the next action's time is the player's own from here (recorder.ready). */
  ready(): void {
    this.recorder?.ready();
  }

  /** The player looked at something between actions (format.ts Look): it rides on the next action's line. */
  look(what: string): void {
    this.recorder?.look(what);
  }

  /**
   * RECORD RUNS was switched off (the store, as Settings changes): from here on this run's record is for this browser
   * alone, so nothing more of the run is sent, though recording be switched on again or the page reloaded. What it handed
   * out before waits in the outbox (runlog.ts), recorded while recording was on.
   */
  stayHome(): void {
    if (this.recorder === null || this.home) return;
    this.home = true;
    this.save();
  }

  /** Whether this run is recorded to be sent. */
  get recording(): boolean {
    return this.recorder !== null && !this.home;
  }

  /** The run's end is counted (the store): kept with the run, so no reload counts it twice. */
  keepCounted(end: RunEnd): void {
    this.counted = end;
    this.save();
  }

  /** A new run is about to take this one's place: the record ends as abandoned, and goes. */
  abandon(): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null || rec.finished) return;
    rec.finish(this.state, box.iso());
    this.sendChunk();
    this.save();
  }

  /** The run is given up and none takes its place: its record goes, and of the slot his profile alone is kept. */
  giveUp(): void {
    this.abandon();
    if (this.store !== null) this.saveError = writeSave(this.store, { v: 1, left: true, profile: this.profile });
  }

  /** The page is being hidden: what is settled goes now, by beacon. */
  pageHidden(): void {
    if (this.box === null) return;
    if (this.recorder !== null) {
      this.sendChunk();
      this.save();
    }
    this.box.beacon();
  }

  /** The run's name in its record, or undefined for one that is not recorded. */
  runId(): string | undefined {
    const head = this.recorder?.allLines()[0];
    return head?.t === "head" ? head.runId : undefined;
  }

  /** The run's story until here, for whoever keeps it. */
  storyNow(): Tale | null {
    return this.tale;
  }

  /** The record so far, for keeping the run (kept.ts) or a test: every line, actions an undo could take back included. */
  recordLines(): ReturnType<RunRecorder["allLines"]> | null {
    return this.recorder?.allLines() ?? null;
  }

  // -------------------------------------------------------------------------
  // Previews (§6.4), cached by revision and action key.

  private cached<T>(key: string, make: () => T): T {
    if (this.previews.has(key)) return this.previews.get(key) as T;
    const v = make();
    this.previews.set(key, v);
    return v;
  }

  previewPlay(key: string): Preview | null {
    // A card put on a step by an open choice is legal though the observation lists only the card (core legalAction).
    const legal = this.observation.legal.find((l) => l.key === key) ?? (key.startsWith("chooseCard:") ? legalAction(this.game, this.state, key) : null);
    if (legal === null || !PREVIEWED.has(legal.action.t)) return null;
    return this.cached(`play|${key}`, () => previewAction(this.game, this.state, legal.action));
  }

  /** What everybody you have pinned it on will put on the steps as he falls (preview.ts `pinsOwe`), with this play made first; as things stand for null. */
  pinsOwe(key: string | null): ReadonlyMap<StepKey, number> {
    const action = key === null ? null : this.observation.legal.find((l) => l.key === key)?.action;
    return action === null || action?.t === "play" ? this.cached(`pin|${key}`, () => pinsOwe(this.game, this.state, action)) : new Map();
  }

  /** The legal end of turn that spends exactly `spend`, the cards of `sent` on the steps they were put on, or null. */
  endTurnKey(spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = {}): ActionKey | null {
    const key = actionKey(spendAction(spend, optionalFirst, sent));
    return this.isLegal(key) ? key : null;
  }

  /**
   * What ending the turn now with this spend does (core's endTurnPlan, run on a public sample): where its symbols land,
   * whether the case closes first, each actor's move as it lands and the total past Block. The chips, the heart tag,
   * the hatch, the ghost pips and END TURN all read this one call. Null when a spend's end of turn is not legal; with no
   * spend it is the observation's own plan, there with a choice pending too.
   */
  plan(spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = {}): EndTurnPlan | null {
    const payload = spendPayload(spend, optionalFirst, sent);
    return this.cached(`plan|endTurn:${payload}`, () => endTurnPlan(this.game, this.state, payload));
  }

  /** The same for a legal end of turn by its key. */
  planOf(key: string): EndTurnPlan | null {
    return this.cached(`plan|${key}`, () => endTurnPlan(this.game, this.state, key.slice("endTurn:".length)));
  }

  /**
   * The same once `key` is done, a card played or a man answered, on a public sample as every preview is: `over` where the
   * fight ends with it. Null where it cannot be said: he has a choice to make first, or what he draws or finds would decide it.
   */
  planAfter(key: ActionKey | string, spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = {}): EndTurnPlan | "over" | null {
    return this.cached(`after|${key}|${spendPayload(spend, optionalFirst, sent)}`, () => {
      const legal = legalAction(this.game, this.state, key);
      if (legal === null) return null;
      const first = this.planOn(null, legal.action, spend, optionalFirst, sent);
      if (first === null) return null;
      for (let hidden = 1; hidden < waysHidden(this.game, this.state); hidden++) {
        const other = this.planOn(null, legal.action, spend, optionalFirst, sent, hidden)?.plan ?? null;
        if (other === null || !samePlan(first.plan, other)) return null;
      }
      if (!first.reveals) return first.plan;
      // Regression (2026-12-24): The Whole Story+ said the case would close, for the cards two samples drew it showed four symbols, and it went on.
      if (turnsOnUnseen(this.game, this.state, legal.action)) return null;
      // What else a card drawn may do is tried with each kind of them on top once.
      for (let way = 0; way < waysUnseen(this.state); way++) {
        const other = this.planOn(way, legal.action, spend, optionalFirst, sent)?.plan ?? null;
        if (other === null || !samePlan(first.plan, other)) return null;
      }
      return first.plan;
    });
  }

  /** `way`: how the cards nobody has seen lie (core `redrawOtherwise`), or null for the one way every preview has them. `hidden`: how the moves nobody sees lie (core `supposeHidden`). */
  private planOn(way: number | null, action: Action, spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo, hidden = 0): { readonly plan: EndTurnPlan | "over" | null; readonly reveals: boolean } | null {
    const sample = publicSample(this.game, this.state, PREVIEW_SEED);
    supposeHidden(this.game, sample, hidden);
    if (way !== null) redrawOtherwise(sample, way);
    const r = andThrown(this.game, step(this.game, sample, action));
    if (!r.ok || r.state.run.hp <= 0) return null;
    const events = [...eventsOf(r.events)].map((x) => x.e);
    // Regression (2026-12-24): Captain Toomey's favor ends the fight and pays nothing, and on the eve of a boss's day his
    // fight begins at once: with the favor in hand the page said how the first turn against him would end.
    const over = events.findIndex((e) => e.e === "encounterEnded");
    const reveals = (over < 0 ? events : events.slice(0, over)).some((e) => revealOf(e) !== null);
    if (over >= 0 || r.state.screen.screen !== "encounter") return { plan: "over", reveals };
    if (r.state.screen.enc.pending !== null && spend.length > 0) return null;
    // A slot that closes with it gives its card back, the newest first (store.ts `reconcileStaging`).
    for (let n = spend.length; n >= 0; n--) {
      const plan = endTurnPlan(this.game, r.state, spendPayload(spend.slice(0, n), optionalFirst, sent));
      if (plan !== null) return { plan, reveals };
    }
    return { plan: endTurnPlan(this.game, r.state, spendPayload([], false)), reveals };
  }

  /** The cards of this spend that come to nothing (core's wastedSpend, run on the same public sample as `plan`). */
  wasted(spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = {}): readonly CardUid[] {
    return this.cached(`wasted|${spendPayload(spend, optionalFirst, sent)}`, () => wastedSpend(this.game, this.state, spend, optionalFirst, sent));
  }

  /**
   * Rule 48: a pattern as the rules let a player know it, the inspect panel's and the tooltip's: an enemy on the board
   * (core's enemyPattern), an enemy waiting for its wave (waitingPattern) or the Scene (scenePattern).
   */
  pattern(of: PatternOwner): PatternView | null {
    const key = of.of === "enemy" ? `e${of.uid}` : of.of === "waiting" ? `w${of.enemy}|${of.cast ?? ""}` : "scene";
    return this.cached(`pattern|${key}`, () =>
      of.of === "enemy" ? enemyPattern(this.game, this.state, of.uid) : of.of === "waiting" ? waitingPattern(this.game, this.state, of.enemy, of.cast) : scenePattern(this.game, this.state),
    );
  }

  /**
   * Study or the Fence as entering would show it, without entering (core's lookOffDuty; the owner, 2026-12-06: "I
   * should be able to back out if I want to check the study to see what I can upgrade before forcing a spend"). Null
   * when that day off cannot be taken now.
   */
  lookDayOff(what: "study" | "fence"): Observation | null {
    return this.cached(`look|${what}`, () => lookOffDuty(this.game, this.state, what));
  }

  /** Study's upgrades as entering Study gives them, the relics owned counted (screen look 5, defect 2), on a closed day as its look shows them. */
  previewStudy(): number | null {
    const screen = (this.lookDayOff("study") ?? this.lookClosedDayOff("study"))?.screen;
    return screen?.view === "study" ? screen.left : null;
  }

  /** Study or the Fence as it would show on a day no day off may be taken (core's lookClosedOffDuty): looked at, never entered. */
  lookClosedDayOff(what: "study" | "fence"): Observation | null {
    return this.cached(`closed|${what}`, () => lookClosedOffDuty(this.game, this.state, what));
  }

  // -------------------------------------------------------------------------

  private commit(obs: Observation): void {
    this.observation = obs;
    this.names = null;
    this.previews.clear();
    this.revision++;
  }

  private save(): void {
    if (this.mode !== "run" || this.store === null || this.onTheWay) return;
    if (this.tale !== null && this.story.saves++ % ROOM_EVERY === 0) this.story.room = storyFits(this.store);
    const { tale } = this, first = this.steps[0]?.tale ?? null, was = this.behind !== null ? this.storyOwed : tale === null || first === null ? undefined : deltaOf(tale, first);
    const story = tale === null || !this.story.room ? {} : { tale, ...(was === undefined ? {} : { was }) };
    this.saveError = writeSave(this.store, envelopeOf(this.game, this.state, this.journal, this.profile, this.receipt, this.recorder?.snapshot() ?? (this.unrecorded ? "off" : null), this.counted, [...this.read], this.unlost, this.eve, this.behind === null ? this.steps.length : this.owed, this.recorder !== null && this.home, this.laid, story));
  }

  /** What lies in his spend slots, kept with the run: it is there again when the page is opened again. */
  keepLaid(laid: Laid | null): void {
    if (JSON.stringify(laid) === JSON.stringify(this.laid)) return;
    this.laid = laid;
    this.save();
  }
}

/** How a saved run began. */
const setupOfSave = ({ run: r }: GameState): RunLogSetup => ({ seed: r.seed, difficulty: r.difficulty, coldOpen: r.coldOpen, ...(r.deal === undefined ? {} : { deal: r.deal }), ...(r.tuning === undefined ? {} : { tuning: r.tuning }) });

/**
 * A recorder for a run saved before the recorder existed (or with its record lost): the journal's keys replayed from the
 * seed (BRIEF 5.13: "runs played before today can be read"), its lines marked "save", the rest recorded live. Null
 * when the journal does not replay to the saved state.
 */
function recorderFromJournal(game: Game, env: Envelope, box: RunLogBox): RunRecorder | null {
  try {
    const built = runLogFromActions(
      game,
      { runId: box.newRunId(), playerId: box.enabled ? box.playerId() : "", who: { kind: "human" }, commit: box.commit, startedAt: null, setup: setupOfSave(env.state) },
      "save",
      env.journal.map((e) => ({ key: e.key })),
    );
    if (!built.ok || stateHash(built.state) !== stateHash(env.state)) return null;
    return RunRecorder.resume(gameForRun(game, env.state.run), built.recorder.snapshot(), box.now);
  } catch {
    return null;
  }
}
