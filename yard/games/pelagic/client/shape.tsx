// Pelagic's client contract (the T7 architect, round 1, 2026-12-20): the shapes every file of the client is typed on,
// the names the files share (keys, figures, zones, drop targets, controls, value fields, things, glyphs, art keys,
// frame tags) and what each file exports. The page that explains it, the units and their paths is the run's
// run/results/T7/r1/p0/architect.md. A unit that needs a change here writes it in its report and works
// against this file as it stands; the integrator makes the change. Section numbers are
// docs/yard/pelagic/mechanic/synthesis.md's; "the packet" is docs/yard/pelagic/style/packet-lime-mat.md.
//
// The shape in one paragraph. The client is the shell (packages/shell/src/game.ts) over the chassis with Pelagic's
// pack (../content/index.ts), as the client template is. Its engine wraps the pack's state (`PgState.inner`) with the
// end of the turn being set (`draft`: each follower's order, ink, the cards spent) and the follower whose
// orders are open (`ring`), as Last Train's and delve's clients wrap theirs with the cards marked to lay. Every change
// of the draft is a key of the client's own (`ring:`, `order:`, `ink:`, `spend:`), so each has a control on
// the page drawn now (the frames runner's rule, packages/shell/gfx/run.ts `controlsMissing`), undo takes it back, and
// the run's record replays it. END TURN is the pack's own `endTurn:<payload>` of the draft (mechanics/types.ts
// `payloadText`). The observation adds the turn as the screen draws it (`PgObs.turn`): the draft, what each follower
// may be ordered, and the round's outcome as core's `endTurnPlan` reads the draft (the preview, LN2061d), so the page
// says only what the engine's step does (`page.says-true`). The fight's numbers are the fall's own view
// (`mech.fall`, mechanics/fall/observe.ts `FallView`; ask T4-fall-view), drawn from the page's observation.
//
// Rule for every unit: a test reads what the content declares, never a fixed content. T5 (the probes) tunes cards and
// adds them beside this stage (LN381): a test that names a card, a foe or a number reads it from the pack.

import type { Action, CardFaceView, GameEvent, GameState, HubView, MechEvent, Observation, Profile, SettingView, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Legal, Point, Rect, ShellState } from "../../../packages/shell/src/game.ts";
import type { FallView, FollowerView, KinView } from "../mechanics/fall/observe.ts";
import type { InkView } from "../mechanics/ink/observe.ts";
import type { CardKind, Colour, FallPayload, KinBlock, ManaCost, OrderKind, StrikeRef } from "../mechanics/types.ts";
import { parsePayload, payloadText } from "../mechanics/types.ts";

export type { CardKind, Colour, FallPayload, FallView, FollowerView, InkView, KinBlock, KinView, ManaCost, OrderKind, StrikeRef };

// ---- the client's own keys (engine.tsx reads them; every other key is the pack's) ------------------------------------

/** An order a follower may be given in the draft: its kind and, for a guard, the shown strike it stands against. */
export type OrderChoice = { readonly kind: OrderKind; readonly guards?: StrikeRef };

export const KEY = {
  /** Opens a follower's orders (its ring): a tap on the follower. */
  ring: (follower: number) => `ring:${follower}` as ActionKey,
  /** Shuts the open ring with nothing changed: a tap on the floor behind it. */
  ringOff: "ring:off" as ActionKey,
  /** Sets one follower's order in the draft, and shuts the ring: `order:3:s`, `order:5:g>h`, `order:5:g>12`. */
  order: (follower: number, o: OrderChoice) => `order:${follower}:${o.kind}${o.kind === "g" && o.guards !== undefined ? `>${o.guards}` : ""}` as ActionKey,
  ink: (on: boolean) => (on ? "ink:on" : "ink:off") as ActionKey,
  /** Opens the spend step (the hand above its limit as END TURN is pressed, 3.2 step 6), and backs out of it. */
  spendOpen: "spend:open" as ActionKey,
  spendBack: "spend:back" as ActionKey,
  /** Marks or unmarks a hand card to be spent in the spend step. */
  spend: (card: number) => `spend:${card}` as ActionKey,
  /** The pack's own end of the turn for a draft: what END TURN (or DONE, in the spend step) sends. */
  endTurn: (d: FallPayload) => `endTurn:${payloadText(d)}` as ActionKey,
} as const;

