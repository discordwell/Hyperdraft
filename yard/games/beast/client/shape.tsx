// The contract of beast's client (the T7 architect, 2026-12-11): the shapes every file of the client is typed on, the
// names the files share (figures, zones, drop targets, controls, value fields, glyphs, art ids, frame tags), and what
// each file exports. The client is the shell's (packages/shell/src/game.ts) over the chassis with beast's pack, as the
// client template is, with one thing of its own: the pen's door. A fight is the chassis's turn (cards played one at a
// time, an aimed card dragged onto its thing), then one press of the play disc, which ends the turn with the door as
// the player set it (synthesis 2.4: "the door's two settings, held and shut, sit by it on the pen, and the triangle
// names what it will do"). Every other page is the chassis's own action, drawn in this game's look.
//
// The units of the slice each own their files (run/results/T7/r1/p0/architect.md) and change this file only by asking
// for it in their report: a shape changed by one unit is a break for the others. Section numbers are
// docs/yard/beast/mechanic/synthesis.md's; "the packet" is docs/yard/beast/style/packet-gloss.md.

import type { Action, EncounterView, Game, GameEvent, GameState, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Drawn, FigureId, Legal, Rect, Send, ShellState, StageScene } from "../../../packages/shell/src/game.ts";
import type { MapStopFacts } from "../../../packages/shell/src/page.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import type { PenView, ThingLine } from "../mechanics/pen/words.ts";
import type { Door, ThingClass } from "../mechanics/types.ts";

export type { DareView, Door, PenView, ThingClass, ThingLine };

// ---- the state, the actions and the events (engine.tsx) ---------------------------------------------------------------

/**
 * The whole state: the pack's (core's `GameState`) and the door as the player has set it for the coming press. The door
 * is the client's staging, not the pack's state: the pack takes it only as the end-turn payload (`endTurn:<door>`).
 * A play keeps the player's setting while the pen offers it. A setting the pen stops offering, the press, and any step
 * that leaves the turn set it back to "hold", the pen's own (pen `endTurn.none`; the engine unit's defect 1).
 */
export type BeastState = { readonly inner: GameState; readonly door: Door };

/** The client's one action of its own: set the door for the coming press. Undoable; it reveals nothing. */
export type DoorAction = { readonly t: "door"; readonly door: Door };

/**
 * What a player does: the pack's own action (a play, the press as `endTurn` with the door's payload, a map stop, a
 * reward, a shop's buy), by the pack's own key, or a door step. Not wrapped: the template's pages read `action.t` as
 * the pack's, and "door" is no `t` of core's.
 */
export type BeastAction = Action | DoorAction;

/** The keys of the client's own actions. Every other key is the pack's, unchanged (`play:3:e1`, `endTurn:shut`). */
export const KEY = {
  door: (d: Door) => `door:${d}` as ActionKey,
  /** The press: the pack's own end of the turn with the door's payload. */
  press: (d: Door) => `endTurn:${d}` as ActionKey,
} as const;

/** A door step's whole log: one event in a block named `door`. The presented view does not fold it. */
export type DoorEvent = { readonly e: "door"; readonly door: Door };
export type BeastEvent = GameEvent | DoorEvent;
export const DOOR_BLOCK = "door";

// ---- what a player may see (engine.tsx `observe`, the turn built by turn.tsx) -----------------------------------------

/**
 * One setting of the door, as the press would play it (core `endTurnPlan(game, inner, door)`, whose `mech` events keep
 * `about`: ask T3-plan-about). Things by uid. What is shown is what happens (promise 11).
 */
