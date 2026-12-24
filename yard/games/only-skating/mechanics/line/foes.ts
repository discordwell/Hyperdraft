// The parties on the line (synthesis 2.12, 2.13, 4.3; promises 39, 42): each foe's word to the line (`LineFoeEv`), its
// hit words (`HitFlag`), the Forewarned's hidden intent, and what the foes need of the game. Unit `line-foes` (T4 round
// 4, 2026-12-20). Round 2's table is refit to a line that is never lost (LN501): no word of a foe bails the line.
//
// As built:
// - A line rides in their turn when she ended her turn on a ride with a card in the line (`riding`). Polish, the net,
//   the fee and the cue act only on a riding line. An empty line that stays on is no riding line.
// - Polish takes the last trick (a card that prints a symbol) off a riding line: its points, and its print at its tier
//   off the bar (each kind no lower than 0). A plain card is no trick and stays. Under Four Under nothing comes off.
// - The net takes 1 Grip off a riding line of `n` points or more. It is no bail (round 2's net lost the line).
// - The rope and the whistle are for her next turn, and end with it (payload.ts `lineTurnEnd`). The grab lasts while
//   its grabber stands (11.4): she cannot ride with a card in the line, and she lands on him (payload.ts).
// - The Teeming eat the spot's bonus by a move their intent shows (LN651): `eat` here, never a count of turns.
// - A Wright's seize puts the trick nearest the top of her discard pile on the exhausted pile until he falls; it comes
//   back to her discard pile at her next turn's start.
// - Penance is its own hit, `n` for each trick she played in the turn just ended (`tricksThisTurn`); the screen shows
//   the count beside the intent (LineView `tricksThisTurn`; ask T7-penance-sum).
// - The cue, the Lantern Men and the Oathless make a hit harder through a `hitBonus` status of their own
//   (`FOE_STATUSES`), since a module's step before Block may take from a hit and never add to it. The Lantern Men's and
//   the Oathless's size is set at her turn's start from the gods' state, so the number the intent shows is what lands
//   that turn (a debt opened or let go in her turn shows from her next). The cue's is put on as she rides, for the
//   Mummers whose move that turn is a cue, and taken off at her next turn's start.
// - Loot takes as much coin as a hit passes her Block. It is read in the line's step before Block (`foesBeforeBlock`).
// - The Huntsman's aim is a turn's question: hurt him enough before he strikes and the move is lost (`breakAims`, as her
//   turn ends). A line held over his net and landed on the knife's turn answers it, and so does Block.

