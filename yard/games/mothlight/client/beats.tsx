
import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Swing } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { FELT_MS, SINK_MS, comersWith, fallBy } from "./fell.ts";
import { hatched } from "./hatch.ts";
import { deedOf, timesOf } from "./road/deed.ts";
import { REACHES_MS, blowOf, foeBlow } from "./skin/blows.ts";
import { drawnOf, heftOf, holdOf } from "./skin/heft.ts";
import { AFTER_MS, BEACON, LOST_MS, moodOf, say } from "./skin/light.ts";
import { HUSHED } from "./skin/quake.ts";
import { COMES } from "./skin/rise.ts";
import { beakOf, throughOf } from "./outcome.tsx";
import { BURIED_MS, TAKEN_MS } from "./pace.ts";
import { LEAD_MS } from "./spend.tsx";
import { helpedIn } from "./rises.tsx";
import { HERO, encounterOf, enemyId, halvesBy, marksOf, passed, passes, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck", taken: "taken" };

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);
const fallenIn = (blocks: readonly (GameEvent | Block<GameEvent>)[]): readonly number[] => blocks.flatMap(flat).flatMap((e) => (e.e === "defeated" ? [e.enemy] : []));

/** Who acts in `block`: each in its place, but for those who fell before it came to them. */
export function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): FigureId | null {
  const turn = within.at(-1)?.children ?? [], acts = turn.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct");
  const fell = fallenIn(turn.slice(0, turn.indexOf(block))), up = at.view.encounter?.enemies.map((e) => e.uid) ?? [];
  const row = at.before?.screen.view === "encounter" ? at.before.screen.enemies.map((e) => e.uid) : up;
  const waits = [...row.filter((uid) => up.includes(uid) || fell.includes(uid)), ...up.filter((uid) => !row.includes(uid))];
  let who: number | undefined;
  for (const act of acts.slice(0, acts.indexOf(block) + 1)) {
    const gone = fallenIn(turn.slice(0, turn.indexOf(act)));
    do who = waits.shift(); while (who !== undefined && gone.includes(who));
  }
  return who === undefined ? (up.length === 0 ? null : enemyId(up.at(-1)!)) : enemyId(who);
}

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));
/** Health a foe takes from itself: one that burns down. */
export const burnsDown = (e: Event<"hp">): boolean => e.unit.unit === "enemy" && e.by?.src === "enemy" && e.by.enemy === e.unit.uid;

/** The foe `who`, from the page before, the page after, or the way between them. */
const foeAt = (who: FigureId, at: At) => [...[at.before ?? null, at.obs].flatMap((o) => encounterOf(o)?.enemies ?? []), ...passed(at.obs)].find((x) => enemyId(x.uid) === who);
function weightAt(who: FigureId, at: At) {
  const foe = who === HERO ? undefined : foeAt(who, at);
  return foe === undefined ? "medium" as const : weightOf(foe.enemy);
}

/** The share of all its health that `n` is to whom it is taken from. */
function shareOf(n: number, who: FigureId, at: At): number {
  const most = who === HERO ? (at.before ?? at.obs)?.run.maxHp : foeAt(who, at)?.maxHp;
  return most !== undefined && most > 0 ? n / most : 0;
}

/** The health `who` has just now, and all it can have. */
function healthOf(who: FigureId, at: At): { readonly left: number; readonly most: number } {
  if (who === HERO) return { left: at.view.hp, most: (at.before ?? at.obs)?.run.maxHp ?? at.view.hp };
  const left = at.view.encounter?.enemies.find((x) => enemyId(x.uid) === who)?.hp ?? 0;
  return { left, most: foeAt(who, at)?.maxHp ?? left };
}

type Event<K extends GameEvent["e"]> = Extract<GameEvent, { e: K }>;
type Hit = Event<"hit">;
/** How soon the next of one's blows lands after another, in ms: five are told in a second. */
const NEXT_MS = 195;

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

/** A hit of a foe's that goes past Pip (Blow Out the Lamp): no hit is told, only this. */
const isMiss = (x: Entry): boolean => !("children" in x) && x.e === "mech" && x.by === "wick" && x.ev === "missed";
/** Whom a foe's move strikes at, or past, hit by hit. */
const struckAt = (block: Block<GameEvent>): FigureId[] => [...flat(block).filter(isMiss).map(() => HERO), ...struck(block).filter((w) => w === HERO)];
const struck = (block: Block<GameEvent>): FigureId[] => flat(block).flatMap((e) => (e.e === "hit" && e.attack ? [whoOf(e.target)] : []));

