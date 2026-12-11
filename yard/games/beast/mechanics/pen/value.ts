// What the pen's fight state is worth where a search stops (11.1 `value`; X4-contract "A module's value at the leaf"),
// in the leaf's unit, one point of the Beast's health. Owned by the T4 unit "pen".
//
// The leaf (packages/sim/src/eval.ts `evaluate`) already counts his health after the things' turn, each standing
// thing's health at `FOE_HP` a point and `FOE_STANDS` for standing at all. What lies past the leaf is the pen's to
// price: catches, a held door, the bars against the push, the counts a deck reads. Where the synthesis's words leave a
// size open, the reference is `docs/yard/beast/mechanic/synthesis/sim.py` `value` and `priceOf` (their constants are
// named below with the sim's names). Checked by behaviour (test/value.test.ts), never by a win rate.

import type { CardFace, CardUid, EncSim, EnemyDef } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef, faceOf } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { PenCardEv, PenState, PenTuning, ThingView } from "../types.ts";
import { loudOf, penOps, thingOf } from "./data.ts";
import { panicOf, pushOf } from "./fright.ts";
import { handSize } from "./hand.ts";
import { shownHit, viewOf } from "./port.ts";
import { pressRules } from "./index.ts";
import { holdsOf, openLoss, runners } from "./press.ts";
import { penTuning } from "./tuning.ts";
import { penView } from "./words.ts";

/** The leaf's price of a point of a thing's health, and of a thing standing (eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`). */
export const FOE_HP = 0.6;
export const FOE_STANDS = 4;

/**
 * The share of a catch a held thing is worth while it has a reason to be held (something loose for it to frighten) and
 * the pen is not sure to hold it to the next press (sim.py: a thing in the pen at 0.7 of a caught one). A pen whose bars,
 * after the next turn's rattle, still meet everything that will push at the next press holds a catch the player can
 * take then: it is worth the whole catch (T5 r1, F2). With nothing loose a held door holds for nothing, and a held
 * thing is worth only the hit it loses (LN38).
 */
export const HELD_SHARE = 0.8;

// sim.py `value`: bars at 0.5 as far as they hold the push of what is in and running in (and 6 over), at 0.2 for a share
// of what is on its way; a burst's riled hit half again; the pot, the days and Hype by their readers in the deck; a power down.
const BAR_HELD = 0.5;
const BAR_SOON = 0.2;
const BAR_SLACK = 6;
/** A burst's riled hit: the whole hit and the burst's halves of it, one more half for each burst this fight (S21). */
const riledBy = (s: PenState): number => 1 + ((s.bursts ?? 0) + 1) / 2;
const DAY = 0.05;
const DAY_READ = 0.08;
const POT = 0.08;
const POT_READ = 0.12;
const HYPE_READ = 0.5;
const HYPE_TOP = 30;
const POWER = 3;
// sim.py's `HOLD_PRICE` (5 for each day card of a deck that also reads days, for holding at all) and `priceOf`'s 2 a held
// thing for each held-door card are not priced here (T5 r4, looker-rules finding 2; LN90, LN37 (2)): both paid for owning
// a card, not for what it does this fight. With Head Count, Everybody Back In or Jump Cut in the starter the reference
// player held two moths with the Counting Man loose for a card it never played, threw their bars down at last and lost
// the boss (5, 0 and 2 of 20 against a dead card's 10; with both prices out, 12, 6 and 11). A held door's worth is its
// catch, and what a held-door or day card does is priced when it is played.

/** A thing's own price at the leaf's prices: its nerve and its strain (the Fright and the bars a catch takes), standing. */
function ownPrice(nerve: number, strain: number): number {
  return FOE_HP * (nerve + strain) + FOE_STANDS;
}

function defPrice(es: EncSim, def: EnemyDef, t: PenTuning): number {
  const d = thingOf(es.game, def);
  return ownPrice(def.hp, ((d?.strain ?? 0) * t.strainBps) / 10000);
}

