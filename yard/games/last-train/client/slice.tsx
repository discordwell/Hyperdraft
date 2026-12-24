// Last Train's slice of the shell's store (packages/shell/src/game.ts `Slice`; the contract: shape.tsx `Local`,
// contract.md section 3, "The slice"). What a view holds before an action: the card picked up and waiting for its foe or
// its flatcar; a drink at a station just taken, shown on its own page until the next step; how far the player has gone
// through the pictures the last step played (its act seam, its row's scenes); and what the last step paid, set or picked
// up. A step clears the pick and the pictures gone through; a pick whose card left the hand goes; Escape lets go. The
// run's map is the engine's own (core `MapView`), so nothing of the route is kept here.

import type { Action, EnemyView, GameEvent } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { Log, LogEntry, Slice } from "../../../packages/shell/src/game.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import { TRAIN } from "../mechanics/types.ts";
import { besideHer } from "./going.ts";
import type { Lesson } from "./lesson.ts";
import { lessonAfter, lessonAt, missNow, readLesson, stepNow, turnHeld, withLesson } from "./lesson.ts";
import type { BeforeLast, BerthSet, Fallen, Local, Lost, LtEvent, LtObs, LtView, Made, Shape, Won } from "./shape.tsx";
import { game } from "../content/index.ts";
import { BLOCK, atStation, berthOfPayload, cardKind, isHouse, isTakes, troubleOf } from "./shape.tsx";
import { BOSSES } from "./said.ts";
import { crewSays } from "./start.tsx";
import { PAN_LUMP, encounterOf, playsOf } from "./table.tsx";

const NONE: Local = { aim: null, rest: null, seamAt: 0 };

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. The shop's opened deck shuts itself (the shell's `TakeOut`). */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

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
  let tab = 0;
  let heal = 0;
  const fittings: string[] = [];
  for (const e of all.slice(end + 1)) {
    if (e.e === "gold") {
      const { delta } = e as Extract<GameEvent, { e: "gold" }>;
      if (delta > 0) gold += delta;
      else tab -= delta;
    }
    else if (e.e === "relic") fittings.push((e as Extract<GameEvent, { e: "relic" }>).relic as unknown as string);
    else if (e.e === "hp") {
      const h = e as Extract<GameEvent, { e: "hp" }>;
      if (h.unit.unit === "player" && h.cause === "heal") heal += h.delta;
    }
  }
  return { fight: before.inner.screen.case.name, gold, heal, ...(tab === 0 ? {} : { tab }), ...(fittings.length === 0 ? {} : { fittings }), ...(before.fight == null ? {} : { train: rode(before) }) };
}

/** What rides on each carriage of a fight, cards laid for the turn's end too. */
function rode(o: Shape["obs"]): Won["train"] & {} {
  return o.fight!.train.flatcars.map((f) => {
    const uid = f.card?.uid ?? o.lays.find((l) => l.flatcar === f.flatcar)?.card;
    return uid === undefined ? { kind: null, billed: false } : { kind: cardKind(o.inner, uid), billed: o.billed?.includes(uid) === true };
  });
}

/**
 * The carriage a step brought (a rider's, a stop's, a row's scene): the flatcars the train has now, 0 where
 * money came in its place at the cap (the train's `pickUp`); null for none.
 */
export function pickedBy(shown: Log<LtEvent>): number | null {
  let n: number | null = null;
  for (const e of events(shown)) if (e.e === "mech" && (e as { by?: string }).by === TRAIN && (e as { ev?: string }).ev === "pickUp") n = (e as { n: number }).n;
  return n;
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
      if (e.e === "mech" && e.by === TRAIN && e.ev === "returned") {
        const i = out.findLastIndex((l) => l.card !== null && l.card === e.about?.card);
        if (i >= 0) out[i] = { ...out[i]!, back: true };
      }
      if (e.e !== "mech" || e.by !== TRAIN || (e.ev !== "loose" && e.ev !== "saved" && !isTakes(e.ev)) || e.about?.block === undefined) continue;
      out.push({ flatcar: e.about.block + 1, card: e.about.card ?? null, how: e.ev === "saved" ? "loose" : e.ev, by });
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
  if (b === null || b.flatcar === null) return null;
  const card = after.inner.run.deck.find((c) => (c.uid as unknown as number) === b.card);
  return card === undefined ? null : { flatcar: b.flatcar, name: cardLabel(card) };
}