const attackOf = (who: FigureId, hits: readonly FigureId[], swing: Swing, at: At, foes: readonly FigureId[] = hits): Beat | null =>
  foes.length === 0 ? null : { beat: "attack", who, at: [...new Set(foes)], hits: hits.length, swing, weight: weightAt(who, at) };

/** The blows after `e` in its block that are its striker's too, as it was drawn back for once. */
function more(e: Hit, cue: Cue<GameEvent>): number {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [];
  return log.slice(log.indexOf(e) + 1).filter((x) => !("children" in x) && x.e === "hit" && x.attack === e.attack && x.target.unit === e.target.unit).length;
}

type Entry = GameEvent | Block<GameEvent>;
const isBlow = (x: Entry): x is Hit => !("children" in x) && x.e === "hit" && x.attack;
type Mark = Extract<GameEvent, { e: "status" | "block" }>;
const isMark = (x: Entry): x is Mark => !("children" in x) && (x.e === "status" || x.e === "block") && x.delta > 0 && !(x.e === "status" && x.status === "grit");
/** What a card or a foe's move does before its first blow lands goes with that blow: a mark was there before what brings it (filmed 2026-12-23). */
function broughtBy(e: Hit, cue: Cue<GameEvent>): readonly Mark[] {
  const block = cue.t === "event" ? cue.within.at(-1) : undefined;
  if (block === undefined || (block.block !== "play" && block.block !== "enemyAct") || block.children.find(isBlow) !== e) return [];
  return block.children.slice(0, block.children.indexOf(e)).filter(isMark);
}
const comesWithBlow = (e: Mark, cue: Cue<GameEvent>): boolean => {
  const first = cue.t === "event" ? cue.within.at(-1)?.children.find(isBlow) : undefined;
  return first !== undefined && broughtBy(first, cue).includes(e);
};
/** How long after what brings a mark is at a body the mark is on its plate: its sign stands there, and goes down (skin/signs.ts). */
const SETTLES_MS = 250;
/** How long the shell gives a mark, or Block, before what comes after it, in ms. */
const MARKED_MS = 180;
/** The marks of one kind set on several at once, with `e`: they come in one frame. */
function marksWith(e: Event<"status">, log: readonly Entry[]): readonly Event<"status">[] {
  const alike = (x: Entry | undefined): x is Event<"status"> => x !== undefined && !("children" in x) && x.e === "status" && x.delta > 0 && x.status === e.status;
  let [from, to] = [log.indexOf(e), log.indexOf(e)];
  while (alike(log[from - 1])) from--;
  while (alike(log[to + 1])) to++;
  const all = log.slice(from, to + 1).filter(alike);
  return new Set(all.map((x) => whoOf(x.unit))).size === all.length ? all : [e];
}
/** The signs of the marks a card without a blow sets, each to land as its mark does; `lead`: when what it sends is there. */
function signsOf(block: Block<GameEvent>, lead: number): readonly Extract<Beat, { beat: "own" }>[] {
  const signs: Extract<Beat, { beat: "own" }>[] = [], on = new Map<FigureId, Set<string>>();
  let t = lead + SETTLES_MS;
  for (const e of block.children) {
    if ("children" in e || e.e === "triggered" || (e.e === "cardMoved" && e.to === "hand")) break;
    if (e.e === "block" && e.delta > 0) t += MARKED_MS;
    if (e.e !== "status" || e.delta <= 0) continue;
    const who = whoOf(e.unit), others = on.get(who) ?? new Set<string>();
    // Pip's own Flame is seen to come into the lantern.
    if (who !== HERO) signs.push({ beat: "own", move: say.brings(e.status, t, [...others].filter((x) => x !== e.status).length), who, ms: 0 });
    on.set(who, others.add(e.status));
    if (marksWith(e, block.children).at(-1) === e) t += MARKED_MS;
  }
  return signs;
}
/** What adds to a card's blows, each to jump as it does: what it counts and Pip's Flame as Pip draws back, a foe's Exposed as the blow gets there, and with it the rule by which it takes half. */
function addsTo(card: string, foes: readonly FigureId[], lands: number, at: At): readonly Beat[] {
  const fight = at.view.encounter, blow = blowOf(card), on = (what: "exposed" | "bleeding") => fight?.enemies.filter((x) => foes.includes(enemyId(x.uid)) && (x.statuses[what] ?? 0) > 0).map((x) => enemyId(x.uid)) ?? [];
  const red = (fight?.habits ?? []).some((uid) => cardOf(uid, at) === "moth_red") && on("bleeding").length > 0;
  const own = [...(red ? [[HERO, "red"] as const] : []), ...blow.counts.filter((c) => c !== "bleeding" && (c === "energy" || (fight?.block ?? 0) > 0)).map((c) => [HERO, c] as const), ...(red || blow.counts.includes("bleeding") ? on("bleeding").map((who) => [who, "bleeding"] as const) : []), ...((fight?.statuses["grit"] ?? 0) > 0 ? [[HERO, "grit"] as const] : [])];
  const there = [...on("exposed").map((who) => [who, "exposed"] as const), ...(fight?.enemies ?? []).flatMap((x) => { const by = foes.includes(enemyId(x.uid)) ? halvesBy(marksOf(at.before ?? null, x.uid)) : null; return by === null ? [] : [[enemyId(x.uid), by] as const]; })];
  // One after another, each sooner after the last.
  return [...own.map(([who, what], i): Beat => ({ beat: "own", move: say.adds(what, 30 + 90 * (1 - 0.6 ** i) / 0.4), who, ms: 0 })), ...there.map(([who, what]): Beat => ({ beat: "own", move: say.adds(what, Math.max(0, lands - 40)), who, ms: 0 }))];
}
const marksPip = (block: Block<GameEvent>): boolean => block.children.some((x) => !("children" in x) && x.e === "status" && x.delta > 0 && x.unit.unit === "player");
const markBeat = (e: Mark): Beat => (e.e === "status" ? { beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta } : { beat: "guard", who: whoOf(e.unit), amount: e.delta });

