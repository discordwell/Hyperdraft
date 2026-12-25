// The contract of beast's client on the cage (the T7 architect, round 10, 2026-12-15): the shapes every file of the
// client is typed on, the names the files share (figures, zones, drop targets, controls, value fields, glyphs, art keys,
// frame tags) and what each file exports. The client is the shell's (packages/shell/src/game.ts) over the chassis with
// beast's pack, as the client template is. A fight is the chassis's turn: cards played one at a time, an aimed card
// dragged onto a loose thing, then one of the pack's own ends of the turn, each its own control (synthesis 2.5, 2.6:
// "End turn: shut the door on two", and when the cage is short "End turn: hold the door (take 4)" beside "End turn: the
// cage bursts (2 get out)"). The client stages nothing of its own: v0.5's door switch went with the pen.
//
// Round 1's contract (the pen) is at the tag beast-v0.5 (d6710594b, yard/games/beast/client/shape.tsx). Every file a unit
// ports from there keeps what is free of the pen and redraws the rest on the cage. The units each own their files
// (run/results/T7/r10/p0/architect.md) and change this file only by asking for it in their report: a shape changed by
// one unit is a break for the others. Section numbers are docs/yard/beast/mechanic/synthesis.md's; "the packet" is
// docs/yard/beast/style/packet-gloss.md.
//
// G2 (the architect, 2026-12-17; run/results/G2/r1/p0/architect.md): the client grows from the slice to the whole screen
// list (bible/screens.json). What the pack does not hold yet (Acts 2 and 3, a boss's trophies, Ruth held, the last boss
// and Day One) is drawn on one fixture, the three acts (fixtures.ts), carried in the state as a run flag, so `BeastState`
// stays the pack's own. The section "G2" at the end of this file holds the new shapes and names; the units own the
// files the architect's report names and change this file only by asking for it in their report.

import type { ReactNode } from "react";
import type { Action, CaseId, Difficulty, EncounterView, EnemyView, Game, GameEvent, GameState, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Drawn, FigureId, Legal, Rect, Send, ShellState, Size, StageScene } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { AmountNow } from "../mechanics/cage/now.ts";
import type { Beside, CageThing, CageView, DoorForecast, FamilyMark, ThingMark } from "../mechanics/cage/words.ts";
import { BLAST } from "../mechanics/cage/foes/penguin.ts";
import type { FieldAhead } from "../mechanics/cage/field.ts";
import type { DoorsDo } from "../mechanics/cage/gate.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import type { Opens } from "./last-opens.ts";
import type { Awaited } from "./quiet.ts";
import type { DoorPayload, FoeSign, GateStage, ThingClass, TrophyKey } from "../mechanics/types.ts";

export type { CageThing, CageView, DareView, DoorForecast, DoorPayload, FamilyMark, FoeSign, ThingClass, ThingMark };

/** An end of the turn the page offers: the cage's door ends (`press`, `hold`). */
export type EndPayload = DoorPayload;
/** The page's ends in the order it lays them: the press first, then the held door. */
export const END_PAYLOADS: readonly EndPayload[] = ["press", "hold"];

// ---- the state, the actions and the events (engine.tsx) ---------------------------------------------------------------

/**
 * The whole state: the pack's own (core's `GameState`). Nothing is staged in the client: both ends of the turn are the
 * pack's legal actions (`endTurn:press`, `endTurn:hold`), each drawn as its own control.
 */
export type BeastState = GameState;
/** What a player does: the pack's own action, by the pack's own key (`play:3:e1`, `endTurn:press`, a map stop, a reward). */
export type BeastAction = Action;
export type BeastEvent = GameEvent;

// ---- what a player may see (engine.tsx `observe`, the turn built by turn.tsx) -----------------------------------------

/**
 * One end of the turn the pack offers now (cage `endTurn.menu`: `press` always in a fight turn, `hold` only while the
 * cage is short and holding would not end the run), as the press would play it. Read from core's `endTurnPlan(game,
 * state, payload)` and its `mech` events, the cage's `DoorForecast` and the observation's `endTurnNames`. What is shown
 * is what happens: the frames runner and `screen.truth` hold every number here to the step.
 */
export type EndOffer = {
  readonly payload: EndPayload;
  /** The pack's legal key: `endTurn:press`, `endTurn:hold`. */
  readonly key: ActionKey;
  /** The pack's own name for it (`endTurnNames[key]`): "End turn", "End turn: shut the door on two", "End turn: hold the door (take 4)", "End turn: the cage bursts (2 get out)". */
  readonly name: string;
  /** What the door does: nothing (the cage is empty), shuts (the bars hold, or he holds it), or bursts. `holds`: only what stays in the cage is in there (`stays`), and it is kept in. `open`: the bars hold and Foot in the Door keeps the door open, so what is in the cage waits there (2026-12-24). */
  readonly does: "none" | "shut" | "burst" | "holds" | "open";
  /** The Fright a cage that bursts at this end gives everything (Stampede, 2026-12-24); absent with none. */
  readonly tramples?: number;
  /** Whoever gets out of the burst makes no move (Stampede, 2026-12-24; Beast Mode, 2026-12-25). */
  readonly stuns?: true;
  /** Holding the door takes his foot out of it first (Foot in the Door, 2026-12-24). */
  readonly footOut?: true;
  /** After it nobody is left to move: all there is is shut in, waits in the cage, got out of it and is stopped (`stuns`), or does nothing on its own turn. */
  readonly still?: true;
  /** What stays in the cage whatever the door does (SCP-2317, 2026-12-24): how many bars it breaks at this end, what it `hits` for past them as they burst, before his Block, and whether one more chain then comes off it. */
  readonly stays?: { readonly name: string; readonly breaks: number; readonly hits: number; readonly loosens: boolean };
  /** The health holding costs (Block does not stop it); 0 for any end that is not `hold`. */
  readonly takes: number;
  /** The Hype holding takes before any health (Crowd Barrier), and the Hype the hits after this end give him (Reaction Shot), a move hidden from him left out. */
  readonly hype: { readonly pays: number; readonly gets: number };
  /**
   * What this end takes from his health, as the one number its control says (main's fresh player, 2026-12-22): a held
   * door's price (`takes`), what gets past the bars and his Block (`hits.afterBlock`) and the forfeit of a dare it loses,
   * whenever that is taken. With `hits.unknown`, the part he can know.
   */
  readonly costs: number;
  /** How much of `costs` he still has after it, for it is taken as his next fight starts (`dare.owed`); absent for none. */
  readonly later?: number;
  /** The things the door shuts in as one cell, and the things a burst lets out (each Cornered once more). By uid. */
  readonly caught: readonly number[];
  readonly out: readonly number[];
  /** Those of `caught` and `out` that are loose now and walk into the cage by themselves before the door is judged (SCP-650). By uid. */
  readonly walksIn: readonly number[];
  /** How many get out of the door as it shuts, by a rule of their own (mechanics/cage/foes `slips`). */
  readonly slips: number;
  /** The door clears the room: the fight is won at the press, and nothing hits him first (mechanics/cage/foes `last`). */
  readonly clears: boolean;
  /**
   * The things' hits on him after this end: all of it, what gets past his Block, and whether a part cannot be known; and
   * `bars`, what the bars take of it first (A4 r3; LN704, LN719: a thing that got out breaks a bar for each point of its
   * hits, and only the rest reaches his Block), core's plan `taken`.
   */
  readonly hits: { readonly total: number; readonly bars: number; readonly afterBlock: number; readonly unknown: boolean };
  /**
   * The bars that stand once the door has shut (`does: "shut"`), or, after a burst, once what got out has broken its share
   * of them on the things' turn (A4 r3; LN717: the bars past its hits stay up), or, with nothing in the cage, all of them
   * but those a guard cuts. For a shut door: none where the cell takes every bar, more under
   * Scaffolding, whose cell takes only the bars it needs, or The Perfect Lock, whose door leaves half the bars it did not
   * need, and any that go up as the door shuts (Folding Fence, Scaffolding past the first). The module's own turn end,
   * on a copy.
   */
  readonly barsLeft: number;
  /**
   * What the cell takes of the bars standing as the door shuts (`does: "shut"`; none otherwise), so its line gives the
   * reason the rules give: `spare`, the bars past the push, which the cell did not need; `kept`, those of the standing
   * bars it leaves (none, all of `spare` under Scaffolding, half of them under The Perfect Lock, every bar under No Bar
   * Wasted where the door needs them all); `taken`, the rest of them. The
   * rest of `barsLeft` went up as the door shut. Regression (A3 r2, the verifier): the line named The Perfect Lock while
   * another card left the bars, and said the cell took only what it needed of bars Folding Fence put up.
   */
  readonly cellBars: { readonly spare: number; readonly kept: number; readonly taken: number };
  /** What this end does to the Doorman by his own doors (mechanics/cage/gate.ts `doorsAhead`; 2026-12-22); null with nothing. */
  readonly doors: DoorsDo | null;
  /** This end takes the last of his health, so the run ends, never told from a hidden move. */
  readonly endsRun: boolean;
  /** The card SCP-106 takes with him as this end is pressed (mechanics/cage/foes/scp_106.ts), by its name; absent where he takes none. */
  readonly sinks?: { readonly card: number; readonly name: string };
  /** The dares this end judges: each won one's pay, each lost one's forfeit (next turn's start), each owed at the next fight. */
  readonly dare: { readonly won: readonly number[]; readonly lost: readonly number[]; readonly owed: readonly number[] };
  /** In a room one hand long, which this end ends: whether it only walks on (mechanics/cage/one-hand.ts `walksOn`), and the signs whose prize he then takes home. */
  readonly oneHand?: { readonly walks: boolean; readonly pays: NonNullable<CageView["oneHand"]>["rungs"] };
};

/** Its nerve is gone and something keeps it out of the cage, so it has its hand up. */
export const handUp = (x: Pick<CageThing, "waits" | "fright" | "nerve" | "foe">): boolean => x.waits === true && x.foe?.n === undefined && x.fright >= x.nerve;

/** What holds the door beside the bars that stand: what is loose under Tug of War, and his Block after Brace Yourself (`Beside`, 2026-12-24). */
export const besides = (c: Beside): number => (c.pull ?? 0) + (c.braced ?? 0);

/**
 * What the cage's plate counts against the push: the bars the door is judged on, with what holds beside them
 * (`besides`), and fewer than are up while SCP-4975 is in the cage (`CageView.counted`).
 */
export const barsDrawn = (c: Pick<CageView, "bars" | "counted"> & Beside): number => Math.min(c.bars + besides(c), c.counted?.inside === true ? c.counted.bars : Infinity);

/** The rods of the open cage: every bar up, how many of them count at the door, the rest pale from the turn they go up (`Rods.old`) and how tall a wall somebody in the room asks for (`Rods.wall`). */
export const rodsOf = (c: Pick<CageView, "bars" | "counted" | "things"> | null): { readonly up: number; readonly old: number; readonly wall: number } => ({
  up: c?.bars ?? 0,
  old: c?.counted?.bars ?? Infinity,
  wall: Math.max(0, ...(c?.things ?? []).map((x) => (x.foe?.bars !== undefined && "wall" in x.foe.bars ? x.foe.bars.wall : 0))),
});

