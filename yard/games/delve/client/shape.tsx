// The contract of delve's client (the T7 architect, 2026-12-09): the shapes every file of the client is typed on, the
// names the files share (figures, zones, drop targets, controls, value fields, glyphs, frame tags), and what each file
// exports. The client is the shell's (packages/shell/src/game.ts) over the chassis with delve's pack, the way the bench
// fixture is (packages/shell/test/bench/engine.tsx): a fight is a row of cards laid on the course's blocks by gesture,
// then one Work. Every other page is the chassis's own action, drawn in this game's look.
//
// The units of the slice each own their files (run/results/T7/r1/p0/architect.md; round 9's split,
// run/results/T7/r9/p0/architect.md) and change this file only by asking for it in their report: a shape changed by one
// unit is a break for the others. Section numbers are docs/yard/delve/mechanic/synthesis.md's.
//
// Round 9 (the T7 architect, 2026-12-11) follows the owner's send-back (LN44, LN48, LN70): the story is The King Below
// (T2 r3), the look is the voxel packet (T6 r5, docs/yard/delve/style/packet-voxel.md), and the course's roads read
// counts (T3 r6, T4 r4, T5 r10: Drive Home's Cairns, the Fold's walls, Temper's worked edges; Temper, Light the Room and
// the Lampstone stand beside the course after their Work). What it added here: `Outcome.onFace` (LN106), `Idle`'s count
// to the right (ask T5-alone-line), `Beside` and `Scale` (asks T4-beside, T4-road-ops, T5-fold-chip, T5-beside-marks),
// their `VALUE` fields, the glyphs they need, `Cell.pays` (screen.harder-way), the voxel `Material` and `BuiltLook`
// (LN108), the composed screens of the voxel places, and the intro's three pictures (`INTRO_PANELS`).

import type { Action, Game, GameEvent, GameState, HubView, IntentView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Drawn, FigureId, Legal, Rect, Send, ShellState, StageScene } from "../../../packages/shell/src/game.ts";
import type { Fire } from "../mechanics/course/forecast.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import type { Laid, OreByMetal, Place, TIER_NAMES } from "../mechanics/types.ts";

export type { CourseView, Fire, Laid, NoiseView, OreByMetal, Place };

// ---- the state, the actions and the events (engine.tsx) ---------------------------------------------------------------

/**
 * The whole state: the pack's (core's `GameState`) and the row laid this turn, sorted by block. A card laid is still in
 * the pack's hand until the Work; the row is empty off a fight and after every step that is not a lay or a lift.
 */
export type DelveState = { readonly inner: GameState; readonly row: readonly Laid[] };

/**
 * What a player does. In a fight waiting on its row: lay a hand card on a block, lift a laid card back to the hand, or
 * Work the row as laid (the pack's `endTurn` with the row's payload, course/row.ts `payloadOf`). Anywhere else: the
 * pack's own action, by the pack's own key.
 */
export type DelveAction =
  | { readonly t: "lay"; readonly card: number; readonly at: number }
  | { readonly t: "lift"; readonly card: number }
  | { readonly t: "work" }
  | { readonly t: "inner"; readonly action: Action };

/** The keys of the client's own actions. An inner action's key is the pack's key unchanged (`follow:...`, `takeCard:...`). */
export const KEY = {
  lay: (card: number, at: number) => `lay:${card}@${at}` as ActionKey,
  lift: (card: number) => `lift:${card}` as ActionKey,
  work: "work" as ActionKey,
} as const;

/**
 * The row changed, and the row after it: a card laid on a block (`from` "hand", `to` `block:<at>`) or lifted back
 * (`from` `block:<at>`, `to` "hand"); or, with `card` null, the row cleared by its Work. It is the only event of the
 * client's own, logged in a block named `row`: a lay's and a lift's whole log, and the last block of a Work's log, after
 * the pack's events. Every other event is the pack's.
 *
 * During a Work's replay the cards drawn on the blocks are the step's first page's row (`Model.shown.row`) while each is
 * still in the presented hand (`view.inner.encounter.hand`); a laid card that stands is drawn built on its block once
 * the Work has fired it (`view.fired`), until the step settles on the new course.
 */
