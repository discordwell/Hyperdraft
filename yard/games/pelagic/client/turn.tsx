// The turn as the page sets it (the T7 engine unit, round 1, 2026-12-20; the contract is shape.tsx, the page that
// explains it the run's run/results/T7/r1/p0/architect.md). Pure functions of the pack's state and the draft:
// - the draft's life: `drafting` (Maren's turn in a fight, its end not yet taken) and `onTurn` (that, with no choice
//   open, so the turn's controls are offered);
// - `turnOf`: the turn the fight page draws (`TurnView`): each follower's orders with their keys or the module's own
//   refusal, the ink with its own, the spend step, END TURN's key and name, and the outcome; `ahead`, the same turn with
//   one order changed, for a fish still in the hand;
// - `turnKeys`: every key of the client's own the page offers now, and `endOf`, END TURN's. The engine's `legal`
//   and `step` read both, so the page is offered exactly what a step takes;
// - `outcomeOf`: what ending the turn with a draft does before the hunt acts, read from core's forecast (the copy
//   core's `endTurnPlan` reads), never worked out here (LN2061d, `page.says-true`);
// - `gangOf`: the basic sources and the button between fights (ask T4-settings-client).
// Every refusal is the module's own words: its `problem` for the payload with that one change (mechanics/fall/payload.ts).

import type { EncSim, EnemyUid, Game, GameEvent, GameState, MechEvent, Observation, TurnForecast } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, forecastTurn, gameForRun, payloadsOf, planOf } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { answerSentence, buttonAnswer, buttonLine, heldAsAnswered } from "../mechanics/fall/button.ts";
import { theHunter } from "../mechanics/fall/floor.ts";
import { handExtra } from "../mechanics/fall/hand.ts";
import { byJoined, keywordN, kinBlocks, strikesAhead } from "../mechanics/fall/round.ts";
import { inkGiven, nextCut } from "../mechanics/ink/bill.ts";
import { survivors } from "../mechanics/fall/turn.ts";
import { powerOf, toughnessOf } from "../mechanics/fall/floor.ts";
import { fallOf, inkOf } from "../mechanics/state.ts";
import type { Follower, KinBlock, Order, StrikeRef } from "../mechanics/types.ts";
import { COLOURS, FALL, FALL_EV, INK, INK_EV, payloadText } from "../mechanics/types.ts";
import type { After, Body, FallPayload, FoeAfter, FollowerAfter, GangView, HuntStrike, OrderChoice, Outcome, PgObs, PgState, StrikeAhead, TurnView, Way } from "./shape.tsx";
import { KEY, draftOf } from "./shape.tsx";

/** The pack as this run plays it (its tuning). */
export const played = (inner: GameState): Game => gameForRun(game, inner.run);

/** The fight on `inner`, read with the log off: nothing a reader runs reaches the state's log. */
export const quiet = (inner: GameState): EncSim => encSim({ game: played(inner), state: inner, log: createLog(false) });

/** The draft lives: Maren's turn in a fight whose end is not yet taken. A choice may be open (a look at the deck). */
export function drafting(inner: GameState): boolean {
  if (inner.screen.screen !== "encounter") return false;
  const enc = inner.screen.enc;
  return enc.phase === "player" && enc.outcome === null;
}

/** The turn's controls are offered: the draft lives and no choice is open. */
export const onTurn = (inner: GameState): boolean => drafting(inner) && inner.screen.screen === "encounter" && inner.screen.enc.pending === null;

/** Whether two states stand in the same fight: a draft carries across a step only then. */
export function sameFight(a: GameState, b: GameState): boolean {
  if (a.screen.screen !== "encounter" || b.screen.screen !== "encounter") return false;
  return a.screen.enc.key === b.screen.enc.key;
}

export const NO_DRAFT: FallPayload = { orders: [], ink: false, spend: [] };

const byFollower = (orders: readonly Order[]): Order[] => [...orders].sort((a, b) => a.follower - b.follower);