/** The day a thing waits for by its own rule (mechanics/cage/foes/squonk.ts, white.ts, kennel_dog.ts): "tomorrow" today, then his next card; null for one that waits for none. */
export const dueOf = (x: Pick<CageThing, "foe">): "tomorrow" | "next" | null => (!["squonk", "white", "kennel_dog"].includes(x.foe?.ask ?? "") || x.foe?.n === undefined ? null : x.foe.n > 0 ? "tomorrow" : "next");
/** Where Fright past its nerve goes by a thing's own rule, when that is no panic on it (mechanics/cage/foes `passes`): null for one it panics. */
export const pastGoes = (x: Pick<CageThing, "foe" | "inCage">): "lost" | "rolls" | null => (x.foe?.ask === "chair" ? "rolls" : (x.foe?.ask === "squonk" || x.foe?.ask === "white") && !x.inCage ? "lost" : null);

/** Why a thing loses its next move: by its own rule (`FoeState.lostBy`), or by the mark it wears (mechanics/cage/words.ts `MARKS`), a prize, that it stopped one short of its nerve (Cliffhanger), or that the Doorman who let it in hits this turn. Null for none of them. */
/** `asked`: it waits because he aimed a card at it, and what its next explosion then is (mechanics/cage/foes/penguin.ts). `shoots`: it makes its move, but at another in place of him, for that much Fright (scout.ts). */
/** `still`: it winds up, so the blow comes all the same, for so much and so many turns off (mechanics/cage/words.ts `CageThing.still`); `by`: why it loses this turn. */
type LostWhy = "prize" | "stopped" | "turn" | "fell" | "writes";
export type LostBy = LostWhy | { readonly asked: number } | { readonly shoots: number } | { readonly still: number; readonly turns: 1 | 2; readonly by: LostWhy | null } | null;
export function lostBy(x: Pick<CageThing, "marks" | "foe" | "still"> | null): LostBy {
  const own = x?.foe?.lostBy, shot = x?.foe?.shoots;
  if (own === "asked") return { asked: BLAST.hit + (x?.foe?.grown ?? 0) };
  if (x?.still !== undefined) return { still: x.still.n, turns: x.still.turns, by: own ?? (["prize", "stopped", "turn"] as const).find((id) => x.marks.some((m) => m.id === id)) ?? null };
  return own ?? (["prize", "stopped", "turn"] as const).find((id) => x?.marks.some((m) => m.id === id)) ?? (shot === undefined ? null : { shoots: shot.n });
}
/**
 * The marks a thing's plate draws: all but the small house over its own head (signs.tsx `Houses`). With a card held, whether it
 * would be one of a pair in the cage or left over (A Cell for Two) is as the card leaves it. `onBody`: those its figure wears as
 * it is drawn now (the net at a guard's side), which need no second sign.
 */
export function plateMarks(x: Pick<CageThing, "marks">, after: Pick<ThingAfter, "pair"> | null = null, onBody: readonly ThingMark["id"][] = []): readonly ThingMark[] {
  const marks = x.marks.filter((m) => m.id !== "moved" && !onBody.includes(m.id));
  return after === null ? marks : [...(after.pair === undefined ? [] : [after.pair]), ...marks.filter((m) => !isPairing(m))];
}

/** Whether a mark says how a thing pairs off in the cage (A Cell for Two). */
export const isPairing = (m: ThingMark): boolean => m.id === "paired" || m.id === "leftOver";

/** A blow that a card of his brings down on him as it is done: whose, whole, and what his Block leaves of it. */
export type Blow = { readonly kind: "strikes" | "snaps"; readonly by: number; readonly n: number; readonly left: number };
/** One thing after a play: its numbers, and how many of each stacking mark it then holds, by the mark's id (none of a mark left out). `titles`: what the chips of its cards' own marks are then titled. `waits`: it has its hand up (`handUp`). `due`: when it runs in by its own rule (`dueOf`). `leans`: it pushes on the bars from outside (`CageThing.leans`). `atLeast`: the card also gives it all its move would hit for, and that move is hidden, so the rest is the known part. `pair`: how it then pairs off in the cage. `works`: the card a machine then has in it, and what it will make of it (`Works`). `move`: its next move as its sign would then say it, only where the card changes it (a prize, a look at SCP-173 or SCP-096) and only where the sign shows it now. */
export type ThingAfter = { readonly fright: number; readonly panic: number; readonly push: number; readonly inCage: boolean; /** The steps it then still has to go (`FoeState.away`). */ readonly away?: number; /** The cards it then still lets pass, and what it then hits for (`FoeState.lets`, SCP-173). */ readonly lets?: number; readonly snaps?: number; readonly marks?: Readonly<Record<string, number>>; readonly titles?: Readonly<Record<string, string>>; readonly waits?: true; readonly due?: "tomorrow" | "next"; readonly leans?: true; /** What it then pulls for (`CageThing.pulls`). */ readonly pulls?: number; /** Its push then does not count (`CageThing.idle`). */ readonly idle?: true; /** Its Fright is where the cage's burst would leave it as the turn ends (Stampede, 2026-12-24). */ readonly burst?: true; readonly atLeast?: true; /** It ran in and walked straight out of a door so many bars short (mechanics/cage/foes/guard.ts). */ readonly walks?: number; readonly pair?: ThingMark; readonly works?: Works; readonly move?: { readonly intent: EnemyView["intent"]; readonly statuses: EnemyView["statuses"]; readonly lost: LostBy } };

/** A card he played this turn that a play gives back to him, as it is then: what its horn says, what Hold It In keeps in of that, and whether it is a tier better. */
export type TakenBack = { readonly uid: number; readonly loud: number; readonly hushed?: number; readonly better?: true };

/** One who would come into the room: who, and its line in the cage's view as it stands there. */
export type Arrival = { readonly uid: number; readonly enemy: string; readonly name: string; readonly x: CageThing };
/**
 * What one card would do if played now, read by playing it on a copy of the state (2.4: the push a thing will have is on
 * the screen before the play that pushes it past its nerve). The cage's numbers and his Block only: a card that draws
 * shows nothing of what it would draw. Each thing by uid.
 */
export type PlayPreview = {
  readonly bars: number;
  /** Which of the bars count at the door after the play, as `CageView.counted`. */
  readonly counted?: NonNullable<CageView["counted"]>;
  /** What then holds the door beside them (`CageView.pull`, `CageView.braced`). */
  readonly pull?: number;
  readonly braced?: number;
  readonly push: number;
  /** What the cage pays after the play (`CageView.pays`); of each cell that stands shut now, in its place, 0 for one the play empties. */
  readonly pays: CageView["pays"];
  /** What a one-hand room's signs would say after the play (`CageView.oneHand`). */
  readonly oneHand?: CageView["oneHand"];
  /** The cards a won fight would give after the play, and the cell that wears them (`CageView.offer`). */
  readonly offer?: CageView["offer"];
  readonly door: DoorForecast;
  /** Who sleeps in the cage after the play, and what they push with if it wakes them (`CageView.stored`). */
  readonly stored?: CageView["stored"];
  readonly block: number;
  /** His health after the play: Stage Dive with nobody in the cage costs some of it. */
  readonly hp: number;
  /** His Hype after the play, as the cage holds it, whether or not the cage's view shows it (LN675). */
  readonly hype: number | null;
  readonly noise: number | null;
  /** The Stick of Chalk's Fright still waiting for his next card after the play (`CageTurn.chalk`). */
  readonly chalk: number;
  /** The things this play sends running into the cage (2.4: at their nerve, after the card's act). */
  readonly runsIn: readonly number[];
  /** The things a door shuts on in the middle of the turn, as this play is done. */
  readonly shutsIn: readonly number[];
  /** The things shut in in this fight that step back into the cage (Group Photo, 2026-12-24), by the uids they were shut in under. Absent where none does. */
  readonly returns?: readonly number[];
  /** The room's bonus, where the play is what loses it, or has it back (2026-12-24): one of the room moves out, a door is opened again. */
  readonly bonus?: "lost" | "back";
  /** Who moves out into his next fight (You Won a House!, 2026-12-24), and whether it waits in the cage there. */
  readonly moves?: { readonly uid: number; readonly caged: boolean };
  /** He is then in the cage himself (`CageView.heHides`). */
  readonly heHides?: true;
  /** Who changes places, of a card that swaps two: the one that runs in and the one that gets out for it (mechanics/cage/index.ts `swapsAt`). */
  readonly swaps?: { readonly in: number; readonly out: number };
  /** Whom the card lets into the room (FREE PIZZA!), by the uids they then have, each as it stands there. Absent where nobody comes. */
  readonly arrives?: readonly Arrival[];
  /** The card is in his hand again once it is done (Got Your Nose!, the Thing in Gold). */
  readonly back?: true;
  /** It opens a page to pick cards from before anything of it is done (pick-page.tsx). The rest is what stands once it is done with one card taken, but for his Hype: what he spends is his to choose there. */
  readonly opens?: true;
  /** The cards of this turn that come back to his hand with it (Just a Rehearsal), in the order played. Absent where none does. */
  readonly comesBack?: readonly TakenBack[];
  /** What the things' own rules do as the card plays, and what they would then do as he ends the turn (`CageTurn.signs`). */
  readonly does: readonly FoeSign[];
  readonly signs: readonly FoeSign[];
  /** The blow this play brings down on him as it is done, by the sign that says it, whole and as much of it as gets past his Block (mechanics/cage/foes/scp_1471.ts, scp_173.ts); absent with none. */
  readonly strikes?: Blow;
  /** The cards an antimemetic field takes from his hand as this play is done (cage/field.ts): how many, never which. */
  readonly takes: number;
  /** `CageTurn.typed` after the play, and `CageTurn.runs`. */
  readonly typed: Readonly<Record<string, number>>;
  /** `CageTurn.alone` after the play. */
  readonly alone: Readonly<Record<string, number>>;
  readonly runs: readonly number[];
  readonly kept: readonly number[];
  /**
   * The ends as each would be once the card lies there: of a card that takes a dare those that would then lose it, of one
   * that has the end pay or give Hype those that would, and of one that changes what the door does (lights.ts
   * `Lights.door`, 2026-12-24), or puts him in the cage, or whose own door judges a dare, every one, as of any card
   * while a dare on an empty hand is open, or in a room one hand long. Absent for any other card.
   */
  readonly ends?: readonly EndOffer[];
  /** The open dares as they would lie there then: while one on an empty hand is among them, for the hand without this card (2026-12-24), and with a card whose own door wins or loses one (A Hundred Days; a reader, 2026-12-25: his dare on three was lost by its cell). */
  readonly dares?: DareView["open"];
  /** `CageTurn.tramples` after the play, and `CageView.stampede`. */
  readonly tramples: Readonly<Record<string, number>>;
  readonly stampede?: true;
  /** `CageTurn.doors` after the play. */
  readonly doors: DoorsDo | null;
  readonly things: Readonly<Record<string, ThingAfter>>;
};

/** The pick a card held makes: Last One In's one thing or, made better, its two (`runTwo`), A Hundred Days' one, Cage Match's fighters, and There, There's one. */
export type CardPick = "runNow" | "runTwo" | "lockOne" | "brawl" | "soothe";