export type DoorPlan = {
  readonly door: Door;
  /** The press with this door: the pack's legal key, `endTurn:<door>`. */
  readonly key: ActionKey;
  /**
   * What the play disc says for it, with the head count the pack cannot give (ask T4-door-heads, met here):
   * "End turn: hold the door", "End turn: shut the door on two". Its label chip still says "End turn" (LN24).
   */
  readonly name: string;
  /** The things that run in at the press, frightened to their nerve (`ran`), and those the pot brings in (`lured`). */
  readonly runs: readonly number[];
  readonly lured: readonly number[];
  /** The things caught as one cell (a shut, the hundred days' lock, a door a thing has shut). */
  readonly caught: readonly number[];
  /** The things held behind the door after the press: they lose their next move. */
  readonly held: readonly number[];
  readonly bursts: boolean;
  readonly locks: boolean;
  /** The last of them caught: the press wins the fight. */
  readonly clears: boolean;
  /**
   * The things' hits on him after the press: all of it, what gets past his Block, and whether any part cannot be known
   * (core `PlanUnknown`: a hidden intent, or a card not yet seen), as core's `incoming.unknown` says.
   */
  readonly hits: { readonly total: number; readonly afterBlock: number; readonly unknown: boolean };
  /**
   * The dares this press judges (the dare's `turnEnd`, heard in the plan's `mech` events): what each won pays, and each
   * lost one's forfeit, landing at the next turn's start (`lost`) or owed at the next fight when the press clears the room
   * (`owed`). Regression (the first-timer and the looker-screen, T7 r3, 2026-12-12): END TURN said "they hit you for 21,
   * and 11 gets past your Block", and two dares lost at the same press took 17 more.
   */
  readonly dare: { readonly won: readonly number[]; readonly lost: readonly number[]; readonly owed: readonly number[] };
};

/**
 * The pen as the screen shows it: the pen's own view (`observation.screen.mech.pen`), which holds what the module unit
 * added for LN43 (`burstsSoFar`, the forecast of the next turn) and the cells shut in order (`cellsShut`).
 */
export type PenShown = PenView;

/**
 * What one card would do to the pen if played now (M1, LN43: the push a thing will have is on the screen before the play
 * that pushes it past its nerve): the pen's numbers after the play, read by playing it on a copy of the state. Only the
 * pen's numbers and his Block: a card that draws shows nothing of what it would draw.
 */
export type PlayPreview = {
  readonly bars: number;
  readonly pushAtPress: number;
  readonly bursts: boolean;
  readonly locks: boolean;
  readonly block: number;
  /** The hits after the play, as the door the press would use then plans them (a play that ends the fight plans none). */
  readonly hits?: DoorPlan["hits"];
  /** The things the press after the play would catch: their intents are drawn as caught, as the plan's are at rest. */
  readonly caught?: readonly number[];
  /** Each thing after the play, by uid: its Fright (panic included), what it would push with, and how it would run in. */
  readonly things: Readonly<Record<string, { readonly fright: number; readonly push: number; readonly runs: ThingLine["runs"] }>>;
};

/** The fight's turn while it waits on the player (not during a pending choice from the hand): what the fight page draws. */
export type PenTurn = {
  readonly pen: PenShown;
  /** The dare's view (`observation.screen.mech.dare`): open dares as chips with their bet, forfeit and pay. */
  readonly dare: DareView;
  /** The doors the pen offers now (the pack's legal end-turn keys, pen `endTurn.menu`), in the pack's order. */
  readonly menu: readonly Door[];
  /** The door the press uses: the player's setting when the menu offers it, else the menu's first. */
  readonly door: Door;
  /** Each offered door's plan. */
  readonly plans: Readonly<Partial<Record<Door, DoorPlan>>>;
  /** Each legal play's preview, by its key. */
  readonly previews: Readonly<Record<string, PlayPreview>>;
  /**
   * The cards played this turn, by uid, in the order played: out, face up, until the turn ends (2.2; core
   * `turnState.out`). The observation keeps them in the discard pile; the page draws them in `played` and the discard
   * pile without them, and they fly from `played` to the discard as the turn ends.
   */
  readonly played: readonly number[];
};

/**
 * What a player may see: the pack's observation untouched, and the door and the turn beside it. An intersection, not a
 * wrapper, so every page of the template that reads an `Observation` reads this one unchanged.
 */
export type BeastObs = Observation & {
  /** The door as the player set it (`BeastState.door`). */
  readonly door: Door;
  /** The fight's turn; null on every other screen and moment. */
  readonly turn: PenTurn | null;
  /**
   * What is in his cells this run: every head of the cells shut in the fights he has won (the pen's block, `run.mech`),
   * and this fight's caught. The dress's bell counts it as the subscribed (packet section 2); the observation carries
   * the block only as words (`run.carried`).
   */
  readonly inCells: number;
  /**
   * The fight just won, by its case id, on the reward page that follows it (the core's `run.lastEncounter`), so the page
   * says the room's way out (its scene's `close`); null on every other page.
   */
  readonly wonLast: string | null;
  /** The forfeits of dares lost as a room cleared, owed at the next fight's first turn (the dare's run state, `owed`). */
  readonly owed: readonly number[];
};

// ---- what the views hold (slice.tsx) ----------------------------------------------------------------------------------