/** The order a draft gives a follower: one not named waits. */
export function orderOf(d: FallPayload, follower: number): OrderChoice {
  const o = d.orders.find((x) => x.follower === follower);
  if (o === undefined) return { kind: "w" };
  return o.guards === undefined ? { kind: o.kind } : { kind: o.kind, guards: o.guards };
}

export const sameOrder = (a: OrderChoice, b: OrderChoice): boolean => a.kind === b.kind && (a.guards ?? null) === (b.guards ?? null);

/** The draft with one follower's order set (orders by follower, as the payload writes them). */
export function withOrder(d: FallPayload, follower: number, o: OrderChoice): FallPayload {
  const order: Order = o.kind === "g" && o.guards !== undefined ? { follower, kind: "g", guards: o.guards } : { follower, kind: o.kind };
  return { ...d, orders: byFollower([...d.orders.filter((x) => x.follower !== follower), order]) };
}

/** The module's refusal of a draft on the fight `es` reads, in its words, or null when it takes it. */
export const problemIn = (es: EncSim, d: FallPayload): string | null => payloadsOf(es.game).problem(es, payloadText(d));

/** The newest `n` cards of the hand: what the module spends at the limit when none is named (mechanics/fall/hand.ts). */
export const newest = (es: EncSim, n: number): number[] => (n <= 0 ? [] : es.enc.piles.hand.slice(-n).map((h) => h.uid as number));

/** The shown strikes a guard may stand against, each once, foe by foe from the left (mechanics/fall/block.ts). */
function strikeRefs(es: EncSim): StrikeRef[] {
  const out: StrikeRef[] = [];
  for (const x of shownStrikes(es)) if (!out.includes(x.ref)) out.push(x.ref);
  return out;
}

/** What a follower may be ordered: strike, eat, tend (a follower with Tend), guard each shown strike, wait. */
function choicesFor(es: EncSim, d: FallPayload, f: Follower, refs: readonly StrikeRef[]): Way[] {
  const kinds: OrderChoice[] = [{ kind: "s" }, { kind: "e" }, ...(keywordN(es.game, f, "tend") > 0 ? [{ kind: "t" } as const] : []), ...refs.map((guards): OrderChoice => ({ kind: "g", guards })), { kind: "w" }];
  return kinds.map((order) => {
    const why = problemIn(es, withOrder(d, f.id, order));
    return { order, key: why === null ? KEY.order(f.id, order) : null, why };
  });
}

const END_WORDS = { end: "End turn", done: "Done" } as const;

/**
 * END TURN's key and name: the spend step's door while the hand is over its limit and the step is shut, else the pack's
 * end of the draft. On a turn that wins (`won`) no card is asked for: the fight is over before one is missed (Pelagic's
 * screen, 2026-12-22: with YOU WIN on the page, END TURN answered SPEND 2 CARDS).
 */
export function endOf(extra: number, s: Pick<PgState, "spending">, d: FallPayload, won = false): TurnView["end"] {
  if (extra > 0 && !s.spending && !won) return { key: KEY.spendOpen, name: END_WORDS.end };
  return { key: KEY.endTurn(d), name: s.spending ? END_WORDS.done : END_WORDS.end };
}

/** Whether a turn is won for certain: the hunter dies as it ends, or in the hunt's turn with nothing dark to change it. */
export function winsOf(o: Outcome | null, hunter: number | null): boolean {
  const a = o?.after ?? null;
  const dies = a === null || hunter === null ? null : (a.foes[hunter]?.dies ?? null);
  return a !== null && a.hp > 0 && (dies === "end" || (dies === "hunt" && !a.hidden));
}

/** The turn's controls: the turn view without what is read ahead of END TURN (the kin's blocks, the outcome). */
export type TurnKeys = Omit<TurnView, "outcome" | "blocks">;

/**
 * The turn as the page sets it, without the outcome (`turnOf` adds it; a step reads this alone, so no forecast runs).
 * Null where no turn is offered: off a fight, in the hunt's turn, with a choice open, or with no draft. In the spend step
 * no follower or ink takes a change: only the hand's cards, the way back and DONE.
 */
