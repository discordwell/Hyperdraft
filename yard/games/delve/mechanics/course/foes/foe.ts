// The contract of a foe's own question (2026-12-22, the foes' round: "a rule for each thing, not more health"). A foe
// is one file here, `foes/<key>.ts`, that fills in the hooks it needs; foes/index.ts holds the table and asks them, and
// nothing in the Work, the course or the row names a foe.
//
// One path: what a foe does is done once, in its hook, and said once, with `x.sign`. The page's marks before Work are
// those same signs, heard on the copy of the turn the forecast plays (forecast.ts `preview`, `foesTurn`), so a mark
// cannot say another thing than the fight does.
//
// What a foe leaves on the course for good (a stone) is the course's, not the foe's: `FoeState` goes when it falls.

import type { EncSim, FallenFoe, FoeAttack } from "../../../../../packages/core/src/index.ts";
import type { AtBlock, Built, CourseCardData, CourseState, Dealt, FoeHit, FoeRef, FoeSign, FoeState, HitFlag, LaidAt, OnBlocks, Tallied } from "../../types.ts";

/** Whether the foe that left the board last left it felled by nobody: it ran, or dropped down a hole. */
export const ranOff = (es: EncSim): boolean => es.enc.defeated.at(-1)?.left === true;

/** What every hook of a foe is given. */
export type FoeCtx = {
  readonly es: EncSim;
  readonly c: CourseState;
  readonly foe: FoeRef;
  /** Its own state in the fight, which it alone writes; the page reads all of it but `own`. */
  readonly me: FoeState;
  readonly hard: boolean;
  /** The move it makes in the foes' turn to come, by name; null when it makes none (it has lost it, or came in this turn). True in the dark too: a mark on Wren's own things is never hidden. As it falls, the one it was to make. */
  readonly move: string | null;
  /** The move its order chose for that turn, by name, whatever move it shows. */
  readonly order: string;
  /** The foes of its own kind that stand before it in the line: 0 for the first of them. */
  readonly nth: number;
  /** Whether the fight's own list set it (one of its first foes or of a wave), not a call or the noise. */
  readonly written: boolean;
  /** A card's course data, by the card's id. */
  readonly data: (card: string) => CourseCardData;
  /** The blocks a card may be laid on now with nothing standing there, left to right. */
  readonly open: () => readonly number[];
  /** Says what it does to something of Wren's, as it does it: the line in the log and the mark on the page. */
  readonly sign: (kind: FoeSign["kind"], on: FoeSign["on"], n?: number, /** The thing of hers that brings it about, by its uid. */ by?: number, /** Of the King's number, and the health an ore of The Geode's takes. */ gold?: Pick<FoeSign, "off" | "whole">) => void;
  /** Says that another foe steps onto a block of hers, and for which card of hers. */
  readonly steps: (who: FoeRef, block: number, by?: number) => void;
  /** What its blow beside its move (`Foe.beside`) lands for on her now, her keepsakes and its statuses in it, before her Guard; 0 for a foe with none. */
  readonly beside: () => number;
  /** Strikes that blow at Wren, dealt as a move's hit is, and says so first by its own sign with that number. One it makes as it falls has none of its statuses. `amount`: one its rule sizes as it strikes, past her walls. */
  readonly strike: (sign: FoeSign["kind"], on: FoeSign["on"], amount?: number) => void;
  /** One hit of its move at Wren, `amount` as `first` gives it, that none of her walls meets; her Guard does. `most`: what is left of it, where something took the rest already. */
  readonly strikeOver: (amount: number, most?: number) => void;
  /** One hit at Wren that comes through the ground, dealt as a move's hit is: neither her walls nor her Guard meet it. `most`: what is left of it for her, where something held the rest. */
  readonly strikeUp: (amount: number, most?: number) => void;
  /** The first hit of the move it shows, as the move says it and before its statuses; null for a move that hits nothing. */
  readonly first: () => number | null;
  /** What a blow of `amount` at Wren is with its statuses in it, before her Guard; without an amount, all the hits of the move it shows. */
  readonly lands: (amount?: number) => number;
  /** What another move of its own would land for, all its hits together, with `more` on each. */
  readonly wouldLand: (move: string, more: number) => number;
  /** What a hit of hers of `amount` comes to on it, with her keepsakes, her Rise and its statuses in it, its Guard still to meet. */
  readonly meets: (amount: number) => number;
  /** Its Rise now. */
  readonly rise: number;
  /** The dark has drawn in on the fight, as this turn started (rule noise.draws-in). */
  readonly drawn: boolean;
  /** The Rise the dark has given it since, its steps together; 0 where it has not drawn in. */
  readonly darkRise: number;
  /** Changes the move it shows, by name. */
  readonly show: (move: string) => void;
  /** Makes a move now, in her Work, the one it shows or the one named (`struckInWork`); the walls of `unmet`, by their uids, do not meet its hits. */
  readonly make: (move?: string, unmet?: readonly number[]) => void;
  /** Throws down a thing of hers on the course, standing or flat: it leaves its block for the discard pile, and says so, by its own sign where it has one. */
  readonly throwDown: (uid: number, as?: "throws" | "gnaws") => void;
  /** Pushes a thing of hers one block right, and off the end throws it down; one that rolls (Runaway Cart) has gone one block more, and off the end hits every foe. */
  readonly pushes: (uid: number) => void;
  /** Brings the blow of the move it shows, or one hit of `amount`, down on one wall of hers and nothing else, wherever it stands: a hit as any other, but what passes that wall is lost. */
  readonly strikeWall: (uid: number, amount?: number) => void;
  /** It falls now, whatever health it has left. */
  readonly fall: () => void;
  /** It loses `n` health to a card of hers that made no hit of it: no Guard meets it, and no status is in it. */
  readonly wounds: (n: number, card: number) => void;
  /** As it falls it goes over onto another foe, and says so: one hit of all the health it came in with, no status in it, the other's Guard first. */
  readonly topple: (onto: FoeRef) => void;
  /** One hit on itself, and if it still stands one on Wren. Both are the numbers given, whatever statuses anybody has; hers meets her Guard, then her walls, by its `flags` as a move's. */
  readonly blast: (it: number, her: number, flags?: readonly string[]) => void;
  /** Leaves a stone on a block where nothing of hers stands and no foe holds, and says so; false where it cannot. */
  readonly stone: (block: number) => boolean;
};

