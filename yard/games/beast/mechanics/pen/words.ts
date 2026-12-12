// The pen's words (11.1 `cardOp.text`, `tell`, `observe`, `narrate`, the door's names): every card's text is rendered
// from its operations through `penCardOpText`, so a card's words are its data's (engine.text-from-data), and a scaler's
// words say its count as the plan's `scalesSaid` gives it while an adder's never do. Owned by the T4 unit "words".
//
// A card reads one sentence an operation, as core renders a face (text/render.ts): "Pick a thing. Frighten it 5. Loud
// 1." `aimed` leads every card aimed at a thing and says "pick a thing", so the "it" of the operations after it has
// something to point at: core makes an empty clause a sentence of its own (a stray "."), so `aimed` cannot say nothing.
// `cardOp.text` is given no game, so a card's words follow the decided rules (`days: "held"`, `megaphone: "aimed"`):
// the forks' other arms are measured by players, never read by a person.

import type { Amount, EncSim, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { enemyDef, wordsOf } from "../../../../packages/core/src/index.ts";
import type { Door, PenCardEv, PenEvent, PenState, PenTuning, PressPort, PressRules, ThingClass, ThingView, TrophyKey } from "../types.ts";
import { PEN, key } from "../types.ts";
import { hidersIn } from "./data.ts";
import { pushInside, pushOf } from "./fright.ts";
import { pressRules } from "./index.ts";
import { penPort } from "./port.ts";
import { holdsOf, openLoss, press } from "./press.ts";
import { penTuning } from "./tuning.ts";

// ---- numbers and lists as a person says them ---------------------------------------------------------------------

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A whole number in words, to 999 ("forty", "one hundred and three"); figures past it. */
export function numberWord(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999) return String(n);
  if (n < 20) return ONES[n]!;
  if (n < 100) return n % 10 === 0 ? TENS[n / 10]! : `${TENS[Math.floor(n / 10)]!}-${ONES[n % 10]!}`;
  const rest = n % 100;
  return `${ONES[Math.floor(n / 100)]!} hundred${rest === 0 ? "" : ` and ${numberWord(rest)}`}`;
}

/** "Chair 1", "Chair 1 and Night Guard 3", "Chair 1, Chair 2 and Night Guard 3". */
function nameList(names: readonly string[]): string {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
}

const bars = (k: number): string => (k === 1 ? "bar" : "bars");

// ---- a card's words ----------------------------------------------------------------------------------------------

/**
 * A pen operation's clause on a card (core `cardOp.text`), lower case, as core makes each a sentence: "pick a thing",
 * "frighten it 5", "put up 6 bars", "Loud 1", "double the pot", "frighten it by the pot plus 2; the pot is not spent",
 * "chalk 7 days on the door while someone is behind it", "put up 6 bars for each different kind in the pen". `said`
 * words an amount as core words every amount. A scaler's clause says its count in the plan's words (`plan.scalesSaid`);
 * an adder's never does. `loud` 0 is never written (the card carries no `loud` operation then; cards.ts). An event the
 * pen does not know is said as its name, which the pen's check reports.
 */
export function penCardOpText(ev: string, n: Amount, said: (noun: (n: number) => string) => string): string {
  const num = said(() => "");
  const zero = typeof n === "number" && n === 0;
  switch (ev as PenCardEv) {
    case "aimed":
      return "pick a thing";
    case "scare":
      return `frighten it ${num}`;
    case "loud":
      return zero ? "" : `Loud ${num}`;
    case "bars":
      return `put up ${said(bars)}`;
    case "days":
      return `chalk ${said((k) => (k === 1 ? "day" : "days"))} on the door while someone is behind it`;
    case "pot":
      return `put ${num} in the pot`;
    case "hype":
      return `gain ${num} Hype`;
    case "daysDouble":
      return "double the days on the door while someone is behind it";
    case "potDouble":
      return "double the pot";
    case "still":
      return "nothing rattles this turn";
    case "calm":
      return "everything past its nerve calms back down to it";
    case "megaphone":
      return "for the rest of the fight, each card you aim at a thing also frightens it by your Hype";
    case "chain":
      return `for the rest of the fight, each thing that runs in frightens every loose thing ${num} for each thing in the pen`;
    case "barsByHype":
      return `put up ${said(bars)} for each Hype`;
    // "now": a thing that runs in at the press is not in the pen when the card is played. Regression (the first-timer,
    // T7 r3, 2026-12-12): Squeeze In put up no bars with two things marked to run in, and nothing on the card said why.
    case "barsByHeld":
      return `put up ${said(bars)} for each thing in the pen now`;
    case "barsByKinds":
      return `put up ${said(bars)} for each different kind in the pen`;
    case "drawByHeld":
      return `draw a card for each thing in the pen now, at most ${said((k) => (k === 1 ? "card" : "cards"))}`;
    case "frightByDays":
      return `frighten every loose thing by the days on the door${zero ? "" : ` plus ${num}`}`;
    case "frightByPot":
      return `frighten it by the pot${zero ? "" : ` plus ${num}`}; the pot is not spent`;
    case "frightByHype":
      return `frighten it ${num} for each Hype`;
    case "frightByStatuses":
      return `frighten it ${num} for each different status on it`;
    default:
      return ev;
  }
}