import type { Amount, CardUid, EncSim, EnemyState, EnemyUid, Game, HitAnswer, IncomingHit, MechFault, StatusDef, StatusTable } from "../../../../packages/core/src/index.ts";
import { actionDef, changeStacks, dealHit, defOf, emitMech, enemyDef, evalAmount, gainGold, hesitate, loseForRun, loseHp, loseTier, momentOf, removable, statusKit, statusTableOf, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import type { PartyId } from "../../bible/story.ts";
import { debtTuning } from "../debt/tuning.ts";
import { blessingsHeld, debtsOwed } from "../state.ts";
import type { Bar, HitFlag, Kind, LineCard, LineFoeEv, LineState } from "../types.ts";
import { HIT_FLAGS, KINDS, LINE, LINE_FOE_EVS } from "../types.ts";
import { cardName } from "./card-name.ts";
import { ofTheCall } from "./crowd.ts";
import { cardLineOf, foeLineOf, symbolsAt } from "./data.ts";
import { loseHealth } from "./effects.ts";
import { collect } from "./park.ts";
import { KIND_WORD } from "./say.ts";
import { holdsMark } from "./spot-verbs.ts";

// ---- the foes' statuses ------------------------------------------------------------------------------------------------

/** The foes' statuses the line puts on, by id. Each is a `hitBonus`: the stacks are what a hit of that foe adds. */
export const FOE_STATUS = { lantern: "lantern", oath: "oath", cue: "cue", yanked: "yanked", upLate: "up_late", interest: "interest" } as const;
export type FoeStatus = (typeof FOE_STATUS)[keyof typeof FOE_STATUS];

/** The Lantern Men: 2 harder a hit for each blessing she holds (synthesis 2.12). */
export const LANTERN_PER = 2;
/** The Oathless: 3 harder a hit for each debt she owes (synthesis 2.12). */
export const OATH_PER = 3;

/** The statuses a game whose foes say the line's words states in its table (the pack's, the fixture's). */
export const FOE_STATUSES: StatusTable = [
  { id: FOE_STATUS.lantern, behaviour: "hitBonus", ticks: "never", name: "Lanterns", note: `Each of its hits deals ${LANTERN_PER} more for each blessing you hold.` },
  { id: FOE_STATUS.oath, behaviour: "hitBonus", ticks: "never", name: "Sworn", note: `Each of its hits deals ${OATH_PER} more for each debt you owe.` },
  { id: FOE_STATUS.cue, behaviour: "hitBonus", ticks: "never", name: "On Cue", note: "Its hit this turn is doubled: your line is riding." },
  // A foe she has disarmed (Disarm): halved until the line takes it off as her next turn starts. The share is the tuning's (`shakenBps`).
  // Bedtime's count (habits.ts `upLate`).
  { id: FOE_STATUS.upLate, behaviour: "hitBonus", ticks: "never", name: "Up Late", note: "Its hits are harder by this for the turns you have ridden on. Land on it and it goes." },
  // The Receiver's (park.ts).
  { id: FOE_STATUS.interest, behaviour: "hitBonus", ticks: "never", name: "Interest", note: "Its hits are harder by this. It goes up every turn, and by half the Block it wears." },
  { id: FOE_STATUS.yanked, behaviour: "dealsLess", ticks: "never", name: "Disarmed", note: "Its hits deal half until your next turn." },
];

// ---- who says what ---------------------------------------------------------------------------------------------------------

/**
 * The parties each word and hit word belongs to (2.12): a foe of another party saying it is a fault of the content.
 * The Lantern Men are not yet a party of the story (ask T3-page-adds), so `lantern` names none and is not checked.
 */
const SAID_BY: Readonly<Partial<Record<LineFoeEv | HitFlag, readonly PartyId[]>>> = {
  polish: ["keepers"],
  pocket: ["collectors"],
  rope: ["keepers"],
  sand: ["keepers"],
  grab: ["brutes"],
  whistle: ["officers"],
  net: ["hunter"],
  fee: ["privateers"],
  eat: ["swarm"],
  seize: ["priests"],
  penance: ["nuns"],
  mark: ["debtors"],
  heckle: ["troupe"],
  frame: ["keepers"],
  aim: ["hunter"],
  cue: ["troupe"],
  loot: ["conscripts", "privateers"],
  oath: ["turncoats"],
  collect: ["collectors", "keepers"],
  lift: ["privateers", "troupe"],
  "due-spin": ["collectors"],
  "due-grind": ["collectors"],
  "due-hands": ["collectors"],
  "due-flip": ["collectors"],
};

/** The party whose intents a riding line cannot read (2.13, promise 42: the Forewarned). */
const HIDDEN_PARTY: PartyId = "seers";

// ---- the line's events for what a foe did to it -----------------------------------------------------------------------------

/** Each worded where it is emitted (the narration's line). */
export const FOE_EV = {
  /** Polish took tricks off a riding line; n: tricks taken. */
  polished: "polished",
  /** Roped: no grinds next turn; n: 1. */
  roped: "roped",
  /** Grabbed; n: the grabber's uid. */
  grabbed: "grabbed",
  /** She rode on out of a grab; n: the Grip it took, 0 where she fell instead. */
  torn: "torn",
  /** Whistled: no riding next turn; n: 1. */
  whistled: "whistled",
  /** The net took a Grip; n: Grip left. */
  netted: "netted",
  /** The spot's bonus eaten; n: 1. */
  eaten: "eaten",
  /** Sand on her next landing; n: what it takes now. */
  sanded: "sanded",
  /** The Bought's mark on her next landing; n: 1. */
  marked: "marked",
  /** Heckled: a trick like the last one scores nothing next turn; n: 1. */
  heckled: "heckled",
  /** The first trick of her next turn scores nothing; n: 1. */
  hushed: "hushed",
  /** A trick of the line went into a frame; n: its card's uid. */
  framed: "framed",
  /** A fee or loot took coin; n: coin taken. */
  paid: "paid",
  /** A trick seized; n: its card's uid. */
  seized: "seized",
  /** A fallen foe let go of what it held; n: tricks back to the discard pile. */
  freed: "freed",
  /** Lost Property ate a card out of her hand; n: its uid. */
  ate: "ate",
  /** A foe she felled got back up; n: the health it has. */
  gotUp: "gotUp",
  /** A foe she felled would have got back up, and the landing keeps it down; n: the kinds of trick that takes. */
  staysDown: "staysDown",
  /** A foe's aim broken: it loses its move; n: the health she took. */
  aimBroken: "aimBroken",
  /** Whoever is against the kind of trick she has just played (`about.foe`) hits her for it; n: the hit, before her Block. */
  against: "against",
  /** The Receiver keeps the cards of the landing that put it down; n: how many. */
  kept: "kept",
  /** It hits her with them, and with those in her hand, one after another (`Thrown`); n: the health they take together. */
  thrown: "thrown",
  /** One of them threw a trick of hers out of the deck for good, or its Fix (`about.card`); n: 1. */
  tossed: "tossed",
  unfixed: "unfixed",
  /** A foe took cards of her next draw; n: how many. */
  lifted: "lifted",
  /** A foe took the Block she had left; n: how much. */
  collected: "collected",
} as const;

const isFoeEv = (ev: string): ev is LineFoeEv => (LINE_FOE_EVS as readonly string[]).includes(ev);
const isHitFlag = (flag: string): flag is HitFlag => (HIT_FLAGS as readonly string[]).includes(flag);

const tricks = (n: number): string => (n === 1 ? "trick" : `${n} tricks`);

/** Whether her line rides through their turn: she ended her turn on a ride with a card in the line. */
export const riding = (s: LineState): boolean => s.rode && s.cards.length > 0;

/** The points the line holds. */
const linePoints = (s: LineState): number => s.trickPoints + s.plainPoints;

// ---- the words to the line -------------------------------------------------------------------------------------------------

export const lineEnemyOp: { readonly apply: (es: EncSim, s: LineState, ev: string, n: number, by: EnemyUid | null) => void; readonly text: (ev: string, n: number) => string } = {
  apply(es, s, ev, n, by) {
    if (!isFoeEv(ev)) throw new Error(`the line takes no foe's word "${ev}"`);
    // A foe felled in the middle of its own move, by a landing that answers its hit (Kick Out), does none of what is left of it.
    if (by !== null && !es.enc.enemies.some((e) => e.uid === by)) return;
    const k = Math.max(0, n);
    switch (ev) {
      case "polish":
      case "pocket":
        polish(es, s, k, by);
        return;
      case "rope":
        rope(es, s, by, "grind");
        return;
      case "grab":
        if (by === null) return;
        s.grabbedBy = by as number;
        emitMech(es, LINE, FOE_EV.grabbed, by as number, () => `${foeName(es, by)} has you: you land only on it until it falls or you tear loose.`);
        return;
      case "whistle":
        s.whistled = true;
        emitMech(es, LINE, FOE_EV.whistled, 1, () => `${foeName(es, by)} blows the whistle: no riding next turn.`);
        return;
      case "net":
        net(es, s, k, by);
        return;
      case "fee":
        if (riding(s) && holdsMark(s, "licence") === 0) charges(es, s, k, by, (took) => `${foeName(es, by)} charges ${took} coin for the ride.`);
        return;
      case "sand":
        if (k === 0) return;
        s.sand += k;
        emitMech(es, LINE, FOE_EV.sanded, s.sand, () => `Sand: your next landing deals ${s.sand} less.`);
        return;
      case "eat":
        if (!s.spot.bonus) return;
        s.spot.bonus = false;
        emitMech(es, LINE, FOE_EV.eaten, 1, () => `${foeName(es, by)} eat the spot: its bonus is gone for this fight.`);
        return;
      case "seize":
        if (by !== null) seize(es, s, k, by);
        return;
      case "penance":
        penance(es, s, k, by);
        return;
      case "mark":
        s.marked = true;
        emitMech(es, LINE, FOE_EV.marked, 1, () => `${foeName(es, by)} throws you off balance: your next landing is a fifth smaller.`);
        return;
      case "heckle":
        s.heckled = true;
        emitMech(es, LINE, FOE_EV.heckled, 1, () => `${foeName(es, by)} has seen it before: next turn a trick of the same kind as the one before it scores nothing.`, by === null ? undefined : { foe: by });
        return;
      case "frame":
        if (by !== null) frame(es, s, by);
        return;
      case "collect":
        if (by !== null) collect(es, by);
        return;
      case "lift":
        if (by === null || k === 0) return;
        for (let i = 0; i < k; i++) s.lifted.push(by as number);
        emitMech(es, LINE, FOE_EV.lifted, k, () => `${foeName(es, by)} takes ${k === 1 ? "a card" : `${k} cards`}: you draw ${k} fewer next turn.`, { foe: by });
        return;
      case "aim":
        // Its turn has come, so the aim held (`breakAims`): the hit beside this word is what it does.
        return;
    }
  },
  // Each is a clause in the foe's voice after its move's name ("Polish: takes your last trick if you ride"), so none
  // says the move's own verb again (ask T7-foe-words).
  text(ev, n) {
    if (!isFoeEv(ev)) throw new Error(`the line has no words for the foe's word "${ev}"`);
    switch (ev) {
      case "polish":
        return n === 1 ? "takes your last trick if you ride" : `takes your last ${n} tricks if you ride`;
      case "pocket":
        return n === 1 ? "takes a trick if you ride: one the crowd didn't call, while you have one" : `takes ${n} tricks if you ride: ones the crowd didn't call first`;
      case "rope":
        return "stops you playing grinds next turn";
      case "grab":
        return "holds you: you land only on this foe, and to ride on you tear loose";
      case "whistle":
        return "stops you riding next turn";
      case "net":
        return `takes 1 Grip if you ride with ${n} points or more`;
      case "fee":
        return `charges ${n} coin if you ride, or ${inHealth(n)} health if you can't pay`;
      case "sand":
        return `takes ${n} off your next landing`;
      case "eat":
        return "takes the spot's bonus for the rest of this fight";
      case "seize":
        return n === 1 ? "keeps the top trick of your discard pile until this foe falls" : `keeps the top ${n} tricks of your discard pile until this foe falls`;
      case "penance":
        return `hits you ${n} for each trick you played this turn`;
      case "mark":
        return "makes your next landing a fifth smaller";
      case "heckle":
        return "next turn a trick of the same kind as the one before it scores nothing";
      case "frame":
        return "if you ride, your best trick scores only when you land on this foe";
      case "collect":
        return "takes the Block you have left, and wears it";
      case "lift":
        return n === 1 ? "takes a card: you draw 1 fewer next turn" : `takes ${n} cards: you draw ${n} fewer next turn`;
      case "aim":
        return `misses if you take ${n} or more of its health this turn`;
    }
  },
};

/**
 * The words of a hit word the line reads, a clause in brackets after the hit's number, or null. The Carver's and the
 * Scab's `due-` flags are the debt's to word (it sizes and rots them); the Kick's and the Catch's are the line's, which
 * reads them in its own `afterHit` (L62).
 */
export function lineHitWords(game: Game, flag: string, at?: { readonly es: EncSim; readonly enemy: EnemyUid }): string | null {
  void at;
  if (!isHitFlag(flag)) return null;
  switch (flag) {
    case "cue":
      return "doubled if you ride";
    case "loot":
      // T7-cold-words (1): the readers' own sentence for it.
      // T5 r7 finding 12: the hit takes her health as any hit does, and that much coin too.
      return "whatever your Block doesn't stop, you also lose in coin";
    case "lantern":
      return `${LANTERN_PER} more for each blessing you hold`;
    case "oath":
      return `${OATH_PER} more for each debt you owe`;
    case "due-flip":
      return "if it gets through, no flip saves at this turn's decay";
    case "due-hands": {
      const g = debtTuning(game).manners.grip;
      return `if it gets through, it takes ${g} Grip`;
    }
    case "due-spin":
    case "due-grind":
      return null;
  }
}

// ---- what is hidden (2.13) -----------------------------------------------------------------------------------------------

/**
 * The Forewarned's intent is hidden while her line rides (promise 42): she has not landed since her last turn's end and
 * the line holds a card. Landing shows it at her next turn. Nothing else is hidden.
 */
export function lineIntentHidden(es: EncSim, s: LineState, enemy: EnemyUid): boolean {
  if (s.closing <= 0 || s.cards.length === 0) return false;
  const e = es.enc.enemies.find((x) => x.uid === enemy);
  return e !== undefined && foeLineOf(es.game, e.enemy)?.party === HIDDEN_PARTY;
}

// ---- the foes' rules at the turn's edges ---------------------------------------------------------------------------------

/**
 * At her turn's start (ride.ts `lineTurnStart`): a grab ends when its grabber has fallen; a seized trick goes back to
 * her discard pile when its Wright has fallen; the cue's bonus comes off; the Lantern Men's and the Oathless's size is
 * set from the gods' state as it stands.
 */
export function foesAtTurnStart(es: EncSim, s: LineState): void {
  letGo(es, s);
  s.aimers = standing(es).flatMap((e) => (aimOf(es, e) === null ? [] : [{ uid: e.uid as number, hp: e.hp }]));
  for (const e of es.enc.enemies) setStacks(es, e, FOE_STATUS.cue, 0);
  sizeFromGods(es);
}

/** The health she must take in her turn for a foe's shown move to be lost, or null where it takes no aim. */
function aimOf(es: EncSim, e: EnemyState): number | null {
  if (e.intent === null || e.intent.hesitate) return null;
  const aim = flatOps(moveOf(es, e)).find((o) => o.op === "mech" && o.id === LINE && o.ev === "aim") as { readonly n?: number } | undefined;
  return aim?.n ?? null;
}

/** As her turn ends, after her landing: a foe who has lost as much as its aim holds loses its move. */
export function breakAims(es: EncSim, s: LineState): void {
  for (const { uid, hp } of s.aimers) {
    const e = standing(es).find((x) => (x.uid as number) === uid);
    const aim = e === undefined ? null : aimOf(es, e);
    if (e === undefined || aim === null || hp - e.hp < aim || !hesitate(es, e.uid)) continue;
    emitMech(es, LINE, FOE_EV.aimBroken, hp - e.hp, () => `${foeName(es, e.uid)}'s aim is broken: it loses its turn.`, { foe: e.uid });
  }
  s.aimers = [];
}

/**
 * As a ride is taken (ride.ts `rideOn`): each Mummer whose move this turn is a cue hits doubled on a riding line, so it
 * wears its cue's size for their turn. The fee, polish and the net are said in their turn and read `riding`.
 */
export function foesAtRide(es: EncSim, s: LineState): void {
  if (s.cards.length === 0) return;
  for (const e of standing(es)) {
    const cue = cueSize(es, e);
    if (cue > 0) {
      needStatus(es.game, FOE_STATUS.cue, "the cue");
      setStacks(es, e, FOE_STATUS.cue, cue);
    }
  }
}

/**
 * The line's step before Block for the foes' hit words (ride.ts `lineBeforeBlock`, with its own answer): a `loot` hit
 * takes as much of her coin as it passes her Block.
 */
export function foesBeforeBlock(es: EncSim, s: LineState, hit: IncomingHit, answer: HitAnswer): void {
  void s;
  if (!hit.flags.includes("loot")) return;
  const through = answer.block ? answer.pass - Math.min(es.enc.player.block, answer.pass) : answer.pass;
  const by = hit.source.src === "enemy" ? hit.source.enemy : null;
  if (through > 0) takeCoin(es, through, (took) => `${foeName(es, by)} loots ${took} coin.`);
}

// ---- the check -----------------------------------------------------------------------------------------------------------

/**
 * What the foes' words need of the game (the line's `check`): each word and hit word is the line's and is said by a foe
 * of a party whose want it is (2.12); a foe whose words raise a status of `FOE_STATUSES` has it stated as a `hitBonus`;
 * a foe sized by the gods carries its word on every hit (the size is on all of them); a cue move's hits are all cues of
 * one size (the cue's size is on the whole move).
 */
export function foesCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const table = statusKit(statusTableOf(game)).byId;
  for (const e of Object.values(game.content.enemies)) {
    if (e === undefined) continue;
    const path = `enemies.${e.id}`;
    const party = foeLineOf(game, e.id)?.party ?? null;
    const said = new Set<string>();
    const sizedBy = { lantern: [0, 0], oath: [0, 0] } as Record<"lantern" | "oath", [number, number]>;
    // Each move as it is made on each setting: a Hard one is a move of its own (core `hardEffect`).
    const moves = e.pattern.actions.flatMap((a) => [a.effect, ...(a.hardEffect === undefined ? [] : [a.hardEffect])].map((effect) => ({ a, effect })));
    for (const { a, effect } of moves) {
      const ops = flatOps(effect);
      const attacks = ops.filter((o) => o.op === "attack");
      for (const o of ops) {
        if (o.op === "mech" && o.id === LINE) {
          const ev = String(o.ev);
          if (!isFoeEv(ev)) out.push({ code: "line.foe-word", path: `${path}.${a.id}`, message: `${e.name}'s ${a.name} says "${ev}", which is no word of the line's (types.ts LINE_FOE_EVS)` });
          else said.add(ev);
        }
        for (const f of o.flags ?? []) {
          if (!isHitFlag(f)) out.push({ code: "line.hit-flag", path: `${path}.${a.id}`, message: `${e.name}'s ${a.name} carries the hit word "${f}", which neither module reads (types.ts HIT_FLAGS)` });
          else said.add(f);
        }
      }
      for (const k of ["lantern", "oath"] as const) {
        for (const o of attacks) sizedBy[k][(o.flags ?? []).includes(k) ? 0 : 1]++;
      }
      const cues = attacks.filter((o) => (o.flags ?? []).includes("cue"));
      if (cues.length > 0 && (cues.length < attacks.length || new Set(cues.map((o) => JSON.stringify(o.amount))).size > 1)) {
        out.push({ code: "line.cue-partial", path: `${path}.${a.id}`, message: `${e.name}'s ${a.name} has a cue beside a hit that is no cue of its size, and the cue doubles the whole move: make every hit of a cue move one cue` });
      }
    }
    for (const k of ["lantern", "oath"] as const) {
      const [with_, without] = sizedBy[k];
      if (with_ > 0 && without > 0) out.push({ code: "line.size-partial", path, message: `${e.name} carries "${k}" on some of its hits and not others, but its size is on every hit it makes: put the word on all of them` });
    }
    for (const w of said) {
      const by = SAID_BY[w as LineFoeEv | HitFlag];
      if (by !== undefined && party !== null && !by.includes(party)) {
        out.push({ code: "line.foe-word-party", path, message: `${e.name} (${party}) says "${w}", which is the ${by.join(" or the ")}'s (synthesis 2.12)` });
      }
    }
    for (const [w, status] of [["lantern", FOE_STATUS.lantern], ["oath", FOE_STATUS.oath], ["cue", FOE_STATUS.cue]] as const) {
      if (!said.has(w)) continue;
      const d = table.get(status);
      if (d === undefined || d.behaviour !== "hitBonus") {
        out.push({ code: "line.foe-status", path, message: `${e.name} says "${w}", but the game's statuses do not state ${status} as a hitBonus (line/foes.ts FOE_STATUSES)` });
      }
    }
  }
  return out;
}

