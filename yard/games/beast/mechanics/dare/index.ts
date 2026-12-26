// `dare`, the risk module (synthesis 6, 13.2, 13.3): the challenge video's own bet, judged at the next door that shuts
// after it is taken, on the mechanic contract. Owned by the T4 unit "dare": the members' names are the architect's; the
// unit fills each body and keeps the export. A3 r1's P-dares builds its trophies' dare halves here (synthesis 6, B1.4:
// Stunt Mat with no first, Prize Budget's price) and their words from data (`relicText`, TT-0.3).
// Round 1's dare (judged at the end of the turn after, kept in the deck) is under the tag beast-v0.5; its word lessons
// are kept (prize money, never gold; a won dare's money told once, by the chassis's line; the stakes on the card before
// it is played; a forfeit names its unit, health).
//
// Members: `writes` names `dare` alone (L62); `check` every dare card names a bet and is used up, and carries the cage's
// `dared`; `init` no open dares, the run's owed forfeits due at the first turn; `run` the forfeits owed (`close` on a
// win and on a loss, LN229: what was lost as the room cleared is owed; nothing once the run is won);
// `hooks.turnStart` lands the forfeits due through
// core's `dealHit` with no attacker, and sets every open dare's `from` to 0
// (the cage empties its marks at its own turn start, which runs after this one); `cardOp` `bet` opens a dare with `from`
// the marks so far (`turnMarks`), its forfeit raised by the step for each dare open, halved under the Stunt Mat and
// raised by Prize Budget's price (`forfeitFor`); `hooks.turnEnd` judges the open
// dares by the turn's marks (`judge`): a won one pays prize money (`gainGold`), a lost one
// books its forfeit; `run.close` judges every dare still open the same way as the fight closes, before the case pays, so
// a door in the middle of a turn that takes the room's last thing, after which no turn end runs, judges every dare it
// should (G3, LN248); `value` prices open dares and forfeits due; `counts` its one count, the open dares; `scales` none;
// `cardText` null (the cage words the whole card); `relicText` the Stunt Mat's words;
// `observe`, `narrate`, `tell` and `run.carried` ("owes a forfeit: 7").
// It reads the cage's marks and writes none of the cage's state (promise 21; the engine's L62 comparison).
//
// A3 r1 (synthesis 2, item 12): the Stunt Mat took the first forfeit each fight, a cap; it now halves every dare's
// forfeit, rounded down, as the dare is taken. So every forfeit the screen shows, books, owes or lands is the one that
// lands, and nothing is counted once a fight.
//
// 2026-12-22: Don't Flinch's dare is on a door with no panic in the cage, not on a head count. What wins it, what it pays
// and how it is said are clean.ts's; everything else here is every dare's. 2026-12-24: so too Nothing Up My Sleeve's, on a
// door that shuts with his hand empty (empty.ts).
//
// It states no `cleared` say: a say may only hold a room open by bringing someone in, and the dare brings no one, so
// the close judges the same dares by the same marks (T3 r5 referee, G3: "its `cleared` say or `run.close`"; T4 r2's
// verifier, finding 1: the outcome is the same either way, and mechanic.contract's probe cannot clear a room that
// `atZero: "stays"` keeps, ask T4-cleared-stays).
//
// A dare a door judges in the middle of a turn is paid or billed at the turn's end (or as the fight closes, if that
// comes first): the dare has no member that runs as the cage shuts a door. Until then the screen shows it met or lost,
// and it no longer counts as open, for the count and for the step a new dare's forfeit takes.

import type { Amount, CardDef, CardId, CardOpTextAt, CardUid, CountDef, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, RelicDef, RelicId, Words } from "../../../../packages/core/src/index.ts";
import { caseDef, dealHit, emitMech, gainGold, isLastAct, moneyWord } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { CardData, DareCardEv, DareRun, DareState, OpenDare, TrophyKey, TurnMark, Verdict, CageState } from "../types.ts";
import { CAGE, DARE, DARE_CARD_EVS, turnMarks } from "../types.ts";
import { endForecast, handAtEnd, mostAtDoor, panicNow } from "../cage/words.ts";
import { plainSaid } from "../cage/plain.ts";
import { moneyWorth } from "../cage/value.ts";
import { CLEAN_DOOR, SHUTS_CLEAN } from "./clean.ts";
import { SHUTS_EMPTY, handNow } from "./empty.ts";
import { judge } from "./judge.ts";
import type { DareNumbers } from "./tuning.ts";
import { DARE_TUNING, dareTuning } from "./tuning.ts";

/** The dare's fight state, as the contract hands it over. */
export const dareOf = (s: Json): DareState => s as unknown as DareState;
/** What the run owes, as the contract hands it over. */
export const dareRunOf = (r: Json): DareRun => r as unknown as DareRun;

/** The dare's public events (13.2 `tell`): what the narration says and a screen stamps. */
export type DareEvent = "taken" | "won" | "lost" | "owed" | "forfeit";

/**
 * A dollar, in the leaf's unit (one point of the Beast's health): the leaf reads an optional step's gold so (sim
 * eval.ts `EVAL_WEIGHTS.optionalGold`). Stated here, not imported, so the pack never loads the sim; the dare's test holds
 * it to the leaf's.
 */
