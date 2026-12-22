// The fall's and the ink's shapes, shared by the T4 units (the T4 architect, round 1, 2026-12-19). `fall` is the
// defining module and `ink` the risk module (docs/yard/pelagic/mechanic/synthesis.md, sections 3 to 6, 8, 11, 13 and
// 14; the contract is docs/yard/harness/X4-contract.md). Section numbers below are the synthesis's.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.fall`, `enc.mech.ink` and `run.mech.fall`
// (the ink keeps no run state). Hooks mutate the state they are given, so a field is not readonly where a hook
// changes it. A card's or a foe's uid is a number in the state (JSON has no brand).
//
// Where a rule needs content data, the data is the module's `mech` entry on a content definition (core's MechData):
// `mech.fall` on every card (`FallCard`), on every foe (`FallFoe`) and on every case (`FallCase`); a keepsake's numbers
// are its relic's `mech` (`KeepsakeData`). The fall parses each at the boundary (`fall/data.ts`) and its `check`
// reports what does not parse. Every card carries `mech.fall`, so the fall words every card (`cardText`) and states
// what each grows with (`scales`); no card carries `mech.ink` (every card that reads inks is the fall's, 5).
//
// The ink reads the fall's public state and never writes it (L62, promise 17). The fall reads the ink's state for the
// cards that count inks and to refuse an ink she could not pay, through `mechanics/state.ts` alone.
//
// LN2017 (every game): a rule that says it marks everything marks what arrives after it. A static (Lantern Shark,
// Pelican Eel, a keepsake, Glowing) is read where its effect is used, from the floor as it stands then; nothing is
// stamped on a follower or a foe as it joins.

import type { Json, Tuning } from "../../../packages/core/src/index.ts";
import type { Family } from "../bible/story.ts";
import type { PoolKeepsakeRule } from "../content/keepsakes.ts";

/** The modules' ids, as the plan names them. */
export const FALL = "fall";
export const INK = "ink";

/** A value at each tier the game has: index 0 is the plain card (`base`), index 1 the practised one (`upgraded`; topTier 1). */
export type ByTier<T> = readonly [T, T];

// ---- colours and mana (3.1, 3.2 step 4, 11) ---------------------------------------------------------------------

export type Colour = "glow" | "drift" | "heat";
export const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];
/** Each colour as the game writes it. */
export const COLOUR_WORD: Readonly<Record<Colour, string>> = { glow: "Glow", drift: "Drift", heat: "Heat" };
/** A cost's coloured part: pips of each colour. */
export type Pips = Readonly<Partial<Record<Colour, number>>>;
/** A cost: a generic part any mana pays, and a coloured part only that colour pays (promise 2). */
export type ManaCost = { readonly generic: number; readonly pips: Pips };
/** Unspent mana this turn by colour; `any` is mana of any colour (Change Colour), spent after the colour itself. */
export type ManaPool = { glow: number; drift: number; heat: number; any: number };

// ---- a card's data: `mech.fall` (8.1, 11.4, 11.6) ---------------------------------------------------------------------

/**
 * A count a card's number reads as it plays (`FallAmount.per`), each in the words `scales` and `plan.scalesSaid` use:
 * - `inks`: inks this fight (Black Water, Out of the Cloud, Long Jet), read from the ink's state;
 * - `shoal`: Shoal followers Maren has (Hot Light);
 * - `fall`: the fall (What Falls doubles it; Hot Plume vents the whole of it);
 * - `putDown`: what her side put into the fall this turn (the Vent Keeper).
 */
export type FallCount = "inks" | "shoal" | "fall" | "putDown";
/** A card's number: fixed, or `base` and `each` for every one of a count. */
export type FallAmount = number | { readonly base?: number; readonly each: number; readonly per: FallCount };

/** Which of Maren's followers a card picks, by size (13: power plus toughness now; a tie, the first to join). No card aims at one (promise 26). */
export type Pick = "biggest" | "smallest" | "all" | "self";

/** A follower's keyword (8.1; the terms of 13). */
export type Keyword =
  | { readonly kw: "shoal" }
  | { readonly kw: "through" }
  | { readonly kw: "gulp"; readonly n: number }
  | { readonly kw: "rich"; readonly n: number }
  | { readonly kw: "tend"; readonly n: number }
  | { readonly kw: "shell"; readonly n: number };

