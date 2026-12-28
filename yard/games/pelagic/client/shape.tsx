// Pelagic's client contract (the T7 architect, round 1, 2026-12-20): the shapes every file of the client is typed on,
// the names the files share (keys, figures, zones, drop targets, controls, value fields, things, glyphs, art keys,
// frame tags) and what each file exports. The page that explains it, the units and their paths is the run's
// run/results/T7/r1/p0/architect.md. A unit that needs a change here writes it in its report and works
// against this file as it stands; the integrator makes the change. Section numbers are
// docs/yard/pelagic/mechanic/synthesis.md's; "the packet" is docs/yard/pelagic/style/packet-lime-mat.md.
//
// The shape in one paragraph. The client is the shell (packages/shell/src/game.ts) over the chassis with Pelagic's
// pack (../content/index.ts), as the client template is. Its engine wraps the pack's state (`PgState.inner`) with the
// end of the turn being set (`draft`: each follower's order, the cards given up), as Last Train's and delve's clients
// wrap theirs with the cards marked to lay. Every change of the draft is a key of the client's own (`order:`, `spend:`),
// so each has a control on the page drawn now (the frames runner's rule, packages/shell/gfx/run.ts `controlsMissing`), undo takes it back, and
// the run's record replays it. END TURN is the pack's own `endTurn:<payload>` of the draft (mechanics/types.ts
// `payloadText`). The observation adds the turn as the screen draws it (`PgObs.turn`): the draft, what each follower
// may be ordered, and the round's outcome as core's `endTurnPlan` reads the draft (the preview, LN2061d), so the page
// says only what the engine's step does (`page.says-true`). The fight's numbers are the fall's own view
// (`mech.fall`, mechanics/fall/observe.ts `FallView`; ask T4-fall-view), drawn from the page's observation.
//
// Rule for every unit: a test reads what the content declares, never a fixed content. T5 (the probes) tunes cards and
// adds them beside this stage (LN381): a test that names a card, a foe or a number reads it from the pack.

import type { Action, CardFaceView, GameEvent, GameState, Observation, Profile, SettingView, View } from "../../../packages/core/src/index.ts";
import { asked } from "./asked.ts";
import type { Brought } from "./brought.ts";
import type { Stir } from "./stirs.ts";
import type { Told as ToldSoFar } from "./told.ts";
import type { Turned } from "./turned.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Legal, Rect, ShellState } from "../../../packages/shell/src/game.ts";
import { TABLE, cardPlace } from "../../../packages/shell/src/ui/hand/plays.ts";
import { SECOND_BOSSES } from "../bible/story.ts";
import type { BaitView, Body, EatView, FallView, FollowerView, HunterView, KinView, MealView, PackView, PlateNumbers, StealView } from "../mechanics/fall/observe.ts";
import type { StrikePart, StrikerAhead } from "../mechanics/fall/block.ts";
import type { WayView } from "../mechanics/fall/gang.ts";
import type { DeckView } from "../mechanics/fall/home.ts";
import type { CardKind, Colour, FallPayload, KinBlock, ManaAhead, ManaCost, NextStrike, OrderKind, RingAhead, StingAhead, StrikeRef, Thing, Told, Way as PlayWay } from "../mechanics/types.ts";
import { FALL, FALL_EV, lightText, parsePayload, payloadText } from "../mechanics/types.ts";

export type { Body, CardKind, Colour, EatView, FallPayload, FallView, StrikePart, FollowerView, KinBlock, KinView, ManaCost, OrderKind, PlayWay, StrikerAhead, StrikeRef, Thing, Told };

// ---- the client's own keys (engine.tsx reads them; every other key is the pack's) ------------------------------------

/** An order a follower may be given in the draft: its kind and the shown strike it stands against, a guard's or, beside a strike or a meal, that of one that can still guard. `at`: the part of the hunter it strikes, where the hunter is several bodies. */
export type OrderChoice = { readonly kind: OrderKind; readonly guards?: StrikeRef; readonly at?: number };

/** An order as every key, place and letter of the page names it: `s`, `s@12`, `w`, `g>h2`, `s>h`. */
export const orderText = (o: OrderChoice): string => `${o.kind}${o.at === undefined ? "" : `@${o.at}`}${o.guards === undefined ? "" : `>${o.guards}`}`;

/** A strike's name read back: `h`, `h2`, a kin's uid. */
export const strikeRef = (x: string): StrikeRef => (x.startsWith("h") ? (x as StrikeRef) : Number(x));

export const KEY = {
  /** Sets one follower's order in the draft: `order:3:s`, `order:3:s@12`, `order:3:w`, `order:5:g>h2`, `order:5:g>12`, `order:3:s>h`. */
  order: (follower: number, o: OrderChoice) => `order:${follower}:${orderText(o)}` as ActionKey,
  /** Puts the Dazzles on the hunter on these of its strikes: `light:h2`, `light:h.h3`. */
  light: (on: readonly StrikeRef[]) => `light:${lightText(on)}` as ActionKey,
  /** Opens the spend step (the hand above its limit as END TURN is pressed, 3.2 step 6), and backs out of it. */
  spendOpen: "spend:open" as ActionKey,
  spendBack: "spend:back" as ActionKey,
  /** Marks or unmarks a hand card to be spent in the spend step. */
  spend: (card: number) => `spend:${card}` as ActionKey,
  /** The pack's own end of the turn for a draft: what END TURN (or DONE, in the spend step) sends. */
  endTurn: (d: FallPayload) => `endTurn:${payloadText(d)}` as ActionKey,
} as const;