export type RowEvent = { readonly e: "row"; readonly row: readonly Laid[]; readonly card: number | null; readonly from: string | null; readonly to: string | null };
export type DelveEvent = GameEvent | RowEvent;
export const ROW_BLOCK = "row";

// ---- what a player may see (engine.tsx `observe`, built by turn.tsx) ---------------------------------------------------

export type DelveObs = {
  /** The pack's observation, untouched: the run, the screen, the pack's own legal actions. */
  readonly inner: Observation;
  readonly row: readonly Laid[];
  /**
   * The ore in the pack by its metal's tier ("2" bluesilver, "3" salt-iron, "4" roots-metal), on every screen: the
   * course's run state (`inner.run.mech.course`, course/forge.ts `oreOf`). The pack's `run.carried` says it in words.
   */
  readonly ore: OreByMetal;
  /** The course's turn while a fight waits on the player's row; null on any other screen or moment. */
  readonly turn: CourseTurn | null;
  /** This engine's legal actions (Engine.legal returns these). */
  readonly legal: readonly Legal<Shape>[];
  /**
   * On the reward: the fight that opens as soon as its card is taken or skipped, with no run page between (an act's boss,
   * the next act's first fight); null on every other page and when the run page comes next.
   */
  readonly next?: Next | null;
  /**
   * On the reward of a harder fight: the ore it paid beyond what was dug; null on every other page and after a fight that
   * paid none (LN117 (1), 2026-12-11, the maintainer).
   */
  readonly paid?: OrePay | null;
};

/**
 * Ore a harder fight pays beyond what is dug in it: its count, how a person says it ("3 bluesilver ore"), and its metal,
 * whose ink its glyph is filled with as the bar's is (T7 r11 fixer, 2026-12-11, looker-first-timer F4: the Thing in the
 * Lake's "+4" wore bluesilver's ink and said lake-iron).
 */
export type OrePay = { readonly n: number; readonly says: string; readonly metal: number };

/**
 * The fight a reward's choice opens at once: its name, whether it is its act's boss, and the act it begins when it is the
 * next act's first fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7 and F8: "Salt-Eels starts as soon as you take a
 * card or skip" read as a broken sentence, and nothing said the Great Tor was the act's last fight).
 */
export type Next = {
  readonly name: string;
  readonly boss: boolean;
  readonly act: number | null;
  /**
   * The health the act's end gives back before the next act's first fight (the heal between acts), when `act` is set:
   * health went from 41 to 62 there and only the screen reader's line said so (T7 r9 p1 fixer, 2026-12-11,
   * looker-first-timer F6).
   */
  readonly heal?: number;
  /**
   * Set when it is a harder fight the run goes straight on to, with no run page to mark its way: what it pays beyond the
   * ore dug in it, or null when it pays none (LN117, 2026-12-11, the maintainer).
   */
  readonly harder?: OrePay | null;
};

/**
 * What Guard does, where a player meets it: the keyword's words and Wren's tag when the row gives her Guard (T7 r7 fixer,
 * 2026-12-10, looker-first-timer F4: nothing said what Guard does).
 */
export const GUARD_LINE = "Guard takes a hit before your walls and your health do. It's gone at the start of your next turn.";

/** An act's number as a word, as an opening and a line say it ("Act two"). */
export const ORDINAL: readonly string[] = ["", "one", "two", "three", "four", "five"];
export const actWord = (n: number): string => ORDINAL[n] ?? String(n);

/** Where a hand card may be laid, block by block: the lay's key, or the course's own words for why not ("Cairn stands on block 2"). */
export type Spot = { readonly key: ActionKey } | { readonly why: string };

/** One hit part of a foe's move: what each hit lands for, and how many times. */
export type HitPart = { readonly n: number; readonly times: number };