/**
 * One clause of what a card does, in the order its words say it. The closed list every card of the slice is built
 * from (8.1, 11.6, LN2068b: few new mechanics). A unit that needs another asks the integrator: it is a contract change.
 * - `damage`: `n` to the foe the card is aimed at (`aimed`; core's chosen target), or to the hunter, past every kin;
 *   `rich` more food when it kills (Nip practised); `chosen`: an ink she chooses this turn counts too, so it is dealt at
 *   the turn's end once that ink is made (Black Water practised, 11.6);
 * - `pump`: followers it picks get +power/+toughness this round; `eatsIfLives`: and eats that much if it lives through
 *   the hunt's turn (Curl Up practised);
 * - `fry`: that many fry (1/1, Shoal, no card) join;
 * - `daze`: a status on the aimed kin or on the biggest kin (`n` of them): Dazzled cannot block; Grabbed neither acts
 *   nor blocks; both this round;
 * - `feed`: put `n` into the fall (Settle);
 * - `sink`: the follower it picks dies (Sinking): it sinks as any death does;
 * - `eat`: the follower it picks gulps up to `n` now: it eats and does not rest (Gobble);
 * - `double`: the fall doubles (What Falls);
 * - `vent`: take up to `n` (all of it, or what was put down this turn) from the fall; the hunter takes the tuning's
 *   `vent` for each (Spout, Hot Plume, the Vent Keeper);
 * - `glow`: the floor glows this round, or the next (`next`: Reef Edge);
 * - `draw`: draw `n`; `ifLooked`: only when a look at the deck came before it this turn (Pick Through, L26);
 * - `look`: look at the top `n` of the deck and put any on the bottom (core's scry); each is a look this turn;
 * - `mana`: add mana of any colour (Change Colour);
 * - `away`: Maren is Away this round (the next hit on her is stopped); `draws`: and draw that many when it stops one (Jet Away practised);
 * - `returnEaten`: what it ate this fight goes back into the fall (Sea Cucumber practised, a `dies` trigger);
 * - `inkLine`: for the rest of the fight, each turn she inks after a follower of hers struck, the hunter takes `each`
 *   for every ink this fight, that turn's counted (F7's lasting Black Water, 14.3; the fall's turn end reads it).
 */
export type Clause =
  | { readonly do: "damage"; readonly n: FallAmount; readonly to: "aimed" | "hunter"; readonly rich?: number; readonly chosen?: true }
  | { readonly do: "pump"; readonly who: Pick; readonly power: FallAmount; readonly toughness: FallAmount; readonly eatsIfLives?: number }
  | { readonly do: "fry"; readonly n: number }
  | { readonly do: "daze"; readonly status: "dazzled" | "grabbed"; readonly to: "aimed" | "biggestKin"; readonly n: number }
  | { readonly do: "feed"; readonly n: number }
  | { readonly do: "sink"; readonly who: Pick }
  | { readonly do: "eat"; readonly who: Pick; readonly n: number }
  | { readonly do: "double" }
  | { readonly do: "vent"; readonly n: FallAmount | "all" | "putDown" }
  | { readonly do: "glow"; readonly next?: true }
  | { readonly do: "draw"; readonly n: number; readonly ifLooked?: true }
  | { readonly do: "look"; readonly n: number }
  | { readonly do: "mana"; readonly any: number }
  | { readonly do: "away"; readonly draws?: number }
  | { readonly do: "returnEaten" }
  | { readonly do: "inkLine"; readonly each: number };

/** When a follower's own clauses fire (8.1, 11.6). `strikesWith`: only with at least that many other Shoal strikers. */
export type Trigger =
  | { readonly when: "joins" | "dies" | "eats" | "turnEnd" | "survives"; readonly does: readonly Clause[] }
  | { readonly when: "strikes"; readonly strikesWith?: number; readonly does: readonly Clause[] }
  | { readonly when: "shoalStrike"; readonly least: number; readonly does: readonly Clause[] };

/**
 * A follower's lasting rule, read where it is used, from the floor as it stands then (LN2017):
 * - `shoalStrikers`: Maren's other Shoal strikers get +`power` (Lantern Shark);
 * - `gulpBites`: her Gulp followers get +`each`/+`each` for each bite, not +1/+1; `self`: its own bites too (Pelican Eel);
 * - `ready`: it joins ready, and may strike or eat the turn it joins (Rockfish practised);
 * - `ventFirst`: its turn-end vent may come before the strikes (Vent Keeper practised).
 */
