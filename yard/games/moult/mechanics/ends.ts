// What ending the turn takes off her health by the time the next one is hers, whatever takes it: the number that is written on End
// turn, on her bar and in the words of the moult. A player could not tell at a glance what End turn would cost (2026-12-23).
//
// The turn is played to its end on a copy that knows no more than she does (core `forecastTurn`). Two things hang on what she cannot know,
// and are told as the least and the most: which of the big claws is empty, and whether a grub is among the cards she then draws.

import type { ActionKey, CardUid, EncSim, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, forecastTurn, legalAction, legalActions, observe, redrawPiles, seed, step } from "../../../packages/core/src/index.ts";
import type { BeastData } from "./beasts.ts";
import { GRUB, biteOf } from "./beasts.ts";
import type { Beasts } from "./beasts/own.ts";
import { MOULT } from "./kinds.ts";
import type { MoultView } from "./moult.ts";

/** Below 0 she ends up with more than she has. `dies`: it kills her, or it may. `might`: how much of her Might is gone by then, at the least and at the most, where the foes' turn takes any. */
export type EndCost = { readonly least: number; readonly most: number; readonly dies: "yes" | "maybe" | null; readonly might?: { readonly least: number; readonly most: number } };
type Events = readonly LogEntry[];
type Game = EncSim["game"];
type Fighting = GameState & { readonly screen: Extract<GameState["screen"], { readonly screen: "encounter" }> };

/** One of these, she does not know which. */
export function oneOf(all: readonly EndCost[]): EndCost | null {
  if (all.length === 0) return null;
  const same = all.every((c) => c.dies === "yes"), might = all.map((c) => c.might ?? { least: 0, most: 0 }), most = Math.max(...might.map((m) => m.most));
  return { ...(most > 0 ? { might: { least: Math.min(...might.map((m) => m.least)), most } } : {}), least: Math.min(...all.map((c) => c.least)), most: Math.max(...all.map((c) => c.most)), dies: same ? "yes" : all.some((c) => c.dies !== null) ? "maybe" : null };
}

const fighting = (state: GameState): state is Fighting => state.screen.screen === "encounter";
const simOf = (game: Game, state: GameState): EncSim => encSim({ game, state, log: createLog(false) });

/** The fight as it may be where a claw is coming that she has not found out (mechanics/beasts/hasp.ts `found`): of a pair one is empty, and she is not told which. */
function clawsEither(game: Game, state: Fighting): readonly Fighting[] {
  const beastsOf = (s: Fighting): Beasts => (s.screen.enc.mech![MOULT] as unknown as { beasts: Beasts }).beasts;
  const comes = state.screen.enc.enemies.some((e) => ((game.content.enemies[e.enemy]?.mech?.[MOULT] as unknown as BeastData | undefined)?.rules ?? []).some((r) => r.is === "sham" && e.intent?.action === r.on && beastsOf(state).foes[e.uid]?.done !== true));
  return !comes ? [state] : [true, false].map((guess) => {
    const copy = cloneState(state) as Fighting;
    beastsOf(copy).guess = guess;
    return copy;
  });
}

/** Of so many cards with so many grubs among them, that many are drawn: how many grubs at the least and at the most. */
const among = (cards: number, grubs: number, drawn: number): readonly [number, number] => [Math.max(0, drawn - (cards - grubs)), Math.min(drawn, grubs)];

/** What grubs in the hand she is dealt next take off her, at the least and at the most. `then`: the fight as the foes have had their turn. */
function bitesIn(game: Game, state: Fighting, then: EncSim): readonly [number, number] {
  const { window, unseen, discard } = then.enc.piles, isGrub = (uid: CardUid): boolean => (then.run.deck[uid]?.card as string) === GRUB, grub = [...window, ...unseen, ...discard].find(isGrub), grubs = (all: readonly CardUid[]): number => all.filter(isGrub).length;
  if (grub === undefined) return [0, 0];
  // How many she draws is counted as she does it.
  const copy = cloneState(state);
  redrawPiles(copy, seed(1));
  const end = legalActions(game, copy).find((l) => l.action.t === "endTurn"), went = end === undefined ? null : step(game, copy, end.action);
  if (went === null || !went.ok) return [0, 0];
  let opened = false, draws = 0;
  const count = (all: Events): void => { for (const e of all) if ("block" in e) count(e.children); else if (e.e === "turnStarted") opened = true; else if (opened && e.e === "cardMoved" && e.to === "hand" && (e.from === "window" || e.from === "unseen")) draws += 1; };
  count(went.events);
  // What lies on top is known, as is one laid there in the foes' turn; under it the rest in an order she does not know, and then what is shuffled in.
  const top = grubs(window.slice(0, draws)), under = Math.max(0, draws - window.length), rest = among(unseen.length, grubs(unseen), Math.min(under, unseen.length));
  const again = among(discard.length, grubs(discard), Math.min(discard.length, Math.max(0, under - unseen.length)));
  const each = biteOf(then, grub);
  return [(top + rest[0] + again[0]) * each, (top + rest[1] + again[1]) * each];
}

