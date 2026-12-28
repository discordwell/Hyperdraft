// What the turn as it is laid out now will do, on the fight's page (mechanics/train/forecast.ts `turnAhead`): the health
// each foe is left with on its own bar, who falls, what Daisy is left with, the Heat, the Drag and the Cinders; and
// behind one toggle, or on the hover of one carriage, the working: what each carriage deals, what Block takes of each
// hit first, what a carriage takes, what is left for Daisy.
//
// 2026-12-21, the owner, of another game of his: "they give precise combat calculations and let you undo, since a lot
// of people will be playing it as a beginner"; "there should be a toggle for it or you have to hover over to see what
// exactly will happen... in addition to the summary." So the summary is always drawn and small, and the working is one
// control away. Every number here is the engine's own end of the turn played on a copy; the page adds none.

import { Fragment, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, EnemyId } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, IntentChip, PlateModel, Point, Rect, Settings } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useBesideArrow } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { chipNumber } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { game } from "../content/index.ts";
import { SIGHTED, aimAmong } from "../mechanics/train/aim.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import type { FoeHit } from "../mechanics/train/forecast.ts";
import type { movesAgain } from "../mechanics/train/forecast.ts";
import { givenBy } from "../mechanics/train/forecast.ts";
import { backSaid, standsSaid } from "../mechanics/train/leaves.ts";
import type { LineNow } from "../mechanics/train/lines-now.ts";
import type { Marks, NextTurn as Starts } from "../mechanics/train/marks.ts";
import { NO_MARKS } from "../mechanics/train/marks.ts";
import type { Does } from "../mechanics/train/plays-now.ts";
import type { WorkKind } from "../mechanics/train/works-now.ts";
import type { FlatcarView } from "../mechanics/train/view.ts";
import { WORK_KINDS } from "../mechanics/train/works-now.ts";
import { noHandSaid, passesSaid } from "../mechanics/train/words.ts";
import type { Lever } from "../mechanics/types.ts";
import { HiredFace } from "./hired-face.tsx";
import { EDGE, clearPlace, groundTaken } from "./layout.tsx";
import { sounds } from "./heard-now.ts";
import type { FightObs, GlyphName, Lay, LtObs, Model, Pull, PullPrice, TrainLayout, TurnAhead } from "./shape.tsx";
import type { Badge, BarMark } from "./table.tsx";
import { pageObs } from "./shape.tsx";
import { lineGives } from "./gives.ts";
import { MOVE_IT } from "./phone/words.tsx";
import { cardSides } from "./sides.ts";
import type { TextPx } from "./text.ts";
import { DRAWN_PX, asTextTo } from "./text.ts";
import { often } from "./words.tsx";

// ---- which turn is read ----------------------------------------------------------------------------------------------

/** An end of the turn the page may ask for: where the lever stands, and a card laid (or moved), taken back or played, or the sight moved to a foe, first. */
export type End = { readonly lever: Lever; readonly lay?: Lay; readonly lift?: number; readonly play?: ActionKey; readonly sight?: number };

/** A card held where it would be laid, or where it would be played: the action a release there makes; or a card laid already, held over the hand (laid.tsx). */
export type Held = { readonly lay: Lay } | { readonly play: ActionKey } | { readonly lift: number };

/** The lever as a card held would leave it: what END TURN does then, and each pull's price and what it would do, were there the energy for it; a pull is null where the card ends the fight. */
export type LeverThen = { readonly end: TurnAhead | null; readonly pulls: Readonly<Record<Pull, Pick<PullPrice, "energy" | "cinders" | "would" | "barred"> | null>> };

/** What the cards of the hand would do played now, by their uid: those alone whose words turn on how things stand. */
export type PlaysIn = ReadonlyMap<number, readonly Does[]>;
/** Each foe's moves of the turns to come, by its uid, the next one's first; null for one nobody can read. */
export type MovesAgain = ReturnType<typeof movesAgain>;
/** A card held where it would be coupled (`on`, a carriage), or anywhere else, where it would be played: on a foe, or on none yet. */
export type HeldAt = { readonly card: number; readonly on: number | null; readonly foe: number | null };
/** The energy there is once a card is let go where it is, with all its line gives, and the notches open now that this is too little for; null for the energy where the fight ends by it. */
export type Paid = { readonly energy: number | null; readonly shuts: readonly Pull[] };
/** What the page may ask of the engine beside the fight as it stands: what the hand's cards would do played now, another end of the turn, the lever as a card held would leave it, the energy a card played or laid leaves and the notches that is too little for, what a card held is about (marks.ts), why it would do nothing played now (idle.ts), and the Play lines the carriages do before the next turn, as it stands or with a card or a carriage let go where it is held (lines-now.ts). */
type Readers = { readonly plays: () => PlaysIn; readonly read: (e: End) => TurnAhead | null; readonly lever: (held: Held) => LeverThen | null; readonly paid: (key: ActionKey) => Paid; readonly marks: (at: HeldAt) => Marks; readonly idle: (card: number) => string | null; readonly again: (act: ActionKey | null) => MovesAgain; readonly lines: (held: Held | null) => readonly LineNow[] };
const READERS = new WeakMap<FightObs, Readers & { readonly had: Map<string, TurnAhead | null>; readonly levers: Map<string, LeverThen | null>; readonly pays: Map<ActionKey, Paid>; readonly marked: Map<string, Marks>; readonly idles: Map<number, string | null>; readonly agained: Map<ActionKey | null, MovesAgain>; readonly lined: Map<string, readonly LineNow[]>; now?: PlaysIn }>();

/** Keeps the engine's readers beside the fight they read (engine.tsx `fightOf`): the page holds no state of the engine's. */
export function keepAhead(fight: FightObs, readers: Readers): void {
  READERS.set(fight, { ...readers, had: new Map(), levers: new Map(), pays: new Map(), marked: new Map(), idles: new Map(), agained: new Map(), lined: new Map() });
}

const NO_PLAYS: PlaysIn = new Map();
/** What the cards of the hand would do played now: the numbers their signs have at rest. */
export function playsIn(fight: FightObs | null): PlaysIn {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? NO_PLAYS : (r.now ??= r.plays());
}

/**
 * What the lever's notches say: of the turn as it stands, or, while a card is held where it can go, as it would be let go
 * there, as the plates say it (`shownAhead`). Regression (a player's look, 2026-12-24): with a Headbutt over a carriage the
 * plate counted it and HIGHBALL did not, so "this card, then the lever, wins" was seen only once the card was gone.
 */
export function leverWith(fight: FightObs, held: Held | null): LeverThen {
  const r = READERS.get(fight);
  if (held === null || r === undefined) return fight;
  const key = JSON.stringify(held);
  let then = r.levers.get(key);
  if (then === undefined) r.levers.set(key, (then = r.lever(held)));
  return then ?? fight;
}

/**
 * The notches open now that a card would shut, by what it costs: every way it can be let go where it is (`keys`) leaves too
 * little energy for them. A card that gives the energy back shuts none.
 */
export function shutBy(fight: FightObs, keys: readonly ActionKey[]): readonly Pull[] {
  const r = READERS.get(fight);
  if (r === undefined || keys.length === 0) return [];
  const by = keys.map((k) => once(r.pays, k, () => r.paid(k)).shuts);
  return (["highball", "wide"] as const).filter((n) => fight[n] !== null && by.every((shut) => shut.includes(n)));
}

/** The energy a card let go by this key leaves, with all its line gives; null where the fight ends by it. */
export function energyWith(fight: FightObs | null, key: ActionKey): number | null {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? null : once(r.pays, key, () => r.paid(key)).energy;
}

/** What of `had` a reader is asked for once. */
function once<K, V>(had: Map<K, V>, key: K, read: () => V): V {
  if (!had.has(key)) had.set(key, read());
  return had.get(key)!;
}

/** What a card held is about: the carriages, the foes and the empty places its line changes, let go where it is. */
export function marksWith(fight: FightObs | null, at: HeldAt): Marks {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? NO_MARKS : once(r.marked, `${at.card}|${at.on ?? ""}|${at.foe ?? ""}`, () => r.marks(at));
}

/** Why a card of the hand would do nothing played now, in a sentence; null where it does something. */
export function idleOf(fight: FightObs | null, card: number): string | null {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? null : once(r.idles, card, () => r.idle(card));
}

const NO_MOVES: MovesAgain = {};
/** The next turns' moves of each foe that does again what it does: as the turn stands, or once a card is played by its key. */
export function movesWith(fight: FightObs | null, play: ActionKey | null): MovesAgain {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? NO_MOVES : once(r.agained, play, () => r.again(play));
}

const NO_LINES: readonly LineNow[] = [];
/** The Play lines carriages do before the next turn, or would if they are destroyed: as the turn stands, or with what is held let go where it is. */
export function linesWith(fight: FightObs | null, held: Held | null): readonly LineNow[] {
  const r = fight === null ? undefined : READERS.get(fight);
  return r === undefined ? NO_LINES : once(r.lined, JSON.stringify(held), () => r.lines(held));
}

/** What another end of this turn would do: a card held over a carriage or a foe, before it is let go. Null for one the train refuses. */
export function aheadWith(fight: FightObs, e: End): TurnAhead | null {
  const r = READERS.get(fight);
  if (r === undefined) return null;
  const key = `${e.lay === undefined ? "" : `${e.lay.card}@${e.lay.flatcar}`}|${e.lift ?? ""}|${e.play ?? ""}|${e.sight ?? ""}|${e.lever}`;
  let a = r.had.get(key);
  if (a === undefined) r.had.set(key, (a = r.read(e)));
  return a;
}

/**
 * What the pointer or the focus rests on, that changes what is shown: a notch of the lever, a carriage, a foe. A notch is
 * rested on in one turn (`turn`): the lever pulled, the next turn's notch is come to anew. `sight`: the sight can be moved
 * to the foe with a press.
 */
export type Rest = { readonly on: "lever"; readonly notch: Lever; readonly turn: number } | { readonly on: "carriage"; readonly flatcar: number } | { readonly on: "foe"; readonly uid: number; readonly sight?: true };

/**
 * The observation the turn's numbers are read off: the page's, but while a card he played plays out, the one it leaves,
 * for what the turn comes to is already the turn with it played. Regression (played, 2026-12-21): the plate of a dog his
 * Headbutt had just felled went on saying it would be left with 4.
 */
export const aheadObs = (m: Pick<Model, "obs" | "shown" | "ending" | "shell">): LtObs | null => (m.ending === undefined && m.shell.busy && m.shell.replayKind === "own" ? m.obs : pageObs(m));

/**
 * The turn the page shows now: the one being played out once it is ended (its numbers stay until the player's next
 * choice), else a card held over a carriage, a foe or the ground as if it were let go there, else the notch's the player
 * rests on, else END TURN's, the sight as it would stand on the foe rested on. Null while something else plays, and off a turn.
 */
