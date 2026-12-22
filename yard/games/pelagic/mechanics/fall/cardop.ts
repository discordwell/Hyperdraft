// A card's play (T4 unit fall-play; the architect's headers, 2026-12-19; 6.1 `cardOp`, `canPlay`, `amountNow`). The
// PLAY operation does the whole card from its `mech.fall` at the tier played: it pays the mana first, then lays a source
// (one a turn; its card to the exhausted pile), joins a follower and fires its `joins` triggers, or does a trick's
// clauses in order. Every hit a card deals to a foe goes through core's `dealHit`, and `sinkTheDead` runs after it, so a
// death sinks at once and the kin flee as the hunter falls (6.1).
//
// `doClauses` is the one place a clause is done; the round's triggers (fall-round) call it too (`fireTriggers`).
//
// Two clauses wait on something that comes later, and wait through core's own frames, never a field of the fall's:
// - a look shows the top cards of the deck and she takes one of them into her hand (the owner, 2026-12-21: "we always show
//   them the next 3 cards and then let them pick one"; the draw finds her sources itself, so a look that only sorted the
//   deck was worth nothing). It is core's scry with `take`, a choice that pauses the play: the clauses after it are pushed
//   as one PLAY-family operation (`then:`) that runs once she has picked, and it puts the card taken in her hand and the
//   others on the bottom of the deck, as the card's words say. A look outside a card's play (a trigger at the turn's end, where nothing can pause) waits for
//   the next turn's start as a stored effect (core's `delayed`, V11), where a choice can pause;
// - Black Water practised counts the ink she chooses this turn: it deals for the inks now, and a stored effect deals for
//   the inks made since as her next turn starts (`late:`), the first moment the fall is called after the ink's turn end.

import type { CardFace, CardUid, EffectSource, EncSim, EnemyState, EnemyUid, Mechanic, Op } from "../../../../packages/core/src/index.ts";
import { beginScry, changeStacks, dealHit, drawCards, emitMech, hesitate } from "../../../../packages/core/src/index.ts";
import { FRY, STATUS } from "../../content/keys.ts";
import { inksOf } from "../state.ts";
import type { Clause, FallAmount, FallCard, FallState, Follower, Trigger } from "../types.ts";
import { FALL, FALL_EV, PLAY } from "../types.ts";
import { cardOf, faceAt, fallKeepsakes, foeOf } from "./data.ts";
import { canBlock, enemyOfUid, faceOfFollower, foeSinks, followerDies, gulpMore, join, keywordOf, kinBySize, pickOf, putIn, setAway, sinkTheDead, takeOut, theHunter } from "./floor.ts";
import { costOf, pay, payProblem } from "./mana.ts";
import { fallTuning } from "./tuning.ts";

/** Where a clause is done from: the card (null for a follower's trigger with no card), the foe aimed at, and the follower whose trigger it is. */
export type ClauseAt = { readonly card: CardUid | null; readonly target: EnemyUid | null; readonly self: Follower | null };

/** The card op's `ev` for the clauses after a look, run once the look's scry is answered (JSON of `Then` follows). */
export const THEN = "then:";
/** The card op's `ev` for Black Water practised's inks made since its play, as her next turn starts (the inks then follows). */
export const LATE = "late:";

/** What a look leaves to do: the clauses after it, the looks made this turn before the card, the follower it is for, and the cards the scry showed. */
type Then = { readonly does: readonly Clause[]; readonly looked: number; readonly self: number | null; readonly shown: readonly number[] };

// ---- amounts ---------------------------------------------------------------------------------------------------------

/** Shoal followers she has now (Hot Light). */
const shoalCount = (es: EncSim, s: FallState): number => s.followers.filter((f) => keywordOf(es.game, f, "shoal") !== undefined).length;

/** An amount read now (Black Water reads the inks; Hot Light the Shoal followers; the Vent Keeper what was put down). */
export function amountOf(es: EncSim, s: FallState, a: FallAmount): number {
  if (typeof a === "number") return a;
  const count = a.per === "inks" ? inksOf(es) : a.per === "shoal" ? shoalCount(es, s) : a.per === "fall" ? s.fall : s.putDown;
  return (a.base ?? 0) + a.each * count;
}