/** The fight's turn while it waits on the player (null during a pending choice from the hand): what the fight page draws. */
/** What a thing asks for walking in, in prize money: `of`, who it is that the card would land on; `not`, why it would stay out all the same (mechanics/cage/index.ts `asksAt`). */
export type Asked = { readonly of: number; readonly price: number; readonly not: "kept" | "dear" | null };

export type CageTurn = {
  /** The cage's view (`observation.screen.mech.cage`, cage `observe`): bars over push, each thing, Hype, the turn's Loud, the picks. */
  readonly cage: CageView;
  /** The dare's view (`observation.screen.mech.dare`): open dares as chips with their bet, forfeit and pay. */
  readonly dare: DareView;
  /** Nothing is left to do but end the turn, so no card can leave his hand before the door is judged (dare-no-win.tsx `handNoWin`). */
  readonly stuck?: true;
  /** The ends offered now, `press` first. */
  readonly ends: readonly EndOffer[];
  /** Each legal play's preview, by its key. */
  readonly previews: Readonly<Record<string, PlayPreview>>;
  /**
   * The cards played this turn, by uid, in the order played: out, face up, until the turn ends (2.2; core
   * `playedStaysOut`). They fly from `played` to the discard as the turn ends.
   */
  readonly played: readonly number[];
  /**
   * The Stick of Chalk's Fright waiting for his next card (ask T5-chalk-shown: `CageView.chalk` once the gameplay lane's
   * module carries it; 0 until then and with none).
   */
  readonly chalk: number;
  /** What the things' own rules would do as he ends the turn now, to the end of their moves, in order: the signs of the forecast's own copy (mechanics/cage/foes; 2026-12-22). */
  readonly signs: readonly FoeSign[];
  /** The antimemetic field that takes his cards (cage/field.ts `fieldAhead`): the thing that has it, by its uid, or null where it is the room's; how many it takes at a time, and how many as the next card he plays is done; how many he draws in their place; and the Block a card it takes is worth to him. Null with none. */
  readonly field: FieldAhead | null;
  /** The Fright a Sound Man's noise would give each thing as the turn ends, by uid: his loudest card's, landing once more (foes/typewriter.ts). None without one. */
  readonly typed: Readonly<Record<string, number>>;
  /** The Fright Monster in the Vents would give each thing as the turn ends, by uid: whatever no card of his has frightened (mechanics/cage/ops/dread.ts `strikeAlone`). None without one. */
  readonly alone: Readonly<Record<string, number>>;
  /** Who runs into the cage in the things' own turn, frightened there by another of them (SCP-7598, SCP-3198), by uid: they want bars at his next door. */
  readonly runs: readonly number[];
  /** The Fright each thing would stand at once the cage has burst as the turn ends now, by uid (Stampede, 2026-12-24); none where the bars hold. */
  readonly tramples: Readonly<Record<string, number>>;
  /** The cards of his hand that would stay in it as the turn ends (Butler's Hand Bell's), by uid; none where the whole hand stays. */
  readonly kept: readonly number[];
  /** What pressing END TURN now does to the Doorman by his own doors: the press's `EndOffer.doors`. */
  readonly doors: DoorsDo | null;
  /** For each card of his hand that pays a thing to come in (I'll Pay You to Get In), by its uid, what each loose thing would ask were it aimed there, by that one's; and for one that swaps two (Switcheroo) those alone that something keeps out. */
  readonly asked: Readonly<Record<string, Readonly<Record<string, Asked>>>>;
};

/** One cell of his block (12.2, 5): shut in an earlier fight, its days the plan's rows climbed since (a hundred more for A Hundred Days). */
export type BlockCell = { readonly heads: number; readonly kinds: readonly string[]; readonly classes: readonly ThingClass[]; readonly days: number; readonly hundred: boolean; /** Which of its kind each of them was in its fight (mechanics/types.ts `Cell.came`). */ readonly came?: readonly number[] };

/**
 * A person fallen on a room's floor (LN203 to LN208): dress and lore, read by no rule, card, count or check of play, and
 * no count of the fight. The game's data (`games/beast/art/fallen.ts` `fallenIn`) says which rooms hold whom; the page
 * draws each as a bystander lying on the floor, with a tooltip of their viewer status. No text says it does nothing (LN207).
 */
export type FallenRole = "dclass" | "scientist" | "soldier";
export type Fallen = {
  /** Stable for the room: `fallen:<n>`, its figure id on the stage. */
  readonly id: FigureId;
  readonly role: FallenRole;
  /** The line over the tooltip: who they were, as the Site's own badge says it (B5.22: the Site's way of talking). */
  readonly who: string;
  /** How many of the Beast's videos they liked, and whether they were a subscriber (LN205). */
  readonly liked: number;
  readonly subscribed: boolean;
};
/** `games/beast/art/fallen.ts`: the fallen in a fight's room, from the run's seed, the act, the plan's row and the case; the same every time. */
export type FallenIn = (runSeed: number, act: number, row: number, caseId: string) => readonly Fallen[];

/**
 * What a player may see: the pack's observation untouched, and the client's reads beside it. An intersection, not a
 * wrapper, so every page of the template that reads an `Observation` reads this one unchanged.
 */
export type BeastObs = Observation & {
  /** Each act's last fight as the run was dealt it, by its case, in the acts' order (engine.tsx `bossesDealt`). */
  readonly bosses: readonly string[];
  /** The fight's turn; null on every other screen and moment. */
  readonly turn: CageTurn | null;
  /** His block: every cell shut in the fights he has won (the cage's run state, `run.mech.cage`), in order. */
  readonly block: readonly BlockCell[];
  /** Heads in his cells this run and this fight's caught: the dress's bell counts it as the subscribed (packet section 2). */
  readonly inCells: number;
  /** The fight just won, by its case id, on the reward page after it (core `run.lastEncounter`); null elsewhere. */
  readonly wonLast: string | null;
  /** The forfeits of dares lost as a room cleared, owed at the next fight's first turn (the dare's run state, `owed`). */
  readonly owed: readonly number[];
  /** The fallen on this fight's floor (`fallenIn`); empty off a fight. */
  readonly fallen: readonly Fallen[];
  /**
   * How many things each cell shut this fight holds, in the order shut (the cage's `cells`), so the things one door shut
   * stand in one cell; absent or empty, each shut thing stands in a cell of its own.
   */
  readonly cellSizes?: readonly number[];
  /** His Hype in a fight, as the cage holds it (`CageState.hype`), shown or not by the cage's view; absent off a fight. */
  readonly hype?: number;
  /** The numbers the cards of his hand make now, by card, where they are not all as printed (mechanics/cage/words.ts `cageAmounts`): their words say them, a narrow face shows them. Absent off a fight. */
  readonly numbers?: Readonly<Record<string, readonly AmountNow[]>>;
  /** What a card that counts the cards used up gives where he uses up no more, and with one more, while it waits for his pick (turn.tsx `withNone`); absent elsewhere. */
  readonly withNone?: WithNone;
  /** What picking each card of his hand uses up, by card, while Clear the Shelves waits for his pick (turn.tsx `byName`); absent elsewhere. */
  readonly byName?: Readonly<Record<number, ByName>>;
  /** What the fight just won paid for its cells, on the reward pages after it (engine.tsx `paidOf`); absent elsewhere. */
  readonly paid?: Paid;
  /**
   * The fight's bonus once it is taken in place of its prize money, by its name, and what he gave back for it: on every
   * reward page that offered it, the opening's too, which has no `paid`. Absent before, and elsewhere.
   */
  readonly bonusTaken?: { readonly name: string; readonly gave: number };
};

/** The cards one name uses up, and the Block of them all. */
export type ByName = { readonly cards: number; readonly block: number };
/** Whether a choice takes every card of the picked one's name, so no count of picks is said (Clear the Shelves). */
export const namesAll = (ev: string | undefined): boolean => ev === "clearName";

/** The Fright on the thing the card was played on, by its glyph. */
export type WithNone = { readonly glyph: "scare"; readonly n: number; readonly one: number };

/**
 * What a won fight's cells paid as it closed (the cage's run close: each cell the square of its head count): each
 * cell of the fight, in the order shut, and the pay in all. `tier`:
 * what a Hard fight or an act's boss paid on top (core's tier pay, the pack's `economy.gold`; LN540), the number its
 * close drew, and the tier's range it drew from (`lo` to `hi`, one number where the tier is flat); absent after a plain
 * fight. `extra`: every other coin the fight brought, by the name of what brought it (a trophy, the room's bonus, the
 * dares won), less than none for pay given back for the bonus; absent for none. `rungs`: the pay is a one-hand room's, by its signs, and no cell's. `glyph`: its mark on a phone.
 */
export type Paid = { readonly rungs?: true; readonly pay: number; readonly cells: readonly { readonly heads: number; readonly pays: number; /** How many of them are paid for, where a card of his let some in (FREE PIZZA!). */ readonly paid?: number }[]; readonly tier?: { readonly n: number; readonly of: "elite" | "boss"; readonly lo: number; readonly hi: number }; readonly extra?: readonly { readonly name: string; readonly n: number; readonly glyph: GlyphName }[] };

// ---- what the views hold (slice.tsx) ----------------------------------------------------------------------------------

/**
 * What healed him in a step off a fight (slice.tsx `healedOf`), so the page says what happened: the Rest room's sleep, a
 * room's bonus taken on its reward page (by the bonus's name), the heal between acts, or a heal of nothing the page can
 * name. Regression (LN674, the Mac's browser check of the hosted build, 2026-12-20): after Fetch it a blanket the page
 * said "YOU SLEPT." with the health, for every heal off a fight was read as the Rest room's.
 */
export type Healer = "rest" | "acts" | { readonly bonus: string } | "other";

/** A heal the page says over the page it came to (`Local.rest`): how much, and what healed him. */
export type Healed = { readonly heal: number; readonly by: Healer };

/** A card left in his hand that Law's Left Hand has cut him for, and for how much, all of them together. */
export type WasCut = { readonly card: number; readonly n: number };

/**
 * What the page itself makes heard, that no cue tells (audio.ts `modelSound`), the `n`th since it began: a thing that ran in
 * is up against the cage's bars, one more of the prices a cell pays is counted, the `step`th, or a cell shut is carried off
 * to its place or is set down in it (door.tsx; 2026-12-23). `marks`: SCP-3125 lands on his lens (on-lens.tsx). `chalks`, `lamps`:
 * after the run he chalks a cell's door as it lights up, and the lamps come on over the line (lights-up.tsx). `horn` and
 * `knocks`: on the title he sounds his horn, or knocks on the lens (cover.tsx).
 * `betters`: the black bar comes off a card SCP-914 has made better (black-bar.tsx). `winds`, `halts`: a lost run's tape runs
 * back, higher the faster it runs, and halts (rewind.tsx). `hatch`: a lamp of the Shop's machine goes down (trays.tsx).
 */
