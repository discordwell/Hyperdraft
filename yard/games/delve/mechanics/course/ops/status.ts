// Family `status` (A3 r1; part P-quarry): the ops that put on, read, spend and carry a status (synthesis 12.2 S1 to S8),
// and the port's status verbs over core (`applyStatus`, `loseHp`). The statuses themselves are the game's table
// (content/statuses.ts, P-quarry's too): Rise and Cracks under their own ids, Undermined and Blinded under core's classic
// `exposed` and `shaken` (types.ts `StatusWord`; content/statuses.ts `STATUS_ID`). Cracks never fall (synthesis 5);
// what they do is core's (a damage-over-time status, rule 77), so this family puts them on and reads them, and its price
// at the leaf is `statusAtLeaf` below, since the classic price stops at the foe's life. A tick a card makes names the card
// as its source; the tick at a foe's own turn start names none until ask A3-tick-credit lands.
//
// Every number a card puts on is a Size read at the tier the card fires at (bold B9, the referee's finding 1): a rider
// that stands (Brittle Ground) at the tier its own block fires at this Work.

import type { CardUid, EncSim, EnemyUid, StatusStacks, UnitRef } from "../../../../../packages/core/src/index.ts";
import { RULE_FACTORS, applyStatus, changeStacks, differentStatuses, enemyByUid, loseBlock, loseHp, mechFoeBleeds, statusKit, statusNameIn, statusesOf } from "../../../../../packages/core/src/index.ts";
import { STATUSES, STATUS_ID } from "../../../content/statuses.ts";
import type { FoeRef, OpOf, StatusUnit, StatusWord, Who } from "../../types.ts";
import { comesForward } from "../../noise/index.ts";
import type { ScaleWord } from "../scales.ts";
import { amountAt, sizeAt, standingTier, stepsAt } from "../tiers.ts";
import type { Reading } from "../value.ts";
import { WHO_WORDS, giveWords, hitWords } from "../who.ts";
import { SCALE_OF, countAtLeaf, countWords, reachedAtLeaf, works } from "./counts.ts";
import { REACHED, is, reachesBlock } from "./family.ts";
import type { Family, FireCtx, PortSlice, StandCtx } from "./family.ts";

// ---- what a status is, by its word ------------------------------------------------------------------------------------

/** A status's name as every text names it, from the game's table (L52: words from data). */
export const statusName = (w: StatusWord): string => statusNameIn(STATUSES, STATUS_ID[w]);

/** Whether a status does damage over time (core `overTime`, rule 77): what a tick (S3) makes it do now. */
export const ticksDamage = (w: StatusWord): boolean => statusKit(STATUSES).byId.get(STATUS_ID[w])?.behaviour === "overTime";

// ---- the words ---------------------------------------------------------------------------------------------------------

/** "twice its", "3 times the foe's": a multiple of a count, as a person says it. */
/** One point of a status, as a card says it after "per": "per Crack", "per Blinded". */
export const oneOf = (w: StatusWord): string => statusName(w).replace(/s$/, "");

// ---- the leaf ----------------------------------------------------------------------------------------------------------

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, written out: a value import of value.ts closes a cycle through ops/index.ts). */
const FOE_HP = 0.6;
/**
 * The foe turns a Crack is priced over at the leaf: it never falls, so it ticks at every turn its foe has left, and the
 * leaf reads fights of about four turns (value.ts `TURNS_A_FIGHT`), the Work that put it on already gone. Draft.
 */
export const CRACK_TICKS = 3;
/** Wren's hits a Work, as the leaf prices a point of Rise on her: about half the course's blocks hit. Draft. */
const RISE_HITS = 3;
/** A turn's rough work on the front foe (value.ts's horizon: 0.7 of a course of the place's cards). */
const rowWork = (r: Reading): number => 0.7 * r.c.len * r.b.m;
const foesNamed = (who: Who, r: Reading): number => (who === "front" || who === "farthest" ? Math.min(1, r.b.foes) : who === "night" ? r.b.night : r.b.foes);