export type ClientKey =
  | { readonly t: "order"; readonly follower: number; readonly order: OrderChoice }
  | { readonly t: "light"; readonly on: readonly StrikeRef[] }
  | { readonly t: "spendOpen" }
  | { readonly t: "spendBack" }
  | { readonly t: "spend"; readonly card: number };

/** A client key read back, or null for a key of the pack's (`play:4:e2`, `endTurn:...`, `travel:1a`, a setting's). */
export function readKey(key: string): ClientKey | null {
  if (key === KEY.spendOpen) return { t: "spendOpen" };
  if (key === KEY.spendBack) return { t: "spendBack" };
  const spend = /^spend:([0-9]+)$/.exec(key);
  if (spend !== null) return { t: "spend", card: Number(spend[1]) };
  const light = /^light:(h[0-9]*(?:\.h[0-9]*)*)$/.exec(key);
  if (light !== null) return { t: "light", on: light[1]!.split(".").map(strikeRef) };
  const order = /^order:([0-9]+):([sgew])(?:@([0-9]+))?(?:>(h[0-9]*|[0-9]+))?$/.exec(key);
  if (order === null) return null;
  const kind = order[2] as OrderKind;
  const [part, g] = [order[3], order[4]];
  // A guard names its strike; one that waits names none; only one that strikes is sent at a part.
  if ((g === undefined ? kind === "g" : kind === "w") || (part !== undefined && kind !== "s")) return null;
  return { t: "order", follower: Number(order[1]), order: { kind, ...(part === undefined ? {} : { at: Number(part) }), ...(g === undefined ? {} : { guards: strikeRef(g) }) } };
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
 * alone, so the player's orders outlive the look. A fight opens with every follower waiting; after a step of the pack, the
 * turn's own end among them, each stays where the player left it while it still stands and may still act there, and waits
 * where it may not (engine.tsx `redraft`): the game gives no order of its own.
 * `spending` is the spend step: END TURN was pressed with the hand above its limit, and `draft.spend` is being marked.
 * `named`: what she had marked there when she went back to this turn, marked again when the step opens once more.
 * `stands`: a water of the first lesson (lesson/waters.ts), whose fight stays on the page when it is won or lost.
 */
export type PgState = {
  readonly inner: GameState;
  readonly draft: FallPayload | null;
  readonly spending: boolean;
  readonly named?: readonly number[];
  readonly stands?: true;
  /** What was done between two hunts since the last step that is for good, oldest first: all of it can be taken back. */
  readonly undoable?: readonly ActionKey[];
};

/** An action: the pack's own (by the pack's key), or one of the client's own keys. */
export type PgAction = { readonly t: "pack"; readonly action: Action } | { readonly t: "client"; readonly key: ClientKey };
export type PgEvent = GameEvent;

// ---- what a player may see (engine.tsx `observe`; turn.tsx builds `turn`) -----------------------------------------------

/**
 * What END TURN does with the draft, read from the engine's own run of it on a copy (mechanics/fall/ahead.ts, by turn.tsx
 * `outcomeOf`), never worked out again here.
 */
export type Outcome = {
  /** Everything that happens, in order, each with its cause: her end of the turn, and from `hunt` on the hunt's turn (null: the fight is over before it). */
  readonly told: readonly Told[];
  readonly hunt: number | null;
  /** What the hunt eats from the fall in its turn, in food. */
  readonly huntEats: number;
  /** Each follower a Beckon strike pulls in front of it in the hunt's turn, whatever she had told it. */
  readonly pulled: readonly number[];
  /** Who joins her floor by itself before the hunt's turn has ended, and stands then: with the food it cost, or as others sink. */
  readonly joins: readonly FollowerView[];
  /** Each strike the hunt shows, and what becomes of it. */
  readonly strikes: readonly StrikeAhead[];
  /** Each striker as it strikes, by follower id: its power and toughness with what it eats first, and the parts of its strike. */
  readonly strikers: Readonly<Record<number, StrikerAhead>>;
  /** What her followers' Sting takes as her next turn starts, past all the rest here, and who sinks of it. */
  readonly stings: readonly StingAhead[];
  /** The place the hunter's ring takes as her next turn starts, and who sinks for want of one; null where none closes. */
  readonly ring: RingAhead | null;
  /** The hunter's own rule as it stands when the hunt's turn has ended; null for one with none, or that is gone by then. */
  readonly own: HunterView["own"];
  /** Whom of hers the hunter swallows, and who of hers sinks and stands on the hunt's side after it, with the body it has there. */
  readonly swallows: readonly number[];
  readonly crosses: readonly { readonly follower: number; readonly body: Body }[];
  /** Who of hers goes into the hunter's mouth, and what it eats as the hunt's turn begins, in that order (observe.ts `EndView`). */
  readonly enters: readonly number[];
  readonly meals: readonly MealView[];
  /** The card he takes out of her hand as the hunt's turn begins; null for none. */
  readonly steals: StealView | null;
  /** Whom each of a boss's pack goes for, by who has bled when it strikes; and the kin still to come once the hunt's turn has ended. */
  readonly pack: readonly PackView[];
  readonly arrivals: FallView["arrivals"];
  /** Each foe that shows Eat: how much it gets (0: nothing is left for it by then), and what it becomes. */
  readonly eats: readonly EatView[];
  /** What the hunt's strikes that show take from Maren, all together. */
  readonly reaches: number;
  /** The food that falls as her next turn starts for the health that has gone by then, whatever took it. */
  readonly bait: BaitView;
  /** What mana she then has beside what her sources and stones give, and the food that goes for it. */
  readonly mana: ManaAhead;
  /** The strikes the hunt shows as her next turn starts, if this one ends so; none where the fight is over by then. */
  readonly next: readonly NextStrike[];
  /** What END TURN does to each figure on the board, the page's numbers where each thing happens (`After`). */
  readonly after: After;
};

/**
 * A strike the hunt shows this turn and what becomes of it; a hunter that strikes twice shows two (`h`, `h2`). `amount`:
 * as it shows now. `comes`: false where its foe is dead or held by then, or it misses; one behind the strike that kills
 * Maren comes. `lands`: as it comes, before any guard.
 */
export type StrikeAhead = {
  readonly ref: StrikeRef;
  readonly foe: number;
  readonly amount: number;
  readonly flags: readonly string[];
  readonly comes: boolean;
  readonly lands: number;
  readonly reaches: number;
  /** Whom of hers it bites, unguarded, by a rule that has it leave Maren alone. */
  readonly bites: number | null;
  readonly guards: readonly { readonly follower: number; readonly takes: number }[];
  readonly answers: readonly Answer[];
  /** Cards she draws because it reaches her (Remora). */
  readonly brings: number;
  /** A Dazzle lies on it: `amount` is what that leaves. */
  readonly lit: boolean;
};

/**
 * What END TURN does to each figure standing now, read off the engine's own run of the turn's end and the hunt's turn
 * (what it tells, and the state as it leaves it; turn.tsx `afterOf`), never from a list of the rules: so it says what the engine does whatever the rules become. The owner, 2026-12-21: "these sorts of games are
 * better when they give precise combat calculations"; the page draws each number on the figure it is about (fight.tsx).
 */
export type After = {
  /** Each follower standing now, by id. */
  readonly followers: Readonly<Record<number, FollowerAfter>>;
  /** Each foe on the board now, by uid. */
  readonly foes: Readonly<Record<number, FoeAfter>>;
  /** Maren's health as the hunt's turn ends. 0: she falls. */
  readonly hp: number;
  /** The fall as the hunt's turn ends. */
  readonly fall: number;
  /** Whether each of the fight's deeds is done by then. */
  readonly deeds: readonly boolean[];
  /** Each strike at Maren in the hunt's turn, in the order they come. */
  readonly hunt: readonly HuntStrike[];
  /**
   * A strike of the hunt's is dark, so its turn may do more than these numbers say: to Maren, to an untapped follower
   * it pulls in front of it (`FollowerAfter.doubt`), and to the fall. A card drawn in the turn changes no number here, so it is no doubt.
   */
  readonly hidden: boolean;
};

export type FollowerAfter = {
  /** Its power and toughness by then, all it ate in them (as it last stood, where the hunt's turn sinks it); null where it does not live through her turn's end, or leaves the floor. */
  readonly body: Body | null;
  /** What its strike carries past the kin that blocks it, to the hunter (Through). */
  readonly past: number;
  /** Its first strike as it lands, everything that changes it counted (what it eats first, Shoal and the rest): on the kin that blocks it (its uid) or the hunter (`h`). Null: it strikes nothing. */
  readonly strike: { readonly n: number; readonly at: number | "h" } | null;
  /** Every strike of its that lands, in order, as it lands; `past`: what of it goes on to the hunter (Through). One that strikes twice has two. */
  readonly lands: readonly { readonly n: number; readonly at: number | "h"; readonly past: number }[];
  /** What it eats, its Gulp's included. */
  readonly eats: number;
  /** The damage it takes: from a kin that blocks it, and guarding in the hunt's turn. */
  readonly takes: number;
  /** Where it dies: at the turn's end, in the hunt's turn, or not. */
  readonly dies: "end" | "hunt" | null;
  /** A dark strike may pull it in front of itself (`After.hidden`; it stands untapped, guard or not): what it takes is a guess. */
  readonly doubt: boolean;
};

export type FoeAfter = {
  /** The health it loses in both parts, and the hunter as her next turn starts too, as far as that hangs on no card she has not seen. */
  readonly loses: number;
  /** Its health as that leaves it (0 when it dies; a kin's wounds wear off as her next turn starts). */
  readonly hp: number;
  /** Where it dies, or not (a kin that flees as the hunter dies does not). */
  readonly dies: "end" | "hunt" | null;
  /** What it eats from the fall in the hunt's turn: it grows by as much. */
  readonly eats: number;
};

/** What one of hers does because a strike has reached Maren: it strikes back, `n` as it lands (0: it does not find that foe), or is hit by it too. */
export type Answer = { readonly follower: number; readonly does: "strikes" | "hit"; readonly n: number };

/** A strike at Maren in the hunt's turn: which of those shown it is, how hard it comes, what reaches her health, whom it bites in her stead, and who guards and takes what. */
export type HuntStrike = { readonly ref: StrikeRef; readonly foe: number; readonly lands: number; readonly reaches: number; readonly bites: number | null; readonly guards: readonly { readonly follower: number; readonly takes: number }[]; readonly answers: readonly Answer[]; /** Cards she draws because it has reached her. */ readonly brings: number };

/** A way a follower may act: the order, its key where it may take it now, and the module's why where it may not. */
export type Way = { readonly order: OrderChoice; readonly key: ActionKey | null; readonly why: string | null };

/**
 * The turn as the fight page draws it, while `draft` is set: the draft, each follower's ways to act,
 * the spend step, END TURN's key and the outcome. `why` strings are the module's own words
 * (its `problem` for the payload with that change), never the client's.
 */
export type TurnView = {
  readonly draft: FallPayload;
  /** Each follower's ways to act, by follower id. */
  readonly choices: Readonly<Record<number, readonly Way[]>>;
  /** The strikes the Dazzles on the hunter lie on, the one she misses least first, and its others: one may be moved to any of those. */
  readonly lights: { readonly lit: readonly StrikeRef[]; readonly may: readonly StrikeRef[] };
  /**
   * What the kin do if END TURN is pressed on the draft: who blocks whom, and why (the module's own `kinBlocks`; the
   * owner, 2026-12-21: what a foe will do in answer to the player is seen before he commits).
   */
  readonly blocks: readonly KinBlock[];
  /**
   * The spend step: open, how many must go as this turn ends, those she named (once it is open), how many more she has to
   * name before DONE, and the cards that come to her hand before then, null for one nobody has seen. The rest of `extra`
   * is cards nobody has seen. Null: none needed.
   */
  readonly spend: { readonly open: boolean; readonly extra: number; readonly marked: readonly number[]; readonly short: number; readonly comes: readonly (number | null)[] } | null;
  /** What END TURN sends now: `spend:open` while the hand will be above its limit and the step is shut, else the pack's end. `why`: the module's refusal while it takes no end of the turn (her stones wait for their colours). */
  readonly end: { readonly key: ActionKey; readonly name: string; readonly why: string | null };
  readonly outcome: Outcome | null;
};

/**
 * What is in her hand over the water: a fish and the order it would take where it is, or a card, an Act, an ink or a
 * source by the key that would be sent where it is. One question is asked of both, turn.tsx `ahead`.
 */
export type Held = { readonly t: "fish"; readonly follower: number; readonly order: OrderChoice } | { readonly t: "key"; readonly key: ActionKey; /** The strike that the follower it brings then guards. */ readonly guards?: StrikeRef; /** An ink that is still being told: `key` is what it has so far (play.ts `inkSoFar`). */ readonly soFar?: true };

/**
 * What a key does before the turn ends: everything told, and the fight right after it (`fall`: her floor, the food, the
 * mana, the sources, the foes, as the page reads them on any turn). A card it draws is nobody's to know: `fall.hand` and
 * `hand` leave each out, and `unknown.draws` counts them.
 */
export type Now = {
  readonly told: readonly Told[];
  readonly fall: FallView;
  readonly hp: number;
  /** Each of hers that stood before it or comes with it, by id: those that stood in the order they stood, then the newcomers as they join. */
  readonly hers: Readonly<Record<number, HerNow>>;
  /** Each foe that stood before it, by uid. */
  readonly foes: Readonly<Record<number, FoeNow>>;
  /** Cards that come to her hand or leave it, those it draws left out: a follower that rises, a card out of the spent pile; the card played itself is not named. */
  readonly hand: { readonly in: readonly number[]; readonly out: readonly number[] };
  /** The cards in her hand then that she could play: what is left to pay with, and to play. */
  readonly plays: readonly number[];
  /** Those who come with an ink that is still being told, and have no place yet: what they are, as they join. */
  readonly waits: readonly string[];
  /** Cards it draws or looks at, and the first of `told` that may come out otherwise for it. */
  readonly unknown: { readonly draws: number; readonly from: number | null };
  readonly won: boolean;
};
/**
 * One of hers as a key leaves it. `joins`: it stands now and did not. `sinks`, `leaves`: it is gone (dead; or back in her
 * hand, or simply gone), as it last stood; `fresh` with either: it came with this key and went by it too.
 */
export type HerNow = {
  readonly id: number;
  readonly fate: "stays" | "joins" | "sinks" | "leaves";
  readonly fresh: boolean;
  /** It sinks to make room for a seventh. */
  readonly room: boolean;
  /** Whose body it is, for its figure (art.tsx `figureOf("follower", kind)`). */
  readonly kind: string;
  /** Its power, and its toughness less the damage on it. */
  readonly body: Body;
  /** What it grows by. */
  readonly grows: number;
};
/** A foe as a key leaves it: its health, what it has lost of it, and whether it is gone (a kin that sinks, or flees as the hunter falls). `marks`: what the key lays on it. */
export type FoeNow = { readonly hp: number; readonly max: number; readonly loses: number; readonly sinks: boolean; readonly gone: boolean; readonly marks: { readonly stung: number; readonly dazzled: boolean } };

/**
 * The turn as it would stand with what is held let go: the draft, the kin's answer to it, what END TURN would then do, and
 * for a key what it does at once (`now`; null for an order). `outcome` is of those that stand after the key: one that
 * comes with it is there, and one it sinks is in `now` alone; it is null where the key wins. `doubt`: a card it draws, or a
 * look still to be answered, may change what is said here. `verdict`: what the turn comes to, the key's own win too.
 */
export type Ahead = {
  readonly draft: FallPayload;
  readonly blocks: readonly KinBlock[];
  readonly outcome: Outcome | null;
  readonly now: Now | null;
  readonly doubt: boolean;
  readonly verdict: "wins" | "dies" | null;
};

/** The setting that moves a card home, or down with the rest (mechanics/fall/home.ts `homeMenu`). */
export const moveKey = (uid: number, to: "home" | "down"): ActionKey => `setting:${FALL}:${to}:${uid}` as ActionKey;

/** Between fights: the settings with their `now`, taken by key (core lists them outside `legal`; this client's `legal` adds them, so each has its control). */
export type GangView = { readonly settings: readonly SettingView[] };

/** The pack's observation, and the client's readings beside it. `turn` and `gang` are null where they do not apply. */
export type PgObs = Observation & {
  readonly turn: TurnView | null;
  /** The turn as she has planned it, a look at the deck waiting or not; null off her turn (turn.tsx `planned`). */
  readonly plan: { readonly draft: FallPayload; readonly blocks: readonly KinBlock[]; readonly outcome: Outcome | null; /** What all strikes come to on each turn from the next to the first of its frenzy, if she did nothing (mechanics/fall/ahead.ts `hardAhead`). */ readonly hard: readonly number[] } | null;
  readonly gang: GangView | null;
  /** Her cards, who goes down and who stays home (mechanics/fall/home.ts `deckView`), on every page of a run; null for an observation read with no run beside it. */
  readonly deck: DeckView | null;
  /** What each way of the Unknown she stands at costs and gives, by the way's offer (mechanics/fall/gang.ts `waysHere`); none anywhere else. */
  readonly ways: Readonly<Record<string, WayView>>;
  /** The Unknown she stands at, by its piece in the story, from its ways to the last card it asks; null anywhere else. */
  readonly unknown: string | null;
  /** The Unknowns of this act she has come to, each by its stop of the map, the one she stands at with them. */
  readonly unknownsMet: Readonly<Record<string, string>>;
  /** The hunt the run last won, by its key (content/keys.ts `FIGHTS`), or null: the map names no act's last fight. */
  readonly won: string | null;
  /** Its hunter went away alive: nobody lies in its water. */
  readonly away: boolean;
  /** The boss at the foot of this act's slope, by its fight's key: which of the act's two the run was dealt, known from the act's first day. */
  readonly foot: string;
  /** Who a lost run was lost to, by its id in the content; null while it goes on, for one won, and where no hunt ended it. */
  readonly beatBy: string | null;
  /** How many hunts of this run she has won. */
  readonly hunts: number;
  /** `PgState.undoable`: a thing bought or a card taken by one of these can be put back (shelf.ts). */
  readonly undoable: readonly ActionKey[];
};

/** The presented view: the pack's own (core `View`), folded by core's `foldPlayerEvents` as the template does; and the fight's numbers as the last event told left them (told.ts); and the cards a look nobody was asked about has turned up (turned.ts). `foundNone`: how many looks have found her deck empty. */
export type PgView = View & { readonly told?: ToldSoFar | undefined; readonly turned?: Turned | undefined; readonly foundNone?: number };

// ---- the slice (slice.tsx) ----------------------------------------------------------------------------------------------


/** An act that begins on a picture: the first begins on the introduction. */
export type ActBegun = 2 | 3;

/** A card given to one of Maren's arms, one that counts as several to each of theirs: `colour` is the one she picked for a card that has none; `places`, on the last of them, whose places the ghosts of all take on a full floor. */
export type InkCard = { readonly card: number; readonly colour?: Colour; readonly places?: readonly number[] };

/**
 * What a view holds before an action: a hand card picked up and waiting for its target (a click on the card, then on
 * the target: LN503, LN2061c); the cards given to Maren's arms for an ink that takes more than one; the follower whose
 * Act waits for what it names; the act that has just begun, while its picture stands over the page; and
 * whether the shop's clean-out shows the deck (LN539: shown on a click, with a way back that removes nothing).
 */
export type Local = {
  /** The hand card picked up by a press, waiting for its place. */
  readonly hand: number | null;
  readonly arms: readonly InkCard[];
  /** How many of the cards in her arms were given since the last step: each is one press of UNDO, before any step is. */
  readonly laid: number;
  /** What END TURN was pressed on once while it had still to happen (unmade.tsx `Unmade.id`): the next press ends the turn. */
  readonly sure?: string | null;
  readonly act: number | null;
  /** The follower picked up by a tap or a key, waiting for its place (the owner, 2026-12-21: a fish is put where it is to act), or null. */
  readonly pick: number | null;
  /** The picture over the page till she goes on: the one an act begins on, or of a run just won what its last fight `left`. */
  readonly scene: ActBegun | "left" | null;
  readonly removal: boolean;
  /**
   * Why the newest step of this turn that undo cannot take back was kept (engine.tsx `keptBy`), or null where none was
   * this turn: UNDO says it where it stands while nothing is left to take back (undo.tsx; the owner, 2026-12-21).
   */
  readonly kept: Kept | null;
  /** Who came back by themselves and who grew for the run, told under the bar until she travels on (deck.tsx). */
  readonly went: Went | null;
  /** Whether the newest step was a night's sleep at a Rest, whose den stands over the slope a moment (rest.tsx `Slept`). */
  readonly slept?: boolean;
  /** The way she has taken at an Unknown, till the picture has answered it (answer.tsx). */
  readonly took?: Took | null;
  /** What the newest step brought her between two hunts, seen home once (homing.tsx). */
  readonly brought?: Brought | null;
  /** The words the seahorse has stirred for on this device (stirs.ts), the one RULES opens at now, and the one still to be seen in the step that is told. */
  readonly asked: readonly string[];
  readonly asks: string | null;
  readonly stirs: Stir | null;
  /** The hunters whose rule this device has said in words, once each; and the one whose first turn is over in the step that is told. */
  readonly met?: readonly string[];
  readonly greeted?: string | null;
};

/** A way taken at an Unknown: of which piece, and its number there. `lost`: how much of her arms was without strength as she took it. `left`: the card she has left behind for it. */
export type Took = { readonly piece: string; readonly way: number; readonly lost: number; readonly left?: string };

/**
 * The cards a step brought back into the deck, and those with a bigger body in the fights to come, by uid; and who came along
 * for the last fight as a hunt was won, by name (an Unknown says so itself, on its own page). `act` and
 * `least`: the act that asked them back and its least, for the page may still show the act before it.
 */
export type Went = { readonly back: readonly number[]; readonly grew: readonly number[]; readonly come?: readonly string[]; /** The health she was given as the act began. */ readonly healed?: number; readonly act: number; readonly least: number };

/**
 * What a step showed that keeps it from undo: a card drawn, cards seen (a look at the pile), the pile shuffled, a move
 * of the hunt's shown, a foe come in, the turn's end, or a kind of step undo never takes back.
 */
export type Kept = "draw" | "look" | "shuffle" | "intent" | "arrive" | "turn" | "step";
export type Msg =
  | { readonly t: "hand"; readonly card: number }
  | { readonly t: "drop" }
  | { readonly t: "pick"; readonly follower: number | null }
  /** The follower whose Act waits for what it names. */
  | { readonly t: "act"; readonly follower: number | null }
  /** The cards in Maren's arms from now on; what was picked up is let go. */
  | { readonly t: "arms"; readonly arms: readonly InkCard[] }
  /** END TURN was pressed, and this has still to happen. */
  | { readonly t: "sure"; readonly of: string }
  /** A picture put over the page, or gone on from. */
  | { readonly t: "scene"; readonly of: ActBegun | "left" | null }
  | { readonly t: "removal"; readonly open: boolean }
  /** RULES is open at the word the seahorse stirred for. */
  | { readonly t: "heard" };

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

/** Whether a fight that still stands on the page is won or lost: only the lesson's does (`PgState.stands`). */
export const endedHere = (o: PgObs): boolean => o.screen.view === "encounter" && (o.run.hp <= 0 || o.screen.enemies.length === 0);

/** The fight's own view on a fight page, or null off one. */
export function mechOf(o: Observation | null): { readonly fall: FallView } | null {
  if (o === null || o.screen.view !== "encounter") return null;
  const fall = (o.screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.["fall"];
  return fall === undefined ? null : { fall: fall as FallView };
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
  /** As printed, or, for a card in her hand, as it would join now, each number with how it stands to the printed one. */
  readonly body: ({ readonly power: number; readonly toughness: number } & Partial<PlateNumbers>) | null;
  /** It costs nothing now, whatever it was printed at: said as 0. */
  readonly free?: boolean;
  /** It costs less now than its card says: the cost stands in a bright ring. */
  readonly less?: boolean;
  /** What else it may be cast for from her hand: a 1/1 for this much mana, that must eat first (Young). */
  readonly young?: number;
};

/**
 * The shell's face with the head beside it. The shell hands a face to the skin's card slots unchanged
 * (packages/shell/src/ui/card/Card.tsx), so `skin.card.cost` reads `head` from it; ask T7-face-head asks the shell for
 * the field, so this widening and its one cast (cards.tsx `headOfFace`) go when it lands.
 */
export type PgFace = CardFace & { readonly head: CardHead | null; readonly card: string };

// ---- the map ------------------------------------------------------------------------------------------------------------

/** The kinds of stop (content/map.ts; core `MapRules.kinds`): each has one mark (GLYPH) and the map's own word for it. */
export const STOP_KINDS = ["fight", "hard", "unknown", "shop", "rest", "whale", "treasure", "last"] as const;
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

/**
 * The art keys the client asks the art table and the stage table for. Nothing is a picture file (LN2033, LN2038): each
 * key is answered by a drawing made in code (art.tsx). A figure's key is its model's (skin/figures.ts `animals`), so the
 * stage draws the same animal in 3D and flat; `figureOf` (art.tsx) maps each follower kind and foe to one.
 */
export const ART = {
  /** Maren's model: the art table's `hero` (her finals are `char.maren.<pose>`). */
  hero: "maren",
  /** A card's picture: `card/<card id>`. */
  card: (card: string) => {
    asked.add(card);
    return `card/${card}`;
  },
  /** A hunter's figure, by its id in the content: `enemy/<enemy id>`. */
  foe: (enemy: string) => `enemy/${enemy}`,
  /** The same small in a row of marks and numbers, in the middle of its box where the others stand at its foot: `among/<enemy id>`. */
  among: (enemy: string) => `among/${enemy}`,
  /** A follower's figure, by its card: `crew/<card id>`. */
  crew: (card: string) => `crew/${card}`,
  /** A keepsake's picture: `relic/<relic id>`. */
  relic: (relic: string) => `relic/${relic}`,
  /** An intro screen's picture, as the pack names it: `panel/intro_<n>`, from 1. */
  intro: (n: number) => `panel/intro_${n}`,
  /** The picture an act begins on: `panel/act_2`, `panel/act_3`, and by the boss just won where it was the act's other one: `panel/act_2_boss-1b`. */
  act: (n: ActBegun, won: string | null) => `panel/act_${n}${won !== null && SECOND_BOSSES.includes(won) ? `_${won}` : ""}`,
  /** Maren where a lost run of that act ended: `her/fell_2`. */
  fell: (act: number) => `her/fell_${act}`,
  /** What Carmine's fight left, and after it the picture a won run ends on. */
  left: "panel/left",
  won: "panel/won",
  /** The picture an Unknown opens on, by its piece in the story: `met/a1-net`. */
  met: (piece: string) => `met/${piece}`,
  /** The place a stop is, by its name in the skin (skin/stops/index.ts): `stop/rest-1`. */
  stop: (name: string) => `stop/${name}`,
  /** A fight's place, by depth and the skin's place kind (skin/places.ts `Place`): `bg.blue.fight`, `bg.bottom.ribs`. */
  backdrop: (depth: Depth, place: string) => `bg.${depth}.${place}`,
  /** The run page's slope for an act: `map/act2`, and by the boss at its foot where that is the act's other one: `map/act2_boss-2b`. */
  slope: (act: number, foot?: string) => `map/act${act}${foot !== undefined && SECOND_BOSSES.includes(foot) ? `_${foot}` : ""}`,
} as const;

/** The story's three depths, one an act (skin/palette.ts `Act`): The Blue, The Sparks, The Bottom. */
export type Depth = "blue" | "sparks" | "bottom";
export const DEPTH_OF_ACT: Readonly<Record<number, Depth>> = { 1: "blue", 2: "sparks", 3: "bottom" };
export const depthOf = (o: Observation): Depth => DEPTH_OF_ACT[o.run.act] ?? "blue";

/** The bible's turn on the Bottom: from its map row on, a fight there stands among the whale's ribs (skin/places.ts `bottomPlate`). */
function pastTheTurn(o: Observation): boolean {
  const map = o.run.map;
  const at = map?.at ?? null;
  const row = map?.stops.find((s) => s.id === at)?.row ?? 0;
  const rows = map === undefined ? 0 : Math.max(0, ...map.stops.map((s) => s.row ?? 0));
  return rows > 0 && row >= Math.ceil(rows / 2);
}

/** The water the run stands in, as its backdrop's key: the act's, or the whale's ribs on the Bottom's lower half. A boss's fight has its own (table.tsx). */
export const placeOf = (o: Observation): string => ART.backdrop(depthOf(o), depthOf(o) === "bottom" && pastTheTurn(o) ? "ribs" : "fight");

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
export const ZONE = { hand: "hand", draw: "draw", /** Where a card drawn comes in from, beside the draw pile's sign (dealt.tsx). */ comes: "comes", discard: "discard", exhausted: "exhausted", floor: "floor", sources: "sources", fall: "fall", /** What a thief of a hunter has of her hand, in the water by him. */ loot: "loot", /** The cards of her draw pile under Carmine's ink. */ inked: "inked" } as const;
/** What a card of words hides as little of as it can (Tip.tsx `TIP_SPARE`): what she weighs a card by, all alike. The lead, 2026-12-23: a card's words lay over the strikes and her life. */
export const SPARED = { "data-tip-spare": "fight" } as const;
/** Where a keepsake hangs, as a place cards come out of: what it draws or takes back for her comes from there. */
export const keptZone = (relic: string): string => `kept:${relic}`;
export const readKept = (place: string): string | null => (place.startsWith("kept:") ? place.slice(5) : null);

/**
 * `data-drop`: where a drag lands. `stage` takes a card that names nothing (a source, a follower, an untargeted trick);
 * `e<uid>`, `f<id>`, `s<uid>`, `card:<uid>` a card on the foe, the follower, the laid source or the card it names; `way:<way>`
 * one that may come whole or young; `maren` a card given her as ink, `pearl:<colour>` the colour of one that has none;
 * `rule` one that crosses out the hunter's own rule, over that; `done` one that takes several things, with those it has; `pool` a source over her mana, as good as the water; `act` a follower's Act; `rise` the hand's band, for one with Rise; `place:<order>` a follower: the attack zone, the water
 * behind Maren, the seabed, a lane of the hunt's (the owner, 2026-12-21: "I see a single box, I place my guys in the box").
 */
export const DROP = {
  stage: TABLE,
  maren: "maren",
  pool: "pool",
  foe: (uid: number) => `e${uid}`,
  follower: (id: number) => `f${id}`,
  source: (uid: number) => `s${uid}`,
  /** One of the six places on her floor, by its number, for a card that asks for an empty one. */
  hollow: (n: number) => `p${n}`,
  card: cardPlace,
  way: (w: "whole" | "young") => `way:${w}`,
  /** The place on the floor of one of hers that is out, at a strike or a guard: what is let go there takes it as on that one. */
  seat: (id: number) => `seat:${id}`,
  /** The hunter's own rule, for a card that crosses it out; the water takes that one too. */
  rule: "rule",
  /** A card that takes several things goes with those it has (done.tsx). */
  done: "done",
  pearl: (c: Colour) => `pearl:${c}`,
  act: "act",
  rise: "rise",
  light: (on: StrikeRef) => `light:${on}`,
  place: (o: OrderChoice) => `place:${orderText(o)}`,
} as const;

/**
 * `data-control`: the fight's controls. `follower:<id>` is the follower itself, picked up by a drag, a tap or a key;
 * `place:<order>` a place a picked-up follower may go, pressed. `removal` is the clean-out and `back` its way back
 * (LN2089): the ways in of the cleaners' gestures (gestures.tsx `via`).
 */
export const CONTROL = {
  endTurn: "end-turn",
  math: "math",
  follower: (id: number) => `follower:${id}`,
  /** The shield of one that strikes or eats and still guards, taken up by itself. */
  shield: (id: number) => `shield:${id}`,
  place: (o: OrderChoice) => DROP.place(o),
  rise: DROP.rise,
  /** The number of a strike a Dazzle lies on, where that is picked up. */
  light: (on: StrikeRef) => `lies:${on}`,
  /** One of hers whose place a ghost of the ink takes (whose.tsx). */
  whose: (id: number) => `whose:${id}`,
  spend: (card: number) => `spend:${card}`,
  spendBack: "spend-back",
  setting: (key: string) => `setting:${key}`,
  removal: "removal",
  keepsake: (relic: string) => `keepsake:${relic}`,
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
  handLimit: "handLimit",
  power: (follower: number) => `f${follower}:power`,
  toughness: (follower: number) => `f${follower}:toughness`,
  foeHp: (uid: number) => `e${uid}:hp`,
  grown: (uid: number) => `e${uid}:grown`,
  /**
   * The numbers on the board before END TURN (Outcome.after; the owner, 2026-12-21: precise combat calculations), each on
   * the figure it is about: a follower's strike as it lands, what it eats and what it takes; a foe's loss, what it eats
   * and the hunter's health after; Maren's health after; the fall after; what each strike of the hunt's turn lands on her.
   */
  strikes: (follower: number) => `f${follower}:strikes`,
  /** Its power and toughness as this turn leaves them, beside what they are, where that is another. */
  powerThen: (follower: number) => `f${follower}:then:power`,
  toughnessThen: (follower: number) => `f${follower}:then:toughness`,
  takes: (follower: number) => `f${follower}:takes`,
  foeLoses: (uid: number) => `e${uid}:loses`,
  foeEats: (uid: number) => `e${uid}:eats`,
  /** Of a hunter that is several bodies, its own. */
  ownPower: "own-power",
  ownHealth: "own-health",
  foeAfter: (uid: number) => `e${uid}:after`,
  reaches: (ref: StrikeRef) => `${typeof ref === "string" ? ref : `e${ref}`}:reaches`,
  hpAfter: "hp:after",
  fallAfter: "fall:after",
  sources: (c: Colour) => `sources:${c}`,
} as const;

// ---- glyphs (glyphs.tsx): one mark for one thing, everywhere it shows (LN617, LN2088) ----------------------------------

/**
 * Every glyph name the client draws, a closed list. A colour of mana has one mark wherever it shows: a card's cost, a
 * source, a tip, the wiki; so has each order, the fall and ink. A second mark for the same thing is a
 * finding (LN2088). Drift's mark is not Magic's colourless mark (LN2054): glyphs.tsx says how it differs.
 */
export const GLYPHS = [
  // mana and the bar
  "glow", "drift", "heat", "glow-drift", "glow-heat", "drift-heat", "any-colour", "generic", "source", "health", "catch", "keepsake", "depth", "gang", "map",
  // orders (3.1) and the round
  "strike", "guard", "eat", "act", "rise", "wait", "fall", "draws", "ink", "dies", "round",
  // the hunt's intents and marks (3.2 step 3), and the hunter's three stages
  "call", "grow", "tail", "swallow", "air", "through", "beckon", "gape", "hidden", "dark", "circles", "hunts", "frenzies", "wakes", "sword", "lamp", "clasp",
  // what else a hunter's own rule is made of (board/signs.ts)
  "crowd", "biggest", "smallest", "away", "life", "ring", "dive",
  // how a creature stands, and her stones
  "new", "tapped", "grown", "stung", "dazzled", "stones",
  // the map's stops, and a Rest's practice
  ...STOP_KINDS.map((k) => `stop-${k}` as const), "practise",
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
 * Where the fight page's parts stand in the design box, for the desk form and the phone form alike (`box.form`). The stage
 * is the water, whose own places are board/measure.ts's. `verdict` is where a turn that wins or kills is said, by END TURN;
 * null where END TURN's own face says it (a phone). `piles` null: they stand in the run bar (a phone).
 */
export type FightLayout = {
  readonly stage: Rect;
  readonly bandTop: number;
  readonly hand: Rect;
  readonly piles: Rect | null;
  readonly sources: Rect;
  readonly undo: Rect;
  readonly endTurn: Rect;
  readonly verdict: Rect | null;
  /** The toggle of the numbers' working: in the water's corner, on a phone between where hers strike and the hunter. */
  readonly math: Rect;
};

// ---- what each file exports (the table every unit codes against) -----------------------------------------------------
//
// engine.tsx (engine): `engine: Engine<Shape>` with `pack: PackBridge<Shape>` (`state` = inner; `route` turns the
//   pack's keys into the client's, a pack `endTurn:<p>` into itself; `enter` = `{ inner, draft: empty, spending:
//   false }`); `redraft(prev: FallPayload | null, inner: GameState): FallPayload | null`.
// turn.tsx (engine): `turnOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnView | null`;
//   `outcomeOf(inner: GameState, draft: FallPayload): Outcome | null`; `gangOf(o: Observation, g?: Game): GangView | null`.
// slice.tsx (engine): `slice: Slice<Shape>`; `cancel(l: Local): Local | null`.
// table.tsx (fight): `layoutOf(box: DesignBox, …): FightLayout`; `sceneOf(m: Model, box: DesignBox): StageScene | null`.
// board/ (fight): the water, one file a job: what is on it (board.ts), where each stands (stand.ts), how it moves
//   (scene.ts), how it is drawn (skin-paint.ts, draw.ts, cast.ts, sea.ts), the hand's hold of a fish (hold.ts), the numbers
//   on it (water.tsx, pins.ts) and the stage that runs them (stage.tsx).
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
// art.tsx, skin.tsx, glyphs.tsx, flat.tsx (look): `art: ArtTable`; `stage: StageTable` (`renderer` board/stage.tsx);
//   `skins: SkinSet`; `glyphs: GlyphSet` (every GLYPHS name); `figureOf(kind: "follower" | "foe", id: string): string`.
// facts.tsx, beats.tsx (frames): `facts: FactsTable<Shape>`; `frames: FrameSource<Shape>`; `cues: CueTable<Shape>`.
// index.tsx, intro.ts, dress.tsx, credits.ts, hard.ts, words.ts, audio.ts (words): the client (`forms: ["desk",
//   "phone"]`), `INTRO`, `DRESS`, `CREDITS`, `WORDS` (every string a control or a page says at rest, in one table).

export type { CardFaceView, DesignBox };

/** What its Sting takes from this foe in a run of the turn's end, or null where it does not come to that. */
export const stingTaken = (told: readonly Told[], foe: number): number | null => told.find((t) => t.ev === FALL_EV.stung && t.who !== undefined && "e" in t.who && t.who.e === foe)?.n ?? null;