export function shownAhead(m: Model, rest: Rest | null, held: Held | null): TurnAhead | null {
  const o = aheadObs(m);
  const f = o?.fight ?? null;
  if (o === null || f === null) return null;
  if (m.ending !== undefined) return f[m.ending];
  // Nothing can be done on it any more (a turn of a lost fight shown again, once it has won there): no end of a turn is to come.
  if (m.legal.length === 0 && !m.shell.busy) return null;
  const newest = m.obs?.inner.screen.view === "encounter" ? m.obs.inner.screen.turn : null;
  if (newest === null || m.view?.inner.encounter?.turn !== newest || (m.shell.busy && m.shell.replayKind !== "own")) return null;
  if (held !== null) {
    const a = aheadWith(f, { lever: "end", ...held });
    if (a !== null) return a;
  }
  if (rest?.on === "lever" && rest.turn === newest) return f[rest.notch] ?? f.end;
  // On the foe's figure alone: its plate is read, and says what the turn as it stands leaves it.
  return (rest?.on === "foe" && rest.sight === true ? aheadWith(f, { lever: "end", sight: rest.uid }) : null) ?? f.end;
}

// ---- the plates -------------------------------------------------------------------------------------------------------

/** The glyph of a figure that falls. */
export const FALLS = "falls";

/** What a foe's plate says the turn leaves it: its health where it changes, the skull where it falls, "≤" where that is only the most it can be. */
export function foeAfter(a: TurnAhead | null, uid: number, hp: number): PlateModel["after"] {
  const f = a?.foes[String(uid)];
  if (f === undefined) return undefined;
  if (f.falls !== null && f.falls !== "spared") return { hp: 0 };
  if (!f.sure) return { hp: f.n, mark: "≤" };
  return f.n === hp ? undefined : { hp: f.n };
}

/** The same for Daisy, said whether or not it changes: that nothing reaches her is what a player lays Block for. */
export function daisyAfter(a: TurnAhead | null): PlateModel["after"] {
  if (a === null) return undefined;
  if (a.daisy.falls) return { hp: 0, glyph: FALLS };
  if (!a.daisy.sure) return { hp: null, mark: "?" };
  const up = a.daisy.stands;
  // Where she stands up again on the way, both steps stand before what she has then: "0, 25, 12".
  return up === null ? { hp: a.daisy.n } : { hp: a.daisy.n, mark: up.n === a.daisy.n ? "0, " : `0, ${up.n}, ` };
}

/** Whether a foe falls this turn to a bet it pays with the last of its health, and not to the train. */
const goesBroke = (a: TurnAhead | null, uid: number): boolean => a?.foes[String(uid)]?.falls === "after" && a.acts.some(({ foe, bet }) => foe === uid && bet !== undefined && bet.last && bet.count >= bet.n);
/** Whether a foe bursts in place of its move this turn: what fells it then may be that, and not the train. */
const burstsIn = (a: TurnAhead | null, uid: number): boolean => a?.acts.some((x) => x.foe === uid && x.bursts !== undefined) === true;

/** A foe's plate's words for it, after its health. */
export function foeAfterLine(a: TurnAhead | null, uid: number): string {
  const f = a?.foes[String(uid)];
  if (f === undefined) return ".";
  if (f.falls === "before") return ", and it falls this turn before it can act.";
  if (f.falls === "after") return goesBroke(a, uid) ? ", and she falls this turn: she can't pay her bet." : burstsIn(a, uid) ? ", and it falls this turn, once it has burst." : ", and your train fells it this turn, after it acts.";
  if (f.falls === "leaves") return ".";
  if (f.falls === "spared") return ", and you spare it: the last of the others falls this turn.";
  return `, and ${f.n}${f.sure ? "" : " or less"} after this turn.`;
}

/** Daisy's. `fitting`: a fitting's name by its key; what is none of hers and stands her up again is Death's favour. */
export function daisyAfterLine(a: TurnAhead | null, fitting: (key: string) => string | undefined): string {
  if (a === null) return ".";
  if (a.daisy.falls) return ". This turn she falls.";
  if (a.daisy.unseen) return ". After this turn you can't tell: one of them hides what it will do.";
  if (!a.daisy.sure) return `, and ${a.daisy.n} or less after this turn, by what you draw.`;
  const up = a.daisy.stands;
  return `, and ${a.daisy.n} after this turn.${up === null ? "" : ` ${standsSaid(fitting(up.by) ?? "Death", up.n)}`}`;
}

/** Whether her train fells a foe this turn; one that leaves (the house her train runs into) is not felled, nor a herd that is spared. */
export const fells = (a: TurnAhead | null, uid: number): boolean => ["before", "after"].includes(a?.foes[String(uid)]?.falls ?? "");

/**
 * The move of a foe that falls this turn: struck out and gray where it falls before it can act, for none of it comes, and the
 * skull on its body (fight.tsx `FallsMark`). Where it acts first, its move as it stands, for all of it comes, and the skull
 * behind it in the same row, after an arrow: the row is read in the order things happen. The house her train runs into is
 * one that acts first. A herd that is spared has no skull at all: its move goes gray where the fight is over before it.
 * 2026-12-24, asked for: "its blow is what should change: struck out, gone gray. Then nobody needs to compare skulls". Regressions
 * (three players' runs, 2026-12-23 and 24): one that fell first had no move over it and the other a second skull behind an
 * arrow, which read as the same skull; and before that she took 3 from a foe with a skull she held for dead. 2026-12-27, a
 * player on a phone: the skull lay on the body of both, and a dog that wore it still tore the carriage off that it aimed at.
 */
export function asItFalls<C extends Omit<IntentChip, "tip"> & { readonly tip?: string }>(chips: readonly C[], a: TurnAhead | null, uid: number): readonly C[] {
  const falls = a?.foes[String(uid)]?.falls ?? null;
  if (falls === null) return chips;
  const spared = falls === "spared", never = falls === "before" || (spared && a?.acts.some((x) => x.foe === uid) !== true);
  const says =
    falls === "before" ? "It falls before it can act."
    : spared ? (never ? "The fight is over before it can act." : "It does this first, and then the fight is over.")
    : falls === "leaves" ? "You run into it, and then it is gone."
    : goesBroke(a, uid) ? "She can't pay, and she falls."
    : burstsIn(a, uid) ? "It bursts, and then it falls."
    : "It does this first, and then your train fells it.";
  const row = chips.map((c) => ({ ...c, ...(never ? { misses: true as const } : {}), ...(c.tip === undefined ? {} : { tip: `${c.tip}\n${says}` }) }));
  // One with no move over it has the skull on its body.
  return never || spared || row.length === 0 ? row : [...row, { glyph: FALLS, n: null, times: 1, then: true, tip: says } as unknown as C];
}
/** Whether the skull of a foe that falls stands in the row of its move (`asItFalls`), and so not on its body. */
export const fallsInRow = (chips: readonly Pick<IntentChip, "glyph">[]): boolean => chips.some((c) => c.glyph === FALLS);

/** A count's number then, where it changes: the Heat, the Drag. "?" where the turn does not say. */
export function countAfter(now: number, then: { readonly n: number; readonly sure: boolean } | null): string | null {
  if (then === null) return null;
  if (!then.sure) return "?";
  return then.n === now ? null : String(then.n);
}

// ---- what a pull gives -------------------------------------------------------------------------------------------------

/** One thing a pull gives: its sign, how much, and whether that is sure (else so much or more). */
export type Given = { readonly glyph: string; readonly n: number; readonly sure: boolean };
/** What a pull may give, in the order a notch has room for it: what a card in the hand says of itself too, damage and Block first. */
const GIVES = [["hit", "damage"], ["guard", "block"], ["draw", "draw"], ["energy", "energy"], ["heat", "heat"]] as const;

/** What a pull gives in all, its damage as far as `till` (forecast.ts `givenBy`), two things at the most; one that gives nothing says 0 damage. */
export function givesInAll(pulled: TurnAhead | null, till: "foes" | "next" = "next"): readonly Given[] {
  const by = pulled === null ? null : givenBy(pulled, till);
  const all = GIVES.map(([glyph, of]) => ({ glyph, ...(by?.[of] ?? { n: 0, sure: true }) }));
  // A card that may come up and may not is not said at all: "?" cards tells nobody anything.
  const some = all.filter((g) => g.n !== 0 || (!g.sure && g.glyph !== "draw")).slice(0, 2);
  return some.length > 0 ? some : all.slice(0, 1);
}

/** A number of a turn ahead, as the page writes it: "≥14" for one that is so much or more, "?" where nothing is known. */
export const countWords = (n: number, sure: boolean): string => (sure ? String(n) : n <= 0 ? "?" : `≥${n}`);

// ---- one carriage's work ---------------------------------------------------------------------------------------------

/**
 * One kind of thing a carriage does, as a chip: its glyph, its number if it works now, and the number it has as the
 * next turn starts where that is another (`then`). Null for one it does nothing of by then.
 */
export type WorkChip = { readonly glyph: string; readonly text: string | null; readonly then: string | null };

/** Numbers as a person adds them: "12", "12 ×2", "12+6". */
export function sumWords(ns: readonly number[]): string {
  if (ns.length === 0) return "0";
  if (ns.every((n) => n === ns[0])) return ns.length === 1 ? String(ns[0]) : `${ns[0]} ×${ns.length}`;
  return ns.length <= 3 ? ns.join("+") : String(ns.reduce((a, b) => a + b, 0));
}

/**
 * What it makes, each time with its plus ("2 ×2" would read as Block there already); past three times, in all. Regression
 * (played, 2026-12-22): a Brace held over a carriage said "+4", and only the 2 it makes as the turn ends met the blow.
 */
const made = (ns: readonly number[]): string => (ns.length <= 3 ? ns.map((n) => `+${n}`).join(" ") : `+${ns.reduce((a, b) => a + b, 0)}`);

const WORK_GLYPHS: Readonly<Record<WorkKind, string>> = { hit: "hit", heat: "heat", block: "guard", draw: "draw", energy: "energy" };

/**
 * One carriage's own numbers, as chips, in the order a card lists them: what it does if it works now, as the train stands
 * (mechanics/train/works-now.ts). What comes of it is the lever's to say, and the plates'. With the turn only ended a carriage
 * coupled before works after the foes have acted, and then the hollow number is the one that comes; the full one stands there
 * all the same, for a foe that goes for the hardest hitter goes by it (`hitsFirst`), and a pull of the lever gives it. With a
 * card held that sets the carriage off, the full number is what the card has it do, as it is let go.
 * 2026-12-24, asked for: "what this carriage does the next time it works, and nothing else ... full is now, hollow is the
 * turn after". Regression (a stranger's run, the same day): it was all that would still land, this turn's work and the
 * next's in one sum and less what Block took: 5 over a Headbutt that hits for 2, and 2 over a Cowhand that hits for 10.
 */