/** HP that `n` of a status put on `targets` foes (or Wren, `self`) is worth at the leaf, at one Work. */
function stacksWorth(w: StatusWord, n: number, targets: number, self: boolean, r: Reading): number {
  if (n <= 0) return 0;
  switch (w) {
    case "cracks":
      return self ? 0 : FOE_HP * n * CRACK_TICKS * targets;
    case "rise":
      return self ? FOE_HP * n * RISE_HITS : 0;
    // Its factor on the row's hits for one turn, on the foe the row hits most: the front one.
    case "undermined":
      return self || targets === 0 ? 0 : FOE_HP * (RULE_FACTORS.exposed / 10000 - 1) * rowWork(r);
    // Its factor on each foe's hits for one turn, at most the foes' hits a turn.
    case "blinded":
      return self ? 0 : Math.min(r.b.threat, (r.b.threat / Math.max(1, r.b.foes)) * targets * (1 - RULE_FACTORS.shaken / 10000));
  }
}

/**
 * What the statuses on the fight are worth at the search's leaf beyond what the chassis's leaf reads (core's classic four
 * by key, sim eval.ts): each foe's Cracks, the health they will take over the turns it has left, never more than its
 * health; and Wren's Rise, on the hits she will make. The course's `value` adds it (value.ts, P-roads's: the integrator
 * joins it), so the searching player lays a Wedge for what it puts on and not for nothing.
 */
export function statusAtLeaf(es: EncSim): number {
  if (es.enc.outcome !== null) return 0;
  const cracks = STATUS_ID.cracks;
  let v = 0;
  let foeHp = 0;
  for (const e of es.enc.enemies) {
    v += FOE_HP * Math.min(e.hp, ((e.statuses as StatusStacks)[cracks] ?? 0) * CRACK_TICKS);
    foeHp += e.hp + e.block;
  }
  // The A3 r1 fixer (2026-12-12; fights.every-fight-ends): Wren's Rise is worth no more than the foes' health it can
  // take. Unbounded, each Spit on Your Hands was worth more than any hit: with the King down and one of his folk left,
  // the searching player laid Spit on Your Hands for 70 Works and never struck (the census's T2, Regular dev seed 1000570).
  v += FOE_HP * Math.min(foeHp, ((es.enc.player.statuses as StatusStacks)[STATUS_ID.rise] ?? 0) * RISE_HITS);
  return v;
}

// ---- the Work ----------------------------------------------------------------------------------------------------------

/** The units a status op names: Wren for `self`, else the foes `who` names now. */
const unitsOf = (x: FireCtx, who: Who | "self"): StatusUnit[] => (who === "self" ? ["wren"] : x.foes(who));

/**
 * Fault Line's carry (S8 `carryStatus`): for each thing standing that carries a status, a foe that fell holding it gives
 * the new front foe its stacks. Called by the Work's strike for a fall to a hit (family.ts `onFall`), and by a tick this
 * family makes (`tick`), which is no hit.
 */
function carryFall(x: StandCtx, op: OpOf<"carryStatus">, foe: FoeRef, held: Readonly<Partial<Record<StatusWord, number>>>): void {
  const n = held[op.status] ?? 0;
  if (n <= 0 || x.port.foes().includes(foe)) return;
  const front = x.front(x.thing) ?? x.port.foes()[0];
  if (front !== undefined) {
    if (op.status === "cracks") x.port.emit("passedOn", n, { card: x.thing.uid, foe: front });
    x.port.status(front, op.status, n, x.thing.uid);
  } else if (op.status === "cracks" && !x.port.over()) x.c.adrift = { n: (x.c.adrift?.n ?? 0) + n, by: x.thing.uid };
}

/** After a tick: each carrier standing acts on the foes the tick felled (they fell to no hit, so the strike's riders did not). */
function carryTicked(x: FireCtx, fell: readonly { readonly foe: FoeRef; readonly held: Readonly<Partial<Record<StatusWord, number>>> }[]): void {
  if (fell.length === 0) return;
  for (const thing of x.c.built.filter(works)) {
    const data = x.r.data(thing.card);
    for (const o of data.ops) if (o.op === "carryStatus") for (const f of fell) carryFall({ ...x, thing, data }, o, f.foe, f.held);
  }
}

/** Each status a foe holds now, by its word. */
const heldBy = (x: FireCtx, foe: FoeRef): Partial<Record<StatusWord, number>> => ({ rise: x.port.stacks(foe, "rise"), cracks: x.port.stacks(foe, "cracks"), undermined: x.port.stacks(foe, "undermined"), blinded: x.port.stacks(foe, "blinded") });

// ---- the ops -----------------------------------------------------------------------------------------------------------

/** A part in percent, before "the health" (Every Weak Spot). */
const shareWords = (n: number): string => ({ 50: "half", 75: "3/4 of", 100: "all", 150: "1½ times" })[n] ?? `${n}% of`;