export type Static =
  | { readonly st: "shoalStrikers"; readonly power: number }
  | { readonly st: "gulpBites"; readonly each: number; readonly self?: true }
  | { readonly st: "ready" }
  | { readonly st: "ventFirst" };

/** A card's face at one tier: everything that may change when it is practised (11.6: a clause or when it plays, never a number alone). */
export type FallFace = {
  readonly cost: ManaCost;
  /** A follower's printed power and toughness; absent on a trick and a source. */
  readonly body?: { readonly power: number; readonly toughness: number };
  readonly keywords?: readonly Keyword[];
  /** A trick's clauses, in order. */
  readonly does?: readonly Clause[];
  readonly triggers?: readonly Trigger[];
  readonly statics?: readonly Static[];
};

/** A source's own (11.4): its colours (two for a seam), whether it comes in rested, and what it does once as it is laid. */
export type SourceData = { readonly colours: readonly Colour[]; readonly rested?: true; readonly onLay?: readonly Clause[]; readonly basic?: true };

export type CardKind = "source" | "follower" | "trick";

/**
 * The one operation on every Pelagic card's face, both tiers: `{ op: "mech", id: "fall", ev: PLAY, n: 0 }`, with
 * `target: { sel: "chosen" }` on an aimed card, after core's `pocket` keyword. The fall's `cardOp` does the whole card
 * from its `mech.fall` at the tier played (`cardDefOf` in fall/data.ts builds the face; `fallCheck` refuses any other).
 */
export const PLAY = "play";

/** `mech.fall` on every card. `aim`: the card is aimed at a foe (any, or a kin only); its face then carries core's chosen target. */
export type FallCard = {
  readonly kind: CardKind;
  readonly faces: ByTier<FallFace>;
  readonly source?: SourceData;
  readonly aim?: "foe" | "kin";
  /** F7 `ink-line`'s other arm: the faces the card plays at under `inkLine: "lasting"` (Black Water, 14.3 F7). */
  readonly lasting?: ByTier<FallFace>;
};

// ---- a keepsake's data: a relic's `mech` (8.3) ------------------------------------------------------------------------

/**
 * What a keepsake changes, one rule each (8.3). The fall reads every one but the two the ink reads (`oldShell`,
 * `squirt`). The pool unit adds the slice's ten more as members here through the integrator.
 */
export type KeepsakeRule =
  | { readonly k: "firstDeathFeeds"; readonly n: number } // Glass Bottle
  | { readonly k: "mostHealth"; readonly n: number } // Mussel Shell
  | { readonly k: "oldShell" } // ink: a bill takes half the health
  | { readonly k: "squirt"; readonly n: number } // ink: when you ink, each kin takes n for each ink this fight
  | { readonly k: "combOfLight"; readonly n: number } // a fight starts with n in the fall for each colour among her sources
  | { readonly k: "firstStrikerThrough" } // Shark Tooth: each turn
  | { readonly k: "hollowStone"; readonly gulp: number } // every follower of hers has Gulp `gulp`
  | { readonly k: "ventMore"; readonly n: number } // Warm Stone
  | { readonly k: "shoalMore"; readonly n: number } // Lantern Shard
  | { readonly k: "blot" } // on an inked turn the hunt does not eat
  | { readonly k: "firstStrikerFight"; readonly power: number } // Bill Chip: the first striker each fight, Through and +power
  | { readonly k: "alwaysGlow" } // Scrap of Glim's light
  | PoolKeepsakeRule; // the slice's ten more (content/keepsakes.ts)
export type KeepsakeData = { readonly [FALL]: KeepsakeRule } | { readonly [INK]: KeepsakeRule };

// ---- the hunt's data: `mech.fall` on a foe and a case (10; draft-2 9.1, 9.2) ------------------------------------------

/** The story's families, by their marks (bible/story.ts `Family`). */
export type { Family };