// ---- the words, one at a time --------------------------------------------------------------------------------------------

/** No tricks of this kind on her next turn. */
export function rope(es: EncSim, s: LineState, by: EnemyUid | null, kind: Kind): void {
  s.roped = true;
  s.ropedOff = kind;
  emitMech(es, LINE, FOE_EV.roped, 1, () => `${foeName(es, by)} ropes you off: no ${KIND_WORD[kind].many} next turn.`, by === null ? undefined : { foe: by });
}

/** The first trick of her next turn scores nothing. */
export function hush(es: EncSim, s: LineState, by: EnemyUid): void {
  s.hushed = true;
  emitMech(es, LINE, FOE_EV.hushed, 1, () => `${foeName(es, by)} has seen your next trick: the first of your next turn scores nothing.`, { foe: by });
}

/** One trick of hers out of her piles, on the wall until he falls. A copy that is gone by then can't be hung. */
export function hang(es: EncSim, s: LineState, uid: number, by: EnemyUid): void {
  const { piles } = es.enc;
  if (piles.exhausted.includes(uid as CardUid) || ![...piles.discard, ...piles.window, ...piles.unseen].includes(uid as CardUid)) return;
  toExhausted(es, uid as CardUid);
  s.seized.push({ by: by as number, uid });
  emitMech(es, LINE, FOE_EV.seized, uid, () => `${foeName(es, by)} hangs ${cardName(es, uid)} on the wall until he falls.`, { foe: by });
}