/** `e` and the hits of `hits` that fall with it: each foe's next. */
function withIt(e: Hit, hits: readonly Hit[]): readonly Hit[] {
  let row: Hit[] = [];
  for (const x of hits) {
    if (row.some((r) => whoOf(r.target) === whoOf(x.target))) {
      if (row.includes(e)) break;
      row = [];
    }
    row.push(x);
  }
  return row;
}
/** The card played goes to every foe by the light of Round She Goes. */
const goesRound = (play: Block<GameEvent>): boolean => play.children.some((x) => !("children" in x) && x.e === "mech" && x.by === "wick" && x.ev === "beam");
/** What is left of a blow goes on into all who have come for those it felled. */
const goesOn = (x: Entry): boolean => !("children" in x) && x.e === "mech" && x.by === "foes" && x.ev === "rest";
/** Something of yours goes off by itself: a Power, a relic, a wave, the rest of a blow. */
const goes = (x: Entry): boolean => !("children" in x) && (x.e === "triggered" || rolls(x) || goesOn(x));
/**
 * How much sooner a thing comes that stands at `i` of `log`, for all that has gone off by itself and struck before it: in a
 * chain each step follows the last more closely (a judge of the films, 2026-12-24: every one of them took 570 ms).
 */
const sooner = (log: readonly Entry[], i: number): number => 0.8 ** Math.min(5, log.slice(0, Math.max(0, i)).filter((x, k) => goes(x) && struckBy(log, k).length > 0).length);
/** The hits on every foe that fall as one with `e`: a card's on all of them, or a Power's or a relic's that leaves none out. */
export function rowOf(e: Hit, cue: Cue<GameEvent>, at: At): readonly Hit[] {
  const block = cue.t === "event" ? cue.within.at(-1) : undefined, log = block?.children ?? [];
  if (block === undefined || e.target.unit !== "enemy") return [e];
  if (e.attack) {
    const card = block.block === "play" ? playedIn(block, at) : null;
    return card === null || !(blowOf(card).all || goesRound(block)) ? [e] : withIt(e, log.filter(isBlow));
  }
  const i = log.indexOf(e), from = log.slice(0, i).findLastIndex(goes), to = log.findIndex((x, k) => k > i && goes(x));
  const row = from < 0 ? [e] : withIt(e, log.slice(from + 1, to < 0 ? undefined : to).filter((x): x is Hit => !("children" in x) && x.e === "hit" && !x.attack && x.target.unit === "enemy"));
  const there = (at.view.encounter?.enemies ?? []).map((x) => enemyId(x.uid));
  return row.length > 1 && there.every((who) => row.some((x) => whoOf(x.target) === who)) ? row : [e];
}