const GOLD_WORTH = 0.1;
// The run's money is prize money in this game's words (LN124), never gold: one money with two names read as two (the
// lookers, T7 r1 p1, 2026-12-11). A card's words and the rules are given no game, so they say it here; the narration
// reads the game's own word (`moneyWord`).
const MONEY = "prize money";

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
/** A head count as the card says it: "two"; past ten, the number. */
export const headWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);

/** Whether a list of relic ids holds a trophy. */
const holds = (relics: readonly string[], k: TrophyKey): boolean => relics.includes(trophyId(k));

/**
 * A dare's forfeit as it is taken with `open` dares still open, under the relics the run holds: the tuning's forfeit and
 * a step for each, halved, rounded down, under the Stunt Mat, then Prize Budget's price on top (a price is the whole of
 * it, so the mat does not halve it).
 */
function forfeitAt(t: DareNumbers, open: number, relics: readonly string[]): number {
  const stake = t.forfeit + t.step * open;
  return (holds(relics, "stunt_mat") ? Math.floor(stake / 2) : stake) + (holds(relics, "prize_budget") ? t.budgetPrice : 0);
}

const isBet = (ev: unknown): ev is DareCardEv => (DARE_CARD_EVS as readonly unknown[]).includes(ev);

/** What a dare taken by one of a card's bets bets on and pays (types.ts `DareCardEv`). */
function stakeOf(t: DareNumbers, ev: DareCardEv, n: number): Pick<OpenDare, "bet" | "pays" | "tight" | "clean" | "empty"> {
  switch (ev) {
    case "bet":
      return { bet: n, pays: t.paysPerHead * n };
    case "betTight":
      return { bet: n, pays: t.tightPays, tight: true };
    case "betClean":
      return { bet: 1, pays: t.cleanPays, clean: true };
    case "betEmpty":
      return { bet: 1, pays: t.emptyPays, empty: true };
  }
}

/** What wins a dare, as a card, its line and its event say it: "next door catches two or more". */
const betsOn = (d: Pick<OpenDare, "bet" | "tight" | "clean"> & { readonly empty?: true | number }, door: string, catches: string, heads: (n: number) => string = headWord): string =>
  d.clean !== undefined ? `${door} ${SHUTS_CLEAN}` : d.empty !== undefined ? `${door} ${SHUTS_EMPTY}` : d.tight === true ? `${door}'s bars hold with ${d.bet} or fewer to spare` : `${door} ${catches} ${heads(d.bet)} or more`;

/** The same on a card's face, in the dare's own sentence (as asked, 2026-12-23). */
function betShort(d: Pick<OpenDare, "bet" | "tight" | "clean" | "empty">): string {
  if (d.clean !== undefined) return "your next door shuts on a calm cage";
  if (d.empty !== undefined) return `your next door ${SHUTS_EMPTY}`;
  if (d.tight === true) return `your next door holds by ${d.bet} bars or fewer`;
  return `your next door shuts on ${d.bet} or more`;
}

/** A dare's forfeit as it is taken in this fight (`forfeitAt`). The dare keeps it, so what the screen shows is what lands. */
export function forfeitFor(es: EncSim, open: number): number {
  return forfeitAt(dareTuning(es.game), open, es.run.relics);
}

const emit = (es: EncSim, ev: DareEvent, n: number, card?: number, say?: () => string): void =>
  emitMech(es, DARE, ev, n, say, card === undefined || card < 0 ? undefined : { card: card as CardUid });

/** The dares no mark of this turn has judged yet: what the screen calls open, and what a new dare's forfeit steps over. */
export function openNow(es: EncSim, d: DareState): readonly OpenDare[] {
  const marks = turnMarks(es);
  return d.open.filter((x) => judge(x, marks) === "open");
}

