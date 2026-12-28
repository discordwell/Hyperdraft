// What ending the turn takes off her health by the time the next one is hers, whatever takes it, and the Shell she then has on: the
// numbers that are written on End turn, on her bars and in the words of the moult. A player could not tell at a glance what End turn
// would cost, and another had 27 Shell, thought to keep 20 and woke with 9 (2026-12-23).
//
// The turn is played to its end on a copy that knows no more than she does (core `forecastTurn`). Three things hang on what she cannot
// know, and are told as the least and the most: which of the big claws is empty, whom a beetle kicks that loses its head only then, and whether a grub is among
// the cards she then draws.

import type { ActionKey, CardUid, EncSim, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, forecastTurn, legalAction, legalActions, observe, redrawPiles, seed, startPlayerTurn, step } from "../../../packages/core/src/index.ts";
import type { BeastData } from "./beasts.ts";
import { GRUB, biteOf } from "./beasts.ts";
import type { Beasts } from "./beasts/own.ts";
import { MOULT } from "./kinds.ts";
import type { MoultView } from "./moult.ts";

export type Range = { readonly least: number; readonly most: number };
/** Below 0 she ends up with more than she has. `dies`: it kills her, or it may. `might`: how much of her Might is gone by then, at the least and at the most, where the foes' turn takes any. `shell`: what she wears as the next turn is hers, with all that takes or gives it till then, or as the foes are done where that ends the fight; none where she does not live to wear it. `won`: the fight is hers by then, whatever she cannot know. `limbs`: how many limbs fewer she may wake with, where any goes. */
export type EndCost = Range & { readonly dies: "yes" | "maybe" | null; readonly might?: Range; readonly shell?: Range; /** Of it, what the Upholsterer takes for the Shell she named (mechanics/beasts/hasp.ts `measures`). */ readonly misfit?: number; readonly limbs?: number; readonly won?: true; /** Where it kills her for certain, the health it would take from one who had it: by how much she falls short, which "You die" did not say (a player, 2026-12-28). */ readonly takes?: Range };
type Events = readonly LogEntry[];
type Game = EncSim["game"];
type Fighting = GameState & { readonly screen: Extract<GameState["screen"], { readonly screen: "encounter" }> };

/** One of these, she does not know which. */
export function oneOf(all: readonly EndCost[]): EndCost | null {
  if (all.length === 0) return null;
  const same = all.every((c) => c.dies === "yes"), might = all.map((c) => c.might ?? { least: 0, most: 0 }), most = Math.max(...might.map((m) => m.most)), shell = all.flatMap((c) => c.shell ?? []);
  const takes = same ? all.flatMap((c) => c.takes ?? []) : [];
  return { ...(takes.length > 0 ? { takes: { least: Math.min(...takes.map((t) => t.least)), most: Math.max(...takes.map((t) => t.most)) } } : {}), ...(shell.length > 0 ? { shell: { least: Math.min(...shell.map((x) => x.least)), most: Math.max(...shell.map((x) => x.most)) } } : {}), ...((misfit) => (misfit > 0 ? { misfit } : {}))(Math.max(...all.map((c) => c.misfit ?? 0))), ...((limbs) => (limbs > 0 ? { limbs } : {}))(Math.max(...all.map((c) => c.limbs ?? 0))), ...(most > 0 ? { might: { least: Math.min(...might.map((m) => m.least)), most } } : {}), ...(all.every((c) => c.won === true) ? { won: true as const } : {}), least: Math.min(...all.map((c) => c.least)), most: Math.max(...all.map((c) => c.most)), dies: same ? "yes" : all.some((c) => c.dies !== null) ? "maybe" : null };
}

const fighting = (state: GameState): state is Fighting => state.screen.screen === "encounter";
const lostIn = (state: Fighting): number => (state.screen.enc.mech![MOULT] as unknown as { readonly lost: number }).lost;
const simOf = (game: Game, state: GameState): EncSim => encSim({ game, state, log: createLog(false) });

/**
 * The fight as it may be where a claw is coming that she has not found out (mechanics/beasts/hasp.ts `found`): of a pair one is empty, and she is not told which.
 * And where a Blackbeetle has its head yet: one that loses it as her turn ends kicks her, or another foe (`walksInto`). End turn said 55 for certain, and 42 came (2026-12-25).
 */