/** What of a trick of hers goes for good where it is thrown out: its Fix, where it has one, else the card, but never one a shop would not take out; null for nothing. */
export function goesOut(es: EncSim, uid: number): "fix" | "card" | null {
  const card = es.run.deck[uid as CardUid];
  if (card === undefined) return null;
  if (card.tier > 0) return "fix";
  return card.lifetime !== "run" || removable(es.game, es.run).some((c) => (c.uid as number) === uid) ? "card" : null;
}
/** It goes: the card out of the deck, and off the line where it stayed there; or its Fix, and she keeps the card. */
export function throwsOut(es: EncSim, s: LineState, uid: number, by: EnemyUid): void {
  const what = goesOut(es, uid);
  if (what === null) return;
  const { card, tier, lifetime } = es.run.deck[uid as CardUid]!, name = cardName(es, uid);
  if (lifetime === "run") s.lost = [...(s.lost ?? []), { card, upgraded: tier > 0, ...(what === "fix" ? { stays: true as const } : {}) }];
  if (what === "fix") loseTier(es, uid as CardUid);
  else {
    for (const c of s.cards.filter((x) => x.uid === uid)) offLine(s, c);
    loseForRun(es, uid as CardUid);
  }
  emitMech(es, LINE, what === "fix" ? FOE_EV.unfixed : FOE_EV.tossed, 1, () => (what === "fix" ? `${foeName(es, by)} takes the Fix off ${name}, for good.` : `${foeName(es, by)} throws ${name} out of your deck, for good.`), { foe: by, card: uid as CardUid });
}