/** Whether this room is over with its one turn (cage/one-hand.ts). */
const oneTurn = (es: EncSim): boolean => (es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.oneHand !== undefined;

/** A won dare pays its prize money now; the chassis tells the money on its own line (T5 r4, S26). */
function pay(es: EncSim, d: DareState, x: OpenDare): void {
  emit(es, "won", x.pays, x.card);
  gainGold(es, x.pays);
  d.paid = (d.paid ?? 0) + x.pays;
}

/**
 * Whether this fight is the run's last: the last act's boss, whose close wins the run, so no fight comes after it (core rule
 * 102). One that leads on to another (core `CaseDef.leadsOn`) is not: what he owes he owes there.
 */
export function lastFight(es: EncSim): boolean {
  const { tier, leadsOn } = caseDef(es.game.content, es.enc.caseId);
  return tier === "boss" && isLastAct(es.game, es.run) && leadsOn === undefined;
}

/** The forfeits due land, one hit each, which Block stops as it stops any other; what the end of the fight leaves of them stays due. */
function land(es: EncSim, d: DareState): void {
  while (d.due.length > 0 && es.enc.outcome === null) {
    const n = d.due.shift()!;
    emit(es, "forfeit", n);
    dealHit(es, { src: "case" }, null, { unit: "player" }, n, false);
  }
}

/**
 * Every open dare the turn's marks judge, paid or billed: a lost one's forfeit lands at the next turn's start, or, lost
 * as the room clears, is owed at the next fight's first turn (`run.close` carries it). As the room clears every dare still
 * open is lost too: no door shuts again in this fight. Where that wins the run it costs nothing and is not told: the dare
 * falls away (as asked, 2026-12-24; till then its forfeit landed as the run was won). A room one hand long is over with
 * its one turn, whoever still hits him then, so its dares are judged as a room's that clears (a reader, 2026-12-25: he was
 * told his forfeit lands next turn).
 */
function settle(es: EncSim, d: DareState, clearing: boolean): void {
  const marks = turnMarks(es);
  const left: OpenDare[] = [];
  for (const x of d.open) {
    const v = judge(x, marks);
    if (v === "won") pay(es, d, x);
    else if (v !== "lost" && !clearing) left.push(x);
    else if (!clearing || !lastFight(es)) {
      emit(es, clearing ? "owed" : "lost", x.forfeit, x.card);
      d.due.push(x.forfeit);
    }
  }
  d.open = left;
}

// ---- content data ------------------------------------------------------------------------------------------------

/** Every `{ op: "mech", id }` operation in a face's effect, nested ones included. */
function mechOps(id: string, x: unknown, out: { readonly ev: unknown; readonly n: unknown }[] = []): { readonly ev: unknown; readonly n: unknown }[] {
  if (Array.isArray(x)) for (const y of x) mechOps(id, y, out);
  else if (x !== null && typeof x === "object") {
    const o = x as Readonly<Record<string, unknown>>;
    if (o["op"] === "mech" && o["id"] === id) out.push({ ev: o["ev"], n: o["n"] });
    else for (const v of Object.values(o)) mechOps(id, v, out);
  }
  return out;
}

function tuningFaults(t: DareNumbers): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.dare";
  for (const k of ["forfeit", "step", "budgetPrice", "cleanPays", "emptyPays"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (!Number.isInteger(t.tightPays) || t.tightPays < 1) out.push({ code: "tuning", path: `${path}.tightPays`, message: `tightPays is ${t.tightPays}: a won dare pays a whole number of 1 or more, or it names no pay` });
  if (!Number.isInteger(t.paysPerHead) || t.paysPerHead < 1)
    out.push({ code: "tuning", path: `${path}.paysPerHead`, message: `paysPerHead is ${t.paysPerHead}: a won dare pays a whole number of 1 or more for each head of its bet, or it names no pay` });
  return out;
}

/**
 * A card's faults as the dare reads it. A dare card is one in the cage's group `dare` or one that says anything to the
 * dare. At each face it names one bet on a whole number of things, it is used up (core `exhaust`: section 6, a deck
 * bets as many times in a fight as it holds dare cards), and it tells the cage it was taken (`dared`, 13.3).
 */
function cardFaults(def: CardDef): MechFault[] {
  if (def.type === "junk") return [];
  const out: MechFault[] = [];
  const group = (def.mech?.[CAGE] as Partial<CardData> | undefined)?.group;
  for (const tier of ["base", "upgraded"] as const) {
    const face = def[tier];
    const path = `cards.${def.id}.${tier}`;
    const ops = mechOps(DARE, face.effect);
    if (group !== "dare" && ops.length === 0) continue;
    for (const op of ops) {
      if (!isBet(op.ev)) out.push({ code: "word", path, message: `${def.name} says "${String(op.ev)}" to the dare, which hears only a bet (${DARE_CARD_EVS.join(", ")})` });
      else if (op.ev !== "betClean" && op.ev !== "betEmpty" && (!Number.isInteger(op.n) || (op.n as number) < 1))
        out.push({ code: "bet", path, message: `${def.name}'s bet is ${JSON.stringify(op.n)}: a dare bets on a whole number of things or of bars to spare, 1 or more` });
    }
    const bets = ops.filter((op) => isBet(op.ev)).length;
    if (bets === 0) out.push({ code: "bet", path, message: `${def.name} is a dare card with no bet: it names nothing the door must do, so it names nothing it pays` });
    if (bets > 1) out.push({ code: "bet", path, message: `${def.name} names ${bets} bets: a dare card takes one dare` });
    if (!face.keywords.includes("exhaust"))
      out.push({ code: "used-up", path, message: `${def.name} is a dare card that is not used up: a deck would bet again each time it came round, and a held room would win every bet (section 6; L76)` });
    if (!mechOps(CAGE, face.effect).some((op) => op.ev === "dared"))
      out.push({ code: "dared", path, message: `${def.name} is a dare card that does not tell the cage it was taken (\`dared\`): Crowd Pleaser would not count it (13.3)` });
  }
  return out;
}

// ---- its worth at the search's leaf --------------------------------------------------------------------------------

/**
 * What the dare's state is worth where a search stops (13.2 `value`), in the leaf's unit, one point of the Beast's
 * health: each dare the turn's marks have met, its pay (prize money at the leaf's price of a dollar, times `runWorth`,
 * the players' price of what the fight carries into the run); each they have lost, and every forfeit booked, minus its
 * forfeit; each still open, minus its forfeit. At a won leaf every dare the marks did not meet is lost (the room's clear
 * judges it so), and costs nothing where that wins the run. A forfeit is the one that lands (`forfeitFor`). It reads and writes nothing else.
 *
 * The search reads it after the turn's end and the things' turn, with the cage empty (core `Mechanic.value`; LN354): T5
 * r7 took out the half of an open dare's forfeit it forgave while the cage held as many as its bet, a cage no leaf sees.
 */
function dareValue(es: EncSim, d: DareState, runWorth = 1): number {
  const marks = turnMarks(es);
  const free = es.enc.outcome === "victory" && lastFight(es);
  let v = free ? 0 : -d.due.reduce((a, n) => a + n, 0);
  for (const x of d.open) v += judge(x, marks) === "won" ? x.pays * GOLD_WORTH * runWorth : free ? 0 : -x.forfeit;
  return v;
}

/** Dares a fight takes, and the share a door wins: the probe's fight, as the cage's trophy worths size it (cage/value.ts). */
const DARES_A_FIGHT = 0.3;
const WON_SHARE = 0.5;
/** The share of tight dares won (2026-12-22): fewer than a dare on two, for the bars must be put up to fit. */
const TIGHT_SHARE = 0.35;

/**
 * What a trophy the dare reads by its id is worth to a run, in health a fight (core `Mechanic.relicWorth`; T5 r7,
 * looker-rules finding 6): the Stunt Mat the half of each lost dare's forfeit it spares, Prize Budget its price (less than
 * nothing: its draw is the cage's half, cage-side.ts). 0 for any other relic.
 */
function dareRelicWorth(game: Game, relic: RelicId): number {
  const t = dareTuning(game);
  const lost = DARES_A_FIGHT * (1 - WON_SHARE);
  if (relic === trophyId("stunt_mat")) return Math.round((t.forfeit - Math.floor(t.forfeit / 2)) * lost * 10) / 10;
  if (relic === trophyId("prize_budget")) return -Math.round(t.budgetPrice * lost * 10) / 10;
  return 0;
}

/**
 * What one play of a card's bet is worth, in health (core `Mechanic.cardWorth`; T5 r8, looker-rules finding 2): won, its
 * pay at the game's price of prize money (what it buys of a common card, as the cage prices a cell's pay); lost, its
 * forfeit. A door shuts on two or more about half the time (`WON_SHARE`), and each head past two halves that again; a door
 * shuts with no panic in the cage, or with his hand empty, as often as it shuts on two. 0 for a card with no bet; what its cage operations do is the cage's.
 */
export function dareCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  if (def === undefined || def.type === "junk") return 0;
  const t = dareTuning(game);
  const v = mechOps(DARE, (upgraded ? def.upgraded : def.base).effect).reduce((sum, o) => {
    if (!isBet(o.ev) || typeof o.n !== "number") return sum;
    const x = stakeOf(t, o.ev, o.n);
    const won = x.tight === true ? TIGHT_SHARE : WON_SHARE ** Math.max(1, x.bet - 1);
    return sum + won * x.pays * moneyWorth(game) - (1 - won) * t.forfeit;
  }, 0);
  return Math.round(v * 10) / 10;
}

// ---- its count (BRIEF 5.33; LN172, LN229, LN232) -----------------------------------------------------------------

/**
 * The count `set` changes, as a card or a rule would: the dares no mark has judged, kept in the order taken; raised, a
 * dare like the last taken (two things at the tuning's numbers when none is open) is taken now.
 */
function setOpen(es: EncSim, d: DareState, n: number): void {
  const marks = turnMarks(es);
  const t = dareTuning(es.game);
  const open = d.open.filter((x) => judge(x, marks) === "open");
  const keep = new Set(open.slice(0, Math.max(0, n)));
  const out = d.open.filter((x) => judge(x, marks) !== "open" || keep.has(x));
  for (let k = keep.size; k < n; k++) {
    const like = open.at(-1);
    out.push({ ...(like ?? { ...stakeOf(t, "bet", 2), card: -1 }), forfeit: forfeitFor(es, k), from: marks.length });
  }
  d.open = out;
}

/**
 * The dare's one count on a fight's screen (2.9's last row): the open dares, a chip by his plate with each one's bet and
 * forfeit. A dare card raises it; the door that judges a dare, at the turn's end, lowers it; taken away, the forfeits it
 * would have billed do not land at the next turn's start. It is no core mechanic's (the dare is the risk module).
 */
const DARE_COUNTS: readonly CountDef[] = [
  {
    id: "dares",
    name: "open dares",
    on: "fight",
    read: (es, s) => (s === null ? 0 : openNow(es, dareOf(s)).length),
    set: (es, s, n) => {
      if (s !== null) setOpen(es, dareOf(s), n);
    },
    // T5 r5 (triage O3): a dare acts where it is judged, as the turn ends, and the engine reads its cost there (sim
    // counts.ts: where the two copies first part); the forfeit it books lands as the next turn starts, as the words say.
    // T5 r7 (LN354; ask T5-count-money): a won dare pays the run its prize money there too, which the sentence says.
    says: "A dare card opens one. As my turn ends, money if my door did what I bet it would, or a forfeit of health that lands next turn. The card is gone for the fight.",
    claims: { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "pays", when: "turn-end" }, { move: "costs", when: "turn-end" }] },
  },
];