/**
 * What the deck turns a count into (sim.py `priceOf`): its readers of each count, its cards that add days (Jump Cut
 * doubles days and adds none of its own: a deck whose only day card is Jump Cut has no adder, T5 r4), its bars a turn,
 * its noise a turn (the Loud numbers of half the deck, the hand a turn draws: promise 22), and its aimed Fright a turn
 * (its scares' numbers, half of them).
 */
type Deck = { readonly dayRead: number; readonly dayAdd: number; readonly potRead: number; readonly hypeRead: number; readonly barsTurn: number; readonly loudTurn: number; readonly scareTurn: number };

const READS: Readonly<Record<"day" | "pot" | "hype", readonly PenCardEv[]>> = {
  day: ["daysDouble", "frightByDays"],
  pot: ["potDouble", "frightByPot"],
  hype: ["megaphone", "frightByHype", "barsByHype"],
};

function deckOf(es: EncSim): Deck {
  let dayRead = 0;
  let dayAdd = 0;
  let potRead = 0;
  let hypeRead = 0;
  let bars = 0;
  let loud = 0;
  let scare = 0;
  for (const inst of Object.values(es.run.deck)) {
    const def = es.game.content.cards[inst.card];
    if (def === undefined || def.type === "junk") continue;
    const face: CardFace = inst.tier > 0 ? def.upgraded : def.base;
    const evs = penOps(face).map((o) => o.ev as PenCardEv);
    const has = (list: readonly PenCardEv[]) => evs.some((e) => list.includes(e));
    if (has(READS.day)) dayRead++;
    if (evs.includes("days")) dayAdd++;
    if (has(READS.pot)) potRead++;
    if (has(READS.hype)) hypeRead++;
    for (const o of penOps(face)) if (o.ev === "bars" && typeof o.n === "number") bars += o.n;
    for (const o of penOps(face)) if (o.ev === "scare" && typeof o.n === "number") scare += o.n;
    loud += loudOf(face);
  }
  return { dayRead, dayAdd, potRead, hypeRead, barsTurn: bars / 2, loudTurn: loud / 2, scareTurn: scare / 2 };
}

/**
 * The bars the next turn's hand puts up (T5 r3, looker-rules finding 1; LN86, LN90). The next hand is drawn from the
 * draw pile first, which a player can count, and a reshuffle of the discard pile gives the rest: a deck that has just
 * played its bars has few left to draw, and half a deck's bars a turn (`Deck.barsTurn`) is not what the next hand holds.
 * A loud card's noise lands as panic on each thing at its nerve (`atNerve` of them) and pushes the bars as hard, so a
 * bars card is worth only what it puts up past its own noise: a deck of loud bars cannot hold a room already at its
 * nerve with them. An expectation over the pile, which a determinized sample's order does not change.
 */
function barsNext(es: EncSim, t: PenTuning, atNerve: number): number {
  const net = (uid: CardUid): number => {
    const face = faceOf(es.game, es.run, uid);
    if (face === null) return 0;
    const bars = penOps(face).reduce((n, o) => n + (o.ev === "bars" && typeof o.n === "number" ? o.n : 0), 0);
    return Math.max(0, bars - loudOf(face) * atNerve);
  };
  const p = es.enc.piles;
  const pile = [...p.window, ...p.unseen];
  const rest = [...p.discard, ...p.hand.map((h) => h.uid)];
  const h = handSize(pile.length + rest.length, es.enc.turn + 1, es.game.content.tuning.draw, t);
  const sum = (xs: readonly CardUid[]): number => xs.reduce((n, u) => n + net(u), 0);
  if (pile.length >= h) return pile.length === 0 ? 0 : (sum(pile) * h) / pile.length;
  return sum(pile) + (rest.length === 0 ? 0 : (sum(rest) * Math.min(h - pile.length, rest.length)) / rest.length);
}

/**
 * Priced from the game's own rules, never fitted to a win rate: a held thing's coming hits avoided; bars as far as
 * they hold what is in the pen and what is about to run, panic counted and a prize's share taken off; days by what the
 * deck's readers and the lock turn them into; the pot by the nerve it covers, nearest first; Hype with a reader in the
 * deck; a shortfall that will burst, priced by the hits it lets out. A thing caught is worth more than the full room
 * that walks in after it (LN38; X4-contract HR-A: "price a removal above the room it brings in"), so a searching player
 * shuts the last door. It reads and writes nothing else.
 */