function eitherWay(game: Game, state: Fighting): readonly Fighting[] {
  const beastsOf = (s: Fighting): Beasts => (s.screen.enc.mech![MOULT] as unknown as { beasts: Beasts }).beasts;
  const comes = state.screen.enc.enemies.some((e) => ((game.content.enemies[e.enemy]?.mech?.[MOULT] as unknown as BeastData | undefined)?.rules ?? []).some((r) => {
    const its = beastsOf(state).foes[e.uid];
    return (r.is === "sham" && e.intent?.action === r.on && its?.done !== true) || (r.is === "walks" && its?.in !== true);
  }));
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

/**
 * The fight as her next turn is hers, `then` being as the foes' turn leaves it: what she put off till then has come, and she has drawn.
 * What she draws is not hers to know, and nothing of it changes her but grubs: they lie on top once, and once at the bottom.
 */
function wakings(game: Game, then: GameState): readonly Fighting[] {
  if (!fighting(then)) return [];
  const isGrub = (uid: CardUid): boolean => (then.run.deck[uid]?.card as string) === GRUB, { unseen, discard } = then.screen.enc.piles;
  const ways = [...unseen, ...discard].some(isGrub) ? [1, 2].flatMap((n) => [1, -1].map((first) => ({ n, first }))) : [null];
  return ways.flatMap((way) => {
    const copy = cloneState(then) as Fighting, { enc } = copy.screen;
    if (way !== null) {
      redrawPiles(copy, seed(way.n));
      enc.piles.unseen = [...enc.piles.unseen].sort((a, b) => way.first * (Number(isGrub(b)) - Number(isGrub(a))));
    }
    startPlayerTurn(simOf(game, copy));
    return enc.outcome === null ? [copy] : [];
  });
}

/** What a turn's end that kills her takes, on a copy of her with health enough to see the end of it. */
function takesAll(game: Game, state: Fighting): Range {
  const copy = cloneState(state) as Fighting, more = 1000;
  Object.assign(copy.run, { hp: copy.run.hp + more, maxHp: copy.run.maxHp + more });
  let bites: readonly [number, number] = [0, 0];
  const { lost } = forecastTurn(simOf(game, copy), { after: (es) => { bites = bitesIn(game, copy, es); } });
  return { least: lost + bites[0], most: lost + bites[1] };
}

/** Each way the end of her turn may go, as far as she can know: what it costs her, and how she wakes. */
type End = { readonly cost: EndCost; readonly wakes: readonly Fighting[] };
function endsIn(game: Game, state: GameState): readonly End[] {
  if (!fighting(state) || state.screen.enc.outcome !== null) return [];
  return eitherWay(game, state).map((s): End => {
    let bites: readonly [number, number] = [0, 0], might = 0, misfit = 0, on = s.screen.enc.player.block, then: GameState | null = null;
    const f = forecastTurn(simOf(game, s), {
      listen: (e, theirs) => { if (e.e === "mech" && e.ev === "misfit") misfit += e.n; if (theirs && e.e === "status" && e.unit.unit === "player" && e.status === "grit") might -= e.delta; if (e.e === "block" && e.unit.unit === "player") on = e.after; },
      after: (es) => { then = cloneState(es.state); bites = bitesIn(game, s, es); },
    });
    const [least, most] = bites.map((n) => f.lost + n) as [number, number], dies = f.falls || (bites[0] > 0 && least >= s.run.hp) ? "yes" : bites[1] > 0 && most >= s.run.hp ? "maybe" : null;
    const wakes = dies === "yes" || then === null ? [] : wakings(game, then), won = dies !== "yes" && wakes.length === 0;
    // Won by the foes' own turn, a headless beetle's last kick: the page said nothing of her Shell then, and a player could not tell whether the 13 would go through it (2026-12-27).
    const wears = won ? [on] : wakes.map((w) => w.screen.enc.player.block);
    const limbs = Math.max(0, ...wakes.map((w) => lostIn(w) - lostIn(s)));
    return { wakes, cost: { ...(misfit > 0 ? { misfit } : {}), ...(limbs > 0 ? { limbs } : {}), ...(might > 0 ? { might: { least: might, most: might } } : {}), ...(wears.length > 0 ? { shell: { least: Math.min(...wears), most: Math.max(...wears) } } : {}), ...(won ? { won: true as const } : {}), ...(dies === "yes" ? { takes: takesAll(game, s) } : {}), least, most, dies } };
  });
}

/** What it costs her to end her turn now; null outside a fight. */
export const endCost = (game: Game, state: GameState): EndCost | null => oneOf(endsIn(game, state).map((e) => e.cost));

/** The fight as she wakes to it if she ends her turn now, at the worst: with the least Shell, and of those with the least health. Null where she does not, or where nobody is left to fight. */
export const wokenIn = (game: Game, state: GameState): GameState | null =>
  [...endsIn(game, state).flatMap((e) => e.wakes)].sort((a, b) => a.screen.enc.player.block - b.screen.enc.player.block || a.run.hp - b.run.hp)[0] ?? null;

/** The health a moult will cost her next turn by a foe that sews her up as this one ends (mechanics/beasts/king.ts `sews`), if she ends it now. */
export function seamAfter(game: Game, state: GameState): number {
  const copy = cloneState(state);
  // What she draws then is not hers to know, and has no part in it.
  redrawPiles(copy, seed(1));
  const end = legalActions(game, copy).find((l) => l.action.t === "endTurn"), went = end === undefined ? null : step(game, copy, end.action);
  const then = went?.ok === true ? observe(game, went.state).screen : null;
  return then?.view === "encounter" ? (then.mech?.[MOULT] as unknown as MoultView).moult.torn ?? 0 : 0;
}

/**
 * What it costs her to do this and end her turn then: a card, a jar or the moult. What it draws and what she then chooses is not known yet. Where
 * it wins the fight there is no turn's end, and that costs nothing: End turn said 18 beside a card held that cost her 24, less what a won fight
 * gives back (a player, 2026-12-27).
 */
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
    return then !== null ? [{ ...then, least: lost + then.least, most: lost + then.most }] : [s.run.hp <= 0 ? { least: lost, most: lost, dies: "yes" } : { least: 0, most: 0, dies: null }];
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