/** One trick off the line, with its points and what it put on the bar. */
function offLine(s: LineState, c: LineCard): void {
  s.cards.splice(s.cards.indexOf(c), 1);
  s.trickPoints = Math.max(0, s.trickPoints - c.points);
  for (const kind of KINDS) s.bar[kind] = Math.max(0, s.bar[kind] - c.put[kind]);
}

/**
 * A price in coin is paid whatever is in her purse: each of those she can't pay in full costs her health in its place, one
 * for so much coin, and no Block stops it. What is left over of her coin stays hers.
 * Regression (2026-12-24, somebody new at Private View): with 0 coin every sign said 50 coin, and nothing at all was taken.
 */
const COIN_A_HEALTH = 3;
export const inHealth = (coin: number): number => Math.round(coin / COIN_A_HEALTH);
/** What `n` prices of `each` come to as her purse stands: the coin that goes, for how many of them she has none, and the health of those. */
export type Paying = { readonly coin: number; readonly short: number; readonly health: number };
export function paysFor(es: EncSim, each: number, n: number): Paying {
  const full = Math.min(n, Math.floor(Math.max(0, es.run.gold) / each));
  return { coin: full * each, short: n - full, health: (n - full) * inHealth(each) };
}
/** One of them takes his price: so much of her coin, or the health it is where she can't pay it. */
export function charges(es: EncSim, s: LineState, k: number, by: EnemyUid | null, say: (took: number) => string = (took) => `${foeName(es, by)} takes ${took} coin.`): void {
  if (k <= 0) return;
  if (es.run.gold >= k) takeCoin(es, k, say, by ?? undefined);
  else loseHealth(es, s, inHealth(k), by === null ? null : { src: "enemy", enemy: by });
}

