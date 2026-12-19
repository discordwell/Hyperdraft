// Last Train's slice of the shell's store (packages/shell/src/game.ts `Slice`; the contract: shape.tsx `Local`,
// contract.md section 3, "The slice"). What a view holds before an action: the card picked up and waiting for its foe or
// its flatcar; a water stop just taken, shown on its own page until the next step; how far the player has gone through
// the act seam the last step played; and the ways taken on the board, which the chart draws as the stops passed and a
// reload keeps. A step clears the pick and the seam gone through; a pick whose card left the hand goes; Escape lets go.

import type { Action, GameEvent } from "../../../packages/core/src/index.ts";
import type { Log, LogEntry, Slice } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { BerthSet, Fallen, Local, Lost, LtEvent, Shape, Straight, Taken, Won } from "./shape.tsx";
import { berthOfPayload, troubleOf } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, seamAt: 0, taken: [] };

/** Escape (`Slice.cancel`): the pick goes; the shop's deck shuts, as BACK shuts it (LN539); or nothing is held. */
export const cancel = (l: Local): Local | null => {
  if (l.aim !== null) return { ...l, aim: null };
  if (l.removing !== true) return null;
  const { removing: _shut, ...rest } = l;
  return rest;
};

/** The actions of the board a way taken can be: follow a lead, a day off, roll on, a hub act. */
const BOARD: ReadonlySet<Action["t"]> = new Set(["follow", "offDuty", "walkBeat", "travel", "mech"]);

/** The ways taken as a save keeps them: each an act, a day and a board action; anything else in it is dropped. */
function readTaken(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { taken?: unknown }).taken)) return null;
  const taken = ((raw as { taken: unknown[] }).taken).flatMap((x): Taken[] => {
    const t = x as Partial<Taken> | null;
    const a = t?.action as { t?: unknown } | undefined;
    return t !== null && typeof t.act === "number" && typeof t.day === "number" && typeof a?.t === "string" && BOARD.has(a.t as Action["t"]) ? [{ act: t.act, day: t.day, action: t.action as Action }] : [];
  });
  return { ...NONE, taken };
}

/** Every event of a log, blocks opened, in order. */
function events(log: Log<LtEvent>): LtEvent[] {
  const out: LtEvent[] = [];
  const walk = (xs: readonly LogEntry<LtEvent>[]): void => {
    for (const x of xs) if ("children" in x) walk(x.children);
    else out.push(x);
  };
  walk(log);
  return out;
}

/**
 * What the step paid for the fight it won (early slice, verifier r1 finding 6: the reward's page said nothing of the
 * scrip, the healing or the flatcar the fight had paid): read from its log after the fight's `encounterEnded`; null for
 * a step that won no fight.
 */
export function wonBy(before: Shape["obs"], after: Shape["obs"], shown: Log<LtEvent>): Won | null {
  if (before.inner.screen.view !== "encounter" || after.inner.screen.view !== "reward") return null;
  const all = events(shown);
  const end = all.findIndex((e) => e.e === "encounterEnded" && (e as Extract<GameEvent, { e: "encounterEnded" }>).result === "victory");
  if (end < 0) return null;
  let gold = 0;
  let heal = 0;
  let pickUp: number | null = null;
  for (const e of all.slice(end + 1)) {
    if (e.e === "gold") gold += (e as Extract<GameEvent, { e: "gold" }>).delta;
    else if (e.e === "hp") {
      const h = e as Extract<GameEvent, { e: "hp" }>;
      if (h.unit.unit === "player" && h.cause === "heal") heal += h.delta;
    } else if (e.e === "mech" && (e as { by?: string }).by === TRAIN && (e as { ev?: string }).ev === "pickUp") pickUp = (e as { n: number }).n;
  }
  return { fight: before.inner.screen.case.name, gold, heal, pickUp };
}

/**
 * The fight a step went straight on to, and why, from its log (core `leadGone` with `straightOn`); null for a step that
 * went on to none. Regression (early slice, verifier r4 finding 2): a water stop on day 3 of a Hard run ran into the
 * Brand Inspector, and why was said only in the screen reader's region.
 */