export function turnKeysOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnKeys | null {
  const d = s.draft;
  if (d === null || !onTurn(inner)) return null;
  const es = quiet(inner);
  const fs = fallOf(es);
  const ink = inkOf(es);
  const given = ink !== null && inkGiven(es, ink);
  const extra = handExtra(es);
  const choices: Record<number, readonly Way[]> = {};
  if (!s.spending && fs !== null) {
    const refs = strikeRefs(es);
    for (const f of byJoined(fs.followers)) choices[f.id] = choicesFor(es, d, f, refs);
  }
  // A toggle is offered when the module takes the draft with it flipped; else its refusal says why. The first ink of a
  // fight is the game's own (InkView.given): it stands on, and nothing toggles it.
  const inkWhy = s.spending || ink === null || given ? null : problemIn(es, { ...d, ink: !d.ink });
  return {
    draft: d,
    choices,
    ink: { on: d.ink || given, key: s.spending || ink === null || given || inkWhy !== null ? null : KEY.ink(!d.ink), why: inkWhy },
    spend: extra > 0 ? { open: s.spending, extra, marked: d.spend } : null,
    end: endOf(extra, s, d),
  };
}

/**
 * The keys of the client's own the page offers on this turn (`legal` lists them, `step` takes them and no other):
 * - in the spend step, each hand card's mark and the way back;
 * - else every order each follower may take that is not the one it has (the owner, 2026-12-21: a fish is put where it is to
 *   act, so every place it may go is open at once, with no menu before it);
 * - the ink's toggle when the module takes it.
 * END TURN's key is apart (`TurnView.end`): it is the pack's end of the turn, or `spend:open`.
 */
export function turnKeys(t: TurnKeys, hand: readonly number[]): ActionKey[] {
  if (t.spend?.open === true) return [...hand.map((uid) => KEY.spend(uid)), KEY.spendBack];
  const out: ActionKey[] = [];
  for (const [id, ways] of Object.entries(t.choices).map(([k, v]) => [Number(k), v] as const)) {
    const now = orderOf(t.draft, id);
    for (const w of ways) if (w.key !== null && !sameOrder(w.order, now)) out.push(w.key);
  }
  if (t.ink.key !== null) out.push(t.ink.key);
  return out;
}

/** The kin's answer to a draft: who blocks whom, and why (mechanics/fall/round.ts `kinBlocks`, a pure reading of its orders). */
export function blocksOf(inner: GameState, draft: FallPayload): readonly KinBlock[] {
  const es = quiet(inner);
  const s = fallOf(es);
  return s === null ? [] : kinBlocks(es, s, draft.orders);
}

/** The turn the fight page draws: `turnKeysOf`, the kin's answer to the draft, and the draft's outcome. */
export function turnOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnView | null {
  const t = turnKeysOf(inner, s);
  if (t === null) return null;
  const outcome = outcomeOf(inner, t.draft);
  const es = quiet(inner);
  const view: TurnView = { ...t, blocks: blocksOf(inner, t.draft), outcome, end: endOf(handExtra(es), s, t.draft, winsOf(outcome, theHunter(es))) };
  behind.set(view, inner);
  return view;
}

/**
 * The turn as it stands planned, whether or not her controls are offered: the draft, the kin's answer and what END TURN
 * would do. With a look at the deck waiting (`turnOf` null) the fish stay where she put them.
 */
export function planned(inner: GameState, draft: FallPayload | null, t: TurnView | null): PgObs["plan"] {
  if (t !== null) return { draft: t.draft, blocks: t.blocks, outcome: t.outcome };
  if (draft === null || !drafting(inner)) return null;
  return { draft, blocks: blocksOf(inner, draft), outcome: outcomeOf(inner, draft) };
}

/** The pack's state each turn view was read from: what `ahead` asks, and nothing the page can read. */
const behind = new WeakMap<TurnView, GameState>();

