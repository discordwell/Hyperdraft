// Last Train's client contract: the types, names and small pure helpers every part of the client is written against
// (the early slice's architect, 2026-12-14, taken whole into the slice stage from commit 8134389e3 by LN387). The page
// that explains it, its units and their paths is the slice's architect report,
// yard/runs/last-train/results/T7/r1/p0/architect.md (the early slice's contract.md never reached the repository). A
// unit that needs a change here writes it in its notes and works against this file as it stands; the integrator makes
// the change.
//
// The client is written against the trunk's pack, and must hold on the gameplay lane's too once the probes' stage (T5)
// lands it: a test reads what the content declares (its act seams, a foe's act, a card's words) and never a fixed
// content. A test that waits on another lane's change (an ask) runs once that change is there, by what the module
// exports, and names the ask.
//
// The shape in one paragraph. The engine wraps the pack's state (`LtState.inner`) with the act seam the last step played
// (`seam`). Its keys are the pack's, but for `lay:<uid>@<flatcar>` and `lift:<uid>`, a card laid and one taken back, which
// are the train's own acts in the turn (mechanics/train/lays.ts): the fight holds the cards laid. END TURN is the pack's
// `endTurn:` and HIGHBALL `endTurn::hb`. The presented view adds the train's cars and boarders and the cards laid to the
// pack's view, folded from the train's events, so a car coupled at the whistle stands on the stage before it fires. The
// stage moves by beats alone (LN328, LN330): the train's figures are `engine`, `car:<n>` (one id
// per flatcar, its art `car_<card>` or `car_empty`), `caboose`, Daisy is `hero` (art `player`), each foe `e<uid>`.