// ---- clauses ---------------------------------------------------------------------------------------------------------

const sourceOf = (at: ClauseAt): EffectSource => (at.card === null ? { src: "module", id: FALL } : { src: "card", card: at.card, attack: false });

/** A follower's triggers of one kind at its tier. */
export function triggersOf(es: EncSim, f: Follower, when: Trigger["when"]): readonly Trigger[] {
  return (faceOfFollower(es.game, f).triggers ?? []).filter((t) => t.when === when);
}

/** Fires a follower's triggers of one kind (`strikesWith` and `least` are the round's to read before it calls this). */
export function fireTriggers(es: EncSim, s: FallState, f: Follower, when: Trigger["when"]): void {
  for (const t of triggersOf(es, f, when)) {
    if (es.enc.outcome !== null) return;
    doClauses(es, s, t.does, { card: f.card as CardUid | null, target: null, self: f });
  }
}

/**
 * A kit piece's body joins her floor, its `joins` triggers firing (the firefly squid's flash); with no place open it
 * waits in `kitWaiting` (the floor's `join`). Each body is a call: the state's `initFall` calls it `KIT_BODIES` times a
 * piece, and a waiting body joins with one call as a place opens (turn.ts).
 */
export function joinKit(es: EncSim, s: FallState, piece: string): Follower | null {
  const f = join(es, s, piece, null, 0);
  if (f !== null) fireTriggers(es, s, f, "joins");
  return f;
}

/** The dead sink, each dead follower's `dies` triggers firing (the floor's `sinkTheDead` with the card play's clauses). */
export function sinkNow(es: EncSim, s: FallState): void {
  sinkTheDead(es, s, (f) => fireTriggers(es, s, f, "dies"));
}

/** A hit from a card or a follower's trigger on a foe, through core's `dealHit`; a foe it kills sinks at once with `rich` more. */
function hitFoe(es: EncSim, s: FallState, at: ClauseAt, uid: EnemyUid, n: number, rich = 0): void {
  if (n <= 0 || !es.enc.enemies.some((e) => e.uid === uid)) return;
  dealHit(es, sourceOf(at), null, { unit: "enemy", uid }, n, false);
  if (!es.enc.enemies.some((e) => e.uid === uid) && s.known.includes(uid as number)) {
    const enemy = enemyOfUid(es, uid);
    if (enemy !== null) foeSinks(es, s, uid, enemy, rich);
    s.known = s.known.filter((k) => k !== (uid as number));
  }
  sinkNow(es, s);
}

/** A daze on a kin: Dazzled (it cannot block) or Grabbed (it neither acts nor blocks: core's `hesitate`), this round. */
function daze(es: EncSim, uid: EnemyUid, status: "dazzled" | "grabbed"): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) return;
  const id = STATUS[status];
  const stacks: Readonly<Record<string, number>> = e.statuses;
  if ((stacks[id] ?? 0) < 1) changeStacks(es, { unit: "enemy", uid }, id, 1);
  if (status === "grabbed") hesitate(es, uid);
}

/** Vent: up to `n` from the fall, and the hunter takes the tuning's `vent` (and Warm Stone's more) for each (promise 22). */
function vent(es: EncSim, s: FallState, at: ClauseAt, n: number): void {
  const taken = takeOut(s, n);
  emitMech(es, FALL, FALL_EV.vent, taken, undefined, at.card === null ? undefined : { card: at.card });
  const hunter = theHunter(es);
  if (taken === 0 || hunter === null) return;
  const held = fallKeepsakes(es.game, es.run);
  const per = fallTuning(es.game).vent + held.reduce((m, k) => m + (k.k === "ventMore" ? k.n : 0), 0);
  hitFoe(es, s, at, hunter, taken * per);
  // Pumice: a Vent that takes any food wounds each kin too.
  const kin = held.reduce((m, k) => m + (k.k === "ventKin" ? k.n : 0), 0);
  if (kin > 0 && es.enc.outcome === null) for (const e of es.enc.enemies.filter((x) => foeOf(es.game, x.enemy)?.role === "kin")) hitFoe(es, s, at, e.uid, kin);
}