/**
 * Before an action: a card picked up, waiting for its target (a click on the card, then on a thing); a rest just taken,
 * shown on its own page until the next step; how many pictures of the scenes the run plays now the player has gone on
 * from. A run travelled on the Site's plan keeps nothing across a reload (the plan is the observation's), so `Slice.kept`
 * is absent.
 */
export type Local = { readonly aim: number | null; readonly rest: { readonly heal: number } | null; readonly scene: number };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "scene" };

/** What the views draw from (Slice.model). */
export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: BeastObs | null;
  readonly shown: BeastObs | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly rest: { readonly heal: number } | null;
  readonly scene: number;
  readonly shell: ShellState;
};

/** A place of the run layer: a stop of the Site's plan, as the page's facts carry it. */
export type Place = MapStopFacts;

export type Shape = {
  readonly state: BeastState;
  readonly obs: BeastObs;
  readonly action: BeastAction;
  readonly event: BeastEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  readonly place: Place;
};

// ---- names the files share ----------------------------------------------------------------------------------------------

/** The Beast's figure, and each thing's by its uid. */
export const HERO: FigureId = "hero";
export const thingFigure = (uid: number): FigureId => `e${uid}`;

/** Card zones (`data-zone`): a card drawn flies from its pile, a card played to `played`, the rest to the discard. */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  /** Cards played this turn: out, face up, until the turn ends (2.2; core `playedStaysOut`). */
  played: "played",
  exhausted: "exhausted",
  reward: "reward",
  deck: "deck",
} as const;

/**
 * Where a claim of the page's names a thing (page.ts `Says`, `FactsTable.where`; LN116): a card by the shell's
 * `card:<uid>`, a thing of the fight by `thing:<uid>`. facts.tsx `where` says where each stands: a card in "hand",
 * "played", "discard" or "exhausted"; a thing "loose", in the "pen" or in a "cell".
 */
export const WHERE = { card: (uid: number) => `card:${uid}`, thing: (uid: number) => `thing:${uid}` } as const;

/** Drop targets (`data-drop`): each thing not behind the door, by its figure id. */
export const DROP = { thing: (uid: number) => thingFigure(uid), takeOut: "take-out" } as const;

/**
 * Named controls (`data-control`) that take no action key of their own. Every other control carries its action's key
 * (`data-action-key`): a door setting carries `door:<door>`. The play disc is `end-turn` (the shell's name, read by
 * `screen.dress` and the frames runner) and carries the press's key too.
 */
export const CONTROL = { endTurn: "end-turn", deck: "deck", map: "map", toTitle: "to-title", draw: "draw-pile", discard: "discard-pile" } as const;

/**
 * The numbers the screen shows, by the field its `data-value-of` names, beside the shell's own for a figure
 * (`valueField.hp(fig)`, `.maxHp(fig)`, `.block(fig)` in packages/shell/src/ui/plate/PlateParts.tsx): the Beast's health
 * and Block, and a thing's nerve left. facts.tsx's `truth` gives each one the page draws; a page that draws a number
 * under a field not here is a break of the contract.
 */
export const VALUE = {
  /** Prize money (the run's gold, 10.2). */
  prize: "gold",
  trophies: "relics",
  deck: "deck",
  /** Hard rooms walked past, waiting at the gate (the template's run bar count). */
  left: "left-behind",
  draw: "draw",
  discard: "discard",
  played: "played",
  /** The pen: its bars, what the bars meet at the press, the push inside now and at the press, the days, the pot, Hype. */
  bars: "bars",
  holds: "holds",
  push: "push",
  pushAtPress: "push-at-press",
  days: "days",
  pot: "pot",
  hype: "hype",
  /** Cells shut this fight, and the things caught in them. */
  cells: "cells",
  caught: "caught",
  /** The pen's bursts this fight (S21: each costs more than the last), the plate's one sign of that. */
  bursts: "bursts",
  /** A thing's Fright (panic included), its nerve, its panic, what it pushes with and its rattle, by figure. */
  fright: (fig: FigureId) => `fright:${fig}`,
  nerve: (fig: FigureId) => `nerve:${fig}`,
  panic: (fig: FigureId) => `panic:${fig}`,
  thingPush: (fig: FigureId) => `push:${fig}`,
  rattle: (fig: FigureId) => `rattle:${fig}`,
  /** An open dare, by its place in the dare's list: its bet, its forfeit and its pay. */
  dareBet: (i: number) => `dare-bet:${i}`,
  dareForfeit: (i: number) => `dare-forfeit:${i}`,
  darePays: (i: number) => `dare-pays:${i}`,
  /** The coming hits after the press with the door as set: all of it, and what gets past his Block. */
  hits: "hits",
  hitsPast: "hits-past",
  /** What is in his cells this run (`BeastObs.inCells`): the dress's bell, the subscribed. */
  inCells: "in-cells",
} as const;

