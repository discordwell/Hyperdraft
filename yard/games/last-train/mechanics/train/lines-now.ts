// What a carriage's Play line does before it is done (language.ts `playLine`, `bothLines`), for the page: no one can call
// it off once it comes, and it may pay money, throw away Block or set the train alight.
//
// As in marks.ts, nothing here knows a card or counts by itself. What makes a carriage do its Play line is done on a public
// copy, by the functions that do it, and what the line's own acts then give and take is written down: a card played, a card
// laid that does both its lines, the turn's own end, each carriage a foe is going for after it, destroyed, and each one that
// does again what was played.

import type { CardUid, EncSim, EnemyUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, cloneState, createLog, encSim, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { TrainCtx, TrainState } from "../types.ts";
import { at, carsNamed, flatActs } from "../types.ts";
import { doesPlayLine, playCard } from "./acts.ts";
import { besideAtEnd } from "./foe-words/beside.ts";
import { actAhead } from "./forecast.ts";
import { playsDone } from "./family/play.ts";
import { doesBothLines, linesDone } from "./lays.ts";
import type { Does } from "./plays-now.ts";
import { doesNow } from "./plays-now.ts";
import { ctxOf, trainIn } from "./port.ts";
import { leave, newChain } from "./run.ts";
import { whistle } from "./whistle.ts";
import { dataOfCard } from "./side.ts";
import { coupledInOrder } from "./who.ts";

/**
 * A carriage's Play line as it would be done: where the carriage stands, its card, how many times over, what it gives (as
 * plays-now.ts gives a card's of the hand), and what it takes of hers: money, Block, and carriages set alight.
 * `when`: `now`, as the card held is played; `laid`, as the turn ends and it couples; `ends`, as the turn ends and her own
 * cards or a fire destroy it; `lost`, if a foe destroys it; `turn`, each turn, for a carriage that does the lines of cards
 * played: `card` is then the one played, and `by` the carriage's own.
 */
export type LineNow = { readonly flatcar: number; readonly card: number; readonly by?: number; readonly when: "now" | "laid" | "ends" | "lost" | "turn"; readonly times: number; readonly does: readonly Does[]; readonly takes: { readonly money: number; readonly block: number; readonly alight: number } };

/** A reading's own copy of a fight, no foe of which falls to it, or null off a fight. `first`: what core does on it before the train is read. */
function copyOf(game: Game, state: GameState, first?: (es: EncSim) => void): TrainCtx | null {
  if (state.screen.screen !== "encounter") return null;
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const es = encSim({ game, state: copy, log: createLog(false) });
  for (const e of es.enc.enemies) if (e.hp > 0) e.hp += UNHURT;
  first?.(es);
  const s = trainIn(es);
  return s === null ? null : ctxOf(es, s);
}

type Doing = { readonly card: number; readonly by: number | undefined; readonly flatcar: number; times: number; readonly does: Map<Does["do"], number[]>; readonly takes: { money: number; block: number; alight: number } };

/** The Play lines that carriages do while `run` is done on a reading's copy, each by its card and its carriage. */
function linesIn(ctx: TrainCtx, when: LineNow["when"], run: () => void): readonly LineNow[] {
  const lines = new Map<string, Doing>();
  const look = () => ({ money: ctx.port.money(), block: ctx.port.block(), alight: Object.keys(ctx.s.alight).length });
  let mine: Doing | null = null;
  let was = look();
  /** Puts down to the line under way what has changed since: what a carriage it sets off does is that one's. */
  const settle = (): void => {
    const now = look();
    if (mine !== null) {
      mine.takes.money += Math.max(0, was.money - now.money);
      mine.takes.block += Math.max(0, was.block - now.block);
      mine.takes.alight += Math.max(0, now.alight - was.alight);
    }
    was = now;
  };
  ctx.sees = {
    act: (act, d, does) => {
      const outer = mine;
      settle();
      mine = null;
      // A Play side that answers to a carriage is that carriage's Play line, and none played from the hand (acts.ts `doesPlayLine`).
      if (d.at.face === "played" && d.about?.card === d.at.card) {
        mine = lines.get(`${d.about.flatcar} ${d.at.card}`)!;
        const now = doesNow(ctx, act, d);
        const ns = now?.ns.filter((n) => n > 0) ?? [];
        if (now !== null && ns.length > 0) mine.does.set(now.do, [...(mine.does.get(now.do) ?? []), ...ns]);
      }
      does();
      settle();
      mine = outer;
    },
    line: (card, flatcar, by) => {
      const key = `${flatcar} ${card}`;
      const it = lines.get(key) ?? { card, by, flatcar, times: 0, does: new Map(), takes: { money: 0, block: 0, alight: 0 } };
      it.times += 1;
      lines.set(key, it);
    },
  };
  run();
  delete ctx.sees;
  return [...lines.values()].map(({ card, by, flatcar, times, does, takes }) => ({ flatcar, card, ...(by === undefined ? {} : { by }), when, times, does: [...does].map(([kind, ns]) => ({ do: kind, ns })), takes }));
}

/** The laid cards coupled, with nothing of theirs done: the train the foes' turn finds. */
function coupledUp(ctx: TrainCtx): void {
  const { s } = ctx;
  s.order = coupledInOrder(ctx);
  for (const l of s.laid) s.cars[at(l.flatcar)] = l.card;
  s.laid = [];
}

/** Her turn ended, as far as the foes' turn: what the train does as it ends, and the train the foes find. */
function endsHers(ctx: TrainCtx): void {
  ctx.s.blind ??= [];
  whistle(ctx, { lays: [], lever: "end" });
}

/** Whether anything on this train has a carriage do its Play line when it is destroyed. */
const answersLoss = (ctx: TrainCtx, cars: TrainState["cars"]): boolean => Object.values(cars).some((card) => flatActs((dataOfCard(ctx, card)?.data.coupled ?? []).flat()).some((a) => a.do === "playLine" && a.who !== "played"));

/** The Play lines a carriage does each turn, of the cards played last, as the train and the foes stand. */
function linesEachTurn(game: Game, state: GameState, s: TrainState): readonly LineNow[] {
  if ((s.plays ?? []).length === 0) return [];
  return Object.entries(s.cars).flatMap(([f, by]) => {
    const ctx = copyOf(game, state)!;
    besideAtEnd(ctx, "end");
    coupledUp(ctx);
    return linesIn(ctx, "turn", () => {
      for (const line of playsDone(ctx, by, Number(f)) ?? []) doesPlayLine(ctx, line, line.times, newChain("hand"));
    }).filter((x) => x.by === by);
  });
}

/**
 * Every Play line a carriage does, or would, before the player's next turn: of the cards laid, of each carriage her turn's
 * own end destroys, of each one a foe is going for then, and of those that do again what was played. Regression (a
 * stranger's look, 2026-12-24): only what a foe or a fire would destroy was marked, and with Go Down Swinging laid to do both
 * its lines the back carriage, which that destroys, stood unmarked and whole. As the turn stands if she only ends it: the
 * place a foe's train beside hers then drops back is one no line reaches it from.
 */
function linesStanding(game: Game, state: GameState): readonly LineNow[] {
  const es = state.screen.screen === "encounter" ? encSim({ game, state, log: createLog(false) }) : null;
  const s = es === null ? null : trainIn(es);
  if (es === null || s === null) return [];
  const laid = s.laid.filter((l) => linesDone(ctxOf(es, s), l) > 0).flatMap((l) => {
    const ctx = copyOf(game, state)!;
    besideAtEnd(ctx, "end");
    return linesIn(ctx, "laid", () => doesBothLines(ctx, l)).filter((x) => x.card === l.card);
  });
  const lying = { ...s.cars, ...Object.fromEntries(s.laid.map((l) => [at(l.flatcar), l.card])) };
  const eachTurn = linesEachTurn(game, state, { ...s, cars: lying });
  if (!answersLoss(ctxOf(es, s), lying)) return [...laid, ...eachTurn];
  const ended = copyOf(game, state)!;
  const ends = linesIn(ended, "ends", () => endsHers(ended)).filter((x) => x.by === undefined && !laid.some((l) => l.card === x.card));
  const lost = carsNamed(ended.port).flatMap((flatcar) => {
    const ctx = copyOf(game, state)!;
    endsHers(ctx);
    ctx.s.turn.ending = "hand";
    const card = ctx.s.cars[at(flatcar)];
    return linesIn(ctx, "lost", () => void leave(ctx, flatcar, "discard")).filter((x) => x.card === card);
  });
  return [...laid, ...ends, ...lost, ...eachTurn];
}

/**
 * The Play lines to come on the fight as it stands, or once `act` is made (a key of core's own: a card played or laid, a
 * carriage moved), with those the act itself has carriages do. A card played has them at once.
 */
export function linesNow(game: Game, state: GameState, act: { readonly key: string; readonly play: { readonly card: CardUid; readonly target: EnemyUid | null } | null } | null = null): readonly LineNow[] {
  if (act === null) return linesStanding(game, state);
  const next = actAhead(game, state, act.key);
  if (next === null) return [];
  const { play } = act;
  const now = play === null ? [] : played(game, state, play.card, play.target);
  return [...now, ...linesStanding(game, next)];
}

function played(game: Game, state: GameState, card: CardUid, target: EnemyUid | null): readonly LineNow[] {
  const ctx = copyOf(game, state, (es) => startCardPlay(es, card, target));
  return ctx === null ? [] : linesIn(ctx, "now", () => playCard(ctx, card as number, target as number | null));
}