/**
 * The foes a step brought in whom the page's observation does not hold while the step plays out: one felled in it too
 * (the first pass of a train with cards on its Berths can fell one before the player's first turn), and any who came on
 * in the middle of a fight, whose page stands on the observation before. They are drawn from this.
 * Regressions: a Coyote felled by the opening pass was never drawn, so the fight waited for him with an empty board
 * (found in a played run, 2026-12-21); the Devil was thrown from his horse and there was nobody on the ground for two
 * seconds, until the step had played out (a film, 2026-12-23).
 */
export function briefBy(before: Shape["obs"], after: Shape["obs"], shown: Log<LtEvent>): readonly EnemyView[] {
  if (after.inner.screen.view !== "encounter") return [];
  const held = before.inner.screen.view === "encounter" ? before.inner.screen : after.inner.screen;
  const known = new Set(held.enemies.map((e) => e.uid));
  return events(shown).flatMap((e): EnemyView[] => {
    if (e.e !== "arrived") return [];
    const { enemy: uid, def, hp } = e as Extract<GameEvent, { e: "arrived" }>;
    return known.has(uid) ? [] : [{ uid, enemy: def, name: game.content.enemies[def]?.name ?? "", cast: null, hp, maxHp: hp, block: 0, statuses: {} as EnemyView["statuses"], intent: null, justIn: false, exposedFresh: false }];
  });
}

/**
 * The foes felled this fight whose places the layout keeps: those kept before, while the fight goes on, and each a step
 * felled that never stands aboard (shape.tsx `Fallen`); none between fights or when a fight starts. One that comes on
 * later in the same line takes the first free place. Regression (played, 2026-12-21): the Company Town's felled models each
 * kept a place for the rest of the fight, and by the sixth the one standing was three plates from its own.
 */
export function fallenBy(before: Shape["obs"], after: Shape["obs"], shown: Log<LtEvent>, kept: readonly Fallen[], brief: readonly EnemyView[] = []): readonly Fallen[] {
  const was = before.inner.screen.view === "encounter" ? before.inner.screen : null;
  const now = after.inner.screen.view === "encounter" ? after.inner.screen : null;
  // The step that wins the fight still plays on its board. Regression (played, 2026-12-21): as the last dog's end began
  // it ran to the middle of the ground, its number gone while it did.
  // Of two foes that burned in one END TURN the second ran to the first one's place as it fell (2026-12-22).
  if (now === null && was === null) return [];
  const out = now !== null && was?.case.id !== now.case.id ? [] : [...kept];
  // A model that drives off for the house the Town throws leaves it its place.
  let house: number | null = null, room: number | null = null;
  for (const e of events(shown)) {
    if (e.e === "mech" && (e as Extract<GameEvent, { e: "mech" }>).ev === "makeWay") room = ((e as Extract<GameEvent, { e: "mech" }>).about?.foe as unknown as number | undefined) ?? null;
    if (e.e === "arrived") {
      const { enemy, def } = e as Extract<GameEvent, { e: "arrived" }>;
      if (isHouse(String(def))) house = enemy as unknown as number;
      const free = out.findIndex((f) => f.by === undefined && troubleOf(f.kind) === troubleOf(String(def)));
      if (free >= 0) out[free] = { ...out[free]!, by: enemy as unknown as number };
    }
    if (e.e !== "defeated") continue;
    const uid = (e as Extract<GameEvent, { e: "defeated" }>).enemy as unknown as number;
    const foe = [...(was?.enemies ?? []), ...brief].find((x) => (x.uid as unknown as number) === uid);
    if (foe === undefined || out.some((f) => f.uid === uid) || troubleOf(String(foe.enemy)) === "aboard") continue;
    out.push({ uid, kind: String(foe.enemy), ...(uid === room && house !== null ? { by: house } : {}) });
  }
  return out;
}

/**
 * The cards made in a fight so far, by uid: those kept before while the same fight goes on, and each one the step made.
 * Regression (a player's look, 2026-12-22): the two Cinders drawn as a fight ended were never in the hand, which showed
 * the other cards alone: they were in neither the deck nor any hand the page had been given.
 */
export function madeBy(before: Shape["obs"], shown: Log<LtEvent>, kept: Made): Made {
  const gained = events(shown).flatMap((e) => (e.e === "cardGained" ? [e as Extract<GameEvent, { e: "cardGained" }>] : []));
  return { ...(before.inner.screen.view === "encounter" ? kept : {}), ...Object.fromEntries(gained.map((e) => [String(e.card), { card: String(e.def), tier: e.tier }])) };
}