export type ClientKey =
  | { readonly t: "ring"; readonly follower: number | null }
  | { readonly t: "order"; readonly follower: number; readonly order: OrderChoice }
  | { readonly t: "ink"; readonly on: boolean }
  | { readonly t: "spendOpen" }
  | { readonly t: "spendBack" }
  | { readonly t: "spend"; readonly card: number };

/** A client key read back, or null for a key of the pack's (`play:4:e2`, `endTurn:...`, `travel:1a`, a setting's). */
export function readKey(key: string): ClientKey | null {
  if (key === KEY.ringOff) return { t: "ring", follower: null };
  if (key === KEY.spendOpen) return { t: "spendOpen" };
  if (key === KEY.spendBack) return { t: "spendBack" };
  if (key === "ink:on" || key === "ink:off") return { t: "ink", on: key === "ink:on" };
  const ring = /^ring:([0-9]+)$/.exec(key);
  if (ring !== null) return { t: "ring", follower: Number(ring[1]) };
  const spend = /^spend:([0-9]+)$/.exec(key);
  if (spend !== null) return { t: "spend", card: Number(spend[1]) };
  const order = /^order:([0-9]+):([sgetw])(?:>(h|[0-9]+))?$/.exec(key);
  if (order === null) return null;
  const kind = order[2] as OrderKind;
  const g = order[3];
  if ((kind === "g") !== (g !== undefined)) return null;
  return { t: "order", follower: Number(order[1]), order: g === undefined ? { kind } : { kind, guards: g === "h" ? "h" : Number(g) } };
}

/** The draft a payload string makes, or null when the module refuses its form (mechanics/types.ts `parsePayload`). */
export function draftOf(payload: string): FallPayload | null {
  const p = parsePayload(payload);
  return "refused" in p ? null : p;
}

// ---- the engine's state, actions and events (engine.tsx) ------------------------------------------------------------

/**
 * The whole state. `inner` is the pack's (core's GameState): what the sim's players play, the readers replay and
 * `PackBridge.state` hands on. `draft` is the turn's end being set while it is Maren's turn in a fight, else null; it
 * is kept through a pending choice (a look at the deck), while `turnOf` is null and `legal` offers the pack's keys
 * alone, so the player's orders outlive the look: it starts as the fall's proposal (`FallView.proposed`), and after a step of the pack it keeps
 * each order the player set on a follower that still stands and may still take it, the rest proposed again
 * (engine.tsx `redraft`). `ring` is the follower whose orders are open, or null; null whenever `draft` is null.
 * `spending` is the spend step: END TURN was pressed with the hand above its limit, and `draft.spend` is being marked.
 */
export type PgState = {
  readonly inner: GameState;
  readonly draft: FallPayload | null;
  readonly ring: number | null;
  readonly spending: boolean;
};

/** An action: the pack's own (by the pack's key), or one of the client's own keys. */
export type PgAction = { readonly t: "pack"; readonly action: Action } | { readonly t: "client"; readonly key: ClientKey };
export type PgEvent = GameEvent;

// ---- what a player may see (engine.tsx `observe`; turn.tsx builds `turn`) -----------------------------------------------

/**
 * The round's outcome for the draft, as core's `endTurnPlan(game, inner, payloadText(draft))` reads it: every field
 * read from the plan's own events (`mech`, each with its `about`; mechanics/types.ts `FALL_EV`, `INK_EV`) and its
 * totals, never worked out again here. A field the plan does not give is absent from the page, not guessed.
 */
export type Outcome = {
  /** The plan's own public events of this end of the turn, in order: what the page's claims (`data-says`) are read against. */
  readonly events: readonly MechEvent[];
  /** Each follower that eats (`eat`, `gulp`), by id, and its bites. */
  readonly eats: readonly { readonly follower: number; readonly bites: number }[];
  /** The kin's blocks (`block`): kin uid against striker id. */
  readonly blocks: readonly { readonly kin: number; readonly striker: number }[];
  /** What the hunter loses in her turn: strikes that reach it (`strike`). */
  readonly hunter: number;
  /**
   * What dies and sinks (`sink`): followers by id, foes by uid, at the turn's end and in the hunt's turn after it (a guard
   * a strike kills dies there; the slice's p1 fixer, 2026-12-20: guards died with no word before END TURN).
   */
  readonly dies: { readonly followers: readonly number[]; readonly foes: readonly number[] };
  /** What the hunt eats from the fall in its turn (`hunt-eats`), in bites, or 0: each bite a kin's +1/+1. */
  readonly huntEats: number;
  /**
   * Each follower a Beckon strike nobody guards pulls in front of it in the hunt's turn, by id (a `guard` on a follower
   * with no guard order; mechanics/fall/block.ts). The preview named its death and never the pull (T7 r2's
   * looker-rules 12).
   */
  readonly pulled: readonly number[];
  /** What reaches Maren in the hunt's turn (the plan's `total`, `afterBlock`, `unknown`): halved when inked. */
  readonly maren: { readonly total: number; readonly afterBlock: number; readonly unknown: boolean };
  /** What END TURN does to each figure on the board, the page's numbers where each thing happens (`After`). */
  readonly after: After;
};