// ---- what a player sees --------------------------------------------------------------------------------------------

/**
 * One dare as a player sees it. `clean`: it is on a door with no panic in the cage, not on a number of heads (its `bet` is
 * the one head any door has). `empty`: it is on an empty hand, and this many cards are in his hand now, or were for
 * the door that judged it (a thing may take one before the turn's end, which `end` knows).
 */
export type DareSeen = { readonly bet: number; readonly forfeit: number; readonly pays: number; readonly now: Verdict; readonly end?: DareEnd; readonly tight?: true; readonly clean?: true; readonly empty?: number };

/**
 * `observe`'s view (13.2): each dare taken and not yet paid or billed, with its bet, its forfeit (the one that lands:
 * the Stunt Mat and Prize Budget are in it), what it pays and what this turn's marks say
 * of it now (open; met or lost by a door in the middle of the turn, paid or billed as the turn ends); each forfeit booked
 * (it lands at the next turn's start). `tight` and `clean` are `OpenDare`'s.
 */
export type DareView = {
  readonly open: readonly DareSeen[];
  readonly due: readonly number[];
  /** The health the forfeits owed from the last fight took as this one began (`DareState.took`). */
  readonly took?: number;
  /**
   * Null since A3 r1: the Stunt Mat took the first forfeit of a fight, and now halves every forfeit as its dare is taken,
   * so it has no state to show. Kept for the client, which reads it, until graphics drops it (ask A3-mat-halves).
   */
  readonly mat: boolean | null;
  /**
   * The stakes a dare card played now takes (A3 r1; synthesis 10, B5.29-page-says): `forfeit`, the one that would land
   * (the step for each dare open, the Stunt Mat's half and Prize Budget's price in it), as a card of his hand says it (`betText`). `most`: the most heads the next door could shut in (cage/words.ts `mostAtDoor`), null where that can still grow.
   */
  readonly next?: { readonly forfeit: number; readonly most: number | null };
  /**
   * Where a forfeit booked now lands, as the door at this turn's end leaves the room (T5 r8, looker-screen S3: a dare lost
   * in the middle of a turn said it lands next turn, though the turn's end cleared the room): `turn` at the next turn's
   * start; `fight` owed at the next fight, the room cleared; `room` owed there too, for this one is one hand long; `never` where that wins the run. `heldFight` and
   * `heldNever`: a short cage whose held door would clear the room, so the forfeit lands next turn if the cage bursts, and
   * as `fight` or `never` if he holds the door.
   */
  readonly lands?: "turn" | "fight" | "room" | "never" | "heldFight" | "heldNever";
};