/** The foe whose fall wins a fight a run's reward follows, by its uid; none for any other step, nor in a start, whose one fight pays nothing. */
export function lastFall(after: Shape["obs"], shown: Log<LtEvent>): number | null {
  if (after.inner.screen.view !== "reward" || after.start !== undefined) return null;
  const all = events(shown);
  const end = all.findIndex((e) => e.e === "encounterEnded");
  const fell = all.slice(0, Math.max(0, end)).filter((e): e is Extract<GameEvent, { e: "defeated" }> => e.e === "defeated").at(-1);
  return fell === undefined ? null : (fell.enemy as unknown as number);
}

/** The land a fight ends on (shape.tsx `Land`): as its last foe falls, or, where it beat her and where it was an act's boss, as it is over. */
function endsOn(local: Local, e: LtEvent, view: LtView | undefined): Local {
  const { before, falls, fallen } = local;
  if (falls === undefined || before === undefined || view === undefined) return local;
  const boss = before.inner.screen.view === "encounter" && BOSSES.has(before.inner.screen.case.id as string);
  const over = falls === "she" || boss;
  const ends = over ? e.e === "encounterEnded" : e.e === "defeated" && ((e as Extract<GameEvent, { e: "defeated" }>).enemy as unknown as number) === falls;
  if (ends) return { ...local, land: { obs: before, view: (over ? local.stood : undefined) ?? view, fallen: fallen ?? [], fell: falls === "she" ? null : falls } };
  return over && (e.e === "defeated" || e.e === "hp") ? { ...local, stood: view } : local;
}

/**
 * What is told just before the carriage whose shot fells the foe of that uid: the end of what came before it, or the start
 * of what it is in; null where no carriage's shot fells it. Regression (a film, 2026-12-23): END TURN pressed a second time
 * went past the winning shot, the blow and the fall; the foe stood whole, and then the page was another.
 */
export function beforeShot(shown: Log<LtEvent>, falls: number): BeforeLast | null {
  const fell = (x: LogEntry<LtEvent>): boolean => ("children" in x ? x.children.some(fell) : x.e === "defeated" && ((x as Extract<GameEvent, { e: "defeated" }>).enemy as unknown as number) === falls);
  for (let all = shown, held: LogEntry<LtEvent> | null = null; ; ) {
    const i = all.findIndex(fell);
    const at = all[i];
    if (at === undefined || !("children" in at)) return null;
    if (at.block === BLOCK.car) return i > 0 ? { told: all[i - 1]!, edge: "end" } : held === null ? null : { told: held, edge: "start" };
    [all, held] = [at.children, at];
  }
}

/** Whether a step loses a run's fight. */
const beatsHer = (before: Shape["obs"], after: Shape["obs"]): boolean => before.inner.screen.view === "encounter" && after.inner.screen.view === "over" && after.inner.screen.result === "lost" && after.start === undefined;

/**
 * The page's own observation (`Model.shown`) while a step plays out: the one it was taken on. But from the fall that wins a
 * fight it is the newest, so what the fight pays comes in while he still falls; and what is taken on that page has gone with
 * the press, whatever the step has still to play: its cards stood grey for a third of a second where health came with them.
 */
function shownOf({ local, shown, obs }: Parameters<NonNullable<Slice<Shape>["turned"]>>[0]): LtObs | null {
  const view = shown?.inner.screen.view;
  return view === "reward" || (view === "encounter" && local.land !== undefined && obs?.inner.screen.view === "reward") ? null : shown;
}

/** The line said over the fight now: a foe's as it falls, else the crew's. */
const said = (l: Local): Pick<Local, "saying"> => { const line = l.saying ?? l.crew; return line === undefined ? {} : { saying: line }; };

/**
 * The lesson as the page shows it: a run's own, and past the first run finished on this device only when it was asked for
 * again. A second run says nothing.
 */
function lessonShown(i: Parameters<Slice<Shape>["model"]>[0]): Pick<Shape["model"], "lesson"> {
  const l = i.local.lesson;
  const off = l === undefined || i.shell.mode !== "run" || (i.profile.runsPlayed > 0 && l.again !== true);
  if (off) return {};
  const { missed: _kept, ...rest } = l;
  // Not while the turn plays out: the ticket comes with the next one.
  const missed = i.local.ending === undefined ? missNow(l, i.turnAt ?? null) : null;
  return { lesson: { ...rest, step: i.local.step ?? null, ...(missed === null ? {} : { missed }) } };
}