export type Heard = { readonly n: number; readonly what: "lands" | "shivers" | "counts" | "goes" | "sits" | "marks" | "chalks" | "lamps" | "horn" | "knocks" | "rod" | "betters" | "winds" | "halts" | "hatch" | "gives" | "corner" | AfterHeard | ScriptHeard; readonly step?: number };
/** What is heard in the scene after the Doorman as it is seen (after.tsx): the front door's two leaves go to and meet, the one lamp goes red, a torn cable sparks. */
export type AfterHeard = "doorsGo" | "doorsMeet" | "redLamp" | "sparks";
/** The close of the last room's script: the room goes still, the machine asks, her finger is on ENTER, and it is down. */
export type ClosePart = "still" | "asks" | "finger" | "down";
/** What is heard of the last room's lines as they are drawn (script-stage.tsx): the window up and back, his line and hers, the machine's keys and hers, ENTER, and the ENTER that ends it. */
export type ScriptHeard = "opens" | "shuts" | "his" | "hers" | "types" | "keys" | "enter" | "sends";

/**
 * Before an action: a card picked up, waiting for its target (a click on the card, then on a thing); a heal just taken
 * (the Rest room's sleep or another, `Healed`), shown on its own page until the next step; how many pictures of the
 * scenes the run plays now the player has gone on from (an act's seam's first, then the row's).
 *
 * G2: the fields marked optional are new; absent reads as none, so a literal of the slice's four fields stays a `Local`.
 * `plans` rides the save (`Slice.kept`), `history` the device (`Slice.device`); the rest is the page's own.
 */
export type Local = {
  readonly aim: number | null;
  /** The newest of what the page itself makes heard. */
  readonly heard?: Heard | null;
  /** One of SCP-3125's two fights has just begun with this step, by its case: its own page stands before it (content/act3 `BEFORE_LAST`). Absent: none, or a reload. */
  readonly before?: CaseId;
  /** How far the music is gone in the scene after the Doorman (after.tsx): cut off, with nothing to hear; then the room's hum. Absent: it plays. */
  readonly after?: "cut" | "hum";
  /** What the card he holds would be played on where the pointer is; absent: nothing. */
  readonly over?: Over | null;
  /** The play a card held or dragged would make where it is, by its key, for what the stage does before it (`PlayPreview`). */
  readonly play?: ActionKey | null;
  readonly rest: Healed | null;
  readonly scene: number;
  readonly told: CageTold | null;
  /** The cards left in his hand that Law's Left Hand has cut him for as the turn ends, by uid, each with what he cut (2026-12-22); absent: none. */
  readonly cuts?: readonly WasCut[];
  /** The act seam the last step told (seam.ts `seamOf`), drawn before the row's scenes; null or absent: none. */
  readonly seam?: Seam | null;
  /** The deck's drawer shows every card's raised face (screens.json "Deck view": "its raised face on a toggle"). */
  readonly raised?: boolean;
  /** The plans of the acts this run has left, Act 1 first (history.tsx `keepPlan`): the run's video takes them as it ends. */
  readonly plans?: readonly KeptPlan[];
  /** What this device keeps across runs (history.tsx): its past videos and the Site's book. */
  readonly history?: History;
  /** The past video open in its drawer, by its place in `history.videos`; null or absent: the list. */
  readonly video?: number | null;
  /** His deck opened over the Shop for its take-out (LN539, 2026-12-19); absent: shut. */
  readonly removing?: boolean;
  /** The room just won, behind the pages of what it pays; absent: none (a reload, or a stop since). */
  readonly won?: WonRoom;
  /** The room the run was lost in, on its ending (rewind.tsx); absent: none, or a reload. */
  readonly lost?: LostRoom;
  /** The room the run is won in, till its page turns to the ending (slice.tsx `lastSeen`); absent at any other time. */
  readonly ends?: WonRoom;
  /** The turn of the last room's script a step brought up on this page; absent on one loaded in it, where nothing is told a second time (2026-12-23). */
  readonly script?: number;
};

/**
 * The last a fight's page showed as it was won (slice.tsx `wonAfter`): its observation, the one it was won to, and what
 * the replay had folded and told by then. The pages of what the fight pays stand over that room (room-behind.tsx).
 */
export type WonRoom = Pick<Model, "obs" | "shown" | "view" | "told"> & {
  /** What his trophies healed him once the fight was over, as it is told (slice.tsx `healedWon`); absent: nothing. */
  readonly healed?: number;
  /** What it paid has been counted on the page, and has rung out (views.tsx `usePurseWaits`): the act's music comes back (audio.ts `hush`; 2026-12-23). */
  readonly counted?: true;
  /** The fight paid the room's bonus as it was won. */
  readonly bonus?: true;
  /** The step being told goes on from the last of what it paid: the room is that page's till then, and nothing more is told in it. */
  readonly leaves?: true;
};

/**
 * How far a lost run's tape is, by what the page's stage shows of it (rewind.tsx): the blow that felled him; nothing, once
 * that has run out of the picture; the run's first cage.
 */
export type TapeAt = "blow" | "between" | "first";
/** The last a fight's page showed as the run was lost in it. */
export type LostRoom = Pick<Model, "obs" | "shown" | "view" | "told"> & { readonly tape: TapeAt };

/** The signs of a machine that has worked on a card of his. */
export const MADE_SIGNS = ["refines", "doubles", "wrecks", "halves", "leaves"] as const satisfies readonly FoeSign["kind"][];
export type MadeSign = (typeof MADE_SIGNS)[number];
export const isMade = (kind: FoeSign["kind"]): kind is MadeSign => (MADE_SIGNS as readonly string[]).includes(kind);
/** The card in a machine that works on the last one aimed at it (SCP-914), and the sign it will give as the turn ends; null where it will give none: on 1:1, or with its move lost. */
export type Works = { readonly card: number; readonly kind: MadeSign | null };
export function worksOf(x: Pick<CageThing, "uid" | "foe">, ends: readonly FoeSign[]): Works | null {
  const card = x.foe?.card;
  return card === undefined ? null : { card, kind: ends.flatMap((s) => (s.foe === x.uid && isMade(s.kind) ? [s.kind] : []))[0] ?? null };
}

/**
 * Who the cage holds as a step's replay has told it so far, over the page's observation of before the step: the things
 * that ran in since it began, and whether the cage burst since (letting out what was in it). Null off a replay. The
 * stage walks a thing into the cage at its `ran` cue, so the page's rest waits for the walk. Regression (the rest spec,
 * T7 r10, 2026-12-14): laid from the step's newest observation, a thing walked into the cage after the page reported
 * rest, and its plate and intent were hidden on the rest's first frame.
 */