/** The fight as the Work of the row as laid would leave it, before the foes' turn (course/forecast.ts `forecastWork`). */
export type Outcome = {
  /**
   * Wren as the Work leaves her, and how many times a foe snaps back at her in it (0 for none); and what the foes' shown
   * hits take from her health in the foes' turn after it, past her Guard and her walls (core `endTurnPlan` afterBlock:
   * a hidden move counts for nothing, so this is what is known; 0 when the Work ends the fight).
   */
  readonly hero: { readonly hp: number; readonly block: number; readonly snapped: number; readonly struck: number };
  /**
   * Each foe as the Work leaves it: its health and Guard, whether it falls, and whether the row takes its move away (a
   * light's shy, the Pail's stone: its intent turns to a lost move in the Work, felled after or not), which the page shows before Work; and
   * what its shown move hits for once the Work is done, when the row changes it (a light that ends the Salt's Ravenous),
   * else null: each hit part as its intent draws it, a number and how many times it lands (T7 r4 fixer, 2026-12-09,
   * looker-rules 1: two bites of 6 were added into one 12, which read as the light making the eels hit harder). `seen`:
   * the move a light in the Work brings to view, for a foe whose move is hidden now, else null (T7 r6 fixer, 2026-12-09,
   * looker-first-timer F8: it showed only when the next turn began).
   */
  readonly foes: readonly { readonly uid: number; readonly hp: number; readonly block: number; readonly down: boolean; readonly lost: boolean; readonly hit: readonly HitPart[] | null; readonly seen?: IntentView | null }[];
  /** Every foe is down in the Work: the fight ends there. */
  readonly won: boolean;
  /**
   * Each wall standing once the Work is done, by its block, with its health: a wall already standing is mended by its
   * fire, at the tier the row raises it to, and the page shows that before Work.
   */
  readonly walls: readonly { readonly at: number; readonly health: number }[];
  /**
   * The uid of what stands on the course's last block once the Work is done, or null: the face a thing covers is read off
   * the forecast's own Work, so the page keeps no rule of its own on which thing leaves its block (LN106; the owner,
   * 2026-12-10, LN87: a light laid on the face was said to leave it open, and stood there for the fight). The fix is
   * yard/notes/delve-why/fix-face-cover.patch; its test is client/test/light-leaves.test.tsx.
   */
  readonly onFace: number | null;
  /**
   * The noise once the Work is heard (2.3, 2.10: "the rim of the light shows what the noise of this row would wake"):
   * the rings toward the next mark, and a tell owed if the row passes one. Null when the fight has no noise.
   */
  readonly noise: NoiseView | null;
};

/**
 * A fire that changes nothing: its block, its card, and why. `nothing`: its word for the next block found nothing there.
 * `alone`: its word for the blocks to its right found no card it changes, and `right` counts the cards that are there
 * (0 when none; the course's `alone` event's n, ask T5-alone-line), so the page says "nothing to its right" only when
 * nothing is. `unfired`: a laid card that never fires, the fight over before its turn. `empty`: laid where it can do
 * nothing at all.
 */
export type Idle =
  | { readonly at: number; readonly uid: number; readonly why: "nothing" | "unfired" | "empty" }
  | { readonly at: number; readonly uid: number; readonly why: "alone"; readonly right: number };

/**
 * A thing that stands beside the course and holds no block (the course view's `beside`; standing.ts `goesBeside`: a
 * Lampstone, Temper and Light the Room after the Work each is set; asks T4-beside, T3-lamp-beside, T5-lightroom-leaves).
 * `n` is its own number now (Light the Room's, which grows at each fire; 0 for a thing that grows by nothing), `grows`
 * what it grows by. `fires` are its fires in the Work as laid (`Fire.at` is -1: it fires as the Work starts, before
 * block 1), each its own, so two things beside the course are never drawn as one card firing twice (ask T5-beside-marks).
 */
export type Beside = {
  readonly uid: number;
  readonly card: string;
  readonly name: string;
  readonly n: number;
  readonly grows: number;
  readonly fires: readonly Fire[];
};