// ---- the narration's lines ---------------------------------------------------------------------------------------

/**
 * The words for one of the pen's events, naming the things it is about where `names` gives them (the port's `say` for
 * `emitMech`, which can read the board), else "a thing". What `n` is, by event, as the press emits them (press.ts):
 * `ran` (about a thing) what it pushes with as it goes in, `lured` (about a thing) what it took of the prize, `locked`
 * and `shut` the head count, `burst` the things let out, `held` (about a thing) 1, `rattled` (about a thing) the bars it
 * took, `chalked` the days on the door after the chalk ("Day forty."), `walked` the things that walk out of a pen with no
 * bars, `cut` (about a thing) the bars it took down. Null for an event the pen does not have.
 */
export function penSay(ev: string, n: number, names: readonly string[] = []): string | null {
  const who = names.length > 0 ? nameList(names) : null;
  const one = names.length <= 1;
  const verb = (single: string, more: string): string => (one ? single : more);
  switch (ev as PenEvent) {
    case "ran":
      return `${who ?? "A thing"} ${verb("runs", "run")} into the pen, pushing ${n}.`;
    case "lured":
      return `${who ?? "A thing"} ${verb("comes", "come")} in for the prize${n > 0 ? `, and ${verb("takes", "take")} ${n} of it` : ""}.`;
    case "locked":
      return `The door locks by itself on ${who ?? numberWord(n)}.`;
    case "burst":
      if (who !== null) return `The pen bursts, and ${who} ${verb("gets", "get")} out.`;
      return n === 0 ? "The pen bursts." : `The pen bursts, and ${n === 1 ? "the thing in it gets" : `the ${numberWord(n)} in it get`} out.`;
    case "shut":
      return `The door shuts on ${numberWord(n)}${who === null ? "" : `: ${who}`}.`;
    case "held":
      return `${who ?? "A thing"} behind the door ${verb("loses its", "lose their")} next move.`;
    case "short":
      return `The pen is short and cannot be shut: ${n === 1 ? "the thing in it keeps its" : `the ${numberWord(n)} in it keep their`} next move.`;
    case "rattled":
      return `${who ?? "A thing"} ${verb("rattles", "rattle")} ${n} ${bars(n)} off the pen.`;
    case "chalked":
      // "Day four." read as the run's day (T5 r2, S9 and L13): the door's count says whose days they are.
      return `The door has ${n} ${n === 1 ? "day" : "days"} on it.`;
    case "walked":
      if (who !== null) return `The last bar is gone, and ${who} ${verb("walks", "walk")} out.`;
      return `The last bar is gone, and ${n === 1 ? "the thing in it walks" : `the ${numberWord(n)} in it walk`} out.`;
    case "cut":
      return `${who ?? "A thing"} ${verb("takes", "take")} ${n} ${bars(n)} off the pen.`;
    case "cheered":
      return `Crowd Pleaser: every loose thing takes ${n} Fright.`;
    case "panicked":
      return `${who ?? "A thing"} ${verb("takes", "take")} ${n} Fright past ${verb("its", "their")} nerve, and ${verb("pushes", "push")} ${n} harder.`;
    case "forced":
      // His move comes after the press, so the shut is the next press's (T5 r4, M6: "at this press" was said of one passed).
      return `${who ?? "A thing"} ${verb("shuts", "shut")} the door: as your next turn ends it shuts on whatever the pen holds.`;
    case "barsUp":
      return `You put up ${n} ${bars(n)}.`;
    case "daysUp":
      return n === 0 ? "Nobody is behind the door, so no day is chalked." : `You chalk ${n} ${n === 1 ? "day" : "days"} on the door.`;
    case "potUp":
      return `You put ${n} in the pot.`;
    case "hypeUp":
      return `You gain ${n} Hype.`;
    case "megaphone":
      return "For the rest of the fight, each card you aim at a thing also frightens it by your Hype.";
    case "chain":
      return `For the rest of the fight, each thing that runs in frightens every loose thing ${n} for each thing in the pen.`;
    case "still":
      return "Nothing rattles this turn.";
    // Duck (LN153).
    case "calmed":
      return `${who ?? "A thing"} ${verb("calms", "calm")} back down to ${verb("its", "their")} nerve, and ${verb("pushes", "push")} ${n} less.`;
    case "sagged":
      return `With nobody in it, ${n} ${bars(n)} of the pen ${n === 1 ? "comes" : "come"} down.`;
    // T5 r3: the scarecrow (S15, N4), Indoor Voice's hush (N2) and a hider found (N6) were done with no line.
    case "scared":
      return `What is in the pen scares the rest: every loose thing takes ${n} Fright.`;
    case "hushed":
      return `Indoor Voice: the first card this turn is quiet, so its Loud ${n} frightens nothing.`;
    case "found":
      return `${who ?? "A thing"} ${verb("is", "are")} found, and ${verb("its", "their")} intent shows.`;
    // Said only under Mixed Bag, before the chassis's line tells the gold (T5 r4, S25; the gold told once, S26).
    case "paid":
      return "Mixed Bag pays double for a cell of two kinds or more.";
    default:
      return null;
  }
}