export type CageTold = {
  readonly ran: readonly number[];
  readonly burst: boolean;
  /** Those that got out by a thing's own rule and not by a burst (mechanics/cage/foes; 2026-12-22): loose again. */
  readonly out?: readonly number[];
  /**
   * The dares judged since the step began, in the order the dare told them (`won`, `lost`): the page marks its open dares
   * so as they are judged, the fight's last door's among them. Regression (T7 r10 p1, looker-rules 7, 2026-12-15): a dare
   * met by the door that ended the fight paid on the reward page with no word that it was won. `n`: what it paid or cost.
   */
  readonly dares?: readonly DareTold[];
  /** The forfeits that have landed since the step began, in order: each breaks the sign of the dare it is for, and goes from there to him (2026-12-23). */
  readonly forfeits?: readonly number[];
  /**
   * The bars a door told since the step began took, once a door has shut on the cage (absent: none has). The door shuts
   * on everything in the cage and its cell takes the bars, so the plate draws the cage emptied. Regression (G2 r2 p0, the
   * first-timer 1, 2026-12-17): through the door's beat the plate kept its bars, push and short chip.
   */
  readonly shut?: number;
  /** The fight is won, and the stillness after its last door is over (last-door.ts; 2026-12-23). */
  readonly won?: true | undefined;
  /** He has gone into the cage since the step began, or come out of it (`CageView.heHides`; 2026-12-24). */
  readonly hides?: boolean;
  /** His prize money as the last coin of the fight is told, till the step is over; and the coins on their way between his counter and a thing's mouth (coins.tsx): whose, how many, below 0 into it, and which of the step's flights they are (mechanics/cage/foes/lizard.ts; 2026-12-24). */
  readonly purse?: number;
  readonly coins?: { readonly foe: number; readonly n: number; readonly nth: number };
  /** How many bars went up or came down since the step began, and how much Hype, but for what a door took: the count goes with the sound of it (`cageNow`). */
  readonly bars?: number;
  readonly hype?: number;
  /** What came out of SCP-914 as the turn ended (mechanics/cage/foes/scp_914.ts; 2026-12-22): the card it worked on, and what it did to it. */
  readonly made?: { readonly foe: number; readonly card: number; readonly kind: MadeSign };
  /** How often each trophy has worked since the step began, by its key, and `ends` once his turn ends (trophy-lives.ts `worked`). */
  readonly works?: Readonly<Partial<Record<TrophyKey | "ends", number>>>;
  /** The card that is being played, from when it leaves the hand until all it does is told. */
  readonly plays?: number;
  /** The card that was made better as it was played (Same Again Porridge): its black bar comes off it where it lies (fight.tsx `OutCards`). */
  readonly better?: number;
  /** A card of his has let somebody in since the step began (FREE PIZZA!, 2026-12-24): the box is on the floor, and they are on their way to it. */
  readonly pizza?: true;
  /** The cards SCP-106 has taken since the step began (mechanics/cage/foes/scp_106.ts; 2026-12-23), and the things that have given back all they had. */
  readonly sunk?: readonly number[];
  readonly gaveBack?: readonly number[];
  /** SCP-3199's brood since the step began (mechanics/cage/foes/scp_3199.ts; 2026-12-24): the one that is `laying`, those that have `laid` and are half of what they were, and those that have `hatched`. */
  readonly laying?: number;
  readonly laid?: readonly number[];
  readonly hatched?: readonly number[];
  /** The card SCP-106 has come up behind since the step began: his fingers are there as he is heard, and not once the step is over (behind.tsx `behindAt`; 2026-12-23). */
  readonly behind?: number;
  /** How many chains have come off SCP-2317 since the step began (chained.tsx; 2026-12-24): each falls, and it rises, as that is heard. */
  readonly loosened?: number;
  /** What SCP-2317 does as that is told, and when: it pushes on bars that hold, or comes through them; until its next chain comes off. */
  readonly heaves?: { readonly does: "pushes" | "hits"; readonly at: number };
  /** The Doorman has thrown a lock of its chains since the step began (thrown.tsx; 2026-12-24): who, and that it is `gone` from the floor, as the next turn begins. */
  readonly threw?: { readonly foe: number; readonly gone?: true };
  /** What a card has given a prize since the step began: the box is at its feet as that is told (skin/prize-box.ts; 2026-12-24). */
  readonly prized?: readonly number[];
  /** The thing whose blow is on its way to him, and those whose blow has landed since the step began (2026-12-22): they are not ready to strike any more (skin/foe-acts.ts `READY`). */
  readonly strikes?: FigureId;
  /** What goes over to him with that blow (game.ts Beat "attack" `sends`): a fire (skin/fire-now.ts; 2026-12-24). */
  readonly sends?: string;
  readonly struck?: readonly FigureId[];
  /** When the last of those was told, and that what follows it is on: SCP-1471 is far away again (from-far.ts `blowOn`; 2026-12-24). */
  readonly struckAt?: number;
  readonly blowOver?: true;
  /** What the front gate's fight has told since the step began (mechanics/cage/gate.ts): the cell the Doorman was shut in stands `open` with him in it as he was, he `changes` there (`gateAt`: when that was told), then he is `free` of it and goes to his place. */
  readonly gate?: "open" | "changes" | "free";
  readonly gateAt?: number;
  /** The act is over (`actEnded`): what he did last in it has been told, and its closing may come over the page (views.tsx `overOf`). */
  readonly actOver?: true;
  /** The Grey Man's coming in (lamps.tsx): the lamps are `out`, stuttering, or `lit` on him; `lampsAt`: when that was told. */
  readonly lamps?: "out" | "lit";
  readonly lampsAt?: number;
  /** His camera is off for a moment, as SCP-1471 falls (filming.tsx; 2026-12-24); whatever is told next, it is on again. */
  readonly film?: "off";
  /** The card the Grey Man's field is taking, in the hand, on its way to his palm or wiped out in it (palm.tsx; 2026-12-23); `palmAt`: when that was told, and then when the wipe was. */
  readonly palm?: number;
  readonly palmAt?: number;
  /** The Grey Man's first blow of the fight is on: the lamps go out for it (his-lights.tsx; 2026-12-23). */
  readonly lays?: true;
  /** SCP-173 is moving, and nobody sees it: the lamps blink for it (his-lights.tsx; 2026-12-25). */
  readonly snaps?: true;
  /** His Wipe It Clean is on, in the dark, until the next turn begins. */
  readonly wipes?: true;
  /** The quiet before a boss (quiet.ts): the `tape` runs, then it has stopped and he is `named` over the door; `quietAt`: when that was told. */
  readonly quiet?: "tape" | "named";
  readonly quietAt?: number;
  /** The last room's script (content/act3/script.ts; 2026-12-23): its turn, which of the turn's lines was told last and when in the replay, and whether what follows it is on; `part`: how far the close is. */
  readonly script?: { readonly turn: number; readonly line: number; readonly at: number; readonly over?: true; readonly part?: ClosePart };
  /** Ruth has come in: she stands and talks with him, or has sat down at the computer (skin/ruth.ts). */
  readonly ruth?: "stands" | "sits";
  /** SCP-3125's second fight opens (last-opens.ts; 2026-12-25): where the camera is, and since when in the replay. */
  readonly opens?: { readonly on: Opens; readonly at: number };
};
export type Msg =
  | { readonly t: "aim"; readonly card: number }
  | { readonly t: "drop" }
  /** The close of the last room's script goes on (script-lines.ts `CLOSE`). */
  | { readonly t: "closes"; readonly part: ClosePart }
  /** The lamps stay on, on the Grey Man (lamps.tsx). */
  | { readonly t: "lit" }
  /** His camera goes off, or on again (filming.tsx). */
  | { readonly t: "films"; readonly on: boolean }
  /** The tape has stopped, and the boss's name is up (tape.tsx). */
  | { readonly t: "named" }
  /** What a won fight paid is counted, and its coins have rung out (views.tsx `usePurseWaits`). */
  | { readonly t: "counted" }
  /** The music of the scene after the Doorman is cut off, or the room's hum is there (after.tsx). */
  | { readonly t: "after"; readonly part: "cut" | "hum" }
  /** An exchange of a room is being said: not again on this device (room-says.tsx). */
  | { readonly t: "said"; readonly id: string }
  /** Something on the page is to be heard. */
  | ({ readonly t: "heard" } & Omit<Heard, "n">)
  /** The card he holds came over something it can be played on, or left it. */
  | { readonly t: "over"; readonly on: Over | null; readonly play: ActionKey | null }
  /** A lost run's tape has run so far back (rewind.tsx). */
  | { readonly t: "tape"; readonly at: TapeAt }
  | { readonly t: "rested"; readonly heal: number }
  | { readonly t: "restSeen" }
  /** On to a scene's next picture, or to picture `to` (past its last: the scene is left, as SKIP does). */
  | { readonly t: "scene"; readonly to?: number }
  /** G2: the deck drawer's toggle between each card's face and its raised face. */
  | { readonly t: "raised" }
  /** G2: a past video opened in its drawer, by its place in the list, or back to the list (null). */
  | { readonly t: "video"; readonly n: number | null }
  /**
   * G2, the frames' own (facts.tsx `frames.place`): the seam that began the act the observation is in (seam.ts
   * `seamAt`), as the step that ended the act would have kept it, for a frame opened on that step's state. No control
   * sends it.
   */
  | { readonly t: "seamAt" }
  /**
   * G2, the frames' own (facts.tsx `frames.place`): a device's history put on the page, as a device that played those
   * runs holds it (history.tsx `historyOf`). No control sends it; a real device's history is `Slice.device`'s.
   */
  | { readonly t: "history"; readonly history: History }
  /**
   * A5 (LN539, 2026-12-19; the owner: "card removal (should only show your deck when you click and should allow you to
   * back out)"): his deck opened over the Shop for its take-out, or shut with nothing taken out (Back, or Escape).
   */
  | { readonly t: "removing"; readonly open: boolean };

/** What a card held would be played on: a thing, by its uid, or the room for a card that aims at none. Its coming there is heard (audio.ts; 2026-12-23). */
export type Over = number | "room";

/** What the views draw from (Slice.model). */
export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: BeastObs | null;
  readonly shown: BeastObs | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly over?: Over | null;
  /** The play a card held or dragged would make where it is, by its key, for what the stage does before it (`PlayPreview`). */
  readonly play?: ActionKey | null;
  readonly heard?: Heard | null;
  readonly rest: Healed | null;
  readonly scene: number;
  /** Who the cage holds as the replay has told it so far (`Local.told`); absent or null off a replay. */
  readonly told?: CageTold | null;
  /** The cards left in his hand that he was cut for (`Local.cuts`). */
  readonly cuts?: readonly WasCut[];
  readonly shell: ShellState;
  /** G2, from `Local` as it holds them (absent: none): the seam over the page, the deck's raised toggle, the device's history and the video open. */
  readonly seam?: Seam | null;
  readonly raised?: boolean;
  readonly history?: History;
  readonly video?: number | null;
  /** A5: his deck open over the Shop for its take-out (`Local.removing`). */
  readonly removing?: boolean;
  /** The room just won (`Local.won`), and the one the run was lost in (`Local.lost`). */
  readonly won?: WonRoom | null;
  readonly lost?: LostRoom | null;
  /** The plans of the acts the run has left (`Local.plans`). */
  readonly plans?: readonly KeptPlan[];
  /** `Local.before`, or null. */
  readonly before?: CaseId | null;
  /** `Local.after`. */
  readonly after?: "cut" | "hum" | null;
  /** The script's turn that came up on this page (`Local.script`), or null. */
  readonly script?: number | null;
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

/** The Beast's figure, each thing's by its uid, and each fallen person's (`Fallen.id`). */
export const HERO: FigureId = "hero";
/** Ruth in SCP-3125's room, a figure of her own beside the computer's (skin/ruth.ts). */
export const RUTH_FIGURE = "ruth" as FigureId;
export const thingFigure = (uid: number): FigureId => `e${uid}`;
export const fallenFigure = (n: number): FigureId => `fallen:${n}`;
/**
 * The case's Scene that acts, standing in the picture (table.tsx `sceneFigureOf`): the front gate's Porter until A4 r3;
 * none since (LN696).
 */
export const SCENE_FIGURE: FigureId = "scene";

/** The mark on a hand card that can be played on a thing now (the lesson rings the first such: lesson.ts). */
export const TAKES_THING = "data-takes-thing";

/** Card zones (`data-zone`): a card drawn flies from its pile, a card played to `played`, the rest to the discard. */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  /** Cards played this turn: out, face up, until the turn ends (2.2). */
  played: "played",
  /** Cards used up this fight (core `exhaust`: "Used up."). */
  exhausted: "exhausted",
  /** Wait For It's box (core `standing`): a card in it comes back to his hand as his next turn starts. */
  box: "box",
  /** The hole in SCP-106's chest: a card he takes sinks into it (behind.tsx `Sunk`). */
  wall: "wall",
  /** The middle of SCP-3125's part: the card its field takes goes into it (skin/field.tsx). */
  field: "field",
  /** The burning man's hand in the Doorman's furnace: the card that burns goes into it (furnace.tsx). */
  furnace: "furnace",
  /** The Grey Man's palm: the card his field takes is wiped out in it (palm.tsx). */
  palm: "palm",
  reward: "reward",
  deck: "deck",
} as const;

/**
 * Where a claim of the page's names a thing (page.ts `Says`, `FactsTable.where`): a card by the shell's `card:<uid>`, a
 * thing of the fight by `thing:<uid>`. facts.tsx `where` says where each stands: a card in "hand", "played", "discard" or
 * "exhausted"; a thing "loose", in the "cage", or "shut" in a cell.
 */
export const WHERE = { card: (uid: number) => `card:${uid}`, thing: (uid: number) => `thing:${uid}` } as const;
export type ThingWhere = "loose" | "cage" | "shut";

/** Drop targets (`data-drop`): each thing a play may aim at, by its figure id (fight.tsx `takesDrop`). */
export const DROP = { thing: (uid: number) => thingFigure(uid), stage: "stage" } as const;

/**
 * Named controls (`data-control`). Every control carrying an action also carries its key (`data-action-key`). The next-video
 * disc is `end-turn` (the shell's name, read by `screen.dress` and the frames runner) and carries `endTurn:press`; the
 * held door is `hold-door` and carries `endTurn:hold`, drawn only while the pack offers it.
 */
export const CONTROL = {
  endTurn: "end-turn",
  holdDoor: "hold-door",
  deck: "deck",
  /** The stack of tapes at a desk's lower left, which keeps the deck's number and opens the deck too (finder.tsx). */
  tapes: "tapes",
  map: "map",
  toTitle: "to-title",
  draw: "draw-pile",
  discard: "discard-pile",
  /** G2: the deck drawer's raised-face toggle; the cover's past videos and the Site's book; a past video in its list. */
  raised: "raised",
  videos: "videos",
  book: "book",
  video: "video",
} as const;

/** The game's drawers (`Views.drawers`), by name: the deck and the plan over any page; G2's past videos and the Site's book, from the cover. */
export const DRAWER = { deck: "deck", map: "map", videos: "videos", book: "book", draw: "draw", discard: "discard" } as const;

/**
 * The numbers the screen shows, by the field its `data-value-of` names, beside the shell's own for a figure
 * (`valueField.hp(fig)`, `.maxHp(fig)`, `.block(fig)`): a thing's nerve is the shell's health under the game's word.
 * facts.tsx's `truth` gives each one a page draws; a page that draws a number under a field not here breaks the contract.
 */