/**
 * What a card that reads a count reads in the Work as laid, by its op (mechanics/types.ts CourseOp; asks T4-drive-op,
 * T4-road-ops, T5-fold-chip): the count, what it gives at that count, and whether the Work counts it (one Fold and one
 * Temper count, the larger; of two alike, the one to the left). Read off the forecast's own Work and the module's own
 * functions (course/standing.ts `driveTimes`, `foldSteps`, `temperTiers`), never a copy of their rules.
 *
 * - `hitStanding` (Drive Home): `count` Cairns standing as it fires; it hits `times` of its size.
 * - `foldMend` (Raise the Fold): `count` drystone walls standing; every wall mends `steps` times the Fold's own more.
 * - `edgeTier` (Temper): `count` worked edges laid this Work; every edge laid fires `tiers` higher.
 */
export type Scale =
  | { readonly op: "hitStanding"; readonly count: number; readonly times: number }
  | { readonly op: "foldMend"; readonly count: number; readonly steps: number; readonly counts: boolean }
  | { readonly op: "edgeTier"; readonly count: number; readonly tiers: number; readonly counts: boolean };

/** One turn of the course, as the fight's page reads it. Everything here is a function of the state and the row. */
export type CourseTurn = {
  /** The course module's view (`inner.screen.mech.course`), typed. */
  readonly course: CourseView;
  /** The noise module's view (`inner.screen.mech.noise`), typed; null when the fight has none. */
  readonly noise: NoiseView | null;
  /** Each hand card the course can lay (junk included, with its reason), by uid: one Spot a block, index = block. Laid cards are absent. */
  readonly spots: Readonly<Record<number, readonly Spot[]>>;
  /**
   * Each hand card's width in blocks, laid or not, by uid (course/data.ts `cardWidth`). The pack's hand view has no cost
   * (`cost` is null: the game has no energy), so a card's face draws its width from here.
   */
  readonly widths: Readonly<Record<number, number>>;
  /** What the row as laid fires, in the Work's order: laid cards and built things (course/forecast.ts `forecast`). */
  readonly fires: readonly Fire[];
  /**
   * Each fire whose word for the next block, or for the blocks to its right, finds nothing there and does nothing: the
   * block says so before Work (synthesis 2.4; the course's `nothing` and `alone`, read off the forecast's own Work).
   */
  readonly idle: readonly Idle[];
  /**
   * Each laid card that hits for a count (Burst the Vein: for each ore dug this fight), by uid: what its fire strikes each
   * foe for in the Work as laid, the count as it stands when it fires (T7 r6 fixer, 2026-12-09, looker-first-timer F4).
   */
  readonly counted: Readonly<Record<number, number>>;
  /** Each thing beside the course, in the order the course view lists them (the order they fire as the Work starts). */
  readonly beside: readonly Beside[];
  /**
   * Each card that reads a count, by uid: every one laid in the row, standing on a block, or standing beside the course,
   * as the Work as laid reads it. A card in the hand is absent: its face says what it counts, not a number.
   */
  readonly scales: Readonly<Record<number, Scale>>;
  readonly after: Outcome;
  /** The Work's key (always legal on a turn) and its name as the actions say it ("Work: Pick on 2, Chisel on 3"). */
  readonly work: { readonly key: ActionKey; readonly name: string };
};

// ---- the presented view, the slice's local state and the model ----------------------------------------------------

export type DelveView = {
  readonly inner: View;
  readonly row: readonly Laid[];
  /**
   * The course's `fired` events folded so far in the Work being replayed: the k-th is `turn.fires[k - 1]` of the step's
   * first page (the Work has no chance in it, so the forecast is what happens). 0 at rest: the Work's last event, the row
   * cleared, ends the count (engine.tsx `fold`).
   */
  readonly fired: number;
};