export function penValue(es: EncSim, s: PenState): number {
  const t = penTuning(es.game);
  const content = es.game.content;

  // The full room: everything the fight holds, standing, caught or still to come. A catch is worth the whole room and
  // its own price, so no room that walks in after a cleared one is worth leaving the last thing standing for (LN38).
  const caught = es.enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [enemyDef(content, d.enemy)]));
  const waves = caseDef(content, es.enc.caseId).waves;
  const toCome = es.enc.waves.flatMap((w, i) => (w.came > 0 ? [] : (waves[i]?.enemies ?? []).map((slot) => enemyDef(content, slot.enemy))));
  const standing = es.enc.enemies.map((e) => viewOf(es, s, e));
  const room =
    standing.reduce((n, v) => n + ownPrice(v.nerve, (v.strain * t.strainBps) / 10000), 0) +
    [...caught, ...toCome].reduce((n, d) => n + defPrice(es, d, t), 0);
  let v = caught.reduce((n, d) => n + room + defPrice(es, d, t), 0);
  if (es.enc.outcome !== null) return v;

  const deck = deckOf(es);
  const inside = standing.filter((x) => s.inside.includes(x.uid));
  const loose = standing.filter((x) => !s.inside.includes(x.uid));
  const views = new Map(standing.map((x) => [x.uid, x]));
  const running = runners(s, standing, t).map((g) => views.get(g.uid)!);
  const need = [...inside, ...running].reduce((n, x) => n + pushOf(s, x, t), 0);
  const have = holdsOf(s, t);
  const locked = t.hundredDays === "as-given" && s.days >= t.hundred;
  const holds = locked || have >= need;
  const hitOf = (uid: number): number => {
    const e = es.enc.enemies.find((x) => x.uid === uid);
    return e === undefined ? 0 : shownHit(es, e);
  };

  // What the next turn's start does before he plays (2.5, 2.6; T5 r1, F2): each held thing rattles its class's bars off
  // (none under Hold the Door's still), and the scarecrow frightens each loose thing by one for each thing held, so any
  // it puts at its nerve runs in at the next press. A door held over bars that still meet all of that, and that with a
  // turn of the deck's bars could take the biggest thing still loose beside it (any loose thing may be the next one in:
  // every loud card and the scarecrow push them all), is a catch the next press can take, and the bars a shut would
  // throw away stay up for the next thing in. A door held beside a thing it could not take is a burst put off.
  const rattleNext = s.still ? 0 : inside.length === 0 ? openLoss(s, standing, t) : Math.min(s.bars, inside.reduce((n, x) => n + t.rattle[x.cls], 0));
  const scared = t.scarecrow * inside.length;
  const atNerve = (x: ThingView): number => pushOf(s, { ...x, fright: Math.max(x.fright, x.nerve) }, t);
  // Who runs in at the next press though he plays nothing loud: the press's own run on the board the scarecrow leaves, the
  // pot's offer included (T5 r3: a moth 3 short beside a pot of 2 and a scarecrow of 2 was read as staying loose, and the
  // pen that held two burst when the pot brought it in a turn later).
  const scaredBoard = standing.map((x) => (s.inside.includes(x.uid) || x.porter ? x : { ...x, fright: x.fright + scared }));
  const nextRun = new Set([...running.map((x) => x.uid), ...runners(s, scaredBoard, t).map((g) => g.uid)]);
  const coming = (x: ThingView): boolean => nextRun.has(x.uid);
  const needNext = need + loose.filter((x) => !running.some((r) => r.uid === x.uid) && coming(x)).reduce((n, x) => n + atNerve(x), 0);
  // Only a thing a turn can bring to its nerve (the deck's noise and aimed Fright, and the scarecrow) can burst a door
  // held beside it before he shuts it; one far from its nerve is no reason to take the catch now (T5 r3, looker-rules
  // finding 3: with the Counting Man loose at Fright 19 of 225, every moth behind the door was a fifth less than caught,
  // so the reference player shut each one at once, and the days deck's count never rose; LN90).
  const near = (x: ThingView): boolean => x.nerve - x.fright <= deck.loudTurn + deck.scareTurn + scared;
  const biggest = Math.max(0, ...loose.filter((x) => !x.porter && !coming(x) && near(x)).map(atNerve));
  const kept = have - rattleNext;
  const next = barsNext(es, t, loose.filter((x) => !x.porter && coming(x)).length);
  const safe = locked || (kept >= needNext && kept + next >= needNext + biggest);

  // A held door: while the bars hold and something loose is left for it to frighten (the scarecrow) or to wait for,
  // each thing behind it is a catch, a whole one while the pen is safe to the next press and most of one while it is
  // not. With nothing loose, a held door holds out only the room still to come, which is no reason (LN38): a held thing
  // is then worth the hit it loses.
  const reason = loose.length > 0;
  if (holds) {
    const share = safe ? 1 : HELD_SHARE;
    for (const x of inside) v += reason ? share * (room + ownPrice(x.nerve, (x.strain * t.strainBps) / 10000)) : hitOf(x.uid);
  }

  // Bars are worth what they will hold: all of what is in or running in, and a share of what is on its way.
  const share = new Map<number, number>();
  let left = s.pot;
  for (const x of [...loose].sort((a, b) => a.nerve - a.fright - (b.nerve - b.fright))) {
    const got = Math.min(left, Math.max(0, x.nerve - x.fright));
    share.set(x.uid, got);
    left -= got;
  }
  const soon = loose
    .filter((x) => !running.some((r) => r.uid === x.uid))
    .reduce((n, x) => n + pushOf(s, x, t) * Math.min(1, (x.fright + (share.get(x.uid) ?? 0)) / Math.max(1, x.nerve)) ** 2, 0);
  // The bars the next rattle takes are not there for the next press. Panic is no reason for a bar: what is in or running
  // in pushes with it, so each point of it is a bar spent for nothing, priced as one (T5 r2: once a card could aim at a
  // thing at its nerve, finding L1, a leaf that read panic as more for its bars to hold paid the reference player to
  // frighten a thing past its nerve, and it played Found You! worse than a dead card; LN90).
  const panic = [...inside, ...running].reduce((n, x) => n + (t.panic === "on" ? panicOf(s, x.uid) : 0), 0);
  const calm = need - panic;
  v += BAR_HELD * Math.min(kept, calm + BAR_SLACK) + BAR_SOON * Math.min(Math.max(0, kept - calm - BAR_SLACK), soon + BAR_SLACK) - BAR_HELD * panic;

  // A thing frightened before the pen can take it (T5 r1; LN37 (2), LN90: Found You! played on the Counting Man before
  // the bars could hold him lost the act it should have won). Fright never comes off, and every loud card frightens
  // every loose thing, the deck's bars cards among them: the turns he needs to put up the bars it pushes with beside
  // what is coming already, a turn of the deck's bars at a time, each make a turn of the deck's noise. A thing that noise
  // brings to its nerve before the bars are up runs in short and bursts the pen, or he waits under the room's hits,
  // quiet. The worst such thing costs those turns' hits, never more than its burst.
  const roomFor = kept - needNext + next;
  const looseHits = loose.reduce((n, x) => n + hitOf(x.uid), 0);
  const insideHits = inside.reduce((n, x) => n + hitOf(x.uid), 0);
  // Under a burst that keeps Fright (`t.burst` "stays"), what bursts runs straight back in at its nerve to a pen of no
  // bars: when that pushes more than every bar the deck holds, put up in one turn, no hand can ever hold it, the pen
  // bursts at every press after and the room's riled hits land every turn until he falls. Such a burst costs the fight,
  // all his health, never a single burst (T5 r2, looker-rules finding 2; LN90: the reference player played the whole
  // hand into the Counting Man with the starter and a Tally, burst, and lost in a burst at every press).
  const loops = (push: number): boolean => t.burst === "stays" && push > 2 * deck.barsTurn;
  const fight = Math.max(0, es.run.hp);
  let worst = 0;
  for (const x of loose) {
    if (x.porter || coming(x)) continue;
    const short = atNerve(x) - roomFor;
    if (short <= 0) continue;
    const turns = Math.ceil(short / Math.max(1, deck.barsTurn));
    if (x.nerve - x.fright > deck.loudTurn * turns) continue;
    const burst = loops(needNext + atNerve(x)) ? fight : 8 + BAR_HELD * have + riledBy(s) * (insideHits + hitOf(x.uid));
    worst = Math.max(worst, Math.min(burst, turns * looseHits));
  }
  v -= worst;

  // The next press: what is in the pen, what runs in and what the scarecrow brings to its nerve push `needNext`, against
  // the bars the rattle leaves and the next hand's bars. Short of that the pen bursts at the next press, its bars lost
  // and everything in it out and riled, and under "stays" a push past every bar the deck holds bursts at every press
  // after: the fight. A pen that is short now but that the next hand mends costs those bars. Before T5 r3 the bars to
  // come were half the deck's, and a pen that held now was never short at the next press: the reference player held
  // three moths at Act 3's size with a draw pile of loud bars to come, and burst at every press after (looker-rules
  // finding 1, the days deck of twenty-four losing 8 of 20 Hall Moths fights; LN90).
  if (!locked && !es.run.relics.includes(trophyId("ceiling"))) {
    const comes = [...inside, ...loose.filter(coming)];
    if (comes.length > 0 && needNext - kept > next) v -= loops(needNext) ? fight : 8 + BAR_HELD * have + comes.reduce((n, x) => n + riledBy(s) * hitOf(x.uid), 0);
    else if (!holds) v -= 6 + 0.4 * (need - have) + (running.length > 0 ? 3 * inside.length : 0);
  }

  // The counts, by what the deck reads them into: the days toward the lock, the pot by the nerve it can cover, Hype.
  const top = Math.max(0, ...loose.map((x) => x.nerve));
  v += (DAY + DAY_READ * (deck.dayRead > 0 && deck.dayAdd > 0 ? deck.dayRead : 0)) * Math.min(s.days, t.hundred);
  v += (POT + POT_READ * deck.potRead) * Math.min(s.pot, top);
  v += HYPE_READ * deck.hypeRead * Math.min(s.hype, HYPE_TOP);
  v += s.megaphone ? POWER : 0;
  if (s.chain > 0) v += chainPrice(es, s, t, standing, have, deck.barsTurn, hitOf);
  return v;
}