/** Which cards of her line a polish took, for the page to take them off as he does it. */
export type Polished = { readonly cards: readonly number[] };

/**
 * Polish and the Receiver's reach: a riding line loses its last `k` tricks, their points and what each put on the bar as played (`LineCard.put`,
 * the extras a part, a blessing, a Wind Up or a spot added with it); a plain card stays. In the last fight a trick the crowd called goes
 * only once no other is left. Under Four Under nothing comes off the bar that turn (promise 15).
 */
export function polish(es: EncSim, s: LineState, k: number, by: EnemyUid | null): void {
  if (!riding(s) || k === 0 || s.riding === "fourUnder") return;
  const taken: LineCard[] = [];
  while (taken.length < k) {
    const c = s.cards.findLast((x) => !x.plain && !ofTheCall(s, x)) ?? s.cards.findLast((x) => !x.plain);
    if (c === undefined) break;
    taken.push(c);
    offLine(s, c);
  }
  if (taken.length === 0) return;
  const names = taken.map((c) => cardName(es, c.uid)).join(" and ");
  emitMech(es, LINE, FOE_EV.polished, taken.length, () => `${foeName(es, by)} takes ${names} off your line.`, { own: { cards: taken.map((c) => c.uid) } satisfies Polished });
}

/** Who has a trick of hers in his frame, for the page to hang it there as he does it. */
export type Hung = { readonly by: number };

