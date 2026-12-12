// `dare`, the risk module (synthesis 5 and 11.2): a dare card's bet, judged on the pen's heard `shut` events, paid in
// prize money, its forfeit a hit on the Beast a turn later or at the next fight's first turn. It writes none of the
// pen's state (L62; promise 18). Owned by the T4 unit "dare": the members' names are the architect's; the unit fills
// each body and keeps the export.
//
// What a dare reads of the pen: its `shut` events as a turn ends (their head counts), and the pen's public list of the
// things behind its door (`inside`), where `value` counts who a shut at the next press would catch. It writes its own
// state, the Beast's health (a forfeit, core `dealHit`), the run's gold (a won dare, core `gainGold`) and, under the
// fork arm "two-for-cards", the chassis's effects stored for the next turn (a won dare's two cards). Crowd Pleaser's
// Fright is the pen's to land, through its own scare, so Fright past a nerve is panic (T5 r2, looker-rules finding 4:
// landed here as a hit, it bypassed the pen and its panic was lost).
//
// "The door shuts on two" is one shut door catching two (the card's words, 3 and 5): a dare is met by the biggest head
// count one `shut` caught at a press since it was taken. sim.py sums the heads caught since (`s.total - since`), so
// there two doors of one meet a bet of two; here they do not.

import type { Amount, CardDef, CardUid, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { dealHit, emitMech, gainGold } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { CardData, DareRun, DareState, DareTuning, OpenDare, PenState, TrophyKey } from "../types.ts";
import { DARE, PEN } from "../types.ts";
import { DARE_TUNING, dareTuning } from "./tuning.ts";

/** The dare's fight state, as the contract hands it over. */
export const dareOf = (s: Json): DareState => s as unknown as DareState;
/** What the run owes, as the contract hands it over. */
export const owedOf = (r: Json): DareRun => r as unknown as DareRun;

/** The dare's fight state, as the contract hands it over. */
const fightOf = (s: Json): DareState => s as unknown as DareState;

/** The dare's public events (11.2 `tell`): what the narration says and a screen stamps. */
export type DareEvent = "taken" | "won" | "wonCards" | "lost" | "owed" | "forfeit" | "mat";

/** Crowd Pleaser's Fright on every loose thing for each open dare (5): the pen lands it (pen/index.ts `turnStart`). */
export const PLEASER = 1;
/** Under the fork arm "two-for-cards" (draft-1's dare): every dare bets on two, and a won one draws two more next turn. */
export const DRAFT1 = { bet: 2, cards: 2 } as const;

/**
 * A dollar, in the leaf's unit (one point of the Beast's health): the leaf reads an optional step's gold so (sim
 * eval.ts `EVAL_WEIGHTS.optionalGold`). Stated here, not imported, so the pack never loads the sim; the dare's test
 * holds it to the leaf's.
 */
export const GOLD_WORTH = 0.1;
/** A card drawn next turn, in health, under "two-for-cards": the simulation's price of draft-1's two cards (sim.py `DARE_WIN`, 2 for two). */
export const CARD_WORTH = 1;
/**
 * The share of an unmet dare's forfeit `value` takes off when a shut at the next press would meet it: the press that
 * judges it is the player's own, so half the forfeit stands for the bars that may not hold and the hold he gives up.
 * A draft weight (sim.py prices the same dare at 0.7 of its forfeit near and 1.3 far); T5 reads the share of dares
 * played and won (fork `dare`).
 */
export const NEAR_OFF = 0.5;

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
/** A head count as the card says it: "two"; past ten, the number. */
export const headWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);

const has = (es: EncSim, k: TrophyKey): boolean => es.run.relics.includes(trophyId(k));

/** The pen's public list of the things behind its door, or none when the pen keeps no state. */
function behindTheDoor(es: EncSim): readonly number[] {
  const pen = es.enc.mech?.[PEN] as Partial<PenState> | null | undefined;
  return pen?.inside ?? [];
}

/** The biggest head count one shut door caught among the pen's events a turn end heard (0 for none). */
export function biggestShut(heard: readonly MechEvent[]): number {
  return heard.reduce((best, ev) => (ev.by === PEN && (ev.ev === "shut" || ev.ev === "locked") ? Math.max(best, ev.n) : best), 0);
}

