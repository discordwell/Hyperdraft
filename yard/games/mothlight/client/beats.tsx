
import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Swing } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { comersWith, fallBy } from "./fell.ts";
import { deedOf, timesOf } from "./road/deed.ts";
import { blowOf, foeBlow } from "./skin/blows.ts";
import { drawnOf, heftOf, holdOf } from "./skin/heft.ts";
import { AFTER_MS, BEACON, LOST_MS, moodOf, say } from "./skin/light.ts";
import { HUSHED } from "./skin/quake.ts";
import { COMES } from "./skin/rise.ts";
import { beakOf } from "./outcome.tsx";
import { HERO, enemyId, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck", taken: "taken" };

function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): FigureId | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct") ?? [];
  const k = acts.indexOf(block);
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, k)] ?? row.at(-1);
  return e === undefined ? null : enemyId(e.uid);
}

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));

function weightAt(who: FigureId, at: At) {
  if (who === HERO) return "medium" as const;
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who) : undefined;
    if (e !== undefined) return weightOf(e.enemy);
  }
  return "medium" as const;
}

/** The share of all its health that `n` is to whom it is taken from. */
function shareOf(n: number, who: FigureId, at: At): number {
  for (const o of [at.before, at.obs]) {
    const most = who === HERO ? o?.run.maxHp : o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who)?.maxHp : undefined;
    if (most !== undefined && most > 0) return n / most;
  }
  return 0;
}

/** The health `who` has just now, and all it can have. */
function healthOf(who: FigureId, at: At): { readonly left: number; readonly most: number } {
  if (who === HERO) return { left: at.view.hp, most: (at.before ?? at.obs)?.run.maxHp ?? at.view.hp };
  const left = at.view.encounter?.enemies.find((x) => enemyId(x.uid) === who)?.hp ?? 0;
  for (const o of [at.before, at.obs]) {
    const most = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who)?.maxHp : undefined;
    if (most !== undefined) return { left, most };
  }
  return { left, most: left };
}

type Hit = Extract<GameEvent, { e: "hit" }>;
const throughOf = (e: Hit): number => Math.max(0, e.amount - (e.taken ?? 0) - e.absorbed);

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);

/** The heaviest blow of `block` on one of `whom`, known as it is drawn back for. */
function heaviest(block: Block<GameEvent>, whom: readonly FigureId[], at: At): number {
  const lost = new Map<FigureId, number>();
  let worst = 0;
  for (const e of flat(block)) {
    if (e.e !== "hit" || !e.attack || !whom.includes(whoOf(e.target))) continue;
    const who = whoOf(e.target), { left, most } = healthOf(who, at), n = throughOf(e), gone = lost.get(who) ?? 0;
    worst = Math.max(worst, heftOf(n, left - gone, most));
    lost.set(who, gone + n);
  }
  return worst;
}

const struck = (block: Block<GameEvent>): FigureId[] => flat(block).flatMap((e) => (e.e === "hit" && e.attack ? [whoOf(e.target)] : []));

const attackOf = (who: FigureId, hits: readonly FigureId[], swing: Swing, at: At, foes: readonly FigureId[] = hits): Beat | null =>
  foes.length === 0 ? null : { beat: "attack", who, at: [...new Set(foes)], hits: hits.length, swing, weight: weightAt(who, at) };

/** How long Bleeding has for each it takes from, in ms: one is seen after another. */
const TOLL_MS = 220;

/** A moment of the game's own before what follows; none with motion off. */
const wait = (ms: number, at: At): Beat => ({ beat: "hold", ms: at.level === "off" ? 0 : ms });
const some = (...beats: readonly (Beat | null)[]): Beat[] => beats.filter((b) => b !== null);

const cardOf = (uid: number, at: At): string | null => [at.obs, at.before].flatMap((o) => o?.run.deck ?? []).find((c) => c.uid === uid)?.card ?? null;