/**
 * A thing by its name as the Enemies list names it: with its number beside another of its name ("Hall Moth 2"), and
 * under the game's `foeNumbers: "twins"` alone without one ("Night Guard"; T5 r2, L17: the pen said "Night Guard 3"
 * of the one guard the list called "Night Guard"). "thing 2" once it is off the board.
 */
export function thingName(es: EncSim, uid: number): string {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) return `thing ${uid}`;
  const nameOf = (x: typeof e): string => x.cast ?? es.game.content.enemies[x.enemy]?.name ?? x.enemy;
  const name = nameOf(e);
  const twin = es.enc.enemies.some((x) => x.uid !== e.uid && nameOf(x) === name);
  return wordsOf(es.game).foeNumbers === "twins" && !twin ? name : `${name} ${uid}`;
}

/**
 * An event's words with the things it is about named, for the port's `say` (core `emitMech`): the thing an event is
 * about, or for `shut`, `locked` and `walked` everything behind the door as it goes ("The door shuts on two: Chair 1 and Night
 * Guard 3."). `pen` is the state the press runs on.
 */
export function penSayIn(es: EncSim, pen: PenState, ev: string, n: number, foe?: number, by?: TrophyKey): string | null {
  const who = foe !== undefined ? [foe] : ev === "shut" || ev === "locked" || ev === "walked" ? pen.inside : [];
  const said = penSay(ev, n, who.map((u) => thingName(es, u)));
  // A trophy that changed the number names itself in the line where it changes (T5 r4, S25: "You put 10 in the pot"
  // for a prize of 5, and bars left standing after a shut, with no line naming the Biscuit Tin or the Padlock).
  const line = said === null ? null : by === "tally_stick" && ev === "chalked" ? `The Tally Stick chalks days for what was shut in: the door has ${n} ${n === 1 ? "day" : "days"} on it.` : said;
  // A count a card raised is told with its new total, as Block is ("You gain 5 Block, to 5."; T5 r2, S4).
  const total = ev === "barsUp" ? pen.bars : ev === "daysUp" && n > 0 ? pen.days : ev === "potUp" ? pen.pot : ev === "hypeUp" ? pen.hype : null;
  const totalled = line === null || total === null ? line : `${line.slice(0, -1)}, to ${total}.`;
  const told = totalled === null ? null : `${totalled}${trophySays(by, ev, pen)}`;
  // Under the hundred days' variant a chalk says the bars its days make (T5 r3, S18: "ten days make a bar" was said
  // nowhere), and says the rule alone while its days make none yet (T5 r4, S28: "the door holds 0 bars").
  if (told === null || ev !== "daysUp" || n <= 0) return told;
  const t = penTuning(es.game);
  if (t.hundredDays !== "count-up") return told;
  const fixed = Math.floor(pen.days / t.countUpEvery);
  if (fixed === 0) return `${told.slice(0, -1)}: every ${t.countUpEvery} days on it make a bar the rattle cannot take.`;
  return `${told.slice(0, -1)}: the door holds ${fixed} ${bars(fixed)} the rattle cannot take, one for every ${t.countUpEvery} days.`;
}

/** The clause a trophy adds to the line of the number it changed (S25), or nothing. */
function trophySays(by: TrophyKey | undefined, ev: string, pen: PenState): string {
  if (by === "biscuit" && ev === "potUp") return " The Biscuit Tin counts the first prize each fight twice.";
  if (by === "bullhorn" && ev === "hypeUp") return " The Bullhorn counts the first Hype each fight twice.";
  if (by === "padlock" && ev === "shut") return ` The Old Padlock keeps the ${pen.bars} ${bars(pen.bars)} up.`;
  return "";
}

/** The pen's line for one of its events (core `tell`): "A thing runs into the pen, pushing 9." "The door shuts on two." "The pen bursts." "Day forty." Null for another module's. */
export function penTell(ev: MechEvent, words: Words): string | null {
  void words;
  return ev.by === PEN ? penSay(ev.ev, ev.n) : null;
}

/** The door's name as the play control says it: "End turn: hold the door", "End turn: shut the door on two". */
export function doorName(door: Door, heads: number): string {
  if (door === "hold") return "End turn: hold the door";
  return heads > 0 ? `End turn: shut the door on ${numberWord(heads)}` : "End turn: shut the door";
}

// ---- what a player sees of the pen -------------------------------------------------------------------------------

/** How a thing comes into the pen at the next press: its Fright has reached its nerve, or the pot covers what it is short. */
export type Runs = "frightened" | "prize";