const rolls = (x: Entry): boolean => !("children" in x) && x.e === "mech" && x.by === "wick" && x.ev === "wave";
/** Whether a foe fell to a hit that others have yet to feel in the same frame, or whose wave rolls on to them: nothing waits for it. */
function fellInRow(e: Event<"defeated">, cue: Cue<GameEvent>, at: At): boolean {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [], hit = log.slice(0, log.indexOf(e)).findLast((x): x is Hit => !("children" in x) && x.e === "hit");
  return at.level !== "off" && hit !== undefined && whoOf(hit.target) === enemyId(e.enemy) && (rowOf(hit, cue, at).at(-1) !== hit || log.slice(log.indexOf(e)).some(rolls));
}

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
  // A foe who only reckons its next move anew gets nothing (filmed 2026-12-23).
  e.e === "status" && e.unit.unit === "enemy" && e.delta > 0 ? [whoOf(e.unit)] : e.e === "intent" && e.hesitate && e.actor !== null ? [enemyId(e.actor)] : []);

/** What goes off by itself at `i` of `log`: the foes it strikes, before the next thing goes off or a blow is struck. */
function struckBy(log: readonly (GameEvent | Block<GameEvent>)[], i: number): FigureId[] {
  const foes: FigureId[] = [];
  for (const e of log.slice(i + 1)) {
    if ("children" in e || e.e === "triggered" || (e.e === "hit" && e.attack)) break;
    if (e.e === "hit" && e.target.unit === "enemy") foes.push(whoOf(e.target));
  }
  return foes;
}

/** One of yours goes under the earth: the word for it, that comes with it, says so (`mech`). */
export const buriedIn = (e: Event<"cardMoved">, within: readonly Block<GameEvent>[]): boolean =>
  e.to === "taken" && (within.at(-1)?.children ?? []).some((x) => "e" in x && x.e === "mech" && x.by === "foes" && x.ev === "buries" && x.about?.card === e.card);

/** The beak a card comes back from: a thief drops what it took as it falls. */
function droppedBy(e: GameEvent, cue: Cue<GameEvent>): string | undefined {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [];
  const fell = log.slice(0, log.indexOf(e)).findLast((x) => !("children" in x) && x.e === "defeated");
  return fell !== undefined && !("children" in fell) && fell.e === "defeated" ? beakOf(enemyId(fell.enemy)) : undefined;
}

/** How long what a Power sends is on its way from Pip, in ms (from film, 2026-12-24: Moth Dance struck every foe and nobody had thrown it). */
const SENT_MS = 170;
/** The same for a wave that goes on from one foe to the others. */
const ROLLS_MS = 280;
/** How long who has come stands there before what is left of the blow reaches them. */
const THERE_MS = 420;

function goesOff(e: Extract<GameEvent, { e: "triggered" }>, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  const log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [], foes = struckBy(log, log.indexOf(e));
  const card = e.by.src === "habit" ? cardOf(e.by.card, at) : null, there = at.view.encounter?.enemies ?? [], all = there.length > 1 && foes.length % there.length === 0 && there.every((x) => foes.includes(enemyId(x.uid)));
  // As a turn ends or starts there is time to see a wall come down; what goes off at every card is short.
  if ((e.on === "turnEnd" || e.on === "turnStart") && foes.length > 0 && card !== null) return some({ beat: "pose", who: HERO, pose: say.again(card, foes.length, all), as: "play" }, attackOf(HERO, foes, "shot", at), wait(blowOf(card).lead, at));
  return some({ beat: "pose", who: HERO, pose: say.again(card, foes.length, all), as: "idle", quick: true }, foes.length > 0 && card !== null ? wait(SENT_MS * sooner(log, log.indexOf(e)), at) : null);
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
  for (const x of comers) passes(at.obs, x);
  const all = comers.map((x): Beat => ({ beat: "arrive", who: enemyId(x.enemy), from: "right" })), keepers = comers.filter((x) => weightOf(x.def) === "boss");
  if (keepers.length === 0 || at.level === "off") return all;
  return [...all, ...keepers.map((x): Beat => ({ beat: "own", move: say.rises, who: enemyId(x.enemy), ms: 0 })), wait(inside(cue, "encounterStart") ? COMES.all : COMES.again, at)];
}