/**
 * The biggest door a dare has seen shut: `bestShut` is the biggest head count the last press heard, and that press
 * came after every dare due at the next one. A dare taken this turn has seen no press until this turn's ends (the
 * fight is in the things' turn after it).
 */
export function seenBy(es: EncSim, s: DareState, d: OpenDare): number {
  return d.by <= es.enc.turn || es.enc.phase === "enemy" ? s.bestShut : 0;
}

/** What a won dare pays, by the tuning's rule: gold, or cards; twice under Double or Nothing. */
function paid(es: EncSim, d: OpenDare): number {
  return d.pays * (has(es, "double") ? 2 : 1);
}

const emit = (es: EncSim, ev: DareEvent, n: number, card?: number, say?: () => string): void =>
  emitMech(es, DARE, ev, n, say, card === undefined ? undefined : { card: card as CardUid });

/** A dare judged: won, it pays now; lost, its forfeit is booked for the next turn's start (owed, if the room is clear). */
function judge(es: EncSim, s: DareState, d: OpenDare, seen: number, cleared: boolean): void {
  const t = dareTuning(es.game);
  if (seen >= d.bet) {
    const n = paid(es, d);
    if (t.rule === "by-card") {
      // The gold is told once, by the chassis's line for it (T5 r4, S26), and Double or Nothing by its name (S25).
      emit(es, "won", n, d.card, has(es, "double") ? () => "Dare won, and Double or Nothing pays it twice." : undefined);
      gainGold(es, n);
      return;
    }
    // Draft-1's pay: n more cards at the next turn's start, through the chassis's effects stored for a turn (core's
    // `delay` operation does the same). A fight won first never draws them.
    emit(es, "wonCards", cleared ? 0 : n, d.card);
    if (!cleared) es.enc.delayed.push({ effect: [{ op: "draw", n }], source: { src: "card", card: d.card as CardUid, attack: false }, turn: es.enc.turn + 1 });
    return;
  }
  emit(es, cleared ? "owed" : "lost", d.forfeit, d.card);
  s.due.push({ at: es.enc.turn + 1, n: d.forfeit });
}

// ---- content data ------------------------------------------------------------------------------------------------

/** Every `{ op: "mech", id: "dare" }` operation in a face's effect, nested ones included. */
function dareOps(x: unknown, out: { readonly ev: unknown; readonly n: unknown }[] = []): { readonly ev: unknown; readonly n: unknown }[] {
  if (Array.isArray(x)) for (const y of x) dareOps(y, out);
  else if (x !== null && typeof x === "object") {
    const o = x as Readonly<Record<string, unknown>>;
    if (o["op"] === "mech" && o["id"] === DARE) out.push({ ev: o["ev"], n: o["n"] });
    else for (const v of Object.values(o)) dareOps(v, out);
  }
  return out;
}