/** One thing as the pen shows it: its Fright against its nerve, what it pushes with and why, and where it is. */
export type ThingLine = {
  readonly uid: number;
  readonly name: string;
  readonly cls: ThingClass;
  readonly nerve: number;
  /** Its Fright, panic included. */
  readonly fright: number;
  /** Fright past its nerve, which it pushes with (2.1). */
  readonly panic: number;
  readonly strain: number;
  /** What it took of the prize, which it does not push with: now, or at the press for a thing the pot brings in. */
  readonly took: number;
  /** What it pushes the bars with: in the pen now, or as it runs in at the press; a thing that stays loose, were it in. */
  readonly push: number;
  readonly inside: boolean;
  /** How it runs in at the next press, or null. */
  readonly runs: Runs | null;
  /**
   * Its Fright at the press: as it runs in, the chain's included (Everybody Back In), or, for one that stays loose, once
   * the press is done (Indoor Voice's last card and the chain land on it too: T5 r3, N3).
   */
  readonly frightAtRun: number;
  /** Its intent is hidden until a card is aimed at it (8, promise 14). */
  readonly hidden: boolean;
  /** The bars it rattles off as the things' turn ends if it is held: its class's, twice in a short pen under the Ceiling, none under Hold the Door (T5 r2, S1). */
  readonly rattle: number;
  readonly porter: boolean;
};

/** The pen as a player sees it (11.1 `observe`; ask T3-pen-push): what the screen and the text game draw. */
export type PenView = {
  readonly bars: number;
  /** What the bars meet at the press: the bars, and under the hundred days' variant a bar for every ten days, which the rattle cannot take. */
  readonly holds: number;
  /** What everything in the pen pushes with now. */
  readonly push: number;
  /** What it will push with at the press, with the things that run in. */
  readonly pushAtPress: number;
  /** At the press, held: the pen bursts; the door locks by itself. */
  readonly bursts: boolean;
  readonly locks: boolean;
  /**
   * At the press, the pen is short of its push and does not burst (The One with the High Ceiling): it cannot be shut,
   * nothing in it loses its move, and it rattles twice as hard (T5 r1, F4; T5 r2, looker-rules finding 1).
   */
  readonly short: boolean;
  /** A thing has shut the door for this press (the Hall Monitor): it shuts whatever the player sets. */
  readonly forcedShut: boolean;
  /** The things the press catches with the door held: by the lock, or by a door a thing has shut. */
  readonly caughtAtPress: number;
  /** Indoor Voice's price: the Fright every loose thing takes as the press begins (0 for none). */
  readonly louder: number;
  /** Indoor Voice: no card is played yet this turn, so the first will be quiet (T5 r3, N2). */
  readonly hushFirst: boolean;
  /**
   * With the door held, the Fright each loose thing takes from the scarecrow at the next turn's start (T5 r3, S15): none
   * when nothing will be in the pen by then, a pen that walks out included (T5 r4, S22).
   */
  readonly scareNext: number;
  /**
   * Under The One with the High Ceiling, a short pen whose last bar comes down before the next turn: by the things'
   * shown moves (Cut the Bars) and then the rattle, or with none left. Everything in it walks out (T5 r3, R8; T5 r4, S22:
   * the moves were not counted, and the walk-out was missed).
   */
  readonly walksOut: boolean;
  /**
   * With the door held, what the things' turn does to the bars before the next turn (T5 r4, M5: only the press was
   * forecast, and a pen that held burst a turn later): the bars the things' shown moves take down (`cutNext`); the bars
   * the held rattle off as that turn ends, a day chalked for each (`rattleNext`); and the bars standing as the next turn
   * starts (`barsNext`), against what is in the pen then (`pushNext`).
   */
  readonly cutNext: number;
  readonly rattleNext: number;
  readonly barsNext: number;
  readonly pushNext: number;
  /** The Old Padlock is unspent: the next door shut leaves its bars standing (T5 r4, M3 and S25). */
  readonly shutKeepsBars: boolean;
  /** The deck holds a card that names the pot, or Hype: its count is shown at 0 too (T5 r3, N5). */
  readonly potNamed: boolean;
  readonly hypeNamed: boolean;
  readonly days: number;
  /** The hundred (as given), or null under the variant, where nothing happens at any number. */
  readonly lockAt: number | null;
  /** Under the variant, the days that make a bar the rattle cannot take; null as given. */
  readonly barEvery: number | null;
  readonly pot: number;
  readonly hype: number;
  readonly megaphone: boolean;
  /** The chain's Fright for each thing in the pen, 0 while it is not down. */
  readonly chain: number;
  /** Hold the Door was played: nothing rattles this turn. */
  readonly still: boolean;
  /** The cells shut this fight, and the things caught in them. */
  readonly cells: number;
  readonly caught: number;
  /**
   * The cells shut this fight, in the order shut: each one's head count and the days on the door as it shut, which the
   * screen draws as one chalk mark on each cage of the cell (synthesis 2.8; ask T3-pen-cage).
   */
  readonly cellsShut: readonly { readonly heads: number; readonly days: number }[];
  /** This fight's bursts so far: the next lets what it holds out riled by one half more than the last did (S21, LN43). */
  readonly burstsSoFar: number;
  /** Every thing on the board, in board order. */
  readonly things: readonly ThingLine[];
};

/**
 * A port onto a copy of the board, so the press can be run to see what it would do: it lowers and raises nerve on its
 * own copy, records what each thing pushes with as it runs in, and every other write does nothing. `pen` is the copy
 * the press runs on, whose panic it reads.
 */