/** A cell of the run layer: a fight a lead offers, a harder one, or the way down. Its words are its tooltip. */
export type CellKind = "fight" | "elite" | "on";
/**
 * One thing a way on pays beyond a plain fight, as the run page draws it on the way before it is taken (BRIEF 5.24,
 * B5.24-harder-shown; the owner, LN45 (3): "does that give you any reward?"): a glyph and its word, the word one of
 * packages/sim/src/fight-pay.ts `payWords` of the way's case, so `screen.harder-way` reads it.
 */
export type Pay = {
  readonly glyph: GlyphName;
  readonly word: string;
  /**
   * How a sentence says it, where the word alone does not: the ore a harder fight pays is drawn as its number and said
   * with its metal ("3 bluesilver ore"; LN117, 2026-12-11, the maintainer).
   */
  readonly says?: string;
  /** Ore's metal, whose ink fills its glyph (looker-first-timer F4, T7 r11). */
  readonly metal?: number;
};
export type Cell = {
  readonly kind: CellKind;
  readonly glyph: GlyphName;
  /** The foe a fight's cell shows: its case's first foe, by content id (T7 r7 fixer, 2026-12-10, looker-first-timer F6). */
  readonly foe?: string;
  readonly tip: { readonly title: string; readonly line: string };
  readonly col: number;
  /**
   * What the way pays beyond a plain fight (a harder way's; empty for a plain one, and for a harder one whose case pays
   * nothing more). A harder way draws the game's word for an elite (`Words.eliteLead`) and these beside it.
   */
  readonly pays: readonly Pay[];
};
/** A row of the run layer already dug: the column dug through and what the cell held (kept over a reload). */
export type Dug = { readonly col: number; readonly what: CellKind };

export type Local = {
  /** A hand card picked up by a click, waiting for a block's click; a drag needs none. */
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  /** The card the forge raised on this page, and the tier it went to, until a step that is no forge's. */
  readonly raised: Raised | null;
  /** A fight's opening shown over its stage: a new act's place, or a boss by name, until the next step. */
  readonly opening: Opening | null;
  /** The health Wren got back as the fight ended, while its reward stands (0 or absent: none). */
  readonly healed?: number;
};
/**
 * The title over a fight's stage as it opens: the act and its place when the step began an act ("Act two", "The
 * Salt"), or a boss's name; `n` counts openings, so each shows once.
 */
export type Opening = { readonly over: string | null; readonly title: string; readonly n: number };
/** A card the forge raised: its uid and its new tier, and how many offers the forge held before the raise. */
export type Raised = { readonly uid: number; readonly tier: number; readonly offers: number };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" };

export type Model = {
  readonly obs: DelveObs | null;
  readonly shown: DelveObs | null;
  readonly view: DelveView | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  readonly raised: Raised | null;
  readonly opening: Opening | null;
  readonly healed?: number;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: DelveState;
  readonly obs: DelveObs;
  readonly action: DelveAction;
  readonly event: DelveEvent;
  readonly view: DelveView;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  readonly place: Cell;
};

// ---- the names the files share ------------------------------------------------------------------------------------

/** The stage's figures: Wren, each foe by its EnemyUid, and an arrival the noise has told, waiting past the light. */
export const HERO: FigureId = "hero";
export const foeFigure = (uid: number): FigureId => `e${uid}`;
/** `k` is the arrival's index in the noise's `told`, from 0 (facts.tsx and table.tsx read it so). */
export const toldFigure = (k: number): FigureId => `told${k}`;

/**
 * Card zones (`data-zone`, `data-card-zone`): where a card is drawn, and where a `card` beat flies it from and to. A
 * laid card is drawn in its block's zone; a card a beat sends "hand" to "discard" while it lies on block `at` flies
 * from `block:<at>`.
 */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  exhausted: "exhausted",
  reward: "reward",
  deck: "deck",
  /**
   * Things that stand beside the course and hold no block (a Lampstone, Temper, Light the Room after the Work each is
   * set): a `beside` event flies the card from `block:<at>` to here (ask T4-beside).
   */
  beside: "beside",
  block: (at: number) => `block:${at}`,
} as const;

