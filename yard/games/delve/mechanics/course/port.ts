// The Work's port onto the fight (types.ts WorkPort), over core's exported verbs: the one way the Work reads and
// writes the encounter. Owned by the T4 unit "course".

import type { CardUid, EncSim, EnemyUid, Game, Json, MechAbout, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { addBlock, cardLabel, computeHit, dealHit, emitMech, enemyByUid, hesitate, hitFactors, removeFromHand, statusTableOf, tierMark, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import type { About, CourseEvent, CourseState, Dealt, FoeHit, WorkPort } from "../types.ts";
import { COURSE } from "../types.ts";
import { dataFn, SNAP, cardData, frontOf, isNight, snapsOf } from "./data.ts";
import { cameLate } from "./foes/arrive.ts";
import { foesInWork, getsIn, meets, saysSnap } from "./foes/index.ts";
import type { CourseKeepsake } from "./keepsakes.ts";
import { atPoint, keepsakeId } from "./keepsakes.ts";
import { PIECE, namesIn, namesNow } from "./names.ts";
import { cracksFrom } from "./ops/blocks.ts";
import { works } from "./ops/counts.ts";
import { isPoolOp, poolPort, rideHit } from "./ops/index.ts";
import { behindHits } from "./ops/row.ts";
import { courseTuning } from "./tuning.ts";
import { actText, edgeNames, fireText, noiseWords, stillText, tellAbout, tiered } from "./words.ts";
// After the ops: frost.ts reads one of them, and first here it would have the registry read before it is made.
import { frozen } from "./foes/frost.ts";

/** A card of the run by its name, with a + for each raise of its own ("Drive Home+"; core `cardLabel`), whatever level a Work lifts it to. */
export function ownName(game: Game, deck: RunState["deck"], card: number): string {
  const own = deck[card as CardUid], def = own === undefined ? undefined : game.content.cards[own.card];
  return own === undefined ? `card #${card}` : def === undefined ? own.card : cardLabel({ name: def.name, tierMark: tierMark(game, def, own.tier) });
}
/** What a thing of the fight is called wherever it is named: a card of the run by its own name, and a wall that fell off The King's house by its. */
export const cardName = (es: EncSim, card: number): string => (courseState(es)?.pieces?.[card] === undefined ? ownName(es.game, es.run.deck, card) : PIECE);

/** Whether a card's numbers come from its tier, so its lines say the tier. */
function byTier(es: EncSim, card: number): boolean {
  const id = es.run.deck[card as CardUid]?.card;
  const data = id === undefined ? null : cardData(es.game, id);
  return data !== null && tiered(data, courseTuning(es.game));
}

/** Whether a card counts edges (Temper): its line names them when none is to its right. */
const countsEdges = (es: EncSim, card: number | undefined): boolean => {
  const id = card === undefined ? undefined : es.run.deck[card as CardUid]?.card;
  return id !== undefined && cardData(es.game, id)?.ops.some((op) => op.op === "edgeTier") === true;
};

/** A foe by the one name it keeps through the fight, as the log, its plate and its hover name it (names.ts). */
export function foeName(es: EncSim, foe: number): string {
  return namesIn(es.game, es.enc).find((f) => f.uid === foe)?.name ?? `foe ${foe}`;
}

/** The same foe as a page at rest names it (names.ts `namesNow`), for the words a page itself holds: why a block is shut. */
export function foeNow(es: EncSim, foe: number): string {
  return namesNow(namesIn(es.game, es.enc), es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number)).find((f) => f.uid === foe)?.name ?? foeName(es, foe);
}

/**
 * A course event with its words, naming what it is about (words.ts `tellAbout`); the names are read only while the log
 * is on. The event carries what it is about as data too (core `MechAbout`; LN38, harness HG-B item 2), so a screen
 * stamps the foe, flies the card from its block and moves the seam's ore on the event's own cue. An event about nothing
 * carries no `about`.
 */
export function emitAbout(es: EncSim, ev: CourseEvent, n: number, about: About = {}): void {
  const data: MechAbout = {
    ...(about.card === undefined ? {} : { card: about.card as CardUid }),
    ...(about.block === undefined || about.block < 0 ? {} : { block: about.block }),
    ...(about.foe === undefined ? {} : { foe: about.foe as EnemyUid }),
    ...(about.relic === undefined ? {} : { relic: about.relic }),
    ...(about.right === undefined ? {} : { own: { right: about.right } }),
  };
  emitMech(
    es,
    COURSE,
    ev,
    n,
    () =>
      tellAbout(ev, n, {
        ...(about.card === undefined ? {} : { card: cardName(es, about.card) }),
        ...(data.block === undefined ? {} : { block: data.block }),
        ...(about.foe === undefined ? {} : { foe: foeName(es, about.foe) }),
        ...(ev === "alone" && n > 0 && countsEdges(es, about.card) ? { edges: edgeNames(es.game) } : {}),
        ...(ev === "rang" ? { ring: noiseWords(es.game).ring } : {}),
        ...(about.right === undefined ? {} : { right: about.right }),
        ...(about.relic === undefined ? {} : { relic: es.game.content.relics[about.relic]!.name }),
      }),
    Object.keys(data).length === 0 ? undefined : data,
  );
}

/** A keepsake as an event is about it. */
export const byKeepsake = (key: CourseKeepsake): { readonly relic: RelicId } => ({ relic: keepsakeId(key) as RelicId });

/** The course's state as a module's hook is given it. */
export const stateOf = (s: Json): CourseState => s as unknown as CourseState;

/** The course's fight state, where the fight has one. */
const courseState = (es: EncSim): CourseState | null => (es.enc.mech?.["course"] as unknown as CourseState | undefined) ?? null;

/** A card leaves the hand for the exhausted pile, where it waits while it stands or after it is used up. */
function leaveHand(es: EncSim, card: number): void {
  const uid = card as CardUid;
  if (es.enc.piles.hand.some((h) => h.uid === uid)) removeFromHand(es, uid);
  toExhausted(es, uid);
}

/**
 * What a watcher of the turn's end sees as it is made (forecast.ts `preview`, the one function the damage preview and
 * the fight share; A4 r2, LN446, LN457): each fire the Work makes, each card's turn after it, the Guard
 * and the counts of the card whose turn it is, and each hit a card makes, dealt inside `deal`, so the watcher credits the hit core says to the card that made it. The real port reports to it only while
 * `watchingWork` runs; the fight itself is never watched.
 */
export type WorkWatch = {
  readonly fired: (at: number, card: number, tier: number, times: number) => void;
  readonly acts: (at: number, card: number, tier: number, times: number, by?: number) => void;
  readonly covers: WorkPort["covers"];
  readonly weighs: NonNullable<WorkPort["weighs"]>;
  readonly guardHits: NonNullable<WorkPort["guardHits"]>;
  readonly hitting: (card: number, foe: number, deal: () => void, piece?: number) => void;
  readonly strikes: NonNullable<WorkPort["strikes"]>;
  readonly stopped: (card: number, foe: number, amount: number) => void;
  readonly lifts: NonNullable<WorkPort["lifts"]>;
  readonly pairs: NonNullable<WorkPort["pairs"]>;
  readonly blockGives: NonNullable<WorkPort["blockGives"]>;
  readonly guarded: (gained: number, by?: number) => void;
  readonly carries: () => void;
  readonly strewn: (at: number, gained: number) => void;
  readonly unfired: WorkPort["unfired"];
  readonly counts: NonNullable<WorkPort["counts"]>;
};

/** The watcher of the turn's end being run now, if any (`watchingWork`). */
let watch: WorkWatch | null = null;

/** Runs `run` with `w` watching every course port's fires and hits, and puts the watcher before it back after. */
export function watchingWork<T>(w: WorkWatch, run: () => T): T {
  const was = watch;
  watch = w;
  try {
    return run();
  } finally {
    watch = was;
  }
}

/** The port the course module gives the Work: core's verbs on this encounter. */
export function coursePort(es: EncSim): WorkPort {
  const asks = foesInWork(es, () => courseState(es));
  /** The foe a watched hit is made on, as it stood before it: the card that splits a Risen Stone is stopped by one who has fallen (2026-12-24: it read "Hit 0"). */
  let struck: ReturnType<typeof enemyByUid> = null;
  const foesAsk: typeof asks = watch === null ? asks : { ...asks, lets: (foe, hit) => ((struck = enemyByUid(es, foe as EnemyUid)), asks.lets(foe, hit)) };
  /** What a hit of `n` is with Rise and the foe's statuses in it, as core deals it (2026-12-22: a Crowbar carries on what its hit dealt past the foe, not its own size). */
  const onFoe = (n: number, e: NonNullable<ReturnType<typeof enemyByUid>>): number => computeHit(n, es.enc.player.statuses, e.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  const pool = poolPort(es);
  return {
    foes: () => es.enc.enemies.map((e) => e.uid),
    night: (foe) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e !== null && isNight(es.game, e.enemy);
    },
    arrived: () => cameLate(es),
    snaps: (foe) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e === null ? 0 : snapsOf(es.game, e.enemy);
    },
    // A snap is its number and no more (rule course.snaps): no attacker, so the foe's Rise does not add to it (T5 r3
    // looker-rules R7), and the word "snap" on the hit, so it meets Guard even from the meadow's dark (R5).
    snap: (foe, full, card) => {
      // Keepsake point `snap` (Leather Apron: less).
      const amount = atPoint("snap", { es, c: courseState(es), n: full });
      if (amount <= 0) return;
      const e = enemyByUid(es, foe as EnemyUid);
      if (e !== null && foesAsk.snapsPast(foe)) saysSnap(es, foe, card, amount);
      else emitAbout(es, "snapped", amount, { foe });
      dealHit(es, { src: "enemy", enemy: foe as EnemyUid }, null, { unit: "player" }, amount, true, [SNAP]);
    },
    hit: (card, foe, dealt, most, piece) => {
      // Keepsake point `hit` (Stonemason's Gloves: more for each Cairn standing), before the foe's statuses.
      const amount = dealt <= 0 ? dealt : atPoint("hit", { es, c: courseState(es), n: dealt });
      const e = enemyByUid(es, foe as EnemyUid);
      if (amount <= 0 || e === null) return null;
      const guard = e.block;
      const out: { amount: number; lost: number; guard: number } = { guard: 0, amount: onFoe(amount, e), lost: 0 };
      const deal = (): void => {
        out.lost = dealHit(es, card === OF_THE_COURSE ? { src: "module", id: COURSE } : { src: "card", card: card as CardUid, attack: true }, { unit: "player" }, { unit: "enemy", uid: foe as EnemyUid }, amount, true, [], most);
      };
      if (watch === null) deal();
      else watch.hitting(card, foe, deal, piece);
      out.guard = Math.max(0, guard - e.block);
      return out satisfies Dealt;
    },
    guard: (amount, by) => {
      const was = es.enc.player.block;
      addBlock(es, { unit: "player" }, amount);
      watch?.guarded(es.enc.player.block - was, by);
    },
    carries: (card, block, foe, n) => {
      watch?.carries();
      emitAbout(es, "carried", n, { ...(card === OF_THE_COURSE ? {} : { card, block }), foe, ...byKeepsake("longhandle") });
    },
    strews: (at, n) => {
      const was = es.enc.player.block;
      emitAbout(es, "strewn", n, { block: at, ...byKeepsake("bale") });
      addBlock(es, { unit: "player" }, n);
      watch?.strewn(at, es.enc.player.block - was);
    },
    // ADDENDUM-16 item 1 (2026-12-20): a line comes after its cause. The cards a Work did not fire because Wren went down
    // in it are told as the fight closes (index.ts `run.close`), since core tells "You go down" then; a won fight's last
    // foe's fall is told as it falls, so the Work says its unfired cards at once.
    unfired: (cards) => {
      watch?.unfired(cards);
      const c = courseState(es);
      if (es.enc.outcome === "loss") {
        if (c !== null) c.unfired = cards.length;
        return;
      }
      emitAbout(es, "unfired", cards.length);
      const heals = atPoint("late", { es, c, n: 0 }) * cards.length;
      if (heals === 0 || es.run.hp >= es.run.maxHp) return;
      emitAbout(es, "fed", cards.length, byKeepsake("supper"));
      pool.mend(heals);
    },
    counts: (card, count, n) => watch?.counts(card, count, n),
    ...(watch === null ? {} : { strikes: watch.strikes, lifts: watch.lifts, pairs: watch.pairs, blockGives: watch.blockGives, weighs: watch.weighs, guardHits: watch.guardHits }),
    stopped: (card, foe, n) => {
      const e = watch === null ? null : (enemyByUid(es, foe as EnemyUid) ?? (struck?.uid === foe ? struck : null));
      if (e !== null) watch!.stopped(card, foe, meets(es, courseState(es), e, n));
    },
    stone: (foe) => hesitate(es, foe as EnemyUid),
    built: (card) => leaveHand(es, card),
    usedUp: (card) => leaveHand(es, card),
    // A piece of the King's house was no card of hers: it is gone.
    toppled: (card) => void (courseState(es)?.pieces?.[card] === undefined && toDiscard(es, card as CardUid)),
    emit: (ev, n, about) => emitAbout(es, ev, n, about),
    // Each fire is said, by its block, its card and its tier (T5 r3 looker-screen S17); only the narration reads it. A
    // thing beside the course fires from no block (`at` -1, T4 round 4), and its line says so (words.ts `fireText`). The
    // event names its card and block, so a reader credits a fire's hits without reading its words (players/runs.ts).
    fired: (at, card, tier, times) => {
      watch?.fired(at, card, tier, times);
      emitMech(
        es,
        COURSE,
        "fired",
        tier,
        () => {
          return fireText(cardName(es, card), at, tier, times, es.run.deck[card as CardUid]?.tier ?? tier, byTier(es, card));
        },
        { card: card as CardUid, block: at },
      );
    },
    acts: (at, card, tier, times, by) => {
      watch?.acts(at, card, tier, times, by);
      const say = (): string => (by === undefined ? actText(cardName(es, card), at, tier, byTier(es, card)) : stillText(cardName(es, card), at, cardName(es, by)));
      emitMech(es, COURSE, "acted", tier, say, { card: card as CardUid, block: at, ...(by === undefined ? {} : { own: { by } }) });
    },
    freeze: (blocks, card) => {
      const at = frozen(es, courseState(es)!, blocks);
      if (at.length > 0) emitAbout(es, "froze", at.length, { card });
    },
    covers: (at, card, tier, n) => {
      watch?.covers(at, card, tier, n);
      emitAbout(es, "hunkered", n, { card, block: at });
    },
    over: () => es.enc.outcome !== null,
    // A3 r1 S38: what fells a foe now, its health and its Guard (a hit's overflow carries what passes it).
    toFell: (foe) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e === null ? 0 : e.hp + e.block;
    },
    foesAsk,
    // A3 r1: the pool's verbs, each family's slice over core (ops/index.ts `poolPort`).
    ...pool,
  };
}