/**
 * Every glyph the client draws, a closed list, so a missing glyph is a type error (glyphs.tsx draws each in the packet's
 * line; section 8's set: a blow, a net, a door, a shield, a cage, a tally, an eye, a person, a crate, the bar's).
 */
export const GLYPHS = [
  // the run bar and the piles
  "health", "prize", "trophy", "deck", "map", "draw", "discard", "played", "exhausted",
  // the dress (LN17, LN24, LN25): an eye and a count, a thumbs-up, a bell, the play triangle
  "watching", "liked", "subscribed", "play",
  // a card and the turn: its Loud number (a speaker), Block, bars put up, a scare
  "loud", "block", "bars", "scare",
  // the pen: the push, the days (his tally), the pot, Hype, the powers down, Hold the Door, a burst, the lock, a cage,
  // the door held and shut
  "push", "days", "pot", "hype", "megaphone", "chain", "still", "burst", "lock", "cage", "held", "shut",
  // a thing: its nerve, its panic, its class, its rattle, a tick when it runs at the press, the pot's lure, a hider
  "nerve", "panic", "calm", "safe", "euclid", "keter", "rattle", "runs", "lured", "hiding",
  // intents: a blow, a guard's Cut the Bars, the Hall Monitor's Shut the Door, the Porter's After You, a move lost, unread
  "hit", "cut", "shuts", "opens", "lost", "unread",
  // statuses: the pen's two, the Counting Man's count (under the classic Grit key), and the chassis's for a scripted frame
  "shaken", "riled", "counted", "grit", "exposed", "bleeding",
  // a dare: its bet and its forfeit
  "dare", "forfeit",
  // the plan's grease-pencil marks (packet section 4) by map kind, and a hard room walked past (his chalk arrow)
  "fight", "hard", "unknown", "stores", "rest", "page", "shop", "boss", "left", "waits",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/**
 * The art run's id of each thing of the pack (`char.<id>.<pose>` in art-runs/yard-beast/final/gloss), by its content key
 * (content/keys.ts `THING_KEYS`; the content id is `beast_<key>`). Kept finals stand under the style stage's ids; a thing
 * the style stage did not paint is painted under the id here by the packet unit's batch, or drawn as a stand-in until
 * it is. The Night Guard is drawn as the kept office guard (packet section 7: slate-blue uniform, a catch net).
 */
export const THING_ART = {
  moth: "hall_moth",
  chair: "office_chair",
  guard: "office_guard",
  hands: "drain_hands",
  rats: "rat_swarm",
  eyes: "thousand_eyes",
  monitor: "hall_monitor",
  counting: "boss_1",
} as const;
export type ThingArtId = (typeof THING_ART)[keyof typeof THING_ART];

/** The Beast's art id: `char.player.<pose>` (`ArtTable.hero`). */
export const HERO_ART = "player";

/** Art keys the files share: the host's face in the bar, the plan of an act under the map, a place's backdrop. */
export const ART = {
  face: "face/host",
  plan: (act: number) => `map/act${act}`,
  /** Act 1's fights stand in the Deep Cells' hall (`bg.cells.hall`); the run's first page, his block (`bg.block.home`). */
  hall: "bg/cells/hall",
  post: "bg/cells/post",
  home: "bg/block/home",
  intro: (n: 1 | 2 | 3) => `panel/intro_${n}`,
  /** An act's close, painted (`panel.act1_close`): Ruth with the book, him chalking the door, the old thing in the stair. */
  close: (act: number) => `panel/act${act}_close`,
  /** The lost ending: him back in his cell, its door locked on him (story `loss/report`); drawn in code until painted. */
  lost: "panel/loss",
} as const;

/**
 * The tags the scripted frames carry beyond the shell's (`page:<kind>`, `case:<id>`, `act:<n>`, `intro`, `staging`,
 * `drawer:<name>`): `compose:<name>` marks the frames the screens tool (games/beast/art/screens.ts) photographs at every
 * size of the grid into the art run's `final/gloss/screens/` (one frame a name); `scene:<name>` marks a picture shown
 * whole (an intro screen), composed into `final/gloss/scenes/`.
 */
export const COMPOSE_TAG = "compose";
export const SCENE_TAG = "scene";
/**
 * The composed screens: the cold open with a moth held behind the door and the forecast up (`cells`); the worked
 * example's Hard fight on its first turn (`eyes`, synthesis 9); a shut cell, its things caged and staying (`caged`); the
 * boss with his line over the stage (`boss`); and the run on the Site's plan (`run`).
 */
export const COMPOSED = ["cells", "eyes", "caged", "boss", "run"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `${COMPOSE_TAG}:${name}`;
export const SCENES_SHOWN = ["intro-1", "intro-2", "intro-3", "act1-close"] as const;
export type SceneShown = (typeof SCENES_SHOWN)[number];
export const sceneTag = (name: SceneShown): string => `${SCENE_TAG}:${name}`;

// ---- what each file exports (index.tsx wires these names) ----------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`
// turn.tsx      `turnOf: TurnOf`
// slice.tsx     `slice: Slice<Shape>`
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable`, `look: Look`
// skin.tsx      `skins: SkinSet`, `PALETTE` (the packet's inks, for the drawn parts)
// glyphs.tsx    `glyphs: Readonly<Record<GlyphName, { svg: string; title: string }>>`
// table.tsx     `sceneOf: SceneOf`, the fight's layout (`layoutOf`), `encounterOf`
// fight.tsx     `Fight: View<Shape>` (its props add `dress`), `fightKeys: Keys`
// pen.tsx       the pen's plate, the door's switch, the play disc's place and the forecast, drawn inside the fight
// gestures.tsx  `gestures: Gestures<Shape>`
// grid.tsx      `layerOf: (m: Model) => RunLayer<Place>`, `stopsOpen`, `mapGlyphs`, `MARKS`
// behind.ts     the template's, unchanged: what a route left behind
// views.tsx     `viewsOf: (dress: Dress | null) => Views<Shape>`, `route`
// dress.tsx     `DRESS: Dress` (the video: the window, the bar's dress, the chapter, the captions, the play disc's drawing)
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// intro.ts      `INTRO: Intro`
// index.tsx     the client: `defineGame<Shape>({...})`, with `words`
// vitest.config.ts  the client's tests, test/<unit>.test.tsx (pnpm gfx runs them; from yard/:
//                   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>)

/** The fight's turn of a state: null off a fight's player turn and during a pending choice. Reads the state; writes nothing. */
export type TurnOf = (game: Game, state: BeastState) => PenTurn | null;

/** What the stage stands now (Views.stage): the Beast, each thing loose or held where it stands, each caged thing down in its cage. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** A key the page takes (Views.keys' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** A thing as the stage stands it (table.tsx): loose, held behind the open door, or caged in a shut cell (kind `down`). */
export type ThingStand = "loose" | "held" | "caged";

/** The encounter the page draws, from the presented observation (`m.shown ?? m.obs`), or null off a fight. */
export type EncounterOf = (o: BeastObs | null) => EncounterView | null;

// ---- the look's drawn parts (art.tsx) -----------------------------------------------------------------------------------

/** The look's parts the fight, the map and the stage draw with: drawings made in code, and the art key of each figure and place. */
export type Look = {
  /** `StageFigure.art` of a thing by its content id (`beast_moth`): `enemy/<THING_ART id>`. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight by its case id. */
  backdrop(caseId: string): string;
  /** `CardFace.art` of a card by its content id, or null when the art run has no picture for it. */
  cardArt(card: string): string | null;
  /** The open pen's door drawn over a held thing (bars in front, the door ajar, his chalk tick), at a figure's box (2.8). */
  heldDoor: Drawn;
  /** A shut cage drawn over a caged figure whose caged pose is not painted (packet section 9), at its figure's box. */
  cage: Drawn;
  /** Whether a figure (`figureArt`'s key) is painted sat in its own cage, so the fight draws no cage over it. */
  cagePainted(figure: string): boolean;
  /** His chalk tally of `n` days, in fives, for the pen's door and a cell's mark. */
  tally(n: number): Drawn;
  /** His camera set down in the room and pointed at him (packet section 2; LN18, LN26), drawn on a fight's floor. */
  camera: Drawn;
};

/** A rect a part of the fight is placed in, in design pixels, as the layout gives it. */
export type Placed = { readonly figure: FigureId; readonly box: Rect };