/** The card a play is of: the one that leaves the hand for it, or is set down at its end once a choice is made. */
function playedIn(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e) => e.e === "cardMoved" && (e.to === "resolving" || e.from === "resolving"));
  return moved?.e === "cardMoved" ? cardOf(moved.card, at) : null;
}

/** The foes a play does something to without a blow: a status set, a move put off. */
const touched = (block: Block<GameEvent>): FigureId[] => flat(block).flatMap((e) =>
  e.e === "status" && e.unit.unit === "enemy" && e.delta > 0 ? [whoOf(e.unit)] : e.e === "intent" && e.actor !== null ? [enemyId(e.actor)] : []);

/** What goes off by itself at `i` of `log`: the foes it strikes, before the next thing goes off or a blow is struck. */
function struckBy(log: readonly (GameEvent | Block<GameEvent>)[], i: number): FigureId[] {
  const foes: FigureId[] = [];
  for (const e of log.slice(i + 1)) {
    if ("children" in e || e.e === "triggered" || (e.e === "hit" && e.attack)) break;
    if (e.e === "hit" && e.target.unit === "enemy") foes.push(whoOf(e.target));
  }
  return foes;
}

/** The beak a card comes back from: a thief drops what it took as it falls. */
function droppedBy(e: GameEvent, cue: Cue<GameEvent>): string | undefined {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [];
  const fell = log.slice(0, log.indexOf(e)).findLast((x) => !("children" in x) && x.e === "defeated");
  return fell !== undefined && !("children" in fell) && fell.e === "defeated" ? beakOf(enemyId(fell.enemy)) : undefined;
}

function goesOff(e: Extract<GameEvent, { e: "triggered" }>, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [], foes = struckBy(log, log.indexOf(e));
  const card = e.by.src === "habit" ? cardOf(e.by.card, at) : null;
  // As a turn ends or starts there is time to see a wall come down; what goes off at every card must hold nothing up.
  if ((e.on === "turnEnd" || e.on === "turnStart") && foes.length > 0 && card !== null) return some({ beat: "pose", who: HERO, pose: say.again(card, foes.length), as: "play" }, attackOf(HERO, foes, "shot", at), wait(blowOf(card).lead, at));
  return [{ beat: "pose", who: HERO, pose: say.again(card, foes.length), as: "idle", quick: true }];
}

/**
 * How a fight ends: the wick settles or goes out; a keeper's fall lights its beacon; a loss puts out everything. It is
 * told as the fight's end opens, ahead of the event that turns the page: a cut turns it as its own cue begins.
 */
function endOf(e: Extract<GameEvent, { e: "encounterEnded" }>, at: At): readonly Beat[] {
  // With motion off the lit beacon still stands long enough to be seen: it is what the act was for.
  const tell = (pose: string, ms: number): Beat[] => [{ beat: "pose", who: HERO, pose, as: "idle" }, { beat: "hold", ms, press: "ends" }];
  const off = at.level === "off";
  if (e.result === "loss") return tell(say.lost, off ? 0 : LOST_MS);
  const before = at.before ?? null;
  const last = at.obs?.lantern.last;
  if (before !== null && moodOf(before, null)?.tier === 2) return tell(last === "given" ? say.given : say.beacon, off ? 700 : BEACON.all);
  return tell(last === "lit" || last === "kept" ? say.kept : say.spent, off ? 0 : AFTER_MS);
}

/** The fight that begins is an act's keeper's, and it is seen to come. */
const awaited = (at: At): boolean => at.level !== "off" && at.obs != null && moodOf(at.obs, null)?.tier === 2;
const inside = (cue: Cue<GameEvent>, kind: Block<GameEvent>["block"]): boolean => cue.t === "event" && cue.within.some((b) => b.block === kind);

/**
 * Those who come in together. A keeper comes up out of the water, and nothing goes on until it has: as the fight begins,
 * and in the middle of one, where it is another's next shape. With motion off it is there at once, as any foe is.
 */