export function straightBy(shown: Log<LtEvent>): Straight | null {
  for (const e of events(shown)) {
    if (e.e !== "leadGone") continue;
    const g = e as Extract<GameEvent, { e: "leadGone" }>;
    if (g.straightOn !== undefined) return { fight: g.title, why: g.straightOn === "one" ? "one" : "wait" };
  }
  return null;
}

/**
 * The cars a step took off the train, with the foe that did it (early slice, verifier r1 finding 7: a boarded or hooked
 * car went with no cause on screen, only in the screen reader's log).
 */
export function lostBy(shown: Log<LtEvent>): Lost[] {
  const out: Lost[] = [];
  const walk = (xs: readonly LogEntry<LtEvent>[], by: string | null): void => {
    for (const x of xs) {
      if ("children" in x) {
        walk(x.children, x.block === "enemyAct" ? x.label : by);
        continue;
      }
      const e = x as { e: string; by?: string; ev?: string; about?: { block?: number; card?: number } };
      if (e.e !== "mech" || e.by !== TRAIN || (e.ev !== "loose" && e.ev !== "pull" && e.ev !== "hook") || e.about?.block === undefined) continue;
      out.push({ flatcar: e.about.block + 1, card: e.about.card ?? null, how: e.ev, by });
    }
  };
  walk(shown, null);
  return out;
}

/**
 * The Berth's card a step set (the train's hub act `berth_<n>:<uid>`), by its flatcar and the card's name in the deck
 * after it; null for any other step. Regression (early slice, verifier r3 finding 4): the Berth's row vanished on a
 * pick, and nothing said which card would ride the flatcar.
 */
export function berthSetBy(a: Action | null, after: Shape["obs"]): BerthSet | null {
  const b = a === null || a.t !== "mech" ? null : berthOfPayload(a.payload);
  if (b === null) return null;
  const card = after.inner.run.deck.find((c) => (c.uid as unknown as number) === b.card);
  return card === undefined ? null : { flatcar: b.flatcar, name: card.name };
}

/**
 * The foes felled this fight whose places the layout keeps: those kept before, while the fight goes on, and each a step
 * felled that never stands aboard (shape.tsx `Fallen`); none off a fight or when a fight starts.
 */
export function fallenBy(before: Shape["obs"], after: Shape["obs"], shown: Log<LtEvent>, kept: readonly Fallen[]): readonly Fallen[] {
  if (after.inner.screen.view !== "encounter") return [];
  const was = before.inner.screen.view === "encounter" ? before.inner.screen : null;
  const out = was === null || was.case.id !== after.inner.screen.case.id ? [] : [...kept];
  for (const e of events(shown)) {
    if (e.e !== "defeated") continue;
    const uid = (e as Extract<GameEvent, { e: "defeated" }>).enemy as unknown as number;
    const foe = was?.enemies.find((x) => (x.uid as unknown as number) === uid);
    if (foe === undefined || out.some((f) => f.uid === uid) || troubleOf(String(foe.enemy)) === "aboard") continue;
    out.push({ uid, kind: String(foe.enemy) });
  }
  return out;
}

/** The lead whose target is a case, by the case's id. */
function leadOfCase(caseId: string): string | null {
  const leads = game.content.leads as Readonly<Record<string, { readonly target: { readonly kind: string; readonly case?: string } } | undefined>>;
  return Object.entries(leads).find(([, l]) => l?.target.kind === "case" && l.target.case === caseId)?.[0] ?? null;
}

/**
 * A fight a step went straight into, with no way taken on the board (a day with one way on, core days.ts
 * `goStraightOn`), kept as the way taken that day so the chart draws what was fought there; null for any other step.
 * Regression (T7 r1 p1, first-timer 4): day 2's Heelers, entered straight from the Yard Gate's reward, read "Passed" on
 * the chart.
 */