/** How many of the notches of a health bar in `parts` its health is at or under. */
export const notchesBehind = (hp: number, maxHp: number, parts: number): number => Array.from({ length: parts - 1 }, (_, i) => i + 1).filter((i) => hp * parts <= maxHp * i).length;

/** Whether a foe with a move to make has fallen to her Work: not to what strikes back or bites in the foes' turn. The one time a last act is due (`Foe.falls`). */
export const inHerWork = (x: FoeCtx): boolean => x.es.enc.phase === "player" && x.move !== null;

/** A move made in her Work: its name, what each of its hits came to, its statuses in it, and how many there were. */
export type Struck = { readonly turn: number; readonly move: string; readonly amount: number; readonly times: number };
/**
 * What it struck for in her Work this turn (`FoeCtx.make`), undefined where it has not. Its head goes on saying that number
 * (2026-12-24: blinded by a card right of the block where it had bitten for 16, the Hound said 10).
 */
export const struckInWork = ({ me, es }: FoeCtx): Struck | undefined => {
  const last = me.own?.["inWork"] as Struck | undefined;
  return last?.turn === es.enc.turn ? last : undefined;
};

/** A Work that has ended, as `counted` reads it. */
export type WorkDone = {
  /** The cards laid this Work with their blocks, left to right, and whether each dug ore. */
  readonly laid: readonly { readonly uid: number; readonly at: number; readonly width: number; readonly dug: boolean }[];
  /** This Work's noise as the rim shows it: ore dug and rings, less what was muffled or hushed; never below 0. */
  readonly noise: number;
  /** The last card or thing of hers that made some of it, on its block (-1 beside the course); undefined where none did. */
  readonly loud: { readonly card: number; readonly block: number } | undefined;
  /** Everything the Work took from a foe, card by card, in order. */
  readonly tally: readonly Tallied[];
};

/**
 * A foe's hooks, in the turn's order. `starts`, `before`, `fired`, `passed`, `counted`, `acts` and `after` belong to its move: they are not
 * asked while it has none (`FoeCtx.move` null). One that came in this turn, by the noise as the turn started or in the
 * Work, has none in that Work or in the foes' turn after it (core rule 54). The rest are what it is, and are asked always.
 */