function comeBeats(comers: readonly Extract<GameEvent, { e: "arrived" }>[], cue: Cue<GameEvent>, at: At): readonly Beat[] {
  const all = comers.map((x): Beat => ({ beat: "arrive", who: enemyId(x.enemy), from: "right" })), keepers = comers.filter((x) => weightOf(x.def) === "boss");
  if (keepers.length === 0 || at.level === "off") return all;
  return [...all, ...keepers.map((x): Beat => ({ beat: "own", move: say.rises, who: enemyId(x.enemy), ms: 0 })), wait(inside(cue, "encounterStart") ? COMES.all : COMES.again, at)];
}

function eventBeats(e: GameEvent, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  const comers = cue.t === "event" ? comersWith(e, cue.within) : [];
  switch (e.e) {
    case "hit": {
      const who = whoOf(e.target), through = throughOf(e), { left, most } = healthOf(who, at), heft = heftOf(through, left, most);
      const falls = fallBy(e, cue.t === "event" ? cue.within : []) !== null && weightAt(who, at) !== "boss";
      return some({ beat: "own", move: say.struck(through, e.absorbed, shareOf(through, who, at), heft), who, ms: 0 }, { beat: "hit", who, amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null, pause: holdOf(heft) }, falls ? { beat: "own", move: say.fells, who, ms: 0 } : null);
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      // What a newcomer brings along it comes in with.
      return comers.some((x) => e.unit.unit === "enemy" && x.enemy === e.unit.uid) ? [] : [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      if (e.cause === "bleeding" && e.delta < 0) return [{ beat: "own", move: say.bleeds(-e.delta), who: whoOf(e.unit), ms: at.level === "off" ? 0 : TOLL_MS }];
      // The next coast's light heals: that is told on its chart (slice.tsx `gotBy`), and the card just taken goes at the press (filmed 2026-12-23: it stood for 400 ms).
      if ((at.obs?.run.act ?? 0) > (at.before?.run.act ?? Infinity)) return [];
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return comers[0] === e ? comeBeats(comers, cue, at) : [];
    case "defeated":
      // The theatre has a foe go down with its blow itself (fell.ts), and a keeper after it.
      return [{ beat: "defeat", who: enemyId(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightAt(enemyId(e.enemy), at), late: true }];
    case "cardMoved": {
      if (e.to === "taken" && e.by !== undefined && cue.t === "event") {
        // All it swallows at once goes down together.
        const all = (cue.within.at(-1)?.children ?? []).filter((x): x is typeof e => "e" in x && x.e === "cardMoved" && x.to === "taken" && x.by === e.by);
        if (all.length > 0 && all.indexOf(e) === 0) return [{ beat: "pose", who: enemyId(e.by), pose: say.gulp(all.length), as: "idle" }, wait(520, at)];
      }
      // What a thief drops as it falls comes back from where it fell.
      const from = e.from === "deck" && e.to === "hand" ? droppedBy(e, cue) : ZONE[e.from];
      const to = ZONE[e.to];
      return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to }];
    }
    case "mech":
      return e.by === "foes" && e.ev === "steals" && e.about?.foe !== undefined ? [{ beat: "own", move: say.takes, who: enemyId(e.about.foe), ms: 0 }] : [];
    case "turnStarted":
      return [{ beat: "turn", who: HERO }];
    case "triggered":
      return goesOff(e, cue, at);
    case "encounterStarted":
      // The water lies dark for a keeper. One press goes to the end of all of it (`cues`).
      if (awaited(at)) return [{ beat: "cut" }, { beat: "pace", rate: 1, press: "ends" }, { beat: "own", move: say.awaits, who: HERO, ms: 0 }, { beat: "hold", ms: COMES.dark }];
      return [{ beat: "cut" }];
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

/** An answer to the dark water: the page stands until each thing it does has got where it goes (road/deed.ts), and a press goes on at once. */
function deedBeats(cue: Cue<GameEvent>, at: At): readonly Beat[] | null {
  const block = cue.t === "block" ? cue.block : cue.t === "event" ? cue.within.at(-1) : undefined;
  const deed = block?.block === "day" && at.level !== "off" ? deedOf(at.before, at.obs) : null;
  if (deed === null || block === undefined) return null;
  const events = flat(block), times = timesOf(deed, events);
  if (cue.t === "block") return cue.edge === "start" ? [{ beat: "pace", rate: 1, press: "ends" }, { beat: "hold", ms: times[0]! }] : [];
  const i = cue.t === "event" ? events.indexOf(cue.event) : -1;
  return i < 0 ? null : [{ beat: "hold", ms: times[i + 1]! - times[i]! }];
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    const deed = deedBeats(cue, at);
    if (deed !== null) return deed;
    if (cue.t === "event") return eventBeats(cue.event, cue, at);
    if (cue.t !== "block") return [];
    if (cue.edge === "end") return cue.block.block === "encounterStart" && awaited(at) ? [{ beat: "pace", rate: 1 }] : [];
    const b = cue.block;
    if (b.block === "play") {
      const card = playedIn(b, at);
      if (card === null) return [];
      const blow = blowOf(card), foes = struck(b).filter((w) => w !== HERO);
      const marks = blow.form === "hex" ? touched(b) : [];
      const heft = heaviest(b, foes, at);
      return some({ beat: "pose", who: HERO, pose: card, as: "play" }, foes.length > 0 ? { beat: "own", move: say.aims(heft, blow.swing === "blow"), who: HERO, ms: 0 } : null, attackOf(HERO, foes, "shot", at, foes.length > 0 ? foes : marks), foes.length > 0 || marks.length > 0 ? wait(blow.lead + drawnOf(heft), at) : null);
    }
    if (b.block === "enemyAct") {
      const who = actorOf(cue.block, cue.within, at);
      if (who === null) return [];
      const foe = at.before?.screen.view === "encounter" ? at.before.screen.enemies.find((e) => enemyId(e.uid) === who) : undefined;
      const action = foe?.intent?.action ?? null, how = action === null ? null : foeBlow(action);
      const blow = attackOf(who, struck(b).filter((w) => w === HERO), how?.swing ?? "blow", at);
      // Before a blow that takes a third of all Pip's health the sea holds its breath.
      const worst = Math.max(0, ...flat(b).map((e) => (e.e === "hit" && e.attack && e.target.unit === "player" ? e.amount - (e.taken ?? 0) - e.absorbed : 0)));
      const hush: Beat | null = blow !== null && at.level !== "off" && shareOf(worst, HERO, at) >= HUSHED ? { beat: "own", move: say.hush, who, ms: 0 } : null;
      return some({ beat: "turn", who }, hush, action === null ? null : { beat: "pose", who, pose: action, as: "idle" }, blow, blow === null || how === null ? null : wait(how.lead, at));
    }
    if (b.block === "encounterEnd") {
      const e = flat(b).find((x) => x.e === "encounterEnded");
      return e?.e === "encounterEnded" ? endOf(e, at) : [];
    }
    // What was set to come comes as the turn opens: its blows fall out of the sky.
    if (b.block === "turnStart") {
      const first = b.children.findIndex((e) => !("children" in e) && e.e === "triggered");
      const foes = (first < 0 ? b.children : b.children.slice(0, first)).flatMap((e) => ("children" in e || e.e !== "hit" || !e.attack ? [] : [whoOf(e.target)]));
      const waited = at.before?.screen.view === "encounter" && at.before.screen.nextTurn.length > 0;
      if (foes.length > 0) return some({ beat: "pose", who: HERO, pose: say.later(foes.length), as: "play" }, attackOf(HERO, foes, "shot", at), wait(260, at));
      if (waited) return [{ beat: "pose", who: HERO, pose: say.later(0), as: "idle", quick: true }];
    }
    return [];
  },
  panels: () => [],
};