function dryPort(things: readonly ThingView[], pen: PenState, ranWith: Map<number, { readonly push: number; readonly fright: number }>): PressPort {
  const left = new Map(things.map((x) => [x.uid, x.nerve - x.fright + (pen.past[key(x.uid)] ?? 0)]));
  const caged = new Set<number>();
  return {
    things: () => things.filter((x) => !caged.has(x.uid)).map((x) => ({ ...x, fright: x.nerve - left.get(x.uid)! + (pen.past[key(x.uid)] ?? 0) })),
    loseNerve: (uid, n) => {
      const was = left.get(uid) ?? 0;
      const took = Math.max(0, Math.min(n, was));
      left.set(uid, was - took);
      return took;
    },
    restoreNerve: (uid, to) => void left.set(uid, Math.max(left.get(uid) ?? 0, to)),
    hold: () => {},
    rile: () => {},
    shake: () => {},
    cage: (uids) => uids.forEach((u) => caged.add(u)),
    emit: (ev: PenEvent, n, foe) => {
      const x = things.find((y) => y.uid === foe);
      if (ev === "ran" && foe !== undefined && x !== undefined) ranWith.set(foe, { push: n, fright: x.nerve - left.get(foe)! + (pen.past[key(foe)] ?? 0) });
    },
  };
}

/**
 * The pen's view from the things on the board (their names by uid), the pen and its rules. Who runs in at the next
 * press, what they push with and whether the pen holds are read by running the press itself on a copy, the door held,
 * so what is shown is what the press does (2.4, promise 11).
 */
export function penView(things: readonly ThingView[], names: ReadonlyMap<number, string>, s: PenState, t: PenTuning, r: PressRules, seen: PenSeen = NOTHING_SEEN): PenView {
  const copy = JSON.parse(JSON.stringify(s)) as PenState;
  const ranWith = new Map<number, { readonly push: number; readonly fright: number }>();
  const dry = dryPort(things, copy, ranWith);
  const at = press(copy, "hold", dry, t, r);
  const after = new Map(dry.things().map((x) => [x.uid, x.fright]));
  const lured = new Map(at.lured.map((l) => [l.uid, l.took]));
  const rattleBy = s.still ? 0 : at.short ? 2 : 1;
  const looseAfter = things.filter((x) => !x.porter && !copy.inside.includes(x.uid) && !at.cell.includes(x.uid));
  // The things' turn after the press, held (2.5): what acts takes its shown cuts off the bars (a held thing loses its
  // move, a caught one is gone), then the held rattle (rattle in press.ts), a day chalked for each bar it takes; under
  // the Ceiling a short pen whose last bar comes down walks out (S22, M5).
  const cutNext = Math.min(copy.bars, things.reduce((n, x) => n + (at.held.includes(x.uid) || at.cell.includes(x.uid) ? 0 : (seen.cuts.get(x.uid) ?? 0)), 0));
  let barsNext = copy.bars - cutNext;
  let rattleNext = 0;
  for (const u of rattleBy === 0 ? [] : copy.inside) {
    const took = Math.min(barsNext, t.rattle[things.find((x) => x.uid === u)?.cls ?? "safe"] * rattleBy);
    barsNext -= took;
    rattleNext += took;
  }
  const walksOut = at.short && rattleBy > 0 && barsNext === 0;
  if (copy.inside.length === 0) barsNext -= openLoss({ ...copy, bars: barsNext }, dry.things(), t);
  const lines = things.map((x): ThingLine => {
    const prize = lured.get(x.uid);
    const ran = ranWith.get(x.uid);
    const inside = s.inside.includes(x.uid);
    // A thing the pot brings in comes in at its nerve, with its share; one that runs pushes as the press read it.
    const took = prize ?? (inside ? (s.took[key(x.uid)] ?? 0) : 0);
    const push = ran?.push ?? pushOf({ ...s, took: { ...s.took, [key(x.uid)]: took } }, x, t);
    return {
      uid: x.uid,
      name: names.get(x.uid) ?? `thing ${x.uid}`,
      cls: x.cls,
      nerve: x.nerve,
      fright: x.fright,
      panic: s.past[key(x.uid)] ?? 0,
      strain: x.strain,
      took,
      push,
      inside,
      runs: ran !== undefined ? "frightened" : prize !== undefined ? "prize" : null,
      frightAtRun: ran?.fright ?? after.get(x.uid) ?? x.fright,
      hidden: seen.hidden.has(x.uid),
      rattle: x.porter ? 0 : t.rattle[x.cls] * rattleBy,
      porter: x.porter,
    };
  });
  const sum = (xs: readonly ThingLine[]): number => xs.reduce((a, x) => a + x.push, 0);
  return {
    bars: s.bars,
    holds: holdsOf(s, t),
    push: sum(lines.filter((x) => x.inside)),
    pushAtPress: sum(lines.filter((x) => x.inside || x.runs !== null)),
    bursts: at.burst.length > 0,
    locks: at.locked,
    short: at.short,
    forcedShut: s.forcedShut,
    caughtAtPress: at.cell.length,
    louder: r.louder,
    hushFirst: r.hushFirst,
    scareNext: at.burst.length === 0 && !walksOut && looseAfter.length > 0 ? t.scarecrow * copy.inside.length : 0,
    walksOut,
    cutNext,
    rattleNext,
    barsNext,
    pushNext: walksOut ? 0 : pushInside(copy, dry.things(), t),
    shutKeepsBars: r.padlock && !s.spent.padlock,
    potNamed: seen.potNamed,
    hypeNamed: seen.hypeNamed,
    days: s.days,
    lockAt: t.hundredDays === "as-given" ? t.hundred : null,
    barEvery: t.hundredDays === "count-up" ? t.countUpEvery : null,
    pot: s.pot,
    hype: s.hype,
    megaphone: s.megaphone,
    chain: s.chain,
    still: s.still,
    cells: s.cells.length,
    caught: s.cells.reduce((a, c) => a + c.heads, 0),
    cellsShut: s.cells.map((c) => ({ heads: c.heads, days: c.days })),
    burstsSoFar: s.bursts ?? 0,
    things: lines,
  };
}