/**
 * What the door at this turn's end does to a dare still open, as the cage forecasts it (promise 10; T5 r7, looker-screen
 * S6: the screen said the door shuts on one beside two dares on three, and not that it loses both): `won` or `lost` by
 * a door that shuts, `burst` lost by a burst, `held` won if he holds the door and lost if he lets the cage burst,
 * `open` lost if he lets it burst and still open if he holds it; null where no door shuts as the turn ends (an empty cage
 * judges nothing), and where the door that loses it wins the run, whose dares then cost nothing. `over`: lost with no door,
 * for the room is one hand long.
 */
export type DareEnd = "won" | "lost" | "burst" | "held" | "either" | "open" | "over" | null;

/** The cards in his hand as a door that has shut counted them; undefined for a burst, and with no door. */
const handSeen = (m: TurnMark | undefined): number | undefined => (m?.kind === "door" ? m.hand : undefined);

/** A dare's fate at this turn's end: `judgedAt`, but for what the run's last door loses, which costs nothing (`landsNow`). */
function dareEnd(es: EncSim, d: OpenDare): DareEnd {
  const end = judgedAt(es, d), lands = landsNow(es);
  if (lands === "room") return end === null ? "over" : end === "open" ? "either" : end;
  return end === "lost" && lands === "never" ? null : end === "either" && lands === "heldNever" ? "open" : end;
}

/** How a dare is judged at this turn's end, from the cage's forecast (`endForecast`) and the panic in it. */
function judgedAt(es: EncSim, d: OpenDare): DareEnd {
  const f = endForecast(es);
  // Nor does one that stays open (Foot in the Door). A door that shuts on nobody judges no dare (cage/rules.ts `door`): SCP-2317 stays in (2026-12-24), or all of them slipped it.
  if (f === null || f.press === "none" || f.press === "holds" || f.press === "open" || (f.press === "shut" && f.heads === 0)) return null;
  if (f.heads === 0) return f.hold === null ? "burst" : "open";
  if (d.tight === true) return f.press === "shut" ? (f.spare <= d.bet ? "won" : "lost") : f.hold === null ? "burst" : "either";
  const met = d.clean !== undefined ? panicNow(es) === 0 : d.empty !== undefined ? handAtEnd(es) === 0 : f.counts >= d.bet;
  if (f.press === "shut") return met ? "won" : "lost";
  if (f.hold === null) return "burst";
  // T5 r8, looker-screen S1: a held door that shuts on too few loses it too, so the line names both ends.
  return met ? "held" : "either";
}

/**
 * Where a forfeit booked now lands: the door at this turn's end clears the room when it shuts on every thing on the
 * board. A short cage ends two ways, so where its held door would clear the room the forfeit lands by the end he takes
 * (A1, unit examples-dare's finding: it said "next turn" where the hold made it owed at the next fight).
 */