/** The framer takes the best trick of a riding line that no one has in a frame: it scores only when she lands on him, or once he falls. */
function frame(es: EncSim, s: LineState, by: EnemyUid): void {
  if (!riding(s)) return;
  const best = s.cards.filter((c) => !c.plain && c.points > 0 && c.framed === undefined).sort((a, b) => b.points - a.points)[0];
  if (best === undefined) return;
  best.framed = by as number;
  emitMech(es, LINE, FOE_EV.framed, best.uid, () => `${foeName(es, by)} frames ${cardName(es, best.uid)}: it scores only if you land on it.`, { own: { by: by as number } satisfies Hung });
}

/** The net: a riding line of `k` points or more loses 1 Grip. */
function net(es: EncSim, s: LineState, k: number, by: EnemyUid | null): void {
  if (k === 0 || !riding(s) || linePoints(s) < k || s.grip <= 0) return;
  s.grip -= 1;
  emitMech(es, LINE, FOE_EV.netted, s.grip, () => `${foeName(es, by)}'s net takes 1 Grip.`);
}

/** A Wright's seize: the `k` tricks nearest the top of her discard pile, held on the exhausted pile until he falls. */
function seize(es: EncSim, s: LineState, k: number, by: EnemyUid): void {
  for (let i = 0; i < k; i++) {
    const uid = [...es.enc.piles.discard].reverse().find((u) => isTrick(es, u));
    if (uid === undefined) return;
    toExhausted(es, uid);
    s.seized.push({ by: by as number, uid: uid as number });
    emitMech(es, LINE, FOE_EV.seized, uid as number, () => `${foeName(es, by)} takes ${cardName(es, uid as number)} from your discard pile until it falls.`);
  }
}

/** Penance: its own hit of `k` for each trick she played in the turn just ended, dealt as the foe's attack. */
function penance(es: EncSim, s: LineState, k: number, by: EnemyUid | null): void {
  const amount = k * s.tricksThisTurn;
  if (amount <= 0) return;
  dealHit(es, by === null ? { src: "scene" } : { src: "enemy", enemy: by }, by === null ? null : { unit: "enemy", uid: by }, { unit: "player" }, amount, true);
}

// ---- helpers -------------------------------------------------------------------------------------------------------------

/** The foes standing now. */
const standing = (es: EncSim): EnemyState[] => es.enc.enemies.filter((e) => e.hp > 0);

/** Lets go what a fallen foe held: its grab, and the tricks it seized (back to her discard pile). */
function letGo(es: EncSim, s: LineState): void {
  const up = new Set<number>(standing(es).map((e) => e.uid as number));
  if (s.grabbedBy !== null && !up.has(s.grabbedBy)) s.grabbedBy = null;
  const freed = s.seized.filter((x) => !up.has(x.by));
  if (freed.length === 0) return;
  s.seized = s.seized.filter((x) => up.has(x.by));
  for (const x of freed) if (es.enc.piles.exhausted.includes(x.uid as CardUid)) toDiscard(es, x.uid as CardUid);
  emitMech(es, LINE, FOE_EV.freed, freed.length, () => `${freed.length === 1 ? "The card it took goes" : `The ${freed.length} cards it took go`} back to your discard pile.`);
}

/** How much harder a hit sworn to her debts is now (hit word `oath`). */
export const oathsNow = (es: EncSim): number => OATH_PER * debtsOwed(es).length;

