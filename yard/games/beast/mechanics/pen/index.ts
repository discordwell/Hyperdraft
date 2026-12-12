// `pen`, the defining module (synthesis 11.1): the pen, its door, the press, the hundred days, the pot, Hype, the
// scarecrow and the hand of half the deck, on the mechanic contract (docs/yard/harness/X4-contract.md, HR-A's members
// included). Owned by the T4 unit "pen": the members' names and their wiring to the other units' files are the
// architect's; the unit fills each body and keeps the export.
//
// Its parts, by file: the press and the turn's rules (press.ts, fright.ts, hand.ts: unit "press"); its words, its
// statement of what a card grows with (words.ts, scales.ts: unit "words"); its port onto the fight, its data and check,
// its value (port.ts, data.ts, value.ts: this unit).

import type { CardFace, CardUid, EncSim, EnemyState, Json, Mechanic, MechRule } from "../../../../packages/core/src/index.ts";
import { caseDef, changeStacks, drawCards, faceOf, gainGold } from "../../../../packages/core/src/index.ts";
import { RILED, trophyId } from "../../content/keys.ts";
import { PLEASER } from "../dare/index.ts";
import type { Cell, DareState, Door, PenCardEv, PenRun, PenState, PenTuning, PressRules, TrophyKey } from "../types.ts";
import { DARE, PEN } from "../types.ts";
import { hidersIn, penCheck, penOps } from "./data.ts";
import { frighten, panicOf } from "./fright.ts";
import { handSize } from "./hand.ts";
import { burstPen, emptyPen, press, rattle, runners, scarecrow, shakeAll } from "./press.ts";
import { penPort, stacksOf } from "./port.ts";
import { penScales } from "./scales.ts";
import { PEN_TUNING, penTuning } from "./tuning.ts";
import { penValue } from "./value.ts";
import type { PenView } from "./words.ts";
import { doorName, numberWord, penCardOpText, penNarrate, penObserve, penTell, pressView } from "./words.ts";

/** The pen's fight state, as the contract hands it over. */
export const penOf = (s: Json): PenState => s as unknown as PenState;
/** The block, as the contract hands it over. */
export const blockOf = (r: Json): PenRun => r as unknown as PenRun;

/** Whether the run holds a trophy (7.3): the pack's relic of that key. */
export const hasTrophy = (es: Pick<EncSim, "run">, k: TrophyKey): boolean => es.run.relics.includes(trophyId(k));

/**
 * What the run's trophies change in the press and the rattle (types.ts `PressRules`), read at each call. Indoor Voice's
 * price is read from the cards played this turn: his last card is louder only on a turn he played one.
 */
export function pressRules(es: Pick<EncSim, "run" | "enc" | "game">): PressRules {
  const indoor = hasTrophy(es, "indoor");
  const louder = indoor && es.enc.turnState.played > 0 ? penTuning(es.game).indoorLast : 0;
  return { ceiling: hasTrophy(es, "ceiling"), padlock: hasTrophy(es, "padlock"), tallyStick: hasTrophy(es, "tally_stick"), louder, hushFirst: indoor && es.enc.turnState.played === 0 };
}

/** The things the fight writes as it starts: those on the board and every written wave's (progress's denominator). */
function writtenOf(es: EncSim): number {
  const c = caseDef(es.game.content, es.enc.caseId);
  return es.enc.enemies.length + c.waves.reduce((n, w) => n + w.enemies.length, 0);
}

/** A card is a quiet Block card at a tier: its face guards him and has no Loud number (2.2, promise 13). */
function quietBlock(face: CardFace | null): boolean {
  return face !== null && face.effect.some((o) => o.op === "block") && !penOps(face).some((o) => o.ev === "loud" && o.n !== 0);
}

/**
 * The opening (2.2, promise 13): the first hand holds a quiet Block card when the deck has one. If none is among the
 * cards the first turn draws, the first quiet Block card below them moves up to be the hand's last, and every card
 * between moves down one. Only the order of the draw pile changes (the contract's check holds it), and the pile below
 * the hand keeps the shuffle's order, so what the shuffle's event says is what is there (a swap left the hand's last
 * card deep in the pile, and Tier 0's fold read another pile than the fight's: test/game.test.ts, pen.test.ts).
 */