/** Drop targets (`data-drop`): each block of the course, by its index from 0. */
export const DROP = { block: (at: number) => `block:${at}` } as const;

/** Named controls (`data-control`) that take no action key of their own. Every other control carries its action's key. */
export const CONTROL = { work: "work", deck: "deck", toTitle: "to-title", draw: "draw-pile", discard: "discard-pile" } as const;

/**
 * The numbers the screen shows, by the field its `data-value-of` names, beside the shell's own for a figure
 * (`valueField.hp(fig)`, `.maxHp(fig)`, `.block(fig)` in packages/shell/src/ui/plate/PlateParts.tsx). facts.tsx's
 * `truth` gives each one the page draws; a page that draws a number under a field not here is a break of the contract.
 */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  /** Ore carried of one metal, by its tier (`DelveObs.ore`). */
  ore: (metal: number) => `ore:${metal}`,
  draw: "draw",
  discard: "discard",
  /** Ore left in the seam. */
  seam: "seam",
  /** Ore dug in this fight (the seam's and any shaken loose), paid when it is won: drawn on the run bar while it is more than 0. */
  dug: "dug",
  /** A standing wall's health on block `at`. */
  wall: (at: number) => `wall:${at}`,
  /** A spike's own number on block `at`. */
  spike: (at: number) => `spike:${at}`,
  /** The tier the thing on block `at` fires at in the Work as laid (its last fire), as `turn.fires` says. */
  fireTier: (at: number) => `fire-tier:${at}`,
  /** How many times the thing on block `at` fires in the Work as laid; drawn only when 2 or more. */
  fireTimes: (at: number) => `fire-times:${at}`,
  /** A standing wall's health on block `at` once the Work as laid is done (`turn.after.walls`), drawn only when it changes. */
  wallAfter: (at: number) => `wall-after:${at}`,
  /** A figure's health and Guard once the Work as laid is done (`turn.after`). */
  afterHp: (fig: FigureId) => `after-hp:${fig}`,
  afterBlock: (fig: FigureId) => `after-block:${fig}`,
  /** What each hit of a foe's shown move lands for once the Work as laid is done, its first hit part, drawn only when the row changes it (`turn.after.foes[].hit`). */
  afterHit: (fig: FigureId) => `after-hit:${fig}`,
  /** A thing beside the course: its own number (`Beside.n`), drawn only for a thing that grows (Light the Room). */
  besideN: (uid: number) => `beside-n:${uid}`,
  /** The count a card that reads one reads in the Work as laid (`Scale.count`), by its uid, wherever it is drawn. */
  scale: (uid: number) => `scale:${uid}`,
  /**
   * The course's blocks that no laid card lies on, in the row as laid: what a lay costs, its card's width, the only cost a
   * card has (LN114: a hand card's width is its cost mark, held by page.says-true to what a lay takes).
   */
  free: "free",
} as const;

/**
 * Every glyph a file of the client draws (glyphs.tsx is a `Record<GlyphName, ...>`). A status chip's glyph is its status
 * id; delve's are `rise` and `ravenous`, and the chassis's four stay for a scripted frame.
 */