/** The turn as it would stand with one order changed: the draft, the kin's answer to it and what END TURN would then do. */
export type Ahead = { readonly draft: FallPayload; readonly blocks: readonly KinBlock[]; readonly outcome: Outcome };

const asked = new WeakMap<TurnView, Map<string, Ahead | null>>();

/**
 * The turn if this follower took this order (the owner, 2026-12-21: "defenders draw lines to show their interception
 * intent!"): asked of the engine while the fish is still in the hand, so every line and number under a held fish is the
 * engine's own. Null where the module refuses the order, or for a view with no state behind it (one read back from a file).
 */
export function ahead(t: TurnView, follower: number, order: OrderChoice): Ahead | null {
  const inner = behind.get(t);
  if (inner === undefined) return null;
  let memo = asked.get(t);
  if (memo === undefined) asked.set(t, (memo = new Map()));
  const key = KEY.order(follower, order) as string;
  const was = memo.get(key);
  if (was !== undefined) return was;
  const draft = withOrder(t.draft, follower, order);
  const outcome = outcomeOf(inner, draft);
  const made = outcome === null ? null : { draft, blocks: blocksOf(inner, draft), outcome };
  memo.set(key, made);
  return made;
}

/**
 * What ending the turn with this draft does before the hunt acts, and what the hunt's turn then lands on Maren: one run
 * of core's forecast on a copy (`forecastTurn`, which `endTurnPlan` reads the same way: the modules' public events of
 * the turn's end in order, the hits before and past the guards, and what cannot be known). What the hunter loses is
 * core's own health events on it in that part, so a Vent, a Squirt or a line of ink counts as a strike does. Null off her
 * turn, or where the module refuses the draft.
 */
export function outcomeOf(inner: GameState, draft: FallPayload): Outcome | null {
  if (!drafting(inner)) return null;
  const es = quiet(inner);
  if (problemIn(es, draft) !== null) return null;
  const hunter = theHunter(es);
  const events: MechEvent[] = [];
  // The fall's events of the hunt's turn on the copy: what dies there and what the hunt eats (the preview names
  // each before END TURN, synthesis 3.2 step 5; the slice's p1 fixer, 2026-12-20). Not claims: `events` is the turn's end.
  const later: MechEvent[] = [];
  let lost = 0;
  let forecast: TurnForecast | null = null;
  // One run of the forecast: its events and its copy at the two moments read each figure's numbers too (`afterOf`).
  const read = afterOf(es, inner.run.hp, (ears) => {
    const fc = forecastTurn(es, {
      payload: payloadText(draft),
      listen(e, enemyTurn) {
        ears.listen(e, enemyTurn);
        if (e.e === "mech") {
          const ev: MechEvent = e.about === undefined ? { by: e.by, ev: e.ev, n: e.n } : { by: e.by, ev: e.ev, n: e.n, about: e.about };
          (enemyTurn ? later : events).push(ev);
        } else if (!enemyTurn && e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === hunter && e.delta < 0) lost -= e.delta;
      },
      between: ears.between,
      after: ears.after,
    });
    forecast = fc;
    return fc.bySource;
  });
  const fc = forecast! as TurnForecast;
  // A dark strike is all the hunt can hide (mechanics/fall/foes.ts `fallIntentHidden`), and an ink that stops every
  // strike stops it too: nothing is unknown then (the ink's check, 2026-12-21).
  const ink = inkOf(es);
  const stopped = ink !== null && (draft.ink || inkGiven(es, ink)) && nextCut(es.game, ink).stop;
  const hidden = !stopped && planOf(es, fc).unknown.some((u) => u.why === "hiddenIntents");
  const fall = events.filter((e) => e.by === FALL);
  const of = (ev: string) => fall.filter((e) => e.ev === ev);
  const both = (ev: string) => [...events, ...later].filter((e) => e.by === FALL && e.ev === ev);
  return {
    events,
    eats: fall.filter((e) => (e.ev === FALL_EV.eat || e.ev === FALL_EV.gulp) && e.about?.block !== undefined).map((e) => ({ follower: e.about!.block!, bites: e.n })),
    blocks: of(FALL_EV.block).flatMap((e) => (e.about?.foe === undefined ? [] : [{ kin: e.about.foe as number, striker: e.n }])),
    hunter: lost,
    dies: {
      followers: both(FALL_EV.sink).flatMap((e) => (e.about?.block === undefined ? [] : [e.about.block])),
      foes: both(FALL_EV.sink).flatMap((e) => (e.about?.foe === undefined ? [] : [e.about.foe as number])),
    },
    huntEats: both(FALL_EV.huntEats).reduce((n, e) => n + e.n, 0),
    pulled: [...new Set(later.filter((e) => e.by === FALL && e.ev === FALL_EV.guard && e.about?.block !== undefined && !draft.orders.some((o) => o.follower === e.about!.block && o.kind === "g")).map((e) => e.about!.block!))],
    maren: { total: fc.hits, afterBlock: fc.pastBlock, unknown: hidden },
    strikes: strikesOf(es, read),
    strikers: Object.fromEntries((fallOf(es) === null ? [] : strikesAhead(es, fallOf(es)!, draft.orders)).map((x) => [x.striker, x])),
    after: withDoubt(read, hidden, draft),
  };
}