export const VALUE = {
  /** Prize money (the run's gold): the shell's `BarItem valueOf="gold"` on every page of a run (LN294). */
  prize: "gold",
  trophies: "relics",
  deck: "deck",
  /** Hard rooms walked past (the template's run bar count). */
  left: "left-behind",
  draw: "draw",
  discard: "discard",
  played: "played",
  /** The cards he can still play this turn, under a deal that sets how many (fight.tsx `playsLeft`). */
  playsLeft: "plays-left",
  exhausted: "exhausted",
  /** Cards in Wait For It's box until his next turn, and the cards he starts that turn with. */
  box: "box",
  nextHand: "next-hand",
  /** The cage (2.4, 2.9): its bars, what everything in it pushes with, the bars short; Hype; the turn's Loud; the Stick of Chalk. */
  bars: "bars",
  push: "push",
  short: "short",
  hype: "hype",
  noise: "noise",
  chalk: "chalk",
  /** Cells shut this fight, and the things shut in them. */
  cells: "cells",
  caught: "caught",
  /** What the cage pays with `k` things in it, the least and the most; and what a cell shut this fight pays, by its place. */
  pays: (k: number) => `pays:${k}`,
  paysMost: (k: number) => `pays-most:${k}`,
  cellPays: (i: number) => `cell-pays:${i}`,
  /** The prize money on a one-hand room's sign (one-hand.tsx). */
  rungPays: "rung-pays",
  offerCards: "offer-cards",
  /** A thing's Fright (what is past its break included), what it breaks at, what it pushes with, and how many times it got out (its Cornered). */
  fright: (fig: FigureId) => `fright:${fig}`,
  nerve: (fig: FigureId) => `nerve:${fig}`,
  /** Only on a play preview. */
  frightAfter: (fig: FigureId) => `fright-after:${fig}`,
  thingPush: (fig: FigureId) => `push:${fig}`,
  out: (fig: FigureId) => `out:${fig}`,
  /** An end of the turn, by its payload: the health it takes in all (`EndOffer.costs`), the things it lets out, the bars what got out breaks. */
  costs: (p: EndPayload) => `costs:${p}`,
  lets: (p: EndPayload) => `lets:${p}`,
  breaks: (p: EndPayload) => `breaks:${p}`,
  /** The bars an end with nothing in the cage leaves standing for his next turn (`EndOffer.barsLeft`). */
  stays: (p: EndPayload) => `stays:${p}`,
  /** An open dare, by its place in the dare's list: its bet, its forfeit and its pay. */
  dareBet: (i: number) => `dare-bet:${i}`,
  dareForfeit: (i: number) => `dare-forfeit:${i}`,
  darePays: (i: number) => `dare-pays:${i}`,
  /** The cards in his hand he can play now, each free (`FreeCards`). */
  free: "free",
  /** Heads in his cells (`BeastObs.inCells`): the dress's bell, the subscribed. */
  inCells: "in-cells",
  /** What the fight just won paid for its cells (`BeastObs.paid`), on the reward pages after it, and for its tier. */
  paid: "paid",
  paidTier: "paid-tier",
  /** Every other coin that fight brought, by its place in `Paid.extra`; all of them and the tier's as one; and all it paid. */
  paidExtra: (i: number) => `paid-extra:${i}`,
  paidAll: "paid-all",
  /** A cell of his block between fights, by its place: its heads and its days. */
  cellHeads: (i: number) => `cell-heads:${i}`,
  cellDays: (i: number) => `cell-days:${i}`,
} as const;

/**
 * Every glyph the client draws, a closed list, so a missing glyph is a type error (glyphs.tsx draws each in the packet's
 * line). The pen's (the door held and shut as a switch, the days on the door, the pot, the rattle, the lure) are gone.
 */