/**
 * A foe's own: the hunter (the other player: its health is the hunt's life; `fellToWin` names it) or a kin, a creature.
 * A kin's printed `power` is what it deals on the attack and on the block alike, and its toughness is its health
 * (2026-12-21, the owner: "let's just do everything with power & toughness, full MTG!"). `stings`: any damage it deals
 * a follower kills it, on the attack and on the block. `dark`: its strike shows no number until the floor glows
 * (promise 24). `rich`: it leaves that much more when it dies.
 */
export type FallFoe = { readonly role: "hunter" | "kin"; readonly family: Family; readonly power: number; readonly stings?: true; readonly dark?: true; readonly rich?: number };

/**
 * A foe's word to the fall, in its intent: `{ op: "mech", id: "fall", ev, n }` (core MechOp; the fall's `enemyOp`).
 * `eat`: takes up to `n` from the fall in the hunt's turn; `grow`: the hunter's Grown rises by `n`; `wait`: this kin does
 * nothing in the hunt's turn, so it stands untapped in her next one and may block there. A Call is core's `summon` (at most six stand); a strike is core's
 * `attack` with its hit words (`HitFlag`).
 */
export type FoeEv = "eat" | "grow" | "wait";
export const FOE_EVS: readonly FoeEv[] = ["eat", "grow", "wait"];

/** The words on a foe's strike (core AttackOp `flags`), which the fall's `beforeBlock` reads; Twice is core's `times: 2`. */
export type HitFlag = "through" | "beckon" | "gape" | "atGlow";
export const HIT_FLAGS: readonly HitFlag[] = ["through", "beckon", "gape", "atGlow"];

/** A fight's deeds (12; LN2042): aims beside the win, each paying a little more when the fight ends. */
export type FightDeed = "together" | "untouched" | "crowd";

/** `mech.fall` on a case: the fall it opens on (the whale, 20), whether the kit stands on Maren's side, and its deeds. */
export type FallCase = { readonly fall?: number; readonly kit?: true; readonly deeds?: readonly FightDeed[] };

// ---- the fall's fight state: `enc.mech.fall` (6, 3.2) ----------------------------------------------------------------

/** One of Maren's followers on the floor. A follower is no foe: its numbers are the module's, never the chassis's. */
export type Follower = {
  /** The payload's id for it, from 1, never reused in a fight. */
  readonly id: number;
  /** The uid of its card, standing in the exhausted pile while it stands (`standing`); null for a fry or a kit piece. */
  readonly card: number | null;
  /** Its card's key, "fry", or the kit piece's key (content/keys.ts). */
  readonly kind: string;
  readonly tier: number;
  /** The order it joined in this fight: eaters eat in it, and a tie of size goes to the first. */
  readonly joined: number;
  isNew: boolean;
  /** It struck, ate or tended this turn, so it cannot guard in the hunt's turn; untapped as her next turn starts. */
  tapped: boolean;
  /** Bites eaten this fight: each +1/+1 till the fight ends (+2/+2 for a Gulp follower under the Pelican Eel). */
  bites: number;
  /** Damage on it this round; worn off as her next turn starts (promise 11). */
  damage: number;
  /** This round's +power/+toughness from cards. */
  pump: { power: number; toughness: number };
  /** Curl Up practised: it eats this much if it lives through the hunt's turn. */
  eatsIfLives: number;
};

/** A laid source. Its card stands in the exhausted pile while it is on the floor (promise 29). */
export type Source = { readonly card: number; readonly colours: readonly Colour[]; readonly laid: number; rested: boolean };