/**
 * What the screen knows beside the board: the things whose intent is hidden, whether the deck names the pot or Hype,
 * and the bars each thing's shown move takes off the pen in the things' turn (a hidden intent's are not known).
 */
export type PenSeen = { readonly hidden: ReadonlySet<number>; readonly potNamed: boolean; readonly hypeNamed: boolean; readonly cuts: ReadonlyMap<number, number> };
export const NOTHING_SEEN: PenSeen = { hidden: new Set(), potNamed: false, hypeNamed: false, cuts: new Map() };

const POT_EVS: readonly string[] = ["pot", "potDouble", "frightByPot"];
const HYPE_EVS: readonly string[] = ["hype", "megaphone", "frightByHype", "barsByHype"];

/** What the screen knows of this fight beside the board (`PenSeen`). */
function seenIn(es: EncSim, s: PenState): PenSeen {
  const evs = new Set<string>();
  for (const inst of Object.values(es.run.deck)) {
    const def = es.game.content.cards[inst.card];
    if (def === undefined || def.type === "junk") continue;
    for (const f of [def.base, def.upgraded]) for (const o of f.effect) if (o.op === "mech" && o.id === PEN) evs.add(o.ev);
  }
  const hiders = penTuning(es.game).hidden === "none" ? new Set<string>() : hidersIn(es.game, es.enc.caseId);
  const hidden = new Set(es.enc.enemies.filter((e) => hiders.has(e.enemy) && !s.found.includes(e.uid)).map((e) => Number(e.uid)));
  const cuts = new Map<number, number>();
  for (const e of es.enc.enemies) {
    if (hidden.has(Number(e.uid)) || e.intent === null || e.intent.hesitate) continue;
    const action = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
    const n = (action?.effect ?? []).reduce((a, o) => a + (o.op === "mech" && o.id === PEN && o.ev === "cut" && typeof o.n === "number" ? o.n : 0), 0);
    if (n > 0) cuts.set(Number(e.uid), n);
  }
  return { hidden, potNamed: POT_EVS.some((e) => evs.has(e)), hypeNamed: HYPE_EVS.some((e) => evs.has(e)), cuts };
}

/** What a player sees of the pen (11.1 `observe`): bars over the push inside, the days, the pot, Hype, the powers down, each thing's push and whether it runs at the press. */
export function penObserve(es: EncSim, s: PenState): Json {
  const names = new Map(es.enc.enemies.map((e) => [Number(e.uid), thingName(es, e.uid)]));
  return penView(penPort(es, s).things(), names, s, penTuning(es.game), pressRules(es), seenIn(es, s)) as unknown as Json;
}

/** The pen's view in this fight: what the coming press does with the door held (the menu reads it). */
export function pressView(es: EncSim, s: PenState): PenView {
  return penObserve(es, s) as unknown as PenView;
}

// ---- the text game's lines ---------------------------------------------------------------------------------------

const CLASS_NAMES: Readonly<Record<ThingClass, string>> = { safe: "Safe", euclid: "Euclid", keter: "Keter" };

/**
 * What frightens a thing further at the press, named (T5 r3, N3 and S17: "once the chain has frightened it" was said of
 * Indoor Voice's Fright, and "the chain" named nothing on the screen): Indoor Voice's last card, the others running in
 * (Everybody Back In), or both.
 */
function pressFright(v: PenView): string {
  const voice = v.louder > 0 ? "Indoor Voice's last card" : null;
  const chain = v.chain > 0 ? "the others running in" : null;
  const who = [voice, chain].filter((x): x is string => x !== null);
  return `once ${who.join(" and ") || "the press"} ${who.length === 1 && chain === null ? "has" : "have"} frightened it`;
}