import type { Action, CardFaceView, EndingPanel, EnemyView, GameEvent, GameState, IntentView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { cardDef, cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, CardMark, DesignBox, Difficulty, FigureId, Legal, LogEntry, Point, Rect, ShellState } from "../../../packages/shell/src/game.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import type { AshView } from "../mechanics/ash/index.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import type { StopNow } from "../mechanics/road/stops.ts";
import { layOf, layPayload, liftOf, liftPayload } from "../mechanics/train/lays.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { FoeData, Lay, Lever, Paint, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { Lesson, Miss, Step } from "./lesson.ts";
import type { Riding } from "./rail/parts.ts";
import { game } from "../content/index.ts";
import { drawnAs } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import type { StartId } from "../content/starts.ts";

export type { AshView, Lay, Lever, Paint, TrainView, Trouble, TurnAhead };

// ---- keys ----------------------------------------------------------------------------------------------------------

/** A card laid on a flatcar (from 1): `lay:12@2`. */
export const layKey = (l: Lay): ActionKey => layPayload(l) as ActionKey;
/** A laid card taken back to the hand: `lift:12`. */
export const liftKey = (card: number): ActionKey => liftPayload(card) as ActionKey;

/** The fight a start waits at, opened (content/starts.ts): `open:slag`. */
export const openKey = (id: StartId): ActionKey => `open:${id}` as ActionKey;

/** The client's own keys read back, or null for a key of the pack's. */
export function readKey(key: string): { readonly t: "lay"; readonly card: number; readonly flatcar: number } | { readonly t: "lift"; readonly card: number } | null {
  const lay = layOf(key);
  if (lay !== null) return { t: "lay", ...lay };
  const card = liftOf(key);
  return card === null ? null : { t: "lift", card };
}

// ---- the engine's state, actions and events ------------------------------------------------------------------------

export type LtState = {
  /** The pack's state (core's GameState): what the sim's players play and the readers replay. */
  readonly inner: GameState;
  /**
   * The act seam the last step played: its `actEnded` panels, then its `actStarted` panels (core run/days.ts), kept
   * until the next step, so a save taken on it opens on it again. Empty when the last step crossed no act.
   */
  readonly seam: readonly EndingPanel[];
  /** The start this is (content/starts.ts), and whether its fight has been opened. Absent: a run of his own. */
  readonly start?: { readonly id: StartId; readonly opened: boolean };
  /** What the last step did on the road, for its pictures: kept, as the seam is, until the next step. Absent: nothing they show. */
  readonly did?: RoadDid;
  /** The stops she took in each act behind her, for the ticket a lost run ends on (ended.tsx). Absent: she is in her first, or the run was saved before they were kept. */
  readonly went?: readonly (readonly StopSeen[])[];
};

/** A stop she took, by what the chart draws of it (core `MapStopView`): its kind, and the marks of the case that stood there. */
export type StopSeen = { readonly kind: string; readonly marks?: readonly string[] };

/** A carriage of the train as it stands between fights: its card's kind, null for a bare one, and whether the Devil's bill is on it. */
export type Coupled = { readonly kind: string | null; readonly billed: boolean };
/** The run's own train between fights (mechanics/road/train.ts): its carriages front to back and who rides on it, in the order they got on. `hauled`: the Hangman has her back carriage behind his own engine. */
export type RunTrain = { readonly cars: readonly Coupled[]; readonly riders: readonly RiderKey[]; readonly hauled?: true };
/** `collected`: the train as it was before the Devil took what his bills were on. `lost`: the Hangman took her back carriage. `healed`: what she healed as an act started. */
export type RoadDid = { readonly collected?: RunTrain; readonly lost?: true; readonly healed?: number };
/** A rider aboard: her name and what she does for the train. */
export type Aboard = { readonly key: RiderKey; readonly name: string; readonly text: string };
/** The road as the pages between fights read it. `stop`: what the stop the train stands at asks, a choice that can't be taken in it too; null in a fight. */
export type RoadObs = RoadDid & { readonly stop: StopNow | null; readonly train: RunTrain };

export type LtAction =
  /** Every action of the pack's, its key the pack's own. */
  | { readonly t: "inner"; readonly action: Action }
  /** `over`: over a loaded carriage (Swing Coupling), where it couples at once, the old card back in the hand. */
  | { readonly t: "lay"; readonly card: number; readonly flatcar: number; readonly over?: true }
  | { readonly t: "lift"; readonly card: number }
  /** A start's fight opened. */
  | { readonly t: "open" };

/** What a foe says as it falls, told just before its fall (said.ts `lastWordsOf`): the page says it, and the fall waits. */
export type WordsEvent = { readonly e: "words"; readonly enemy: number; readonly by: string; readonly text: string };
/** What a carriage takes of a foe's hit, past Block: told after Block is spent and before the carriage goes (engine.tsx `soaks`). */
export type SoakEvent = { readonly e: "soak"; readonly flatcar: number; readonly n: number };
/** What is left of that hit for Daisy, told last. */
export type ThroughEvent = { readonly e: "through"; readonly n: number };
/** She leaves for a stop of the chart, told before all else of the step that takes her there: the page shows her run to it (sheet/Sheet.tsx). */
export type LeavesEvent = { readonly e: "leaves"; readonly to: string };
/** The empty boxcars that ride from a fight's start (`boxcars`), told as it opens: by carriage, the card each is. The train's own log says nothing of them (mechanics/train/index.ts `boxcarsRide`). */
export type RidesEvent = { readonly e: "rides"; readonly cars: Readonly<Record<string, number>> };
export type LtEvent = GameEvent | WordsEvent | SoakEvent | ThroughEvent | LeavesEvent | RidesEvent;

/**
 * The block the client's engine adds to a shown log (engine.tsx `shown`): `car` holds one car's fire, its acts' events
 * then the train's `fire` event (label: its flatcar, as text), so the cue table sets the car's pose and attack on the
 * block's start, before its hits.
 */
export const BLOCK = { car: "car" } as const;

/** The pictures a step's panels are drawn as: what one scene says in panels one after another is said under one picture of it, gone on from once. */
export const inPictures = (panels: readonly EndingPanel[]): readonly EndingPanel[] =>
  panels.reduce<EndingPanel[]>((all, p) => {
    const last = all.at(-1);
    return last?.panel === p.panel ? [...all.slice(0, -1), { ...last, lines: [...last.lines, ...p.lines] }] : [...all, p];
  }, []);

// ---- what a player may see -----------------------------------------------------------------------------------------

/** The lever's notches past End turn. */
export type Pull = Exclude<Lever, "end">;
/** What pulling the lever to a notch costs in energy, the Cinders it throws, and why it cannot be pulled there now, as a player reads it (null: it can). */
export type PullPrice = { readonly energy: number; readonly cinders: number; readonly why: string | null };

/** A fight as the screen reads it beside the pack's encounter view. */
export type FightObs = {
  /** The train as the module shows it (the encounter view's `mech.train`). */
  readonly train: TrainView;
  /** The ash's counts (the encounter view's `mech.ash`). */
  readonly ash: AshView | null;
  /** Energy left to play with now: what a card laid cost is gone from it, and back in it once the card is taken back. */
  readonly energy: number;
  /** What a highball costs now (payload.ts `highballCost`). */
  readonly highballCost: number;
  /** How many Cinders fewer a highball throws, by what is bolted on (payload.ts `whistlePrice`). */
  readonly fewerCinders: number;
  /** What END TURN will do with the cards laid, to the player's next choice (forecast.ts `turnAhead`); null when it is not offered. */
  readonly end: TurnAhead | null;
  /** What HIGHBALL will do; null when it is not offered. */
  readonly highball: TurnAhead | null;
  /** What Wide open will do with them; null when it is not offered. */
  readonly wide: TurnAhead | null;
  /** What each pull of the lever past End turn takes and throws now, and why it cannot be made (null: it can). */
  readonly pulls: Readonly<Record<Pull, PullPrice>>;
  /** What a pull makes, the cards laid coupled first: `passes` a Highball makes, how often a carriage `alight` activates in one, and the `turns` it burns on after this one. */
  readonly makes: { readonly passes: number; readonly alight: number; readonly turns: number };
  /** Why the sight cannot be set on a foe now, by its uid; a foe not here can be reached. */
  readonly unreached: Readonly<Record<string, string>>;
  /** The foe the carriages' hits land on first now (aim.ts `aimOf`), or null. */
  readonly aim: number | null;
  /** The carriage every foe goes for in place of the one its move names (foe-words/cars.ts `decoyAt`); absent where none is a decoy. */
  readonly decoy?: number;
  /** The carriage a foe means by "your third carriage", where that is not no. 3: the third loaded one, or the back one of fewer. */
  readonly third?: number;
  /** What each kind of foe standing has of its own, with this fight's numbers: whoever it calls in comes with the health said here. */
  readonly foes: Readonly<Record<string, FoeData | null>>;
  /** Each foe's move after the one it shows (forecast.ts `movesAfter`), while something lets the player see two; absent otherwise. */
  readonly after?: Readonly<Record<string, IntentView>>;
};

export type LtObs = {
  readonly inner: Observation;
  /** The cards laid this turn, still to couple, each on its flatcar, front to back. */
  readonly lays: readonly Lay[];
  readonly seam: readonly EndingPanel[];
  /** On every fight page (the pack's screen is an encounter); null elsewhere. */
  readonly fight: FightObs | null;
  /** The legal actions, in the order the page draws them: the pack's, then the lays, then the lifts. */
  readonly legal: readonly Legal<Shape>[];
  /**
   * The Berth's card, where one is set and still in the deck, by the flatcar it rides (the train module's
   * `berthCards`), so the run bar can say which card rides it. Absent: none.
   */
  readonly berths?: readonly Berthed[];
  /** The flatcars the next fight starts with (runstate.ts `fightFlatcars`): the train the map's strip draws. */
  readonly flatcars?: number;
  /** The carriages of the run's train (the train module's run state), for the page the run ends on. Absent: not known. */
  readonly carriages?: number;
  /** The start this is. Absent: a run of his own. */
  readonly start?: Started;
  /** The run's train as the pages and pictures between fights draw it, and what the road asks: nothing in a fight, which a stop or an act may open on with its pictures still over it. */
  readonly road?: RoadObs;
  /** Who rides aboard, each with her help in words, in a fight too. Absent: nobody. */
  readonly aboard?: readonly Aboard[];
  /** The cards of hers with one of the Devil's bills of sale on, by uid, in a fight too. Absent: none. */
  readonly billed?: readonly number[];
  /** The stops she took in each act behind her (`LtState.went`). */
  readonly went?: readonly (readonly StopSeen[])[];
};

/** A start of the game's on the page (content/starts.ts): waiting at its fight, in it, or past it, won or lost. */
export type Started = { readonly id: StartId; readonly at: "door" | "fight" | "won" | "lost" };

/** A Berth's card: the flatcar it rides and the card's uid in the deck. */
export type Berthed = { readonly flatcar: number; readonly card: number };

/**
 * The presented view: every number that animates, folded event by event as the replay plays. The pack's, and the
 * train's cars, boarders and laid cards (Heat, Drag and the Cinders are read off the page's observation: a spend of
 * Heat is told by no event, so they change when the replay ends).
 */
export type LtView = {
  readonly inner: View;
  /** The card coupled on each flatcar, by flatcar as text from "1". */
  readonly cars: Readonly<Record<string, number>>;
  /** The foe standing on each boarded flatcar, by flatcar as text. */
  readonly boarders: Readonly<Record<string, number>>;
  readonly lays: readonly Lay[];
  /** The Cinders thrown this turn: the rules lay them on the draw pile as the next turn starts, and she sees them go there now (coal.tsx). */
  readonly coal: number;
  /** The carriages alight, the cows aboard each and those in the cab (rail/parts.ts). */
  readonly riding: Riding;
};

// ---- the views' own state ------------------------------------------------------------------------------------------

/** Cards made in a fight, by uid: each one's kind and tier. */
export type Made = Readonly<Record<string, { readonly card: string; readonly tier: number }>>;

/** A place in what a step tells: one event, or one edge of a block. */
export type BeforeLast = { readonly told: LogEntry<LtEvent>; readonly edge: "start" | "end" };

export type Local = {
  /** A card picked up, waiting for its target or its flatcar. */
  readonly aim: number | null;
  /**
   * A drink at a station just taken: what it healed, shown on its own page until the next step.
   */
  readonly rest: Rest | null;
  /** The pictures the last step played (its act seam, then its row's scenes) that the player has gone on from (views `over`). */
  readonly seamAt: number;
  /** What the page showed as the last step was taken: its pictures are behind the player while the step plays out over it. */
  readonly before?: LtObs;
  /** A fight just won: what it paid, shown on the reward's page until the next step (absent elsewhere). */
  readonly won?: Won;
  /** What ends a run's fight in the step playing out: the fall of the foe of this uid, or hers (absent for any other step). */
  readonly falls?: number | "she";
  /** The fight as its last blow left it, kept until it is said to be over: from then on the replay shows none (slice.tsx `endsOn`). */
  readonly stood?: LtView;
  /** The land the last fight was fought on (`Land`): from its last foe's fall until her pay is taken, and on the last page of a run lost. */
  readonly land?: Land;
  /** The last step left a page she stands beside (going.ts `besideHer`), and the chart is not over it yet: its land stands on (scene.tsx `stageScene`). */
  readonly stands?: true;
  /** The cars the last step took off the train, each marked on its flatcar until the next step (absent for none). */
  readonly lost?: readonly Lost[];
  /** A Berth's card the last step set: said in the Berth's row's place until the next step (absent elsewhere). */
  readonly berthed?: BerthSet;
  /**
   * The carriage the last step brought off a fight (a rider's, a stop's, a row's scene): the flatcars the train has now, 0 where
   * money came in its place at the cap. Said under the map until the next step (absent elsewhere; a fight's own is `won`).
   */
  readonly picked?: number;
  /** The foes felled this fight whose places the layout keeps, so the rest stand still (absent for none). */
  readonly fallen?: readonly Fallen[];
  /** The foes the last step brought in whom the page's observation does not hold as it plays out (slice.tsx `briefBy`). */
  readonly brief?: readonly EnemyView[];
  /** The cards made in this fight by uid (slice.tsx `madeBy`): the deck holds none of them (absent for none). */
  readonly made?: Made;
  /**
   * The shop's deck open to take a card off Daisy's hands (LN539, the owner, 2026-12-19: the removal is one control with
   * its price, the deck opens only on a press of it, and its way back removes no card and takes no money), or `"sell"`, to
   * pick the one she buys back; absent shut.
   */
  readonly removing?: true | "sell";
  /** The end of the turn being played out: its numbers stay on the page until the player's next choice (absent: none). */
  readonly ending?: Ending;
  /** In a turn that wins a run's fight: what is told just before the carriage whose shot wins it (absent for any other step). */
  readonly beforeLast?: BeforeLast;
  /**
   * That shot is the next thing to play. A replay the player hurries goes no further than this (views.tsx `waits`), and the
   * shot plays at its own pace once the page has drawn what stands before it (absent: it is not the next).
   */
  readonly near?: true;
  /** What a foe says as it falls, while its fall plays (absent: nothing). */
  readonly saying?: { readonly by: string; readonly text: string };
  /** What the crew say through this turn of a start's fight (start.tsx `crewSays`), until its END TURN has played out (absent: nothing). */
  readonly crew?: { readonly by: string; readonly text: string };
  /** The working of the turn is shown on the board (ahead.tsx); this device keeps it across runs. Absent: the summary alone. */
  readonly details?: true;
  /** The first fight's lesson, kept by this device across runs (lesson.ts). Absent: no fight has begun it. */
  readonly lesson?: Lesson;
  /** The step of it that stands on the page now (absent: none). */
  readonly step?: Step;
  /** How hard the new-run page stands picked, which the stage shows (absent on every other page). */
  readonly asks?: Difficulty;
};

/** Which end of the turn is played out: where the lever was pulled to. */
export type Ending = Lever;

/**
 * A foe felled this fight, by its uid and kind: its place is kept empty until the fight ends. Only a foe that never
 * stands aboard (its trouble ahead or alongside) is kept, as one aboard may have stood on a car when it fell. `by`: the
 * foe that came on after it and stands where it stood.
 */
export type Fallen = { readonly uid: number; readonly kind: string; readonly by?: number };

/** A drink at a station just taken: what it healed. The chart waits there for the player's press (content/map.ts `waits`). */
export type Rest = { readonly heal: number };

/** A Berth's card just set: the flatcar it rides and the card's name, as the deck names it. */
export type BerthSet = { readonly flatcar: number; readonly name: string };

/**
 * The deck a run keeps: every card of the run's deck but those that leave it when the fight ends (a card whose
 * definition `leaves` at the encounter: the Cinders a highball throws). Regression (early slice, verifier r3 finding
 * 7): the fight's deck count said 15 for a deck of 12 and three Cinders.
 */
export function keptDeck<C extends { readonly card: CardFaceView["card"] }>(deck: readonly C[]): readonly C[] {
  return deck.filter((c) => {
    const def = cardDef(game.content, c.card);
    return def.type !== "junk" || def.leaves !== "encounter";
  });
}

/**
 * An act of the Berth's read off its payload (the train module's hub, runstate.ts `trainHub`), or null for any other: a card
 * picked (`berth:14`, no flatcar yet), that card on a flatcar (`berth_2:14`), or another card wanted (`berth:another`, no card).
 */
export type BerthAct = { readonly card: number | null; readonly flatcar: number | null };
export function berthOfPayload(payload: string): BerthAct | null {
  const m = /^berth(?:_([1-9]))?:([1-9][0-9]*|another)$/.exec(payload);
  return m === null ? null : { card: m[2] === "another" ? null : Number(m[2]), flatcar: m[1] === undefined ? null : Number(m[1]) };
}

/**
 * A car the last step took off the train: its flatcar, its card, how (knocked loose by a hit past Block, or pulled off,
 * tipped, cut, kicked or hooked off by a foe's word) and the foe whose act did it (null: none, a card's own act). From
 * the step's log (the train's `loose`, `saved` and `TAKES`, in a foe's `enemyAct` block, whose label is the foe's name).
 * `back`: its card came back to the hand in the same step (the train's `returned`).
 */
export type Lost = { readonly flatcar: number; readonly card: number | null; readonly how: "loose" | Takes; readonly by: string | null; readonly back?: true };
/** The train's events that say a foe's word took a carriage off, with no hit. */
export const TAKES = ["pull", "hook", "tip", "cut", "kick"] as const;
export type Takes = (typeof TAKES)[number];
export const isTakes = (ev: string | undefined): ev is Takes => (TAKES as readonly (string | undefined)[]).includes(ev);

/**
 * What a fight just won paid, from the step's own log (core `gold` and `hp` heal events after `encounterEnded`): the
 * fight's name, the scrip and the health healed. `tab`: how much of the scrip what she owes at the Company Store took,
 * where it took any. `fittings`: those it paid without asking. `train`: what rode on each carriage as the last turn was called. A Pick-up is a stop's or a scene's,
 * never a fight's (`Local.picked`).
 */
export type Won = { readonly fight: string; readonly gold: number; readonly heal: number; readonly tab?: number; readonly train?: readonly Coupled[]; readonly fittings?: readonly string[] };

/**
 * A fight as it stood when it ended: its train with what rode on it, and where its foes stood. What it paid is offered on
 * the same land (scene.tsx `landScene`), so nothing of it moves or is drawn twice; and a run lost ends there.
 */
export type Land = { readonly obs: LtObs; readonly view: LtView; readonly fallen: readonly Fallen[]; /** Who fell last, by uid; null in a fight that beat her. */ readonly fell: number | null };

export type Msg =
  | { readonly t: "aim"; readonly card: number }
  | { readonly t: "drop" }
  | { readonly t: "rested"; readonly rest: Rest }
  | { readonly t: "seam" }
  | { readonly t: "won"; readonly won: Won }
  | { readonly t: "berthed"; readonly berthed: BerthSet }
  | { readonly t: "picked"; readonly flatcars: number }
  | { readonly t: "removing"; readonly open: boolean | "sell" }
  | { readonly t: "details"; readonly on: boolean }
  /** The page has drawn what stands before the shot that wins the fight (`Local.near`). */
  | { readonly t: "near" }
  /** The chart has opened over the land, and nothing of it is seen any more. */
  | { readonly t: "covered" }
  /** The page left has stood still long enough, and goes off the chart. */
  | { readonly t: "goes" }
  /** The lesson ended for good, or asked for again from its first step. */
  | { readonly t: "lesson"; readonly to: "skip" | "again" }
  /** The new-run page stands on a difficulty, or is gone. */
  | { readonly t: "asks"; readonly how: Difficulty | null };

export type Model = {
  readonly obs: LtObs | null;
  readonly shown: LtObs | null;
  readonly view: LtView | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly rest: Rest | null;
  readonly seamAt: number;
  readonly before?: LtObs;
  readonly won?: Won;
  readonly land?: Land;
  readonly stands?: true;
  readonly lost?: readonly Lost[];
  readonly berthed?: BerthSet;
  readonly picked?: number;
  readonly fallen?: readonly Fallen[];
  /** The foes the last step brought in whom the page's observation does not hold as it plays out (slice.tsx `briefBy`). */
  readonly brief?: readonly EnemyView[];
  readonly made?: Made;
  readonly removing?: true | "sell";
  readonly ending?: Ending;
  readonly near?: true;
  readonly saying?: { readonly by: string; readonly text: string };
  readonly details?: true;
  /** The lesson of this run: absent on a page that is no run of the player's, and once a run was finished on this device unless he asked for it again. */
  readonly lesson?: Omit<Lesson, "missed"> & { readonly step: Step | null; /** What the turn just ended was ended without: AGAIN brings it back. Absent: nothing, or it cannot come back. */ readonly missed?: Miss };
  readonly asks?: Difficulty;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: LtState;
  readonly obs: LtObs;
  readonly action: LtAction;
  readonly event: LtEvent;
  readonly view: LtView;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** The run layer's place: a stop of the act's map, by its id (the map is the layer's own, `RunLayer.map`). */
  readonly place: string;
};

/** The page's observation: the one presented (a step's first, until a cut), else the newest. */
export const pageObs = (m: Pick<Model, "obs" | "shown">): LtObs | null => m.shown ?? m.obs;

/** Whether she stands at a station with something still to take there: a drink, or her cards worked on (station.tsx). */
export const atStation = (o: LtObs): boolean => o.inner.screen.view === "board" && o.inner.legal.some((l) => l.action.t === "offDuty");

// ---- the stage's figures, the page's zones, drops, controls and numbers ---------------------------------------------

/** Figure ids: one per thing on the stage, stable while the fight stands (LN330). */
export const FIG = {
  hero: "hero",
  engine: "engine",
  caboose: "caboose",
  menu: "menu",
  /** The Devil after her train, on the new-run page. */
  devil: "devil",
  car: (flatcar: number): FigureId => `car:${flatcar}`,
  foe: (uid: number): FigureId => `e${uid}`,
} as const;

/** The flatcar a figure id names, or null. */
export const flatcarOfFigure = (id: FigureId): number | null => (/^car:([1-9][0-9]*)$/.exec(id) === null ? null : Number(id.slice(4)));

/**
 * Art keys a figure is drawn by (the art table's `figure(art, pose)`): Daisy `player`, the engine and tender `engine`,
 * a car `car_<card kind>` or `car_empty`, the caboose `car_caboose`, a foe `enemy/<foe kind>` (shell art/names.ts), or its twin's.
 */
export const ART = {
  hero: "player",
  engine: "engine",
  caboose: "car_caboose",
  empty: "car_empty",
  /** A bare flatcar as the desk's train draws it: short and low, room for a card (layout.tsx `BARE`). */
  flat: "car_flat",
  /** The car behind the engine on the title, which the menu is lettered on (front.ts). */
  menu: "car_menu",
  car: (kind: string): string => `car_${kind}`,
  foe: (kind: string): string => `enemy/${drawnAs(kind)}`,
} as const;

/** Card zones (`data-zone` on a pile's element, `data-card-zone` on a card drawn in it). */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  exhausted: "exhausted",
  deck: "deck",
  reward: "reward",
  shop: "shop",
  remove: "remove",
  shed: "study",
  /** The shed's copies as they are, beside what the work makes of one of them. */
  /** A card coupled on flatcar n: drawn on the train, on its car. */
  car: (flatcar: number): string => `car:${flatcar}`,
  /** A card marked to lay on flatcar n: drawn on that flatcar, out of the hand, until the whistle or a lift. */
  lay: (flatcar: number): string => `lay:${flatcar}`,
} as const;

/** Drop targets (`data-drop`): a play with no target, a foe, a flatcar. */
export const DROP = {
  stage: "stage",
  foe: (uid: number): string => `e${uid}`,
  flatcar: (flatcar: number): string => `flatcar:${flatcar}`,
} as const;

/** When the lever's arm strikes its last stop, in ms from the pull: the train answers Wide open then, and the stop is heard. */
export const WIDE_STOP_MS = 660;
/** When the arm, let go as a turn is over, strikes home, in ms from then. */
export const FALLS_HOME_MS = 300;
/** The lesson's ticket: how long after its step stands it comes, once the arm has struck home, and how long it takes to come and to go, ms. */
export const COMES = { after: 420, ms: 320, goes: 460 } as const;

/** Named controls (`data-control`); the shop's card removal has the shell's own (ui/TakeOut.tsx `TAKE_OUT`). */
export const CONTROL = { endTurn: "end-turn", highball: "highball", wideOpen: "wide-open", done: "done-choosing", deck: "deck", toTitle: "to-title", newRun: "new-run", continueRun: "continue", settings: "settings", credits: "credits", details: "details" } as const;

/** The selectors the gesture table and the tests find a control by. */
export const SEL = {
  handCard: (uid: number): string => `[data-zone="${ZONE.hand}"] [data-card-uid="${uid}"]`,
  drop: (name: string): string => `[data-drop="${name}"]`,
  /** The stage's aim: where a drag plays a card with no target (table.tsx `stageAim`). */
  stageAim: '[data-aim="stage"]',
  action: (key: string): string => `[data-action-key="${key}"]`,
  control: (name: string): string => `[data-control="${name}"]`,
} as const;

/** The fields a number on the page shows (`data-value-of`), beside the shell's `valueField` for a figure's plate. */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  energy: "energy",
  draw: "draw",
  discard: "discard",
  heat: "heat",
  drag: "drag",
  cinders: "cinders",
  restHeal: "rest-heal",
  choiceLeft: "choice-left",
} as const;