export function workOf(turn: TurnAhead, card: number): readonly WorkChip[] {
  const work = turn.works[String(card)];
  if (work === undefined) return [];
  const say = (kind: WorkKind, ns: readonly number[] | undefined): string | null => (ns === undefined ? null : kind === "hit" ? sumWords(ns) : ns.every((n) => n === 0) ? "0" : made(ns));
  return WORK_KINDS.flatMap((kind) => {
    const [text, then] = [say(kind, work.now[kind]), say(kind, work.then?.[kind])];
    return text === null && then === null ? [] : [{ glyph: WORK_GLYPHS[kind], text, then }];
  });
}

/** How high one of a carriage's chips stands, with the gap to the next, px. */
export const WORK_ROW = 23;
/** The most room across one takes with the gaps at its sides: a sign and two numbers of two digits, px. */
export const WORK_WIDE = 92;
/** About how wide a sign stands with both its numbers, px, in the player's words (`tx`). */
const bothWide = (now: string, then: string, tx: (px: number) => number): number => 26 + tx(14) + tx(8.5) * now.length + tx(9.2) * then.length;
/** A carriage's chips, the number of the turn after in outline, so far behind the first that 2 and 5 are never 25, clear of its tooltip, stood over its card and growing up from it; on a phone, whose cards stand under the bar, under it and growing down over the carriage (`under`), but for a card a finger brings there. `most`: the room across one has where the next carriage's stand beside it: the number of the turn after is left out where the two would lie under those. */
export function CarriageWork(props: { readonly flatcar: number; readonly chips: readonly WorkChip[]; readonly over: Rect; readonly gap: number; readonly under?: boolean; /** A card is held over the carriage: they stand over it, for one that goes with the pointer would lie on them. */ readonly held?: boolean; /** Signs of what comes at it stand at its foot too, on the right half (struck.tsx): these take the left. */ readonly beside?: boolean; readonly most?: number | undefined }) {
  const tx = useTextPx();
  if (props.chips.length === 0) return null;
  const chips = props.chips.map((c) => (c.text !== null && c.then !== null && bothWide(c.text, c.then, tx) > (props.most ?? Infinity) ? { ...c, then: null } : c));
  const cx = props.over.x + props.over.w / 2 - (props.beside === true ? 2 : 0);
  return (
    <span data-table="" data-work={props.flatcar} data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: cx, ...(props.under === true ? { top: props.over.y + props.over.h + props.gap, transform: `translate(${props.beside === true ? -100 : -50}%, 0)` } : { top: props.over.y - props.gap, transform: "translate(-50%, -100%)" }), display: "flex", flexDirection: "column", alignItems: "center", gap: 2, pointerEvents: "none", zIndex: props.held === true ? "calc(var(--z-flight) + 1)" : "var(--z-live)" }}>
      {chips.map((c) => (
        <span key={c.glyph} data-work-kind={c.glyph} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 5px", borderRadius: 5, background: "var(--plate)", color: "var(--on-plate)", border: "1px solid var(--game-ring)", fontSize: tx(15.5), lineHeight: 1.1, whiteSpace: "nowrap" }}>
          <Glyph name={c.glyph} size={tx(14)} />
          {c.text !== null && <span data-now="">{c.text}</span>}
          {c.then !== null && <span data-then="" style={{ color: "transparent", WebkitTextStroke: "1px var(--on-plate)", letterSpacing: "0.06em", fontSize: tx(17), ...(c.text === null ? {} : { marginLeft: 8 }) }}>{c.then}</span>}
        </span>
      ))}
    </span>
  );
}

/** Lines from carriages to the foes they hit this turn, an arrowhead at each foe: under the intents, whose numbers they would cross out. */
export function WorkLines(props: { readonly lines: readonly { readonly from: Point; readonly to: Point }[]; readonly w: number; readonly h: number }) {
  if (props.lines.length === 0) return null;
  return (
    <svg data-work-lines={props.lines.length} aria-hidden="true" width={props.w} height={props.h} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) - 1)", overflow: "visible" }}>
      {props.lines.map(({ from, to }, i) => {
        const a = Math.atan2(to.y - from.y, to.x - from.x);
        const tip = (d: number): string => `${to.x - Math.cos(a + d) * 14} ${to.y - Math.sin(a + d) * 14}`;
        const d = `M${from.x} ${from.y}L${to.x} ${to.y}M${tip(0.45)}L${to.x} ${to.y}L${tip(-0.45)}`;
        return (
          <g key={i} style={{ fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }}>
            <path d={d} style={{ stroke: "var(--plate)", strokeWidth: 6, opacity: 0.7 }} />
            <path d={d} style={{ stroke: "var(--game-ring)", strokeWidth: 3 }} />
          </g>
        );
      })}
    </svg>
  );
}

// ---- what comes at her ------------------------------------------------------------------------------------------------

/** What one carriage takes of a hit. */
type Taken = { readonly flatcar: number; readonly n: number };
/** One row of the working of what comes at Daisy: a hit as it lands, what the boiler or the Cinders burn, or what her own cards cost her. */
export type ComesRow = { readonly from: string; readonly glyph: string; readonly amount: number; readonly blocked: number; readonly cars: readonly Taken[]; readonly reached: number };

/** Every loss the turn brings, in the order it comes. */
export function comesOf(a: TurnAhead, foe: (uid: number) => string): readonly ComesRow[] {
  const d = a.daisy;
  return [
    ...(d.own > 0 ? [{ from: "Your cards", glyph: "health", amount: d.own, blocked: 0, cars: [], reached: d.own }] : []),
    ...(d.boiler > 0 ? [{ from: "Boiler", glyph: "heat", amount: d.boiler, blocked: 0, cars: [], reached: d.boiler }] : []),
    ...(d.cinders > 0 ? [{ from: "Cinders", glyph: "cinder", amount: d.cinders, blocked: 0, cars: [], reached: d.cinders }] : []),
    ...a.acts.flatMap((x) => x.hits.map((h) => ({ from: foe(x.foe), glyph: h.cars.length === 0 ? "hit" : "car-hit", amount: h.amount - h.none, blocked: h.blocked, cars: h.cars, reached: h.reached }))),
  ];
}

/**
 * The working as it stands on a desk, px: the most its table is wide (the longest name whole: "The Hangman Express"), its
 * type, its row's height, its rim, the least a name takes, and its gap to all round it; on lines, a line's height and rim.
 * `fewest`: the rows it keeps where the room is short, the rest summed in the last.
 */
export const COMES = { w: 400, px: 16, row: 24, pad: 8, least: 90, gap: 8, line: 21, rim: 2, fewest: 3 } as const;
type ComesForm = Readonly<Record<keyof typeof COMES, number>>;
/** The same on a phone: small enough for the ground between the train and the hand, and its lines for the sky over the cards. */
export const COMES_PHONE: ComesForm = { w: 400, px: 13, row: 18, pad: 4, least: 70, gap: 3, line: 18, rim: 1, fewest: 2 };
/** About how wide it stands for these rows: its longest name, and its four columns. */
const comesWidth = (rows: readonly ComesRow[], form: ComesForm): number =>
  Math.min(form.w, (Math.max(90, ...rows.map((r) => r.from.length * 8.4)) + 34 * 3 + Math.max(64, ...rows.map((r) => 42 * r.cars.length))) * (form.px / COMES.px) + 4 * 6 + 22);
const comesHeight = (rows: number, form: ComesForm): number => (rows === 0 ? 0 : form.row * (rows + 1) + 2 * form.pad);

/** What the carriages took of a hit between them. */
const tookOf = (r: ComesRow): number => r.cars.reduce((n, c) => n + c.n, 0);

/** What each carriage takes in all, of hits that share some. */
const together = (cars: readonly Taken[]): Taken[] => [...new Set(cars.map((c) => c.flatcar))].map((flatcar) => ({ flatcar, n: cars.reduce((n, c) => n + (c.flatcar === flatcar ? c.n : 0), 0) }));

/** The most rows drawn; the rest are summed in a last one. */
export const COMES_MOST = 6;
export const comesFit = (rows: readonly ComesRow[], most = COMES_MOST): readonly ComesRow[] =>
  rows.length <= most ? rows : [...rows.slice(0, most - 1), rows.slice(most - 1).reduce((s, r) => ({ from: "The rest", glyph: "hit", amount: s.amount + r.amount, blocked: s.blocked + r.blocked, cars: together([...s.cars, ...r.cars]), reached: s.reached + r.reached }))];

/** A row on one line, for the sky: its parts that are nothing are left out. `px` its type; `gap` between two parts, `apart` between two rows. */
export const STRIP = { px: 14, gap: 8, apart: 22 } as const;
/** About how wide a row stands so: its name, its hit, and what Block, each carriage and she take. */
const stripWidth = (r: ComesRow): number => {
  const n = (x: number): number => STRIP.gap + 18 + String(x).length * 8.2;
  return r.from.length * 7.4 + n(r.amount) + (r.blocked > 0 ? n(r.blocked) : 0) + r.cars.reduce((w, c) => w + STRIP.gap + 22 + String(c.n).length * 8.2, 0) + n(r.reached);
};
/** The rows on lines no wider than `w`. */
function stripLines(rows: readonly ComesRow[], w: number): readonly (readonly ComesRow[])[] {
  const lines: ComesRow[][] = [[]];
  let x = 0;
  for (const r of rows) {
    const rw = stripWidth(r);
    if (x > 0 && x + STRIP.apart + rw > w) {
      lines.push([]);
      x = 0;
    }
    lines.at(-1)!.push(r);
    x += (x > 0 ? STRIP.apart : 0) + rw;
  }
  return lines;
}

/** Where the working stands, and how: its table's rows, or its rows on lines (`strip`). */
export type ComesPlace = { readonly form: ComesForm; readonly rect: Rect; readonly rows: readonly ComesRow[]; readonly strip: readonly (readonly ComesRow[])[] | null; /** How much larger than drawn it is, as the player has the words. */ readonly by: number };

/**
 * Where what comes at Daisy stands on a desk: its table in the clear ground or sky nearest her plate's foot; where none
 * holds it, its rows on a line or two in the sky, which three foes on the ground leave open. Regression (played,
 * 2026-12-22): with the Company Town and its two models on the ground, the table lay over the middle one. A phone has its
 * own sizes and its own list of what is `taken` (phone/fight.tsx `phoneTaken`).
 */