/** The Cracks on the front foe, as the measure reads them (scales.ts `SCALES.cracksFront`, by way of ops/counts.ts). */
const cracksScale = (w: StatusWord): readonly ScaleWord[] => (w === "cracks" ? [SCALE_OF.cracksFront] : []);

export const STATUS_OPS: Family<"status" | "statusPer" | "tick" | "double" | "copyStatus" | "hitStatus" | "hitLost" | "strip" | "guardHits" | "statusOnHits" | "statusLifts" | "statusByNext" | "carryStatus"> = {
  // S1 (Wedge, Undercut, Collapse, Undermine, Spit on Your Hands, Moonstone; Rock Drill on the face): its size at the card's tier.
  status: {
    part: "P-quarry",
    fields: { who: is.or(is.who, is.word("self")), status: is.status, stacks: is.or(is.size, is.steps) },
    fire: (op, x) => {
      const n = amountAt(x.r.t, op.stacks, x.tier, x.s.tier);
      if (n <= 0) return;
      for (const u of unitsOf(x, op.who)) if (u === "wren" || !x.w.stopped.has(u)) x.port.status(u, op.status, n, x.s.uid);
    },
    words: (op, s) => (op.who !== "self" ? `${giveWords(op.who, `${s.n(op.stacks)} ${statusName(op.status)}`)}${s.each}` : op.status === "rise" ? `your hits do ${s.n(op.stacks)} more, all fight` : `gain ${s.n(op.stacks)} ${statusName(op.status)}${s.each}`),
    // A thing that stands puts it on at every Work (Moonstone).
    worth: (op, _n, thing, r) => stacksWorth(op.status, amountAt(r.t, op.stacks, thing.tier, thing.tier), op.who === "self" ? 1 : foesNamed(op.who, r), op.who === "self", r),
    scales: () => [],
  },
  // S2 (Pen Them In by the walls, Bright as Day by the lights): its size for each of its count, as the Work counts it.
  statusPer: {
    part: "P-quarry",
    fields: { who: is.who, status: is.status, count: is.counted, per: is.size },
    fire: (op, x) => {
      const n = sizeAt(x.r.t, op.per, x.tier) * x.count(op.count, { built: x.self });
      if (n <= 0) return;
      for (const f of x.foes(op.who)) x.port.status(f, op.status, n, x.s.uid);
    },
    words: (op, s) => `${giveWords(op.who, `${s.n(op.per)} ${statusName(op.status)}`)} per ${countWords(op.count)}${s.each}`,
    worth: (op, n, thing, r) => stacksWorth(op.status, sizeAt(r.t, op.per, thing.tier) * countAtLeaf(r.c, r.data, op.count, n), foesNamed(op.who, r), false, r),
    scales: (op) => (op.count === "own" ? [] : [SCALE_OF[op.count]]),
  },
  // S3 (Split the Stone): a damage-over-time status does its damage now, as at its foe's turn start, with the card as its
  // source (core `loseHp`; Guard does not stop it). A status that does no damage over time does nothing here.
  tick: {
    part: "P-quarry",
    fields: { who: is.who, status: is.status },
    fire: (op, x) => {
      if (!ticksDamage(op.status)) return;
      const fell: { foe: FoeRef; held: Partial<Record<StatusWord, number>> }[] = [];
      for (const f of x.foes(op.who)) {
        if (!x.port.foes().includes(f)) continue;
        const n = x.port.stacks(f, op.status);
        if (n <= 0) continue;
        const held = heldBy(x, f), had = x.port.toFell?.(f) ?? 0;
        x.port.lose(f, n, x.s.uid);
        // Its Guard is as it was: what is gone is health.
        if (x.port.foes().includes(f)) x.w.lost.push({ foe: f, card: x.s.uid, n: had - (x.port.toFell?.(f) ?? had) });
        if (!x.port.foes().includes(f)) {
          x.c.fallen = (x.c.fallen ?? 0) + 1;
          fell.push({ foe: f, held });
        }
        if (x.port.over()) return;
      }
      carryTicked(x, fell);
    },
    words: (op) => (ticksDamage(op.status) ? `${WHO_WORDS[op.who]} loses health for its ${statusName(op.status)} now` : `${WHO_WORDS[op.who]}'s ${statusName(op.status)} does nothing more now`),
    // No card that stands holds it: a move's worth is what its Work did, which the leaf already reads.
    worth: () => 0,
    scales: (op) => cracksScale(op.status),
  },
  // S4 (Crack It Open): each foe named gains as many as it holds.
  double: {
    part: "P-quarry",
    fields: { who: is.who, status: is.status },
    fire: (op, x) => {
      for (const f of x.foes(op.who)) {
        const n = x.port.stacks(f, op.status);
        if (n > 0) x.port.status(f, op.status, n, x.s.uid);
      }
    },
    words: (op) => `double the ${statusName(op.status)} on ${WHO_WORDS[op.who]}`,
    worth: () => 0,
    scales: (op) => cracksScale(op.status),
  },
  // S5 (Cracks Spread): each foe named but the front one gains the front foe's stacks.
  copyStatus: {
    part: "P-quarry",
    fields: { from: is.word("front"), to: is.who, status: is.status },
    fire: (op, x) => {
      const front = x.front();
      if (front === undefined) return;
      const n = x.port.stacks(front, op.status);
      if (n <= 0) return;
      for (const f of x.foes(op.to)) if (f !== front) x.port.status(f, op.status, n, x.s.uid);
    },
    words: (op) => `${op.to === "every" ? "every other foe" : WHO_WORDS[op.to]} gains as many ${statusName(op.status)} as the front one has`,
    worth: () => 0,
    scales: (op) => cracksScale(op.status),
  },
  // S6 (Shatter): one hit for `per` times the foe's stacks, read before the hit; with `clear` the stacks are spent as it
  // lands, before its harm, so a foe the hit fells carries none of them on (Fault Line), and a foe that stops it keeps
  // them (2026-12-22, course/foes).
  hitStatus: {
    part: "P-quarry",
    fields: { who: is.who, status: is.status, per: is.or(is.whole, is.size), clear: is.bool },
    fire: (op, x) => {
      const all = x.foes(op.who);
      for (const f of all) {
        if (!x.port.foes().includes(f)) continue;
        const amount = amountAt(x.r.t, op.per, x.tier, x.s.tier) * x.port.stacks(f, op.status);
        x.hit([f], () => amount, { ...(op.clear ? { spends: op.status } : {}), ...x.sweep(all) });
        if (x.port.over()) return;
      }
    },
    words: (op, s) => {
      const [n, front] = [s.n(op.per), op.who === "front"];
      const hit = n === 1 ? `hit${front ? "" : ` ${WHO_WORDS[op.who]}`} for ${front ? "the foe's" : "its"} ${statusName(op.status)}` : hitWords(op.who, `${n} per ${oneOf(op.status)}`);
      return `${hit}${op.clear ? `. ${front ? "The foe" : "It"} loses them` : ""}`;
    },
    worth: () => 0,
    scales: (op) => cracksScale(op.status),
  },
  // Every Weak Spot (2026-12-24; it hit once for each different status on the foe, and no card asked which block it lies on):
  // half of what the cards before it did to the front foe this Work, once more. Its own hits are not in it, or going twice
  // it would feed itself.
  hitLost: {
    part: "P-quarry",
    fields: { who: is.who, share: is.whole },
    fire: (op, x) => {
      const all = x.foes(op.who), share = stepsAt(op.share, x.s.tier);
      for (const f of all) {
        const lost = x.w.lost.reduce((n, l) => (l.foe === f && l.card !== x.s.uid ? n + l.n : n), 0);
        x.hit([f], () => Math.floor((lost * share) / 100), x.sweep(all));
        if (x.port.over()) return;
      }
    },
    words: (op, s) => `hit ${op.who === "front" ? "" : `${WHO_WORDS[op.who]} `}for ${shareWords(s.n(op.share))} the health ${op.who === "front" ? "the front foe" : "it"} has lost this turn`,
    worth: () => 0,
    scales: () => [],
  },
  // S8 (Take Down a Peg; Break Guard's Guard waits on ask A3-block-strip, and the port refuses it until then).
  strip: {
    part: "P-quarry",
    fields: { who: is.who, what: is.oneOf(["rise", "guard"]), gain: is.opt((v) => v === true) },
    fire: (op, x) => {
      for (const f of x.foes(op.who)) {
        const n = x.port.strip(f, op.what);
        if (op.what === "guard") x.port.foesAsk?.stripped(f, { card: x.s.uid, block: x.b, width: x.s.width }, n);
        if (op.gain !== true || n <= 0) continue;
        if (op.what === "guard") x.port.guard(n);
        else x.port.status("wren", op.what, n, x.s.uid);
      }
    },
    words: (op) => `${op.gain === true ? "take all" : "take away"} ${WHO_WORDS[op.who]}'s ${op.what === "guard" ? "Guard" : statusName(op.what)}`,
    worth: () => 0,
    scales: () => [],
  },
  // Drop Your Guard (2026-12-24; it hit for all the Guard Wren had, and lay last in every row): every card to its right that gives
  // Guard hits with it (work.ts `turned`), so what lies left of it still guards.
  guardHits: {
    part: "P-quarry",
    fields: { more: is.whole },
    holds: true,
    fire: (op, x) => void x.w.drops.push({ end: x.end, more: stepsAt(op.more, x.s.tier) }),
    words: (op, s) => `guard hits the front foe instead, this turn, when a card to its right gives it${s.n(op.more) === 0 ? "" : `. Each hits for ${s.n(op.more)} more`}`,
    worth: () => 0,
    scales: () => [],
  },
  // S8, a rider (Brittle Ground by any card's hits; bold B6): it does nothing as it fires;
  // while it stands on the course, each hit a card to its right lands gives its foe, if it still stands, its size at the
  // tier the rider fired at this Work.
  statusOnHits: {
    part: "P-quarry",
    fields: { at: is.word("right"), status: is.status, stacks: is.size, from: is.opt(is.count) },
    fire: () => undefined,
    holds: true,
    // A3 r2 (bold R5; B5.24-routes, L124, LN297): with `from`, a hit gives its foe the status only when the foe already
    // holds `from` of it, so the starter's own hits feed nothing until a card the player takes has cracked the foe.
    onHit: (op, x, hit) => {
      const t = x.thing;
      if (!reachesBlock(op.at, t, hit.block) || !x.port.foes().includes(hit.foe)) return;
      if (op.from !== undefined && x.port.stacks(hit.foe, op.status) < op.from) return;
      const n = sizeAt(x.r.t, op.stacks, standingTier(t));
      if (n > 0) x.port.status(hit.foe, op.status, n, t.uid);
    },
    words: (op, s) => {
      const hits = op.at === "next" ? "each hit of the next card gives" : "each hit to its right gives";
      // The number by its name: "gives a foe with Cracks 10 more" was read as harm (a reader, 2026-12-25).
      return `${hits} ${s.n(op.stacks)} ${statusName(op.status)}${op.from === undefined ? "" : " to a foe that has some"}`;
    },
    // Each block to its right a hit at each Work, each giving its size to one foe; with
    // `from`, on a foe already cracked, which the leaf cannot see (ops/counts.ts `countAtLeaf`), so at half the hits.
    worth: (op, _n, thing, r) =>
      thing.at < 0 ? 0 : stacksWorth(op.status, sizeAt(r.t, op.stacks, thing.tier) * reachedAtLeaf(op.at, thing, r.c.len) * (op.from === undefined ? 1 : 0.5), Math.min(1, r.b.foes), false, r),
    // A3 r2 (bold R5): it grows with the Cracks on the foes, so the routes measure reads it as a scaler.
    scales: (op) => cracksScale(op.status),
  },
  // 2026-12-22, a rider (Rock Breaker; it gave Cracks on an edge's hits, beside Brittle Ground, which does on any): an
  // edge's hit is more for each of the status on its foe as it lands, before Rise and Undermined, so with Brittle Ground
  // each hit makes the next one bigger.
  statusLifts: {
    part: "P-quarry",
    fields: { at: is.word("right"), status: is.status, per: is.whole },
    fire: () => undefined,
    holds: true,
    liftsHit: (op, x, hit) => (!reachesBlock(op.at, x.thing, hit.block) || !hit.edge ? 0 : stepsAt(op.per, x.thing.tier) * x.port.stacks(hit.foe, op.status)),
    words: (op, s) => `${op.at === "next" ? "if the next card is a tool, it hits" : "tools to its right hit"} +${s.n(op.per)} per ${oneOf(op.status)}`,
    // An edge on half the blocks to its right, each hit more by what the front foe holds now, or by one card's worth of it
    // while it holds none (the deck that took the Bar cracks it).
    worth: (op, _n, thing, r) => (thing.at < 0 || r.b.foes === 0 ? 0 : FOE_HP * stepsAt(op.per, thing.tier) * Math.max(r.b.m, op.status === "cracks" ? (r.b.cracks ?? 0) : 0) * 0.5 * reachedAtLeaf(op.at, thing, r.c.len)),
    scales: (op) => cracksScale(op.status),
  },
  // 2026-12-22 (Wedge, Starter Crack): the hits of the next card give their foes the status (work.ts `give`): Wedge's size on
  // every hit, wherever it lands, for many small ones; Starter Crack's "dealt" on the first alone, for one big one.
  statusByNext: {
    part: "P-quarry",
    fields: { at: is.word("next"), status: is.status, stacks: is.or(is.size, is.word("dealt")) },
    fire: (op, x) => {
      const stacks = op.stacks === "dealt" ? op.stacks : sizeAt(x.r.t, op.stacks, x.tier);
      for (const b of x.reach(op.at, x.end)) x.w.onHits[b]!.push({ by: x.s.uid, status: op.status, stacks });
    },
    words: (op, s) =>
      op.stacks !== "dealt"
        ? `each hit of ${REACHED[op.at]} gives ${s.n(op.stacks)} ${statusName(op.status)}`
        : op.at === "next"
          ? `the next card's first hit also gives that many ${statusName(op.status)}`
          : `the first hit of each card to its right also gives that many ${statusName(op.status)}`,
    worth: () => 0,
    scales: () => [],
  },
  // S8, a rider (Fault Line): while it stands, a foe that falls in the Work (to a card's hit or tick) holding the status
  // gives the new front foe its stacks. 2026-12-22: passon.ts does it for every other fall, and for the next to come in
  // where none stands; until then this road's own way to fell a foe, its Cracks as its turn starts, lost them all.
  carryStatus: {
    part: "P-quarry",
    fields: { status: is.status, to: is.word("front") },
    fire: () => undefined,
    holds: true,
    onFall: (op, x, foe, held) => carryFall(x, op, foe, held),
    // A3 r2 (the true-text C12): the front foe gains them, also when a foe behind it fell.
    words: (op) => `a fallen foe's ${statusName(op.status)} go to the next`,
    // What it carries waits on a foe falling with the status on it while another stands: a share of one foe's worth.
    worth: (op, _n, _thing, r) => (r.b.foes > 1 ? stacksWorth(op.status, r.b.m, 1, false, r) / 2 : 0),
    scales: () => [],
  },
};