function landsNow(es: EncSim): NonNullable<DareView["lands"]> {
  if (oneTurn(es)) return "room";
  const f = endForecast(es);
  if (f === null || f.press === "open" || f.heads === 0 || f.heads < es.enc.enemies.length) return "turn";
  // The Doorman unlocks the first cell he is shut in, and the fight goes on.
  if ((es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.gate?.stage === "one") return "turn";
  const last = lastFight(es);
  if (f.press === "shut") return last ? "never" : "fight";
  return f.hold === null ? "turn" : last ? "heldNever" : "heldFight";
}

/** Why the turn's end loses a tight dare, where it is not why it loses a dare on heads. */
const TIGHT_END_SAID: Partial<Readonly<Record<Exclude<DareEnd, null>, string>>> = {
  lost: "The door at this turn's end has too many bars to spare, and loses it.",
  either: "The turn's end loses it either way: a held door does not win it, and a burst loses it too.",
};

const END_SAID: Readonly<Record<Exclude<DareEnd, null>, string>> = {
  won: "The door at this turn's end wins it.",
  lost: "The door at this turn's end shuts on too few, and loses it.",
  burst: "The cage bursts at this turn's end, and loses it.",
  held: "Hold the door at this turn's end and it is won; let the cage burst and it is lost.",
  either: "The turn's end loses it either way: a held door shuts on too few, and a burst loses it too.",
  open: "Let the cage burst at this turn's end and it is lost; hold the door and it stays open.",
  over: "No door shuts at this turn's end, which ends the room, and so loses it.",
};

/** What the two ends say of a dare on a clean break, where a door loses it by the panic in the cage. */
const CLEAN_END_SAID: Partial<typeof END_SAID> = {
  lost: "The door at this turn's end shuts on a cage that is not calm, and loses it.",
  either: "The turn's end loses it either way: a held door shuts on a cage that is not calm, and a burst loses it too.",
};
/** And of one on an empty hand. */
const EMPTY_END_SAID: Partial<typeof END_SAID> = {
  lost: "The door at this turn's end shuts with cards in your hand, and loses it.",
  either: "The turn's end loses it either way: a held door shuts with cards in your hand, and a burst loses it too.",
};
const endSaid = (d: DareSeen): string => (d.end === undefined || d.end === null ? "" : ` ${(d.clean !== undefined ? CLEAN_END_SAID : d.empty !== undefined ? EMPTY_END_SAID : d.tight === true ? TIGHT_END_SAID : END_SAID)[d.end] ?? END_SAID[d.end]}`);

/** Where a forfeit lands, as a line ends: "lands at the start of next turn". */
const LANDS_SAID: Readonly<Record<NonNullable<DareView["lands"]>, string>> = {
  turn: "lands at the start of next turn",
  fight: "is owed at the next fight, for the door at this turn's end clears the room",
  room: "is owed at the next fight, for this turn ends the room",
  never: "never lands, for the door at this turn's end clears the last room",
  heldFight: "lands at the start of next turn if the cage bursts, and is owed at the next fight if you hold the door, which clears the room",
  heldNever: "lands at the start of next turn if the cage bursts, and never if you hold the door, which clears the last room",
};

/** The text game's lines for the dare's view. */
function dareNarrate(view: Json, words: Words): readonly string[] {
  const v = view as unknown as DareView;
  const money = moneyWord(words);
  const lines: string[] = [];
  const lands = LANDS_SAID[v.lands ?? "turn"];
  for (const d of v.open) {
    const pays = `${d.pays} ${money}`;
    if (d.now === "won") lines.push(`Dare met: it pays ${pays} as the turn ends.`);
    else if (d.now === "lost") lines.push(`Dare lost: a forfeit of ${d.forfeit} health ${lands}.`);
    else lines.push(`Dare: ${betsOn(d, "the next door", "shuts on")}.${d.empty === undefined ? "" : ` ${handNow(d.empty)}`} Won, it pays ${pays}. Lost, a forfeit of ${d.forfeit} health.${endSaid(d)}`);
  }
  for (const n of v.due) lines.push(`A forfeit of ${n} health ${lands}.`);
  return lines;
}

const TELLS: Readonly<Record<DareEvent, (n: number) => string>> = {
  // Told with no number where the dare is on a clean break; one on bars to spare or an empty hand brings its own words.
  taken: (n) => (n === 0 ? `Dare: ${CLEAN_DOOR}.` : `Dare: ${betsOn({ bet: n }, "the next door", "shuts on")}.`),
  // The chassis tells the money on the next line (T5 r4, S26: it was told twice).
  won: () => "Dare won.",
  // A forfeit names its unit, health, wherever it is said (T5 r2, L16).
  lost: (n) => `Dare lost: a forfeit of ${n} health lands at the start of next turn.`,
  owed: (n) => `Dare lost as the room ends: a forfeit of ${n} health is owed at the next fight.`,
  // The chassis says the health it costs on the next line (T5 r3, S14).
  forfeit: () => "The forfeit lands.",
};

/** The dare's line for one of its events. */
function dareTell(ev: MechEvent): string | null {
  return ev.by === DARE && ev.ev in TELLS ? TELLS[ev.ev as DareEvent](ev.n) : null;
}

/** What the run owes, as the run line says it: "owes a forfeit: 7"; null for nothing. */
function owedText(r: DareRun | null): string | null {
  const owed = r?.owed ?? [];
  if (owed.length === 0) return null;
  if (owed.length === 1) return `owes a forfeit: ${owed[0]}`;
  return `owes ${owed.length} forfeits: ${owed.slice(0, -1).join(", ")} and ${owed.at(-1)}`;
}

/**
 * A bet's clause on a card (`cardOp.text`), its stakes on the card before it is played (T5 r4, M10). "dare 7 health for
 * 10 prize money: your next door shuts on 2 or more" (as asked, 2026-12-23: one sentence, its stake first). The cage words the whole card and opens a dare card with
 * this clause (`page.look-alike`).
 *
 * Read for a run (`at`: the game and the relics held), it says the stakes the run's trophies set for the whole run: the
 * forfeit halved under the Stunt Mat and Prize Budget's price on it (A3 r2 referee, G1; L52: every face printed the base
 * stakes under both). Given no run, it says the dare's decided numbers (`DARE_TUNING`), as its rules say them. In a
 * fight's hand it says what a dare taken now costs (`at.now`), the step for each that lies open in it.
 *
 * A3 r1 (judge-true-text 6, B5.21-card-words): 14 words, so the longest dare (Triple Dog Dare, whose draw, put-back, used
 * up and Loud say 26) holds within `cards.words`. The step every dare follows is the rule `dare.step`'s and not the
 * card's (the check's own fix: a rule every card of its kind follows belongs in the rules).
 */
function betText(ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt): string {
  // A word the dare does not hear is `check`'s fault to report; its clause names it as it is.
  if (!isBet(ev)) return `say "${ev}" to the dare`;
  const t = at === undefined ? DARE_TUNING : dareTuning(at.game);
  const relics = at?.held ?? [];
  const lost = `dare ${at?.now ?? forfeitAt(t, 0, relics)} health for`;
  if (typeof n !== "number") return `${lost} ${t.paysPerHead} ${MONEY} for each thing: your next door shuts on ${said((k) => (k === 1 ? "thing" : "things"))} or more`;
  const x = stakeOf(t, ev, n);
  return `${lost} ${x.pays} ${MONEY}: ${betShort(x)}`;
}

/** The Stunt Mat's words, from the rule it reads (TT-0.3); Prize Budget's are its cage half's (cage-side.ts). */
function dareRelicText(_game: Game, relic: Pick<RelicDef, "id">): string | null {
  if (relic.id === trophyId("stunt_mat")) return `${plainSaid("stunt_mat")} A lost dare costs half as much health.`;
  return null;
}

// ---- the module ------------------------------------------------------------------------------------------------------

const T = DARE_TUNING;

/**
 * One rule an entry, as section 6 says it, to the player as the cage's rules are (A1 r1, the verifier's finding 7: they
 * said "he", and `dare.lost` named a forfeit of 7 where a dare taken beside another costs 10 or 13; the forfeit's size is
 * `dare.step`'s alone).
 */
const RULES: readonly MechRule[] = [
  { id: "dare.bet", text: "A dare card bets on the next door you shut: that it holds a number of things or more, that the bars hold it with only a few to spare, that the cage is calm, or that your hand is empty as it shuts. A calm cage has no extra push in it. The card is used up when played." },
  { id: "dare.door", text: "A dare is judged by the first door that shuts after you take it, held or not, in the middle of a turn or at its end. A Hundred Days' door takes no bars, so it never wins a bet on bars to spare. For a bet on an empty hand, every card in your hand as the door shuts counts, also one you can't play." },
  { id: "dare.burst", text: "A burst before its door loses it. A turn that ends with the cage empty judges nothing, and the dare stays open." },
  { id: "dare.won", text: `Won, a dare pays ${T.paysPerHead} ${MONEY} for each thing it bets on, ${T.tightPays} for a bet on bars to spare, ${T.cleanPays} for a bet on a calm cage, or ${T.emptyPays} for a bet on an empty hand.` },
  { id: "dare.lost", text: "Lost, its forfeit of health lands on you at the start of the next turn, or of your next fight if the room ends first." },
  { id: "dare.step", text: `A dare's forfeit is ${T.forfeit} health, and ${T.step} more for each dare still open when you take it. Nothing refuses a dare.` },
  { id: "dare.cleared", text: "As the room ends, each dare that no door has won is lost. In the run's last fight nothing is owed. Nothing else forgives a forfeit." },
  { id: "dare.cage", text: `A dare never touches the cage. It costs you health, or pays you ${MONEY}.` },
];

export const dare: Mechanic = {
  id: DARE,
  role: "risk",
  secondWay: false,
  // Its own state only (13.2). Its bill is a hit on the Beast (`dealHit`) and its pay is prize money (`gainGold`), both
  // through the chassis; Crowd Pleaser's Hype is the cage's, counted from the dare card's own `dared` (13.3).
  writes: [DARE],
  tuning: DARE_TUNING,
  rules: RULES,
  check: (game: Game) => [...tuningFaults(dareTuning(game)), ...Object.values(game.content.cards).flatMap(cardFaults)],
  // No open dares; the forfeits the run owes land at this fight's first turn. `mat` is no longer read (A3 r1: the Stunt
  // Mat halves a forfeit as its dare is taken); types.ts keeps it until the integrator drops it.
  init: (_es, run) => ({ open: [], due: run === null ? [] : [...dareRunOf(run).owed], mat: false }) satisfies DareState,
  run: {
    init: (): Json => ({ owed: [] }) satisfies DareRun,
    // The forfeits booked and not yet landed are owed, and so is any dare still open as a fight is lost. A won fight's
    // dares still open (a room cleared by a door in the middle of a turn, after which no turn end runs) are judged here
    // by that turn's marks, before the case pays: met, paid; else lost and owed (G3, LN248). The run's earlier debt was
    // booked into this fight as it started, so this replaces it.
    close: (es, s, r) => {
      if (s === null) return r;
      const d = dareOf(s);
      if (es.enc.outcome === "victory") settle(es, d, true);
      // The run is won: a forfeit booked before it falls away too.
      const owed = es.enc.outcome === "victory" && lastFight(es) ? [] : [...d.due, ...d.open.map((x) => x.forfeit)];
      return { owed, ...(d.paid === undefined ? {} : { paid: d.paid }) } satisfies DareRun;
    },
    // In a fight the run's debt has moved into the fight (it lands at the first turn's start), so the run line says
    // nothing of it there (ask T4-owed-line); the fight's own lines say what is due.
    carried: (_game, r, fight) => (fight !== undefined && fight.s !== null ? null : owedText(r as DareRun | null)),
  },
  hooks: {
    // Before the cage's start (the engine's order): every open dare reads this turn's marks from the first, as the cage
    // is about to empty them; then the forfeits due land. Those owed from the last fight wait for `afterDraw`.
    turnStart: (es, s) => {
      const d = dareOf(s);
      for (const x of d.open) x.from = 0;
      // A room one hand long has no second turn to land one in: `close` carries it on.
      if (es.enc.turn > 1 && !oneTurn(es)) land(es, d);
    },
    // A fight's first turn has begun, the Block his trophies start it with on him: the forfeits owed land now. A reader,
    // 2026-12-25: they landed first, and that Block came too late to stop any of it.
    afterDraw: (es, s) => {
      const d = dareOf(s);
      if (es.enc.turn !== 1 || d.due.length === 0) return;
      const hp = es.run.hp;
      land(es, d);
      d.took = hp - es.run.hp;
    },
    // After the cage's turn end (the engine's order): each dare the turn's marks judge is paid or billed. A turn end that
    // wins the fight judges every dare still open, as the close would.
    turnEnd: (es, s) => {
      if (es.enc.outcome === "loss") return;
      settle(es, dareOf(s), es.enc.outcome === "victory" || oneTurn(es));
    },
  },
  cardOp: {
    // A bet opens a dare judged by the first door after it; its forfeit rises by the step for each dare still open.
    apply: (es, s, ev, n, at) => {
      if (!isBet(ev)) throw new Error(`the dare hears only a bet, not "${ev}" (dare.check)`);
      const d = dareOf(s);
      const t = dareTuning(es.game);
      const x = stakeOf(t, ev, n);
      d.open.push({ ...x, forfeit: forfeitFor(es, openNow(es, d).length), card: at.card, from: turnMarks(es).length });
      emit(es, "taken", x.clean === undefined ? n : 0, at.card, x.tight === true || x.empty === true ? () => `Dare: ${betsOn(x, "the next door", "shuts on")}.` : undefined);
    },
    text: betText,
    // Regression (a reader, 2026-12-25): a second dare costs 10 and a third 13, and the card in his hand said 7 till it was taken.
    now: (es, s) => ({ n: forfeitFor(es, openNow(es, dareOf(s)).length), was: forfeitFor(es, 0) }),
  },
  value: (es, s, runWorth) => dareValue(es, dareOf(s), runWorth),
  relicWorth: dareRelicWorth,
  cardWorth: dareCardWorth,
  // TT-0.3: its trophies worded from the data its rules read. The cage words a trophy first (core `moduleRelicText`),
  // and words Prize Budget whole through its family (cage-side.ts), so this words the Stunt Mat.
  relicText: dareRelicText,
  // What a dare's part of a card grows with (LN38: `scales` on both modules): nothing. A bet is its own head count and a
  // won dare pays by the bet alone; what a dare card's cage operations grow with is the cage's to state.
  scales: () => [],
  counts: DARE_COUNTS,
  cardText: () => null,
  observe: (es, s) => {
    const d = dareOf(s);
    const marks = turnMarks(es);
    const view: DareView = {
      open: d.open.map((x) => {
        const now = judge(x, marks);
        return {
          bet: x.bet,
          forfeit: x.forfeit,
          pays: x.pays,
          now,
          ...(now === "open" ? { end: dareEnd(es, x) } : {}),
          ...(x.tight === true ? { tight: true as const } : {}),
          ...(x.clean === true ? { clean: true as const } : {}),
          ...(x.empty === true ? { empty: handSeen(marks[x.from]) ?? es.enc.piles.hand.length } : {}),
        };
      }),
      due: [...d.due],
      ...(d.took === undefined ? {} : { took: d.took }),
      mat: null,
      lands: landsNow(es),
      next: { forfeit: forfeitFor(es, openNow(es, d).length), most: mostAtDoor(es) },
    };
    return view as unknown as Json;
  },
  narrate: dareNarrate,
  tell: dareTell,
};