export type Foe = {
  /** Its question in a line or two with its number, word for word as the design has it: in the text game and on its wiki page, and on its hover where that has no `brief`. */
  readonly says: (hard: boolean, /** Its own number this turn (`FoeState.n`), or what its blow beside its move lands for (`beside`), in a fight; none on its wiki page. */ n?: number, /** The block it is at (`FoeState.at`), from 0, in a fight. */ at?: number, /** All it has, in a fight. */ me?: FoeState) => string;
  /**
   * A blow of its own beside its move: what it strikes for, Regular and Hard, and its words, as a move's (types.ts
   * HitFlag). It is a hit of a foe's like any other, so the keepsakes that take from a foe's hit take from this
   * one too (2026-12-24, as asked). In a fight its question has what it lands for now as its number.
   */
  readonly beside?: { readonly n: readonly [number, number]; readonly flags: readonly HitFlag[] };
  /** Its own number (`FoeState.n`) is what a hit of its move strikes for, so its question and the page have it as it lands on Wren, her keepsakes and its Rise in it, as the page's signs do. */
  readonly strikesFor?: true;
  /** The same in one sentence, on its hover (as asked, 2026-12-23: "one sentence for what he does next, one for his own rule"); the rest is on its wiki page. Absent where `says` is one sentence. */
  readonly brief?: Foe["says"];
  /** Of a question asked in one fight in place of a kind's own (types.ts `CourseCaseData.asks`): whoever of the kind is there asks it, one the noise brings too. Absent: the fight's own foes alone. */
  readonly wholeKind?: true;
  /** The rest of its rule, for its wiki page: what counts and what does not. */
  readonly more?: readonly string[];
  /**
   * The move its rule puts in the place of its order's, by name, and when, in a sentence of its own (core `FoePut`): its
   * wiki page says it with its order, and the wiki's check holds it in play against wiki/readings.ts.
   */
  readonly puts?: { readonly move: string; readonly says: string };
  /** Her Work changes the move it shows (`FoeCtx.show`), so the page has over its head the one the row as laid will bring. */
  readonly turns?: true;
  /** Its moves show in the dark too, all of them, those named, or while what it has on the course says so: each is a mark on her own things, or counts what was hers. A move that is none of its order's (content `asides`) shows without this. */
  readonly seen?: true | readonly string[] | ((me: FoeState) => boolean);
  /** What it has of hers now, or does once the dark has `drawn` in, in a line on its hover after its question; null with nothing. */
  readonly has?: (me: FoeState, thing: (uid: number) => string, drawn: boolean) => string | null;
  /** It comes in: as the fight opens, with a wave, by a call, or got up again. */
  readonly enters?: (x: FoeCtx) => void;
  /** Wren's turn starts, before she draws: the course is as long as it will be and nothing is laid yet. */
  readonly readies?: (x: FoeCtx) => void;
  /** Blocks no card may be laid on now. */
  readonly shuts?: (me: FoeState, len: number) => readonly number[];
  /** The blocks, first and last, where nothing of hers does anything but dig while it stands: no hit, Guard, wall or light, and no count of what stands there. */
  readonly covers?: (me: FoeState) => readonly [number, number] | null;
  /** The line as a hit from blocks `from` to `to` finds it, front to back; `who` is the end the hit looks from. -1 beside the course. A hit on every foe asks nothing. */
  readonly line?: (x: FoeCtx, line: readonly FoeRef[], who: "front" | "farthest", from: number, to: number) => readonly FoeRef[];
  /** It lies along the course in pieces: those a hit from blocks `from` to `to` strikes, each with the whole hit; with `every`, a hit on every foe. -1 beside the course. */
  readonly pieces?: (x: FoeCtx, from: number, to: number, every: boolean) => readonly number[];
  /** The Work starts, with the row as she laid it: nothing has fired. */
  readonly starts?: (x: FoeCtx, laid: readonly LaidAt[]) => void;
  /** The Work comes to a block, before it fires, an empty one too. */
  readonly before?: (x: FoeCtx, at: AtBlock) => void;
  /** A card or thing of hers on the course is about to hit a foe, or to dig, in the Work. */
  readonly swings?: (x: FoeCtx, at: OnBlocks) => void;
  /** The Work has lit a light of hers on a block. */
  readonly lights?: (x: FoeCtx, at: OnBlocks) => void;
  /** A card or thing of hers has dug `n` ore out of the seam. */
  readonly dug?: (x: FoeCtx, at: OnBlocks, n: number) => void;
  /** What she is spared as a card of hers breaks a stone it laid: what it would have struck for from there. */
  readonly spares?: (x: FoeCtx) => number;
  /** It stops a hit on any foe, itself or another (true). A stopped hit does nothing at all. */
  readonly stops?: (x: FoeCtx, hit: FoeHit) => boolean;
  /** How much of a hit on it gets in: `hit.amount` for all of it, 0 to stop it. A stopped hit does nothing at all. */
  readonly lets?: (x: FoeCtx, hit: FoeHit) => number;
  /** How much gets in of what takes health from it and is no hit of hers: all its Cracks at once, or one who falls on it. Absent: all of it. */
  readonly loses?: (x: FoeCtx, n: number) => number;
  /** The most a hit on it may land for, its Guard's part and its statuses in it. What it cuts off is lost; a hit cut to 0 is stopped. Absent: no most. */
  readonly most?: (x: FoeCtx, hit: FoeHit) => number;
  /** A hit has landed on it and it still stands; the Work's tally so far has it in. */
  readonly landed?: (x: FoeCtx, hit: FoeHit, dealt: Dealt, tally: readonly Tallied[]) => void;
  /** A laid card has fired for the last time this Work. */
  readonly fired?: (x: FoeCtx, at: AtBlock) => void;
  /** The Work is done with a block, an empty one too: whatever was to activate there has. */
  readonly passed?: (x: FoeCtx, block: number) => void;
  /** The Work has ended, before the noise is heard and the hand goes. */
  readonly counted?: (x: FoeCtx, done: WorkDone) => void;
  /** The Work has ended, as in `counted`, whatever move it has. */
  readonly ends?: (x: FoeCtx, done: WorkDone) => void;
  /** The move it shows for its next turn, by name, given the one its order chose. */
  readonly shows?: (x: FoeCtx, picked: string) => string;
  /** Its move's attack as it lands now: the number on its head, read from what `counted` wrote; null as the move says it. Rise and the rest come after. */
  readonly blow?: (x: FoeCtx, as: FoeAttack) => { readonly amount: number; readonly times: number } | null;
  /** The blow of its move goes past walls by its own rule now, so no part of it comes from behind her (course/behind.ts). */
  readonly past?: (x: FoeCtx) => boolean;
  /** The blow of its move goes past every wall by its own rule now, whatever its move says: it carries the word of one that reaches past them. */
  readonly over?: (x: FoeCtx) => boolean;
  /** The walls of hers that do not meet a blow of its now, by their uids. */
  readonly unmet?: (x: FoeCtx) => readonly number[];
  /** The light of hers it is to put out as its turn comes, before its blow: that lands in the light there is then (2026-12-24). */
  readonly snuffs?: (x: FoeCtx) => Built | undefined;
  /** Its turn has come: its question before its move, or in place of it (true). */
  readonly acts?: (x: FoeCtx) => boolean | void;
  /** Its move is made and it stands. */
  readonly after?: (x: FoeCtx) => void;
  /** It has fallen, by any cause. It is off the board already. A blow it makes here asks how the row was laid, and never that she should not have hit it (the owner, 2026-12-22: "Never punish attacking"). */
  readonly falls?: (x: FoeCtx) => void;
  /** Its snap (content `snaps`) goes past any wall, and is a mark on the card that draws it. Absent: it snaps only while no wall stands. */
  readonly snapsPast?: true;
  /** Another foe has fallen while it stands. */
  readonly sees?: (x: FoeCtx, fallen: FallenFoe) => void;
  // What only its own state knows and the test player has to (value.ts `foesHold`), as numbers of its rule, never prices.
  /** The full health of every foe it can still get up, standing or lying. */
  readonly raises?: (x: FoeCtx) => number;
  /** How much of the health it has left is as good as gone by its own rule. */
  readonly spent?: (x: FoeCtx) => number;
  /** What it strikes for a turn by what it holds, on average over its order, before her Guard. */
  readonly blows?: (x: FoeCtx) => number;
  /** What it strikes for in its next turn alone by what it holds now, before her Guard. */
  readonly owes?: (x: FoeCtx) => number;
  /** The Works a thing of hers on the course has, the next one with them, before this foe has it down, as things stand; Infinity where it leaves it alone. */
  readonly works?: (x: FoeCtx, thing: Built) => number;
};
