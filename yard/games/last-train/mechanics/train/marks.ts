// What a card held is about, on the train and the foes as they stand: the carriages it would destroy, move, activate or set
// alight, the foes it would hit, the empty places it would load. The page puts a mark on each while the card is held (the
// owner, 2026-12-24: "we should show highlights of the acceptable positions"; where the card may be let go is lit, which is
// another sign: client/place-mark.tsx).
//
// Nothing here knows a card or a word by name. The side that would be done is done, on a copy of the fight, by the
// functions that play it, and a mark is what this card's own acts then changed there. What a carriage it sets off does is
// that carriage's, not the card's. So a card or a word that comes later has its marks with no line written here, but for one
// that names a carriage and changes nothing on it (`names`).

import type { CardUid, EncSim, EnemyUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, encSim, intentHidden, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { Act, Hires, Lay, TrainCtx, TrainState } from "../types.ts";
import { at, carNamed, flatActs } from "../types.ts";
import type { Doing } from "./acts.ts";
import { fromOf, playCard } from "./acts.ts";
import { staysWith } from "./carry.ts";
import { behindBack } from "./couple.ts";
import { aimsAtTarget, doneAsPlayed } from "./cards.ts";
import { lay, moveCarriage, moveProblem } from "./lays.ts";
import { carsAimed, ctxOf, trainIn } from "./port.ts";
import { playsDone } from "./family/play.ts";
import { holding, holdsNow } from "./holds.ts";
import { dataOfCard, deadMirror, isBoxcar, sideOf } from "./side.ts";
import { foesOf } from "./strike.ts";
import { noHandNext, passesNext } from "./turn.ts";
import { whistle } from "./whistle.ts";
import { carriages, loadedCars } from "./who.ts";

/** How a turn of the player's starts: with a hand or none, and how many passes the train makes. */
type Start = { readonly hand: boolean; readonly passes: number };
/**
 * How the player's next turn starts, and the one `after` it while the train stands as it does and no Highball is made;
 * `dealt`: a card played from the hand has given the next hand away, which no Highball brings back; `keeps`: the carriages
 * that keep the hand from every turn but one after a Highball, each by itself (Look, No Hooves; Déjà Moo, that does the
 * line of one played).
 */
export type NextTurn = Start & { readonly dealt: boolean; readonly after: Start; readonly keeps: readonly number[] };
export const AS_EVER: NextTurn = { hand: true, passes: 1, dealt: false, after: { hand: true, passes: 1 }, keeps: [] };
/**
 * Loaded carriages and empty ones by their numbers, as the train stands while the card is held; foes by their uids.
 * - `hires`: the foes that fall by it and join the train, with what each will deal there and the carriage it takes.
 * - `again`: the foes it has do again what they show, and on how many turns: the one it is held over too.
 * - `goes`: the cards of the hand that would couple, each on its carriage, empty now or one of those that leave. What comes
 *   from a pile is not named: nobody has seen which card it is.
 * - `better`: those of `carriages` that would be upgraded.
 * - `next`: how her next turn will start, where the card changes that; null where it does not.
 */
export type Marks = { readonly carriages: readonly number[]; readonly foes: readonly number[]; readonly places: readonly number[]; readonly goes: readonly Lay[]; readonly better: readonly number[]; readonly hires: readonly Hires[]; readonly again: readonly { readonly foe: number; readonly turns: number }[]; readonly next: NextTurn | null };
export const NO_MARKS: Marks = { carriages: [], foes: [], places: [], goes: [], better: [], hires: [], again: [], next: null };

/** How her next turn starts as the train stands, the cards laid on it coupled: what holds for the fight, and no longer what holds for this turn. */
export function nextTurn(ctx: TrainCtx): NextTurn {
  const { s } = ctx;
  const then: TrainCtx = { ...ctx, s: { ...s, cars: { ...loadedCars(ctx) }, lasting: s.lasting.filter((l) => l.till === "fight") } };
  // A carriage does the lines of cards played as it couples, and in the pass each turn starts with, where it has one.
  const laid = promisedBy(then, s.laid.map((l) => l.flatcar));
  const passes = s.next.noPass || laid.noPass ? 0 : Math.max(passesNext(then), laid.passes);
  const again = promisedBy(then, passes === 0 ? [] : loadedOn(then));
  return {
    hand: !noHandNext(then) && (s.next.highballed === true || !laid.noHand),
    passes,
    dealt: s.next.noHand === "card",
    after: { hand: !holdsNow(then, "noHand") && !again.noHand, passes: again.noPass ? 0 : Math.max(1, holding(then, "startPasses", 1), again.passes) },
    keeps: keepsHand(then),
  };
}
const loadedOn = (ctx: TrainCtx): readonly number[] => Object.keys(ctx.s.cars).map(Number).sort((a, b) => a - b);
/** The carriages that keep the hand from every turn but one after a Highball, as this train stands. */
export const keepsHand = (ctx: TrainCtx): readonly number[] =>
  loadedOn(ctx).filter((f) => (sideOf(ctx, ctx.s.cars[at(f)]!) ?? []).some((a) => a.do === "while" && a.what === "noHand") || promisedBy(ctx, [f]).noHand);
/** What the lines of cards played that the carriages on these places do promise the turn after they do them. */
function promisedBy(ctx: TrainCtx, flatcars: readonly number[]): { readonly noHand: boolean; readonly noPass: boolean; readonly passes: number } {
  const promised = flatcars.flatMap((f) => playsDone(ctx, ctx.s.cars[at(f)]!, f) ?? []).flatMap((line) => flatActs(dataOfCard(ctx, line.card)?.data.played[line.tier] ?? [])).filter((a) => a.do === "next");
  return { noHand: promised.some((a) => a.what === "noHand"), noPass: promised.some((a) => a.what === "noPass"), passes: Math.max(1, ...promised.flatMap((a) => (a.what === "passes" ? [a.n] : []))) };
}

/** What an act can change of a carriage, as it stands at one moment. */
type Look = { readonly s: Pick<TrainState, "cars" | "alight" | "cows" | "resting" | "boarders">; readonly acted: Readonly<Record<string, number>>; readonly lost: Readonly<Record<string, number>>; readonly tuned: readonly number[] };
const lookAt = ({ cars, alight, cows, resting, boarders, turn, fight }: TrainState): Look => ({ s: { cars: { ...cars }, alight: { ...alight }, cows: { ...cows }, resting: [...resting], boarders: { ...boarders } }, acted: { ...turn.acted }, lost: { ...fight.lostBy }, tuned: [...fight.tuned] });

const placeIn = (cars: Readonly<Record<string, number>>, uid: number): string | undefined => Object.keys(cars).find((f) => cars[f] === uid);

/** Whether an act changed the carriage of a card that stood on the train: it is gone, or elsewhere, or has activated, caught fire or been put out, works better, will sit out, or has more cows for one that puts them there (those of a carriage destroyed climb on by themselves). */
function changed(act: Act, was: Look, now: Look, uid: number): boolean {
  const k = String(uid);
  const more = (a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean => (b[k] ?? 0) > (a[k] ?? 0);
  if (more(was.lost, now.lost)) return true;
  const stands = placeIn(now.s.cars, uid);
  if (stands === undefined) return false;
  return (
    stands !== placeIn(was.s.cars, uid) ||
    more(was.acted, now.acted) ||
    (was.s.alight[k] === undefined) !== (now.s.alight[k] === undefined) ||
    (!was.tuned.includes(uid) && now.tuned.includes(uid)) ||
    (!was.s.resting.includes(uid) && now.s.resting.includes(uid)) ||
    ((act.do === "cows" || act.do === "gather") && more(was.s.cows, now.s.cows))
  );
}

/** The cards on the carriages an act is about and leaves as they are: the one it copies, those something then holds of, those that would stay for the next fight, and the dead ones that would work. */
function names(ctx: TrainCtx, act: Act, d: Doing): number[] {
  if (act.do === "couple" && act.from === "cinder") return behindBack(ctx)?.places.length ? [behindBack(ctx)!.back] : [];
  // A dead one behind Dead Ringers has its side, and is about nobody by it.
  if (act.do === "while" && act.what === "deadMirror") return d.at.face !== "coupled" || dataOfCard(ctx, d.at.card) === null ? [] : Object.values(ctx.s.cars).filter((uid) => dataOfCard(ctx, uid) === null && sideOf(ctx, uid) !== null);
  // Cows that add to every carriage's Heat and cards do so where there are any.
  if (act.do === "while" && act.what === "cowsGive" && act.who === undefined) return d.at.face === "coupled" ? carriages(ctx, "cowed", fromOf(d)).map((f) => ctx.s.cars[at(f)]!) : [];
  const who = act.do === "copy" || act.do === "carry" || (act.do === "while" && "who" in act) ? (act.who ?? null) : null;
  if (act.do === "while" && act.what === "carriesOn" && d.at.face === "coupled") return [...staysWith(ctx, act.who, d.at)];
  const all = who === null ? [] : carriages(ctx, who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!);
  if (act.do === "copy") return all.filter((uid) => !isBoxcar(ctx, uid));
  return act.do === "carry" ? all.filter((uid) => ctx.port.hers(uid)) : all;
}

/** The foes an act does something to that is no hit. A hit says itself where it lands. */
function foesNamed(ctx: TrainCtx, act: Act, d: Doing): number[] {
  if (act.do === "flag" || act.do === "rattle" || act.do === "strength") return foesOf(ctx, d, act.to);
  return act.do === "throwOff" ? foesOf(ctx, d, act.to).filter((foe) => Object.values(ctx.s.boarders).includes(foe)) : [];
}

/**
 * What a card would do to the train and the foes, let go now. `on` null: played, on `target` where one is given. A
 * carriage: coupled there, and the turn ended with nothing else done. It is done on the fight `ctx` is of, which is spent by
 * it: a reading's own copy (`marksAt`). The card's own carriage has no mark, nor the foe it is held over: both are lit.
 */
export function marksOf(ctx: TrainCtx, card: number, on: number | null, target: number | null = null): Marks {
  const { s } = ctx;
  const stood = { ...loadedCars(ctx) };
  const cards = new Set<number>();
  const foes = new Set<number>();
  const loaded = new Map<number, number>();
  const tuned = [...s.fight.tuned];
  const hand = ctx.port.hand().map((c) => c.uid).filter((uid) => uid !== card);
  /** The act of this card's under way, none while another's is, and the train since the last act began or ended. */
  let mine: Act | null = null;
  /** The cards whose Play lines this one's carriage does: what they do there is its own doing. */
  const does = new Set<number>();
  const own = ({ at, about }: Doing): boolean => at.face !== "bolted" && (at.card === card || (at.face === "played" && about?.card === at.card && does.has(at.card)));
  const hires: Hires[] = [];
  const held = { ...(s.again ?? {}) };
  const before = nextTurn(ctx);
  let was = lookAt(s);
  /** Puts down to the act under way what has changed since. */
  const settle = (): void => {
    const now = lookAt(s);
    if (mine !== null) {
      const before = Object.values(was.s.cars);
      for (const uid of before) if (changed(mine, was, now, uid)) cards.add(uid);
      for (const [f, uid] of Object.entries(now.s.cars)) if (!before.includes(uid)) loaded.set(Number(f), uid);
    }
    was = now;
  };
  ctx.sees = {
    act: (act, d, does) => {
      const outer = mine;
      settle();
      mine = own(d) ? act : null;
      if (mine !== null) {
        for (const uid of names(ctx, act, d)) cards.add(uid);
        for (const foe of foesNamed(ctx, act, d)) foes.add(foe);
      }
      does();
      settle();
      mine = outer;
    },
    hit: (foe) => void (mine !== null && foes.add(foe)),
    line: (line, _flatcar, by) => void (by === card && does.add(line)),
    // Whichever card on the train takes it on: it comes by what this one does.
    hire: (h) => void hires.push(h),
  };
  if (on === null) playCard(ctx, card, target);
  else {
    lay(ctx, { card, flatcar: on });
    // One that does what the one ahead of it does is about that one, whatever that is; so is a Cinder among Dead Ringers.
    const c = dataOfCard(ctx, card);
    const mirrors = c === null ? deadMirror({ ...ctx, s: { ...s, cars: { ...loadedCars(ctx) } } }) !== null : c.data.coupled[c.tier].some((a) => a.do === "while" && a.what === "mirror");
    const ahead = mirrors ? carNamed(Object.keys(loadedCars(ctx)).map(Number), "ahead", on) : null;
    if (ahead !== null) cards.add(loadedCars(ctx)[at(ahead)]!);
    whistle(ctx, { lays: [], lever: "end" });
  }
  delete ctx.sees;
  const grown = s.fight.tuned.filter((uid) => cards.has(uid) && !tuned.includes(uid));
  const after = nextTurn(ctx);
  const inOrder = (ns: Iterable<number>): number[] => [...ns].sort((a, b) => a - b);
  return {
    carriages: inOrder(Object.keys(stood).filter((f) => stood[f] !== card && cards.has(stood[f]!)).map(Number)),
    better: inOrder(Object.keys(stood).filter((f) => stood[f] !== card && grown.includes(stood[f]!)).map(Number)),
    foes: inOrder([...foes].filter((foe) => foe !== target)),
    places: inOrder([...loaded.keys()].filter((f) => f !== on && f <= s.flatcars && stood[at(f)] === undefined)),
    goes: inOrder(loaded.keys()).flatMap((flatcar) => (hand.includes(loaded.get(flatcar)!) ? [{ card: loaded.get(flatcar)!, flatcar }] : [])),
    hires,
    again: Object.entries(s.again ?? {}).filter(([foe, turns]) => turns !== held[foe]).map(([foe, turns]) => ({ foe: Number(foe), turns })),
    next: JSON.stringify(after) === JSON.stringify(before) ? null : after,
  };
}

/** The marks a list of readings all have. */
const inAll = (all: readonly Marks[]): Marks => {
  const [first, ...others] = all;
  if (first === undefined) return NO_MARKS;
  const both = <T>(of: (m: Marks) => readonly T[]): T[] => of(first).filter((x) => others.every((m) => of(m).some((y) => JSON.stringify(y) === JSON.stringify(x))));
  const { next } = first;
  return { carriages: both((m) => m.carriages), foes: both((m) => m.foes), places: both((m) => m.places), goes: both((m) => m.goes), better: both((m) => m.better), hires: both((m) => m.hires), again: both((m) => m.again), next: others.every((m) => JSON.stringify(m.next) === JSON.stringify(next)) ? next : null };
};

/**
 * A coupled carriage held over another place is about whom the foes go for once it stands there, itself too. A foe goes for a
 * place, or for the carriage that hits hardest, or was coupled last: his own word says which (foe-words/cars.ts).
 */
function marksMoved(es: EncSim, ctx: TrainCtx, card: number, flatcar: number): Marks {
  if (moveProblem(ctx, { card, flatcar }, () => "") !== null) return NO_MARKS;
  moveCarriage(ctx, { card, flatcar });
  return { ...NO_MARKS, carriages: carsAimed(es, { ...ctx.s, cars: { ...loadedCars(ctx) } }) };
}

/**
 * `marksOf` for a page, on a public copy of a fight: what comes off the draw pile does nothing there (types.ts `blind`), for
 * nobody knows what it will be, and whether a foe in smoke is about to hit is not known. A card that needs a foe and is held over none yet has the marks it would have on each.
 */
export function marksAt(game: Game, state: GameState, card: CardUid, on: number | null, target: EnemyUid | null = null): Marks {
  const read = (foe: EnemyUid | null): Marks => {
    const copy = cloneState(state);
    redrawPiles(copy, SCREEN_SEED);
    const es = encSim({ game, state: copy, log: createLog(false) });
    const s = trainIn(es)!;
    s.blind = [];
    s.unseen = es.enc.enemies.filter((e) => intentHidden(es, e.uid)).map((e) => e.uid as number);
    const ctx = ctxOf(es, s);
    if (on !== null && Object.values(s.cars).includes(card as number)) return marksMoved(es, ctx, card as number, on);
    if (on === null) startCardPlay(es, card, foe);
    return marksOf(ctxOf(es, s), card, on, foe);
  };
  if (on !== null || target !== null) return read(target);
  const es = encSim({ game, state, log: createLog(false) });
  const s = trainIn(es);
  if (s === null) return NO_MARKS;
  const ctx = ctxOf(es, s);
  const c = dataOfCard(ctx, card);
  // A Cinder that can be played hits a foe.
  if (c === null ? !ctx.port.card(card).cinder : !doneAsPlayed(c.data.played[c.tier]).some(aimsAtTarget)) return read(null);
  return inAll(es.enc.enemies.filter((e) => e.hp > 0).map((e) => read(e.uid)));
}