function openingBlock(es: EncSim, t: PenTuning): void {
  if (!t.firstHandBlock) return;
  const pile = es.enc.piles.unseen;
  const quiet = (i: number): boolean => quietBlock(faceOf(es.game, es.run, pile[i]!));
  const n = Math.min(pile.length, handSize(pile.length + es.enc.piles.discard.length, 1, es.game.content.tuning.draw, t));
  if (n === 0) return;
  for (let i = 0; i < n; i++) if (quiet(i)) return;
  for (let j = n; j < pile.length; j++) {
    if (!quiet(j)) continue;
    const [block] = pile.splice(j, 1);
    pile.splice(n - 1, 0, block!);
    return;
  }
}

/** Whether a thing on the board hides in this fight: by its own data or its case's list (data.ts `hidersIn`; 8). */
function hidesHere(es: EncSim, uid: number): boolean {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  return e !== undefined && hidersIn(es.game, es.enc.caseId).has(e.enemy);
}

/**
 * Crowd Pleaser (5): at the turn's start each dare still open frightens every loose thing by `PLEASER`, landed as the
 * pen's own scare so Fright past a nerve is panic (T5 r2, looker-rules finding 4). The dare's state is read, never
 * written (promise 18 runs the other way: the dare writes none of the pen's). Emits `cheered` (n the Fright).
 */
function crowdPleaser(es: EncSim, pen: PenState, t: PenTuning): void {
  if (!hasTrophy(es, "pleaser")) return;
  const open = (es.enc.mech?.[DARE] as Partial<DareState> | null | undefined)?.open?.length ?? 0;
  const n = PLEASER * open;
  const port = penPort(es, pen);
  const loose = port.things().filter((x) => !x.porter && !pen.inside.includes(x.uid));
  if (n <= 0 || loose.length === 0) return;
  port.emit("cheered", n);
  for (const x of loose) frighten(pen, port, x.uid, n, t);
}

/** A thing on the board, not behind the door: what Fright can reach (2.1). */
const looseOn = (es: EncSim, pen: PenState): EnemyState[] => es.enc.enemies.filter((e) => !pen.inside.includes(e.uid));

/** The loose thing nearest its nerve that has not reached it (Megaphone's other arm, draft-3). */
function nearest(es: EncSim, pen: PenState): number | null {
  let best: { uid: number; short: number } | null = null;
  for (const e of looseOn(es, pen)) {
    if (e.hp <= 0) continue;
    if (best === null || e.hp < best.short) best = { uid: e.uid, short: e.hp };
  }
  return best?.uid ?? null;
}

/**
 * A card's word to the pen (11.1; types.ts `PenCardEv`): what it does to the pen's state and the fight. The nerve it
 * takes is named as `card`'s work (LN115).
 */
