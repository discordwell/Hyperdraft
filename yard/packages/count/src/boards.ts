// Boards: the very states real runs met a fight in, each kept as it was before the step into the fight, so the same deck
// can go into the same fight on as many other shuffles as a count needs.

import type { Action, CaseId, EncSim, Game, GameState } from "@yard/core";
import { caseDef, createCard, gameForRun, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "@yard/sim";
import { mix, publicModel } from "@yard/sim";
import type { Fighter } from "./fighter.ts";
import { coreBout, open } from "./bout.ts";
import type { Change } from "./work.ts";

export type Board<S = unknown, I = unknown> = { readonly run: number; readonly act: number; readonly day: number; readonly fight: string; readonly tier: string; readonly deck: readonly string[]; readonly things?: readonly string[]; readonly state: S; readonly into: I };
/** One of a game on core: the run as it stood, and the act that led into the fight. */
export type CoreBoard = Board<GameState, Action>;
/** The deck by name, with + for a card made better. */
export const deckOf = (s: GameState): string[] => Object.values(s.run.deck).flatMap((c) => (c.lifetime === "run" ? [`${c.card}${c.tier > 0 ? "+" : ""}`] : []));
/** What a fight of a run cost, and in how many turns. */
export type Met = { readonly act: number; readonly tier: string; readonly fight: string; readonly cost: number; readonly turns: number; readonly cards: number };
export type Ran = { readonly run: number; readonly won: boolean; readonly act: number; readonly day: number; readonly boards: readonly Board[]; readonly met: readonly Met[]; readonly fell: string | null; readonly ms: number };

/**
 * The run's deck with cards put in and taken out. What is to be dropped and is not there is no error: the count says so by its
 * zero. `into`: the step that leads into the fight. A card it is about stays, and another like it goes. Regression (2026-12-24):
 * a forge led straight into the fight, the card it was to raise had been dropped, and the whole count broke off.
 */
export function changed(state: GameState, { add = [], drop = [], things = [] }: Change, into: Action): GameState {
  const stays = new Set(JSON.stringify(into).match(/\d+/g));
  const run = { ...state.run, deck: { ...state.run.deck }, relics: [...state.run.relics, ...(things as typeof state.run.relics)] };
  for (const name of drop) {
    const hit = Object.values(run.deck).find((c) => c.lifetime === "run" && !stays.has(String(c.uid)) && `${c.card}${c.tier > 0 ? "+" : ""}` === name);
    if (hit !== undefined) delete run.deck[hit.uid];
  }
  for (const name of add) createCard(run, name.replace(/[+]$/, "") as never, name.endsWith("+") ? 1 : 0, "run", "count" as never);
  return { ...state, run };
}

/** The state a fight begins in: the same board, dealt from another seed, its deck changed or not. Null where the step leads into no fight. */
export function into(game: Game, b: CoreBoard, shuffle: number, change?: Change): EncSim | null {
  const dealt = { ...b.state, run: { ...b.state.run, seed: seed(mix(b.run, b.day, b.act, shuffle)) } };
  const r = step(gameForRun(game, dealt.run), change === undefined ? dealt : changed(dealt, change, b.into), b.into, { events: false });
  if (!r.ok) throw new Error(`the way into ${b.fight} is closed: ${JSON.stringify(b.into)}`);
  return r.state.screen.screen === "encounter" ? open(gameForRun(game, r.state.run), r.state) : null;
}

/** The most turns a fight is given. */
export const TURNS = 20;
/** Health lent for a fight, so that it is played on past the loss: what it would have cost says more than that it was lost. */
export const LENT = 150;

/**
 * One run on Hard: the fighter fights, `road` chooses everything between fights. With `on` it goes on whatever a fight
 * costs, whole again before each: how the late fights of a game are met with decks that grew on the way there.
 */
export function run(game0: Game, k: number, fighter: Fighter<EncSim, Action>, road: Bot, { on = false, difficulty = "hard", most = 4000 }: { readonly on?: boolean; readonly difficulty?: "hard" | "regular"; readonly most?: number } = {}): Ran {
  const t0 = performance.now();
  let s = newRun(game0, { seed: seed(k), difficulty });
  const game = gameForRun(game0, s.run);
  road.reset();
  const boards: CoreBoard[] = [];
  const met: Met[] = [];
  let plan: Action[] = [];
  let last: string | null = null;
  let from = 0;
  /** The fight it is in, or null: a boss's second fight may follow the first with no step between. */
  const fightOf = (x: GameState): string | null => (x.screen.screen === "encounter" ? x.screen.enc.key : null);
  const lend = (x: GameState, n: number): GameState => (on ? { ...x, run: { ...x.run, maxHp: x.run.maxHp + n, hp: x.run.maxHp + n } } : x);
  const enter = (x: GameState): GameState => {
    if (x.screen.screen !== "encounter") return x;
    plan = [];
    last = x.screen.enc.caseId;
    fighter.meets(open(game, x), x.run.act);
    const lent = lend(x, LENT);
    from = lent.run.hp;
    return lent;
  };
  s = enter(s);
  for (let n = 0; n < most && s.screen.screen !== "over"; n++) {
    let a: Action;
    if (s.screen.screen === "encounter") {
      // A fight nobody wins is lost.
      if (s.screen.enc.turn > TURNS) break;
      if (plan.length === 0) {
        const line = fighter.think(open(game, s), mix(k, n));
        plan = [...line.acts, ...(line.end === null ? [] : [{ t: "endTurn", payload: line.end } as Action])];
        // No line found ends the turn: it ends as it is, or the question is answered with what there is.
        if (plan.length === 0) plan = [{ t: "endTurn", payload: coreBout.ends(open(game, s))[0]! } as Action];
      }
      a = plan.shift()!;
    } else {
      const d = road.decide(observe(game, s), publicModel(game, s));
      const legal = legalAction(game, s, d.key);
      if (legal === null) throw new Error(`the road chose ${d.key}`);
      a = legal.action;
    }
    const was = fightOf(s);
    const shown = was === null ? "" : coreBout.shown(open(game, s));
    const r = step(game, s, a, { events: false });
    if (!r.ok) {
      // Thought out on a guess, and not to be done in the fight as it is: think again.
      if (was !== null && plan.length > 0) {
        plan = [];
        continue;
      }
      throw new Error(`refused ${JSON.stringify(a)} ${JSON.stringify(r.rejected)}`);
    }
    let next = r.state;
    const now = fightOf(next);
    if (now !== was) {
      if (was !== null) {
        const { enc } = s.screen as Extract<GameState["screen"], { screen: "encounter" }>;
        // What is mended as a fight closes is no part of what it cost: the health before the last act, less what that act took, is not known here, so the end's own word is.
        const left = next.screen.screen === "over" && next.screen.result === "lost" ? 0 : Math.min(next.run.hp, s.run.hp);
        met.push({ act: s.run.act, tier: caseDef(game.content, enc.caseId).tier, fight: enc.caseId, cost: Math.max(0, from - left), turns: enc.turn, cards: Object.values(s.run.deck).filter((c) => c.lifetime === "run").length });
        next = lend(next, -LENT);
      }
      if (now !== null) {
        if (was === null) boards.push({ run: k, act: s.run.act, day: s.run.day, fight: caseOf(next), tier: caseDef(game.content, caseOf(next)).tier, deck: deckOf(s), things: s.run.relics, state: s, into: a });
        next = enter(next);
      }
    } else if (now !== null && (asked(next) || coreBout.shown(open(game, next)) !== shown)) plan = [];
    s = next;
  }
  const won = s.screen.screen === "over" && s.screen.result === "won";
  return { run: k, won, act: s.run.act, day: s.run.day, boards, met, fell: won ? null : last, ms: performance.now() - t0 };
}

const caseOf = (s: GameState): CaseId => (s.screen as Extract<GameState["screen"], { screen: "encounter" }>).enc.caseId;
const asked = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.pending !== null;