/**
 * The glyphs the client draws (glyphs.tsx gives every one; no part draws a name not here). The shell's plates draw a
 * status by its id, so the game's status ids are here too (Strength is `grit`, Flagged `exposed`, content/foes.ts).
 */
export const GLYPHS = [
  // the run bar and the piles
  "health", "gold", "deck", "relic", "energy", "draw", "discard",
  // the train's counts and acts
  "heat", "drag", "cinder", "cows", "flatcar", "couple", "whistle", "highball", "fire",
  // intents and statuses
  "hit", "car-hit", "guard", "grit", "exposed", "arrive", "flee", "act", "board", "hook", "pull", "build", "junk",
  "freeze", "turn", "rob", "halve", "tip", "cut", "kick",
  // what a foe has of its own, on its plate (foe-signs.ts `TRAIT_SIGNS`)
  "air", "pricks", "twice", "mends", "mad", "then",
  // the turn as it is laid out (ahead.tsx)
  "falls", "then-falls", "later", "aim", "light", "in-the-way",
  // Rattled, on a foe's plate by the status's id
  "shaken",
  // the chart
  "elite", "last", "water", "shed", "shop", "on", "berth", "ahead", "alongside", "aboard", "unknown", "upgrade",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/** A car's paint as a skin token (`var(--game-paint-<paint>)`; skin.tsx gives each; ash is Codex's smoke lilac, LN375). */
export const paintToken = (p: Paint): string => `var(--game-paint-${p})`;

// ---- small readings of the pack, shared by every part --------------------------------------------------------------

/** A card's kind (its id, `coal_shovel`): its picture `card/<kind>`, its car `car_<kind>`, its pose beat's name (LN330). */
export function cardKind(o: Observation, uid: number): string | null {
  const c = o.run.deck.find((x) => (x.uid as unknown as number) === uid);
  return c === undefined ? null : String(c.card);
}

const COUNTED: Readonly<Record<string, number>> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
const TIMES: Readonly<Record<string, string>> = { double: "×2", triple: "×3" };
const SHARE: Readonly<Record<string, string>> = { "half of ": "½", "one and a half times ": "1½" };

/** What a card gives, by its own words (the shell's narrow faces): a number it takes from her is none of it. */
const MARKS: readonly MarkRule[] = [
  { find: /(?<!take |\d)(\d+) (?:(?:more )?damage|back\b)(?: (\w+) times)?/i, glyph: "hit", text: (m) => `${m[1]}${m[2] === undefined || COUNTED[m[2]] === undefined ? "" : `×${COUNTED[m[2]]}`}` },
  { find: /damage equal to/i, glyph: "hit", text: () => "=" },
  { find: /(\d+) Block/, glyph: "guard" },
  { find: /(?<=equal to )(half of |one and a half times )?your Block/, glyph: "guard", text: (m) => SHARE[m[1] ?? ""] ?? "" },
  { find: /(?:gain|generate) (\d+) Heat/i, glyph: "heat" },
  { find: /(double|triple) your Heat/i, glyph: "heat", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /gain back (all|twice) the Heat/i, glyph: "heat", text: (m) => (m[1] === "all" ? "=" : "×2") },
  { find: /gain Block, gain (\d+) more/, glyph: "guard", text: (m) => `+${m[1]}` },
  { find: /(double|triple) your Block/i, glyph: "guard", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /foes' hits deal nothing/, glyph: "guard", text: () => "" },
  { find: /draw (\d+|a) card/i, glyph: "draw", text: (m) => (m[1] === "a" ? "1" : m[1]!) },
  { find: /draw until you hold (\d+)/i, glyph: "draw", text: (m) => `→${m[1]}` },
  { find: /put (a|\d+) cop(?:y|ies) of/i, glyph: "draw", text: (m) => (m[1] === "a" ? "1" : m[1]!) },
  { find: /comes back (?:to your hand|\d+ cheaper)/, glyph: "draw", text: () => "1" },
  { find: /gain (\d+) energy/i, glyph: "energy" },
  { find: /activate/i, glyph: "fire" },
  { find: /highball (?:now|once)/i, glyph: "highball" },
  { find: /flag [\w ]+? for (\d+) turn/i, glyph: "exposed" },
  { find: /rattle [\w ]+? for (\d+) turn/i, glyph: "shaken" },
  { find: /couple the (?:last|top) (\d+) cards/i, glyph: "couple" },
  { find: /next (two|three) cards you lay/, glyph: "flatcar", text: (m) => String(COUNTED[m[1]!]) },
  { find: /set (?:your )?(two|three)?[\w ]*alight/i, glyph: "light", text: (m) => (m[1] === undefined ? "" : String(COUNTED[m[1]])) },
  { find: /(\d+|a) cows? (?:climbs? )?aboard/i, glyph: "cows", text: (m) => (m[1] === "a" ? "1" : m[1]!) },
  { find: /gains (\d+|a) cows?\b(?! for)/, glyph: "cows", text: (m) => (m[1] === "a" ? "1" : m[1]!) },
  { find: /gains (\d+|a) cows? for every cow/, glyph: "cows", text: (m) => `×${m[1] === "a" ? 2 : Number(m[1]) + 1}` },
];

/** The words a mark already says. */
const PLAIN = /\b(?:Play|deal|gain|draw|generate|and|cards?|cow|s|a)\b|[\s.,;:]/gi;
/** For a part with no number in it: the sign of the first of the game's own words it says. */
const FIRST_WORD: readonly (readonly [RegExp, GlyphName])[] = [[/highball/i, "highball"], [/energy/i, "energy"], [/alight/i, "light"], [/cinder/i, "cinder"], [/heat/i, "heat"], [/cows?\b/i, "cows"], [/hits?\b/i, "guard"], [/couples?|uncouple/i, "couple"], [/hand|draw|cards?/i, "draw"], [/block/i, "guard"], [/carriage/i, "flatcar"]];
/** Words left out, on a face that has signs for its sentences. */
export const MORE = { text: "…" } as const;
/** A row in the least room: its first sign, with the dots before or after it, where its words were left out. */
export function firstSign(row: readonly CardMark[]): readonly CardMark[] {
  const first = row.find((m) => m.glyph !== undefined);
  return first === undefined || row.length < 2 ? row : row[0] === first ? [first, MORE] : [MORE, first];
}
/**
 * One part of a card in signs, two at the most, and dots exactly where its words were left out: before the number where it
 * waits for something said before it, after it where there is more to it. Regression (a stranger's look at a hand of ten,
 * 2026-12-23): Graze said "8 Block" for what comes with every third card.
 */
function signsOf(text: string): NonNullable<CardFace["marks"]>[number] {
  if (text.trim() === "") return [];
  const bare = (s: string): boolean => s.replace(PLAIN, "") === "";
  const found = MARKS.flatMap((r) => {
    const m = text.match(r.find);
    if (m === null) return [];
    const says = r.text?.(m) ?? m[1];
    return [{ from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, sign: { glyph: r.glyph, ...(says === undefined ? {} : { text: says }) } }];
  }).sort((a, b) => a.from - b.from);
  const first = found[0];
  if (first === undefined) {
    const word = FIRST_WORD.map(([find, glyph]) => ({ at: text.search(find), glyph })).filter((w) => w.at >= 0).sort((a, b) => a.at - b.at)[0];
    return word === undefined ? [MORE] : [{ glyph: word.glyph }, MORE];
  }
  if (!bare(text.slice(0, first.from))) return [MORE, first.sign];
  const next = found.slice(1).find((x) => x.from >= first.to);
  const two = next !== undefined && bare(text.slice(first.to, next.from)) ? next : undefined;
  return [first.sign, ...(two === undefined ? [] : [two.sign]), ...(bare(text.slice((two ?? first).to)) ? [] : [MORE])];
}

/**
 * What a card gives played, and under it what its carriage gives coupled, for a hand too large for the words. Regressions:
 * (the merge with the shell's hand, 2026-12-22) what a card gives "Couple for 1:" was left out, Buckshot's five shots
 * were marked as one, and Runaway Boiler's burn of its own driver as a hit it deals; (a player's run, 2026-12-23) in a
 * hand of ten Emergency Brake was "14 Block" and no more, neither of its prices told or hinted at.
 */
function marksIn(text: string): NonNullable<CardFace["marks"]> {
  const [play = "", couple = ""] = text.split(/Couple(?: for \d+)?: /);
  const rows = [play, couple].map(signsOf);
  return rows.flatMap((row, i) => (row.length === 0 ? [] : [i === 0 ? row : [{ glyph: "couple" }, ...row]]));
}

/**
 * A card's face as the shell's frame draws it, with its picture (`card/<kind>`, the art table's key for the final
 * `card.<kind>`): the client template's `faceOf`, which every page that draws a card uses. An offered card (no uid) takes
 * the one given. Its tier reads as core's `tierMark` says.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = (c.uid as unknown as number | undefined) ?? 0): CardFace {
  const { word, plus } = c.tierMark;
  return {
    // Its page in the wiki and the tier its upgrades are read from (wiki.tsx).
    id: String(c.card),
    tier: c.tier,
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text: c.text,
    kind: c.type,
    rarity: c.rarity,
    art: `card/${String(c.card)}`,
    glyph: c.type === "attack" ? "hit" : c.type === "junk" ? "junk" : "guard",
    cost: c.cost,
    upgraded: plus > 0,
    // Junk is its name alone: it is never played.
    marks: c.type === "junk" ? [] : marksIn(c.text),
  };
}

/** Where a foe kind's trouble comes from on the line (its `mech.train.at`): ahead, alongside or aboard. */
export function troubleOf(enemy: string): Trouble {
  const def = (game.content.enemies as Readonly<Record<string, { readonly mech?: Readonly<Record<string, unknown>> } | undefined>>)[enemy];
  return (def?.mech?.[TRAIN] as FoeData | undefined)?.at ?? "alongside";
}

// ---- the fight's layout (layout.tsx `trainLayout`) -----------------------------------------------------------------

/** Where a foe stands this moment: on the line ahead, on the open ground alongside, or on a car (its flatcar). */
export type FoePlace = { readonly at: "ahead" | "alongside" } | { readonly at: "aboard"; readonly flatcar: number };

/** A figure's place on the stage, in design px of the box: what `StageFigure` takes, and the box it fills. */
export type Spot = { readonly id: FigureId; readonly art: string; readonly feet: Point; readonly height: number; readonly box: Rect };

export type CarSpot = Spot & {
  readonly flatcar: number;
  /** Where a hand card is dropped to lay it here (`DROP.flatcar`): the car's whole slot, at least 8 px each way. */
  readonly drop: Rect;
  /** Where its card is drawn (`ZONE.car` coupled, `ZONE.lay` marked): a small face over its own car, inside the window. */
  readonly chip: Rect;
};

/** `intent.w`: its room where a phone draws it as one joined plate (phone/fight.tsx `JOINED_W`). */
export type FoeSpot = Spot & { readonly uid: number; readonly place: FoePlace; readonly plate: Rect; readonly intent: Point & { readonly w?: number } };

export type TrainLayout = {
  readonly bar: Rect;
  /** The stage's rect: the whole box, so a backdrop covering it keeps its rail on the box's rail row. */
  readonly stage: Rect;
  /** Where the hand's band starts: `H - 214` (packet section 3). */
  readonly bandTop: number;
  /** The rail's row, under every wheel: round(0.39 * H), higher with foes ahead (layout.tsx `NEAR`). */
  readonly rail: number;
  /** The train's share of its largest size, 1 down: every vehicle shrinks by it together, a foe alongside never. */
  readonly scale: number;
  readonly engine: Spot;
  /** Flatcar 1 (behind the tender) to the last, left to right: the firing order. */
  readonly cars: readonly CarSpot[];
  readonly caboose: Spot;
  /** Daisy on the engine's open footplate, and her plate. */
  readonly hero: Spot & { readonly plate: Rect };
  readonly foes: readonly FoeSpot[];
  /** The engine's Heat and the caboose's Drag, each a glyph and its number on its vehicle. */
  readonly heat: Rect;
  readonly drag: Rect;
  readonly hand: Rect;
  /** The band's left column (the pressure gauge, the piles, the Cinders) and its right one (UNDO, HIGHBALL, END TURN). */
  readonly counters: Rect;
  readonly endColumn: Rect;
};

/** What the layout is made from: the train's length, each flatcar's art, and the foes standing now, in board order. */
export type LayoutInput = {
  readonly flatcars: number;
  /** Each flatcar's art, by flatcar as text: `car_<kind>` coupled, `car_empty` free. */
  readonly cars: Readonly<Record<string, string>>;
  /** Each foe; one `gone` fell this fight: its place is kept and nothing of it is drawn (the layout's `foes` leave it out). */
  readonly foes: readonly { readonly uid: number; readonly kind: string; readonly place: FoePlace; readonly gone?: true }[];
  /** The flatcars whose card has no car painted yet, so its picture stands on the deck as a crate (fight.tsx `CarLoad`). */
  readonly laden?: readonly number[];
  /** The bare flatcars that keep a loaded one's place: a carriage burned up on each in the step still playing. */
  readonly held?: readonly number[];
  /** How high the riders on the caboose stand over its roof, in engine heights: the Drag's count stands over their heads. */
  readonly roof?: number;
};

/** A figure's idle picture's width over its height (art.tsx `aspectOf`), the stand-in's where it has none. */
export type Aspect = (art: string) => number;

/** The layout's signature (layout.tsx). Pure: the same box and input give the same layout. */
export type TrainLayoutFn = (box: DesignBox, input: LayoutInput, aspect: Aspect) => TrainLayout;