function applyCard(es: EncSim, pen: PenState, ev: PenCardEv, n: number, target: number | null, card: CardUid): void {
  const t = penTuning(es.game);
  const port = penPort(es, pen, { src: "card", card, attack: false });
  // What a card puts into the pen is told once, with the new count, as Block is (T5 r2, S4), and a trophy that doubled
  // it by its name (T5 r4, S25).
  const put = (ev2: "barsUp" | "daysUp" | "potUp" | "hypeUp", by: number, trophy?: TrophyKey): void => port.emit(ev2, by, undefined, trophy);
  const isLoose = (uid: number): boolean => !pen.inside.includes(uid) && es.enc.enemies.some((e) => e.uid === uid);
  const scare = (uid: number, by: number): void => {
    if (by > 0 && isLoose(uid)) frighten(pen, port, uid, by, t);
  };
  const scareAll = (by: number): void => {
    for (const e of looseOn(es, pen)) scare(e.uid, by);
  };
  const someoneIn = pen.inside.length > 0 || t.days === "any-pen";

  // Megaphone (7.1, promise 15): with it down, each card he aims at a thing frightens it by his Hype as well, heard on
  // the card's first word to the pen (an aimed card's `aimed`). Under the fork's other arm, any card, at the thing
  // nearest its nerve (a card with no word to the pen is not heard).
  const first = pen.playedThisTurn !== es.enc.turnState.played + 1;
  pen.playedThisTurn = es.enc.turnState.played + 1;
  if (first && pen.megaphone && pen.hype > 0) {
    if (t.megaphone === "aimed" && ev === "aimed" && target !== null) scare(target, pen.hype);
    if (t.megaphone === "nearest") {
      const at = target ?? nearest(es, pen);
      if (at !== null) scare(at, pen.hype);
    }
  }

  switch (ev) {
    case "aimed": {
      // A hider is found by any card aimed at it (8, promise 14), and told (T5 r3, N6: its intent showed with no line).
      if (target !== null && hidesHere(es, target) && !pen.found.includes(target)) {
        pen.found.push(target);
        port.emit("found", 0, target);
      }
      return;
    }
    case "scare":
      if (target !== null) scare(target, n);
      return;
    case "loud": {
      // Indoor Voice (7.3): his first card each turn is quiet (its price, his last one louder, is the press's: press.ts).
      // Told as it hushes the card (T5 r3, N2: Hello, Everybody! printed nothing and frightened nothing).
      const hushed = hasTrophy(es, "indoor") && es.enc.turnState.played === 0;
      if (hushed && n > 0) port.emit("hushed", n);
      scareAll(hushed ? 0 : n);
      return;
    }
    case "bars":
      pen.bars += n;
      put("barsUp", n);
      return;
    case "days": {
      const by = someoneIn ? n : 0;
      pen.days += by;
      put("daysUp", by);
      return;
    }
    case "daysDouble": {
      const by = someoneIn ? pen.days : 0;
      pen.days += by;
      put("daysUp", by);
      return;
    }
    case "pot": {
      // The Biscuit Tin (7.3): the first prize each fight counts twice.
      const twice = n > 0 && hasTrophy(es, "biscuit") && !pen.spent.biscuit;
      if (twice) pen.spent.biscuit = true;
      pen.pot += twice ? 2 * n : n;
      put("potUp", twice ? 2 * n : n, twice ? "biscuit" : undefined);
      return;
    }
    case "potDouble": {
      const by = pen.pot;
      pen.pot += by;
      put("potUp", by);
      return;
    }
    case "hype": {
      // The Bullhorn (7.3): the first Hype each fight counts twice.
      const twice = n > 0 && hasTrophy(es, "bullhorn") && !pen.spent.bullhorn;
      if (twice) pen.spent.bullhorn = true;
      pen.hype += twice ? 2 * n : n;
      put("hypeUp", twice ? 2 * n : n, twice ? "bullhorn" : undefined);
      return;
    }
    case "still":
      pen.still = true;
      port.emit("still", 0);
      return;
    // Duck (LN153): what is past its nerve, loose or behind the door, calms back down to it; each is told with the push
    // it loses. A thing in the pen pushes less, so bars that were short of it may hold it.
    case "calm":
      for (const e of es.enc.enemies) {
        const by = panicOf(pen, e.uid);
        if (by <= 0) continue;
        delete pen.past[String(e.uid)];
        port.emit("calmed", by, e.uid);
      }
      return;
    case "megaphone":
      pen.megaphone = true;
      port.emit("megaphone", 0);
      return;
    case "chain":
      // Everybody Back In: the press reads it as things run in (press.ts).
      pen.chain = Math.max(pen.chain, n);
      port.emit("chain", pen.chain);
      return;
    case "barsByHype":
      pen.bars += n * pen.hype;
      put("barsUp", n * pen.hype);
      return;
    case "barsByHeld":
      pen.bars += n * pen.inside.length;
      put("barsUp", n * pen.inside.length);
      return;
    case "barsByKinds": {
      const by = n * new Set(pen.inside.map((uid) => es.enc.enemies.find((e) => e.uid === uid)?.enemy)).size;
      pen.bars += by;
      put("barsUp", by);
      return;
    }
    case "drawByHeld":
      drawCards(es, Math.min(n, pen.inside.length));
      return;
    case "frightByDays":
      scareAll(pen.days + n);
      return;
    case "frightByPot":
      if (target !== null) scare(target, n + pen.pot);
      return;
    case "frightByHype":
      if (target !== null) scare(target, n * pen.hype);
      return;
    case "frightByStatuses": {
      const e = es.enc.enemies.find((x) => x.uid === target);
      if (e !== undefined) scare(e.uid, n * Object.values(e.statuses).filter((v) => (v ?? 0) > 0).length);
      return;
    }
  }
}

