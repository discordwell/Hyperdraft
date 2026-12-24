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
import { SCREEN_SEED, cloneState, createLog, encSim, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { Act, Lay, TrainCtx, TrainState } from "../types.ts";
import { at, carNamed } from "../types.ts";
import type { Doing } from "./acts.ts";
import { fromOf, playCard } from "./acts.ts";
import { staysWith } from "./carry.ts";
import { aimsAtTarget, doneAsPlayed } from "./cards.ts";
import { lay, moveCarriage, moveProblem } from "./lays.ts";
import { carsAimed, ctxOf, trainIn } from "./port.ts";
import { dataOfCard, isBoxcar } from "./side.ts";
import { foesOf } from "./strike.ts";
import { whistle } from "./whistle.ts";
import { carriages, loadedCars } from "./who.ts";

/**
 * Loaded carriages and empty ones by their numbers, as the train stands while the card is held; foes by their uids. `goes`:
 * the cards of the hand that would couple, each on its carriage, empty now or one of those that leave. What comes from a
 * pile is not named: nobody has seen which card it is. `better`: those of `carriages` that would be upgraded.
 */
export type Marks = { readonly carriages: readonly number[]; readonly foes: readonly number[]; readonly places: readonly number[]; readonly goes: readonly Lay[]; readonly better: readonly number[] };
export const NO_MARKS: Marks = { carriages: [], foes: [], places: [], goes: [], better: [] };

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

/** The cards on the carriages an act is about and leaves as they are: the one it copies, those something then holds of, and those that would stay for the next fight. */
function names(ctx: TrainCtx, act: Act, d: Doing): number[] {
  const who = act.do === "copy" || act.do === "carry" || (act.do === "while" && "who" in act) ? act.who : null;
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
      mine = d.at.face !== "bolted" && d.at.card === card ? act : null;
      if (mine !== null) {
        for (const uid of names(ctx, act, d)) cards.add(uid);
        for (const foe of foesNamed(ctx, act, d)) foes.add(foe);
      }
      does();
      settle();
      mine = outer;
    },
    hit: (foe) => void (mine !== null && foes.add(foe)),
  };
  if (on === null) playCard(ctx, card, target);
  else {
    lay(ctx, { card, flatcar: on });
    // One that does what the one ahead of it does is about that one, whatever that is.
    const c = dataOfCard(ctx, card);
    const ahead = c?.data.coupled[c.tier].some((a) => a.do === "while" && a.what === "mirror") === true ? carNamed(Object.keys(loadedCars(ctx)).map(Number), "ahead", on) : null;
    if (ahead !== null) cards.add(loadedCars(ctx)[at(ahead)]!);
    whistle(ctx, { lays: [], lever: "end" });
  }
  delete ctx.sees;
  const grown = s.fight.tuned.filter((uid) => cards.has(uid) && !tuned.includes(uid));
  const inOrder = (ns: Iterable<number>): number[] => [...ns].sort((a, b) => a - b);
  return {
    carriages: inOrder(Object.keys(stood).filter((f) => stood[f] !== card && cards.has(stood[f]!)).map(Number)),
    better: inOrder(Object.keys(stood).filter((f) => stood[f] !== card && grown.includes(stood[f]!)).map(Number)),
    foes: inOrder([...foes].filter((foe) => foe !== target)),
    places: inOrder([...loaded.keys()].filter((f) => f !== on && f <= s.flatcars && stood[at(f)] === undefined)),
    goes: inOrder(loaded.keys()).flatMap((flatcar) => (hand.includes(loaded.get(flatcar)!) ? [{ card: loaded.get(flatcar)!, flatcar }] : [])),
  };
}

/** The marks a list of readings all have. */
const inAll = (all: readonly Marks[]): Marks => {
  const [first, ...others] = all;
  const both = (of: (m: Marks) => readonly number[]): number[] => (first === undefined ? [] : of(first).filter((n) => others.every((m) => of(m).includes(n))));
  const goes = first?.goes.filter((l) => others.every((m) => m.goes.some((x) => x.card === l.card && x.flatcar === l.flatcar))) ?? [];
  return { carriages: both((m) => m.carriages), foes: both((m) => m.foes), places: both((m) => m.places), better: both((m) => m.better), goes };
};

/**
 * A coupled carriage held over another place is about whom the foes go for once it stands there, itself too. A foe goes for a
 * place, or for the carriage that has hit hardest, or was coupled last: his own word says which (foe-words/cars.ts).
 */
function marksMoved(es: EncSim, ctx: TrainCtx, card: number, flatcar: number): Marks {
  if (moveProblem(ctx, { card, flatcar }, () => "") !== null) return NO_MARKS;
  moveCarriage(ctx, { card, flatcar });
  return { ...NO_MARKS, carriages: carsAimed(es, { ...ctx.s, cars: { ...loadedCars(ctx) } }) };
}

/**
 * `marksOf` for a page, on a public copy of a fight: what comes off the draw pile does nothing there (types.ts `blind`), for
 * nobody knows what it will be. A card that needs a foe and is held over none yet has the marks it would have on each.
 */
export function marksAt(game: Game, state: GameState, card: CardUid, on: number | null, target: EnemyUid | null = null): Marks {
  const read = (foe: EnemyUid | null): Marks => {
    const copy = cloneState(state);
    redrawPiles(copy, SCREEN_SEED);
    const es = encSim({ game, state: copy, log: createLog(false) });
    const s = trainIn(es)!;
    s.blind = [];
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
