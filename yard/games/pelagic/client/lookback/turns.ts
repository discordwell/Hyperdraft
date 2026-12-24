// A lost fight as "Why did I lose?" goes through it (packages/lookback; the owner, 2026-12-24), for a turn of ours is not
// the page's keys. There an order is a key of the page's own, taken back and given again as she thinks; one given last turn
// stands in this one with no key at all; and END TURN's key names every order at once, so with one of them changed it is
// another key. Here a turn is what she did in it, each thing once: what she played, as she played it; one order for every
// follower that had a choice; the cards she gave up; and the turn's end, which is one key whatever stands.

import type { Action, ActionKey as PackKey, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, legalActions, step as packStep } from "../../../../packages/core/src/index.ts";
import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/engine.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import type { Shown } from "../../../../packages/shell/src/lookback/talk.ts";
import { refsOn, strikesOn } from "../../mechanics/fall/block.ts";
import { handThen } from "../../mechanics/fall/payload.ts";
import { partsOf } from "../../mechanics/fall/parts.ts";
import { isRefused, parseAct } from "../../mechanics/how.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { FallPayload, Order, StrikeRef } from "../../mechanics/types.ts";
import { FALL, payloadText } from "../../mechanics/types.ts";
import { asEarlier, endAsEarlier } from "../earlier.ts";
import { engine } from "../engine.tsx";
import type { ClientKey, OrderChoice, PgState, Shape } from "../shape.tsx";
import { KEY, draftOf, readKey } from "../shape.tsx";
import { NO_DRAFT, endDraft, onTurn, played, problemIn, quiet, redraft, withOrder } from "../turn.tsx";

/** The pack's state, and what is planned for the end of the turn: the orders given, the strikes her Dazzles were put on, and the cards named to be given up. */
export type Looked = { readonly inner: GameState; readonly plan: FallPayload };

/**
 * What can be done: the pack's own, one of the plan, or a card played and the follower it brings set to guard at once
 * (`then`), since one that joins and is given no order only waits. `who`: whose doing it is, where it is no card's.
 */
export type LookAction = (Action | Extract<ClientKey, { readonly t: "order" | "light" | "spend" }>) & { readonly who?: string; readonly then?: OrderChoice };
export type LookShape = GameShape & { readonly state: Looked; readonly obs: Looked; readonly action: LookAction; readonly view: Looked };

/** The turn's end, with the plan as it stands. */
export const END = "endTurn:" as ActionKey;
const THEN = "|";
const guardText = (o: OrderChoice): string => KEY.order(0, o).slice("order:0:".length);
/** A play's key, and the order the one it brings is given with it. */
export function thenOf(key: string): { readonly play: string; readonly then: OrderChoice | null } {
  const [play, then] = key.split(THEN) as [string, string?];
  const k = then === undefined ? null : readKey(`order:0:${then}`);
  return { play, then: k?.t === "order" ? k.order : null };
}

const planned = (inner: GameState, plan: FallPayload = NO_DRAFT): Looked => ({ inner, plan });
const REFUSED = { ok: false, reason: "That is no longer possible." } as const;

/**
 * What still stands of a plan in this state. A Dazzle she put nowhere herself has no strike in it, and lies by the rule as the
 * turn ends: the page holds it on the strike it came down on, which here, where the orders come last, is another strike.
 */
const standing = (plan: FallPayload, inner: GameState): FallPayload => {
  const { light, ...left } = redraft(plan, inner) ?? NO_DRAFT;
  return light === undefined || plan.light === undefined ? left : { ...left, light };
};

/** The hunter's strikes that a Dazzle lies on with these orders given, where she has put them on `put`, or on none. */
const litOn = (inner: GameState, plan: FallPayload, put?: readonly StrikeRef[]): readonly StrikeRef[] => {
  const es = quiet(inner), s = fallOf(es);
  return s === null ? [] : strikesOn(es, s, plan.orders, put).flatMap((x) => (x.lit && x.hidden !== true ? [x.ref] : []));
};

/** The end of the turn as the plan has it now, and where her Dazzles lie then: every order that can still be kept, and of the cards named those that are there and have to go. */
function endOf({ inner, plan }: Looked): string {
  const es = quiet(inner), s = fallOf(es);
  const left = standing(plan, inner), kept = endDraft({ draft: left, lights: { lit: litOn(inner, left, left.light), may: [] } }), { orders } = kept;
  if (s === null || plan.spend.length === 0) return `${END}${payloadText(kept)}`;
  const { extra, comes } = handThen(es, s, orders);
  const there = new Set<number | null>([...es.enc.piles.hand.map((h) => h.uid as number), ...comes]);
  return `${END}${payloadText({ ...kept, spend: plan.spend.filter((c) => there.has(c)).slice(0, extra) })}`;
}