/** Whether no step has been taken in the turn on the page: the last one was in no fight, or ended the turn before. */
const turnFresh = (l: Local, obs: Shape["obs"]): boolean => l.before !== undefined && encounterOf(l.before)?.turn !== encounterOf(obs)?.turn;

const AGAIN: Lesson = { done: [], again: true };

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: shownOf(i), view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, seamAt: i.local.seamAt, ...(i.local.asks === undefined ? {} : { asks: i.local.asks }), ...(i.local.before === undefined ? {} : { before: i.local.before }), ...(i.local.back === true ? { back: true as const } : {}), ...(i.local.won === undefined ? {} : { won: i.local.won }), ...(i.local.land === undefined ? {} : { land: i.local.land }), ...(i.local.stands === undefined ? {} : { stands: i.local.stands }), ...(i.local.lost === undefined ? {} : { lost: i.local.lost }), ...(i.local.berthed === undefined ? {} : { berthed: i.local.berthed }), ...(i.local.picked === undefined ? {} : { picked: i.local.picked }), ...(i.local.fallen === undefined ? {} : { fallen: i.local.fallen }), ...(i.local.brief === undefined ? {} : { brief: i.local.brief }), ...(i.local.made === undefined ? {} : { made: i.local.made }), ...(i.local.removing === undefined ? {} : { removing: i.local.removing }), ...(i.local.ending === undefined ? {} : { ending: i.local.ending }), ...(i.local.near === undefined ? {} : { near: i.local.near }), ...said(i.local), ...(i.local.details === true ? { details: true as const } : {}), ...lessonShown(i), shell: i.shell }),
  turned: (i) => shownOf(i) === null,
  update: (local, msg, obs) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: msg.rest };
      case "seam":
        return { ...local, seamAt: local.seamAt + 1 };
      case "won":
        return { ...local, won: msg.won };
      case "berthed":
        return { ...local, berthed: msg.berthed };
      case "picked":
        return { ...local, picked: msg.flatcars };
      case "removing": {
        const { removing: _shut, ...rest } = local;
        return msg.open === false ? rest : { ...rest, removing: msg.open };
      }
      case "details": {
        const { details: _shut, ...rest } = local;
        return msg.on ? { ...rest, details: true } : rest;
      }
      case "asks": {
        const { asks: _left, ...rest } = local;
        return msg.how === null ? rest : { ...rest, asks: msg.how };
      }
      case "near": {
        const { near: _drawn, beforeLast: _told, ...rest } = local;
        return rest;
      }
      case "covered": {
        const { land: _under, ...rest } = local;
        return rest;
      }
      case "goes": {
        const { stands: _over, ...rest } = local;
        return rest;
      }
      case "lesson":
        if (msg.to === "skip") return withLesson(local, { done: local.lesson?.done ?? [], over: true }, null);
        // While a turn plays out its first step waits for the end of it (`onSettle`).
        if (obs === null || local.ending !== undefined) return withLesson(local, AGAIN, null);
        return withLesson(local, lessonAt(AGAIN, obs, turnFresh(local, obs)), stepNow(obs, AGAIN));
    }
  },
  // A drink at a station opens its page with what it healed; the pictures the step plays are its own, so none of them has
  // been gone on from yet.
  onStep: (step, local) => {
    const before = step.before.inner;
    const a = step.action.t === "inner" ? step.action.action : null;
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
    // Buck's carriage is said on the chart, which his cards stand over until one is taken or they are left.
    const picked = step.after.inner.screen.view !== "board" ? null : a?.t === "mech" && a.payload.startsWith(`${TRAIN_ACTS.buck}:`) ? (local.picked ?? null) : pickedBy(step.shown);
    const brief = briefBy(step.before, step.after, step.shown);
    const fallen = fallenBy(step.before, step.after, step.shown, local.fallen ?? [], brief);
    const made = madeBy(step.before, step.shown, local.made ?? {});
    const falls = beatsHer(step.before, step.after) ? "she" : lastFall(step.after, step.shown);
    const last = typeof falls === "number" ? beforeShot(step.shown, falls) : null;
    // The land stands under every page of what the fight paid, and under the step that leaves the last of them.
    const land = before.screen.view === "reward" ? local.land : undefined;
    const lesson = local.lesson === undefined ? undefined : lessonAfter(local.lesson, local.step ?? null, step.action, step.before);
    // The step that stood stands on while it is still the one to do; the next comes once this step has played out.
    const stands = local.step !== undefined && !whistle && stepNow(step.after, lesson) === local.step ? local.step : null;
    const next: Local = { aim: null, rest: healed === null ? null : { heal: healed }, seamAt: 0, before: step.before, ...(won === null ? {} : { won }), ...(falls === null ? {} : { falls }), ...(last === null ? {} : { beforeLast: last }), ...(land === undefined ? {} : { land }), ...(besideHer(step.before) && step.after.inner.screen.view === "board" && !atStation(step.after) ? { stands: true as const } : {}), ...(lost.length === 0 ? {} : { lost }), ...(berthed === null ? {} : { berthed }), ...(picked === null ? {} : { picked }), ...(fallen.length === 0 ? {} : { fallen }), ...(brief.length === 0 ? {} : { brief }), ...(Object.keys(made).length === 0 ? {} : { made }), ...(whistle ? { ending: a.payload.endsWith(":wo") ? "wide" : a.payload.endsWith(":hb") ? "highball" : "end" } : {}), ...(local.crew === undefined ? {} : { crew: local.crew }), ...(local.details === true ? { details: true } : {}) };
    return withLesson(next, lesson, stands);
  },
  onCue: (d, was, view) => {
    const last = was.beforeLast;
    const told = d.cue.t === "event" ? d.cue.event === last?.told : d.cue.t === "block" && d.cue.block === last?.told && d.cue.edge === last.edge;
    const local = told ? { ...was, near: true as const } : was;
    if (d.cue.t !== "event") return local;
    const e = d.cue.event;
    if (e.e === "words") return { ...local, saying: { by: e.by, text: e.text } };
    // What a foe says as it falls goes with it.
    const { saying: _said, ...quiet } = local;
    return endsOn(e.e === "defeated" ? quiet : local, e, view);
  },
  onSettle: (obs, local) => {
    const { ending, saying, beforeLast: _told, near: _drawn, crew: was, ...played } = local;
    // The crew's line stands until END TURN has played out, then gives way to the next one, or to none. Regression
    // (played, 2026-12-22): gone at the press, it uncovered the fight's opening line again while the turn played.
    const crew = crewSays(obs) ?? (ending === undefined ? was : undefined);
    const quiet = ending === undefined && saying === undefined && crew?.text === was?.text ? local : { ...played, ...(crew === undefined ? {} : { crew }) };
    const lesson = lessonAt(local.lesson, obs, turnFresh(local, obs));
    const step = stepNow(obs, lesson);
    const at = lesson === quiet.lesson && step === (quiet.step ?? null) ? quiet : withLesson(quiet, lesson, step);
    const stays = at.aim === PAN_LUMP ? playsOf(obs.legal, PAN_LUMP).length > 0 : at.aim !== null && obs.inner.screen.view === "encounter" && obs.inner.screen.hand.some((h) => (h.uid as number) === at.aim);
    // A step starts from a slice with no `settled`: one that settles with it is a page UNDO went back to.
    return { ...at, ...(stays ? {} : { aim: null }), settled: true, ...(local.settled === true ? { back: true as const } : {}) };
  },
  cancel,
  holds: (m) => (m.obs === null ? null : turnHeld(m.obs, m.lesson)),
  // The working shown or not is the player's own habit, and the lesson is given once: both kept on this device, across runs.
  device: {
    write: (l) => ({ details: l.details === true, ...(l.lesson === undefined ? {} : { lesson: l.lesson }) }),
    read: (raw, l) => {
      const kept = raw as { readonly details?: unknown; readonly lesson?: unknown } | null;
      const lesson = readLesson(kept?.lesson);
      return { ...l, ...(kept?.details === true ? { details: true as const } : {}), ...(lesson === undefined ? {} : { lesson }) };
    },
  },
};

/** A fight's pay as a frame's tag (`won:<scrip>:<healed>:<the fight>`), which `frames.place` opens. */
export const wonTag = (w: Won): string => `won:${w.gold}:${w.heal}:${encodeURIComponent(w.fight)}`;

/** A `won` tag's value read back, or null. */
export function wonOfTag(v: string | undefined): Won | null {
  const m = v === undefined ? null : /^(-?\d+):(-?\d+):(.*)$/.exec(v);
  return m === null ? null : { gold: Number(m[1]), heal: Number(m[2]), fight: decodeURIComponent(m[3]!) };
}