/** What it costs her to end her turn now; null outside a fight. */
export function endCost(game: Game, state: GameState): EndCost | null {
  if (!fighting(state) || state.screen.enc.outcome !== null) return null;
  return oneOf(clawsEither(game, state).map((s): EndCost => {
    let bites: readonly [number, number] = [0, 0], might = 0;
    const f = forecastTurn(simOf(game, s), {
      listen: (e, theirs) => { if (theirs && e.e === "status" && e.unit.unit === "player" && e.status === "grit") might -= e.delta; },
      after: (es) => { bites = bitesIn(game, s, es); },
    });
    const [least, most] = bites.map((n) => f.lost + n) as [number, number];
    return { ...(might > 0 ? { might: { least: might, most: might } } : {}), least, most, dies: f.falls || (bites[0] > 0 && least >= s.run.hp) ? "yes" : bites[1] > 0 && most >= s.run.hp ? "maybe" : null };
  }));
}

/** The health a moult will cost her next turn by a foe that sews her up as this one ends (mechanics/beasts/king.ts `sews`), if she ends it now. */
export function seamAfter(game: Game, state: GameState): number {
  const copy = cloneState(state);
  // What she draws then is not hers to know, and has no part in it.
  redrawPiles(copy, seed(1));
  const end = legalActions(game, copy).find((l) => l.action.t === "endTurn"), went = end === undefined ? null : step(game, copy, end.action);
  const then = went?.ok === true ? observe(game, went.state).screen : null;
  return then?.view === "encounter" ? (then.mech?.[MOULT] as unknown as MoultView).moult.torn ?? 0 : 0;
}

/** What it costs her to do this and end her turn then: a card, a jar or the moult. What it draws and what she then chooses is not known yet. */
export function costAfter(game: Game, state: GameState, key: ActionKey): EndCost | null {
  const l = legalAction(game, state, key);
  if (l === null || !fighting(state)) return null;
  const went = (from: GameState) => { const r = step(game, from, l.action); return r.ok ? r : null; };
  const now = went(state);
  if (now === null) return null;
  const drew = (all: Events): boolean => all.some((e) => ("block" in e ? drew(e.children) : e.e === "shuffled" || (e.e === "cardMoved" && (e.from === "unseen" || e.to === "revealed"))));
  const ways = !drew(now.events) ? [now.state] : [1, 2, 3].flatMap((n) => { const copy = cloneState(state); redrawPiles(copy, seed(n)); const r = went(copy); return r === null ? [] : [r.state]; });
  return oneOf(ways.flatMap((s) => settled(game, s)).flatMap((s): readonly EndCost[] => {
    const lost = state.run.hp - s.run.hp, then = endCost(game, s);
    return then !== null ? [{ ...then, least: lost + then.least, most: lost + then.most }] : [{ least: lost, most: lost, dies: s.run.hp <= 0 ? "yes" : null }];
  }));
}

/** A fight in which she is asked something, once she has answered: with each of the first answers, and with as many as she can give. */
function settled(game: Game, state: GameState): readonly GameState[] {
  if (!fighting(state) || state.screen.enc.pending === null) return [state];
  const out: GameState[] = [], answer = (s: GameState, t: "chooseCard" | "doneChoosing") => legalActions(game, s).filter((l) => l.action.t === t).flatMap((l) => { const r = step(game, s, l.action); return r.ok ? [r.state] : []; });
  let all: readonly GameState[] = [state];
  for (let round = 0; round < 12 && all.length > 0; round++) {
    const next = all.flatMap((s) => [...answer(s, "doneChoosing"), ...answer(s, "chooseCard")]), open = next.filter((s) => fighting(s) && s.screen.enc.pending !== null);
    out.push(...next.filter((s) => !open.includes(s)));
    all = open.slice(0, 1);
  }
  return out;
}