// ---- the real port -----------------------------------------------------------------------------------------------------

/** A unit as core names it. */
const unitRef = (u: StatusUnit): UnitRef => (u === "wren" ? { unit: "player" } : { unit: "enemy", uid: u as EnemyUid });
/** Whether a unit is on the board: Wren always, a foe while it stands. */
const here = (es: EncSim, u: StatusUnit): boolean => u === "wren" || enemyByUid(es, u as EnemyUid) !== null;
/** A unit's stacks of a status by its id, 0 for a foe that has fallen. */
const stacksOf = (es: EncSim, u: StatusUnit, w: StatusWord): number => (here(es, u) ? ((statusesOf(es, unitRef(u)) as StatusStacks)[STATUS_ID[w]] ?? 0) : 0);

/** The real port's status verbs (port.ts joins them), over core's verbs on `es`. */
export const statusPort = (es: EncSim): PortSlice<"status" | "stacks" | "statuses" | "lose" | "strip" | "wrenGuard"> => ({
  // Core's application (rules 78, 79, 156): stacks add, a fresh Undermined or Blinded is spared its first drop, and the
  // game's `statusApplied` triggers fire. The card is its source.
  status: (unit, w, stacks, card) => applyStatus(es, unitRef(unit), STATUS_ID[w], stacks, { source: { src: "card", card: card as CardUid, attack: false }, target: null, subject: null, paired: false }),
  stacks: (unit, w) => stacksOf(es, unit, w),
  statuses: (foe) => (here(es, foe) ? differentStatuses(statusesOf(es, unitRef(foe)) as StatusStacks) : 0),
  lose: (foe, amount, card) => {
    const lost = here(es, foe) ? mechFoeBleeds(es, foe as EnemyUid, amount) : 0;
    if (lost <= 0) return;
    loseHp(es, unitRef(foe), lost, { src: "card", card: card as CardUid, attack: false });
    comesForward(es);
  },
  strip: (unit, what) => {
    // A3 r2 (the critics B1 and R8; ask A3-block-strip answered, LN359): core's `loseBlock` takes it all.
    if (what === "guard") return here(es, unit) ? loseBlock(es, unitRef(unit), Number.MAX_SAFE_INTEGER) : 0;
    const had = stacksOf(es, unit, what);
    if (had > 0) changeStacks(es, unitRef(unit), STATUS_ID[what], -had);
    return had;
  },
  wrenGuard: () => es.enc.player.block,
});