export function comesPlace(l: TrainLayout, of: readonly ComesRow[], form: ComesForm = COMES, taken: readonly Rect[] = groundTaken(l), by = 1): ComesPlace | null {
  const rows = comesFit(of);
  if (rows.length === 0) return null;
  const near = { x: l.hero.plate.x, y: l.hero.plate.y + l.hero.plate.h + 8 };
  const table = (kept: readonly ComesRow[]): ComesPlace | null => {
    const rect = clearPlace(l, taken, { w: by * comesWidth(kept, form), h: by * comesHeight(kept.length, form) }, near, form.gap);
    return rect === null ? null : { form, rect, rows: kept, strip: null, by };
  };
  const whole = table(rows);
  if (whole !== null) return whole;
  const wide = l.stage.w - 2 * EDGE - 20;
  /** Where no place is clear: the lowest of its lines, along the sky's top. */
  let lowest: ComesPlace | null = null;
  // Larger words where the whole of it has the room for them; else it says as much as it can as it is drawn.
  if (by > 1) return comesPlace(l, of, form, taken);
  // Fewer rows, the rest summed, where the sky is too low for all: on lines there, or in a lower table.
  for (let most = COMES_MOST; most >= form.fewest; most--) {
    const kept = comesFit(of, most);
    for (const share of [1, 0.75, 0.5]) {
      const strip = stripLines(kept, wide * share);
      const size = { w: 20 + Math.max(...strip.map((line) => line.reduce((x, r, i) => x + (i > 0 ? STRIP.apart : 0) + stripWidth(r), 0))), h: strip.length * form.line + 2 * form.rim };
      const rect = clearPlace(l, taken, size, { x: near.x, y: 0 }, 2);
      if (lowest === null || size.h < lowest.rect.h) lowest = { form, rect: { x: EDGE, y: l.bar.y + l.bar.h + 2, ...size }, rows: kept, strip, by };
      if (rect !== null) return { form, rect, rows: kept, strip, by };
    }
    const lower = table(kept);
    if (lower !== null) return lower;
  }
  return lowest;
}

/** What the working says of itself: its heads, in the order they stand. */
export const COMES_SAID = { title: "What comes at Daisy", line: "Of each hit: its damage, what your Block takes, what a carriage takes, and what Daisy loses." } as const;

/**
 * What comes at Daisy, hit by hit: the hit, what her Block takes of it first, what each carriage it reaches takes, and what
 * is left for her.
 */