const PLAY = /^play:(\d+)(?::e(\d+))?(?:>(.+))?$/;
const ACT = /^mech:([^:]+):(.*)$/;
/** An action of the pack's by its key: what a turn is made of is read off the key, and `step` says whether it can be done; anything else is one the pack lists. */
function packAction(inner: GameState, key: string): Action | null {
  if (key.startsWith(END)) return { t: "endTurn", payload: key.slice(END.length) };
  const play = PLAY.exec(key), act = ACT.exec(key);
  if (play !== null) return { t: "play", card: Number(play[1]), target: play[2] === undefined ? null : Number(play[2]), ...(play[3] === undefined ? {} : { how: play[3] }) } as Action;
  if (act !== null) return { t: "mech", id: act[1]!, payload: act[2]! };
  return legalActions(played(inner), inner).find((l) => l.key === (key as PackKey))?.action ?? null;
}
/** The key of an earlier build's end of this turn, as it was meant then, or null. */
function endBefore(inner: GameState, key: string): string | null {
  const payload = key.slice(END.length), p = draftOf(payload);
  const as = p === null ? null : endAsEarlier(payload, litOn(inner, p).length);
  return as === null ? null : `${END}${as}`;
}
function packed(inner: GameState, key: string): GameState | null {
  const earlier = key.startsWith(END) ? endBefore(inner, key) : null;
  for (const k of earlier === null ? [key, asEarlier(key)] : [earlier]) {
    const action = k === null ? null : packAction(inner, k);
    const r = action === null ? null : packStep(played(inner), inner, action, { events: false });
    if (r?.ok === true) return r.state;
  }
  return null;
}

const followers = (inner: GameState): readonly number[] => (inner.screen.screen === "encounter" ? (fallOf(quiet(inner))?.followers ?? []) : []).map((f) => f.id);

function step(s: Looked, key: ActionKey) {
  const done = (state: Looked) => ({ ok: true, state, action: { t: "doneChoosing" } as LookAction, log: [] }) as const;
  const k = readKey(key);
  if (k !== null) {
    if (!onTurn(s.inner)) return REFUSED;
    if (k.t === "spend") return done(planned(s.inner, { ...s.plan, spend: [...s.plan.spend.filter((c) => c !== k.card), k.card] }));
    if (k.t === "light") return problemIn(quiet(s.inner), { ...NO_DRAFT, light: k.on }) === null ? done(planned(s.inner, { ...s.plan, light: k.on })) : REFUSED;
    if (k.t !== "order" || !followers(s.inner).includes(k.follower)) return REFUSED;
    const plan = withOrder(s.plan, k.follower, k.order);
    return problemIn(quiet(s.inner), { orders: [{ follower: k.follower, ...k.order }], spend: [] }) === null ? done(planned(s.inner, plan)) : REFUSED;
  }
  const { play, then } = thenOf(key);
  const inner = packed(s.inner, key === END ? endOf(s) : play);
  if (inner === null) return REFUSED;
  if (key === END || !onTurn(inner)) return done(planned(inner));
  const plan = standing(s.plan, inner), next = planned(inner, { ...plan, spend: s.plan.spend });
  const came = then === null ? [] : followers(inner).filter((id) => !followers(s.inner).includes(id));
  return done(came.length !== 1 ? next : { ...next, plan: withOrder(next.plan, came[0]!, then!) });
}

/** What a follower may be told to do. One that strikes or eats and can still guard is offered both together. */
function ordersFor(inner: GameState, plan: FallPayload, ids: readonly number[]): readonly Order[] {
  const es = quiet(inner), s = fallOf(es);
  if (s === null) return [];
  const refs = refsOn(es, s, plan.orders);
  const does: readonly OrderChoice[] = [{ kind: "s" }, ...partsOf(es, s).map((e): OrderChoice => ({ kind: "s", at: e.uid as number })), { kind: "e" }];
  const ways: readonly OrderChoice[] = [...does, ...refs.map((guards): OrderChoice => ({ kind: "g", guards })), ...does.flatMap((o) => refs.map((guards) => ({ ...o, guards })))];
  return ids.flatMap((follower) => {
    const may = ways.map((o): Order => ({ follower, ...o })).filter((o) => problemIn(es, { orders: [o], spend: [] }) === null);
    return may.length === 0 ? [] : [...may, { follower, kind: "w" }];
  });
}

/** Whose doing an act of the pack's is: her ink, her stones, or the follower's that acts. */
function whoOf(a: Action): string | undefined {
  if (a.t !== "mech") return undefined;
  const act = parseAct(a.payload);
  return isRefused(act) ? undefined : act.act === "act" || act.act === "rise" ? `f${act.follower}` : act.act;
}