/**
 * Everybody Back In down (7.4; T5 r1, F12; LN37 (2), LN90): each thing that runs in frightens every loose thing for each
 * thing in the pen, and Fright never comes off, so as a fight goes on the room comes in at one press, past its nerve.
 * Read by running the press itself, held, on a copy of the board with every loose thing at its nerve. When the pen and a
 * turn of the deck's bars hold all of that, the chain catches the room in one press and is worth a power. When they do
 * not, every loud card brings the burst nearer, and the player can only wait under the room's hits while he puts up
 * bars a turn at a time: then the chain costs those turns' hits, never more than the burst they put off. Played with
 * the bars to hold the room it pays; played before, it is the card's own trap (first-timer-a played it first and called
 * it strong; the reference player played it into a room near its nerve and lost the act).
 */
function chainPrice(es: EncSim, s: PenState, t: PenTuning, standing: readonly ThingView[], have: number, barsTurn: number, hitOf: (uid: number) => number): number {
  const loose = standing.filter((x) => !x.porter && !s.inside.includes(x.uid));
  if (loose.length === 0) return POWER;
  const board = standing.map((x) => (loose.includes(x) ? { ...x, fright: Math.max(x.fright, x.nerve) } : x));
  const view = penView(board, new Map(), s, t, pressRules(es));
  const short = view.pushAtPress - view.holds - barsTurn;
  if (short <= 0) return POWER;
  const comes = view.things.filter((x) => x.inside || x.runs !== null);
  const burst = 8 + BAR_HELD * have + comes.reduce((n, x) => n + riledBy(s) * hitOf(x.uid), 0);
  const waiting = Math.ceil(short / Math.max(1, barsTurn)) * loose.reduce((n, x) => n + hitOf(x.uid), 0);
  return -Math.min(burst, waiting);
}
