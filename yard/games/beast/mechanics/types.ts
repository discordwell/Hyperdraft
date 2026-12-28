// The cage's shapes, shared by the T4 units (the T4 architect, round 2, 2026-12-13). `cage` is the defining module and
// `dare` the risk module (docs/yard/beast/mechanic/synthesis.md, round 5: sections 2, 3, 6, 8.5, 9, 13 and 20; the
// contract is docs/yard/harness/X4-contract.md, HR-A's members included). Section numbers below are the synthesis's. It
// replaces round 1's pen, which stays under the tag beast-v0.5 (LN186).
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.cage`, `enc.mech.dare`, `run.mech.cage` and
// `run.mech.dare`. Hooks mutate the state they are given, so a field is not readonly where a hook changes it. An
// enemy's uid is a number in the state (JSON has no brand); a record keyed by a thing is keyed by its uid as text.
//
// Nerve is the chassis's health under the game's word (13.1): a thing's nerve is its max health and the nerve it has left
// is its health. Every Fright is the cage's own event, lowering health through core's `loseHp` with the card as its
// source (LN36, LN115); health stops at 0, so what runs past the nerve is the cage's own count, panic (`CageState.panic`).
//
// Where a rule needs content data, the data is a module's `mech` entry on a content definition (core's MechData):
// `mech.cage` on a card, an enemy and a case, `mech.dare` on a card. Each module parses it at the boundary
// (`cage/data.ts`, `dare/index.ts`) and its `check` reports what does not parse. A card's act is its faces' operations:
// core's `block` and `topdeck`, and `{ op: "mech", id: "cage" | "dare", ev, n, target? }` for everything a module does.
//
// Keys keep no word of the title (LN12; test/story.test.ts): no "everybody", no "back".
//
// A3 r1's contract (2026-12-17; the run's results/A3/r1/p1/contract.md) widened these shapes to the pool A3's synthesis
// decided (results/A3/r1/p0/synthesis.md, as its fixer amended it): the six routes and their roles, the pool's new card
// words by the family whose file builds each (`POOL_WORDS`, `cage/ops/<family>.ts`), the new counts a card grows with,
// the families' fight state (`CageState.fam`), the port's new verbs, every trophy key, and the powers and this turn's
// switches as counts (B2 to B5; the fixer's F4). This file is the contract's: no part writes it. A part that needs a
// shape here says so in its report, and the integrator changes it.

import type { CardUid, EncSim, EnemyUid, Json, Tuning } from "../../../packages/core/src/index.ts";
import type { AimsState } from "./cage/ops/aims.ts";
import type { PicksState } from "./cage/ops/picks.ts";
import type { BuildState } from "./cage/ops/build.ts";
import type { CleanState } from "./cage/ops/clean.ts";
import type { CrowdState } from "./cage/ops/crowd.ts";
import type { DreadState } from "./cage/ops/dread.ts";
import type { GiveawayState } from "./cage/ops/giveaway.ts";
import type { TurnState } from "./cage/ops/turn.ts";
import type { MarksState } from "./cage/ops/marks.ts";
import type { ShowState } from "./cage/ops/show.ts";
import type { VolumeState } from "./cage/ops/volume.ts";
import type { PlainState } from "./cage/plain.ts";
import type { TrophyState } from "./cage/trophies.ts";
import type { DaresCageState } from "./dare/cage-side.ts";
import type { VideoFight, VideoRun } from "./cage/videos.ts";

/** The modules' ids, as the plan names them. */
export const CAGE = "cage";
export const DARE = "dare";

// ---- a thing: `mech.cage` on an enemy definition (2.1, 10, 12.4) ---------------------------------------------------

/** A thing's class: how hard it is to hold, never how hard it hits (story 12). */
export type ThingClass = "safe" | "euclid" | "keter";
export const CLASSES: readonly ThingClass[] = ["safe", "euclid", "keter"];

/**
 * A thing's cage data. Its nerve is the enemy's `hp`. `push`: what it pushes the bars with once in the cage, before
 * panic (2.1; a draft third of its nerve, scaled by `CageTuning.pushBps`). `hides`: its intent is hidden until a card
 * is aimed at it this fight (10). `counts`: a boss that counts (12.4): each move he makes or loses, every hit after it
 * lands this much harder. The cage writes the count, at each turn's start, for every move of the turn before, a move a
 * prize took included (LN249: the writer is the cage, because core's `hesitate` skips the whole move and any count
 * operation in it).
 */
export type ThingData = {
  readonly push: number;
  readonly cls: ThingClass;
  readonly hides?: true;
  readonly counts?: number;
  /**
   * A4 r3 (the act-three author, 2026-12-21; LN699, LN711): a figure of the front gate's scripted fight that is no thing
   * of it (the door of SCP-3125's room, the terminal, the portal). The cage never reads it (port.ts `things`): no noise
   * lands on it, no card aimed at it does anything, it never runs in, and it is never shut in. It stands on the board so
   * the room is not cleared while the script plays, and leaves as the script says (gate.ts).
   */
  readonly aside?: true;
  /**
   * A4 r3 (the integrator, 2026-12-21; LN698, LN701, LN741): the antimemetic field, one rule with two strengths. While the
   * thing is on the board (loose or in the open cage, not yet shut in), every `field`-th card he plays in a turn discards
   * one card from his hand at random, after the card is done (cage/field.ts). SCP-3125 in its first fight: 1, every card.
   * The Grey Man: 2, every second card. In its second the field is the room's (`WholeGate.takes`).
   */
  readonly field?: number;
  /** 2026-12-22: the Block each card its `field` takes from his hand is worth to him (cage/field.ts). */
  readonly fieldBlock?: number;
  /**
   * The Hard tuning (2026-12-22): what it lets in is part of it ("all are one in me", LN696). While it is loose, each
   * other thing a door shuts on frightens it this much (rules.ts `door`), never the last point of its nerve: a thing
   * runs in on his noise, never between his turns (promise 3). The Doorman Unlocked.
   */
  readonly allOne?: number;
  /** 2026-12-22: it has a corridor in its coat, and each open door of it that it reaches through makes its hits this much harder than the one before did (cage/ring.ts). The Doorman Unlocked. */
  readonly ring?: number;
  /** It checks his bag as it comes in (cage/bag.ts): each card of the deck past this many makes every hit of it 1 harder. */
  readonly bag?: number;
  /**
   * Each burst lets it out with half as much nerve left as the burst before (tuning.ts `burstFright`), so no deck goes
   * round with it (2026-12-22). Both the Doorman's forms.
   */
  readonly wanes?: true;
  /** 2026-12-28: a boss whose name goes dark at another share of what he can take than the rule's (`CageTuning.offAir`), in basis points; 0: he has no name over the door (cage/off-air.ts). */
  readonly offAir?: number;
};


/**
 * The run's last fights (A4 r3, the act-three author, 2026-12-21; LN696, LN697, LN699, LN711, LN723), three fights of their
 * own since 2026-12-25, as asked (BRIEF 5.168); their rules are in cage/gate.ts. Things and flags by their ids.
 *
 * `doorman`, the Front Gate: his second form (`risen`, in when his first is shut in), what comes in with it (`with`), how
 * much harder each hit of his second form is on Hard where that is not the room's (`blow`; `CaseData.blow`), which of the
 * three ways he fights it is (`comes`, 2026-12-24; content/act3/ways.ts). Won, he is asked whether he goes on to the next
 * (core `CaseDef.leadsOn`; 2026-12-25, as asked, BRIEF 5.169).
 *
 * `part`, SCP-3125: what the room holds is one limb of it, with its field; shut in, it leads on to the next.
 *
 * `whole`, SCP-3125 again: the gap it comes through (`portal`), Ruth at the terminal (`terminal`), a limb of it (`limb`) and
 * the nerve of each that comes, first to last, by difficulty (`nerves`); its field, which is the room's and on nobody who
 * stands in it: the cards it takes for each he plays (`takes`) and the Block each is worth to him (`block`); and the run
 * flags the script sets: `won` as it is survived (the ending reads it) and `kept` where a limb is in a cell.
 */
export type GateWay = "queue" | "chains" | "fire";
export const GATE_WAYS: readonly GateWay[] = ["queue", "chains", "fire"];
/** `out`: the flag set as he is shut in for good, where something the run walked past was not shut in with him. */
export type DoormanGate = { readonly fight: "doorman"; readonly comes: GateWay; readonly risen: string; readonly with?: string; readonly blow?: number; readonly out: string };
export type PartGate = { readonly fight: "part"; readonly part: string };
export type WholeGate = {
  readonly fight: "whole";
  readonly nerves: { readonly regular: readonly number[]; readonly hard: readonly number[] };
  readonly terminal: string;
  readonly portal: string;
  readonly limb: string;
  readonly takes: number;
  readonly block: number;
  readonly won: string;
  readonly kept: string;
};
export type GateData = DoormanGate | PartGate | WholeGate;

/**
 * Where one of the last fights stands (cage/gate.ts). The Doorman's: `one` he alone; `two` his second form.
 * SCP-3125's first: `part`. Its second: `script`, and `done` once that is over. `since`: the fight's turn the stage began on (a stage that begins at a turn's end shows from
 * the turn after); the script's is one before the fight's first, which is its T2, so its turn is the fight's less this.
 * `hits`: his second form hits this turn, so what he let in waits its turn (gate.ts `takeTurns`). `ring`: the doors open in the
 * Doorman's coat and how many of them he has reached through (cage/ring.ts), kept as he comes back unlocked; absent with none.
 */
export type GateStage = "one" | "two" | "part" | "script" | "done";
export type GateState = { stage: GateStage; since: number; hits?: true; /** The cards SCP-3125's field has taken from his hand in its first fight, by uid (field.ts). */ taken?: number[]; ring?: { readonly hung: number; readonly turned: number } };

/**
 * A case's cage data (10, 12.4): `hides`, the enemy ids in its room that hide there (a thing hides where its own data
 * says so or where its case lists it: the coat rack's chair among the coats; content/fights.ts); `calls`, the things
 * its boss can call in (`CageEnemyEv` `call`, n the index of this list), each at most once a fight, so the things a
 * fight writes are counted from its start and `progress` never falls at a call (promise 23).
 *
 * `queue` (A4, the act-three author, 2026-12-19; story 6.2, synthesis 12.4): the room is the front gate, where every Hard
 * room the run walked past sends its thing. As the fight starts the cage reads the run's walked-past flags (content
 * `MapRules.passed`), the last set first, and each flag's room's first thing waits its turn at the gate, at its own
 * act's size (`CageState.waiting`). The gate's After you (`open`, the Doorman's second form's) lets the next one
 * through, and a cleared room brings the rest (`cleared`), so every one is fought and none is lost. The room's `calls`
 * stand at the end of the line. Each is `written` from the start. `waited` (the Hard tuning, 2026-12-22): the percent of
 * its nerve a thing the run walked past has lost by the time it comes in, for having waited (index.ts `letThrough`).
 *
 * `again` (2026-12-22): its calls bring one in every time they are made, and may never be: by SCP-914's rule he brings the
 * copy or he doesn't. None is counted among the fight's things until it is in.
 *
 * `plain` (2026-12-22): the enemy ids of its room that ask no question of their own there (cage/foes): O5's guards bring
 * no net.
 *
 * `oneHand` (2026-12-22): the room is one hand long and pays by rungs (cage/one-hand.ts).
 * `blow` (2026-12-23): how much harder each move that hits him hits in it on Hard from turn three on, and half as much on turn two (a boss: all of it from there), shared out over its hits.
 * `push` (2026-12-24): how much harder each thing in it pushes the bars on Hard, where that is not what its act adds.
 * `slips` (2026-12-23): the enemy ids that slip a door in it (cage/foes/scp_1048.ts): where it stands in a room that isn't its own.
 * `sizes` (2026-12-25): who in it is not as big as its kind, by enemy id.
 */
export type CaseData = { readonly oneHand?: OneHand; readonly plain?: readonly string[]; readonly slips?: readonly string[]; readonly blow?: number; readonly push?: number; readonly sizes?: Readonly<Record<string, RoomSize>>; readonly hides?: readonly string[]; readonly calls?: readonly string[]; readonly again?: true; readonly queue?: true; readonly waited?: number; readonly step?: CageStep; readonly gate?: GateData };

/**
 * How big a thing is in a room where it is not its kind's size (content/sizes.ts): its nerve, and Hard's in place of it; its
 * push; and how much harder each move of its hits, shared out over its hits, or softer where it is below 0. `asIs`: Hard
 * makes it push and hit no harder there. What it leaves out is its kind's.
 */
export type RoomSize = { readonly nerve?: number; readonly hard?: number; readonly push?: number; readonly blow?: number; readonly asIs?: true };

/** What a rung of a one-hand room pays: prize money, Ruth reading a page (a card made better), a card out of the deck, one of so many trophies, shown as he walks in, or a second one of the last card he played there. */
export type RungPay = { readonly pays: "money"; readonly n: number } | { readonly pays: "page" } | { readonly pays: "off" } | { readonly pays: "trophy"; readonly of: number } | { readonly pays: "copy" };
/** A rung of a one-hand room: reached by so many shut in, by shutting in the thing of this enemy id, or by one door that shuts on so much push; and what it pays. */
export type Rung = { readonly at: number | string | { readonly push: number }; readonly pays: RungPay };
/** A room one hand long (cage/one-hand.ts): how many of its things, the first of them, are in the cage as he walks in; the bars that stand there, over the push of those; and its rungs, all asking how many, all asking which, or all asking how much push. `dreams`: the first of those asleep has a bad dream, and so much of its nerve is gone already. */
export type OneHand = { readonly bars: number; readonly inside?: number; readonly dreams?: number; readonly rungs: readonly Rung[] };

/**
 * A room's optional step as the cage judges it (A4 r1, the fixer, 2026-12-19; ask
 * A1-optional-steps): its name and what to do, as the fight's page says them, what the fight must show for it, and what it pays.
 * The acts write it from their steps (content/act{1,2,3}/steps.ts), each thing named by its enemy id. None is handed
 * over for nothing (LN325): each is a harder way to win its fight, or one of two, taken in place of the room's prize money.
 *
 * `first`: the fight's first cell holds this kind and no thing of another kind, so it is shut in before any other ("Shut
 * the chair in before either moth": a moth in the chair's cell is not after it). `last`: the fight's last cell holds this
 * kind, so nothing is shut in after it. `clean`: no thing got out of the cage all fight. `one-cell`: every thing of the
 * fight behind one door. `or-prize`: as the fight is won, the step's pay is offered in place of the prize money its cells
 * paid, on the reward page.
 */
export type StepJudge =
  | { readonly judge: "first"; readonly thing: string }
  | { readonly judge: "last"; readonly thing: string }
  | { readonly judge: "clean" }
  | { readonly judge: "one-cell" }
  | { readonly judge: "or-prize" };
export const STEP_JUDGES: readonly StepJudge["judge"][] = ["first", "last", "clean", "one-cell", "or-prize"];

/**
 * What a step pays (B5.14-optional-list; synthesis 12): a little healing, a little prize money, a second card of those the fight gives, or a
 * tip, which names one Fight on the plan ahead before it is entered, and pays one more card where no such room is left.
 */
export type StepPay = "heal" | "gold" | "card" | "tip";
export const STEP_PAYS: readonly StepPay[] = ["heal", "gold", "card", "tip"];

export type CageStep = { readonly name: string; readonly does: string; readonly judge: StepJudge; readonly pays: StepPay };

/**
 * A step taken in place of the prize money, on offer while the reward page of the fight that paid it stands (`or-prize`):
 * the case, the plan's stop it was fought on, and the prize money the fight paid, which taking the step gives back.
 */
export type StepOwed = { readonly case: string; readonly stop: string | null; readonly prize: number };

// ---- a card: its faces' operations, and `mech.cage` on its definition (section 4) ----------------------------------

/**
 * The pool's six routes (A3 r1 synthesis 8.1; the plan's archetypes): a route card's `mech.cage.route`. Each is a
 * scaler on a count the player arranges: the Show Hype, the Volume the turn's Loud, the Dread Creeped Out, the Crowd heads
 * in the cage and the run-in chain, the Build your bars banked by its keepers, the Giveaway cards used up this fight.
 * The probe's two were the Show and the Volume (the forks' decks, players/decks.ts, read those two alone).
 */
export type Route = "show" | "volume" | "dread" | "crowd" | "build" | "giveaway";
export const ROUTES: readonly Route[] = ["show", "volume", "dread", "crowd", "build", "giveaway"];

/**
 * A route card's part in its route (A3 r1 fixer F2): a `maker` raises the count; a `reader` pays from it and leaves it
 * standing, and does something at no count beyond its Loud (its floor, in its own coin; promise 17); a `converter`
 * spends what it reads; a `multiplier` grows the count in place.
 */
export type RouteRole = "maker" | "reader" | "converter" | "multiplier";
export const ROUTE_ROLES: readonly RouteRole[] = ["maker", "reader", "converter", "multiplier"];

/**
 * A card's group, its archetype tag (A3 r1 synthesis 5): the starter, the plain finds, the marks, the cage's own, the six
 * routes, the dares and the variety card. `scare`, `prize` and `example` are the probe's groups, which the pool's parts
 * retag; the integrator takes them out once no card carries them.
 */
export type CardGroup =
  | "starter" | "plain" | "marks" | "cage" | "show" | "volume" | "dread" | "crowd" | "build" | "giveaway" | "dare" | "variety"
  | "scare" | "prize" | "example";
export const CARD_GROUPS: readonly CardGroup[] = [
  "starter", "plain", "marks", "cage", "show", "volume", "dread", "crowd", "build", "giveaway", "dare", "variety",
  "scare", "prize", "example",
];

/**
 * A card's cage data on its definition. Every card of the game carries it, so the cage words every card (`cardText`)
 * and every screen reads its Loud from one place. `loud` repeats the `n` of the card's last operation, the cage's
 * `loud`, at each face (`cage.check` holds that the two agree). `route` and `role` are set on a route's card only.
 * `power`: the card is used up when played and its act lasts the fight (Scaffolding, Everybody Back In, The Crowd Goes
 * Wild, Make Some Noise!). A card used up carries core's `exhaust` keyword; a kept card core's `kept` (2.2).
 */
export type CardData = {
  readonly group: CardGroup;
  readonly route?: Route;
  readonly role?: RouteRole;
  readonly loud: { readonly base: number; readonly upgraded: number };
  readonly power?: true;
};

/**
 * A card's words to the cage (13.1, "a card's word to it"): the `ev` of `{ op: "mech", id: "cage", ev, n, target? }`.
 * Every card's last operation is `loud` (n its Loud number, 0 for a quiet card): the card's noise lands there, and the
 * run-in runs there (2.4: after the card's act, every loose thing at its nerve runs in, Everybody Back In's Fright
 * with it, until no one else runs). Every other operation comes before it.
 *
 * Aimed (target chosen; `AIMED_EVS`), each on the card's one target:
 * - `aimed` (n 0): leads every aimed card. Finds a hider (promise 15); with Star Power down this turn, frightens the
 *   target by his Hype (promise 16); under fork hype-rule's arm `aimed`, every aimed card does.
 * - `scare`: frighten it n. `spook` (n 0 or 1: one more Jumpy on it, 2: two; every Loud number lands on it once more
 *   for each; B7). `star` (n 0): one more Starstruck on it (core status: its hits softer until it is caged; B6). `prize` (n 0): it holds a prize (core `hesitate`: it loses
 *   its next move).
 * - `scareByHype`: frighten it n for each Hype (Worth the Hype's reader; its floor is a `scare` before it).
 * - `scareByPush`: frighten it n percent of what everything else here pushes with, loose and in the cage (Peer Pressure).
 * - `scareByStatuses`: frighten it n for each kind of mark on it (rules.ts `statusNames`).
 * - `doubleFright`: its Fright doubles (n 0; Double Take).
 * - `louder`: for the rest of this turn it alone hears the noise of his cards, n times more (2026-12-24; Louder!; copies
 *   on one thing add, with `amp` too, B3; `CageState.ear`).
 *
 * Not aimed:
 * - `loud`: the card's Loud number, last (2.3). `scareLoose`: frighten every loose thing n (Bump in the Night;
 *   Echo's floor). `bars`: put up n bars. `hype`: Hype +n. `draw`: draw n (every draw a card makes is the cage's, so
 *   it counts them for Extra! Extra!). `calm` (n percent, the share of its panic each thing in the cage keeps, rounded
 *   down): 0 takes it all, so each falls back to its nerve (every found calm); 50 is Duck's calm, halfway.
 * - What a calm pays (2026-12-21), counted by the panic the card's own calm takes off and paid as the card is done, so a
 *   calm that lands after the run-in (`calmAfter`) pays for all of it: `barsByCalm` (n percent of it as bars, rounded
 *   down), `drawByCalm` (a card for every n of it). Each is worth under a bar a point, so a thing broken with no panic
 *   costs less than one frightened too far and calmed.
 * - Powers, each used up and down for the fight, every copy adding (F4): `scaffold` (n 0: a shut door takes only the
 *   bars it needs, and each copy past the first puts up bars as it shuts; B5), `echo` (n percent: each thing that runs
 *   in frightens every loose thing by n percent of its own nerve, 33 a third exactly; Everybody Back In 33, B12), `wild`
 *   (n: Hype +n for each thing a door shuts on; The Crowd Goes Wild), `amp` (every Loud number of 3 or more, or of
 *   n or more where n is above 0, counts once more for each copy; Make Some Noise!, B2).
 * - For this turn: `megaphone` (n 0; promise 16).
 * - Readers of Hype: `cooldown` (spend all Hype: n Block for each),
 *   `doubleHype` (n 0; Go Viral).
 * - Reader of this turn's Loud (8.2): `scareByNoise` (every loose thing n for each point; Echo).
 * - Readers of the bars: `double` (n 0: double them; Double Up), `rattle` (take every bar down; every loose thing n
 *   percent of them; Rattle the Bars 50), `blockByBars` (a Block for every n bars up, which stay up;
 *   Behind the Bars).
 * - Readers of the cage's crowd: `barsByPush` (n percent of the push in the cage as bars; Squeeze In 100),
 *   `drawByHeads` (n cards for each thing in the cage; Head Count), `barsByClasses` (n bars for each different class in
 *   the cage; Mixed Company).
 * - Cash-ins the module aims (13.5, G2: no card is refused by its target): `runNow` (of the loose things at half
 *   their nerve or more, the one with the most nerve, the first on the board on a tie, runs in now, with no panic; n 2:
 *   the two with the most; Last One In),
 *   `shutNow` (n 0: the door shuts now if the bars hold, a cell as at the turn's end, and a new cage stands; on an
 *   empty cage or short bars nothing shuts and no dare is judged; Slam the Door), `lockOne` (n 0: the thing in the cage
 *   that pushes hardest, the first in on a tie, is shut in a cell of its own with a hundred days on its door, whatever
 *   the bars, and the bars stay standing (LN249); A Hundred Days).
 * - `dared` (n 0): one more dare taken this fight, told by the dare card's own operation, so the cage counts it for
 *   Crowd Pleaser without hearing the dare (6, 13.3).
 */
export type BuiltCardEv =
  | "aimed" | "scare" | "spook" | "star" | "prize" | "scareByHype" | "scareByPush" | "scareByStatuses" | "doubleFright"
  | "loud" | "scareLoose" | "bars" | "hype" | "draw" | "calm" | "barsByCalm" | "drawByCalm"
  | "scaffold" | "echo" | "wild" | "amp" | "megaphone" | "louder"
  | "cooldown" | "doubleHype"
  | "scareByNoise"
  | "double" | "rattle" | "blockByBars"
  | "barsByPush" | "drawByHeads" | "barsByClasses"
  | "runNow" | "shutNow" | "lockOne" | "dared";
/** The probe's words, which rules.ts, words.ts and value.ts say case by case (the part P-rules'). */
const BUILT_CARD_EVS: readonly BuiltCardEv[] = [
  "aimed", "scare", "spook", "star", "prize", "scareByHype", "scareByPush", "scareByStatuses", "doubleFright",
  "loud", "scareLoose", "bars", "hype", "draw", "calm", "barsByCalm", "drawByCalm",
  "scaffold", "echo", "wild", "amp", "megaphone", "louder",
  "cooldown", "doubleHype",
  "scareByNoise",
  "double", "rattle", "blockByBars",
  "barsByPush", "drawByHeads", "barsByClasses",
  "runNow", "shutNow", "lockOne", "dared",
];

/**
 * The pool's new card words (A3 r1 synthesis 12.2 and 9, as its fixer amended them), by the family whose file builds
 * each word's act, words, worth and what it grows with (`cage/ops/<family>.ts`; ops/family.ts). A word on a card of
 * another part (Ringing Ears' `creepLooseByNoise` on a Volume card, Winner Takes All's `creepLoose` on a dare) is still
 * its family's. Until its part builds it, a word parses and is checked like any other, and playing it throws "not built".
 *
 * - marks: Jittery (`jitter` n on it, `jitterLoose` n on whatever is loose, this fight: each card aimed at it frightens it n more,
 *   once a card), Starstruck (`scareByStar` n for each Starstruck on it; `unstar` takes it off), Cornered
 *   and the count (`uncount` takes off its Cornered, its escapes and its whole count), `hushNext` (the
 *   next n cards this turn land Loud 0), `drawMore` (power: n more cards after each turn's deal).
 * - show: On Camera (`onCamera` on it, `onCameraLoose` on every loose thing: each card whose Fright or Loud reaches it
 *   gives Hype; `stream` power: Hype n each turn for each loose thing), `hypeByNoise` (Hype n percent of this turn's Loud
 *   this turn), `hypeBlock` (power: as much Block for each Hype he gains, and n more once a card), `hypeLoud` (power: each
 *   card that gives Hype is louder by n for each Hype it gives), `premiere` (spend all the Hype: n Fright on it for each).
 *   The cards round, 2026-12-22: `hypeByLoose` (n Hype for each loose thing), `hypeTurn` (power: n at each turn's start), `hypeMore` (power:
 *   a card that gives Hype gives n more, once a card). 2026-12-24: `trend` (n Hype, or twice what the last `trend` of this fight gave
 *   where that is more: Trending), `hypeByHits` (until his next turn, n Hype for each hit on him, blocked or not: Reaction Shot),
 *   `hypeHolds` (this turn, holding the door takes 1 Hype for every n bars short, and health only for the rest: Crowd Barrier).
 * - volume: `mosh` (the cage is calmed, and n percent of the panic taken off lands on what is loose), `stack` (power: each card of Loud 3 or more puts up n percent of its Loud as bars),
 *   `loudUp` (every card after it this turn is Loud n more), `calmAfter` (what its card
 *   frightens runs in, then the cage is calmed: Mic Drop), `loudAsTop` (its card is n
 *   times as loud as the highest Loud number printed on a card played this turn, where that is more than its own: Encore's
 *   better face, 2026-12-22), `wall` (this turn the noise of his cards is not heard in the cage, and each puts up n bars
 *   for each Loud; Wall of Sound, 2026-12-24), `saves` (while he holds its card every other card he plays is quiet, and its card is louder by the
 *   Loud each would have had; n 1: the cage does not hear it: Hold It In, 2026-12-24), `catcher` (n health lost where nobody is in the
 *   cage as the card lands: Stage Dive, 2026-12-24).
 * - dread: Creeped Out, Fright that lands again every turn (L122; synthesis 9.1): `creep` n on it, `creepLoose` n on
 *   every loose thing, `doubleCreep` (its stack doubles), `doubleCreepLoose` (every loose thing's does), `haunt` (power: each
 *   tick first adds n), `hauntTwo` (power: n with each of his first two cards each turn; the tick comes with the first), `tickNow` (every loose thing takes n percent of its stack now, then has none), `scareByCreep`
 *   (n percent of its stack as Fright, the stack stays), `creepByFright` (every loose thing gains n percent of its Fright
 *   as Creeped Out), `blockByCreep` (Block n percent of the room's stacks), `copyCreep` (n percent of its stack onto each
 *   other loose thing), `contagion` (power: a stacked thing that runs in gives the room n percent of its stack),
 *   `creepGrows` (power: once its tick has landed, a thing's stack grows n percent), `creepGrowsNow` (and as the card is
 *   played too), `doubleTick` (power: each tick lands once more
 *   for each copy), `creepLooseByNoise` (every loose thing n percent of this turn's Loud), `alone` (power: n Fright as his turn
 *   ends on every loose thing no card of his has frightened this turn: Monster in the Vents, 2026-12-24).
 * - crowd: Special Guest (`guest` on it: in the cage it counts one more head, and never two), the heads readers
 *   (`blockByHeads`, `hypeByHeads`, `barsByHeads`: n for each head in the cage), `barsOnRun` (power: each runner puts up
 *   n percent of its push as bars), `scareClass` (n on it and on each loose thing of its class), `passOn` (the loose thing to its right takes the Fright
 *   it holds, and on down the row past each thing it brings to its nerve; A3 r2), `passBoth` (the same, both ways),
 *   `scareRun` (n on every loose thing, and again
 *   while that runs one in), `scareRunUp` (the same, harder each time), `scareByLoose` (every loose thing n for each loose
 *   thing), `scareByGuests` (n on it for each Special Guest, loose or caged), `scareByShut` (every
 *   loose thing n for each head this card's own door shut in), `usedUpOn` (the card is used up the nth time it is played).
 *   2026-12-24: `swap` (its thing runs in and what ran in last goes out at half its nerve), `swapNear` (the same, out n short of its nerve),
 *   and with nobody in the cage, aimed at nobody, both put him in there for the turn (`CageState.heHides`),
 *   `stampede` (this turn, a cage that bursts frightens everything n percent of its whole push, to 1 short at most, and what got out makes no move),
 *   `payIn` (its thing walks in for 1 prize money for every n Fright it still needs), `letIn` (n D-Class come into the room, who
 *   bring no prize money), `letInByHeads` (n more for each head in the cage), `stepBack` (everything shut in this fight is in the
 *   cage again, calm, but a boss), `stepBackHalf` (the same, and each pushes half as long as it is in there),
 *   `moveOut` (its thing leaves the fight and is in his next one from the start), `moveIn` (the same, and it is in the cage there),
 *   `runAgain` (the cage is calmed, and everything in it runs out and
 *   straight back in, n times).
 * - build: `spareExact` (the next door takes no bar where it needs every bar that is up, or all but n of them; No Bar
 *   Wasted, 2026-12-24), `blockHolds` (this turn his Block holds the door beside his bars, and stays Block; Brace
 *   Yourself, 2026-12-24), `releaseOne` (the thing in the cage that pushes least
 *   goes back out at half its nerve, not Cornered, and no burst; the fixer's F7), `releaseNear` (the same, n short of its
 *   nerve), `barsByOut` (n bars for each point the thing that went out pushed), `blockToBars` (n percent of his Block into bars, the Block falling by that much), `brawl` (the two things in the
 *   cage that push hardest fight: the weaker one's push off both this turn), `drawByCells` (a card, and n more for each cell shut this fight), `barsByDrew` (n bars for each
 *   card that drew), `barsByCaught` (a bar for every n things shut in this run),
 *   `barsByCaughtAgain` (the same, and as many again for each cell shut this fight), `barsUp` (power: every card that puts up
 *   bars puts up n percent more).
 *   2026-12-24: `tug` (this turn, n percent of the push of what is loose counts as bars at the door), `ajar` (this turn's door stays open where the bars
 *   hold: what is in the cage waits there), `barsNextByHeads` (and as the next turn starts puts up n bars for each head), `jam` and `jamLeast` (this
 *   turn, only the hardest push in the cage counts, or only the weakest), `shutFit` (the door shuts now on as many as the bars hold, the hardest pushers
 *   first, and the rest get out at half their nerve and lose their next n moves).
 * - giveaway: the cards used up this fight (core's used-up pile), read by `scareByUsed` (n on it for each),
 *   `barsByUsed`, `scareLooseByUsed`, `blockByUsed`; `drawByGiven` (a card for each its card gave away, and
 *   n more; Down the Chute, 2026-12-22); `clearName` (he picks a card of his hand: every card of that name is used up,
 *   and gives n Block; Clear the Shelves, 2026-12-24); `giveAll` (use up the hand); `giveaway` (power: each card used up
 *   frightens every loose thing n).
 * - clean (2026-12-22): the clean break, a thing brought exactly to its nerve. What holds for the whole of its card, from
 *   Star Power's Fright to its run-in (`CardInfo.words`): `stopAtNerve` (no Fright takes a loose thing past its nerve),
 *   `passOver` (Fright a loose thing cannot take lands on the loose thing furthest from its nerve, and on again; its noise does not), and
 *   `softNoise` (its noise makes no panic). `barsByClean` (n bars for each thing in the cage with no panic), `blockByCalm`
 *   (n Block for each panic the card calmed), `soothe` (calm the thing in the cage that pushes hardest; one that had no
 *   panic pushes half as hard this turn), `sootheRoom` (calm it, and each thing in the cage with no
 *   panic pushes half as hard this turn), `edge` (for the
 *   rest of this turn Fright on a loose thing stops 1 short of its nerve, and each thing that stops there loses its next
 *   move and puts up n bars). 2026-12-24: `backIfCalm` (where its thing runs in with no panic, n cards drawn and the card is back in his hand).
 * - turn: this turn, this hand and the next turn (ops/turn.ts says each): `scareByTurns`, `scareFirst`, `scareByDrawn`, `barsByDrawn`,
 *   `barsNext`, `barsAfter`, `keepBlock`, `blockByPlays`, `barsByPlays`, `quietTwice`, `trade`, `drawTraded`, `hypeByLeft`, `blockByLeft`, `leftBack`,
 *   `creepByQuiet`, `leftAlone` (Cardboard Box).
 *   2026-12-27: `drawFewer` (his next turn deals n fewer), `barsByTraded` (n bars for each card discarded for the trade).
 * - aims: many aims at one thing, and the marks (2026-12-22, the cards round): `aimAgain` (n 0: the card's next hit, one
 *   more card aimed at its thing), `scareByAims` (n for each time a card was aimed at it this turn before this aim),
 *   `hypeByMarks` (Hype n for each kind of mark on it), `scareByLost` (n for each point `uncount` took off its hits),
 *   `prizeBack` (a prize, and as Fright all the move it takes would have hit him for),
 *   `scareByStars` (n on it for each Starstruck on any loose thing), `unstarLoose` (all of them off),
 *   `scareByBlow` (n times all the move it shows would hit him for; Boo!, 2026-12-24).
 * - picks: cards chosen from a page (2026-12-24; ops/picks.ts says each): `pickDraw` (n Hype for each card taken from the draw
 *   pile), `pickUsed` (as many as n cards used up this fight), `pickNew` (one of n cards he does not own, for this fight),
 *   `pickNewBetter` (the same, made better). 2026-12-27: `backByHeads` (two of the cards played this turn and one more for each
 *   thing in the cage, each Loud n more this fight), `betterByHeads` (the same, each made better too).
 * - 2026-12-27, two prices: marks' `rile` (this fight, what is loose hits harder, as often as a thing that got out n times),
 *   giveaway's `giveMoney` (n prize money gone).
 */
export const POOL_WORDS = {
  marks: ["jitter", "jitterLoose", "scareByStar", "unstar", "uncount", "hushNext", "drawMore", "rile"],
  show: ["onCamera", "onCameraLoose", "stream", "hypeByNoise", "hypeBlock", "hypeLoud", "premiere", "hypeByLoose", "hypeTurn", "hypeMore", "trend", "hypeByHits", "hypeHolds"],
  volume: ["mosh", "stack", "loudUp", "calmAfter", "loudAsTop", "saves", "wall", "catcher"],
  dread: ["creep", "creepLoose", "doubleCreep", "doubleCreepLoose", "haunt", "hauntTwo", "tickNow", "scareByCreep", "creepByFright", "blockByCreep", "copyCreep", "contagion", "creepGrows", "creepGrowsNow", "doubleTick", "creepLooseByNoise", "alone", "eitherSide"],
  crowd: ["guest", "blockByHeads", "hypeByHeads", "barsByHeads", "barsOnRun", "scareClass", "passOn", "passBoth", "scareRun", "scareRunUp", "scareByLoose", "scareByGuests", "scareByShut", "usedUpOn", "swap", "swapNear", "stampede", "payIn", "runAgain", "letIn", "letInByHeads", "stepBack", "stepBackHalf", "moveOut", "moveIn"],
  clean: ["stopAtNerve", "passOver", "softNoise", "barsByClean", "blockByCalm", "soothe", "sootheRoom", "edge", "backIfCalm"],
  build: ["spareExact", "blockHolds", "releaseOne", "releaseNear", "barsByOut", "blockToBars", "brawl", "drawByCells", "barsByDrew", "barsByCaught", "barsByCaughtAgain", "barsUp", "tug", "ajar", "barsNextByHeads", "jam", "jamLeast", "shutFit"],
  giveaway: ["scareByUsed", "barsByUsed", "scareLooseByUsed", "giveAll", "giveaway", "blockByUsed", "drawByGiven", "clearName", "giveMoney"],
  turn: ["scareByTurns", "scareFirst", "scareByDrawn", "barsByDrawn", "barsNext", "barsAfter", "keepBlock", "blockByPlays", "barsByPlays", "quietTwice", "trade", "drawTraded", "hypeByLeft", "blockByLeft", "leftBack", "creepByQuiet", "leftAlone", "drawFewer", "barsByTraded"],
  aims: ["aimAgain", "scareByAims", "hypeByMarks", "scareByLost", "prizeBack", "scareByStars", "unstarLoose", "scareByBlow"],
  picks: ["pickDraw", "pickUsed", "pickNew", "pickNewBetter", "backByHeads", "betterByHeads"],
} as const;
/** A family of the pool's words, by the file that builds them. */
export type FamilyId = keyof typeof POOL_WORDS;
export const FAMILY_IDS: readonly FamilyId[] = ["marks", "show", "volume", "dread", "crowd", "clean", "build", "giveaway", "turn", "aims", "picks"];
export type PoolCardEv = (typeof POOL_WORDS)[FamilyId][number];
export const POOL_CARD_EVS: readonly PoolCardEv[] = FAMILY_IDS.flatMap((f): readonly PoolCardEv[] => POOL_WORDS[f]);

/** Every word a card says to the cage: the probe's and the pool's. */
export type CageCardEv = BuiltCardEv | PoolCardEv;
export const CAGE_CARD_EVS: readonly CageCardEv[] = [...BUILT_CARD_EVS, ...POOL_CARD_EVS];
/** The events that need the card's target: a card carrying one of them carries `aimed` first (`cage.check` holds it). */
export const AIMED_EVS: readonly CageCardEv[] = [
  "aimed", "scare", "spook", "star", "prize", "scareByHype", "scareByPush", "scareByStatuses", "doubleFright",
  "jitter", "scareByStar", "unstar", "uncount", "onCamera", "premiere",
  "creep", "doubleCreep", "scareByCreep", "copyCreep", "guest", "scareClass", "passOn", "passBoth", "scareByUsed",
  "scareByGuests",
  "scareByTurns", "scareFirst", "scareByDrawn",
  "aimAgain", "scareByAims", "hypeByMarks", "scareByLost", "prizeBack", "scareByStars", "scareByBlow",
  "louder", "backIfCalm", "swap", "swapNear", "payIn", "eitherSide", "moveOut", "moveIn",
];
/** The words whose count makes a card's own Loud (`CageState.loudAs`), its printed number the least it is: a card with one is a loud card, unless its n is 0. */
export const LOUD_BY: ReadonlySet<string> = new Set<CageCardEv>(["loudAsTop"]);
/**
 * The powers (each used up, its act down for the rest of the fight). Every power adds per copy, with no exception (the
 * fixer's F4): a second copy down does its act again on top of the first, so no power is a switch.
 */
export const POWER_EVS: readonly CageCardEv[] = [
  "scaffold", "echo", "wild", "amp",
  "drawMore", "stream", "hypeTurn", "hypeBlock", "hypeLoud", "hypeMore", "stack", "haunt", "hauntTwo", "contagion", "creepGrows", "creepGrowsNow", "doubleTick", "alone", "barsOnRun", "barsUp", "giveaway",
];

/**
 * An enemy's word to the cage (13.1 `enemyOp`, n a whole number): `cut` (n bars down), `call`
 * (a boss calls a thing in: core `addEnemy`, just in, n the index of the case's `mech.cage` call list; built at T4 for
 * the arrival path, 13.4), `open` (the gate's After you: the next thing waiting at the gate comes through while
 * fewer than n things are on the board; `CaseData.queue`) and `forget` (SCP-3125: on a turn no card was aimed at it, n
 * of the Fright on it is gone at its move, and it hides again either way), both built at A4 (2026-12-19).
 *
 * `swing` (the Hard tuning, 2026-12-22; the Doorman): said after a move's hits, where none of them got past his Block or
 * his bars the door swings back on the thing, and it takes n Fright; at the last of its nerve the door shuts on it
 * (index.ts `swing`). `burn` (the Fire Eater, 2026-12-22): the last cell shut comes open (rules.ts `openCell`). `winds` (2026-12-22):
 * it does nothing, and says the n its next move hits for (content/things.ts `windUpOf`). `windsLong`: the same, for the
 * blow a turn later still. `throws` (the Doorman with SCP-2317, 2026-12-24): the lock that sprang open as this turn started
 * hits him for n, whatever else has made the thing's hits harder or softer (foes/scp_2317.ts `throwLock`). `lays` and `hatches` (SCP-3199, 2026-12-24): half of the thing goes into an egg beside it, and an
 * egg is one of them from then on (port.ts `layEgg`); their n is read by nobody.
 */
export type CageEnemyEv = "cut" | "call" | "open" | "forget" | "fade" | "swing" | "burn" | "winds" | "windsLong" | "throws" | "lays" | "hatches";
export const CAGE_ENEMY_EVS: readonly CageEnemyEv[] = ["cut", "call", "open", "forget", "fade", "swing", "burn", "winds", "windsLong", "throws", "lays", "hatches"];
/**
 * The enemy words built: T4's `cut` and `call`, A4's `open` and `forget` (`cage.check` refuses any other), and A4 r3's
 * `fade` (the act-three author, 2026-12-21; LN711): a limb's Derealizing on the script's last turn, which does
 * nothing at its move, as the gate takes every loose one away when that turn ends (cage/gate.ts). Its intent is the
 * move's icon and words.
 */
export const BUILT_ENEMY_EVS: readonly CageEnemyEv[] = ["cut", "call", "open", "forget", "fade", "swing", "burn", "winds", "windsLong", "throws", "lays", "hatches"];

/**
 * A card's word to the dare (6, 13.2), each one bet. `bet` n: the next door shuts on n heads or more. `betTight` n: the next door shuts, not held, with n bars to spare or fewer
 * (Double Dare). `betClean` n: the next door shuts with no panic in the cage, its n read
 * by nobody (Don't Flinch; dare/clean.ts). Those two are the cards round's, 2026-12-22. `betEmpty`, its n read by nobody
 * either: the next door shuts with his hand empty (Nothing Up My Sleeve, 2026-12-24; dare/empty.ts).
 */
export const DARE_CARD_EVS = ["bet", "betTight", "betClean", "betEmpty"] as const;
export type DareCardEv = (typeof DARE_CARD_EVS)[number];

// ---- what the cage's `scales` names (8.7; LN14; B5.24-scales-said) ------------------------------------------------

/**
 * The counts a cage card grows with, in `scales`'s words; `plan.scalesSaid` gives each its words on a card. 8.7's nine,
 * and two more its own rule asks (B5.24-scales-said: a count a card's words name is stated): Go Viral grows with "your
 * Hype", Double Take with "its Fright".
 */
export type ScalesCount =
  | "your Hype" | "this turn's Loud" | "loud cards of 3 or more" | "your bars" | "the push in the cage"
  | "things in the cage" | "things in the cage with no panic" | "classes in the cage" | "panic in the cage" | "kinds of mark on it" | "its Fright" | "cards drawn this turn"
  // A3 r1 synthesis 12.2: the pool's new counts, each a family's (its words for `plan.scalesSaid` are the integrator's).
  // 2026-12-23: "things in the cage" is what the cards say of heads, and a thing that counts as 2 is counted twice in it.
  | "its Chills" | "Chills on what is loose" | "Fright on what is loose" | "the push of each runner"
  | "Starstruck on it" | "Hype a card gives" | "your Block" | "cards that put up bars"
  | "cards used up this fight"
  // The cards round, 2026-12-22: Hype Man, Bodyguards, Encore; the turn family's; the aims family's;
  // Part 2e's readers'.
  | "loose things" | "Hype you gain" | "each Trending before it" | "the loudest card this turn"
  | "turns before this one" | "cards played this turn" | "cards left in your hand" | "quiet cards this turn"
  | "aims at it this turn" | "points its hits lose" | "Starstruck on what is loose" | "what its move would have hit for"
  | "things that count as 2" | "cells shut this fight" | "things shut in this run"
  | "the push of what is loose" | "the Loud of your other cards" | "the push of everything else";
export const SCALES_COUNTS: readonly ScalesCount[] = [
  "your Hype", "this turn's Loud", "loud cards of 3 or more", "your bars", "the push in the cage",
  "things in the cage", "things in the cage with no panic", "classes in the cage", "panic in the cage", "kinds of mark on it", "its Fright", "cards drawn this turn",
  "its Chills", "Chills on what is loose", "Fright on what is loose", "the push of each runner",
  "Starstruck on it", "Hype a card gives", "your Block", "cards that put up bars",
  "cards used up this fight", "loose things", "Hype you gain", "each Trending before it", "the loudest card this turn",
  "turns before this one", "cards played this turn", "cards left in your hand", "quiet cards this turn",
  "aims at it this turn", "points its hits lose", "Starstruck on what is loose", "what its move would have hit for",
  "things that count as 2", "cells shut this fight", "things shut in this run",
  "the push of what is loose", "the Loud of your other cards", "the push of everything else",
];

// ---- the cage's fight state and run state (2.4 to 2.9, 7, 12.2) ----------------------------------------------------

/** The end-turn payload (2.5, 2.6): `press`, the door shuts if the bars hold and the cage bursts if not; `hold`, he holds a short door with his health. */
export type DoorPayload = "press" | "hold";
export const PAYLOADS: readonly DoorPayload[] = ["press", "hold"];

/**
 * What one door or burst of a turn was, in the order it happened (13.2, 13.5; LN248). A door shut in the middle of a
 * turn (`mid`: Slam the Door, A Hundred Days) and the door at the turn's end are each one mark; a held door is a door.
 * The cage appends a mark before it cages anyone (core `defeatEnemies`), so a door that clears the room is in the list
 * before the fight closes. The dare reads the list (`turnMarks`) and writes nothing of it. `panic`: the panic in the cage as
 * the door shut (Don't Flinch's dare); absent, none. `hand`: the cards in his hand as the door shut (Nothing Up My Sleeve's;
 * cage/rules.ts `handAtDoor`); absent in a fight saved before it.
 */
export type TurnMark =
  // `spare`: the bars there were past the push of what it shut on, where the bars held it (2026-12-22: Double Dare's bet
  // reads it); absent at a held door and at A Hundred Days', which no bars hold, and in a fight saved before it.
  | { readonly kind: "door"; readonly heads: number; readonly held: boolean; readonly mid: boolean; readonly spare?: number; readonly panic?: number; readonly hand?: number }
  | { readonly kind: "burst"; readonly out: number };

/**
 * One cell shut this fight (12.2): its head count, the kinds in it (enemy ids), their classes, the run's row the fight
 * was on (`CagePort.row`: a chalk mark a row climbed since, section 5, across the acts' seams), and whether A Hundred Days shut it (its door starts at the
 * hundred). Days are a record: nothing in a fight reads them, and they pay nothing (L76).
 */
export type Cell = {
  readonly heads: number;
  readonly kinds: readonly string[];
  readonly classes: readonly ThingClass[];
  readonly row: number;
  readonly hundred: boolean;
  /** Whom a card of his own let in (FREE PIZZA!; cage/let-in.ts): their places in `kinds`, and the heads they count, which bring no prize money. Absent: none in it. */
  readonly letIn?: { readonly at: readonly number[]; readonly heads: number };
  /** Which of its kind in the fight each of them was, from 0, in the order they came to it: several of a kind look different, and the prize page shows the ones he shut in. Absent in a cell saved before 2026-12-25. */
  readonly came?: readonly number[];
  /** Who sits in the cage all act and counts in this cell, by enemy id, where one does (LAST TO LEAVE THE CAGE; cage/videos.ts); `own`: he is one of this room's, and this door was the first to shut on him. */
  readonly with?: { readonly enemy: string; readonly own?: true };
};

/**
 * The probe's powers down for the rest of the fight, each a count (0: not down). The fixer's F4: no power is a switch,
 * so `scaffold` and `amp` count the copies played, as `echo` and `wild` add their n: a door under Scaffolding takes only
 * the bars it needs, and each copy past the first puts up bars as it shuts (B5); a big card's Loud counts once more for
 * each Make Some Noise! down (B2), a better copy's from the Loud it names (`ampFrom`, one entry a copy; absent for none). The pool's new powers keep their counts in their family's state (`CageState.fam`).
 */
type Powers = { scaffold: number; echo: number; wild: number; amp: number; ampFrom?: number[] };

/**
 * Each family's fight state (`CageState.fam`), by the family's id: its shape is the family file's own (`DreadState` in
 * ops/dread.ts, ...), and the family reads and writes it through the registry's `famOf` (ops/index.ts), which makes it
 * fresh where a fight (or a save made before the pool) has none. Plain JSON, as every state here.
 */
export type FamStates = {
  marks: MarksState;
  show: ShowState;
  volume: VolumeState;
  dread: DreadState;
  crowd: CrowdState;
  clean: CleanState;
  build: BuildState;
  giveaway: GiveawayState;
  turn: TurnState;
  aims: AimsState;
  picks: PicksState;
  trophies: TrophyState;
  plain: PlainState;
  dares: DaresCageState;
};

/** What a card pays for the panic its calms take off, by its word. */
export type CalmPay = "barsByCalm" | "drawByCalm" | "blockByCalm";

export type CageState = {
  /** The open cage's bars (2.4). */
  bars: number;
  /** The things in the cage, by uid, in the order they ran in. */
  inCage: number[];
  /** Fright past each thing's nerve, by uid (2.1, panic): what the chassis's health cannot hold. */
  panic: Record<string, number>;
  /**
   * The card being played, while it is played: the panic its calms have taken off, and what it pays for it
   * (`CalmPay`), paid as the card is done (rules.ts `payCalm`). Absent between cards.
   */
  calming?: { taken: number; pays: { ev: CalmPay; n: number }[] };
  /** The Loud the card being played has by its own count (Encore, Down the Chute), where it is over its printed one. Absent between cards. */
  loudAs?: number;
  /** The Loud the card being played has on top of that: what it saved up in his hand (Hold It In, 2026-12-24). Absent between cards. */
  loudMore?: number;
  /** The cage does not hear the card being played (Hold It In's better face). Absent between cards. */
  unheard?: true;
  /** The prize money he has paid things in this fight (I'll Pay You to Get In) or given away (Give It Away), for the worth of the position alone (value.ts). Absent: none. */
  spentOnThem?: number;
  /** The prize money the doors of this fight got back out of who had eaten it (cage/foes/lizard.ts), for the sum on the prize page. */
  gaveBack?: number;
  /** The highest Loud number printed on a card played this turn (Encore reads it). Absent: none yet. */
  loudest?: number;
  /** His Hype (3.2): one way up, down only by a card that spends it. */
  hype: number;
  /** This turn's Loud (2.9, 8.2): the numbers on the speakers of the cards played this turn, added up. */
  noise: number;
  /** The times more every Loud number counts this turn (Louder!), and the Star Powers played: each set to 0 at the turn's start (B3, B4: copies add). */
  louder: number;
  /**
   * The one thing that hears the noise of his cards this turn, by uid (Louder!; this-turn.ts `hearsCards`). Absent: they
   * all do, a fight saved before 2026-12-24 with `louder` above 0 among them. Gone at the turn's start.
   */
  ear?: number;
  /** What no card of his has frightened this turn does not hit him (Cardboard Box; this-turn.ts `leavesAlone`). Gone at the turn's start. */
  leftAlone?: boolean;
  megaphone: number;
  powers: Powers;
  /**
   * Jumpy things, by uid (8.5): a mark of the cage's, drawn as a chip from `observe`. A uid stands once for each
   * Jumpy on it (B7: Jumpy stacks), so `includes` reads whether a thing is Jumpy and its count how many.
   */
  spooked: number[];
  /** Things holding a prize, by uid (8.5): core's `hesitate` takes the move; the cage keeps the mark for the chip and Never Seen Anything Like It. */
  prized: number[];
  /** How many times each thing got out of the cage, by uid (2.6): its Cornered stacks are sized from it. */
  cornered: Record<string, number>;
  /**
   * How many got out of the cage in this fight's bursts, all told: a room's clean step reads it (cage/steps.ts). Nothing
   * lowers it, as `cornered` is lowered by Uncorner and cleared for a thing shut. Absent: none yet. Regression (A4 r1,
   * the fixer, 2026-12-19): the clean step read `cornered`, which a door clears, so a moth that burst out and was then
   * shut still met "without it once getting out of the cage".
   */
  escaped?: number;
  /**
   * A4 r3 (the integrator, 2026-12-21; LN704, LN717, LN719): the things that broke out as the cage burst at this turn's
   * end, by uid. A burst no longer takes the bars: on the things' turn after it, each hit of one of these breaks bars
   * first, one bar for each point of it, and only what the bars did not take reaches him (index.ts `beforeBlock`); bars
   * past its hit stay up. Emptied at the turn's start. Absent: none.
   */
  breaking?: number[];
  /**
   * He is in the cage himself this turn (Switcheroo with nobody in there; as asked, 2026-12-24), so every hit on him breaks
   * bars first, as the hits of `breaking` do. Gone at the turn's start. Absent: he is not.
   */
  heHides?: true;
  /**
   * The things whose move ends in a `swing` and that got a hit past his Block in the things' turn, by uid: the door does
   * not swing back on them (index.ts `beforeBlock`, `swing`). Emptied at the turn's start. Absent: none.
   */
  through?: number[];
  /** Hiders a card has been aimed at this fight, by uid (10): their intents show from then on. */
  found: number[];
  /**
   * The extra cards (Extra! Extra!, Check the Locks): every card that came to his hand this turn beside the deal's five,
   * whoever brought it. The port counts them (`extra`), and the turn's start those that came before the first deal.
   */
  drawn: number;
  /** The cards things took from his hand this turn, by uid: one that comes back the same turn is no extra card. */
  tookNow?: number[];
  /** Cards played this turn whose Loud landed at Party Popper's size or more (`popperLoud`): it draws at the `popperNth`. */
  popperCount: number;
  /**
   * The Stick of Chalk's Fright, waiting for his next card (3.1): `ready` lands on every loose thing as his next card
   * lands; `pending`, from a door a card shut in the middle of the turn, is ready once that card is done. T5 r6: it
   * landed at the door, so a door at the turn's end raised Fright by the turn, against Fright's sentence, and could
   * leave a loose thing past its nerve through the things' turn (promise 3).
   */
  chalk: { ready: number; pending: number };
  /** This turn's doors and bursts, in order (13.2): the dare's to read. Emptied at the turn's start. */
  marks: TurnMark[];
  /** The cells shut this fight, in order. */
  cells: Cell[];
  /** Whom a card of his own let into this fight, by uid, while they are on the board (FREE PIZZA!; cage/let-in.ts). Absent: nobody. */
  letIn?: readonly number[];
  /** Dares taken this fight (Crowd Pleaser), told by each dare card's own `dared` operation. */
  dares: number;
  /** Trophies that act once a fight, each true once spent: The Perfect Lock's first door, The Padded Cage's first burst. */
  spent: { padlock: boolean; padded: boolean };
  /** The things the fight writes, counted as it starts, the case's call list included: `progress`'s denominator. */
  written: number;
  /** The share of them that was shut in before more came than were written, or before a cell was opened (cage/progress.ts): `progress` is never under it. Absent while neither has happened. */
  reached?: number;
  /** The turn each thing that came in after the fight's start came in, by uid: it has no move to count until a turn later (12.4). */
  arrived: Record<string, number>;
  /** The places on the case's call list that have come in this fight (13.1 `call`): each comes at most once. */
  called: number[];
  /**
   * The things still waiting at the front gate, by enemy id, first in line first (`CaseData.queue`): set as the fight
   * starts, and each leaves the line as it comes through. Absent in a room with no queue.
   */
  waiting?: string[];
  /** What each thing on the board that asks a question of its own holds, by its uid (cage/foes; 2026-12-22). Absent: no such thing. */
  foes?: { [uid: string]: FoeState };
  /**
   * The card being played, taken whole for the things that read one (cage/foes; 2026-12-22): whom he aimed it at, by uid (`at`,
   * wherever it lands; absent for one he aims at nobody), who was in the cage before it, and the Fright it has given each thing by its act, its hits, what its aim sets off and its noise. Not Fright that
   * is no card's own: Creeped Out's with his first card, the Chalk's, the echo's, a door's. `missed`: whom it would have
   * reached and missed whole, by uid (cage/foes `misses`). `unbuilt`: the bars it would have put up and a thing kept down or took,
   * by the thing (cage/foes `barsPut`). Kept until the card is done.
   */
  whole?: { readonly in: readonly number[]; at?: number; readonly given: { [uid: string]: number }; missed?: readonly number[]; unbuilt?: { [uid: string]: number } };
  /** The loudest sound a card has made this turn, as it landed (cage/foes): the card, the noise, and the part of it that may panic a thing. Absent: no sound yet. */
  sound?: { readonly card: number; readonly landed: number; readonly rough: number };
  /** The name of the last card he played this turn, kept in a fight with a thing that asks a question (cage/foes). Absent: none yet. */
  last?: string;
  /** The things that are out of this fight with no cell to be in (`CagePort.fall`), by uid with their kind, so that the others keep the numbers beside their names. Absent: none. */
  fell?: readonly { readonly uid: number; readonly enemy: string }[];
  /** How often a thing's rule has let each thing out of the cage in this fight, by uid (cage/foes; rules.ts `wornOut`). Absent: none has. */
  gotOut?: { [uid: string]: number };
  /** While a burned cell's things come in, so that one of them knows where it comes from (cage/foes `enters`). */
  opening?: true;
  /** The things a burned cell let back in, or a card (Group Photo), by uid, while they are on the board (rules.ts `openCell`, `stepBack`): the run has counted them as shut in. */
  opened?: readonly number[];
  /** Who has moved out of this fight and waits for him in the next (You Won a House!; cage/house.ts). Absent: nobody. */
  movedOut?: Housed[];
  /** What number each of them had in this fight, in the same order: whoever stays keeps the name he had beside them (cage/words.ts `thingName`). */
  movedUids?: number[];
  /** Who came along from the fight before. Absent: nobody. */
  cameAlong?: readonly { readonly uid: number; readonly enemy: string; /** It came for a pizza in the fight it moved out of (`Housed.free`). */ readonly free?: true }[];
  /** One of the room's own has moved out: a room's bonus that asks for all of them is lost (cage/steps.ts). */
  ownMoved?: true;
  /** The kinds of the first cell this fight shut, once Group Photo has emptied it: for a room's bonus that asks who was first. */
  firstShut?: readonly string[];
  /** Where the card being played lands, while a thing sends its aim elsewhere (cage/foes `reaches`): the card, and the things it lands on. Absent: where it was aimed. */
  lands?: { readonly card: number; readonly on: readonly number[] };
  /**
   * In a room one hand long (`CaseData.oneHand`): the trophies each rung shows, by content id, drawn as he walked in (none
   * for a rung that pays another thing), and the things a card of his has woken, by uid.
   */
  oneHand?: { readonly trophies: readonly (readonly string[])[]; readonly woken: number[]; /** The most push one door of this room has shut on. */ pushed?: number; /** The last card of his deck he has played here, by uid. */ last?: number };
  /** The front gate's chain (`CaseData.gate`; A4 r3, cage/gate.ts): absent in any other room. */
  gate?: GateState;
  /**
   * A boss's name in lit letters over the door, this turn (cage/off-air.ts; 2026-12-28): whose it is, by uid, the Fright that puts
   * it out and how much of that has landed on them since the turn began. `off`: it is dark, and each of them has lost its move.
   * `over`: the things are moving, and nothing changes it any more. `of`: the enemy it names. Absent: no boss with a name was here as the turn began.
   */
  air?: { readonly of: string; readonly who: readonly number[]; readonly needs: number; given: number; off?: true; over?: true };
  /** The blows that come a turn later for a wind-up lost this turn (port.ts `loseMove`), for the worth of the position alone (value.ts). Absent: none. */
  putOff?: number;
  /**
   * What each cleared room brought in this fight (cage `cleared`: the gate's chain, a queue's next), one entry a clear:
   * `came` by enemy id, `cells` the fight's cells as it came, `bars` the push of the door's cell that cleared it (0 where
   * none shut since the clear before). A leaf prices each (value.ts `roomsBrought`), so a door that clears the room is
   * not read as a loss. A4 r3: the greedy player held the Doorman at his last 2 nerve behind 80 bars for a hundred turns
   * (Regular dev seed 1000017), his second form's 150 and the bars the door would spend read as the price of shutting
   * him in. Absent until a clear brings one.
   */
  brought?: { readonly came: readonly string[]; readonly cells: number; readonly bars: number }[];
  /** Under Same Again Porridge: the starters still to be made better as he plays them, one for each card gone (cage/deals.ts). */
  better?: number;
  /** Under Shush Storage: who sleeps in the cage all fight beside the intern, by enemy id, and whether a loud card has woken them this turn (cage/deals.ts). */
  stored?: { readonly who: readonly string[]; awake: boolean };
  /** The video this act is shot as, while its rule holds in this fight (cage/videos.ts). Absent: none. */
  video?: VideoFight;
  /** The pool's families' state (`FamStates`), each made fresh where it is missing. */
  fam?: Partial<FamStates>;
};

/**
 * What a card of his is for this fight alone (cage/made.ts; 2026-12-22): half of its numbers so many times over, Loud so
 * much more, one tier up from the one it was (`was`, which it is again as the fight closes), a second one that is his
 * until then (`copy`), and one used up by the thing and not by him (`gone`).
 */
export type MadeCard = { readonly halved?: number; readonly louder?: number; readonly was?: number; readonly copy?: true; readonly gone?: true };
/** What may be made of one: a tier better, Loud `n` more, two of it each Loud `n` more, used up, or half its numbers. */
export type Remade = "better" | "louder" | "twice" | "gone" | "half";

/**
 * The block (12.2, 12.3): every cell shut this run. Nothing the Beast shuts comes out of it. `owed`: the last fight's
 * step on offer in place of its prize money (`StepOwed`), absent when there is none. `extra`: what the last fight won paid
 * beside its cells, absent for nothing: a trophy's money (`trophy`) and its step's (`step`), less than none where the step
 * was taken in place of the prize money. The reward page adds them up: the purse rose by 8 under a line that said 3.
 */
export type CageRun = {
  cells: Cell[];
  /** What a thing's rule has made of his cards in the fight under way, by uid (cage/made.ts); gone as the fight closes. Absent: nothing. */
  made?: { readonly [uid: string]: MadeCard };
  owed?: StepOwed;
  extra?: readonly PaidExtra[];
  /** Under Same Again Porridge: the starters still to be made better by the cards gone (cage/deals.ts). Absent: none. */
  better?: number;
  /** Under Shush Storage: the things shut in in the last fight, by enemy id (cage/deals.ts). */
  last?: readonly string[];
  /** Who moved out of a fight and waits for him in his next (cage/house.ts). Absent: nobody. */
  housed?: readonly Housed[];
  /** The videos he shoots (cage/videos.ts). Absent in every run without them. */
  video?: VideoRun;
};
/** One who waits for him in his next fight, by enemy id; `caged`: in the cage there, from the start (You Won a House!'s better face); `free`: it came for a pizza, and brings no prize money there either (let-in.ts). */
export type Housed = { readonly enemy: string; readonly caged?: true; readonly free?: true };
export type PaidExtra = { readonly from: "trophy" | "step" | "rung" | /** The video's silver plaque (cage/videos.ts). */ "video" | /** What the things he shut in had eaten of his, given back (cage/foes/lizard.ts). */ "back"; readonly n: number; /** The one trophy that paid it, where one did. */ readonly by?: TrophyKey };

// ---- the rules, pure functions on a port (20.1, item 2) ------------------------------------------------------------

/**
 * A thing as the rules read it: the chassis's part of it. Its Fright is its nerve less the nerve it has left, plus its
 * panic, which is the cage's state (`rules.ts` `frightOf`); whether it is in the cage is the cage's state too.
 */
export type ThingView = {
  readonly uid: number;
  readonly enemy: string;
  readonly nerve: number;
  readonly left: number;
  /** Its push before panic: its data's push at `CageTuning.pushBps`. */
  readonly push: number;
  readonly cls: ThingClass;
  readonly hides: boolean;
  readonly counts: number;
  /** Its data's `allOne` (the Doorman Unlocked), where it has it. */
  readonly allOne?: number;
  /** Its data's `wanes` (the Doorman), where it has it. */
  readonly wanes?: true;
  /** Its shown intent's largest hit, and how many times it lands (0 and 0 for none): what Cornered is sized from. */
  readonly hit: number;
  readonly times: number;
  /** All its shown move would hit him for, each of its hits as its intent shows it (0 for a move that does not hit, or one it loses). Worked out where it is asked for, of the move it showed as it was read. */
  readonly blow: () => number;
  /** What Cornered and its count add to each of its hits now. */
  readonly bonus: number;
  /** Starstruck on it now (core `dealsLess` under `STARSTRUCK`): Never Seen Anything Like It counts it. */
  readonly star: boolean;
  /** Its Starstruck stacks (B6: they stack, and Meet and Greet reads them). */
  readonly stars: number;
  /** The move it shows, by its name; absent for none, and for one it loses. */
  readonly move?: string;
  /** It came in this turn, and takes no part in the turn's end. */
  readonly justIn?: true;
};

/**
 * The card a port is made for, as the rules read it: its uid, its kind's key, whether it is used up (core `exhaust`) or
 * aimed, and `words`, the cage's words on its face, for a word that holds from the card's first act on (`stopAtNerve`:
 * Star Power's Fright lands before the card's own). Absent: none that do.
 */
export type CardInfo = { readonly uid: number; readonly kind: string; /** Its name as printed (cage/foes; 2026-12-22). */ readonly name?: string; readonly usedUp: boolean; readonly aimed: boolean; readonly words?: readonly string[]; /** A quiet Block card, one of which his first hand always holds (port.ts `quietBlock`). */ readonly quietBlock?: true };

/**
 * The rules' port onto the fight: the one way `cage/rules.ts` reads and writes the encounter. `cage/port.ts` gives the
 * real port over core's verbs, made for one card (the source of its Fright) or for none.
 */
export type CagePort = {
  /** A port that only asks whether something would change (cage/port.ts `dryPort`): it would, so nothing more has to be tried. Absent on the one that plays. */
  readonly answered?: () => boolean;
  /** The things on the board, loose and in the cage alike, in board order. */
  readonly things: () => readonly ThingView[];
  /** Lower a thing's nerve left by n through the chassis (core `loseHp`, the card as its source), at most to 0; returns what it took. */
  readonly loseNerve: (uid: number, n: number) => number;
  /** Raise a thing's nerve left to `left` (a burst's half nerve: core `healEnemy`). */
  readonly restoreNerve: (uid: number, left: number) => void;
  /** Cage these things as one batch before one settle (core `defeatEnemies(es, uids, "caged")`). */
  readonly cage: (uids: readonly number[]) => void;
  /** This one keeps the room open no longer (core `EnemyState.beside`): it sits in the cage all act. */
  readonly stays: (uid: number) => void;
  /**
   * Add n to a thing's count (core `hitBonus` under `COUNTED`): every hit after it lands n harder. The Counting Man's
   * count, written by the cage at each turn's start (LN249), and fork left's bite.
   */
  readonly count: (uid: number, n: number) => void;
  /** Set a thing's Cornered (core `hitBonus` status) to n stacks. */
  readonly corner: (uid: number, stacks: number) => void;
  /** One more Starstruck stack on a thing (core `dealsLess` under `STARSTRUCK`): its hits softer until it is caged (B6). */
  readonly star: (uid: number) => void;
  /** It loses its next move (core `hesitate`), and one that winds up in it winds up again in the turn after; false when it had no move to lose. */
  readonly hesitate: (uid: number) => boolean;
  /** A boss is off the air at `n` Fright in this turn, the last of it on `on` (cage/off-air.ts): every one of him loses its next move, told with the Block that stands then and what those moves would have hit for. */
  readonly offAir: (who: readonly number[], on: number, n: number) => void;
  /** Draw n cards (core `drawCards`); returns how many were drawn. */
  readonly draw: (n: number) => number;
  /** Draw n cards in place of n a foe made him let go of (Beast Mode), where a card that draws would draw nothing too; returns how many were drawn. */
  readonly replace: (n: number) => number;
  /** He gains n Block (core `addBlock`). */
  readonly block: (n: number) => void;
  /** He loses n health that Block does not stop (core `loseHp` on the player: the held door). */
  readonly hurt: (n: number) => void;
  /** He heals n health, no higher than his most; returns what he healed. */
  readonly heal: (n: number) => number;
  /** His health now. */
  readonly health: () => number;
  /** The run's row the fight is on (a cell's chalk): the rows of the acts before, each act's boss on one of its own, then the plan's row plus one; 0 off the map (data.ts `runRow`). */
  readonly row: () => number;
  /** How many of its kind came to the fight before it (`Cell.came`). */
  readonly came: (uid: number) => number;
  /** A public event of the cage (`emitMech`, with `about.foe` where one thing is named, and the card where there is one). */
  readonly emit: (ev: CageEvent, n: number, foe?: number) => void;
  /** A thing does what its own rule says (cage/foes), told once: the event `sign`. */
  readonly sign: (sign: FoeSign) => void;
  /** A thing hits him now for `amount`, always: Block stops it, and nothing on it or on him makes it harder or softer (Cornered, Starstruck). */
  readonly strikeFlat: (by: number, amount: number) => void;
  /** What one attack of `amount` from a thing comes to now before Block, as the sign over its head says it: Hard, its count, Cornered and Starstruck in it; `as it says`, nothing of Hard's for the room. */
  readonly lands: (uid: number, amount: number, how?: "as it says") => number;

  // ---- the pool's verbs (A3 r1 contract) ----
  /** The card this port is made for, or null (the turn's end and start, an enemy's word). */
  readonly card: () => CardInfo | null;
  /** Whether no card has been done yet this turn: true while his first card of the turn resolves (Creeped Out lands with it). */
  readonly firstCard: () => boolean;
  /** `loseNerve` with another card named as the Fright's source (LN115): Creeped Out's tick credits the card that gave each stack (synthesis 9.1). Null: no card. */
  readonly loseNerveFrom: (uid: number, n: number, card: number | null) => number;
  /** Set a thing's Starstruck stacks to n (0 takes it off: Meet and Greet's `unstar`). */
  readonly setStars: (uid: number, n: number) => void;
  /** A thing's count now (core `hitBonus` under `COUNTED`). */
  readonly counted: (uid: number) => number;
  /** Lower a thing's count (core `hitBonus` under `COUNTED`) by n, never under 0 (Lose Count). */
  readonly uncount: (uid: number, n: number) => void;
  /** The card this port is made for is used up as its play finishes, whatever its face says (core `useUpAsPlayed`: Squeeze In). */
  readonly useUpCard: () => void;
  /** His Block now, and take n of it off (Barricade); `loseBlock` returns what it took. */
  readonly blockNow: () => number;
  readonly loseBlock: (n: number) => number;
  /** Cards used up this fight (box.ts `usedUp`; the Giveaway's count). */
  readonly usedUp: () => number;
  /** Cards in his hand now. */
  readonly handSize: () => number;
  /** Use up every card of his hand but the kept ones (Empty the Warehouse): returns how many went. */
  readonly useUpHand: () => number;
  /** He chooses up to n cards of his hand for the word `ev`, one at a time (core `beginModuleChoice`), all n where he `must`; the fight waits for him. */
  readonly askHand: (ev: PoolCardEv, n: number, must?: boolean) => void;
  /** He takes cards from the page the word `ev` opens, one at a time (core `beginPick`; ops/picks.ts); the fight waits for him. */
  readonly askPick: (ev: PoolCardEv, n: number) => void;
  /** A thing shows another of its moves, by name, and makes that one at its turn (core `showMove`). */
  readonly showMove: (uid: number, move: string) => void;
  /** One of `pool`, at random on a stream of its own (core `rngKeys.calls`): what a thing calls for in the `round` of its asking. */
  readonly calls: <T>(round: number, pool: readonly T[]) => T;
  /** A card's name, by its uid. */
  readonly cardName: (card: number) => string;
  /** The cards of his hand, in its order. */
  readonly hand: () => readonly CardInfo[];
  /** Every card of his that this fight can still bring him: his hand, his draw pile and his discard pile. */
  readonly deck: () => readonly CardInfo[];
  /** A thing takes a card of his: it is in no pile of his until the thing gives it back (box.ts `held`; cage/foes). */
  readonly take: (card: number) => void;
  /** A card a thing held goes to his discard pile, and not to his hand. */
  readonly letGo: (card: number) => void;
  /**
   * A thing, or a card of his own (Just a Rehearsal), makes something else of a card of his for this fight (cage/made.ts), and it goes to his discard pile, or for
   * `gone` where his used-up cards go; false, with nothing done, for `better` on a card upgraded no further.
   */
  readonly remake: (card: number, to: Remade, n: number) => boolean;
  /** The biggest number on a card of his hand, as its words read now (cage/words.ts `biggestOn`). */
  readonly biggestOn: (card: number) => number;
  /** Cards things took go back to his hand, or past a full hand to his discard pile; and cards his own card takes back. */
  readonly give: (cards: readonly number[]) => void;
  /** The cards he has played this turn that lie in his discard pile, in the order played: used-up cards, and one that came back to his hand, are not among them. */
  readonly playedOut: () => readonly number[];
  /** His prize money now, and pay n of it (I'll Pay You to Get In), as a stop is paid. */
  readonly purse: () => number;
  readonly pay: (n: number) => void;
  /** A thing gives him n prize money (SCP-1779, which has eaten his). */
  readonly earn: (n: number) => void;
  /** One more thing of this kind is in the fight, as one that comes in now: its uid. */
  readonly bring: (kind: string) => number;
  /** These things are out of the fight with no cell to be in, so nothing is paid for them (SCP-6409's pins). */
  readonly fall: (uids: readonly number[]) => void;
  /** The last cell's things, by kind, are on the board again, each as one that comes in now (cage/foes): who, and the turn it is. */
  readonly letOut: (kinds: readonly string[]) => readonly { readonly uid: number; readonly turn: number }[];
  /** How many more the floor has a place for (cage/let-in.ts), and up to n D-Class come in, as anything that comes in on his turn does (FREE PIZZA!): who. */
  readonly places: () => number;
  readonly bringIn: (n: number) => readonly number[];
  /**
   * Of all he has shut in in this fight, by kind in the order they were, everybody but a boss is in the room again at the
   * end of their nerve, about to move as if they had never gone (Group Photo): the place each has in `kinds`, and who it is now.
   */
  readonly bringBack: (kinds: readonly string[]) => readonly { readonly place: number; readonly uid: number }[];
  /** A thing leaves the fight, and no cell has it (You Won a House!). */
  readonly moveOut: (uid: number) => void;
  /** Half of all a thing has goes into an egg of its own at the end of the row (cage/foes/scp_3199.ts). */
  readonly layEgg: (uid: number) => void;
  /** Every card left in his hand goes in the box, less those that stay in it by their own word (box.ts). */
  readonly handToBox: (box: CardUid[]) => void;
  /** The cards of the box go back to his hand (box.ts); the last `kept` of them are the hand he kept, and no extra cards. */
  readonly fromBox: (uids: readonly CardUid[], kept: number) => void;
};

/**
 * The cage's public events (13.1): what the narration tells, `endTurnPlan` carries and a screen draws. The Counting Man's
 * count is the chassis's status event alone (T5 r5 triage F10: a `counted` event of the cage's told it a second time).
 */
export type CageEvent =
  | "ran" | "shut" | "held" | "burst" | "locked" | "calmed" | "cut" | "arrived" | "found" | "prized" | "panicked"
  | "barsUp" | "barsDown" | "hypeUp" | "hypeSpent" | "power" | "megaphone" | "louder"
  | "taken" | "paid" | "paidRungs" | "idle"
  | "tinHype" | "ringHype" | "pleaserHype" | "bullhorn" | "indoor" | "confetti" | "popper"
  | "earplugs" | "wildHype" | "megaphoneHit" | "spareKey"
  // A4 r1 (the fixer): the room's optional step done, as the fight is won or as its pay is taken in place of the prize money.
  | "step"
  // The first card aimed at SCP-096, which saw him look (cage/foes/scp_096.ts).
  | "faced"
  // SCP-035 fell off whoever ran in (cage/foes/scp_035.ts; 2026-12-22).
  | "fell"
  // A4 r3 (the act-three author, 2026-12-21; cage/gate.ts): the Doorman unlocks his cell and changes (LN696); a turn of the script (`n` its turn, LN699, LN711); its limbs derealized (`n` of them).
  | "unlocked" | "script" | "derealized"
  // SCP-3125's second fight (2026-12-25, BRIEF 5.168): its field takes `n` cards from now on, and is gone with the last turn;
  // Beast Mode comes on, `n` cards are drawn in place of those a foe took, and one who got out of a burst has lost its next
  // move (cage/beast-mode.ts); Ruth comes in, and the terminal wakes under her hands.
  | "fieldUp" | "fieldGone" | "beastMode" | "replaced" | "stunned" | "ruthComes" | "terminalWakes"
  // 2026-12-28 (cage/off-air.ts): a boss's name has gone dark over the door, at `n` Fright in one turn (`OffAir`, whole in the event's `about.own`).
  | "offAir"
  // A4 r3 (the integrator, 2026-12-21; cage/field.ts): the antimemetic field discards a card from his hand at random
  // (LN698, LN701); a thing breaking out of the cage breaks bars with its hit (`n` the bars, LN704, LN717, LN719), where
  // a burst used to take every bar at once (its `broken`, gone with that rule).
  | "field" | "breaks"
  // The Hard tuning (2026-12-22): the Doorman's own doors: one swings back on him (`n` the Fright), and what he let in is
  // shut in, which frightens him (`n` the Fright).
  | "swung" | "allOne"
  // 2026-12-22 (cage/ring.ts): a card put to work opens a door in his coat (`n` those open now), and unlocked he reaches through one
  // (`n` how much harder it makes his hits).
  | "keyHung" | "keyTurned"
  // The deals' (cage/deals.ts): what he has played is back in his hand (`n` cards), and a found card is out of the deck.
  // And a loud card has woken the ones asleep in the cage (`n` of them).
  | "back" | "gone" | "woken"
  // The videos' (cage/videos.ts): whatever a door shut in first stays in the cage, and it got out (`n` the rooms it stayed).
  | "sitsDown" | "sitsOut"
  // The card the viewers marked is played first, and works twice; another one is, and the marked one is used up.
  | "worksTwice" | "passedOver"
  // The door stays open for one he called who is not in yet.
  | "awaits"
  // What a thing does by a rule of its own, whole in the event's `about.own` (`FoeSign`; `CagePort.sign` emits it).
  | "sign"
  // A3 r1 contract: a family's own event, "<family>:<name>" ("dread:ticked"), worded by its family's `line`.
  | PoolEvent;
/** A pool family's event: its family's id (or the trophies' or the dares' cage side), a colon, its own name. */
export type PoolEvent = `${FamilyId | "trophies" | "plain" | "dares"}:${string}`;
export const CAGE_EVENTS: readonly CageEvent[] = [
  "ran", "shut", "held", "burst", "locked", "calmed", "cut", "arrived", "found", "prized", "panicked",
  "barsUp", "barsDown", "hypeUp", "hypeSpent", "power", "megaphone", "louder",
  "taken", "paid", "paidRungs", "idle",
  "tinHype", "ringHype", "pleaserHype", "bullhorn", "indoor", "confetti", "popper",
  "earplugs", "wildHype", "megaphoneHit", "spareKey", "step", "faced", "fell",
  "unlocked", "script", "derealized", "fieldUp", "fieldGone", "beastMode", "replaced", "stunned", "ruthComes", "terminalWakes", "offAir", "field", "breaks", "swung", "allOne", "keyHung", "keyTurned", "back", "gone", "woken", "sitsDown", "sitsOut", "worksTwice", "passedOver", "awaits", "sign",
];

/** What an `offAir` event tells besides its Fright: the Block that stood as the name went dark, and what the moves lost would have hit him for. */
export type OffAir = { readonly block: number; readonly blow: number };

/**
 * Why a card word did nothing (the `idle` event's `n` is its place here; T5 r7, looker-screen S9: Check the Locks, Head
 * Count and Mixed Company played where they do nothing said nothing, where A Hundred Days is refused with
 * its reason). Each is said in words.ts `IDLE_SAID`.
 */
export const IDLE_WHY = ["emptyCage", "noPanic", "noPush", "noBars", "noHype", "noCard", "noStatus", "noFright", "shutEmpty", "shutShort", "fewHype", "shutStays"] as const;
export type IdleWhy = (typeof IDLE_WHY)[number];

// ---- the things that ask a question of their own (cage/foes; 2026-12-22) ----------------------------------------------

/**
 * What a thing on the board that asks a question of its own holds in the fight, one shape for all of them, and what every
 * screen sees of it (`CageThing.foe`, all but `own`).
 */
/** SCP-049's slip: the signs his cards are to fit, first to last, and how many of them are filled. */
export type Slip = { readonly signs: readonly ("quiet" | "loud")[]; readonly filled: number };

/** A card by its uid and its name, and the number the fire takes from it. */
export type Burns = { readonly card: number; readonly name: string; readonly n: number };
/** The fire in the Doorman's furnace: the numbers it has burned (`fed`), the last card he played that it can burn, null until he has played one, and each card of his hand it can burn, left to right. */
export type Fire = { readonly fed: number; readonly last: Burns | null; readonly hand: readonly Burns[] };

export type FoeState = {
  /** Its key: whose question it is. */
  readonly ask: string;
  /** The number on it. */
  n?: number;
  /** The cards it holds, by uid. */
  holds?: readonly number[];
  /** The thing it goes with, by uid. */
  with?: number;
  /** The last card he aimed at it this turn, by uid, for one whose rule works on that card (cage/foes/scp_914.ts). */
  card?: number;
  /** How many Wrong Copies have come out of it in this fight (cage/foes/scp_914.ts). */
  copies?: number;
  /** The push it has gathered in this fight, more than its own number; gone once it gets out (rules.ts `pushOf`). */
  gathered?: number;
  /** How its own rule has taken the move it shows: it fell off whoever ran in, and that move is gone (cage/foes/scp_035.ts), he writes a full slip down, and it is gone too (scp_049.ts), or it was asked to wait, and waits (penguin.ts). */
  lostBy?: "fell" | "writes" | "asked";
  /** The steps it has come nearer to him in this fight, for where it stands. */
  steps?: number;
  /** The steps it still has to go to be right behind him, where it strikes (cage/foes/scp_1471.ts). */
  away?: number;
  /** How many cards that are not aimed at it it still lets pass before the next one moves it (cage/foes/scp_173.ts). */
  lets?: number;
  /** How many of them it lets pass counted from the start, by what he carries. */
  most?: number;
  /** The cards in its memory, of the three it holds (cage/foes/scp_079.ts). */
  memory?: number;
  /** The times it has halved, an egg each time: its push is halved as often (cage/foes/scp_3199.ts). */
  halved?: number;
  /** It is still an egg (cage/foes/scp_3199.ts). */
  egg?: true;
  /** How much bigger its next explosion is than its first (cage/foes/penguin.ts). */
  grown?: number;
  /** The prize money it has eaten in this fight, and how much harder it pushes for it (cage/foes/lizard.ts). */
  ate?: { readonly money: number; readonly push: number };
  /** How many more of its kind have come out of it (cage/foes/gull.ts). */
  brought?: number;
  /** The slip he holds out (cage/foes/scp_049.ts). */
  slip?: Slip;
  /**
   * The chains it hangs on (cage/foes/scp_2317.ts): how many are off, of how many, and how much harder it pushes for each.
   * `sprung`: which of them came off as this turn started, counted from 0, null for none; absent in a fight saved before
   * its lock was thrown. `thrown`: whose locks the Doorman has thrown.
   */
  chains?: { readonly off: number; readonly of: number; readonly each: number; readonly sprung?: number | null; readonly thrown?: readonly number[] };
  /** The fire he feeds with his cards (cage/foes/gate_fire.ts), from his first turn with it on. */
  fire?: Fire;
  /** It slips a door in this room (`CaseData.slips`). */
  slips?: true;
  /** Its rule is done for this fight, and its hover says so (cage/foes `spent`). */
  spent?: true;
  /** What it alone reads, never shown. */
  own?: { readonly [key: string]: number };
};

/** The ways a thing gets out of the cage with no burst (rules.ts `getOut`), each a sign: the thing it is on is loose again. */
export const OUT_KINDS = [
  "slips",
  "stepsOver",
  "pulled",
  "stepsOut",
  "letOut",
  "walksOut",
  "wearsDoor",
] as const;
export type OutKind = (typeof OUT_KINDS)[number];

/** What else a thing does by a rule of its own, one a line; its words are in cage/foes/words.ts. */
export const ACT_KINDS = [
  "follows",
  "shutsDoor",
  "noBars",
  "walksIn",
  "rams",
  "strikes",
  "snaps",
  "cuts",
  "sits",
  "types",
  "barks",
  "rolls",
  "handsBack",
  "harder",
  "misses",
  "forgets",
  "caps",
  "takes",
  "givesBack",
  "burns",
  "eatsInside",
  "eatsOutside",
  "stepsIn",
  "tomorrow",
  "swells",
  "copies",
  "overflows",
  "comesUp",
  "caught",
  "sinks",
  "ticks",
  "blots",
  "fills",
  "refines",
  "doubles",
  "wrecks",
  "feeds",
  "halves",
  "leaves",
  "winds",
  "windsLong",
  "lays",
  "hatches",
  "learns",
  "chainOff",
  "throws",
  "leans",
  "breaksIn",
  // The small fry (2026-12-24).
  "pops",
  "eatsBar",
  "sorry",
  "topples",
  "eatsMoney",
  "coughsUp",
  "politely",
  "explodes",
  "shoots",
  "brings",
  "overIt",
  "strips",
  // SCP-2303, at a card he keeps (2026-12-24).
  "blanks",
  // A net that is full (security.ts).
  "drops",
  "fetches",
  // SCP-1175, at whoever runs in (2026-12-25).
  "butts",
] as const;
export type SignKind = OutKind | (typeof ACT_KINDS)[number];

/**
 * What a thing does by a rule of its own, said once, as it does it: the event `sign` carries it whole, the log words it
 * (cage/foes/words.ts), and the page draws it before his play or his turn's end from the same event on a copy.
 */
export type FoeSign = {
  /** Who does it. */
  readonly foe: number;
  readonly kind: SignKind;
  /** What it does it to: a thing or a card by its uid, the cards left in his hand (`n` is for each), the cage's bars, or a cell by its place among this fight's. */
  readonly on: { readonly thing: number } | { readonly card: number } | { readonly cards: readonly number[] } | { readonly bars: number } | { readonly cell: number };
  /** The number that will happen. */
  readonly n?: number;
  /** Whom it reaches, where it is on a card and lands on things: the barking on everything that hears the noise. By uid. */
  readonly to?: readonly number[];
  /** Of a turn's end told ahead (cage/foes/forecast.ts `burstOnly`): only the cage that bursts brings it, and the door he may hold in its place does not. In no event of the log. */
  readonly burst?: true;
};

/** What the end of a turn did (2.5, 2.6), for tests and the forecast: the door's mark (null for an empty cage), who it shut in or let out, and the health paid. */
export type EndResult = { readonly mark: TurnMark | null; readonly shut: readonly number[]; readonly out: readonly number[]; readonly paid: number };

/** The trophies the cage reads (3.1, 3.2, 8.4), by key: true where the run holds it. Read from `es.run.relics` at each call. */
export type Trophies = Readonly<Record<TrophyKey, boolean>>;

/** What every rule is given beside the state and the port: the tuning and the run's trophies. */
export type RuleCtx = { readonly t: CageTuning; readonly r: Trophies; /** The run is on Hard. */ readonly hard?: true; /** The enemy ids that ask nothing in this room (`CaseData.plain`). */ readonly plain?: readonly string[]; /** The enemy ids that slip a door in this room (`CaseData.slips`). */ readonly slips?: readonly string[]; /** The heads in the cage pair off (cage/rules.ts `pairOf`). */ readonly pairsOff?: true; /** The cards in his hand that hush the others and save up their Loud (`saves`). Absent with none. */ readonly saving?: readonly number[] };

/** Whether what is in the cage hears a card's noise now: not with Earplugs, nor what Hold It In's better face lets out. */
export const cageHears = (s: CageState, ctx: RuleCtx): boolean => !ctx.r.earplugs && s.unheard !== true;

// ---- the dare's fight state and run state (6, 13.2) ----------------------------------------------------------------

/**
 * One open dare: what it bets on (a head count, or bars to spare where it is `tight`), its forfeit and its pay, the card that took it, and `from`, the number of
 * this turn's marks there were as it was taken (`CageState.marks`): only a mark at that place or after it judges it
 * (13.2; a door shut before a dare never judges it). A dare carried into a later turn reads from 0.
 */
export type OpenDare = {
  readonly bet: number;
  readonly forfeit: number;
  readonly pays: number;
  readonly card: number;
  from: number;
  // The cards round's bets (2026-12-22), each absent on any other dare, and on every dare of a fight saved before them.
  /** `bet` is the most bars to spare a door that wins it shuts with, not the heads it shuts on. */
  readonly tight?: true;
  /** A dare on a door with no panic in the cage (dare/clean.ts). */
  readonly clean?: true;
  /** A dare on a door that shuts with his hand empty (dare/empty.ts; 2026-12-24). */
  readonly empty?: true;
};

export type DareState = {
  open: OpenDare[];
  /** Forfeits booked by dares lost this turn: each lands at the next turn's start, or at the next fight's first turn. */
  due: number[];
  /** The health the forfeits owed from the last fight took as this one began, past the Block he started it with; absent for none owed. */
  took?: number;
  /** The Stunt Mat has taken a forfeit this fight: it takes only the first. */
  mat: boolean;
  /** The prize money the dares won this fight have paid; absent for none. */
  paid?: number;
};

/**
 * What the dares left for the next fight: the forfeits of dares lost as a room cleared, landing at its first turn.
 */
export type DareRun = {
  owed: number[];
  /** What the dares won in the last fight paid in it; absent for none. */
  paid?: number;
};

/** How one dare is judged by the marks after it (`dare/judge.ts`): won by a door of at least its bet, lost by a smaller door or a burst, or still open. */
export type Verdict = "won" | "lost" | "open";

/**
 * This turn's marks, as the dare reads them: the cage's `marks` in `es`, read and never written (L62 is the engine's
 * comparison of the cage's JSON before and after every dare member). The one place a risk module reads the defining
 * module's state, because a door shut in the middle of a turn that clears the room runs no turn end, so nothing is
 * heard (G3, LN248). Empty before the cage keeps state.
 */
export function turnMarks(es: Pick<EncSim, "enc">): readonly TurnMark[] {
  const s = es.enc.mech?.[CAGE] as { readonly marks?: readonly TurnMark[] } | null | undefined;
  return s?.marks ?? [];
}

// ---- tuning: `content.tuning.mech.cage` and `content.tuning.mech.dare` --------------------------------------------

/**
 * The cage's numbers and switches at the synthesis's draft numbers. Each switch names a fork's arm (17) or a rule's
 * other way (16.5): an arm or an override reaches each by path (`tuning.mech.cage.doorPrice`).
 */
export type CageTuning = {
  /** LN7, as given: A Hundred Days chalks this many days on its cell's door (section 5). Its comment in cage/tuning.ts is the owner's row. */
  readonly hundred: number;
  /** Fork door-price: health he pays for each bar a held door is short (2.6). */
  readonly doorPrice: number;
  /** Fork door-price's third arm: "none" offers no held door. */
  readonly door: "held" | "none";
  /** Fork cell-bars: a cell takes every bar, or only the bars it needs (Scaffolding and The Perfect Lock are this arm, for a door or a fight). */
  readonly cellBars: "every" | "needed";
  /** Fork hype-rule: Hype read by named cards only, or every aimed card frightens its target by his Hype too. */
  readonly hypeRule: "none" | "aimed";
  /** Fork push: every thing's push, bps of its data's (10000: about a third of its nerve). */
  readonly pushBps: number;
  /** How much harder each thing pushes on Hard, by act; one that pushes nothing still does (content/hard.ts). */
  readonly hardPush: readonly [number, number, number];
  /** Fork left: nothing happens to a thing left half frightened; it is Cornered once more as his turn ends; or it bites (hits harder by its class's `bite`) each turn it is left. */
  readonly left: "none" | "cornered" | "bite";
  /** Fork left's third arm: what a half-frightened thing adds to its hits each turn it is left, by class. */
  readonly bite: Readonly<Record<ThingClass, number>>;
  /** What each time a thing got out adds to its hits, bps of its shown hit (2.6: half again; fork left reads a quarter too). */
  readonly cornerBps: number;
  /** What a burst leaves a thing's Fright at, bps of its nerve (2.6: half). */
  readonly burstBps: number;
  /** Panic (2.1): Fright past the nerve pushes; "off" is 16.5's arm. */
  readonly panic: "on" | "off";
  /** What "each Loud of 3 or more" reads: a card whose own Loud is this or more (8.2: 3). */
  readonly bigLoud: number;
  /** The first hand holds a quiet Block card when the deck has one (2.2, promise 13). */
  readonly firstHandBlock: boolean;
  /** The Tickle Monster's Hype at a fight's start; The Bullhorn's Loud more; The Stick of Chalk's Fright; Ring Light's Hype; Crowd Pleaser's Hype; Many-Armed Coat's door price (3.1, 3.2, 8.4). */
  readonly tin: number;
  readonly bullhorn: number;
  readonly chalk: number;
  readonly ringLight: number;
  readonly pleaser: number;
  readonly spareKey: number;
  /**
   * Party Popper (8.4; T5 r8, looker-rules finding 1): it draws a card at the `popperNth` card each turn whose Loud lands
   * at `popperLoud` or more. Drawing at the first loud card of any size, it drew a card almost every turn from the
   * starter's own Surprise! (LN139, LN297).
   */
  readonly popperLoud: number;
  readonly popperNth: number;
  /** What share of all a boss can take puts his name out in one turn, in basis points, where he has none of his own (`ThingData.offAir`); 0: no name ever goes dark (cage/off-air.ts). */
  readonly offAir: number;
};

/** The dare's numbers (section 6). */
export type DareTuning = {
  /** A lost dare's forfeit, in health. */
  readonly forfeit: number;
  /** What each dare already open adds to a new one's forfeit. */
  readonly step: number;
  /** Prize money a won dare pays for each head of its bet. */
  readonly paysPerHead: number;
};

/** The relic ids the modules read (3.1, 3.2, 6, 8.4): each is the pack's relic of that key under the pack's prefix. */
export type BuiltTrophyKey =
  | "indoor" | "bullhorn" | "earplugs" | "padlock" | "spare_key" | "padded" | "chalk" | "popper"
  | "biscuit" | "ring_light" | "confetti" | "pleaser"
  | "stunt_mat" | "double" | "mixed_bag";
/** The probe's fifteen, in its order: the pack's relics today. */
export const BUILT_TROPHY_KEYS: readonly BuiltTrophyKey[] = [
  "indoor", "bullhorn", "earplugs", "padlock", "spare_key", "padded", "chalk", "popper",
  "biscuit", "ring_light", "confetti", "pleaser",
  "stunt_mat", "double", "mixed_bag",
];
/**
 * The pool's new trophies (A3 r1 synthesis 6), less the four that wait on ask A3-run-trophies (bible/plan.ts `WAITING`).
 */
export const POOL_TROPHY_KEYS = [
  "boombox", "creepy_doll", "bedtime", "glow_stick", "clicker", "toolbox", "hard_hat", "poker_chip", "gift_bag", "donation_box",
  "snack_bag", "clipboard", "night_vision", "whistle", "laugh_track", "catch_release", "foam_finger", "velvet_rope", "name_tags",
  "folding_chairs", "gaffer", "tally_wall", "prop_box", "sticky_note", "teleprompter", "studio_audience", "echo_chamber",
  "night_light", "blackout", "collector_shelf", "prize_wheel", "turnstile", "reading_glasses", "second_camera", "seekers_lamp",
  "clown_car", "commentary", "late_checkout", "prize_budget", "found_footage", "clearance",
  // A3 r2 (judge-bold B19): the go-all-in carry of the turn's Loud, at the boss tier.
  "feedback_loop",
  // A3 r2 referee (G2, LN177): the Giveaway's trophy that makes its count, at the rare tier.
  "must_go",
  // 2026-12-28: five good for anybody.
  "sticky_fingers", "top_hat", "newton", "baby_monitor", "oven_mitts",
] as const;
export type PoolTrophyKey = (typeof POOL_TROPHY_KEYS)[number];
export type TrophyKey = BuiltTrophyKey | PoolTrophyKey;
/** Every trophy key the modules may read: a key the run holds no relic of reads as not held. */
export const TROPHY_KEYS: readonly TrophyKey[] = [...BUILT_TROPHY_KEYS, ...POOL_TROPHY_KEYS];
/** The trophies the dare reads; every other is the cage's (Crowd Pleaser's Hype is the cage's to give, 13.3). Prize Budget's forfeit is the dare's. */
export const DARE_TROPHIES: readonly TrophyKey[] = ["stunt_mat", "prize_budget"];

/** The content's tuning with the modules' numbers under `mech` (core's `Tuning` has no `mech` field). */
export type BeastTuning = Tuning & { readonly mech: { readonly cage: CageTuning; readonly dare: DareTuning } };

/** A thing's uid as the state keys it. */
export const key = (uid: EnemyUid | number): string => String(uid);

/** Plain JSON, checked at compile time: every state type above must be assignable to it. */
export type IsJson<T extends Json> = T;
export type _CageStateIsJson = IsJson<CageState>;
export type _CageRunIsJson = IsJson<CageRun>;
export type _DareStateIsJson = IsJson<DareState>;
export type _DareRunIsJson = IsJson<DareRun>;
export type _FamStatesIsJson = IsJson<FamStates>;
export type _FoeSignIsJson = IsJson<FoeSign>;