/** Every strike the hunt shows, with what becomes of it: whether it comes at all, what is left of it after the ink, who meets it and what reaches her. */
function strikesOf(es: EncSim, a: Omit<After, "hidden">): StrikeAhead[] {
  return shownStrikes(es).map((x): StrikeAhead => {
    const h = a.hunt.find((q) => q.foe === (x.foe as number));
    const lands = h?.lands ?? 0;
    return { ref: x.ref, foe: x.foe as number, amount: x.amount, times: x.times, flags: x.flags, comes: h !== undefined && h.hits > 0 && !(x.flags.includes("atGlow") && fallOf(es)?.glowing !== true), lands, reaches: h?.reaches ?? 0, guards: h?.guards ?? [] };
  });
}

/** The figures' numbers with the dark strike's doubt on each it may change: a follower left standing that waits is free, so a Beckon may pull it. */
function withDoubt(a: Omit<After, "hidden">, hidden: boolean, draft: FallPayload): After {
  if (!hidden) return { ...a, hidden };
  const free = (id: number): boolean => orderOf(draft, id).kind === "w";
  return { ...a, hidden, followers: Object.fromEntries(Object.entries(a.followers).map(([id, f]) => [id, { ...f, doubt: f.dies === null && free(Number(id)) }])) };
}

// ---- each figure's numbers after END TURN --------------------------------------------------------------------------

/** What a run of the turn lends its reader: each event, with whether the hunt's turn has begun, and the run as each part leaves it. */
export type Ears = {
  readonly listen: (e: GameEvent, enemyTurn: boolean) => void;
  readonly between: (at: EncSim) => void;
  readonly after: (at: EncSim) => void;
};

/** A foe's hits on Maren in the hunt's turn, before the guards and past them, by the foe whose they were (core `TurnForecast.bySource`). */
export type BySource = readonly { readonly actor: EnemyUid | null; readonly hits: number; readonly pastBlock: number }[];

/** The figures as a moment of the run holds them: each follower's damage and what it has eaten, each foe's health, the fall. */
type Held = { readonly bodies: ReadonlyMap<number, Body>; readonly followers: ReadonlyMap<number, number>; readonly ate: ReadonlyMap<number, number>; readonly foes: ReadonlyMap<number, number>; readonly fall: number };
function heldAt(es: EncSim): Held {
  const s = fallOf(es);
  return { bodies: new Map((s?.followers ?? []).map((f) => [f.id, { power: powerOf(es, s!, f), toughness: toughnessOf(es, s!, f) }])), followers: new Map((s?.followers ?? []).map((f) => [f.id, f.damage])), ate: new Map((s?.followers ?? []).map((f) => [f.id, f.bites])), foes: new Map(es.enc.enemies.map((e) => [e.uid as number, e.hp])), fall: s?.fall ?? 0 };
}