function tuningFaults(t: DareTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.dare";
  for (const k of ["forfeit", "step"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (!Number.isInteger(t.paysPerHead) || t.paysPerHead < 1)
    out.push({ code: "tuning", path: `${path}.paysPerHead`, message: `paysPerHead is ${t.paysPerHead}: a won dare pays a whole number of 1 or more for each head of its bet, or it names no pay` });
  if (t.rule !== "by-card" && t.rule !== "two-for-cards") out.push({ code: "tuning", path: `${path}.rule`, message: `rule is ${String(t.rule)}: "by-card" or "two-for-cards"` });
  return out;
}

/** A card's faults as the dare reads it: each dare operation is a bet on a whole number of things, and a dare card names one at each face. */
function cardFaults(def: CardDef): MechFault[] {
  if (def.type === "junk") return [];
  const out: MechFault[] = [];
  const group = (def.mech?.[PEN] as CardData | undefined)?.group;
  for (const tier of ["base", "upgraded"] as const) {
    const path = `cards.${def.id}.${tier}`;
    const ops = dareOps(def[tier]);
    for (const op of ops) {
      if (op.ev !== "bet") out.push({ code: "word", path, message: `${def.name} says "${String(op.ev)}" to the dare, which hears only "bet"` });
      else if (!Number.isInteger(op.n) || (op.n as number) < 1)
        out.push({ code: "bet", path, message: `${def.name}'s bet is ${JSON.stringify(op.n)}: a dare bets on a whole number of things, 1 or more` });
    }
    if (group === "dare" && !ops.some((op) => op.ev === "bet"))
      out.push({ code: "bet", path, message: `${def.name} is a dare card with no bet: it names no head count for the door, so it names nothing it pays` });
  }
  return out;
}

// ---- its worth at the search's leaf --------------------------------------------------------------------------------

/**
 * What the dare's state is worth where a search stops (11.2 `value`), in the leaf's unit: each open dare its pay if
 * the bet is as good as met (gold at the leaf's price of a dollar), else minus its forfeit, less as the catch it asks
 * for comes near (the things in the pen and those at their nerve, who a shut at the next press would catch); the
 * forfeits booked, whole, but the one the Stunt Mat will take. A won fight's leaf carries what is owed. It reads and
 * writes nothing else.
 */
export function dareValue(es: EncSim, s: DareState): number {
  const mat = has(es, "stunt_mat");
  const booked = [...s.due].sort((a, b) => a.at - b.at).map((x) => x.n);
  // The Stunt Mat takes the first forfeit to land: this fight's while it is unspent, the next fight's once this is won.
  const free = mat && booked.length > 0 && (es.enc.outcome === "victory" || !s.mat) ? booked[0]! : 0;
  let v = free - booked.reduce((a, n) => a + n, 0);
  if (es.enc.outcome === "victory") return v - s.open.reduce((a, d) => a + d.forfeit, 0);
  const worth = dareTuning(es.game).rule === "by-card" ? GOLD_WORTH : CARD_WORTH;
  const inside = behindTheDoor(es);
  const near = inside.length + es.enc.enemies.filter((e) => e.hp <= 0 && !inside.includes(e.uid)).length;
  for (const d of s.open) {
    if (seenBy(es, s, d) >= d.bet) v += paid(es, d) * worth;
    else v -= d.forfeit * (1 - NEAR_OFF * Math.min(1, near / d.bet));
  }
  return v;
}

// ---- what a player sees --------------------------------------------------------------------------------------------

/**
 * `observe`'s view (11.2): each open dare with its bet, its forfeit, what it pays, the turn it is judged at the end of
 * (0 this turn, 1 the next) and whether a door has already met it; each forfeit booked (it lands at the next turn's
 * start); and the dare's trophies.
 */
export type DareView = {
  readonly open: readonly { readonly bet: number; readonly forfeit: number; readonly pays: number; readonly turns: number; readonly met: boolean }[];
  readonly due: readonly number[];
  readonly pays: "gold" | "cards";
  /** The Stunt Mat: null without it, true while it will take this fight's first forfeit. */
  readonly mat: boolean | null;
  /** Crowd Pleaser's Fright on every loose thing at the next turn's start (0 without it). */
  readonly cheer: number;
};

// The run's money is prize money in this game's words (bible/plan.ts; the client's bar and Nan's hatch), never gold:
// one money with two names read as two (the lookers, T7 r1 p1, 2026-12-11). The chassis's own "+10 gold" line waits on
// ask T4-money-words.
const MONEY = "prize money";
const payText = (n: number, pays: DareView["pays"]): string => (pays === "gold" ? `${n} ${MONEY}` : `${n} more cards next turn`);
const byText = (turns: number): string => (turns <= 0 ? "this turn" : "next turn");

/** The text game's lines for the dare's view. */
export function dareNarrate(view: Json): readonly string[] {
  const v = view as unknown as DareView;
  const lines: string[] = [];
  for (const d of v.open)
    lines.push(
      d.met
        ? `Dare met: the door shut on ${headWord(d.bet)}. It pays ${payText(d.pays, v.pays)} at the end of ${byText(d.turns)}.`
        : `Dare: the door shuts on ${headWord(d.bet)} by the end of ${byText(d.turns)}. Won, it pays ${payText(d.pays, v.pays)}. Lost, a forfeit of ${d.forfeit} health.`,
    );
  for (const n of v.due) lines.push(`A forfeit of ${n} health lands at the start of next turn.`);
  // Said only while a dare is open or a forfeit is due (T5 r3, S20: it stood on fights whose deck held no dare).
  if (v.mat === true && v.open.length + v.due.length > 0) lines.push("The Stunt Mat takes the first forfeit this fight.");
  if (v.cheer > 0) lines.push(`At the start of next turn every loose thing takes ${v.cheer} Fright from Crowd Pleaser.`);
  return lines;
}

const TELLS: Readonly<Record<DareEvent, (n: number) => string>> = {
  taken: (n) => `Dare: the door shuts on ${headWord(n)} by the end of next turn.`,
  // The chassis tells the gold on the next line ("+10 gold, 10 in all."; T5 r4, S26: it was told twice).
  won: () => "Dare won.",
  wonCards: (n) => (n > 0 ? `Dare won: ${n} more cards next turn.` : "Dare won as the room clears."),
  // A forfeit names its unit, health, wherever it is said (T5 r2, L16).
  lost: (n) => `Dare lost: a forfeit of ${n} health lands at the start of next turn.`,
  owed: (n) => `Dare lost as the room clears: a forfeit of ${n} health is owed at the next fight.`,
  // The chassis says the health it costs on the next line ("You take 10 (not an attack)."; T5 r3, S14).
  forfeit: () => "The forfeit lands.",
  mat: (n) => `The Stunt Mat takes the forfeit of ${n} health.`,
};

/** The dare's line for one of its events. */
export function dareTell(ev: MechEvent, _words?: Words): string | null {
  return ev.by === DARE && ev.ev in TELLS ? TELLS[ev.ev as DareEvent](ev.n) : null;
}

/** What the run owes, as the run line says it: "owes a forfeit: 7"; null for nothing. */
export function owedText(r: DareRun): string | null {
  if (r.owed.length === 0) return null;
  if (r.owed.length === 1) return `owes a forfeit: ${r.owed[0]}`;
  return `owes ${r.owed.length} forfeits: ${r.owed.slice(0, -1).join(", ")} and ${r.owed.at(-1)}`;
}

/**
 * A bet's clause on a card (11.2): "dare: shut the door on two this turn or next for 10 prize money, or lose 7 health, 3 more
 * per dare open", in the screen's words (T5 r3, S13: the card said "my next turn" and the Dare line "next
 * turn"). Its stakes are on the card before it is played (T5 r4, M10: they showed only once it
 * was), at the dare's decided numbers (`DARE_TUNING`), as its rules say them: a card's words are given no game.
 */
export function betText(ev: string, n: Amount, said: (noun: (n: number) => string) => string): string {
  // A word the dare does not hear is `check`'s fault to report; its clause names it as it is.
  if (ev !== "bet") return `say "${ev}" to the dare`;
  const heads = typeof n === "number" ? headWord(n) : said((k) => (k === 1 ? "thing" : "things"));
  const pays = typeof n === "number" ? `${DARE_TUNING.paysPerHead * n} ${MONEY}` : `${DARE_TUNING.paysPerHead} ${MONEY} a head`;
  // Said in fewer words than the rules' (the integrator, 2026-12-11): the stakes cut the end of Last to Leave's text in
  // the hand at every size (screen.clipping); "this turn or next" is the rules' "by the end of your next turn".
  return `dare: shut the door on ${heads} this turn or next for ${pays}, or lose ${DARE_TUNING.forfeit} health, ${DARE_TUNING.step} more per dare open`;
}

// ---- the module ------------------------------------------------------------------------------------------------------

const T = DARE_TUNING;

const RULES: readonly MechRule[] = [
  { id: "dare.bet", text: "A dare card bets that the door shuts on a number of things at once, by the end of your next turn. The door you shut as the turn you take it ends counts, and so does the next one." },
  { id: "dare.won", text: `Won, a dare pays ${T.paysPerHead} ${MONEY} for each thing it bets on, as it is judged at the end of your next turn.` },
  { id: "dare.lost", text: `Lost, its forfeit of ${T.forfeit} health lands on you at the start of the turn after.` },
  { id: "dare.step", text: `Each dare still open when you take another raises the new one's forfeit by ${T.step}. Nothing refuses a dare.` },
  { id: "dare.cleared", text: "A dare open as the room clears is judged then. Lost, its forfeit is owed, and lands at the start of your next fight's first turn. Nothing forgives a forfeit." },
  { id: "dare.pen", text: `A dare never touches the pen: it costs you health, or pays you ${MONEY}.` },
];

export const dare: Mechanic = {
  id: DARE,
  role: "risk",
  secondWay: false,
  // Its own state only. Its bill is a hit on the Beast (dealHit) and its pay is prize money (gainGold), both the
  // chassis's; "gold" and "player" name those chassis parts, and draft-1's pay a draw the chassis stores for the next
  // turn ("delayed"). Crowd Pleaser's Fright is the pen's.
  writes: [DARE, "player", "gold", "delayed"],
  tuning: DARE_TUNING as unknown as Json as Readonly<Record<string, Json>>,
  rules: RULES,
  check: (game: Game) => [...tuningFaults(dareTuning(game)), ...Object.values(game.content.cards).flatMap(cardFaults)],
  // No open dares; the forfeits the run owes land at this fight's first turn.
  init: (_es, run) => {
    const owed = run === null ? [] : owedOf(run).owed;
    return { open: [], bestShut: 0, due: owed.map((n) => ({ at: 1, n })), mat: false } satisfies DareState;
  },
  run: {
    init: () => ({ owed: [] }) satisfies DareRun,
    // The forfeits booked and not yet landed (a dare lost as the room cleared among them), and any dare no press
    // judged, are owed. The run's earlier debt was booked into this fight as it started, so this replaces it.
    close: (_es, s, r) => {
      if (s === null) return r;
      const d = dareOf(s);
      return { owed: [...d.due.map((x) => x.n), ...d.open.map((x) => x.forfeit)] } satisfies DareRun;
    },
    carried: (_game, r) => owedText(owedOf(r)),
  },
  hooks: {
    // Before the pen's start (the engine's order): the forfeits due land, the Stunt Mat taking this fight's first. The
    // pen's start then lands Crowd Pleaser's Fright for each dare still open.
    turnStart: (es, s) => {
      const d = fightOf(s);
      const turn = es.enc.turn;
      const landing = d.due.filter((x) => x.at <= turn);
      d.due = d.due.filter((x) => x.at > turn);
      for (const x of landing) {
        if (es.enc.outcome !== null) return;
        if (has(es, "stunt_mat") && !d.mat) {
          d.mat = true;
          emit(es, "mat", x.n);
          continue;
        }
        emit(es, "forfeit", x.n);
        dealHit(es, { src: "case" }, null, { unit: "player" }, x.n, false);
      }
    },
    // After the pen's press (the engine's order), on a turn end that wins the fight too: each dare due now is judged
    // on the doors shut since it was taken, and as the room clears every dare still open is judged.
    turnEnd: (es, s, end) => {
      if (es.enc.outcome === "loss") return;
      const d = fightOf(s);
      const now = biggestShut(end.heard);
      const cleared = es.enc.outcome === "victory";
      const open: OpenDare[] = [];
      for (const x of d.open) {
        if (x.by > es.enc.turn && !cleared) {
          open.push(x);
          continue;
        }
        judge(es, d, x, x.by <= es.enc.turn ? Math.max(d.bestShut, now) : now, cleared);
      }
      d.open = open;
      d.bestShut = now;
    },
  },
  cardOp: {
    // A bet opens a dare judged at the end of the next turn; its forfeit rises by the step for each dare already open.
    apply: (es, s, ev, n, at) => {
      if (ev !== "bet") throw new Error(`the dare hears only "bet", not "${ev}" (dare.check)`);
      const d = fightOf(s);
      const t = dareTuning(es.game);
      const bet = t.rule === "by-card" ? n : DRAFT1.bet;
      const pays = t.rule === "by-card" ? t.paysPerHead * bet : DRAFT1.cards;
      d.open.push({ bet, by: es.enc.turn + 1, forfeit: t.forfeit + t.step * d.open.length, pays, card: at.card });
      emit(es, "taken", bet, at.card);
    },
    text: betText,
  },
  value: (es, s) => dareValue(es, fightOf(s)),
  // What a dare's part of a card grows with (LN38: `scales` on both modules): nothing. A bet is its own head count and a
  // won dare pays by the bet alone; what a dare card's pen operations grow with is the pen's to state.
  scales: () => [],
  observe: (es, s) => {
    const d = fightOf(s);
    const view: DareView = {
      open: d.open.map((x) => ({ bet: x.bet, forfeit: x.forfeit, pays: paid(es, x), turns: x.by - es.enc.turn, met: seenBy(es, d, x) >= x.bet })),
      due: d.due.map((x) => x.n),
      pays: dareTuning(es.game).rule === "by-card" ? "gold" : "cards",
      mat: has(es, "stunt_mat") ? !d.mat : null,
      // The dares open at the next turn's start: those this turn's press does not judge.
      cheer: has(es, "pleaser") ? PLEASER * d.open.filter((x) => x.by > es.enc.turn).length : 0,
    };
    return view as unknown as Json;
  },
  narrate: dareNarrate,
  tell: dareTell,
};