/** One follower gulps up to `n` now (Gobble, Settle practised), as a Gulp follower does as it strikes: it eats and does not rest; each bite +1/+1 till the fight ends. */
function gulpNow(es: EncSim, s: FallState, f: Follower, n: number): void {
  const taken = takeOut(s, n + gulpMore(es));
  if (taken === 0) return;
  f.bites += taken;
  emitMech(es, FALL, FALL_EV.gulp, taken, undefined, { block: f.id });
  fireTriggers(es, s, f, "eats");
}

/** Pushes the clauses after a look as one operation run once the look's scry is answered (`THEN`). */
function thenOp(t: Then): Op {
  return { op: "mech", id: FALL, ev: `${THEN}${JSON.stringify(t)}`, n: 0 };
}

/**
 * A look at the top `n`, one of them taken, then the clauses after it. In a frame (a card's play, a stored effect) it is
 * core's scry, which pauses for her pick, and the rest waits on the stack above the card.
 * Outside a frame (the turn's end) it waits for the next turn's start as a stored effect.
 */
function look(es: EncSim, s: FallState, n: number, rest: readonly Clause[], at: ClauseAt, looked: number): void {
  const card = at.card ?? (es.enc.piles.resolving as CardUid | null);
  // A body with no card (a fry, a kit piece) has nothing to look from: the rest goes on.
  if (card === null) return doClauses(es, s, rest, at, looked);
  const ctx = { source: { src: "card", card, attack: false } as EffectSource, target: at.target, subject: null, paired: false };
  if (es.stack.length === 0) {
    es.enc.delayed.push({ effect: [thenOp({ does: [{ do: "look", n }, ...rest], looked, self: at.self?.id ?? null, shown: [] })], source: ctx.source, turn: es.enc.turn + 1 });
    return;
  }
  s.looks += 1;
  emitMech(es, FALL, FALL_EV.look, n, undefined, { card });
  const top = es.stack.length;
  es.stack.push({ effect: [thenOp({ does: rest, looked, self: at.self?.id ?? null, shown: [] })], next: 0, ctx, done: null });
  beginScry(es, n, 1);
  const pending = es.enc.pending;
  if (pending !== null && pending.choice.choice === "scryPlace") {
    // The scry paused with the whole stack, the continuation on top: name the cards it showed (the window and those it
    // revealed), so the continuation can put the ones not taken on the bottom.
    const frame = pending.stack[top];
    const shown = [...es.enc.piles.window, ...pending.choice.revealed].map((u) => u as number);
    if (frame !== undefined) pending.stack[top] = { ...frame, effect: [thenOp({ does: rest, looked, self: at.self?.id ?? null, shown })] };
  } else {
    // Nothing to show: the scry did not pause, and the rest goes on now.
    es.stack.splice(top, 1);
    doClauses(es, s, rest, at, looked);
  }
}

/**
 * What a look leaves once she has picked: the card she took is drawn (core's scry left it on top; with a full hand it stays
 * there, the next draw's first), and the others it showed go to the bottom of the deck, not to the spent pile core sends them to.
 */
function takeLooked(es: EncSim, shown: readonly number[]): void {
  if (shown.length === 0) return;
  const piles = es.enc.piles;
  for (const uid of shown) {
    const at = piles.discard.indexOf(uid as CardUid);
    if (at === -1) continue;
    piles.discard.splice(at, 1);
    piles.unseen.push(uid as CardUid);
    es.log.emit({ e: "cardMoved", card: uid as CardUid, from: "discard", to: "unseen", index: piles.unseen.length - 1 });
  }
  drawCards(es, 1);
}