function legal(s: Looked): { readonly key: ActionKey; readonly action: LookAction }[] {
  const { inner, plan } = s;
  const pack = legalActions(played(inner), inner);
  if (!onTurn(inner)) return pack.map((l) => ({ key: l.key as string as ActionKey, action: l.action }));
  const es = quiet(inner), f = fallOf(es), here = followers(inner);
  const plays = pack.filter((l) => l.action.t !== "endTurn").flatMap(({ key, action }) => {
    const who = whoOf(action), one = { key: key as string as ActionKey, action: { ...action, ...(who === undefined ? {} : { who }) } };
    const after = action.t === "play" ? packed(inner, key) : null;
    const came = after === null || !onTurn(after) ? [] : followers(after).filter((id) => !here.includes(id));
    const guards = came.length !== 1 ? [] : ordersFor(after!, NO_DRAFT, came).filter((o) => o.kind === "g");
    return [one, ...guards.map(({ follower: _, ...then }) => ({ key: `${key}${THEN}${guardText(then)}` as ActionKey, action: { ...action, then } }))];
  });
  const orders = ordersFor(inner, plan, here).map(({ follower, ...order }) => ({ key: KEY.order(follower, order), action: { t: "order", follower, order, who: `f${follower}` } as const }));
  const his = f === null ? [] : strikesOn(es, f, plan.orders, plan.light);
  const lights = his.flatMap((x) => (typeof x.ref !== "string" || x.lit || x.hidden || !his.some((o) => o.lit) ? [] : [{ key: KEY.light([x.ref]), action: { t: "light", on: [x.ref] } as const }]));
  const over = f !== null && handThen(es, f, plan.orders).extra > 0;
  const spends = over ? es.enc.piles.hand.map((h) => ({ key: KEY.spend(h.uid as number), action: { t: "spend", card: h.uid as number } as const })) : [];
  return [...plays, ...orders, ...lights, ...spends, { key: END, action: { t: "endTurn", payload: "" } }];
}

/** An end of the turn in the pack's words as what she did: an order for every follower that had a choice, the strikes her Dazzles lay on where they would not have by themselves, what she gave up, and the end. */
function endKeys(inner: GameState, payload: string): readonly ActionKey[] {
  const p = draftOf((endBefore(inner, `${END}${payload}`) ?? `${END}${payload}`).slice(END.length)) ?? NO_DRAFT;
  const by = litOn(inner, p), put = p.light !== undefined && (p.light.length !== by.length || p.light.some((x) => !by.includes(x)));
  const told = new Set(p.orders.map((o) => o.follower));
  const waits = [...new Set(ordersFor(inner, p, followers(inner).filter((id) => !told.has(id))).map((o) => o.follower))];
  return [...p.orders.map(({ follower, ...o }) => KEY.order(follower, o)), ...waits.map((id) => KEY.order(id, { kind: "w" })), ...(put ? [KEY.light(p.light!)] : []), ...p.spend.map(KEY.spend), END];
}

/** The pack's keys as this engine's. */
function route(s: Looked, keys: readonly string[]): readonly ActionKey[] {
  let inner = s.inner;
  return keys.flatMap((key) => {
    const mine = key.startsWith(END) && onTurn(inner) ? endKeys(inner, key.slice(END.length)) : [key as ActionKey];
    inner = packed(inner, key) ?? inner;
    return mine;
  });
}

export const turns = {
  step,
  observe: (s: Looked) => s,
  legal,
  /** By the page's own engine; one of the plan by its key alone (words.ts says it). */
  name: (s: Looked, key: ActionKey) => engine.name(engine.observe({ inner: s.inner, draft: s.plan, spending: false }), key),
  pack: { state: (s: Looked) => s.inner, enter: (pack: unknown) => planned(pack as GameState), route },
} satisfies Rules<LookShape>["engine"];

/** The page's own plan is no step of hers: what is left of it stands in the turn's end. */
const isPlan = (key: string): boolean => readKey(key) !== null;

/** The fight the page kept, in the keys above. One that cannot be gone through is left as it is, and this engine refuses it. */
export function fromPage(fight: FightKept<Shape>): FightKept<LookShape> {
  const base = planned(fight.base.inner);
  return { ...fight, base, keys: route(base, fight.keys.filter((k) => !isPlan(k))) };
}

/** A turn to be shown, as the page plays it: from the page's own state as that turn began, her orders of the turn before standing. The fight stays on the page where the turn ends it. */
export function toPage(fight: FightKept<Shape>, { state, ways }: Shown): Shown {
  const at = state as Looked, turn = (s: GameState): number | null => (s.screen.screen === "encounter" ? s.screen.enc.turn : null);
  const from = (statesOf(engine, fight) ?? []).find((s) => turn(s.inner) === turn(at.inner)) ?? engine.pack!.enter!(at.inner);
  const pressed = (keys: readonly string[]): readonly string[] => {
    let s = at;
    const pack = keys.flatMap((key) => {
      const was = s, r = step(s, key as ActionKey);
      if (!r.ok) return [];
      s = r.state;
      return isPlan(key) ? [] : [key === END ? endOf(was) : thenOf(key).play];
    });
    return engine.pack!.route(from, pack);
  };
  return { state: { ...from, stands: true } satisfies PgState, ways: ways.map((w) => ({ ...w, keys: pressed(w.keys) })) };
}
