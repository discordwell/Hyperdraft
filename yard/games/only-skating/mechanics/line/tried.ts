// What a card of her hand comes to if she plays it now, all of it and however often it goes off: it is played on a copy, and
// what came is told off that. The numbers on the card are these (`data.ts` `lineHeld`, `words.ts`, `glance.ts`, cardop.ts `readerNow`), so
// whatever does it again, and whatever the place, her parts and her Styles add to it, is in them without being known here.
//
// Regression (played through, 2026-12-24): Overrotate, free and so done twice under the Twin Tail, said that it takes 3
// health and took 6; at a grind spot a Handrail said 4 Block and gave 7, and a Five-O that went twice said 4 and gave 20.

import type { CardUid, EncSim, EventLog, LogEntry } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, defOf, encSim, legalActions, playCard, redrawPiles, step } from "../../../../packages/core/src/index.ts";
import { lineOf } from "../state.ts";
import type { ActKey, Bar, Clause, LineCard, LineState, Tried } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, emptyBar } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { askedAs, clausesOf, countsFirst, standing } from "./effects.ts";
import { timesNow } from "./landing.ts";
import type { Piece } from "./multiplier.ts";
import { pieceOf } from "./multiplier.ts";
import { spotCounts, spotCountsSays } from "./spots.ts";
import { counts, shareNext, worn } from "./stale.ts";

/** What her play brings, whatever it comes from: the Block she gained, the cards she drew, the energy she got and all that went, the health she lost, and what hit her for it. */
type Heard = { block: number; draw: number; energy: number; spent: number; lost: number; hits: number; /** All of it took all her health, and Bail Money paid for her: the coin she had, and what she stands up at. */ bail: { coin: number; to: number } | null; /** A card nobody has seen came up. */ turned: boolean };

function hears(heard: Heard): EventLog {
  let short = false, coin = 0;
  return {
    enabled: true,
    emit(e) {
      // What she pays in health for want of energy is the card's cost, and stands there.
      const cost = short;
      short = e.e === "mech" && e.by === LINE && e.ev === LINE_EV.fired && e.about?.relic === "blood_tape";
      if (e.e === "gold" && e.delta < 0) coin = -e.delta;
      if (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.fired && e.about?.relic === "bail_money") heard.bail = { coin, to: e.n };
      if (e.e === "cardMoved" && (e.from === "unseen" || e.from === "window")) heard.turned = true;
      if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) heard.block += e.delta;
      else if (e.e === "cardMoved" && (e.from === "unseen" || e.from === "window") && e.to === "hand") heard.draw += 1;
      else if (e.e === "energy") heard[e.delta > 0 ? "energy" : "spent"] += Math.abs(e.delta);
      else if (e.e === "hit" && e.target.unit === "player") heard.hits += e.amount - (e.taken ?? 0);
      else if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause !== "damage" && !cost) heard.lost -= e.delta;
    },
    open() {},
    close() {},
    take: () => [],
  };
}

const SILENT: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

/** Plays a card of her hand on a copy, for what energy she has (the place may ask what is left of it), and gives the copy back. */
export function playOnCopy(es: EncSim, card: CardUid, log: EventLog = SILENT): EncSim {
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  const copy = encSim({ game: es.game, state, log });
  // Whatever she is being asked just now waits, and the card that asks it.
  copy.enc.pending = copy.enc.piles.resolving = null;
  playCard(copy, card, null);
  return copy;
}

/** The play gone through to its end: whatever the card asks of her is answered with a card of hers, for what it does only once she has answered. */
function answered(copy: EncSim, log: EventLog): EncSim {
  const heard = (x: LogEntry): void => ("block" in x ? x.children.forEach(heard) : log.emit(x));
  let at = copy;
  for (let i = 0; i < 20 && at.enc.pending !== null && at.enc.outcome === null; i++) {
    const legal = legalActions(at.game, at.state), l = legal.find((x) => x.action.t !== "doneChoosing") ?? legal[0], r = l === undefined ? null : step(at.game, at.state, l.action, { events: true });
    if (r === null || !r.ok || r.state.screen.screen !== "encounter") break;
    (r.events as unknown as readonly LogEntry[]).forEach(heard);
    at = encSim({ game: at.game, state: r.state, log });
  }
  return at;
}

/** Whether a card says a Block with a number of its own, and not only so much for each of something. */
const saysBlock = (clauses: readonly Clause[], effect: readonly { readonly op: string }[]): boolean => effect.some((o) => o.op === "block") || clauses.some((c) => c.on === "play" && c.do.some((d) => d.act === "block" && d.per === undefined));