/**
 * What a run of the turn's end and the hunt's turn does to each figure standing on `now` (shape.tsx `After`), read from
 * the run alone: `run` runs it with the ears (core's forecast for the page; the engine's own end of the turn on the real
 * state in the proof, test/after.test.tsx) and gives each foe's hits on Maren. What it reads:
 * - who stands and what each holds as each part ends, from the run's state then (`heldAt`): a follower or a foe gone
 *   from the board died there, a follower's damage is what it took, the fall what is left;
 * - Maren's health by her health's events (the forecast's copy holds her health so high no hit ends it), less the ink's
 *   bill the turn leaves owed, which lands as her next turn starts and never takes her below 1 (mechanics/ink/fight.ts);
 * - a striker's strike as it lands, by the hits of the turn's end: a kin's block names its striker, and the next hit on
 *   that kin is the striker's; a striker's hit on the hunter comes just before the fall's `strike` event naming it;
 * - what the followers that lived do as her next turn starts (mechanics/fall/turn.ts `survivors`), run on a copy: a card
 *   that says Survive eats or vents then, whatever she draws;
 * - what each eats (the fall's `eat` and `gulp`; the hunt's `hunt-eats`), each guard and what it takes (`guard`), and
 *   the foes killed (core's `defeated`).
 */
export function afterOf(now: EncSim, hpNow: number, run: (ears: Ears) => BySource): Omit<After, "hidden"> {
  const start = heldAt(now);
  const hunter = theHunter(now) as number | null;
  let between: Held | null = null;
  let after: Held | null = null;
  let survived: Held | null = null;
  let owed = 0;
  const strike = new Map<number, { readonly n: number; readonly at: number | "h" }>();
  const eats = new Map<number, number>();
  const loses = new Map<number, number>();
  const foeEats = new Map<number, number>();
  const killed = new Map<number, "end" | "hunt">();
  const guards = new Map<number, { readonly follower: number; readonly takes: number }[]>();
  const add = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);
  let hp = 0;
  const cut = new Map<number, number>();
  const past = new Map<number, number>();
  const blockedBy = new Map<number, number>();
  let onHunter: number | null = null;
  const bySource = run({
    listen(e, enemyTurn) {
      if (e.e === "hp") {
        if (e.unit.unit === "player") hp += e.delta;
        else if (e.delta < 0) add(loses, e.unit.uid as number, -e.delta);
      } else if (e.e === "defeated" && e.how === "killed" && !killed.has(e.enemy as number)) killed.set(e.enemy as number, enemyTurn ? "hunt" : "end");
      else if (e.e === "hit" && !enemyTurn && e.target.unit === "enemy") {
        const uid = e.target.uid as number;
        const f = blockedBy.get(uid);
        if (f !== undefined) {
          strike.set(f, { n: e.amount, at: uid });
          blockedBy.delete(uid);
        } else onHunter = uid === hunter ? e.amount : null;
      } else if (e.e === "mech" && e.by === INK && e.ev === INK_EV.halved && enemyTurn && e.about?.foe !== undefined) add(cut, e.about.foe as number, e.n);
      else if (e.e === "mech" && e.by === FALL) {
        const f = e.about?.block;
        const foe = e.about?.foe as number | undefined;
        if (enemyTurn) {
          if (e.ev === FALL_EV.guard && f !== undefined && foe !== undefined) guards.set(foe, [...(guards.get(foe) ?? []), { follower: f, takes: e.n }]);
          if (e.ev === FALL_EV.huntEats && foe !== undefined) add(foeEats, foe, e.n);
        } else if ((e.ev === FALL_EV.eat || e.ev === FALL_EV.gulp) && f !== undefined) add(eats, f, e.n);
        else if (e.ev === FALL_EV.block && f !== undefined && foe !== undefined) blockedBy.set(foe, f);
        else if (e.ev === FALL_EV.strike && f !== undefined && onHunter !== null) {
          if (!strike.has(f)) strike.set(f, { n: onHunter, at: "h" });
          else past.set(f, onHunter);
          onHunter = null;
        }
      }
    },
    between: (at) => (between = heldAt(at)),
    after: (at) => {
      after = heldAt(at);
      owed = inkOf(at)?.owed?.health ?? 0;
      const next = encSim({ game: at.game, state: cloneState(at.state), log: createLog(false) });
      const fs = next.enc.outcome === null ? fallOf(next) : null;
      if (fs !== null) survivors(next, fs);
      survived = heldAt(next);
    },
  });
  const end: Held = between ?? after ?? start;
  const last: Held = after ?? end;
  const then: Held = survived ?? last;
  const followers: Record<number, FollowerAfter> = {};
  for (const [id, damage] of start.followers) {
    const dies = !end.followers.has(id) ? "end" : !last.followers.has(id) ? "hunt" : null;
    const took = last.followers.get(id) ?? end.followers.get(id) ?? damage;
    followers[id] = { body: end.bodies.get(id) ?? null, past: past.get(id) ?? 0, strike: strike.get(id) ?? null, eats: (eats.get(id) ?? 0) + Math.max(0, (then.ate.get(id) ?? 0) - (last.ate.get(id) ?? 0)), takes: Math.max(0, took - damage), dies, doubt: false };
  }
  const foes: Record<number, FoeAfter> = {};
  for (const uid of start.foes.keys()) {
    const vented = Math.max(0, (last.foes.get(uid) ?? 0) - (then.foes.get(uid) ?? 0));
    const fell = vented > 0 && uid === hunter && !then.foes.has(uid) ? "hunt" : null;
    foes[uid] = { loses: (loses.get(uid) ?? 0) + (uid === hunter ? vented : 0), hp: uid === hunter ? (then.foes.get(uid) ?? 0) : (last.foes.get(uid) ?? 0), dies: killed.get(uid) ?? fell, eats: foeEats.get(uid) ?? 0 };
  }
  const hunt: HuntStrike[] = bySource.flatMap((x) => (x.actor === null ? [] : [{ foe: x.actor as number, hits: x.hits, lands: x.hits - (cut.get(x.actor as number) ?? 0), reaches: x.pastBlock, guards: guards.get(x.actor as number) ?? [] }]));
  for (const [foe, gs] of guards) if (!hunt.some((x) => x.foe === foe)) hunt.push({ foe, hits: 0, lands: 0, reaches: 0, guards: gs });
  const left = Math.max(0, hpNow + hp);
  return { followers, foes, hp: left === 0 ? 0 : Math.max(1, left - owed), fall: then.fall, hunt };
}