/** Where a thing stands and what it does at the press, said for its line, with the push it does it with. */
function whereLine(x: ThingLine, v: PenView): string {
  if (x.inside) return `in the pen, pushing ${x.push}`;
  if (x.porter) return x.runs === null ? "loose, and never frightened" : "walks into the empty pen at the press";
  // Its Fright at the press and its push are read at one moment, the run's (T5 r3, N3: the row gave the Fright now and the push at the press).
  if (x.runs === "frightened" && x.frightAtRun > x.fright) return `runs in at the press at Fright ${x.frightAtRun}, ${pressFright(v)}, pushing ${x.push}`;
  if (x.runs === "frightened") return `runs in at the press, pushing ${x.push}`;
  if (x.runs === "prize") return `comes in at the press for ${x.took} of the prize, pushing ${x.push}`;
  // The push it will have, said before the play that takes it past its nerve (T5 r4, M1: "it would push 6" was right
  // only for a thing that lands on its nerve exactly; a Loud 4 put the moth 3 past it, pushing 9, and the pen burst).
  const atNerve = `at its nerve it would push ${x.push}, and 1 more for each Fright past it`;
  if (x.frightAtRun > x.fright) return `loose, at Fright ${x.frightAtRun} ${pressFright(v)}; ${atNerve}`;
  return `loose, ${x.nerve - x.fright} short of its nerve; ${atNerve}`;
}