/** The pen's rules, one entry a rule of section 2, as a player reads them. */
const RULES: readonly MechRule[] = [
  { id: "nerve", text: "A thing has nerve: how much Fright it takes before it runs. Nothing in a fight is killed." },
  { id: "shaken", text: "A thing at half its nerve or more is Shaken and hits a quarter softer, read as it acts." },
  { id: "panic", text: "Fright past a thing's nerve is panic: in the pen it pushes the bars with every point past, as long as it keeps that Fright." },
  { id: "class", text: "A thing's class says how hard it is to hold: its strain, what it pushes the bars with, and its rattle, the bars it takes each turn it is held. Safe rattles 1, Euclid 2, Keter 4." },
  { id: "hand", text: "Each turn he draws half his deck, the bigger half on odd turns, never fewer than five. A card that draws adds to this hand and takes nothing from the next." },
  { id: "loud", text: "No card costs anything to play. Each is Loud by its number: every loose thing takes that much Fright, its own target too. A card played stays out until the turn ends." },
  { id: "pen", text: "One pen stands open in the room. Its bars hold while they are at least what everything in it pushes with: its strain and its panic, less what it took of the prize." },
  { id: "run", text: "At the press every loose thing at its nerve runs into the pen. Then the pot is offered to the rest, nearest its nerve first: a thing it covers runs in and takes what it was short by." },
  { id: "hundred", text: "A door with a hundred days on it locks by itself and catches everything in the pen, whatever the bars." },
  // S21 (T5 r4, LN43): each burst costs more than the last, so a fight where no hand can hold the push ends.
  // T7 r4 (LN152 to LN156): a burst calms what it lets out to half its nerve, so it never runs straight back in.
  { id: "burst", text: "Bars short of the push burst the pen: the bars are gone, and everything in it is out and acts that turn harder. It falls back to half its nerve and loses its panic, so it must be frightened again before it runs back in. Each burst of a fight hits harder than the last: half again as hard at the first, twice as hard at the second, and half more at each after." },
  { id: "calm", text: "Duck calms everything past its nerve back down to it: its panic is gone, and in the pen it pushes with its strain alone." },
  { id: "door", text: "A shut door catches everything in a pen that holds as one cell, and a new pen stands with no bars; the days and the pot stay. A held door costs everything in it its next move." },
  { id: "rattle", text: "As the things' turn ends each held thing rattles the bars by its class, and a day is chalked on the door for each bar it takes. Days rise only by a held door, and by the Tally Stick as a door shuts." },
  // LN37 (1), settled in the rules (T5 r2): bars stand while the pen is open; two answers that took bars from an empty
  // pen were tried and cost the strong player more than the quiet deck (the plan's note).
  { id: "quiet", text: "Bars stand while the pen stays open, whoever is in it. A quiet card frightens nothing: a deck of quiet cards brings a thing to its nerve only by its few loud ones, and takes the room's hits every turn it waits." },
  { id: "scarecrow", text: "At each turn's start every loose thing takes one Fright for each thing in the pen." },
  { id: "found", text: "A hider's intent shows from the moment a card is aimed at it." },
  { id: "end", text: "The fight is won when the last thing is shut in. A held thing is not caught." },
  { id: "block", text: "A cell pays prize money by the square of its head count as the fight closes, and nothing else." },
];

/** Why the door cannot be shut at the coming press, or null: the pen bursts, or is short under the Ceiling. */
function unshut(v: PenView): string | null {
  if (v.short) return "the pen is short of its push, and under The One with the High Ceiling a short pen is never shut";
  if (v.bursts) return "the pen will burst at the press, whatever the door";
  return null;
}

/**
 * "End turn" typed alone (T5 r4, S29: it read "unknown command" while the menu offered one end): a payload the menu
 * never lists, taken while the menu offers one end and refused, with both named, while it offers two. The press plays it
 * as a hold, which is what the one end does: the menu offers the shut alone only where the door is shut or locks at the
 * press whatever is set (a thing's forced shut, the hundred days), and the press does that on a hold too.
 */
export const END = "end";

/** The door a payload sets: "shut", or held for anything else the menu lists, and for "end turn" alone. */
const doorOf = (payload: string): Door => (payload.trim().toLowerCase() === "shut" ? "shut" : "hold");