/** The source of a hit that no card makes: a blow that Wren's Guard alone sends back (deals.ts `sendBack`). */
export const OF_THE_COURSE = 0;

/**
 * A hit made outside the Work, a Bounce Back's in the foes' turn or Get Behind the Wall's as Wren's turn starts: the foe it is
 * for answers it as it answers the Work's (2026-12-22, course/foes), and so does what stands to its left. Regression
 * (2026-12-24): "each hit to its right gives a foe with Cracks 10 more", and Brittle Ground gave none for a Bounce Back's.
 * What is left of it as its foe falls goes on through the line under a Long Handle, as in the Work.
 */
export function hitOutside(es: EncSim, c: CourseState, foe: number, hit: FoeHit): void {
  const along = (): readonly number[] => coursePort(es).foesAsk!.line("front", hit.block, hit.block + hit.width - 1);
  const times = atPoint("carries", { es, c, n: 0 }), line = times > 0 ? along() : [];
  for (let f = foe, left = hitOnce(es, c, f, hit) * times; left > 0 && es.enc.outcome === null; ) {
    const now = along(), next = line.slice(line.indexOf(f) + 1).find((y) => now.includes(y));
    if (next === undefined) return;
    coursePort(es).carries(hit.card, hit.block, next, left);
    f = next;
    left = hitOnce(es, c, f, { ...hit, amount: left }) * times;
  }
}