/**
 * What END TURN does to each figure standing now, read on core's forecast's own run of the turn's end and the hunt's
 * turn (`forecastTurn`'s events, and its copy as each part leaves it; turn.tsx `afterOf`), never from a list of the
 * rules: so it says what the engine does whatever the rules become. The owner, 2026-12-21: "these sorts of games are
 * better when they give precise combat calculations"; the page draws each number on the figure it is about (fight.tsx).
 */
export type After = {
  /** Each follower standing now, by id. */
  readonly followers: Readonly<Record<number, FollowerAfter>>;
  /** Each foe on the board now, by uid. */
  readonly foes: Readonly<Record<number, FoeAfter>>;
  /** Maren's health as her next turn starts: after the hunt's turn, and with the ink's bill paid (never below 1 by the bill). 0: she falls. */
  readonly hp: number;
  /** The fall as the hunt's turn leaves it. */
  readonly fall: number;
  /** Each foe that strikes at Maren in the hunt's turn, in the order they act. */
  readonly hunt: readonly HuntStrike[];
  /**
   * A strike of the hunt's is dark, so its turn may do more than these numbers say: to Maren, to a follower free to be
   * pulled in front of it (`FollowerAfter.doubt`), and to the fall. False where the ink stops every strike, dark or not.
   * A card drawn in the turn changes no number here, so it is no doubt.
   */
  readonly hidden: boolean;
};

export type FollowerAfter = {
  /** Its strike as it lands, everything that changes it counted (what it eats first, Shoal and the rest): on the kin that blocks it (its uid) or the hunter (`h`). Null: it strikes nothing. */
  readonly strike: { readonly n: number; readonly at: number | "h" } | null;
  /** What it eats at the turn's end, its Gulp's included. */
  readonly eats: number;
  /** The damage it takes: from a kin that blocks it, and guarding in the hunt's turn. */
  readonly takes: number;
  /** Where it dies: at the turn's end, in the hunt's turn, or not. */
  readonly dies: "end" | "hunt" | null;
  /** A dark strike may pull it in front of itself (`After.hidden`; it stands untapped and guards nothing): what it takes is a guess. */
  readonly doubt: boolean;
};

export type FoeAfter = {
  /** The health it loses, in both parts. */
  readonly loses: number;
  /** Its health as the hunt's turn leaves it (0 when it dies; a kin's wounds wear off as her next turn starts). */
  readonly hp: number;
  /** Where it dies, or not (a kin that flees as the hunter dies does not). */
  readonly dies: "end" | "hunt" | null;
  /** What it eats from the fall in the hunt's turn: a kin grows +1/+1 a bite. */
  readonly eats: number;
};

/** A foe's strikes at Maren in the hunt's turn: what they are before the guards, what reaches her health, and who guards and takes what. */
export type HuntStrike = { readonly foe: number; readonly hits: number; readonly reaches: number; readonly guards: readonly { readonly follower: number; readonly takes: number }[] };

/** One follower's orders as the ring offers them: each it may take now, by its key; a refused one with the module's why. */
export type RingChoice = { readonly order: OrderChoice; readonly key: ActionKey | null; readonly why: string | null };

/**
 * The turn as the fight page draws it, while `draft` is set: the draft, the ring, each follower's choices, the ink's
 * control, the spend step, END TURN's key and the outcome. `why` strings are the module's own words
 * (its `problem` for the payload with that change), never the client's.
 */