export function Comes(props: { readonly place: ComesPlace }) {
  const { form, rect, rows, strip, by } = props.place;
  const tip = useTip(COMES_SAID, { focusable: false, page: "t:block" });
  const box: CSSProperties = { position: "absolute", left: rect.x, top: rect.y, width: "max-content", boxSizing: "border-box", borderRadius: 6, zIndex: "var(--z-live)" };
  if (strip === null)
    return (
      <div {...tip} data-region="comes" className="plate" style={{ ...box, maxWidth: by * form.w, padding: `${form.pad}px 10px` }}>
        <ComesTable rows={rows} least={form.least} row={by * form.row} px={by * form.px} />
      </div>
    );
  const part = (glyph: string, title: string, n: number, bold = false): ReactNode => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3, ...(bold ? { fontWeight: 700 } : {}) }}>
      <Glyph name={glyph} size={STRIP.px} title={title} />
      {n}
    </span>
  );
  return (
    <div {...tip} data-region="comes" className="plate" role="table" aria-label="What comes at Daisy this turn" style={{ ...box, padding: `${form.rim}px 10px`, fontSize: STRIP.px, lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
      {strip.map((line, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: STRIP.apart, height: form.line }}>
          {line.map((r, k) => (
            <span key={k} role="row" style={{ display: "inline-flex", alignItems: "center", gap: STRIP.gap }}>
              <span>{r.from}</span>
              {part("hit", "The hit", r.amount)}
              {r.blocked > 0 && part("guard", "Block takes", r.blocked)}
              {r.cars.map((c) => <span key={c.flatcar} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><CarNumber n={c.flatcar} px={STRIP.px} />{c.n}</span>)}
              {part("health", "Daisy takes", r.reached, true)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A carriage's number as its card wears it over the carriage: on a small square plate. Regression (played, 2026-12-22): "no. 3 6", carriage 3 taking 6, read as 36. */
function CarNumber(props: { readonly n: number; readonly px: number }) {
  return (
    <span data-comes-car={props.n} title={`Carriage ${props.n}`} style={{ display: "inline-block", minWidth: props.px + 2, boxSizing: "border-box", padding: "1px 3px", borderRadius: 2, border: "1px solid var(--line)", fontSize: Math.max(11, props.px - 3), textAlign: "center" }}>
      {props.n}
    </span>
  );
}

/** Its table, `row` px a row, `px` its type, its names at least `least` wide. */
function ComesTable(props: { readonly rows: readonly ComesRow[]; readonly least: number; readonly row: number; readonly px: number }) {
  const { px } = props;
  const n = Math.round(px * 2.1);
  const cell: CSSProperties = { textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };
  const head: CSSProperties = { display: "inline-flex", justifyContent: "flex-end", alignItems: "center" };
  const dim = (x: number): CSSProperties => (x === 0 ? { opacity: 0.35 } : {});
  return (
    <div role="table" aria-label="What comes at Daisy this turn" style={{ display: "grid", gridTemplateColumns: `minmax(${props.least}px, max-content) ${n}px ${n}px minmax(${px * 4}px, max-content) ${n}px`, columnGap: 6, gridAutoRows: props.row, alignItems: "center", fontSize: px, lineHeight: 1 }}>
      <span />
      <span style={head}><Glyph name="hit" size={px} title="The hit" /></span>
      <span style={head}><Glyph name="guard" size={px} title="Block takes" /></span>
      <span style={head}><Glyph name="flatcar" size={px + 2} title="A carriage takes" /></span>
      <span style={head}><Glyph name="health" size={px} title="Daisy takes" /></span>
      {props.rows.map((r, i) => (
        <span key={i} role="row" style={{ display: "contents" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.from}</span>
          <span style={cell}>{r.amount}</span>
          <span style={{ ...cell, ...dim(r.blocked) }}>{r.blocked}</span>
          <span style={{ ...cell, ...dim(tookOf(r)) }}>{r.cars.length === 0 ? "0" : <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>{r.cars.map((c) => <Fragment key={c.flatcar}><CarNumber n={c.flatcar} px={px} />{c.n}</Fragment>)}</span>}</span>
          <span style={{ ...cell, fontWeight: 700, ...dim(r.reached) }}>{r.reached}</span>
        </span>
      ))}
    </div>
  );
}

// ---- the burn-up, a turn further on -------------------------------------------------------------------------------------

/** What a foe is left with as the turn after the next begins, were this turn and the next only ended: the carriages alight have burned up by then. Null where none burns as the next turn ends. */
export function burntOf(a: TurnAhead | null, uid: number): { readonly n: number; readonly sure: boolean; readonly falls: boolean } | null {
  return a?.fire?.foes?.[String(uid)] ?? null;
}

/**
 * It stands under the plate's right end, a chip under the number this turn leaves it: a flame, and the health then after the arrow every
 * number to come stands behind. Regression (a player's look, 2026-12-22): without it, it read as the fire's damage.
 */
export function BurntAfter(props: { readonly uid: number; readonly plate: Rect; readonly a: TurnAhead | null; readonly u: number }) {
  const b = burntOf(props.a, props.uid);
  const after = b === null ? "" : b.falls ? "it falls" : `${b.n}${b.sure ? "" : " or less"}`;
  const tip = useTip({ title: `After next turn: ${after}`, line: "What is left of it if you only end this turn and the next. Your carriages alight have burned up by then." }, { focusable: false, page: "t:alight" });
  const tx = useTextPx();
  // A foe that falls this turn has said so.
  if (b === null || props.a?.foes[String(props.uid)]?.falls != null) return null;
  const { plate } = props;
  const u = (props.u * tx(15.5 * props.u)) / (15.5 * props.u);
  return (
    <span {...tip} data-burnt-of={props.uid} data-burnt={b.falls ? 0 : b.n} data-tip-clear="" role="img" aria-label={`After next turn: ${after}`} className="display" style={{ position: "absolute", left: plate.x + plate.w, top: plate.y + plate.h + 4 * props.u, transform: "translateX(-100%)", boxSizing: "border-box", height: 26 * u, display: "inline-flex", alignItems: "center", gap: 3, padding: `0 ${6 * u}px`, borderRadius: 6 * u, background: "var(--game-ink-raspberry)", color: "var(--game-ink-white)", border: "1px solid var(--game-ink-plum)", fontSize: 15.5 * u, lineHeight: 1.1, whiteSpace: "nowrap", zIndex: "calc(var(--z-live) + 1)" }}>
      <Glyph name="light" size={14 * u} />
      <svg width={6 * u} height={9 * u} viewBox="0 0 9 13" aria-hidden="true">
        <path d="M1 1L8 6.5L1 12Z" style={{ fill: "currentColor" }} />
      </svg>
      {b.falls ? <Glyph name={FALLS} size={16 * u} /> : <span>{`${b.sure ? "" : "≤"}${b.n}`}</span>}
    </span>
  );
}

/** When a carriage's fire takes it: as this turn ends or as the next one does; and whether its card comes back to the hand, and upgraded. */
export type GoneAt = { readonly at: "this" | "next"; readonly back: boolean; readonly better?: true };
/**
 * When a card's carriage will be gone, by the turn the page shows; a carriage alight now keeps its mark while nothing is
 * forecast (`alight`: how many of the player's turns' ends it has left, the train's own count).
 */
export function goneAt(a: TurnAhead | null, card: number, alight: number | null): GoneAt | null {
  const told = a?.fire?.gone.find((g) => g.card === card) ?? null;
  return told ?? (alight === null ? null : { at: alight <= 1 ? "this" : "next", back: true });
}

/** What the fire's mark on a carriage says. Regression (a stranger's look, 2026-12-24): "twice each time" promised a second time to a carriage that another card sets off, which activates once. `now`: it is alight already; else it will be, once the turn has gone as it stands. `times`: how often one alight activates in a pass (shape.tsx `FightObs.makes`). */
export const goneSaid = ({ at, back, better }: GoneAt, now: boolean, times: number): { readonly title: string; readonly line: string } => ({ title: now ? "Alight" : "It will be alight", line: `It burns up as ${at === "this" ? "this turn" : "your next turn"} ends${back ? `, and its card comes back to your hand${better === true ? " upgraded" : ""}` : ""}. Until then it activates ${often(times)} each time your train activates.` });

/**
 * The cows aboard a carriage, and what they give its numbers (view.ts `herd`). Regression (a player's run with a Herd
 * Bull, 2026-12-23): it said 1 more where the cow gave 2.
 */
export const cowsSaid = (n: number, herd: number, gives: FlatcarView["gives"] = []): { readonly title: string; readonly line: string } => ({ title: n === 0 ? "The herd" : n === 1 ? "1 cow aboard" : `${n} cows aboard`, line: `${herd} more on each damage and Block number of this carriage${gives.length === 0 ? "" : `, and on ${gives.map((x) => ADDS[x]).join(" and ")}`}.` });
/** The same of cows in the cab, on the card they will climb aboard as the turn ends. */
export const boardsSaid = (n: number): { readonly title: string; readonly line: string } => ({ title: n === 1 ? "The cow in the cab" : `The ${n} cows in the cab`, line: `As your turn ends, ${n === 1 ? "it climbs" : "they climb"} aboard the front card you coupled this turn: ${n} more on each damage and Block number of this carriage.` });
/** What else cows add to, by Cowpower. */
const ADDS = { heat: "its Heat", draw: "the cards it draws" } as const satisfies Record<NonNullable<FlatcarView["gives"]>[number], string>;

/** A mark on a carriage's card, by form: its height and its type. */
const MARK = { desk: { h: 20, px: 15.5 }, phone: { h: 16, px: 12 } } as const;
/** The same as the player has it, where `w` px are there for the `n` signs a mark has in a row. */
function useMark(w = Infinity, n = 1): { readonly h: number; readonly px: number } {
  const [look, tx] = [MARK[useForm()], useTextPx()];
  const px = Math.max(look.px, Math.min(tx(look.px), w / (1.25 * n)));
  return { h: look.h + px - look.px, px };
}
/**
 * The mark on a carriage that will be gone, at the foot of its card right of its number, a part of the card it lies on: a
 * flame, hot for one that burns up as this turn ends, an hourglass by it for next turn's, a hand for a card that comes
 * back to it, with a "+" for one that comes back upgraded; its frame whole for one alight already. It stands on the card alone, whatever the carriage's length: beside it lay the plate of a foe on the carriage.
 */
export function GoneMark(props: { readonly gone: GoneAt; readonly now: boolean; readonly times: number; readonly chip: Rect }) {
  const { chip, gone } = props;
  const hot = gone.at === "this";
  const look = useMark(chip.w - 16, 1 + Number(!hot) + Number(gone.back) + Number(gone.better === true));
  const said = goneSaid(gone, props.now, props.times);
  const tip = useTip(said, { focusable: false, page: "t:alight" });
  return (
    <span {...tip} data-gone={gone.at} data-back={gone.back} role="img" aria-label={`${said.title}. ${said.line}`} style={{ position: "absolute", left: 16, top: footTop(chip), display: "inline-flex", alignItems: "center", gap: 2, height: look.h, boxSizing: "border-box", padding: "0 2px", borderRadius: 4, background: hot ? "var(--game-ink-raspberry)" : "var(--plate)", color: hot ? "var(--game-ink-white)" : "var(--game-ink-lemon)", border: `1.5px ${props.now ? "solid" : "dashed"} ${hot ? "var(--game-ink-white)" : "var(--game-ink-lemon)"}`, lineHeight: 1, zIndex: 1 }}>
      <Glyph name="light" size={look.px} />
      {!hot && <Glyph name="later" size={look.px} />}
      {gone.back && <Glyph name="hand" size={look.px} />}
      {gone.back && gone.better === true && <span data-gone-better="" className="display" style={{ fontSize: look.px, marginLeft: -2 }}>+</span>}
    </span>
  );
}

/** When a carriage does its Play line, in the words of its mark. */
const LINE_WHEN: Readonly<Record<LineNow["when"], string>> = { now: "It does its Play line", laid: "As it couples it does its Play line too", ends: "It is destroyed as this turn ends, and does its Play line", lost: "If it is destroyed it does its Play line", turn: "Each turn it does this Play line" };
/** What the mark says: when, how often, and the line itself, as its card says it. */
const lineSaid = (line: LineNow, words: string): string => `${LINE_WHEN[line.when]}${line.times > 1 ? ` ${often(line.times)}` : ""}: ${cardSides(words)?.[0]?.text.trim() ?? words}`;

/** How far down a small card what stands at its foot begins: a Play line's mark, or a fire's. */
export const footTop = (chip: Rect): number => chip.h - 11;

/**
 * A carriage's Play line that nobody will ask about (mechanics/train/lines-now.ts): at the foot of its card, right of its number, the upper half
 * of a ticket and what the line comes to, in the signs PLAY has in the hand; what it takes of hers with a minus. Its frame is
 * whole where the line will be done, and dashed where it waits for a foe to destroy the carriage.
 * One that does each turn what another card's says has that card's picture first.
 * `under`: a fire's mark stands at the card's foot already, so this one goes under it. `most`: how wide it may be, past which its signs stand on two lines.
 */
export function LineMark(props: { readonly line: LineNow; readonly face: Pick<CardFaceView, "card" | "name" | "text"> | undefined; /** The foe its card is, by its kind, where one joined the train. */ readonly hired: string | null; readonly chip: Rect; readonly most: number; readonly under: number }) {
  const { line, chip } = props;
  const look = useMark();
  const words = props.face?.text ?? "";
  const said = lineSaid(line, words);
  const tip = useTip({ title: line.by === undefined ? "Play line" : (props.face?.name ?? "Play line"), line: said }, { focusable: false, page: "t:play" });
  const signs = lineGives(words, line);
  return (
    <span {...tip} data-line={line.when} data-line-of={line.card} role="img" aria-label={said} className="display" style={{ position: "absolute", left: 16, top: footTop(chip) + props.under * (look.h + 2), display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 5, width: "max-content", maxWidth: props.most, minHeight: look.h, boxSizing: "border-box", padding: "0 4px", borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)", border: `1.5px ${line.when === "lost" ? "dashed" : "solid"} var(--game-ring)`, fontSize: look.px, lineHeight: 1.1, whiteSpace: "nowrap", zIndex: 1 }}>
      {line.by !== undefined && props.face !== undefined && <span data-line-card={props.face.card} style={{ flex: "none", width: look.h * 1.8, height: look.h + 3, marginLeft: -4, borderRadius: "3px 0 0 3px", overflow: "hidden" }}>{props.hired !== null ? <HiredFace foe={props.hired} w={look.h * 1.8} h={look.h + 3} alt="" /> : <Art artKey={`card/${props.face.card}`} w={look.h * 1.8} h={look.h + 3} fit="cover" alt="" />}</span>}
      <Glyph name="play-line" size={look.px} />
      {signs.map((s, i) => (
        <span key={i} data-line-sign={s.glyph} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          {s.glyph !== undefined && <Glyph name={s.glyph} size={look.px - 1} />}
          {s.text !== undefined && <span>{s.text}</span>}
        </span>
      ))}
    </span>
  );
}

/**
 * How many cows ride a carriage, on the corner of its card: each adds 1 to every number the carriage makes. Regression
 * (a player's look, 2026-12-22): seven of them leapt from one carriage to the next, and only a tooltip counted them.
 * `boards`: those in the cab, on the card they will climb aboard, its frame dashed as of all that is to come. Regression
 * (ten first players, 2026-12-26): nothing on the train said which card that is, and five coupled theirs in the wrong order.
 */
export function CowsMark(props: { readonly n: number; readonly herd: number; readonly gives?: FlatcarView["gives"]; /** They are in the cab yet. */ readonly boards?: boolean }) {
  const look = useMark();
  const said = props.boards === true ? boardsSaid(props.n) : cowsSaid(props.n, Math.max(props.n, props.herd), props.gives);
  const tip = useTip(said, { focusable: false, page: "t:cows-aboard" });
  if (props.n === 0) return null;
  return (
    <span {...tip} data-cows={props.n} data-boards={props.boards === true ? "" : undefined} role="img" aria-label={`${said.title}. ${said.line}`} className="display" style={{ position: "absolute", left: -8, top: -9, display: "inline-flex", alignItems: "center", gap: 2, height: look.h + 2, boxSizing: "border-box", padding: "0 5px 0 3px", borderRadius: 11, background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: `1.5px ${props.boards === true ? "dashed" : "solid"} var(--game-ink-plum)`, fontSize: look.px, lineHeight: 1, zIndex: 1 }}>
      <Glyph name="cows" size={look.px + 1} />
      <span>{props.n}</span>
      {/* What else they add to while Cowpower holds, so it is seen on the carriage and not only on the card that did it. */}
      {props.gives?.map((x) => <Glyph key={x} name={x} size={look.px - 2} />)}
    </span>
  );
}

/** A carriage that can be moved now: it activates as it is, or only stands somewhere else. */
export type Moves = "activates" | "stands";
/** What that mark says, for the hand that plays. */
export const movesSaid = (moves: Moves, kind: InputKind): { readonly title: string; readonly line: string } => ({ title: "Move", line: `${kind === "touch" ? MOVE_IT.touch : MOVE_IT.mouse}${moves === "activates" ? ", and it activates" : ""}.` });
/**
 * The mark on a carriage that can be moved now, on the corner of its card: the arrows its card has in the hand, with the
 * burst of an activation where moving it brings one. Regression (a stranger's look, 2026-12-24): a Moove Over just played
 * left no sign on the page that anything could be moved, nor that it was over. `under`: what holds the carriage back stands
 * on that corner already.
 */
export function MoveMark(props: { readonly moves: Moves; readonly under: boolean }) {
  const look = MARK[useForm()];
  const said = movesSaid(props.moves, useInputKind());
  const tip = useTip(said, { focusable: false, page: "t:move" });
  return (
    <span {...tip} data-can-move={props.moves} role="img" aria-label={`${said.title}. ${said.line}`} style={{ position: "absolute", right: -8, top: props.under ? 14 : -9, display: "inline-flex", alignItems: "center", gap: 2, height: look.h, boxSizing: "border-box", padding: "0 3px", borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)", border: "1.5px solid var(--game-ring)", lineHeight: 1, zIndex: 1 }}>
      <Glyph name="move" size={look.px + 1} />
      {props.moves === "activates" && <Glyph name="fire" size={look.px} />}
    </span>
  );
}

/** Where the page draws its fights itself, with no canvas (the shell's `StageFallback`), a carriage alight burns on the page. */
const PLAIN_FIRE = ".lt-plain-fire{display:none}body:has([data-stage=fallback]) .lt-plain-fire{display:block}";
const TONGUES = [[0.2, 0.62], [0.42, 0.95], [0.64, 0.74], [0.84, 0.9]] as const;
export function PlainFire(props: { readonly car: Rect }) {
  const { x, y, w, h } = props.car;
  const high = Math.min(h, w * 0.28);
  const tongue = (cx: number, tall: number, k: number): string => {
    const [b, t] = [w * 0.085 * k, high * tall * k];
    return `M${cx - b} ${high}C${cx - b * 1.5} ${high - t * 0.45} ${cx - b * 0.2} ${high - t * 0.55} ${cx + b * 0.5} ${high - t}C${cx + b * 0.5} ${high - t * 0.7} ${cx + b * 1.6} ${high - t * 0.45} ${cx + b} ${high}Z`;
  };
  return (
    <span className="lt-plain-fire" data-plain-fire="" aria-hidden="true" style={{ position: "absolute", left: x, top: y + h * 0.72 - high, width: w, height: high, pointerEvents: "none" }}>
      <style>{PLAIN_FIRE}</style>
      <svg width={w} height={high} style={{ overflow: "visible" }}>
        <path d={TONGUES.map(([at, tall]) => tongue(w * at, tall, 1)).join("")} style={{ fill: "var(--game-ink-brim)", stroke: "var(--game-ink-plum)", strokeWidth: 2.5, strokeLinejoin: "round" }} />
        <path d={TONGUES.map(([at, tall]) => tongue(w * at, tall, 0.66)).join("")} style={{ fill: "var(--game-ink-lemon)" }} />
        <path d={TONGUES.map(([at, tall]) => tongue(w * at, tall, 0.36)).join("")} style={{ fill: "var(--game-ink-white)" }} />
      </svg>
    </span>
  );
}

// ---- small marks on the board -----------------------------------------------------------------------------------------

/** Where the number a held card would do stands on a foe (`NowHit`) with no arrow's point on him, as wide as it is written. `u`: how large, of its size on the desk. Pure. */
export function nowHitRect(over: Rect, now: { readonly took: number; readonly sure: boolean } | undefined, falls: boolean, u = 1): Rect {
  const written = now === undefined ? 2 : now.sure ? String(now.took).length : now.took === 0 ? 1 : String(now.took).length + 1;
  const w = (51 + 14 * written + (falls ? 31 : 0)) * u, h = 36 * u;
  return { x: over.x + over.w / 2 - w / 2, y: over.y + over.h * NOW_AT - h / 2, w, h };
}
/** That number's size on the desk, and how large it is drawn, `u` of that, as the player has the words. */
const HIT_PX = 26;
export const hitU = (u: number, tx: TextPx): number => tx(HIT_PX * u) / HIT_PX;
/** How far down a foe's box the middle of that number stands. */
const NOW_AT = 0.42;

/**
 * What a card held over a foe takes off each foe it hits, over the foe: the number a release there does, and the skull
 * where the foe falls this turn then. On the foe the arrow is over it goes with the arrow's point and stands beside it, never under
 * it, and off his signs over the box he is marked by (the owner, 2026-12-24: "It stays off what one is reading"). Regressions: it stood over the skull stamped on the foe (played, 2026-12-22); as large on a
 * phone as on the desk, it hid a whole foe there and what he meant to do (a player's look by finger, 2026-12-24).
 */
export function NowHit(props: { readonly n: number; readonly sure: boolean; readonly falls: boolean; readonly over: Rect; readonly mark: Rect; readonly aimed: boolean; readonly wide: number; readonly u: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const u = hitU(props.u, useTextPx());
  const { w, h } = nowHitRect(props.over, { took: props.n, sure: props.sure }, props.falls, u);
  useBesideArrow(ref, props.aimed, { size: { w, h }, wide: props.wide, mark: props.mark });
  return (
    <span ref={ref} data-now-hit={props.n} aria-hidden="true" className="display" style={{ position: "absolute", left: props.over.x + props.over.w / 2, top: props.over.y + props.over.h * NOW_AT, transform: `translate(-50%, -50%) scale(${u})`, display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 8, background: "var(--plate)", color: "var(--on-plate)", border: "2px solid var(--game-ring)", fontSize: HIT_PX, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)" }}>
      <Glyph name="hit" size={22} />
      <span>{countWords(props.n, props.sure)}</span>
      {props.falls && <Glyph name={FALLS} size={26} style={{ color: "var(--game-ring)" }} />}
    </span>
  );
}

/** The Block a card held would gain Daisy, or spend, by her plate. */
export function NowBlock(props: { readonly gained: number; readonly plate: Rect }) {
  if (props.gained === 0) return null;
  return (
    <span data-now-block={props.gained} aria-hidden="true" className="display" style={{ position: "absolute", left: props.plate.x + 6, top: props.plate.y - 4, transform: "translate(0, -60%)", display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 7, background: "var(--plate)", color: "var(--on-plate)", border: "2px solid var(--game-ring)", fontSize: asText(20), lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)" }}>
      <Glyph name="guard" size={18} />
      <span>{props.gained > 0 ? `+${props.gained}` : props.gained}</span>
    </span>
  );
}

/** How many cards her hand holds. */
const HAND_CAP = game.content.economy.handCap;
/** All she will draw, in words: "Next turn you draw 3 cards". */
const drawnWords = ({ n, sure }: NonNullable<TurnAhead["next"]["drawn"]>): string => `Next turn you draw ${sure ? "" : "at least "}${n === 0 ? "no cards" : n === 1 ? "1 card" : `${n} cards`}`;
/** The sign of a draw that a full hand ends, as hot as the mark of a carriage that burns up. */
const HOT = {
  row: { padding: "1px 5px", marginLeft: -5, borderRadius: 4, background: "var(--game-ink-raspberry)", color: "var(--game-ink-white)", opacity: 1 },
  corner: { background: "var(--game-ink-raspberry)", color: "var(--game-ink-white)", borderColor: "var(--game-ink-white)" },
} as const satisfies Readonly<Record<"row" | "corner", CSSProperties>>;
/**
 * A count kept for next turn, small beside the count it joins: the cards by the draw pile, the energy by the gauge.
 * `back`: the cards that come back to the hand by then, burned carriages' above all, by a hand of their own beside the
 * draw's. `drawn`: where she keeps her hand (against the Devil in the moon, or by the Baggage Car), all the cards she will
 * draw, for a hand is full at some number and the draw ends there; hot once it does. Regression (a player's look,
 * 2026-12-24): she kept nine cards, drew one, and nothing had said so before. `corner`: over the corner of its plate, on a
 * phone, its foot clear of the count however large the words are. On a desk DETAILS stands close under the draw's.
 */
export function NextTurn(props: { readonly of: "draw" | "energy"; readonly n: number; readonly back?: number; readonly drawn?: TurnAhead["next"]["drawn"]; readonly corner?: boolean }) {
  const { n, back = 0, drawn = null } = props;
  const all = drawn === null ? null : countWords(drawn.n, drawn.sure);
  const hot = drawn?.full === true;
  const more = drawn !== null ? [drawnWords(drawn)] : n === 0 ? [] : [props.of === "draw" ? (n === 1 ? "1 more card" : `${n} more cards`) : `${n} more energy`];
  const what = [...more, ...(back === 0 ? [] : [backSaid(back)])].join(", ");
  const line = drawn !== null ? `You keep the cards you don't use, and your hand holds ${HAND_CAP} at most.` : `${back === 0 ? "Kept for the start of your next turn." : "There as your next turn starts, before you draw."}${props.of === "draw" ? ` Your hand holds ${HAND_CAP} at most.` : ""}`;
  const tip = useTip({ title: what, line }, { focusable: false, page: "t:next-turn" });
  if (n === 0 && back === 0 && drawn === null) return null;
  return (
    <span {...tip} data-next-turn={props.of} data-n={n} data-back={back} {...(all === null ? {} : { "data-drawn": all })} {...(hot ? { "data-full": "" } : {})} role="img" aria-label={drawn === null ? `${what} next turn` : what} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: props.of === "draw" ? asTextTo(15.5, 17) : asText(15.5), lineHeight: 1, opacity: 0.85, whiteSpace: "nowrap", ...(props.corner === true ? { position: "absolute", right: -5, bottom: "calc(100% - 10px - 3px * var(--text-more, 0))", padding: "2px 4px", borderRadius: 5, background: "var(--plate)", color: "var(--on-plate)", border: "1px solid var(--line)", fontSize: asText(12), opacity: 1 } : {}), ...(hot ? HOT[props.corner === true ? "corner" : "row"] : {}) }}>
      <Glyph name="later" size={props.corner === true ? 10 : 13} />
      {all !== null ? all : n > 0 && `+${n}`}
      {back > 0 && <Glyph name="hand" size={props.corner === true ? 10 : 13} />}
      {back > 0 && `+${back}`}
    </span>
  );
}

/** A small plate of what comes next turn, `h` px tall with letters of `px`. */
const STARTS = { desk: { h: 30, px: 19 }, phone: { h: 20, px: 13 } } as const;
/**
 * How your next turn starts where it does not start as others do: over the train how many passes it makes, over the hand
 * that no hand is drawn. Each by the hourglass where that is for the next turn alone, and by the sign for every turn where
 * each after it starts so too, in the open nearest there. Regression (a stranger's look, 2026-12-24): with Look, No Hooves
 * played and a Déjà Moo coupled the hourglass stood by a hand that each later turn is without too.
 */
export function StartsWith(props: { readonly starts: Starts; readonly l: TrainLayout }) {
  const { starts, l } = props;
  const [drawn, tx] = [STARTS[useForm()], useTextPx()];
  const px = tx(drawn.px);
  const look = { h: (drawn.h * px) / drawn.px, px };
  const taken = [...groundTaken(l), ...l.foes.map((f) => ({ ...f.plate, h: f.plate.h + SIGHT }))];
  const [first, last] = [l.cars[0], l.cars.at(-1)];
  const signs: readonly { readonly glyph: GlyphName; readonly n?: number; readonly ever: boolean; readonly line: string; readonly x: number; readonly y: number }[] = [
    ...(starts.passes > 1 && first !== undefined && last !== undefined ? [{ glyph: "passes", n: starts.passes, ever: starts.after.passes === starts.passes, line: passesSaid(starts), x: (first.box.x + last.box.x + last.box.w) / 2, y: Math.min(...l.cars.map((c) => c.chip.y)) - 2 * look.h } as const] : []),
    ...(starts.hand ? [] : [{ glyph: "no-hand", ever: !starts.after.hand, line: `${noHandSaid(starts)} Cards your train draws still come.`, x: l.hand.x + l.hand.w / 2, y: l.bandTop - look.h } as const]),
  ];
  return signs.map((s) => {
    const w = look.h * (s.n === undefined ? 2.1 : 2.6);
    const near = { x: s.x - w / 2, y: s.y };
    return <StartSign key={s.glyph} {...s} look={look} rect={clearPlace(l, taken, { w, h: look.h }, near, 4) ?? { ...near, w, h: look.h }} />;
  });
}
function StartSign(props: { readonly glyph: GlyphName; readonly n?: number; readonly ever: boolean; readonly line: string; readonly look: { readonly h: number; readonly px: number }; readonly rect: Rect }) {
  const { look, ever } = props;
  const tip = useTip({ title: ever ? "Every turn" : "Next turn", line: props.line }, { focusable: false, page: "t:next-turn" });
  return (
    <span {...tip} data-starts={props.glyph} data-n={props.n} data-ever={ever ? "" : undefined} role="img" aria-label={props.line} className="display" style={{ ...at(props.rect), display: "flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 5, background: "var(--plate)", color: "var(--on-plate)", border: "1.5px solid var(--game-ring)", boxSizing: "border-box", fontSize: look.px, lineHeight: 1, whiteSpace: "nowrap", zIndex: "calc(var(--z-live) + 1)" }}>
      <Glyph name={ever ? "ever" : "later"} size={ever ? look.px + 1 : look.px - 3} />
      <Glyph name={props.glyph} size={look.px + 3} />
      {props.n}
    </span>
  );
}

/** The energy a card held over a place would leave, beside the gauge for as long as it is held there. `corner`: over the corner of the gauge's plate, on a phone. */
export function EnergyLeft(props: { readonly n: number; readonly corner?: boolean }) {
  return (
    <span data-energy-left={props.n} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 28, lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-ink-lemon)", ...(props.corner === true ? { position: "absolute", right: 2, bottom: "calc(100% - 8px)", gap: 3, padding: "2px 5px", borderRadius: 5, background: "var(--plate)", border: "1px solid var(--game-ink-lemon)", fontSize: asText(16) } : {}) }}>
      <svg width={props.corner === true ? 6 : 10} height={props.corner === true ? 9 : 15} viewBox="0 0 9 13">
        <path d="M1 1L8 6.5L1 12Z" style={{ fill: "currentColor" }} />
      </svg>
      {props.n}
    </span>
  );
}

/** How far over a plate's edge the middle of a mark on it stands: its foot clear of the health under it. */
const EDGE_UP = 9;
/** How far in from a plate's end the middle of a mark on its edge stands. */
const EDGE_IN = 19;
/** A mark on a plate's top edge, its middle at `x`, `press` px of room round it for the hand that plays. */
const onEdge = (plate: Rect, x: number, press: number): CSSProperties => ({
  ...at({ x: x - press / 2, y: plate.y - EDGE_UP - press / 2, w: press, h: press }),
  zIndex: "calc(var(--z-live) + 1)",
  display: "grid",
  placeItems: "center",
});

/** How far over the foot of a phone's intent chips the foot of a badge stands: clear of them. */
const OVER_INTENT = 31;
/** How much higher it stands for a word over those chips: that its move is for next turn, or the move after it. */
const OVER_WORD = 14;
/** What each sign after the first adds to a badge's width. */
const NEXT_SIGN = 21;
/** What a number beside a sign adds. */
const NUMBERED = 20;
/** And what it comes to, after it. */
const THEN = 24;
/** The size of those numbers. */
const BADGE_PX = 15;
/** How wide the badge of a foe with these signs of its own is; 0 for one with none, which has no badge. */
export const badgeWide = (signs: Badge["signs"], tx: TextPx = DRAWN_PX): number => {
  const by = tx(BADGE_PX) / BADGE_PX;
  return signs.length === 0 ? 0 : SIGHT + NEXT_SIGN * (signs.length - 1) + by * NUMBERED * signs.filter((s) => s.n !== null).length + by * THEN * signs.filter((s) => s.then !== undefined).length;
};
/** What the sight may stand on of a badge, on each side: its frame. */
const FRAME = 2;
/** The badge of these signs on its plate's edge on a desk, within its frame; null for none. */
export const badgeRect = (plate: Rect, signs: Badge["signs"], tx: TextPx = DRAWN_PX): Rect | null => (signs.length === 0 ? null : { x: plate.x + EDGE_IN - SIGHT / 2 + FRAME, y: plate.y - EDGE_UP - SIGHT / 2 + FRAME, w: badgeWide(signs, tx) - 2 * FRAME, h: SIGHT - 2 * FRAME });
/** What a sign's number comes to as the lever stands, after it. */
function Then(props: { readonly text: string }) {
  return (
    <span data-sign-then={props.text} className="num" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: asText(BADGE_PX), fontWeight: 700, lineHeight: 1 }}>
      <svg width={6} height={9} viewBox="0 0 9 13" aria-hidden="true" style={{ opacity: 0.8 }}>
        <path d="M1 1L8 6.5L1 12Z" style={{ fill: "currentColor" }} />
      </svg>
      {props.text}
    </span>
  );
}

/** A sign's name with its number, where that says something beside it: a furnace's Cinders, how many. What a song brings back is in its rule. */
const signSaid = ({ glyph, title, n }: Badge["signs"][number]): string => (n === null || glyph === "sings" ? title : glyph === "bursts" ? `${title} at ${n} Cinders` : typeof n === "string" ? `${title} ${n}` : `${title}: ${n}`);

/**
 * What a foe has of its own (it stands in the way, it pricks): their signs, their rules behind a hover. On the left end of
 * its plate's edge; on a low phone (`over`: the point its intent stands over), where that edge has room for its intent and the
 * sight and no more, over its intent at its tail's end (`tail`): at the other it lay over the head of a foe that runs with
 * the train, and over Daisy's plate for one ahead, who faces it. `worded`: a word stands over that intent, and the
 * badge of one that runs with the train stands clear over its end too.
 */
export function FoeBadge(props: { readonly plate: Rect; readonly badge: Badge; readonly press: number; readonly page: string | null; readonly over?: Point; readonly tail?: "left" | "right"; readonly worded?: boolean }) {
  const { signs, rules } = props.badge;
  const { plate, press, over } = props;
  const said = signs.map(signSaid).join(", ");
  const tip = useTip({ title: said, line: rules.join("\n") }, { focusable: false, ...(props.page === null ? {} : { page: props.page }) });
  const w = badgeWide(signs, useTextPx());
  const room = Math.max(press, w);
  const left = over === undefined || props.tail === "left" ? plate.x + EDGE_IN - (SIGHT + room - w) / 2 : plate.x + plate.w - EDGE_IN + (SIGHT - room - w) / 2;
  return (
    <span {...tip} data-foe-badge={signs.map((s) => s.glyph).join(" ")} role="img" aria-label={said} style={{ ...(over === undefined ? onEdge(plate, 0, press) : { ...onEdge(plate, 0, press), top: over.y - OVER_INTENT - (props.worded === true && props.tail !== "left" ? OVER_WORD : 0) - press, placeItems: "end center" }), left, width: room }}>
      <span style={{ width: w, height: SIGHT, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-evenly", borderRadius: 5, background: "var(--plate)", color: "var(--on-plate)", border: "2px solid var(--on-plate)" }}>
        {signs.map((s) => (
          <Fragment key={s.glyph}>
            <span data-sign-lit={s.lit === true ? "" : undefined} style={{ display: "block", lineHeight: 0, ...(s.lit === true ? { color: "var(--game-ink-lemon)" } : {}) }}>
              <Glyph name={s.glyph} size={18} />
            </span>
            {s.n !== null && <span className="num" style={{ fontSize: asText(BADGE_PX), fontWeight: 700, lineHeight: 1 }}>{s.n}</span>}
            {s.then !== undefined && <Then text={String(s.then)} />}
          </Fragment>
        ))}
      </span>
    </span>
  );
}

/**
 * What a foe does once it is down to a part of its health, as a small sign on the line across its bar: a house with the health
 * that comes with beside it, or a chip with a shield (table.tsx `barMarkOf`): lit where the turn as it is laid out brings it there, and cracked as it goes.
 * A finger finds more round it than is drawn. Regression (a player's look, 2026-12-24): the number stood in the wiki alone,
 * and whoever chose the turn to set it off, the pointer on the lever, had no way to know what would come.
 */
export function MarkOnBar(props: { readonly mark: BarMark; readonly lit: boolean; readonly goes: boolean; readonly u: number }) {
  const { mark, lit, goes, u } = props;
  const tip = useTip({ title: mark.title, line: mark.line }, { focusable: false });
  return (
    <span {...tip} data-bar-mark={goes ? "goes" : lit ? "lit" : ""} role="img" aria-label={mark.n === null ? mark.title : `${mark.title}, ${mark.n} health`} style={{ position: "relative", display: "block", lineHeight: 0, color: lit || goes ? "var(--game-ink-lemon)" : "var(--on-plate)", filter: "drop-shadow(0 0 1px var(--plate)) drop-shadow(0 0 1px var(--plate))" }}>
      <span aria-hidden="true" style={{ position: "absolute", inset: `${-8 * u}px ${-28 * u}px ${-14 * u}px ${-10 * u}px` }} />
      <Glyph name={mark.glyph} size={17 * u} />
      {/* Beside the house, which stands on its line. */}
      {mark.n !== null && <span className="num" data-bar-mark-n={mark.n} style={{ position: "absolute", left: "100%", bottom: 0, marginLeft: 2, fontSize: asText(Math.max(12, 15 * u)), lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap" }}>{mark.n}</span>}
      {goes && (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M13 5L10 10.5L14.500 13L10.500 22" fill="none" stroke="var(--plate)" strokeWidth={2.2} strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** The sight on the foe the carriages hit first, where there is more than one to hit. */
export const SIGHT = 26;
/** A chip's own edge is this far or more inside the room it is given. */
const CHIP_IN = 3;
/** The room of a chip with two digits on a desk; on a phone each has a finger's. */
export const CHIP_W = 56;
/** About what a foe's `n` intent chips fill over their point, as they are drawn, in a room `w` px wide each. */
export const chipsAt = (at: { readonly x: number; readonly y: number }, n: number, w: number): Rect => {
  const all = n * w + (n - 1) * 5 - 2 * CHIP_IN;
  return { x: at.x - all / 2, y: at.y - 28, w: all, h: 28 };
};

/** How wide a foe's chips are drawn on a desk: a glyph each, and its number. */
const chipsWide = (chips: readonly IntentChip[]): number => chips.reduce((w, c) => w + 34 + (c.n === null ? 0 : 4 + 9 * chipNumber(c).length), (chips.length - 1) * 5);

/** What a chip shows after its number is about as wide as a sign. */
const signWide = (c: IntentChip): number => 22 * (Number(c.per !== undefined) + Number(c.ends !== undefined));
/** How wide `chips` are drawn in a row at `by` as large: on a phone each is a finger wide at least. */
export const rowWide = (chips: readonly IntentChip[], by: number, phone: boolean): number =>
  phone ? chips.reduce((w, c) => w + Math.max(PHONE.tap, (chipsWide([c]) + signWide(c)) * PHONE.u * by), (chips.length - 1) * 6 * PHONE.u * by) : (chipsWide(chips) + chips.reduce((w, c) => w + signWide(c), 0)) * by;
/** How much larger the chips over a foe are drawn at most: the layout keeps that much clear over them. */
export const CHIPS_MOST = 1.2;
/** How much larger a row of a foe's chips is drawn, as the player has the words: as far as `room` px hold it, and never less than drawn. */
export function chipsBy(chips: readonly IntentChip[], room: number, phone: boolean, tx: TextPx): number {
  if (chips.length === 0) return 1;
  const px = 18 * (phone ? PHONE.u : 1);
  for (let by = Math.min(CHIPS_MOST, tx(px) / px); by > 1; by -= 0.05) if (rowWide(chips, by, phone) <= room) return by;
  return 1;
}
/**
 * How wide a row over `at` on a desk may be and touch none of what stands at its height: the page's sides, the `plates`, and
 * what each other foe means to do (`others`, each `w` wide as drawn), which has half of the way between.
 */
export function chipsRoom(at: Point, others: readonly (Point & { readonly w: number })[], plates: readonly Rect[], W: number): number {
  const high = 28 * CHIPS_MOST;
  const sides = plates.filter((p) => at.y > p.y && at.y - high < p.y + p.h).map((p) => Math.max(p.x - at.x, at.x - p.x - p.w));
  const ways = others.filter((o) => Math.abs(o.y - at.y) < high).map((o) => Math.abs(o.x - at.x) - Math.max(Math.abs(o.x - at.x), o.w) / 2);
  return 2 * (Math.min(at.x, W - at.x, ...sides, ...ways) - 4);
}
/** How much wider a row is for that. */
export const widerBy = (chips: readonly IntentChip[], by: number, phone: boolean): number => rowWide(chips, by, phone) - rowWide(chips, 1, phone);
/** The room of a foe's chips, `drawn` as they were drawn, `by` as large. */
export const grownChips = (drawn: Rect, chips: readonly IntentChip[], by: number, phone: boolean): Rect => {
  if (by === 1) return drawn;
  const w = drawn.w + widerBy(chips, by, phone), h = drawn.h * by;
  return { x: drawn.x + (drawn.w - w) / 2, y: drawn.y + drawn.h - h, w, h };
};

/**
 * Where a foe's chips stand on a desk `W` wide: over their point (layout.tsx, which keeps room for three), stepped aside
 * from a plate they would lie on. Regression (a player's run, 2026-12-23): the Tie Burner's four lay over Daisy's plate.
 */
export const meantAt = (at: Point, chips: readonly IntentChip[], plates: readonly Rect[], W: number, by = 1): Point => asideOf(at, chipsWide(chips) + widerBy(chips, by, false), plates, W);

/**
 * The same on a phone, whose layout keeps room for three too, each of the `n` a tap wide. Regressions: the first of the
 * Tie Burner's four was half out of the page (2026-12-23), and the first of the Copy Works' four lay on the health Daisy
 * would have left (a stranger's look, 2026-12-24).
 */
export const meantOnPhone = (at: Point, n: number, plates: readonly Rect[], W: number, wider = 0): Point => asideOf(at, chipsAt(at, n, PHONE.tap).w + wider, plates, W);

/** The point nearest `at` where a row `w` wide stands beside every plate, whole inside a page `W` wide. */
function asideOf(at: Point, w: number, plates: readonly Rect[], W: number): Point {
  const y = at.y - 28;
  const [least, most] = [w / 2 + 4, W - w / 2 - 4];
  let { x } = at;
  for (const p of plates) {
    if (x + w / 2 <= p.x || x - w / 2 >= p.x + p.w || y >= p.y + p.h || at.y <= p.y) continue;
    const [before, after] = [p.x - 6 - w / 2, p.x + p.w + 6 + w / 2];
    x = after > most || (before >= least && x < p.x + p.w / 2) ? before : after;
  }
  return { x: Math.max(least, Math.min(most, x)), y: at.y };
}

/** What the sight fills on a plate's top edge, its middle at `x`. */
export const sightRect = (plate: Rect, x: number): Rect => ({ x: x - SIGHT / 2, y: plate.y - EDGE_UP - SIGHT / 2, w: SIGHT, h: SIGHT });
/**
 * Where on its plate's top edge the sight stands, clear of what every foe means to do and of the other foes' badges
 * (`marks`, as they are drawn; on a phone one stands by its neighbour's plate): at its right end, else its left (unless the foe's badge stands there, `badge` px wide), else
 * over a corner, else on the edge beside what is in the way, and last just past its right, where it may stand by a
 * neighbour's plate.
 */
export function sightX(plate: Rect, marks: readonly Rect[], badge: number): number {
  const right = plate.x + plate.w;
  const y = plate.y - EDGE_UP;
  const clear = (x: number): boolean => x >= SIGHT / 2 && marks.every((i) => x + SIGHT / 2 <= i.x || x - SIGHT / 2 >= i.x + i.w || y - SIGHT / 2 >= i.y + i.h || y + SIGHT / 2 <= i.y);
  const [half, own] = [SIGHT / 2, badge === 0];
  const along = marks.map((i) => i.x - half).filter((x) => x > plate.x + EDGE_IN + Math.max(SIGHT, badge) - FRAME && x < right - half);
  return [right - EDGE_IN, ...(own ? [plate.x + EDGE_IN] : []), right - half, ...(own ? [plate.x + half, plate.x] : []), ...along, ...marks.map((i) => i.x + i.w + half).filter((x) => x > right - half && x <= right + half), right + half, right + half + 4].find(clear) ?? right - EDGE_IN;
}
/**
 * How long the sight takes from one foe to the next, ms: the last of it, `shuts`, it closes on him, from `open` times its
 * size. From one who has fallen it sets out once he is seen to go down, `down` ms after the blow.
 */
export const SIGHT_GOES = { normal: 160, fast: 100, instant: 0, shuts: 60 / 160, open: 1.3, down: { normal: 260, fast: 162, instant: 0 } } as const;
/** `SIGHT_GOES` as the page is set: no time at all with Motion off. */
const sightGoes = (s: Pick<Settings, "speed" | "motion">): number => (levelOf(s.motion) === "off" ? 0 : SIGHT_GOES[s.speed]);
/** When it sets out, how long it goes, and when it clicks shut, ms from when the page has it on another foe. `fell`: the one it leaves has fallen. */
function sightWay(s: Pick<Settings, "speed" | "motion">, fell: boolean): { readonly waits: number; readonly ms: number; readonly clicks: number } {
  const [waits, ms] = [fell ? SIGHT_GOES.down[s.speed] : 0, sightGoes(s)];
  return { waits, ms, clicks: waits + ms * (1 - SIGHT_GOES.shuts) };
}

/**
 * The foe the train's hits land on first as the page shows it, among `shown`, those in the fight as shown (null: as it
 * is): the one the fight has the sight on, and from the blow he falls to on the one it goes to by the same rule
 * (mechanics/train/aim.ts), for the fight is drawn as it stood before the step until that has played out. `held`: it sings,
 * with no more than 1 health left for a hit to take.
 */
export function sightOn(aim: number | null, shown: readonly { readonly uid: number; readonly hp: number; readonly kind: EnemyId | undefined; readonly held?: boolean }[] | null): number | null {
  const up = shown?.filter((f) => f.hp > 0) ?? null;
  if (aim === null || up === null || up.some((f) => f.uid === aim && f.held !== true)) return aim;
  return aimAmong(up.map((f) => {
    const data = f.kind === undefined ? null : foeDataOf(game, f.kind);
    return { uid: f.uid, hp: f.hp, role: data?.role ?? null, inWay: data?.inWay === true };
  }), null, up.flatMap((f) => (f.held === true ? [f.uid] : [])));
}

/**
 * Why the carriages can't be aimed at this foe: whoever stands in the way; null for one they can. Regression (a player's
 * run, 2026-12-27): only the sign on the model said so, and a press on the Company Town behind it opened its page.
 */
export function behindLine(uid: number, up: readonly { readonly uid: number; readonly name: string; readonly kind: EnemyId }[]): string | null {
  const way = up.filter((f) => foeDataOf(game, f.kind)?.inWay === true);
  if (way.length === 0 || way.some((f) => f.uid === uid)) return null;
  const names = [...new Set(way.map((f) => f.name))];
  return `Your carriages can't aim at it while ${names.join(" and ")} ${names.length > 1 || way.length > 1 ? "stand" : "stands"} in the way.`;
}

/** Where the sight stood that has just gone from its foe, and when: the next foe's comes from there. */
let gone: { readonly x: number; readonly y: number; readonly when: number } | null = null;
/** One page draws the foe it left and the foe it went to: what is older than this is another fight's. */
const ONE_PAGE_MS = 50;

/**
 * The sight comes over from the foe it left, drawn at `x`, `y`, and shuts on this one with the click of a ratchet, which is
 * heard as it is seen to. `fell`: the one it left has fallen.
 * Regression (a player's look, 2026-12-23): the click went by the fight as it is after the step, 700 ms before the sight
 * was drawn on the next foe, and came where one foe was left and no sight was drawn at all.
 */
function useSightGoes(x: number, y: number, fell: boolean) {
  const own = useRef<HTMLSpanElement>(null);
  const { settings } = useSnap().shell;
  const { clock } = useStore();
  const now = { x, y, ...sightWay(settings, fell) };
  const at = useRef(now);
  at.current = now;
  useLayoutEffect(() => {
    const { x, y, ms, waits, clicks } = at.current;
    if (gone !== null && performance.now() - gone.when < ONE_PAGE_MS) {
      const closes = 1 - SIGHT_GOES.shuts;
      sounds({ sound: "lever.notch", after: clicks, real: true, gain: -8, rate: 1.5 });
      if (waits + ms > 0 && !clock.frozen()) {
        const goes = { duration: ms, delay: waits, fill: "backwards" } as const;
        own.current?.animate([{ translate: `${gone.x - x}px ${gone.y - y}px` }, { translate: "0 0" }], { ...goes, easing: "cubic-bezier(.4, 0, .2, 1)" });
        own.current?.animate([{ scale: 1 }, { scale: SIGHT_GOES.open, offset: closes / 2 }, { scale: SIGHT_GOES.open, offset: closes, easing: "ease-in" }, { scale: 1 }], goes);
      }
    }
    gone = null;
    return () => void (gone = { x: at.current.x, y: at.current.y, when: performance.now() });
  }, [clock]);
  return own;
}

/** The sight's own sign: yellow where it is on the foe or would go with a press (`goes`), and empty where it can be set. */
const SightSign = (props: { readonly is: "on" | "goes" | "empty" }) => (
  <span style={{ width: SIGHT, height: SIGHT, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--plate)", color: props.is === "empty" ? "color-mix(in srgb, var(--on-plate) 80%, var(--plate))" : "var(--game-ring)", border: `2px ${props.is === "goes" ? "dashed" : "solid"} currentColor` }}>
    <Glyph name="aim" size={18} />
  </span>
);

/** `leaves`: another foe is rested on, where a press would set it. `fell`: the foe it was on has fallen. */
export function Sight(props: { readonly plate: Rect; readonly x: number; readonly line: string; readonly press: number; readonly leaves: boolean; readonly fell: boolean; /** A press here is for the aim, and opens no page (wiki.tsx `StageWords`). */ readonly aiming: boolean }) {
  const tip = useTip({ title: SIGHTED, line: props.line }, { focusable: false, ...(props.aiming ? { acts: true } : {}) });
  const own = useSightGoes(props.x, props.plate.y, props.fell);
  return (
    <span ref={own} {...tip} data-sight="" data-tip-clear="" role="img" aria-label={SIGHTED} style={{ ...onEdge(props.plate, props.x, props.press), opacity: props.leaves ? 0.45 : 1 }}>
      <SightSign is="on" />
    </span>
  );
}

/**
 * The same sight, empty, on each other foe it can be set on (BRIEF 5.179, 2026-12-25: nobody who points at nothing found
 * that it moves). It is a part of the foe's own press, which is `from`. `eyed`: the foe is rested on.
 */
export const SightHere = (props: { readonly plate: Rect; readonly x: number; readonly press: number; readonly from: Rect; readonly eyed: boolean }) => (
  <span data-sight-here="" data-tip-clear="" aria-hidden="true" style={onEdge({ ...props.plate, y: props.plate.y - props.from.y }, props.x - props.from.x, props.press)}>
    <SightSign is={props.eyed ? "goes" : "empty"} />
  </span>
);