export const GLYPHS = [
  // the run bar and piles
  "health", "gold", "ore", "deck", "draw", "discard", "exhausted",
  // intents and a hit's words (core PartView `flags`, course types.ts HitFlag)
  "hit", "guard", "rise", "ravenous", "reach", "batter", "rime", "snap", "arrive", "flee", "act", "unread", "waits",
  // the chassis's four statuses, for a scripted frame only
  "grit", "exposed", "shaken", "bleeding",
  // a foe's marks on the course (CourseView.foes): in Wren's lamp, lit, in the dark, a night thing; turned to stone (a
  // card's word); a move lost, whatever took it
  "front", "lit", "dark", "night", "stone", "lost",
  // a move that comes to nothing by itself: its foe falls first, or the fight ends first (T7 r7 fixer, 2026-12-10)
  "void",
  // the course: a card's width and tier, a fire twice, the seam's face, the noise, what is built, a card that stands, a
  // word that finds nothing to change
  "width", "tier", "twice", "seam", "noise", "wall", "lamp", "spike", "frozen", "work", "lift", "stands", "idle",
  // round 9 (2026-12-11): Light the Room, never the Lampstone's lamp (LN108: a player tells the light that grows from
  // the light that only lights); what the roads count (a Cairn standing, a worked edge laid; a wall is `wall`)
  "light-room", "cairn", "edge",
  // a card's own picture where it has none: a hit on the farthest foe, a wall knocked down (never a foe's intent glyph,
  // whose name says what a foe's hit does to you)
  "far", "topple",
  // between fights; round 9: a way on shut by rock (B5.27-run-page), and a relic a fight pays (Cell.pays)
  "fight", "elite", "on", "forge", "card", "shut", "relic",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/**
 * The tags the scripted frames carry beyond the shell's (`page:<kind>`, `case:<id>`, `act:<n>`, `intro`,
 * `intro-screen:<n>`, `staging`, `drawer:<name>`): `compose:<name>` marks the frames the screens tool
 * (games/delve/art/screens.ts) photographs at every size of the grid into the art run's `final/<style>/screens/` (one
 * frame a name). The intro's screens (`intro-screen:<n>`) are composed whole into `final/<style>/scenes/`.
 */
export const COMPOSE_TAG = "compose";
// A fight in each place with the course on it, the widest course with ten cards, and the run page drawn as the place it
// is (B5.27-run-page): the voxel packet's three places (T7 architect, round 9, 2026-12-11; the print's fell, salt,
// hall-6 and hall-8 before). G1 (2026-12-11): a fight of each foe the cast stage built, on its place, so each new
// figure's outline and its screen's hues are read on its own ground.
export const COMPOSED = ["meadow", "stair", "old-country", "old-country-8", "run", "stair-watch", "stair-shore", "stair-serpent", "stair-mason", "old-country-eaters", "old-country-menders", "old-country-elders"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `${COMPOSE_TAG}:${name}`;

/**
 * Frames the script makes from round 9 (facts.tsx `script`) that other units' tests read by id, beside those it made
 * before: things beside the course (a Lampstone, Temper and Light the Room, Light the Room's number grown), two Folds
 * standing on a course with drystone walls (one counts, ask T5-fold-chip), a foe's moves in order while its intent is
 * unread (ask T3-moves-order), and the run page offering the harder way beside plain ones (screen.harder-way: "record
 * a frame of the run page with the harder way on offer"). Each moment the script misses is listed with why.
 */
export const FRAME = { beside: "beside", twoFolds: "two-folds", moves: "moves", runElite: "run-elite", rewardOneWay: "reward-one-way", rewardPaid: "reward-paid", rewardBoss: "reward-boss", rewardActEnd: "reward-act-end", namesFaces: "names-faces" } as const;

/**
 * The intro's three pictures, in order (docs/yard/delve/story/synthesis.md section 8; LN47, B5.24-intro-pictured): the
 * meadow in the morning, the door at dusk, the King at night. Each is the art table's `panel/<id>`, a final
 * `panel.<id>` of the kept style; one not built yet is drawn as its stand-in, and the facts say so.
 */
export const INTRO_PANELS = ["intro_meadow", "intro_dusk", "intro_night"] as const;
export type IntroPanel = (typeof INTRO_PANELS)[number];
export const panelKey = (id: IntroPanel): string => `panel/${id}`;

/**
 * The art key the run page is drawn over (B5.27-run-page: the run between fights as a place of this world): the voxel
 * run's cross-section, the final `bg.run.section`, which the art table serves under this key and stands in for in the
 * packet's palette when it is missing.
 */
export const RUN_ART = "bg/run";

// ---- the look's drawn parts (art.tsx) -------------------------------------------------------------------------------

/** A tier's metal by its name (mechanics/types.ts `TIER_NAMES`: wood, stone, bluesilver, lake-iron, roots-metal). */
export type TierName = (typeof TIER_NAMES)[number];

/**
 * A material as the voxel look reads it by its block (packet-voxel.md sections 3, 4 and 8): a tier's metal (a seam's
 * ore, a card's frame) or lampstone. A place's own ground is its `Place`, not a material.
 */
export type Material = TierName | "lampstone";

/** How one block of the course is drawn: its place's lit stone; the seam's face, by its metal's vein; frozen by rime. */
export type BlockLook = { readonly place: Place; readonly face: Material | null; readonly frozen: boolean };

/**
 * What stands on a block or beside the course: a drystone wall (standing or flat; Raise the Fold is one), a Lampstone,
 * Light the Room (a light that grows, never drawn as the Lampstone nor as the crystal of Temper or Struck Lode: LN108),
 * Temper, Struck Lode, any other spike, any other built thing (the Cairn, a prop).
 */
export type BuiltLook = "wall" | "wall-flat" | "lamp" | "light-room" | "temper" | "lode" | "spike" | "stands";

/** The look's parts the fight and the stage draw with: drawings made in code, and the art key of each figure and place. */
export type Look = {
  block(look: BlockLook): Drawn;
  built(look: BuiltLook, place: Place): Drawn;
  /**
   * The noise toward the next mark, as rings at the seam's face: `heard` of `of`, never a number. `heard` is the noise
   * view's own (`NoiseView.heard`), and may hold a half ring under the variant where a ring makes one and a half (ask
   * T5-ring-half): a part ring is drawn as a part ring.
   */
  rings(heard: number, of: number, place: Place): Drawn;
  /** `StageFigure.art` of a foe or a told arrival by its content id (`delve_wolf`): `enemy/<id>`. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight's place. */
  backdrop(place: Place): string;
  /** `CardFace.art` of a card by its content id, or null when the art run has no picture for it. */
  cardArt(card: string): string | null;
};

// ---- what each file exports (index.tsx wires these names) ------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`
// turn.tsx      `turnOf: TurnOf`
// slice.tsx     `slice: Slice<Shape>`
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable`, `look: Look`
// skin.tsx      `skins: SkinSet`
// glyphs.tsx    `glyphs: Record<GlyphName, { svg: string; title: string }>`
// table.tsx     `sceneOf: SceneOf` and the fight's layout
// fight.tsx     `Fight: View<Shape>`, `fightKeys: Keys`
// course.tsx    the course row, drawn inside the fight
// gestures.tsx  `gestures: Gestures<Shape>`
// bar.tsx       `TopBar` (TopBarProps)
// grid.tsx      `layerOf: (m: Model) => RunLayer<Cell>`, `dugOf: DugOf`, the run layer's grid
// views.tsx     `views: Views<Shape>`
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// intro.ts      `INTRO: Intro`
// index.tsx     the client: `defineGame<Shape>({...})`, with `words`
// vitest.config.ts  the client's tests, test/<unit>.test.tsx (run from yard/: vitest run --config games/delve/client/vitest.config.ts)

/** The course's turn of a state: null off a fight's player turn (turn.tsx). Reads the state; writes nothing. */
export type TurnOf = (game: Game, inner: GameState, row: readonly Laid[]) => CourseTurn | null;

/**
 * The run layer's cell a step took, for the row it digs (slice.tsx `onStep` keeps it); null for a step that is no cell's.
 * `dug`: the rows kept before the step, which say where Wren stands and so where the row's ways are.
 */
export type DugOf = (before: DelveObs, key: ActionKey, dug: readonly Dug[]) => Dug | null;

/** What the stage stands now (Views.stage): Wren, each foe that has come in, each told arrival waiting past the light. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** A key the page takes (Views.keys' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** The run bar on every page: health, gold, ore carried and the deck. A page places it at `rect`. */
export type TopBarProps = { readonly model: Model; readonly send: Send<Shape>; readonly rect: Rect };

/** The forge's offers on a page between fights (`BoardView.hub`, `RewardView.hub`): each a control with its key. */
export type Forge = readonly HubView[];