export const pen: Mechanic = {
  id: PEN,
  role: "defining",
  // The room is cleared only by catching (2.7).
  secondWay: false,
  // Its own state; things' health (Fright, through loseHp and healEnemy), their statuses (Shaken, Riled), their intents
  // (hesitate) and the defeated list (a shut door's batch, caged); the hand (drawByHeld) and the draw pile's order (init).
  writes: [PEN, "enemies", "statuses", "intents", "defeated", "hand"],
  tuning: PEN_TUNING as unknown as Json as Readonly<Record<string, Json>>,
  rules: RULES,
  check: penCheck,
  atZero: "stays",
  init: (es) => {
    openingBlock(es, penTuning(es.game));
    return emptyPen(writtenOf(es)) as unknown as Json;
  },
  run: {
    init: () => ({ cells: [] }) satisfies PenRun,
    // 10.2, promise 19: the fight's cells go to the block, and each pays the square of its head count (twice under
    // Mixed Bag for a cell of two kinds or more). Nothing reads the days on a door or the turns the fight took.
    close: (es, s, r) => {
      const cells: readonly Cell[] = s === null ? [] : penOf(s).cells;
      const mixed = hasTrophy(es, "mixed_bag");
      const doubled = mixed ? cells.filter((c) => new Set(c.kinds).size >= 2).length : 0;
      const pay = cells.reduce((sum, c) => sum + c.heads * c.heads * (mixed && new Set(c.kinds).size >= 2 ? 2 : 1), 0);
      // Mixed Bag names itself before the gold it doubled (T5 r4, S25: a trophy that changes a number says so).
      if (doubled > 0 && s !== null) penPort(es, penOf(s)).emit("paid", pay, undefined, "mixed_bag");
      if (pay > 0) gainGold(es, pay);
      return { cells: [...blockOf(r).cells, ...cells] } satisfies PenRun;
    },
    carried: (game, r) => {
      const cells = blockOf(r).cells;
      if (cells.length === 0) return null;
      const hundred = cells.filter((c) => c.days >= penTuning(game).hundred).length;
      return `${cells.length} ${cells.length === 1 ? "cell" : "cells"}${hundred === 0 ? "" : `, ${numberWord(hundred)} at a hundred days`}`;
    },
  },
  hooks: {
    // 2.5 and 2.6: a burst's harder hit lasted the things' turn; the rattle and its days (it runs as the things' turn
    // ends); the scarecrow; Shaken set by each thing's Fright; Indoor Voice's count back to 0.
    turnStart: (es, s) => {
      const p = penOf(s);
      const t = penTuning(es.game);
      const port = penPort(es, p);
      for (const uid of p.riled) {
        const e = es.enc.enemies.find((x) => x.uid === uid);
        const n = e === undefined ? 0 : stacksOf(e, RILED);
        if (e !== undefined && n > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, RILED, -n);
      }
      p.riled = [];
      crowdPleaser(es, p, t);
      rattle(p, port, t, pressRules(es));
      scarecrow(p, port, t);
      shakeAll(p, port, t);
      p.playedThisTurn = 0;
    },
    // 2.4: the press on the door the payload sets; it sets Shaken again last, before the things act (promise 10).
    turnEnd: (es, s, end) => void press(penOf(s), doorOf(end.payload), penPort(es, penOf(s)), penTuning(es.game), pressRules(es)),
  },
  cardOp: {
    apply: (es, s, ev, n, at) => applyCard(es, penOf(s), ev as PenCardEv, n, at.target, at.card),
    text: penCardOpText,
  },
  enemyOp: {
    apply: (es, s, ev, n, by) => {
      const p = penOf(s);
      // After You opens the pen: a burst of what is in it. An empty pen lets no one out, and its bars stand.
      if (ev === "open") {
        if (p.inside.length > 0) burstPen(p, penPort(es, p), penTuning(es.game));
      }
      // Cut the Bars is told as the bars come down (T5 r1, F9: "the pen went from 16 to 12 bars" with no line for 2).
      else if (ev === "cut") {
        const took = Math.min(p.bars, Math.max(0, n));
        p.bars -= took;
        if (took > 0) penPort(es, p).emit("cut", took, by ?? undefined);
      }
      // The Hall Monitor's Shut the Door is told as it is said (T5 r2, L5: only Cut the Bars had a line).
      else if (ev === "shut") {
        p.forcedShut = true;
        penPort(es, p).emit("forced", 0, by ?? undefined);
      }
      else throw new Error(`a thing says ${ev} to the pen, which knows open, cut and shut`);
    },
    // The Hall Monitor's shut says when it acts and on whom, before the press it acts at (T5 r4, M6: "shuts the door"
    // said nothing of what a shut door does, nor that it comes at the next press).
    text: (ev, n) => (ev === "open" ? "opens the pen" : ev === "cut" ? `takes ${n === 1 ? "a bar" : `${n} bars`} down` : ev === "shut" ? "shuts the door as your next turn ends, catching whatever is in the pen" : ev),
  },
  endTurn: {
    none: () => "hold",
    // 2.4: held always; shut while anyone is in the pen or will run in at this press. When a thing has shut the door
    // for this press (the Hall Monitor), holding it is no choice: the control offers the shut alone, so it says what the
    // press does (LN24). Under The One with the High Ceiling a pen short at the press cannot be shut, so only the hold
    // is offered (T5 r1, F4: the shut was offered and the press made it a hold).
    // A pen the press will burst is not offered a shut either: the burst comes whatever the door (T5 r2, L4: shut was
    // offered on a pen the forecast said bursts, and did what hold does). A shut the menu leaves out is refused in the
    // pen's words, typed or not (S7: a typed shut on an empty or short pen was taken, and played as a hold).
    // A door that locks by itself at the press catches what is in the pen whatever is set, so the shut alone is offered,
    // as at a forced shut (T5 r4, S23: "hold the door" was offered and locked it).
    menu: (es) => {
      const p = penOf(es.enc.mech?.[PEN] ?? null);
      if (p === null || (p.inside.length === 0 && runners(p, penPort(es, p).things(), penTuning(es.game)).length === 0)) return ["hold"];
      const v = pressView(es, p);
      if (unshut(v) !== null) return ["hold"];
      return p.forcedShut || v.locks ? ["shut"] : ["hold", "shut"];
    },
    problem: (es, payload) => {
      if (payload === END) {
        const menu = pen.endTurn!.menu(es);
        return menu.length === 1 ? null : `the turn can end two ways now: type ${menu.map((d) => `"${doorName(doorOf(d), 0)}"`).join(" or ")}`;
      }
      if (payload !== "hold" && payload !== "shut") return `the door is held or shut, not "${payload}"`;
      if (payload === "hold" || pen.endTurn!.menu(es).includes(payload)) return null;
      const p = penOf(es.enc.mech?.[PEN] ?? null);
      return p === null || p.inside.length + runners(p, penPort(es, p).things(), penTuning(es.game)).length === 0 ? "the door cannot be shut: nothing is in the pen or runs in at the press" : `the door cannot be shut: ${unshut(pressView(es, p)) ?? "the pen will not hold"}`;
    },
    // The name has no fight to read a head count from (ask T4-door-heads): the door alone.
    name: (payload) => (payload === END ? "End turn" : doorName(doorOf(payload), 0)),
    cards: () => [],
    read: (typed) => {
      const t = typed.trim().toLowerCase();
      if (/^end( turn)?[.!]?$/.test(t)) return END;
      const w = t.replace(/^end turn:?\s*/, "");
      if (/^shut\b/.test(w)) return "shut";
      if (/^hold\b/.test(w)) return "hold";
      return null;
    },
    search: { seeds: (es) => pen.endTurn!.menu(es) },
  },
  // 2.2, promise 22: half his deck by count, from the two piles' sizes (his hand is empty as the turn starts).
  draw: (es, _s, chassis) => {
    const piles = es.enc.piles;
    return handSize(piles.unseen.length + piles.discard.length + piles.window.length, es.enc.turn, chassis, penTuning(es.game));
  },
  // Rule 71 as the pen keeps it: a card aims at any thing not behind the door, one at its nerve too, so a scare runs on
  // into panic and Room for One More's bars are there when they matter (T5 r2, finding L1: at 0 health a loose thing
  // left every aimed card dead in hand, with "none can be aimed at now").
  aimable: (_es, s, enemy) => !penOf(s).inside.includes(enemy),
  // 8, promise 14: a hider no card has been aimed at.
  intentHidden: (es, s, enemy) => {
    if (penTuning(es.game).hidden === "none") return false;
    const e = es.enc.enemies.find((x) => x.uid === enemy);
    return e !== undefined && hidesHere(es, enemy) && !penOf(s).found.includes(enemy);
  },
  // Things caught over the things the fight writes; a burst takes back no catch, so it never falls (promise 20).
  progress: (es, s) => {
    const p = penOf(s);
    const caught = p.cells.reduce((n, c) => n + c.heads, 0);
    return p.written <= 0 ? (es.enc.enemies.length === 0 ? 1 : 0) : Math.min(1, caught / p.written);
  },
  value: (es, s) => penValue(es, penOf(s)),
  scales: penScales,
  observe: (es, s) => penObserve(es, penOf(s)),
  narrate: penNarrate,
  tell: penTell,
};