/** "once", "twice", "three times". */
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${numberWord(n)} times`);

/**
 * One thing's line: "Chair 1 (Safe, rattles 1): Fright 11 of nerve 8, 3 past it; runs in at the press, pushing 8." Its
 * class says the bars it rattles off a held door (T5 r2, S1: only the class showed, and the bars were told after).
 */
function thingLine(x: ThingLine, nerve: string, v: PenView): string {
  if (x.porter) return `${x.name}: ${whereLine(x, v)}.`;
  const past = x.panic > 0 ? `, ${x.panic} past it` : "";
  const took = x.took > 0 && x.runs !== "prize" ? ` (it took ${x.took} of the prize)` : "";
  return `${x.name} (${CLASS_NAMES[x.cls]}, rattles ${x.rattle}): Fright ${x.fright} of ${nerve} ${x.nerve}${past}${took}; ${whereLine(x, v)}.`;
}

/**
 * The text game's lines for the pen's view: the pen, what the press will do, the door, the pot and Hype, the powers
 * down, the cells shut, and each thing. A thing's line says its Fright against its nerve, the pen's own words, while
 * the chassis's row says the nerve it has left (T5 r2, S6).
 */
export function penNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as PenView;
  const nerve = "nerve";
  const inside = v.things.filter((x) => x.inside).length;
  const fixed = v.holds > v.bars ? `, and ${v.holds - v.bars} more the rattle cannot take` : "";
  const lines = [`Pen: ${v.bars} ${bars(v.bars)}${fixed}; ${inside === 0 ? "nothing in it" : `${numberWord(inside)} in it, pushing ${v.push}`}.`];
  const coming = v.things.filter((x) => !x.inside && x.runs !== null).length;
  // A door a thing has shut is said before the press it acts at, with nothing in the pen too (T5 r4, M6: it showed
  // only once some thing was set to run in).
  if (inside + coming === 0 && v.forcedShut) lines.push("  At the press: the door is shut whatever you choose, on whatever is in the pen by then; nothing is in it yet.");
  if (inside + coming > 0) {
    // A door a thing has shut catches what a holding pen holds, whatever the player sets (the Hall Monitor).
    const forced = v.forcedShut && v.caughtAtPress > 0 ? `, and the door is shut on ${numberWord(v.caughtAtPress)} whatever you choose` : "";
    // A burst says the door cannot be shut (T5 r3, N8); a short pen whose rattle takes its last bar says what is in it
    // walks out (R8).
    // Its last bar comes down by the things' moves and the rattle, or it has none (T5 r4, S22: "its rattle takes the last
    // bar" was said of a pen of 0 bars).
    const walks = !v.walksOut ? "" : v.bars === 0 ? "; with no bar left, everything in it walks out as the things' turn ends" : "; its last bar comes down in the things' turn, so everything in it walks out as that turn ends";
    const outcome = v.locks ? "the door locks by itself" : v.bursts ? "it bursts, so the door cannot be shut" : v.short ? `it is short, so the door cannot be shut, what is in it keeps its move, and it rattles twice as hard${walks}` : `it holds${forced}`;
    const runs = coming === 0 ? "nothing more runs in" : `${numberWord(coming)} ${coming === 1 ? "runs" : "run"} in`;
    lines.push(`  At the press: ${runs}; the push will be ${v.pushAtPress} against ${v.holds} ${bars(v.holds)}: ${outcome}.`);
    // The held door's cost before the next turn: the things' moves and the rattle, and the days it chalks (T5 r4, M5:
    // "19 against 19: it holds" read "19 against 13 bars: it bursts" at the next turn's start, with no line between).
    if (!v.bursts && !v.locks && !v.walksOut && v.rattleNext + v.cutNext > 0) {
      const cut = v.cutNext > 0 ? `the things' moves take ${v.cutNext} ${bars(v.cutNext)} down` : null;
      const rattle = v.rattleNext > 0 ? `the rattle takes ${cut === null ? `${v.rattleNext} ${bars(v.rattleNext)}` : v.rattleNext}, chalking ${v.rattleNext} ${v.rattleNext === 1 ? "day" : "days"}` : null;
      const took = [cut, rattle].filter((x): x is string => x !== null).join(" and ");
      const against = v.pushNext > 0 ? ` against a push of ${v.pushNext}` : "";
      lines.push(`  If you hold the door, ${took}, so your next turn starts with ${v.barsNext} ${bars(v.barsNext)}${against}.`);
    }
  }
  // The pen's own terms are said where they matter, as a status's note is, and a count at 0 is not shown (T5 r2, S11,
  // L10, L11, L19: "Pot: 0. Hype: 0." stood on every screen, and no line said what Loud, the pot, Hype, hold or shut do).
  // At the hundred or past it the door says what it does at the press (T5 r3, S19: "160 days chalked; at 100 it locks").
  // Under the variant it says the bars its days make (S18).
  const dayBars = v.holds - v.bars;
  const lock = v.lockAt === null ? (dayBars > 0 ? `, which make ${dayBars} ${bars(dayBars)} the rattle cannot take` : `; every ${v.barEvery} days make a bar the rattle cannot take`) : v.days >= v.lockAt ? `: at the press it locks by itself on whatever is in the pen` : `; at ${v.lockAt} it locks by itself`;
  lines.push(`  Door: ${v.days} ${v.days === 1 ? "day" : "days"} chalked${lock}.`);
  // A burst takes the bars standing, not the bars to come (T5 r4, M2: "against no bars" read as no use putting more up),
  // and each riles harder than the last (S21).
  const burstsYet = v.burstsSoFar > 0 ? ` This fight has burst ${times(v.burstsSoFar)}.` : "";
  // T7 r4 (LN156 (3)): the note says what the burst leaves: no bars, and each thing let out at half its nerve.
  if (v.bursts) lines.push(`  Note: a burst takes every bar and lets out everything in the pen, back down to half its nerve with its panic gone, so it must be frightened again before it runs back in. It comes out riled, and each burst of a fight riles harder than the last.${burstsYet}`);
  // Shown at 0 too once the deck holds a card that names it (T5 r3, N5). What a thing takes of the pot it does not push
  // with, and neither count outlasts the fight (T5 r4, M4).
  if (v.pot > 0 || v.potNamed) lines.push(`  Pot: ${v.pot}. At the press it pays what a loose thing is short of its nerve, nearest first; that thing comes in and pushes that much less. The pot starts each fight at 0.`);
  if (v.hype > 0 || v.hypeNamed) lines.push(`  Hype: ${v.hype}. The cards that read Hype grow with it. Hype starts each fight at 0.`);
  if (v.scareNext > 0) lines.push(`  At the start of next turn, if the door is held, every loose thing takes ${v.scareNext} Fright from what is in the pen.`);
  if (v.things.some((x) => x.hidden)) lines.push("  Note: a hidden intent shows once you aim a card at its thing.");
  // A shut takes the bars down, said before it (T5 r4, M3: 24 bars were gone after a shut, with no line), and The Old
  // Padlock's first shut keeps them, said by its name (S25).
  const padlock = v.shutKeepsBars ? ", but The Old Padlock keeps them up this time" : "";
  if (inside + coming > 0) lines.push(`  Note: hold keeps what is in the pen, each losing its next move and rattling the bars; shut catches all of it as one cell, which pays its head count squared, and the bars come down with it${padlock}.`);
  // The pen's rules from the first screen (T5 r4, M1: the first screen said only what Loud is, and a new player lost
  // the first fight to a push past the nerve no line had named).
  if (v.things.some((x) => !x.inside && !x.porter)) {
    lines.push("  Note: as your turn ends, each thing at its nerve runs into the pen, which holds while its bars meet what everything in it pushes with; each Fright past a thing's nerve pushes 1 harder.");
    lines.push("  Note: Loud is a card's noise: as it is played every loose thing takes that much Fright, its own target too.");
  }
  // What lasts the fight and what lasts the turn, each said as long as it lasts, and Indoor Voice by its name (T5 r2, S10).
  const fight = [
    v.megaphone ? "each card you aim at a thing also frightens it by your Hype" : null,
    v.chain > 0 ? `each thing that runs in frightens every loose thing ${v.chain} for each thing in the pen` : null,
  ].filter((x): x is string => x !== null);
  const turn = [
    v.still ? "nothing rattles" : null,
    v.hushFirst ? "Indoor Voice makes your first card quiet, and your last one louder" : null,
    v.louder > 0 ? `Indoor Voice makes your last card ${numberWord(v.louder)} louder, so as the turn ends every loose thing takes ${v.louder} more Fright` : null,
  ].filter((x): x is string => x !== null);
  if (fight.length > 0) lines.push(`  For the rest of the fight: ${fight.join("; ")}.`);
  if (turn.length > 0) lines.push(`  This turn: ${turn.join("; ")}.`);
  if (v.cells > 0) lines.push(`  Caught this fight: ${v.caught}, in ${numberWord(v.cells)} ${v.cells === 1 ? "cell" : "cells"}.`);
  for (const x of v.things) lines.push(`  ${thingLine(x, nerve, v)}`);
  return lines;
}