/** The button's key: the fall's act between fights (mechanics/fall/gang.ts), offered while the deck's basics differ from its answer. */
export const BUTTON_KEY = `mech:${FALL}:button`;

/**
 * The basic sources and the button on a page between fights (the board, a reward, the shop): every setting the
 * observation lists with its `now`, and the button's act with its one line. Null where neither is.
 */
export function gangOf(o: Observation, g: Game = game): GangView | null {
  const s = o.screen;
  if (s.view !== "board" && s.view !== "reward" && s.view !== "fence") return null;
  const settings = s.settings ?? [];
  const button = s.hub?.find((h) => (h.key as string) === BUTTON_KEY) ?? null;
  if (settings.length === 0 && button === null) return null;
  // The module's answer for the deck: its whole line once the deck holds it (with the colour it leaves short), else
  // its sentence, which the button would set.
  const deck = o.run.deck.map((c) => ({ card: c.card, tier: c.tier }));
  const a = buttonAnswer(g, deck);
  // Its colours in the sentence's order: most first, then the colours' own order.
  const answerSources = COLOURS.filter((c) => a.sources[c] > 0)
    .sort((x, y) => a.sources[y] - a.sources[x] || COLOURS.indexOf(x) - COLOURS.indexOf(y))
    .map((colour) => ({ colour, n: a.sources[colour] }));
  return { settings, button, answer: heldAsAnswered(g, deck, a) ? buttonLine(g, deck) : `${answerSentence(a)}.`, answerSources };
}