/** One hit of `hitOutside`'s, and what is left of it where its foe fell. */
function hitOnce(es: EncSim, c: CourseState, foe: number, hit: FoeHit): number {
  const amount = getsIn(es, c, foe, hit);
  const port = coursePort(es);
  let left = 0;
  if (amount <= 0) return left;
  for (const piece of port.foesAsk!.pieces(foe, hit.block, hit.block < 0 ? hit.block : hit.block + hit.width - 1, false) ?? [undefined]) {
    const one = piece === undefined ? hit : { ...hit, piece };
    const most = port.foesAsk!.most(foe, one);
    const need = port.toFell!(foe);
    const dealt = most <= 0 ? null : port.hit(hit.card, foe, amount, most, piece);
    if (dealt !== null && !port.foes().includes(foe)) left = Math.max(left, dealt.amount - need);
    if (dealt !== null) {
      port.foesAsk!.landed(foe, one, dealt);
      cracksFrom(c, dataFn(es.game), port, foe, hit, dealt.lost);
    }
    for (const thing of c.built.filter(works))
      for (const op of cardData(es.game, thing.card)?.ops ?? []) if (isPoolOp(op)) rideHit(op, { thing, port, r: { t: courseTuning(es.game) } }, { card: hit.card, block: hit.block, edge: hit.edge, foe, amount });
  }
  return left;
}

/** A thing a foe pushed off the end, which rolls (Runaway Cart, 2026-12-24): it hits every foe for `hits`, from the block it left. */
export function rollsOff(es: EncSim, c: CourseState, thing: { readonly uid: number; readonly width: number }, from: number, hits: number): void {
  emitAbout(es, "rolledOff", hits, { card: thing.uid, block: from });
  coursePort(es).toppled(thing.uid);
  for (const foe of es.enc.enemies.map((e) => e.uid as number)) if (es.enc.enemies.some((e) => e.uid === foe)) hitOutside(es, c, foe, { card: thing.uid, block: from, width: thing.width, laid: false, edge: false, amount: hits });
}

/** Get Behind the Wall (2026-12-22): as Wren's next turn starts, the Guard the foes left her hits the front foe (ops/row.ts `behindHits`). The foes' turn shown before Work ends with the same hits (forecast.ts `foesTurn`). */
export function strikeFromBehind(es: EncSim, c: CourseState): void {
  for (const h of behindHits(c)) {
    const front = frontOf(es);
    if (front === null || es.enc.outcome !== null) return;
    hitOutside(es, c, front, { card: h.card, block: -1, width: 1, laid: false, edge: false, amount: h.amount });
  }
}