export type FallState = {
  /** The heap on the floor (4). */
  fall: number;
  followers: Follower[];
  nextId: number;
  joins: number;
  sources: Source[];
  /** Whether a source was laid this turn (one a turn, promise 1). */
  laid: boolean;
  mana: ManaPool;
  /** What her side put into the fall this turn: her dead, Tend, and cards (14.4 `put-down`); emptied at the turn's end. */
  putDown: number;
  /**
   * This round's +power/+toughness a card gave all her followers (Light Up, Out of the Cloud). It is read where a
   * number is used, so a follower that joins later in the round has it too (LN2017, promise 31); gone as her next turn
   * starts.
   */
  floorPump: { power: number; toughness: number };
  /** F7's lasting Black Water: the hunter takes this for each ink this fight, each turn she inks after a follower struck. */
  inkLine: number;
  /** Grown on each foe, by uid: what it ate this fight, and for the hunter its Grow too (14.4 `grown`). */
  grown: Record<string, number>;
  /**
   * The kin that struck or ate in the hunt's last turn, by uid: tapped, so they cannot block in her turn. They untap as
   * the hunt's next turn begins (2026-12-21, the owner: "just do it the Magic way!").
   */
  tapped: number[];
  glowing: boolean;
  glowNext: boolean;
  /** Away: the next hit that reaches her this round is stopped (Jet Away). */
  away: boolean;
  awayDraws: number;
  /** Looks at the deck this turn (Pick Through, L26). */
  looks: number;
  /** The foes standing at the fall's last member call: one gone since then died, and sinks (6.4 item 3). */
  known: number[];
  /** Her followers that died this fight (Glass Bottle reads the first). */
  deaths: number;
  /** The opening six were dealt again (promise 19). */
  dealtAgain: boolean;
  /** The draw `even` (FallTuning.draw): the deck's shuffle count when its sources were last spread; -1 before any. */
  spreadAt: number;
  /** Kit pieces waiting for a place on a full floor, in the kit's order (promise 30). */
  kitWaiting: string[];
  /**
   * The orders of the last turn's end, read in the hunt's turn that follows it: each guard stands against the strike it
   * names (`beforeBlock`), and the screen shows each follower's order (promise 10).
   */
  orders: Order[];
  /** Whether the first striker of this turn, and of this fight, has had its keepsake's gift. */
  struckThisTurn: boolean;
  struckThisFight: boolean;
  /** A hit took her health this fight (Don't get touched, 12): the ink's bill is no hit. */
  touched: boolean;
  /** Her health as the hit now landing met the guards: `afterHit` reads whether the hit took any. */
  hpAtHit: number;
  /** F1's deck foe (`foe: "rival"`, fall/rival.ts): absent under the built arm and before its first play. */
  rival?: RivalState;
};

/** F1's deck foe's cards, each the id of a play of its hunter's pattern or a source (fall/rival.ts `RIVAL_SOURCE`). */
export type RivalState = {
  /** The cards not yet drawn, sorted: no order is kept. */
  deck: string[];
  /** The hand, face up, in the order drawn. */
  hand: string[];
  /** The cards played since the deck was last filled, sorted. */
  spent: string[];
  /** The card it plays this round, still in the hand until her next turn starts; null: its smallest strike, no card. */
  playing: string | null;
  /** The turn its play was chosen on; 0 before its first. */
  turn: number;
  /** Draws so far: the counter of the next draw's roll. */
  draws: number;
  /** Sources it has laid this fight, one a turn at most: what it can pay each turn (synthesis 10). */
  laid: number;
};

/** An Unknown met: the act, the stop and the piece dealt there (mechanics/fall/gang.ts). */
export type Met = { readonly act: number; readonly stop: string; readonly piece: string };

/** A choice an Unknown's way asks next: what is given up, then what is taken (`options`: the cards offered, by id). */
export type Pending = {
  readonly act: number;
  readonly stop: string;
  readonly piece: string;
  readonly way: number;
  readonly step: "give" | "take" | "practise" | "out";
  readonly options?: readonly string[];
};

/**
 * The fall's run state: `run.mech.fall`. The kit, in the order its pieces were brought (story 7.6; promise 30); the
 * Unknowns met, and the choice one asks next (fall-run's contract change, joined by the integrator).
 */
export type FallRun = { kit: string[]; readonly met?: readonly Met[]; readonly pending?: Pending };

// ---- the ink's state: `enc.mech.ink` (5) -----------------------------------------------------------------------------

/** What the bill takes at her next turn's start: the draw, and health by core's `loseHp`, never below 1 (promise 16). */
export type Bill = { readonly draw: boolean; readonly health: number };

export type InkState = {
  /** Inks this fight (the count 14.4 `inks`; also the Inked status's stacks on Maren). */
  inks: number;
  /** This round is inked: strikes that reach her in the hunt's turn are halved. */
  inked: boolean;
  /** The bill owed, landed as her next turn starts. */
  owed: Bill | null;
};

// ---- the end of the turn: the payload (6, "The payload") -----------------------------------------------------------