/** How long an egg takes to come open, and when who is in it stands there, in ms. */
export const OPENS_MS = 1000, OUT_MS = 760;
/** Whom the step hatches, and out of which egg. */
const hatchesIn = (at: At) => (at.obs?.screen.view === "encounter" && at.before?.screen.view === "encounter" ? hatched(at.before.screen.enemies, at.obs.screen.enemies) : []);

function eventBeats(e: GameEvent, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  const comers = cue.t === "event" ? comersWith(e, cue.within) : [], log = cue.t === "event" ? cue.within.at(-1)?.children ?? [] : [];
  switch (e.e) {
    // What has no beat is shown as the wait before it begins; this one comes after it.
    case "energy": {
      const was = log[log.indexOf(e) - 1];
      return was !== undefined && "e" in was && was.e === "mech" && was.by === "wick" && was.ev === "spends" ? [wait(0, at)] : [];
    }
    case "hit": {
      const who = whoOf(e.target), through = throughOf(e), { left, most } = healthOf(who, at), heft = heftOf(through, left, most);
      const falls = fallBy(e, cue.t === "event" ? cue.within : []) !== null && weightAt(who, at) !== "boss";
      return some({ beat: "own", move: say.struck(through, e.absorbed, shareOf(through, who, at), heft), who, ms: 0 }, { beat: "hit", who, amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null, pause: holdOf(heft), ...(rowOf(e, cue, at).at(-1) !== e ? { next: 0 } : e.attack && more(e, cue) > 0 ? { next: NEXT_MS + holdOf(heft) / 3 } : !e.attack && log.slice(log.indexOf(e)).some(goes) ? { next: (220 + holdOf(heft)) * sooner(log, log.indexOf(e)) } : {}) }, ...broughtBy(e, cue).map(markBeat), falls ? { beat: "own", move: say.fells, who, ms: 0 } : null);
    }
    case "block":
      return e.delta <= 0 ? [] : comesWithBlow(e, cue) ? [{ beat: "own", move: say.withBlow, who: whoOf(e.unit), ms: 0 }] : [markBeat(e)];
    case "status":
      if (e.delta > 0 && comesWithBlow(e, cue)) return [{ beat: "own", move: say.withBlow, who: whoOf(e.unit), ms: 0 }];
      // What a newcomer brings along it comes in with.
      if (comers.some((x) => e.unit.unit === "enemy" && x.enemy === e.unit.uid)) return [];
      if (e.delta > 0 && at.level !== "off" && cue.t === "event") {
        const all = marksWith(e, cue.within.at(-1)?.children ?? []);
        return all.at(-1) === e ? all.map(markBeat) : [{ beat: "own", move: say.withBlow, who: whoOf(e.unit), ms: 0 }];
      }
      return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      if (e.cause === "bleeding" && e.delta < 0) return [{ beat: "own", move: burnsDown(e) ? say.burns(-e.delta) : say.bleeds(-e.delta), who: whoOf(e.unit), ms: at.level === "off" ? 0 : TOLL_MS }];
      // The next coast's light heals: that is told on its chart (slice.tsx `gotBy`), and the card just taken goes at the press (filmed 2026-12-23: it stood for 400 ms).
      if ((at.obs?.run.act ?? 0) > (at.before?.run.act ?? Infinity)) return [];
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "intent":
      return e.hesitate && e.actor !== null && inside(cue, "play") ? [{ beat: "own", move: say.withBlow, who: enemyId(e.actor), ms: 0 }] : [];
    case "arrived": {
      // It comes out of its egg, in the egg's own place.
      const born = hatchesIn(at).find(({ out }) => out.uid === e.enemy);
      if (born !== undefined) return [{ beat: "defeat", who: enemyId(born.egg.uid), how: "flee", weight: "small", by: { pose: `${born.egg.enemy}_opens`, ms: OPENS_MS, waits: 0 } }, { beat: "arrive", who: enemyId(e.enemy), from: "right", by: { pose: `${e.def}_hatches`, ms: OUT_MS } }];
      return comers[0] === e ? comeBeats(comers, cue, at) : [];
    }
    case "defeated":
      if (hatchesIn(at).some(({ egg }) => egg.uid === e.enemy)) return [];
      // The theatre has a foe go down with its blow itself (fell.ts), and a keeper after it.
      return [{ beat: "defeat", who: enemyId(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightAt(enemyId(e.enemy), at), late: true, ...(fellInRow(e, cue, at) ? { by: { pose: "falls", ms: FELT_MS + SINK_MS, waits: 0 } } : {}) }];
    case "cardMoved": {
      if (cue.t === "event" && buriedIn(e, cue.within)) return [];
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
      if (isMiss(e)) {
        const goesOn = log.slice(log.indexOf(e) + 1).some((x) => isMiss(x) || isBlow(x));
        return [{ beat: "own", move: say.misses, who: HERO, ms: 0 }, { beat: "hit", who: HERO, amount: 0, blocked: false, by: null, ...(goesOn ? { next: NEXT_MS } : {}) }];
      }
      // What a Bow Wave has left over rolls on to all who stand there.
      if (rolls(e)) return some({ beat: "pose", who: HERO, pose: say.again("moth_bow", at.view.encounter?.enemies.length ?? 1, true), as: "idle", quick: true }, wait(ROLLS_MS, at));
      // The first of the lights is there before the energy grows by them (`energy` above).
      if (e.by === "wick" && e.ev === "spends") return [wait(LEAD_MS, at)];
      // Who comes is there before what is left of the blow reaches them.
      if (goesOn(e)) return [wait(THERE_MS, at)];
      if (e.by === "foes" && e.ev === "ebbs" && e.about?.foe !== undefined) return [{ beat: "own", move: say.ebbs(e.n), who: enemyId(e.about.foe), ms: 0 }];
      if (e.by !== "foes" || e.about?.foe === undefined || (e.ev !== "steals" && e.ev !== "buries")) return [];
      // It is under the earth before he takes his spade to you.
      return [{ beat: "own", move: say.takes, who: enemyId(e.about.foe), ms: 0 }, ...(e.ev === "buries" ? [wait(TAKEN_MS + BURIED_MS, at)] : [])];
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
      const heft = heaviest(b, foes, at), lands = blow.lead + drawnOf(heft), moves = at.level !== "off";
      const signs = marks.length === 0 || foes.length > 0 || !moves ? [] : signsOf(b, blow.lead);
      const besides: readonly (Beat | null)[] = foes.length === 0 ? signs : [{ beat: "own", move: say.aims(heft, blow.swing === "blow"), who: HERO, ms: 0 }, ...(moves ? addsTo(card, foes, lands, at) : [])];
      const hand = (o: At["before"]) => (o?.screen.view === "encounter" ? o.screen.hand : []), helps = moves ? helpedIn(hand(at.before), hand(at.obs)) : 0;
      return some({ beat: "pose", who: HERO, pose: card, as: "play" }, goesRound(b) ? { beat: "own", move: say.sweeps, who: HERO, ms: 0 } : null, helps > 0 ? { beat: "own", move: say.helps(helps), who: HERO, ms: 0 } : null, ...besides, attackOf(HERO, foes, "shot", at, foes.length > 0 ? foes : marks), foes.length > 0 ? wait(lands, at) : marks.length > 0 ? wait(blow.lead + (signs.length > 0 ? SETTLES_MS : 0), at) : null);
    }
    if (b.block === "enemyAct") {
      const who = actorOf(cue.block, cue.within, at);
      if (who === null) return [];
      const foe = at.before?.screen.view === "encounter" ? at.before.screen.enemies.find((e) => enemyId(e.uid) === who) : undefined;
      const action = foe?.intent?.action ?? null, how = action === null ? null : foeBlow(action);
      const near = how === null || how.swing === "blow", heft = heaviest(b, [HERO], at), blow = attackOf(who, struckAt(b), "shot", at);
      // Before a blow that takes a third of all Pip's health the sea holds its breath.
      const worst = Math.max(0, ...flat(b).map((e) => (e.e === "hit" && e.attack && e.target.unit === "player" ? e.amount - (e.taken ?? 0) - e.absorbed : 0)));
      const hush: Beat | null = blow !== null && at.level !== "off" && shareOf(worst, HERO, at) >= HUSHED ? { beat: "own", move: say.hush, who, ms: 0 } : null;
      return some({ beat: "turn", who }, hush, action === null ? null : { beat: "pose", who, pose: action, as: "idle" }, blow === null ? null : { beat: "own", move: say.aims(heft, near, how?.flies), who, ms: 0 }, blow, how === null ? null : blow !== null ? wait(how.lead + drawnOf(heft), at) : marksPip(b) ? wait(REACHES_MS, at) : null);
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