export const GLYPHS = [
  // the run bar and the piles
  "health", "prize", "trophy", "deck", "map", "draw", "discard", "played", "exhausted", "gone", "box",
  // the dress (LN17, LN24, LN25): an eye and a count, a thumbs-up, a bell, the play triangle
  "watching", "liked", "subscribed", "play",
  // a card and the turn: its Loud (a speaker), quiet, Block, bars put up, a scare
  "loud", "quiet", "block", "bars", "scare",
  // the cage: the cage, the push, the bars short, Hype, the turn's Loud, the Stick of Chalk, the powers down, the ends, and
  // the calm (Hold Still takes the panic off everything in the cage, Duck half of it; LN153's answer, asked by the look unit)
  "cage", "push", "short", "hype", "noise", "chalk", "power", "hold", "shut", "burst", "calm",
  // 2026-12-22: the end that takes the last of his health
  "runEnds",
  // a thing: its nerve, its panic, its class, running in, a pick (Last One In, A Hundred Days)
  "into", "exact", "oneShort", "safe", "euclid", "keter", "runs", "pick", "loose",
  // a thing's marks and statuses: Cornered, Jumpy, Starstruck, a prize, Hiding, the Counting Man's count, the chassis's
  "cornered", "spooked", "starstruck", "gift", "asleep", "hiding", "counted", "shaken", "exposed", "bleeding",
  // the cards' own marks on a thing: Creeped Out, Jittery, On Camera, Special Guest
  "creeped", "jittery", "onCamera", "guest",
  // 2026-12-22: what a card counts of a thing: any kind of mark on it, and the cards aimed at it this turn
  "mark", "aimed",
  // intents: a blow, a cut of the bars, a boss's call, a move lost, unread
  "hit", "cut", "noBars", "call", "lost", "unread",
  // The Hard tuning (2026-12-22): the Doorman's door swinging back on him where his Block takes the move, the open doors in his coat, and his cell opened from inside
  "swing", "litDoor", "opensOwn",
  // 2026-12-24: a thing that moves out and waits in his next fight (You Won a House!)
  "house",
  // 2026-12-24: a chain that comes off SCP-2317
  "chain",
  // 2026-12-22: a move that takes Fright off the thing itself (SCP-914 on 1:1)
  "mend",
  // a thing that holds some of his cards
  "net",
  // 2026-12-24: a card a thing has seen before (SCP-2006)
  "seen",
  // 2026-12-24: an antimemetic field, as the next card costs one of his hand and as it costs none
  "takes", "takesNone",
  // 2026-12-25: Beast Mode, over his own head (SCP-3125's second fight)
  "beastMode",
  // 2026-12-24: the steps SCP-1471 still has to go, a card each
  "steps", "lets",
  // 2026-12-24: SCP-3199 lays an egg, and an egg of it hatches
  "lays", "hatches",
  // 2026-12-22, A Cell for Two: a thing in the cage with someone, and one left over
  "paired", "leftOver",
  // 2026-12-22: a thing that winds up, with what its next move hits for
  "winds",
  // A4 r3 (LN715): a limb's Derealizing, fading out of this world as the turn ends
  "fade",
  // a dare: its bet and its forfeit
  "dare", "forfeit",
  // his block between fights: a cell, its days (his chalk tally: days held, packet "What the mechanic may rely on")
  "cell", "days",
  // the plan's grease-pencil marks (packet section 4) by map kind, and a hard room walked past (his chalk arrow)
  "fight", "hard", "unknown", "lids", "stores", "rest", "page", "shop", "boss", "left", "waits",
  // G2: a card's raised face (the deck's toggle, a raised face shown anywhere); the cover's past videos and the Site's
  // book; Act 3's last stop, the front gate, where what he walked past waits
  "raised", "lowered", "videos", "book", "gate",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/** A thing's class mark, by class (2.1: class is how hard it is to hold). */
export const CLASS_GLYPH: Readonly<Record<ThingClass, GlyphName>> = { safe: "safe", euclid: "euclid", keter: "keter" };
/** A cage mark's chip, by the mark's id (`ThingMark.id`; ask T4-cage-marks). */
export const MARK_GLYPH: Readonly<Record<ThingMark["id"], GlyphName>> = { spooked: "spooked", prize: "gift", hiding: "hiding", doors: "waits", keys: "litDoor", stopped: "oneShort", moved: "house", turn: "waits", halved: "push", still: "push", net: "net", paired: "paired", leftOver: "leftOver" };
/** What a thing's own rule will do to something, drawn on it before it happens. */
export type SignMark = { readonly key: string; readonly glyph: GlyphName; readonly n: number | string | null; readonly tip: TipWords };
/** The mark of what a thing's own rule does, by the sign's kind (mechanics/cage/foes; 2026-12-22): on whatever it touches before it happens, and its stamp as it does. */
export const SIGN_GLYPH: Readonly<Record<FoeSign["kind"], GlyphName>> = {
  slips: "burst",
  stepsOver: "burst",
  follows: "runs",
  shutsDoor: "shut",
  walksOut: "burst",
  wearsDoor: "burst",
  noBars: "noBars",
  stepsOut: "burst",
  letOut: "burst",
  walksIn: "into",
  rams: "hit",
  strikes: "hit",
  snaps: "hit",
  cuts: "hit",
  sits: "lost",
  types: "loud",
  barks: "loud",
  rolls: "scare",
  handsBack: "draw",
  harder: "hit",
  misses: "lost",
  forgets: "calm",
  caps: "exact",
  pulled: "burst",
  takes: "net",
  givesBack: "draw",
  burns: "burst",
  eatsInside: "quiet",
  eatsOutside: "quiet",
  stepsIn: "aimed",
  tomorrow: "waits",
  swells: "push",
  copies: "push",
  overflows: "scare",
  comesUp: "hiding",
  caught: "scare",
  sinks: "hiding",
  ticks: "exact",
  blots: "exact",
  fills: "exact",
  refines: "raised",
  doubles: "deck",
  wrecks: "exhausted",
  feeds: "exhausted",
  halves: "lowered",
  leaves: "raised",
  winds: "winds",
  windsLong: "winds",
  lays: "lays",
  hatches: "hatches",
  learns: "seen",
  chainOff: "chain",
  throws: "hit",
  leans: "cut",
  breaksIn: "hit",
  // The small fry (2026-12-24).
  pops: "loud",
  eatsBar: "cut",
  sorry: "into",
  topples: "lost",
  eatsMoney: "prize",
  coughsUp: "prize",
  politely: "winds",
  explodes: "scare",
  shoots: "scare",
  brings: "runs",
  overIt: "lost",
  strips: "noBars",
  blanks: "scare",
  drops: "discard",
  fetches: "scare",
  butts: "raised",
};
/** A pool family's mark's chip, by its count's id (`FamilyMark.id`). */
export const FAMILY_GLYPH: Readonly<Record<FamilyMark["id"], GlyphName>> = { creeped: "creeped", jittery: "jittery", onCamera: "onCamera", guest: "guest" };

/**
 * The art run's id of each thing of the pack (`char.<id>.<pose>` in art-runs/yard-beast/final/gloss), by its content key
 * (content/keys.ts `THING_KEYS`): its content id, `beast_<key>`, since G1 (2026-12-17) moved the art tables' rows and
 * the kept pictures to the pool's ids. The 3D cast reads the key behind `beast_` (client/skin/cast.ts `aliases`). The
 * Site Security is the kept office guard's pictures (packet section 7).
 */
export const THING_ART = {
  moth: "beast_moth",
  chair: "beast_chair",
  guard: "beast_guard",
  hands: "beast_hands",
  rats: "beast_rats",
  eyes: "beast_eyes",
  monitor: "beast_monitor",
  // A4 r3: the Grey Man in the Counting Man's place (LN701); he has no picture yet, and draws as the stand-in until the
  // Mac builds his figure (LN710).
  grey: "beast_grey",
} as const;
export type ThingArtId = (typeof THING_ART)[keyof typeof THING_ART];

/** The Beast's art id: `char.player.<pose>` (`ArtTable.hero`). */
export const HERO_ART = "player";

/** Art keys the files share: the host's face, a place's backdrop, the intro and close panels, the fallen. */
export const ART = {
  face: "face/host",
  hall: "bg/cells/hall",
  post: "bg/cells/post",
  /** The title's hall with nobody in it, and what stands before it (title-line.tsx): the young man he was, him, his bag and his cage, each once more smaller for a phone (skin/title, painted by art/title-line.py). */
  title: "bg/title",
  titleHost: "title/host",
  titleBeast: "title/beast",
  titleBag: "title/bag",
  titleCage: "title/cage",
  titleHostSmall: "title/host-small",
  titleBeastSmall: "title/beast-small",
  titleBagSmall: "title/bag-small",
  titleCageSmall: "title/cage-small",
  /** The stills of the title's ways to begin (skin/title, taken by art/title-stills.ts). */
  titleGoing: "title/going",
  titleRegular: "title/regular",
  titleHard: "title/hard",
  titleTutorial: "title/tutorial",
  intro: (n: 1 | 2 | 3) => `panel/intro_${n}`,
  close: (act: number) => `scene/a${act}-close`,
  lost: "panel/loss",
  /** A fallen person, lying (LN208): stood in by the nearest picture the game has until the 3D redo paints them (LN193). */
  fallen: (role: FallenRole) => `fallen/${role}`,
  /**
   * G2 (screens.json "Death and victory"; story 8): the video's end card, his cell with one mark on the wall, which
   * offers the next video; and his own reading at a Rest room while Ruth is held (story 6.4: the book upside down). Each
   * stands in on the nearest picture the game has until the 3D redo paints it (LN193, LN200).
   */
  endCard: "panel/end_card",
  reading: "panel/reading",
  /** What the lesson ends on (lesson-end.tsx): two in one shut cell, and him beside it with his thumb up. */
  together: "panel/together",
} as const;

/**
 * The tags the scripted frames carry beyond the shell's: `compose:<name>` marks the frames the screens tool
 * (games/beast/art/screens.ts) photographs at every size of the grid into `final/gloss/screens/`; `scene:<name>` a
 * picture shown whole (an intro screen, an act's close), composed into `final/gloss/scenes/`.
 */
export const COMPOSE_TAG = "compose";
export const SCENE_TAG = "scene";
/**
 * The composed screens, by the names round 1 gave them (the references and the band read them): the cold open with a
 * moth in the cage, the bars short and both ends offered (`cells`); the worked example's Hard fight on its first turn
 * (`eyes`, synthesis 11); a door just shut, its cell staying down (`caged`); the boss with his line over the stage
 * (`boss`); the run on the Site's plan (`run`).
 */
export const COMPOSED = ["cells", "eyes", "caged", "boss", "run"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `${COMPOSE_TAG}:${name}`;
export const SCENES_SHOWN = ["intro-1", "intro-2", "intro-3", "intro-4", "act1-close"] as const;
export type SceneShown = (typeof SCENES_SHOWN)[number];
export const sceneTag = (name: SceneShown): string => `${SCENE_TAG}:${name}`;

// ---- the fight's layout (table.tsx), read by the fight, the cage, the fallen and the facts --------------------------------

/** A figure's place: its id and its box in design px (feet at the box's bottom middle). */
export type Placed = { readonly figure: FigureId; readonly box: Rect };

/** A thing as the stage stands it: loose in the room, in the open cage, shut in a cell this fight (kind `down`), or still to come (kind `waiting`). */
export type ThingStand = "loose" | "cage" | "shut" | "coming";

/**
 * Where everything of a fight stands, in design px. One cage stands open in every fight (2.4): a place on the floor
 * between him and the room. A thing that reaches its nerve is laid inside it from the step that ran it in (the stage
 * walks it there: a re-laid figure moves, packages/shell/src/stage/director.ts), and the cage is drawn over it, bars in
 * front. A shut thing stays on the stage down in its own cage (its defeat pose is the thing sat in its cage; packet 9),
 * clear of the open cage and of every loose thing. The fallen lie on the floor beside the last figure, across none.
 */
export type Layout = {
  readonly stage: Rect;
  readonly hero: Placed;
  /** The open cage, and its plate ("bars 6 / push 7") on it: a count is drawn on the thing it acts on (the packet). */
  readonly cage: Rect;
  readonly plate: Rect;
  /** `back`: it stands in the back rank of the spiders (shares.ts `inRanks`). */
  readonly things: readonly (Placed & { readonly uid: number; readonly stand: ThingStand; readonly back?: true; /** In the cage: its line in the crowd, the foremost 0 (shares.ts `cagedLines`). */ readonly line?: number })[];
  readonly fallen: readonly Placed[];
  /** The hand's band, the ends of the turn, the piles. */
  readonly hand: Rect;
  readonly ends: Rect;
  readonly piles: { readonly draw: Rect; readonly discard: Rect; readonly played: Rect };
};

// ---- what each file exports (index.tsx wires these names) ----------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`; re-exports `Model`, `Shape` from here (the template's tests import them there)
// turn.tsx      `turnOf: TurnOf`
// slice.tsx     `slice: Slice<Shape>`, `healedBefore` (the template's, kept: test/rest-seen.test.tsx)
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable` (renderer: skin/theatre.tsx `Theatre`, LN367), `look: Look`
// skin.tsx      `skins: SkinSet`, `PALETTE`, `CHALK` (his pink chalk)
// glyphs.tsx    `glyphs: Readonly<Record<GlyphName, { svg: string; title: string }>>`
// skin/         world.ts, cast.ts, theatre.tsx (`Theatre`): the code-built 3D Site and cast, from d6710594b
// table.tsx     `sceneOf: SceneOf`, `layoutOf: LayoutOf`, `encounterOf: EncounterOf`
// fight.tsx     `Fight: View<Shape>` (its props add `dress`), `fightKeys: Keys`, `endTurnKey`
// cage.tsx      `CagePlate`, `ThingLine`, `Ends`, `CageCounts`, `DareChips` (props below), drawn inside the fight
// fallen.tsx    `FallenSpots` (the hover targets over the fallen, LN205), `fallenFigures`
// gestures.tsx  `gestures: Gestures<Shape>`
// grid.tsx      `layerOf: (m: Model) => RunLayer<Place>`, `mapGlyphs`, `MARKS`
// behind.ts     the template's, unchanged: what a route left behind
// views.tsx     `viewsOf: (dress: Dress | null) => Views<Shape>`, `route`
// dress.tsx     `DRESS: Dress`, `DiscFace` (play on the cover, next video in the fight)
// cover.tsx     `Cover: View<Shape>` (the title page as his video's cover, before and after: title-line.tsx)
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// intro.ts      `INTRO: Intro` (the pack's `content.intro` when it has one)
// credits.ts    `CREDITS: Credits` (the bible's `credits/` strings as written; LN230, LN356)
// hard.ts       `hardLine` (the template's)
// index.tsx     the client: `defineGame<Shape>(clientWith(DRESS))`, with `words`
// ../art/fallen.ts  `fallenIn: FallenIn`, `FALLEN_ROLES`

/** The fight's turn of a state: null off a fight's player turn and during a pending choice. Reads the state; writes nothing. */
export type TurnOf = (game: Game, state: BeastState) => CageTurn | null;

/** What the stage stands now (Views.stage): the Beast, each thing where `Layout` puts it, the fallen as bystanders. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** The fight's layout for the presented view, or null off a fight. */
export type LayoutOf = (m: Model, box: DesignBox) => Layout | null;

/** A key the page takes (Views.keys' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** The encounter the page draws, from the presented observation (`m.shown ?? m.obs`), or null off a fight. */
export type EncounterOf = (o: BeastObs | null) => EncounterView | null;

// ---- the cage's parts (cage.tsx), drawn by fight.tsx --------------------------------------------------------------------

/**
 * The cage's plate on the open cage (T3-cage-screen (1)): bars over push all turn, "6 / 7", in the Site's hazard yellow
 * when short (the packet: nothing on a fight's frame is red), with `preview` drawn while a card is held or hovered.
 */
export type CagePlateProps = { readonly cage: CageView; readonly box: Rect; readonly preview: PlayPreview | null; /** What hangs on the cage over it (pay.tsx `onFootRail`). */ readonly children?: ReactNode };

/**
 * A thing's line under its figure (T3-cage-screen (2), (3), (5); T4-cage-marks): its nerve bar filled by Fright and
 * running past its end for panic, its class mark with its push, its Cornered chip with its count, its marks (Jumpy, a
 * prize, Hiding) as chips each with its hover; `pick` marks it as the thing Last One In or A Hundred Days would take
 * (T3-noise-count (3)), while such a card is held or hovered.
 */
export type ThingLineProps = {
  readonly thing: CageThing;
  /** The figure it is the plate of, where that is not the thing's own (fight.tsx `Expected`). */
  readonly figure?: FigureId;
  /** It is standing up on the page: its nerve is counted up as it does (door.tsx `useRises`). */
  readonly rises?: boolean;
  readonly enemy: EncounterView["enemies"][number] | null;
  readonly box: Rect;
  readonly preview: PlayPreview["things"][string] | null;
  /** What a card picked up would make of it, over no thing yet: its gate is lit where that is an exact break. */
  readonly own?: PlayPreview["things"][string] | null;
  /** A card is held: every tooltip stands clear of the whole plate, and its own words over it or not at all (fight.tsx `OVER_IT_ATTRS`). */
  readonly held?: boolean;
  /** A calm on the cage shows every remaining amount, including a thing already at zero. */
  readonly calming?: boolean;
  readonly pick: CardPick | null;
  /** The Fright the end of the turn gives it, on its nerve bar (`CageTurn.doors`). */
  readonly gives?: number;
  /** The marks its figure wears itself (`plateMarks`). */
  readonly onBody?: readonly ThingMark["id"][] | undefined;
  /** The turn it stands in: which of its signs are up is settled once a turn (plate-signs.ts `plateUp`). */
  readonly turn?: number;
  /** What the things' own rules will do to it (cage.tsx `signMarks`). */
  readonly signs?: readonly SignMark[];
  /**
   * The control laid over the whole plate while a card held can go to this thing (fight.tsx `PlatePlay`): a click on
   * the plate plays the card there, as a click on its figure does (LN503, 2026-12-19). Absent, the plate takes no click.
   */
  readonly play?: ReactNode;
};

/** The cards of the hand shown he can play now, of how many it has (cage.tsx `freeNow`). */
export type Free = { readonly n: number; readonly of: number };

/**
 * The ends of the turn (T3-cage-screen (4); LN17, LN24, L61): the next-video disc (`CONTROL.endTurn`, `endTurn:press`) named by
 * its offer's `name`, its label chip "End turn"; while the pack offers `hold`, a second control beside it
 * (`CONTROL.holdDoor`) with its own name and price. Each anchors a tooltip; the hits after each are under it.
 */
export type EndsProps = { readonly ends: readonly EndOffer[]; /** The health he has as the page shows it. */ readonly hp: number; /** Told which of their keys is pointed at. */ readonly point?: (on: EndOffer["payload"] | null) => void; /** Those the card in the air changes, as they would then be (`PlayPreview.ends`). */ readonly then?: readonly EndOffer[]; readonly free: Free | null; /** No card of his hand can be played (cage.tsx `nothingLeft`). */ readonly lit?: boolean; /** Whom what the end costs waits for (quiet.ts). */ readonly waits?: Awaited; readonly box: Rect; readonly send: Send<Shape>; readonly disabled: boolean };

/** The counts by his plate that a card brings (2.9): Hype once a card names it, the turn's Loud on the speaker, the Stick of Chalk. */
export type CageCountsProps = { readonly cage: CageView; readonly chalk: number; readonly box: Rect; readonly preview: PlayPreview | null; readonly held?: number | undefined };

/** A dare the replay has told judged: won and what it paid, or lost and its forfeit. */
export type DareTold = { readonly now: "won" | "lost"; readonly n: number };

/** The open dares and the forfeits due, as chips by his plate (6): the bet, the forfeit, the pay. */
export type DareChipsProps = { readonly dare: DareView; /** All in the fight, for what a door can still shut in. */ readonly things: readonly { readonly enemy: unknown }[]; readonly owed: readonly number[]; readonly box: Rect; readonly told?: readonly DareTold[]; /** The cards in his hand as the replay has it (`presentedHand`). */ readonly hand?: number; /** `CageTurn.stuck`. */ readonly stuck?: boolean; /** `PlayPreview.dares` of the card in the air. */ readonly then?: DareView["open"] | undefined; /** How many forfeits have landed since the step began (`CageTold.forfeits`). */ readonly landed?: number };

// ---- the look's drawn parts (art.tsx) -----------------------------------------------------------------------------------

/** How the open cage stands: how far its bars are bowed out by what is in it, 1 as they give, and its gate, 1 swung open, 0 to, null gone. */
export type CageBent = { readonly bow: number; readonly gate: number | null };
/** The bars he has put up, each a rod of the open cage: how many are `up`, how far off its place each is as it drops in or is drawn out (in the cage's heights, null for one not to be seen), and how many `more` a card held would put up. `old`: only so many of them count at the door, and the rest are pale (`CageView.counted`). `wall`: somebody in the room steps over fewer than so many, so the places of those not up yet stand empty (cage/foes/fence_walker.ts). */
export type Rods = { readonly up: number; readonly dropped?: (k: number) => number | null; readonly more?: number; readonly old?: number; readonly wall?: number };

/** The look's parts the fight, the map and the stage draw with: drawings made in code, and the art key of each figure and place. */
export type Look = {
  /** `StageFigure.art` of a thing by its content id (`beast_moth`): `enemy/<THING_ART id>`. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight by its case id and, at the gate, where he is in the fight. */
  backdrop(caseId: string): string;
  /** The corridor of an act's floor, by the act: what stands behind a stop with no place of its own. */
  corridor(act: number): string;
  /** The open cage (2.4: a frame and a few thick bars, packet 9), drawn over what is in it, at the cage's box. */
  cage: (size: Size, bent?: CageBent, bars?: Rods) => string;
  /** A shut cell with no tag, its bars at `at` of its width (rewind.tsx). */
  bareCell: (size: Size, at: readonly number[]) => string;
  /** The lock of the cell the Doorman was shut in as he knocks on it, drawn at the cell's size: how lately it was `struck`, and whether it has `heard` him. */
  hisKnock: (size: Size, o: { readonly struck: number; readonly heard: boolean }) => string;
  /** That cell with its whole front swung out (`open`, 0 to 1), and as it gives way round what stands up in it, `apart` ms into his change, his livery flying. */
  ownCell: (size: Size, o: { readonly open: number; readonly apart?: number }) => string;
  /** The open cage's gate by itself, as it flies off. */
  gate: Drawn;
  /** The star behind what a full cage pays, as it is counted out. */
  star: Drawn;
  /** A shut cage drawn over a shut figure, at its figure's box. */
  cell: Drawn;
  /** His chalk tally of `n` days, in fives: a cell's days on his block. */
  tally(n: number): Drawn;
  /** His camera set down in the room and pointed at him (packet section 2; LN18, LN26), drawn on a fight's floor. */
  camera: Drawn;
  /** The box's front, over Wait For It's cards in it, on a fight's floor by him. */
  cardBox: Drawn;
};

// ---- G2: every screen of the screen list (the G2 architect, 2026-12-17) ---------------------------------------------------
//
// What each new file exports (the stubs the architect wrote; each unit fills its own, the signatures stay):
//
// acts.ts       `RUTH_HELD`, `BOSSES_LATER`, `gameOf`, `gameAt`, `ruthHeld`, `packRun`, `atAct`: the game a page reads,
//               and a state moved to a later act's start (G2's fixtures.ts, gone with A4's acts in the pack)
// raised.tsx    `raisedOf`, `RaisedFace`: a card's raised face, shown anywhere a card is (unit fight)
// seam.ts       `seamOf`, `seamAt`, `seamPictures`: an act's seam as a step tells it (unit run)
// history.tsx   `keepPlan`, `plansAfter`, `videoOf`, `historyAfter`, `readHistory`, `writeHistory`, `historyOf`,
//               `Videos`, `Book`: past videos and the Site's book (unit history)
// parity.ts     `PARITY`: each line of the screen list, its frames and what waits on an ask (the architect; unit frames)

/**
 * An act's seam as a step tells it (core `actEnded`, `actStarted`; content `ActDef.closing`, `ActDef.opening`): the act
 * that ended, the act that began and its name, and every picture of the closing then the opening, in order, as the
 * shell's ScenePanel draws one. The core keeps no seam on the state (ask G2-seam-state), so the slice keeps the step's
 * (seam.ts `seamOf`) until the player has gone on from its last picture or acts; a reload shows the next act without it.
 * `closing`: how many of the pictures are the closing's, which the bar's chapter names by the act that ended (the G2
 * fixer, 2026-12-17: the bar read "ACT 2" while Act 1's closing played).
 */
export type Seam = { readonly ended: number; readonly began: number; readonly name: string; readonly closing: number; readonly pictures: readonly ScenePicture[] };

/**
 * One act's plan as he left it (story 6.1, "The record": "At the end of a run the three plans are its history"): the
 * act, and its map as the run page drew it at the act's end, the rooms he went through `been: "taken"` (each a door he
 * shut and chalked) and the rooms walked past `been: "passed"`. `last`: the case its act ended on; absent on one kept
 * before 2026-12-24, when every act had one.
 */
export type KeptPlan = { readonly act: number; readonly map: MapFacts; readonly last?: string };

/**
 * A past video: one finished run on this device (screens.json "Run history and compendium": "Past runs are his past
 * videos. Each replays as its three plans, with his chalk route and a mark on every door that run shut").
 */
export type PastVideo = {
  /** Its number on this device, from 1: the title's "#n". */
  readonly n: number;
  readonly seed: number;
  readonly difficulty: Difficulty;
  readonly result: "won" | "lost";
  /** Each act's plan as he left it, Act 1 first: one for each act the run reached. */
  readonly plans: readonly KeptPlan[];
  /** The kinds of thing this run shut in, by content id, each once, in the order first shut in. */
  readonly caged: readonly string[];
  /** The hard rooms it walked past (the bar's count): caught at the gate on a won run. */
  readonly left: number;
  /** The sponsor's deal it was shot under, by its id (deals/<id>.ts); absent with none. */
  readonly deal?: string;
};

/**
 * What this device keeps across runs (`Slice.device`, under `yard.<ns>.device`): its past videos, newest last, at most
 * `VIDEOS_KEPT`; and the Site's book (screens.json: "a page a thing, in the file's flat voice, for every kind this player
 * has caged"), every kind of thing shut in on this device, by content id, in the order first shut in; and the scenes
 * between acts gone through here (seam.ts `between`), by id, absent for none.
 */
export type History = { readonly videos: readonly PastVideo[]; readonly book: readonly string[]; readonly scenes?: readonly string[] };

/** The past videos a device keeps: the oldest goes when a new one would pass this. */
export const VIDEOS_KEPT = 12;

/**
 * The scripted frames G2 adds (facts.tsx `script`), by id: each opens a screen of the screen list (parity.ts `PARITY`).
 * The three acts' are made on the fixture (fixtures.ts); the cover's on a history the frames put on the page.
 */
export const FRAME = {
  // the three acts, on the fixture
  /** Act 1's boss beaten, the act not the last: one of three trophies from his room, or none. */
  bossTrophies: "boss-trophies",
  /** The step that ends Act 1: its closing over the page, then Act 2's opening (one frame a picture, `scene-past:<k>`). */
  seam12: "seam-1-2",
  /** The step that ends Act 2. */
  seam23: "seam-2-3",
  /** Act 2's plan from its first row: sheet 2 of 3, the bar's Route at its second part. */
  runAct2: "run-act2",
  /** A Rest room in Act 2 with Ruth held: his own reading, the book upside down. */
  studyHeld: "study-held",
  /** The Shop in Act 2. */
  shopAct2: "shop-act2",
  /** Act 3's plan: its last stop the front gate, with a mark for each hard room walked past waiting there. */
  runAct3: "run-act3",
  /** The last fight, at the front gate. */
  gate: "gate",
  /** The won run's ending: Act 3's own pictures (Day One). */
  dayOne: "ending-day-one",
  /** The video's end card after the won ending: his cell with one mark, the run's block, what waited at the gate caught. */
  endCard: "ending-card",
  // anywhere a card is
  /** A card offered with its raised face shown. */
  rewardRaised: "reward-raised",
  /** A hand card's raised face. */
  handRaised: "fight-raised",
  /** The deck from the plan, sorted; and with every raised face toggled on. */
  deckRun: "deck-run",
  deckRaised: "deck-raised",
  // the bar
  /** Every trophy of the run's game held: on the plan, the reward and a fight, the bar folds the rest into one chip. */
  shelfRun: "shelf-run",
  shelfReward: "shelf-reward",
  shelfFight: "shelf-fight",
  // the cover
  /** Past videos: this device's finished runs. */
  videos: "videos",
  /** One past video: its plans, his chalk route, a mark on every door shut. */
  video: "video",
  /** The Site's book: a page a kind of thing caged on this device. */
  book: "book",
} as const;
export type FrameId = (typeof FRAME)[keyof typeof FRAME];

/**
 * The frame tags G2 adds, which `frames.place` reads: `raised:<uid>` shows that card's raised face (a hand card, or an
 * offered card by its drawing's uid); `deck-raised` turns the deck drawer's toggle on; `seam` keeps the seam that began
 * the act (Msg `seamAt`); `history` puts the frames' history on the page (Msg `history`); `video:<n>` opens that past
 * video.
 */
export const RAISED_TAG = "raised";
export const DECK_RAISED_TAG = "deck-raised";
export const SEAM_TAG = "seam";
export const HISTORY_TAG = "history";
export const VIDEO_TAG = "video";