/** A follower's order: strike, guard (one shown strike), eat, tend, wait. A follower not named waits. */
export type OrderKind = "s" | "g" | "e" | "t" | "w";
export const ORDER_KINDS: readonly OrderKind[] = ["s", "g", "e", "t", "w"];
/** A shown strike a guard is set against: the hunter's (`h`) or a kin's, by its uid. */
export type StrikeRef = "h" | number;
export type Order = { readonly follower: number; readonly kind: OrderKind; readonly guards?: StrikeRef };

/**
 * Why a kin blocks a striker, in the order it looks for a block (round.ts `blocksNow`): it `kills` the striker and lives;
 * it `lives` through the strike; it `trades`, both dying; or it `saves` the hunter from strikes that would fell it.
 */
export type BlockWhy = "kills" | "lives" | "trades" | "saves";
/** A kin's block (promise 9): the kin, by its uid, stands before the striker, by its follower id, and why. */
export type KinBlock = { readonly kin: number; readonly striker: number; readonly why: BlockWhy };

/** `<id>:<s|g|e|t|w>[><strike>]` joined by commas, then `;ink` and `;spend:<uid>.<uid>`, in that order. */
export type FallPayload = { readonly orders: readonly Order[]; readonly ink: boolean; readonly spend: readonly number[] };

/** The payload as a string, in the one order `parsePayload` reads: orders by follower id, then the flags. */
export function payloadText(p: FallPayload): string {
  const orders = [...p.orders]
    .sort((a, b) => a.follower - b.follower)
    .map((o) => `${o.follower}:${o.kind}${o.kind === "g" && o.guards !== undefined ? `>${o.guards}` : ""}`)
    .join(",");
  return `${orders}${p.ink ? ";ink" : ""}${p.spend.length > 0 ? `;spend:${p.spend.join(".")}` : ""}`;
}

/** The payload a string names, or why it names none (in words the text game can show). Order of the parts is free. */
export function parsePayload(s: string): FallPayload | { readonly refused: string } {
  const [head = "", ...flags] = s.trim().split(";");
  const orders: Order[] = [];
  for (const part of head.split(",").map((x) => x.trim()).filter((x) => x !== "")) {
    const m = /^(\d+):([sgetw])(?:>(h|\d+))?$/.exec(part);
    if (m === null) return { refused: `"${part}" is not an order: a follower's number, a colon, and s, g, e, t or w` };
    const kind = m[2] as OrderKind;
    if (m[3] !== undefined && kind !== "g") return { refused: `"${part}": only a guard names a strike` };
    const guards: StrikeRef | undefined = m[3] === undefined ? undefined : m[3] === "h" ? "h" : Number(m[3]);
    if (orders.some((o) => o.follower === Number(m[1]))) return { refused: `follower ${m[1]} has two orders` };
    orders.push(guards === undefined ? { follower: Number(m[1]), kind } : { follower: Number(m[1]), kind, guards });
  }
  let ink = false;
  let spend: number[] = [];
  for (const f of flags.map((x) => x.trim()).filter((x) => x !== "")) {
    if (f === "ink") ink = true;
    else if (f.startsWith("spend:")) spend = f.slice(6).split(".").filter((x) => x !== "").map(Number);
    else return { refused: `"${f}" is not ink or spend` };
  }
  if (spend.some((n) => !Number.isInteger(n) || n < 0)) return { refused: "spend names cards by their numbers" };
  return { orders, ink, spend };
}

// ---- events (emitMech's `ev`; `tell` words each) -------------------------------------------------------------------

/** The fall's public events of a turn end, in the round's order (3.2 step 6), and of a play. The ink hears them. */
export const FALL_EV = {
  spend: "spend", // a card spent at the hand's limit (6.0); n: the card's uid
  eat: "eat", // a follower eats; n: bites; about.block: its id
  gulp: "gulp", // a follower gulps: a Gulp follower as it strikes, or by a card; n: bites
  block: "block", // a kin blocks a striker; n: the striker's id
  strike: "strike", // a striker wounds the hunter; n: damage
  sink: "sink", // a death sinks; n: food put in
  tend: "tend", // n: food put in
  vent: "vent", // n: food vented
  guard: "guard", // a guard meets a strike in the hunt's turn; n: damage taken
  huntEats: "hunt-eats", // the hunt eats; n: bites; about.foe
  stays: "stays", // a kin waits, untapped; about.foe
  late: "late", // a fight that runs long: the hunter Grows; n: by how much; about.foe
  join: "join", // a follower joins; n: its id
  flee: "flee", // the kin flee as the hunter falls; n: how many
  dealt: "dealt", // the opening six dealt again
  look: "look", // a look at the deck; n: cards looked at
  pick: "pick", // the draw `pick`: she takes one of the top cards; n: cards shown; about.card: the card taken
} as const;
export type FallEv = (typeof FALL_EV)[keyof typeof FALL_EV];