export function straightInto(before: Shape["obs"], after: Shape["obs"], a: Action | null): Taken | null {
  const enc = after.inner.screen;
  if (enc.view !== "encounter" || before.inner.screen.view === "encounter" || a?.t === "follow") return null;
  const lead = leadOfCase(enc.case.id as string);
  return lead === null ? null : { act: after.inner.run.act as number, day: after.inner.run.day, action: { t: "follow", lead, route: null } as Action };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, seamAt: i.local.seamAt, taken: i.local.taken, ...(i.local.won === undefined ? {} : { won: i.local.won }), ...(i.local.lost === undefined ? {} : { lost: i.local.lost }), ...(i.local.berthed === undefined ? {} : { berthed: i.local.berthed }), ...(i.local.fallen === undefined ? {} : { fallen: i.local.fallen }), ...(i.local.removing === true ? { removing: true as const } : {}), shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: msg.rest };
      case "restSeen":
        return { ...local, rest: null };
      case "seam":
        return { ...local, seamAt: local.seamAt + 1 };
      case "won":
        return { ...local, won: msg.won };
      case "berthed":
        return { ...local, berthed: msg.berthed };
      case "removing": {
        const { removing: _shut, ...rest } = local;
        return msg.open ? { ...rest, removing: true } : rest;
      }
    }
  },
  // A way taken on the board is kept for the chart; a water stop opens its page with what it healed; the seam the step
  // plays is its own, so none of its pictures has been gone on from yet.
  onStep: (step, local) => {
    const before = step.before.inner;
    const a = step.action.t === "inner" ? step.action.action : null;
    const straight = straightInto(step.before, step.after, a);
    const took = [...(a !== null && before.screen.view === "board" && BOARD.has(a.t) ? [{ act: before.run.act as number, day: before.run.day, action: a }] : []), ...(straight === null ? [] : [straight])];
    const healed = a !== null && a.t === "offDuty" && a.what === "rest" ? step.after.inner.run.hp - before.run.hp : null;
    // What the fight paid stays the heading of every page of its reward: a hard fight's fitting, then its card.
    // Regression (T7 r2 first-timer 13): the card page after a hard fight's fitting had no heading.
    const won = wonBy(step.before, step.after, step.shown) ?? (before.screen.view === "reward" && step.after.inner.screen.view === "reward" ? (local.won ?? null) : null);
    // A car taken off stays marked through the rest of the turn it is seen in: until a new loss, the whistle or the
    // fight's end (a card played right after it would otherwise wipe the mark before it is read).
    const fresh = lostBy(step.shown);
    const whistle = a !== null && a.t === "endTurn";
    const lost = step.after.inner.screen.view !== "encounter" ? [] : fresh.length > 0 || whistle ? fresh : (local.lost ?? []);
    const berthed = berthSetBy(a, step.after);
    const fallen = fallenBy(step.before, step.after, step.shown, local.fallen ?? []);
    return { aim: null, rest: healed === null ? null : { heal: healed, straight: straightBy(step.shown) }, seamAt: 0, taken: [...local.taken, ...took], ...(won === null ? {} : { won }), ...(lost.length === 0 ? {} : { lost }), ...(berthed === null ? {} : { berthed }), ...(fallen.length === 0 ? {} : { fallen }) };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.inner.screen.view === "encounter" && obs.inner.screen.hand.some((h) => (h.uid as number) === local.aim) ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ taken: local.taken }), read: readTaken },
};

/** A fight's pay as a frame's tag (`won:<scrip>:<healed>:<flatcars or ->:<the fight>`), which `frames.place` opens. */
export const wonTag = (w: Won): string => `won:${w.gold}:${w.heal}:${w.pickUp ?? "-"}:${encodeURIComponent(w.fight)}`;

/** A `won` tag's value read back, or null. */
export function wonOfTag(v: string | undefined): Won | null {
  const m = v === undefined ? null : /^(-?\d+):(-?\d+):(-|\d+):(.*)$/.exec(v);
  return m === null ? null : { gold: Number(m[1]), heal: Number(m[2]), pickUp: m[3] === "-" ? null : Number(m[3]), fight: decodeURIComponent(m[4]!) };
}