/** A card of her hand played on a copy: what that comes to; how many times over the place counts each of the times it then lies in the line, none for one that lies there for nothing; and what the place says of one it counts otherwise than once. */
export type Played = { readonly now: Tried; readonly over: readonly number[]; /** The same of what its words add for each of something, by where that lies. Null where they add nothing so. */ readonly words: number | null; readonly hushed: readonly number[]; /** How many of its points are there for the first of the line (`effects.ts` `jammedAt`). */ readonly jam: number; readonly says: string | null; /** What it adds to the multiplier; null for nothing, and where that hangs on an answer of hers or on a card nobody has seen. */ readonly piece: Piece | null };
/** `goes`: how often it goes off (`brings.ts`); `netted`: the health a net or the prices of the place take for it, which its stamp says. */
export function triedNow(es: EncSim, was: LineState, uid: CardUid, goes: number, netted: number): Played {
  const heard: Heard = { block: 0, draw: 0, energy: 0, spent: 0, lost: 0, hits: 0, bail: null, turned: false };
  let copy = es, asks = false;
  const told = askedAs(uid, () => {
    const log = hears(heard);
    copy = playOnCopy(es, uid, log);
    asks = copy.enc.pending !== null;
    copy = answered(copy, log);
  });
  // Each time as it lies in the line once all of it is done; a card that has landed the line by then lay behind what was in it.
  const s = lineOf(copy), his = s?.watched?.hand != null && was.watched?.hand == null ? [s.watched.hand.card] : [], mine = (all: LineState | null): readonly LineCard[] => (all?.cards ?? []).filter((c) => c.uid === (uid as number));
  // The turn's first is in the long hand, with all it brings (marks.ts).
  const then = [...his.filter((c) => c.uid === (uid as number)), ...mine(s).slice(mine(was).length)], stays = then.length === told.laid.length, laid = told.laid.map((x, i) => ({ own: x.own, card: stays ? then[i]! : x.card }));
  const at = stays ? copy : es, line = stays ? s! : { ...was, cards: [...was.cards, ...laid.map((x) => x.card)] }, place = spotCounts(at, line, null);
  const over = (c: LineCard): number => (c.stale === true || !counts(c) ? 0 : c.plain ? 1 : place(c));
  const odd = laid.find(({ card }) => !card.plain && place(card) !== 1);
  const put: Bar = emptyBar();
  for (const { card } of laid) for (const k of KINDS) put[k] += card.put[k];
  // The line she had lies there yet, with this card on it and no other.
  const lies = s !== null && stays && s.cards.length === was.cards.length + laid.length, before = timesNow(es, was), after = lies ? timesNow(copy, s) : before;
  const unsure = asks || (heard.turned && [...before, ...after].some((p) => p.what === "hand")), piece = lies && !unsure ? pieceOf(before, after) : null;
  const inst = es.run.deck[uid]!, def = defOf(es.game, es.run, uid), face = def.type === "junk" ? null : inst.tier > 0 ? def.upgraded : def.base;
  const clauses = clausesOf(es, uid), pays: ActKey | null = cardLineOf(es.game, def)?.reader?.pays ?? countsFirst(clauses)?.d.act ?? null;
  const overOf = (to: LineCard): number => over(laid[told.laid.findIndex((y) => y.card === to)]?.card ?? to);
  // What its words add lies on one of its times each: all of a Full Send that goes off twice on the first, which has had her energy.
  const adds = told.counted.reduce((n, x) => n + (x.to === null ? 0 : x.n), 0), scores = told.counted.reduce((n, x) => n + (x.to === null ? 0 : x.n * overOf(x.to)), 0);
  const count = told.counted.reduce((n, x) => n + (pays === "points" && x.to !== null ? x.n * overOf(x.to) : x.n), 0);
  // The Block that comes for what it puts on the bar, and for whatever else hears it played; none where Block is points instead.
  const share = shareNext(es, was, uid).n, times = laid.length > 0 ? laid.length : goes;
  const own = (face?.effect ?? []).reduce((n, o) => n + (o.op === "block" && typeof o.amount === "number" ? worn(o.amount, share) * times : 0), 0);
  const more = standing(es, was, "blockPoints") > 0 ? 0 : heard.block - own - told.block;
  // It joins the Block the card says; where that is only counted, it is in the count.
  const inCount = more !== 0 && pays === "block" && !saysBlock(clauses, face?.effect ?? []);
  return {
    now: {
      own: laid.reduce((n, x) => n + x.own * over(x.card), 0),
      count: told.counted.length === 0 ? null : count + (inCount ? more : 0),
      put: barSize(put) > 0 ? put : null,
      block: inCount ? 0 : more,
      gives: { block: heard.block, draw: heard.draw, energy: heard.energy },
      spent: heard.spent,
      lost: Math.max(0, heard.lost - netted),
      hits: heard.hits,
      ...(heard.bail === null ? {} : { bail: heard.bail }),
      did: Object.fromEntries(told.did),
    },
    over: laid.map((x) => over(x.card)),
    words: adds === 0 ? null : scores / adds,
    jam: told.laid.reduce((n, x) => n + x.jam, 0),
    // A time that had nothing of its own to score, before the one that has all its words add, takes nothing off it.
    hushed: laid.flatMap((x, i) => (x.card.stale === true && (x.own !== 0 || i === laid.length - 1 || told.counted.some((y) => y.to === told.laid[i]!.card)) ? [i] : [])),
    says: odd === undefined ? null : spotCountsSays(at, line, odd.card),
    piece: piece === null || piece.adds === 0 ? null : piece,
  };
}