/** The ink's public events. */
export const INK_EV = {
  ink: "ink", // she inks; n: the ink's number this fight
  given: "given", // the first ink of a fight, given; n: 1
  bill: "bill", // the bill lands; n: its health
  halved: "halved", // a strike halved; n: what it took off
  squirt: "squirt", // Squirt; n: damage to each kin
} as const;
export type InkEv = (typeof INK_EV)[keyof typeof INK_EV];

// ---- what `scales` says (14.6; `mechanic.scales-said` reads them against `plan.scalesSaid`) -----------------------

/** The counts the fall's `scales` names, in its words. A card whose words say a count states it, and states no other. */
export const SCALE_COUNTS = {
  fall: "the fall",
  food: "food taken from the fall",
  putDown: "put down by you this turn",
  gulpBites: "bites your Gulp followers eat",
  shoalStriking: "Shoal followers striking",
  shoal: "Shoal followers",
  inks: "inks this fight",
} as const;
export type ScaleCount = (typeof SCALE_COUNTS)[keyof typeof SCALE_COUNTS];

// ---- tuning: `content.tuning.mech.fall` and `.ink` (sections 3, 4, 5, 11; forks of 14.3) -----------------------------

/**
 * The fall's numbers and switches. Every fork's built arm is the default (14.3: "T4 builds each fork's first arm as the
 * default and the other arm behind a tuning switch"); a fork's arm sets a value by path (`tuning.mech.fall.<key>`).
 */
export type FallTuning = {
  /** Followers a side (3.2 step 4; LN2083). */
  readonly floor: number;
  /** The hand (3.2 step 6; promise 3): its limit, from Act `lateAct` its late limit; the opening hand. */
  readonly hand: { readonly limit: number; readonly late: number; readonly lateAct: number; readonly opening: number };
  /** Eating takes up to this much (4). */
  readonly eat: number;
  /** A death leaves its printed toughness, at most this much (4). */
  readonly deathMost: number;
  /** F6 `vent-pay`: the hunter takes this for each food vented (4; LN2075). */
  readonly vent: number;
  /** F4 `hunter-feed`: a hunter's bite grows its strikes 1 (`grows`), or heals it `heal` (draft-2's arm). */
  readonly hunterFeed: { readonly form: "grows" | "heals"; readonly heal: number };
  /**
   * A fight that runs long (the owner, 2026-12-21: "Maybe after N turns fish start scaling?"): from her turn `from`, the
   * hunter Grows `grow` as each of her turns starts, shown in its Grown and in every strike it shows; null, none.
   */
  readonly late: { readonly from: number; readonly grow: number } | null;
  /** F5 `eel`: the Pelican Eel's form (8.1): `gulp` (built), `doubled` (round 1's), `grows` (+1/+1 a food put down). */
  readonly eel: "gulp" | "doubled" | "grows";
  /** F7 `ink-line`: Black Water's form: `oneShot` (built) or `lasting` (each inked turn, only while a follower struck). */
  readonly inkLine: "oneShot" | "lasting";
  /** F8 `colours` and F12 `shop-lean`: the lean's weights (11.3), each never 0; the shop's card of a missing colour. */
  readonly lean: { readonly reward: readonly [number, number, number]; readonly shop: readonly [number, number, number]; readonly missing: boolean };
  /** F8 `colours`: the scalers' pips of their own colour (two, or one). */
  readonly scalerPips: 2 | 1;
  /**
   * F9 `stacking`: the looks in the pool: all three, or Whisk's alone. The probes' look decks read it (players/forks.ts);
   * the `whisk` arm also sets Feather Star's and Pick Through's rarity to `special` (bible/forks.json), so no offer deals
   * them in a whole run.
   */
  readonly stacking: "three" | "whisk";
  /** F10 `practice`: a practised card's form: its clause (11.6), or one number raised. */
  readonly practice: "forms" | "numbers";
  /** F11 `opening`: six cards and a draw on turn one; seven and a limit of seven; or no draw on turn one. */
  readonly opening: "six" | "seven" | "noDraw";
  /**
   * F15 `draw` (2026-12-21, the owner: a large opening and a one-card draw favour tiny decks; screw and flood are no
   * fun; "fixing the player's draw, and 'mulliganing' for them", or "show them the next 3 cards and then let them pick
   * one"): how her deck deals. `form`: `redeal` (an opening with no source or only sources dealt again once; the draw
   * as dealt), `even` (every shuffle spreads her sources evenly through the deck, so they come at a steady pace), `sure`
   * (turn one's hand holds `sources[0]` to `sources[1]` sources, and no later turn starts without a source to lay or a
   * card to play while the deck holds one), or `pick` (each turn's draw shows the top `shown` and she takes one; the
   * others go to the bottom). `perTurn`: the cards a turn's draw brings under every form but `pick`; `hand.opening` is
   * the opening's size, before turn one's own draw. `most`: the most sources the button asks for (under `sure` a source
   * comes every turn while the deck holds one, so a deck wants as many as it has turns to lay them, whatever its size).
   */
  readonly draw: { readonly form: DrawForm; readonly perTurn: number; readonly shown: number; readonly sources: readonly [number, number]; readonly most: number };
  /** F14 `keeps-place`: Lantern Shard as written (`cost`), or off (`free`). */
  readonly keepsPlace: "cost" | "free";
  /** F1 `foe`: the hunt with shown intents, or the deck foe with a public hand and sources of its own (10; LN2081: its strikes grow with what it eats, never a turn count). */
  readonly foe: "hunt" | "rival";
  /** Catch a fight pays, flat until the trunk's ranges land (LN2068a): plain, hard, boss. */
  readonly catch: { readonly normal: number; readonly elite: number; readonly boss: number };
  /** What a deed done pays in catch (12). */
  readonly deedPays: number;
  /** The Unknowns' amounts (story 7.5: "amounts are the tuning's"); the cleaners' price is the shop's common card. */
  readonly unknown: UnknownAmounts;
};