export type TurnView = {
  readonly draft: FallPayload;
  readonly ring: number | null;
  /** Each follower's choices, by follower id: those of the open ring are its controls; the rest are read for drags. */
  readonly choices: Readonly<Record<number, readonly RingChoice[]>>;
  readonly ink: { readonly on: boolean; readonly key: ActionKey | null; readonly why: string | null };
  /**
   * What the kin do if END TURN is pressed on the draft: who blocks whom, and why (the module's own `kinBlocks`; the
   * owner, 2026-12-21: what a foe will do in answer to the player is seen before he commits).
   */
  readonly blocks: readonly KinBlock[];
  /** The same if this follower struck beside the draft's strikers, by follower id: what the kin would answer, before it is let go. */
  readonly blocksIf: Readonly<Record<number, readonly KinBlock[]>>;
  /** The spend step: open, how many must go, and the cards marked (the newest first unless she picks). Null: none needed. */
  readonly spend: { readonly open: boolean; readonly extra: number; readonly marked: readonly number[] } | null;
  /** What END TURN sends now: `spend:open` while the hand is above its limit and the step is shut, else the pack's end. */
  readonly end: { readonly key: ActionKey; readonly name: string };
  readonly outcome: Outcome | null;
};

/**
 * The basic sources and the button between fights (LN2005, LN2006, LN2030; ask T4-settings-client): the settings with
 * their `now`, taken by key (core lists them outside `legal`; this client's `legal` adds them, so each has its
 * control), the button's act (`hub`, `mech:fall:button`) and its one line (`HubView.gives`).
 */
export type GangView = {
  readonly settings: readonly SettingView[];
  readonly button: HubView | null;
  /**
   * The button's answer for the deck as it stands, in the module's words (mechanics/fall/button.ts `answerSentence`: "5
   * sources: 3 Glow, 2 Drift, for a curve of 2.4"), before the press and after it, when the button is no longer offered
   * (LN2030; the slice's p1 lookers, 2026-12-20: the strip said only totals, and nothing once pressed).
   */
  readonly answer: string;
  /**
   * The answer's sources by colour, most first, as the strip draws them at rest: a colour's mark and its count, the
   * sentence behind the button's tip. The sentence at rest put the intro's and the Unknown's pages over their word
   * budget (pnpm gfx, the slice's p1 fixer, 2026-12-20).
   */
  readonly answerSources: readonly { readonly colour: Colour; readonly n: number }[];
};

/**
 * A pending scry's answers as the pack's own step takes them (engine.tsx `scryOf`): for each answer's key, how many cards
 * the unseen pile holds after it. Pelagic sends the cards a look lets go to the bottom of the pile and may draw after,
 * so the page claims what a press does from this and never from a rule of its own (`page.says-true`; the slice's
 * integrator, 2026-12-20).
 */
export type ScryView = { readonly unseen: number; readonly after: Readonly<Record<string, number>> };

/** The pack's observation, and the client's readings beside it. `turn`, `gang` and `scry` are null where they do not apply. */
export type PgObs = Observation & {
  readonly turn: TurnView | null;
  readonly gang: GangView | null;
  readonly scry: ScryView | null;
};

/** The presented view: the pack's own (core `View`), folded by core's `foldEvents` as the template does. */
export type PgView = View;

// ---- the slice (slice.tsx) ----------------------------------------------------------------------------------------------

/**
 * What a view holds before an action: a hand card picked up and waiting for its target (a click on the card, then on
 * the target: LN503, LN2061c); how many pictures of the scenes the run plays now the player has gone on from; and
 * whether the shop's clean-out shows the deck (LN539: shown on a click, with a way back that removes nothing).
 */
export type Local = {
  readonly aim: number | null;
  readonly scene: number;
  readonly removal: boolean;
  /**
   * Why the newest step of this turn that undo cannot take back was kept (engine.tsx `keptBy`), or null where none was
   * this turn: UNDO says it where it stands while nothing is left to take back (undo.tsx; the owner, 2026-12-21).
   */
  readonly kept: Kept | null;
};

/**
 * What a step showed that keeps it from undo: a card drawn, cards seen (a look at the pile), the pile shuffled, a move
 * of the hunt's shown, a foe come in, the turn's end, or a kind of step undo never takes back.
 */
export type Kept = "draw" | "look" | "shuffle" | "intent" | "arrive" | "turn" | "step";
export type Msg =
  | { readonly t: "aim"; readonly card: number }
  | { readonly t: "drop" }
  | { readonly t: "scene" }
  | { readonly t: "removal"; readonly open: boolean };