/** Does one clause. */
function doClause(es: EncSim, s: FallState, c: Clause, at: ClauseAt, looked: number): void {
  switch (c.do) {
    case "damage": {
      const n = amountOf(es, s, c.n);
      const uid = c.to === "hunter" ? theHunter(es) : at.target;
      if (c.chosen === true && typeof c.n !== "number" && c.n.per === "inks" && at.card !== null)
        es.enc.delayed.push({ effect: [{ op: "mech", id: FALL, ev: `${LATE}${inksOf(es)}`, n: c.n.each }], source: sourceOf(at), turn: es.enc.turn + 1 });
      if (uid !== null) hitFoe(es, s, at, uid, n, c.rich ?? 0);
      return;
    }
    case "pump": {
      const power = amountOf(es, s, c.power);
      const toughness = amountOf(es, s, c.toughness);
      // "Your followers get ... this round" marks every follower of hers this round, one that joins after the card too:
      // the floor's pump, read where a number is used (LN2017, promise 31), never stamped on the followers standing now.
      if (c.who === "all") {
        s.floorPump.power += power;
        s.floorPump.toughness += toughness;
      }
      for (const f of pickOf(es, s, c.who, at.self)) {
        if (c.who !== "all") {
          f.pump.power += power;
          f.pump.toughness += toughness;
        }
        f.eatsIfLives += c.eatsIfLives ?? 0;
      }
      return;
    }
    case "fry":
      for (let i = 0; i < c.n; i++) join(es, s, FRY, null, 0);
      return;
    case "daze": {
      // Dazzled keeps a kin from blocking, so it goes to the biggest that could block now: a tapped kin cannot.
      const could = (e: EnemyState): boolean => c.status !== "dazzled" || canBlock(s, e);
      const kin = c.to === "aimed" ? (at.target === null ? [] : [at.target]) : kinBySize(es, s).filter(could).slice(0, c.n).map((e) => e.uid);
      for (const uid of kin) daze(es, uid, c.status);
      return;
    }
    case "feed":
      putIn(es, s, c.n, true);
      return;
    case "sink":
      for (const f of pickOf(es, s, c.who, at.self)) followerDies(es, s, f, "sinks", (d) => fireTriggers(es, s, d, "dies"));
      sinkNow(es, s);
      return;
    case "eat":
      for (const f of pickOf(es, s, c.who, at.self)) gulpNow(es, s, f, c.n);
      return;
    case "double":
      putIn(es, s, s.fall, true);
      return;
    case "vent":
      vent(es, s, at, c.n === "all" ? s.fall : c.n === "putDown" ? s.putDown : amountOf(es, s, c.n));
      return;
    case "glow":
      if (c.next === true) s.glowNext = true;
      else s.glowing = true;
      return;
    case "draw":
      if (c.ifLooked === true && looked === 0) return;
      drawCards(es, c.n);
      return;
    case "look":
      throw new Error("a look is done by doClauses, which waits on it");
    case "mana":
      s.mana.any += c.any;
      return;
    case "away":
      setAway(es, s, true);
      s.awayDraws += c.draws ?? 0;
      return;
    case "returnEaten":
      if (at.self !== null) putIn(es, s, at.self.bites, true);
      return;
    case "inkLine":
      s.inkLine += c.each;
      return;
  }
}

/**
 * Does each clause in order. A clause that has nothing to act on does nothing (Gobble's empty fall is refused before).
 * `looked`: the looks at the deck this turn before the card's own (Pick Through draws only after one; L26). Absent: the
 * looks so far.
 */
export function doClauses(es: EncSim, s: FallState, clauses: readonly Clause[], at: ClauseAt, looked: number = s.looks): void {
  for (let i = 0; i < clauses.length; i++) {
    if (es.enc.outcome !== null) return;
    const c = clauses[i]!;
    if (c.do === "look") return look(es, s, c.n, clauses.slice(i + 1), at, looked);
    doClause(es, s, c, at, looked);
  }
}

// ---- the play ----------------------------------------------------------------------------------------------------------

/** A card's fall data and the tier it plays at, by its uid in this run. */
function playedAs(es: EncSim, uid: CardUid): { readonly key: string; readonly data: FallCard; readonly tier: number } | null {
  const inst = es.run.deck[uid];
  if (inst === undefined) return null;
  const data = cardOf(es.game, inst.card);
  return data === null ? null : { key: inst.card as string, data, tier: inst.tier };
}