/** F15's forms (FallTuning.draw). */
export type DrawForm = "redeal" | "even" | "sure" | "pick";
export const DRAW_FORMS: readonly DrawForm[] = ["redeal", "even", "sure", "pick"];

/** A little and some health, a little and some catch, and a little healing, as an Unknown's way costs or gives them. */
export type UnknownAmounts = { readonly littleHealth: number; readonly someHealth: number; readonly littleCatch: number; readonly someCatch: number; readonly littleHeal: number };

/** The ink's numbers (5) and F2 `ink-bill`'s switches. */
export type InkTuning = {
  /**
   * `drawAndHealth` (built): the draw, and `step` x (n - 1) health; `draw`: the draw alone; `health`: `step` a step, no
   * draw; `alternate`: the draw on the first ink of a fight, the third, the fifth, and nothing on the others; `rising`:
   * `step` x (n - 1) health and no draw, so the first ink of a fight costs nothing.
   */
  readonly bill: "drawAndHealth" | "draw" | "health" | "alternate" | "rising";
  readonly step: number;
  /** The first ink of each fight `given` (built), `chosen`, or `free`: chosen, and it bills nothing. */
  readonly first: "given" | "chosen" | "free";
  /**
   * What an ink does to the hunt's turn after it (the owner, 2026-12-21: "halving incoming damage to all of your units
   * or stopping it entirely"): `me`, what reaches Maren is halved (built); `all`, the hunt's strikes are halved, on her
   * and on her followers; `stop`, the hunt's strikes deal nothing; `firstStops`, the first ink of a fight stops them and
   * every later one halves them, as `all`.
   */
  readonly form: "me" | "all" | "stop" | "firstStops";
};

/** The content's tuning with the modules' own, which the pack states in full. */
export type PelagicTuning = Tuning & { readonly mech: { readonly [FALL]: FallTuning; readonly [INK]: InkTuning } };

// Every state the save holds is plain JSON (core Json); the compiler holds each here.
type IsJson<T> = T extends Json ? true : false;
const jsonHeld: [IsJson<FallState>, IsJson<FallRun>, IsJson<InkState>, IsJson<FallCard>, IsJson<FallFoe>, IsJson<FallCase>] = [true, true, true, true, true, true];
void jsonHeld;