/** The Lantern Men's and the Oathless's size from the gods' state: each foe carrying the word wears its size. */
function sizeFromGods(es: EncSim): void {
  const lanterns = LANTERN_PER * blessingsHeld(es).length;
  const oaths = oathsNow(es);
  for (const e of es.enc.enemies) {
    const words = hitWordsOf(es.game, e.enemy);
    if (words.has("lantern")) {
      if (lanterns > 0) needStatus(es.game, FOE_STATUS.lantern, "a Lantern Man");
      setStacks(es, e, FOE_STATUS.lantern, lanterns);
    }
    if (words.has("oath")) {
      if (oaths > 0) needStatus(es.game, FOE_STATUS.oath, "an Oathless");
      setStacks(es, e, FOE_STATUS.oath, oaths);
    }
  }
}

/** The size of a foe's cue this turn: its intent's cue hit as it reads now, or 0 when its move this turn is no cue. */
function cueSize(es: EncSim, e: EnemyState): number {
  if (e.intent === null || e.intent.hesitate || e.justIn) return 0;
  const cue = flatOps(moveOf(es, e)).find((o) => o.op === "attack" && (o.flags ?? []).includes("cue"));
  if (cue === undefined || cue.amount === undefined) return 0;
  return Math.max(0, evalAmount(es, cue.amount as Amount, { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false }));
}

/** The effect of a foe's move this turn, as the run's difficulty has it (core `actionDef`), or none. */
function moveOf(es: EncSim, e: EnemyState): readonly unknown[] {
  if (e.intent === null) return [];
  return actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect;
}

/** Sets a foe's stacks of a status to `n`. */
export function setStacks(es: EncSim, e: EnemyState, status: FoeStatus, n: number): void {
  const has = (e.statuses as unknown as Record<string, number>)[status] ?? 0;
  if (has !== n) changeStacks(es, { unit: "enemy", uid: e.uid }, status, n - has);
}

/** Throws where the game does not state a status the foes' words raise (the check names it first). */
function needStatus(game: Game, status: FoeStatus, what: string): void {
  const d = statusKit(statusTableOf(game)).byId.get(status);
  if (d === undefined || d.behaviour !== "hitBonus") throw new Error(`the game states no hitBonus status ${status}, which ${what} raises: add line/foes.ts FOE_STATUSES to its table`);
}

/** Every hit word on a foe's attacks. */
function hitWordsOf(game: Game, enemy: EnemyState["enemy"]): Set<string> {
  const out = new Set<string>();
  for (const a of enemyDef(game.content, enemy).pattern.actions) for (const o of flatOps([...a.effect, ...(a.hardEffect ?? [])])) for (const f of o.flags ?? []) out.add(f);
  return out;
}

/** Whether a card of her deck is a trick at its tier: it prints a symbol. */
function isTrick(es: EncSim, uid: CardUid): boolean {
  const card = es.run.deck[uid];
  if (card === undefined) return false;
  const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
  if (d === null) return false;
  const print = symbolsAt(d, card.tier);
  return KINDS.some((k) => print[k] > 0);
}

/**
 * A foe as the screen names it: its cast name or its name, and its number beside a twin ("Wright 1"). A word said with
 * no foe (a test's) names none.
 */
export function foeName(es: EncSim, uid: EnemyUid | null): string {
  const who = uid === null ? undefined : es.enc.enemies.find((e) => e.uid === uid);
  if (who === undefined) return "A foe";
  const nameOf = (e: EnemyState): string => e.cast ?? enemyDef(es.game.content, e.enemy).name;
  const twin = es.enc.enemies.some((e) => e.uid !== who.uid && nameOf(e) === nameOf(who));
  return twin ? `${nameOf(who)} ${who.uid}` : nameOf(who);
}

/** Takes up to `k` of her coin, never below 0; returns what it took. */
function takeCoin(es: EncSim, k: number, say: (took: number) => string, by?: EnemyUid): number {
  const took = Math.min(k, Math.max(0, es.run.gold));
  if (took <= 0) return 0;
  gainGold(es, -took);
  emitMech(es, LINE, FOE_EV.paid, took, () => say(took), by === undefined ? undefined : { foe: by });
  return took;
}

/** An operation as the check reads it. */
type FlatOp = { readonly op: string; readonly id?: string; readonly ev?: string; readonly enemy?: unknown; readonly amount?: unknown; readonly flags?: readonly string[] };

/** An effect's operations in order, each `if`'s branches in place. */
function flatOps(ops: readonly unknown[]): FlatOp[] {
  return ops.flatMap((op) => {
    const o = op as FlatOp & { readonly then?: readonly unknown[]; readonly else?: readonly unknown[] };
    return o.op === "if" ? [...flatOps(o.then ?? []), ...flatOps(o.else ?? [])] : [o];
  });
}