/** What the views draw from (Slice.model). `obs` is the newest; `shown` the page presented now (a step's first, until a cut). */
export type Model = {
  readonly obs: PgObs | null;
  readonly shown: PgObs | null;
  readonly view: PgView | null;
  readonly legal: readonly Legal<Shape>[];
  readonly local: Local;
  readonly shell: ShellState;
};

/** A stop of the slope's map as the run page draws it (shell `RunLayer.map` carries the act's whole map). */
export type Stop = { readonly id: string; readonly kind: StopKind; readonly row: number; readonly col: number };

export type Shape = {
  readonly state: PgState;
  readonly obs: PgObs;
  readonly action: PgAction;
  readonly event: PgEvent;
  readonly view: PgView;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  readonly place: Stop;
};

/** The observation a page draws: the one presented now, else the newest. Every view reads this, never `obs` alone. */
export const pageObs = (m: Pick<Model, "obs" | "shown">): PgObs | null => m.shown ?? m.obs;

/** The fight's and the ink's views on a fight page, or null off one. */
export function mechOf(o: Observation | null): { readonly fall: FallView; readonly ink: InkView } | null {
  if (o === null || o.screen.view !== "encounter") return null;
  const mech = (o.screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech;
  if (mech === undefined || mech["fall"] === undefined || mech["ink"] === undefined) return null;
  return { fall: mech["fall"] as FallView, ink: mech["ink"] as InkView };
}

// ---- a card's face (cards.tsx) ------------------------------------------------------------------------------------------

/**
 * What a card's head says (ask T4-card-head, LN2052): its cost as the colours' marks and generic mana, its kind, and a
 * follower's body. `words` is core's `CardFaceView.head` ("1 mana + 1 Drift, 2/3 follower"), its tooltip; the rest is
 * read from the pack's card data at its tier (mechanics/fall/data.ts `cardOf`, `faceAt`), never parsed from the words.
 */
export type CardHead = {
  readonly words: string;
  readonly cost: ManaCost | null;
  readonly kind: CardKind;
  readonly body: { readonly power: number; readonly toughness: number } | null;
};

/**
 * The shell's face with the head beside it. The shell hands a face to the skin's card slots unchanged
 * (packages/shell/src/ui/card/Card.tsx), so `skin.card.cost` reads `head` from it; ask T7-face-head asks the shell for
 * the field, so this widening and its one cast (cards.tsx `headOfFace`) go when it lands.
 */
export type PgFace = CardFace & { readonly head: CardHead | null; readonly card: string };

// ---- the map ------------------------------------------------------------------------------------------------------------

/** The kinds of stop (content/map.ts; core `MapRules.kinds`): each has one mark (GLYPH) and the map's own word for it. */
export const STOP_KINDS = ["fight", "hard", "unknown", "shop", "rest", "treasure", "last"] as const;
export type StopKind = (typeof STOP_KINDS)[number];

// ---- figures, art keys and things ---------------------------------------------------------------------------------------

/**
 * The stage's figure ids (StageFigure.id): one id a body for as long as it stands, so the stage moves it by beats alone.
 * Maren is `hero`; a follower `f<id>` (FallView's follower id); a foe `e<uid>` (the hunter and each kin).
 */
export const FIG = {
  hero: "hero" as FigureId,
  follower: (id: number): FigureId => `f${id}`,
  foe: (uid: number): FigureId => `e${uid}`,
} as const;

/** A figure id read back. */
export function readFig(id: string): { readonly t: "hero" } | { readonly t: "follower"; readonly id: number } | { readonly t: "foe"; readonly uid: number } | null {
  if (id === FIG.hero) return { t: "hero" };
  const m = /^([fe])([0-9]+)$/.exec(id);
  if (m === null) return null;
  return m[1] === "f" ? { t: "follower", id: Number(m[2]) } : { t: "foe", uid: Number(m[2]) };
}

/**
 * The art keys the client asks the art table and the stage table for. Nothing is a picture file (LN2033, LN2038): each
 * key is answered by a drawing made in code (art.tsx). A figure's key is its model's (skin/figures.ts `animals`), so the
 * stage's Theatre and the flat stage draw the same animal; `figureOf` (art.tsx) maps each follower kind and foe to one.
 */
export const ART = {
  /** Maren's model: the art table's `hero` (her finals are `char.maren.<pose>`). */
  hero: "maren",
  /** A card's picture: `card/<card id>`. */
  card: (card: string) => `card/${card}`,
  /** A keepsake's picture: `relic/<relic id>`. */
  relic: (relic: string) => `relic/${relic}`,
  /** An intro screen's picture, as the pack names it: `panel/intro_<n>`, from 1. */
  intro: (n: number) => `panel/intro_${n}`,
  /** A fight's place, by depth and the skin's place kind (skin/places.ts `Place`): `bg.blue.fight`, `bg.bottom.ribs`. */
  backdrop: (depth: Depth, place: string) => `bg.${depth}.${place}`,
  /** The run page's slope for an act. */
  slope: (act: number) => `map/act${act}`,
} as const;

/** The story's three depths, one an act (skin/palette.ts `Act`): The Blue, The Sparks, The Bottom. */
export type Depth = "blue" | "sparks" | "bottom";
export const DEPTH_OF_ACT: Readonly<Record<number, Depth>> = { 1: "blue", 2: "sparks", 3: "bottom" };

/**
 * `data-thing` on each thing with a meaning the client draws (LN496, LN2064a): a card, a keepsake, a foe, an intent, a
 * status chip, a stop, a bar item, a rule word. The value is the in-game wiki's page id (packages/wiki/src/registry.ts
 * `AskKind`: `c:` a card, `r:` a keepsake, `e:` a foe, `t:` a term by its id in wiki/terms.ts, `u:` a rule). A term's
 * page was its bare id, which the wiki does not know, so no term's explanation had a way to its page (T7 r2's lookers).
 * It stands on the element that carries the tooltip (`useTip`'s `page`), never on a box round it: an explanation reads
 * its page from its own anchor (packages/shell/src/ui/Tip.tsx `pageOfOpen`).
 */
export const THING = {
  card: (card: string) => `c:${card}`,
  relic: (relic: string) => `r:${relic}`,
  foe: (enemy: string) => `e:${enemy}`,
  term: (termId: string) => `t:${termId}`,
  rule: (ruleId: string) => `u:${ruleId}`,
} as const;

// ---- the page's hooks (page.ts attributes) ---------------------------------------------------------------------------

/** `data-zone`: where a card flies from and to (a `card` beat). The floor and the sources are where a laid card stands. */
export const ZONE = { hand: "hand", draw: "draw", discard: "discard", exhausted: "exhausted", floor: "floor", sources: "sources", fall: "fall" } as const;

/**
 * `data-drop`: where a drag lands. `stage` takes a card with no target (a source, a follower, an untargeted trick);
 * `e<uid>` a card aimed at that foe; `fall` a follower dragged to eat; `guard:<strike>` a follower dragged onto a shown
 * strike's intent chip to guard it (`h` the hunter's, else the kin's uid). Each is drawn at rest with a box a finger can
 * aim at (packages/shell/gfx/drive.ts reads it before the press).
 */
export const DROP = { stage: "stage", foe: (uid: number) => `e${uid}`, fall: "fall", guard: (s: StrikeRef) => `guard:${s}` } as const;

/**
 * `data-control`: the fight's controls. `follower:<id>` is the follower's anchor (a tap opens its ring); `order:<kind>`
 * an order in the open ring; `guard:<strike>` the strike chip that takes the open ring's guard; `ring-off` the floor
 * behind an open ring. `removal` is the clean-out and `back` its way back (LN2089): the ways in of the cleaners' gestures (gestures.tsx `via`).
 */
export const CONTROL = {
  endTurn: "end-turn",
  ink: "ink",
  follower: (id: number) => `follower:${id}`,
  order: (kind: OrderKind) => `order:${kind}`,
  guard: (s: StrikeRef) => `guard:${s}`,
  ringOff: "ring-off",
  spend: (card: number) => `spend:${card}`,
  spendBack: "spend-back",
  button: "button",
  setting: (key: string) => `setting:${key}`,
  removal: "removal",
  back: "back",
} as const;

/**
 * `data-value-of`: every number the page draws, by field (FactsTable.truth gives each from the observation). `gold` is
 * the run's catch, drawn on every page of a run (`screen.money-always-shown`).
 */
export const VALUE = {
  /** A kin's power (its toughness less its damage is its health, the plate's own field). */
  kinPower: (uid: number) => `e${uid}:power`,
  gold: "gold",
  hp: "hp",
  fall: "fall",
  putDown: "putDown",
  mana: (c: Colour) => `mana:${c}`,
  manaNow: "manaNow",
  /** What the next ink costs, on its button before the press (the owner, 2026-12-21: abilities show their price). */
  inkPrice: "ink:price",
  handLimit: "handLimit",
  power: (follower: number) => `f${follower}:power`,
  toughness: (follower: number) => `f${follower}:toughness`,
  foeHp: (uid: number) => `e${uid}:hp`,
  grown: (uid: number) => `e${uid}:grown`,
  /** The outcome's numbers (Outcome): what the hunter loses, what reaches Maren after Block. */
  hunterLoses: "outcome:hunter",
  marenTakes: "outcome:maren",
  /**
   * The numbers on the board before END TURN (Outcome.after; the owner, 2026-12-21: precise combat calculations), each on
   * the figure it is about: a follower's strike as it lands, what it eats and what it takes; a foe's loss, what it eats
   * and the hunter's health after; Maren's health after; the fall after; what each strike of the hunt's turn lands on her.
   */
  strikes: (follower: number) => `f${follower}:strikes`,
  eats: (follower: number) => `f${follower}:eats`,
  takes: (follower: number) => `f${follower}:takes`,
  foeLoses: (uid: number) => `e${uid}:loses`,
  foeEats: (uid: number) => `e${uid}:eats`,
  foeAfter: (uid: number) => `e${uid}:after`,
  reaches: (uid: number) => `e${uid}:reaches`,
  hpAfter: "hp:after",
  fallAfter: "fall:after",
  sources: (c: Colour) => `sources:${c}`,
  /** The deck's count, drawn by the Gang drawer (the template's facts give it). */
  deck: "deck",
} as const;

// ---- glyphs (glyphs.tsx): one mark for one thing, everywhere it shows (LN617, LN2088) ----------------------------------

/**
 * Every glyph name the client draws, a closed list. A colour of mana has one mark wherever it shows: a card's cost, a
 * source, a tip, the wiki; so has each order, the fall and ink. A second mark for the same thing is a
 * finding (LN2088). Drift's mark is not Magic's colourless mark (LN2054): glyphs.tsx says how it differs.
 */
export const GLYPHS = [
  // mana and the bar
  "glow", "drift", "heat", "generic", "source", "health", "catch", "keepsake", "depth", "gang", "map",
  // orders (3.1) and the round
  "strike", "guard", "eat", "tend", "wait", "fall", "ink", "dies",
  // the hunt's intents and marks (3.2 step 3)
  "call", "grow", "through", "beckon", "gape", "twice", "at-glow", "hidden",
  // statuses (8.4)
  "new", "tapped", "grown", "dazzled", "grabbed", "glowing", "inked", "away",
  // the map's stops
  ...STOP_KINDS.map((k) => `stop-${k}` as const),
] as const;
export type GlyphName = (typeof GLYPHS)[number];

// ---- frames ---------------------------------------------------------------------------------------------------------------

/**
 * The composed screens (`art.screens`): one scripted frame each, tagged `compose:<name>`, photographed by
 * yard/games/pelagic/art/screens.ts at every size of the grid into art-runs/yard-pelagic/final/lime-mat/screens/. The
 * names are T6's (skin/page.ts `screens`), so the band reads the slice's build against the style's own renders.
 */
export const COMPOSED = ["fight-blue", "fight-sparks", "fight-bottom", "boss-broadbill", "boss-glim", "boss-carmine", "run", "gang", "home"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (c: Composed): string => `compose:${c}`;

// ---- the fight's layout (table.tsx) -----------------------------------------------------------------------------------

/**
 * Where the fight's parts stand in the design box, for the desk form and the phone form alike (`box.form`). The stage's
 * rect is the figure band the composed screens are read by (`screen.figure-size`: the tallest figure at least half of
 * it). Six places a side in two rows of three (`FallView.floor`, 3.1); the fall between the sides.
 */
/**
 * A figure where it stands: its feet, its height and its drawing's width at that height. Laid (table.tsx `layoutOf`), the
 * height is the one it wants and the width an upright figure's; fitted (`layoutFor`), both are the stage's as it draws
 * the figure, so what the page stands on a figure (its intent, its target) stands on the drawing (T7 r2's fixer).
 */
export type Standing = { readonly feet: Point; readonly height: number; readonly w: number };

export type FightLayout = {
  readonly stage: Rect;
  readonly hero: Standing;
  /** Maren's floor: each place by row (0 near, 1 far) and place in the row; a follower stands at its `row`, `place`. */
  readonly floor: readonly (readonly Rect[])[];
  /** The hunt's side: the hunter, then each kin by its order. */
  readonly hunter: Standing;
  readonly kin: readonly Standing[];
  /**
   * Each figure's plate, on one line along the foot of the stage, each under its figure and none over another, however
   * crowded the floor (the slice's fixer, 2026-12-20, L74: with six kin a kin's plate covered the hunter's health, and the
   * near row's chips sat over the far row's plates). `floor` by follower id.
   */
  readonly plates: { readonly hero: Rect; readonly hunter: Rect; readonly kin: readonly Rect[]; readonly floor: Readonly<Record<number, Rect>> };
  readonly fall: Rect;
  readonly sources: Rect;
  readonly hand: Rect;
  readonly endTurn: Rect;
  readonly ink: Rect;
  /**
   * UNDO, where the turn is planned: on a desk over END TURN, at the outcome strip's right end; on a phone in the rail
   * over the ink (the owner, 2026-12-21: he never found the undo at the stage's corner).
   */
  readonly undo: Rect;
  /** Where the outcome's strip stands before END TURN (3.2 step 5): clear of the hand and of every figure's plate. */
  readonly outcome: Rect;
  readonly bandTop: number;
};

// ---- what each file exports (the table every unit codes against) -----------------------------------------------------
//
// engine.tsx (engine): `engine: Engine<Shape>` with `pack: PackBridge<Shape>` (`state` = inner; `route` turns the
//   pack's keys into the client's, a pack `endTurn:<p>` into itself; `enter` = `{ inner, draft: proposal, ring: null,
//   spending: false }`); `redraft(prev: FallPayload | null, inner: GameState): FallPayload | null`.
// turn.tsx (engine): `turnOf(inner: GameState, s: Pick<PgState, "draft" | "ring" | "spending">): TurnView | null`;
//   `outcomeOf(inner: GameState, draft: FallPayload): Outcome | null`; `gangOf(o: Observation, g?: Game): GangView | null`.
// slice.tsx (engine): `slice: Slice<Shape>`; `cancel(l: Local): Local | null`.
// table.tsx (fight): `layoutOf(box: DesignBox, fall: FallView, foes: readonly number[]): FightLayout`;
//   `sceneOf(m: Model, box: DesignBox): StageScene | null`.
// fight.tsx (fight): `Fight: View<Shape>`; `fightKeys: Views<Shape>["keys"]`.
// cards.tsx (fight): `faceOf(c: CardFaceView, uid: number): PgFace` (ask T4-card-head); `headOf(card: string, tier:
//   number): CardHead | null`; `headOfFace(f: CardFace): CardHead | null` (the one cast, ask T7-face-head);
//   `upgradesOf(cardId: string, upgraded: boolean): readonly PgFace[]` (LN2064a; the kit's working name). The head's
//   cost is drawn by the skin's `card.cost` slot (look) as the colours' marks (LN2052), one mark a colour (LN2088).
// gestures.tsx (fight): `gestures: Gestures<Shape>`.
// views.tsx, grid.tsx, bar.tsx, behind.ts (run): `viewsOf(dress: Dress | null): Views<Shape>`; `route(m: Model): Route`;
//   `layerOf(m: Model): RunLayer<Stop>`; `RunBar: ComponentType<{ m: Model; box: DesignBox; send: Send<Shape> }>`.
// stops.tsx, gang.tsx, shop.tsx (stops): `Reward`, `Rest`, `Unknown`, `Treasure`, `Shop`: View<Shape>;
//   `GangStrip: ComponentType<{ gang: GangView; send: Send<Shape>; box: DesignBox }>`; `GangDrawer: View<Shape>`.
// art.tsx, skin.tsx, glyphs.tsx, flat.tsx (look): `art: ArtTable`; `stage: StageTable` (`renderer` the skin's Theatre);
//   `skins: SkinSet`; `glyphs: GlyphSet` (every GLYPHS name); `figureOf(kind: "follower" | "foe", id: string): string`.
// facts.tsx, beats.tsx (frames): `facts: FactsTable<Shape>`; `frames: FrameSource<Shape>`; `cues: CueTable<Shape>`.
// index.tsx, intro.ts, dress.tsx, credits.ts, hard.ts, words.ts, audio.ts (words): the client (`forms: ["desk",
//   "phone"]`), `INTRO`, `DRESS`, `CREDITS`, `WORDS` (every string a control or a page says at rest, in one table).

export type { CardFaceView, DesignBox };
