// What a card of her hand comes to if she plays it now, all of it and however often it goes off: it is played on a copy, and
// what came is told off that. The numbers on the card are these (`data.ts` `lineHeld`, `words.ts`, `glance.ts`, cardop.ts `readerNow`), so
// whatever does it again, and whatever the place, her parts and her Styles add to it, is in them without being known here.
//
// Regression (played through, 2026-12-24): Overrotate, free and so done twice under the Twin Tail, said that it takes 3
// health and took 6; at a grind spot a Handrail said 4 Block and gave 7, and a Five-O that went twice said 4 and gave 20.

import type { CardUid, EncSim, EventLog } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, defOf, encSim, playCard, redrawPiles } from "../../../../packages/core/src/index.ts";
import { lineOf } from "../state.ts";
import type { ActKey, Bar, Clause, Tried } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, emptyBar } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { askedAs, clausesOf, countsFirst, standing } from "./effects.ts";
import { spotCounts } from "./spots.ts";
import { counts, shareNext, worn } from "./stale.ts";

/** What her play brings, whatever it comes from: the Block she gained, the cards she drew, the energy she got, the health she lost, and what hit her for it. */
type Heard = { block: number; draw: number; energy: number; lost: number; hits: number };

function hears(heard: Heard): EventLog {
  let short = false;
  return {
    enabled: true,
    emit(e) {
      // What she pays in health for want of energy is the card's cost, and stands there.
      const cost = short;
      short = e.e === "mech" && e.by === LINE && e.ev === LINE_EV.fired && e.about?.relic === "blood_tape";
      if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) heard.block += e.delta;
      else if (e.e === "cardMoved" && (e.from === "unseen" || e.from === "window") && e.to === "hand") heard.draw += 1;
      else if (e.e === "energy" && e.delta > 0) heard.energy += e.delta;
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

/** Whether a card says a Block with a number of its own, and not only so much for each of something. */
const saysBlock = (clauses: readonly Clause[], effect: readonly { readonly op: string }[]): boolean => effect.some((o) => o.op === "block") || clauses.some((c) => c.on === "play" && c.do.some((d) => d.act === "block" && d.per === undefined));

/** `goes`: how often it goes off (`brings.ts`); `netted`: the health a net of the place's takes for it, which its stamp says. */
export function triedNow(es: EncSim, uid: CardUid, goes: number, netted: number): Tried {
  const heard: Heard = { block: 0, draw: 0, energy: 0, lost: 0, hits: 0 };
  let copy = es;
  const told = askedAs(uid, () => void (copy = playOnCopy(es, uid, hears(heard))));
  const s = lineOf(copy), was = lineOf(es);
  // How many times over the place counts each: one that lies there for nothing not at all.
  const over = s === null ? () => 1 : ((place) => (c: (typeof told.laid)[number]["card"]): number => (c.stale === true || !counts(c) ? 0 : c.plain ? 1 : place(c)))(spotCounts(copy, s, null));
  const put: Bar = emptyBar();
  for (const { card } of told.laid) for (const k of KINDS) put[k] += card.put[k];
  const inst = es.run.deck[uid], def = inst === undefined ? null : defOf(es.game, es.run, uid), face = def === null || def.type === "junk" ? null : inst!.tier > 0 ? def.upgraded : def.base;
  const clauses = clausesOf(es, uid), first = countsFirst(clauses), reader = def === null ? undefined : cardLineOf(es.game, def)?.reader;
  const pays: ActKey | null = reader?.pays ?? first?.d.act ?? null;
  const count = told.counted.reduce((n, x) => n + (pays === "points" && x.to !== null ? x.n * over(x.to) : x.n), 0);
  // The Block that comes for what it puts on the bar, and for whatever else hears it played; none where Block is points instead.
  const share = was === null ? 1 : shareNext(es, was, uid), times = told.laid.length > 0 ? told.laid.length : goes;
  const own = (face?.effect ?? []).reduce((n, o) => n + (o.op === "block" && typeof o.amount === "number" ? worn(o.amount, share) * times : 0), 0);
  const more = was !== null && standing(es, was, "blockPoints") > 0 ? 0 : heard.block - own - told.block;
  // It joins the Block the card says; where that is only counted, it is in the count.
  const inCount = more !== 0 && pays === "block" && !saysBlock(clauses, face?.effect ?? []);
  return {
    own: told.laid.reduce((n, x) => n + x.own * over(x.card), 0),
    count: told.counted.length === 0 ? null : count + (inCount ? more : 0),
    put: barSize(put) > 0 ? put : null,
    block: inCount ? 0 : more,
    gives: { block: heard.block, draw: heard.draw, energy: heard.energy },
    lost: Math.max(0, heard.lost - netted),
    hits: heard.hits,
    did: Object.fromEntries(told.did),
  };
}