/** The PLAY operation: pay, then lay, join or do. A Glow card played makes the floor glow this round (3.2 step 4). */
function playCard(es: EncSim, s: FallState, uid: CardUid, target: EnemyUid | null): void {
  const played = playedAs(es, uid);
  if (played === null) return;
  const { key, data, tier } = played;
  const t = fallTuning(es.game);
  const cost = costOf(data, tier, t);
  pay(s, cost);
  if ((cost.pips.glow ?? 0) > 0) s.glowing = true;
  const face = faceAt(es.game, data, tier);
  const at: ClauseAt = { card: uid, target, self: null };
  if (data.kind === "source") {
    const src = data.source!;
    const rested = src.rested === true;
    s.laid = true;
    s.sources.push({ card: uid as number, colours: [...src.colours], laid: es.enc.turn, rested });
    if (!rested && src.colours.length === 1) s.mana[src.colours[0]!] += 1;
    doClauses(es, s, src.onLay ?? [], at);
    return;
  }
  if (data.kind === "follower") {
    const f = join(es, s, key, uid, tier);
    if (f !== null) fireTriggers(es, s, f, "joins");
    return;
  }
  doClauses(es, s, face.does ?? [], at);
}

/** The module's `cardOp`: `apply` for the PLAY operation; `text` is "" (the fall's `cardText` words every card). */
export const fallCardOp: NonNullable<Mechanic<FallState>["cardOp"]> = {
  apply: (es, s, ev, n, at) => {
    sinkNow(es, s);
    if (es.enc.outcome !== null) return;
    if (ev === PLAY) playCard(es, s, at.card, at.target);
    else if (ev.startsWith(THEN)) {
      const t = JSON.parse(ev.slice(THEN.length)) as Then;
      takeLooked(es, t.shown);
      const self = t.self === null ? null : (s.followers.find((f) => f.id === t.self) ?? null);
      doClauses(es, s, t.does, { card: at.card, target: at.target, self }, t.looked);
    } else if (ev.startsWith(LATE)) {
      const since = inksOf(es) - Number(ev.slice(LATE.length));
      const hunter = theHunter(es);
      if (since > 0 && hunter !== null) hitFoe(es, s, { card: at.card, target: null, self: null }, hunter, n * since);
    }
  },
  text: () => "",
};

/** Whether a trick's clauses eat before anything of the card's own puts food in (Gobble; not Settle practised). */
function eatsFirst(clauses: readonly Clause[]): boolean {
  for (const c of clauses) {
    if (c.do === "eat") return true;
    if (c.do === "feed" || c.do === "sink" || c.do === "double") return false;
  }
  return false;
}

/** The module's `canPlay`: a second source this turn; a cost the mana cannot pay, naming the colour; Gobble on an empty fall; a follower onto a full floor. */
export function fallCanPlay(es: EncSim, s: FallState, card: CardUid, face: CardFace): string | null {
  void face;
  const played = playedAs(es, card);
  if (played === null) return null;
  const { data, tier } = played;
  const t = fallTuning(es.game);
  if (data.kind === "source") return s.laid ? "you have laid a source this turn" : null;
  const short = payProblem(s, costOf(data, tier, t));
  if (short !== null) return short;
  if (data.kind === "follower" && s.followers.length >= t.floor) return `your side of the floor holds ${t.floor} followers`;
  if (data.kind === "trick" && s.fall === 0 && eatsFirst(faceAt(es.game, data, tier).does ?? [])) return "the fall is empty";
  return null;
}

/** The module's `aimable`: a card aims at any foe standing, but one aimed at a kin (Grab, Long Jet) at no hunter. */
export function fallAimable(es: EncSim, s: FallState, enemy: EnemyUid, card: CardUid): boolean {
  void s;
  const e = es.enc.enemies.find((x) => x.uid === enemy);
  if (e === undefined) return false;
  const data = playedAs(es, card)?.data;
  return data?.aim !== "kin" || foeOf(es.game, e.enemy)?.role === "kin";
}
