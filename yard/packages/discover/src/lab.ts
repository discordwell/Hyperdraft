// The deck lab (audit-players way A): any build into fixed fights, the same shuffles for every build. One fight is
// played from the engine's own fresh-encounter state by a pilot that sees only the observation and public samples.

import type { CardId, FlagId, Game, GameEvent, GameState, RelicId } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "@yard/sim";
import { STALL_TURNS, encounterState, endAtCap, flat, hpAfterFight, publicModel } from "@yard/sim";
import type { Build, Fight, FightOut, Gauntlet, Uses } from "./types.ts";

/** Actions a fight may take at most, a guard on a module that never ends a turn; the cut is by turns (STALL_TURNS). */
const FIGHT_CAP = 40_000;

/** A fight played out (its cut, when it did not end, is `FightOut.cut`). */
export type LabOut = FightOut;

/** The fights that ended, won or lost: a fight cut at the cap is counted apart from a loss. */
export const ended = (outs: readonly FightOut[]): readonly FightOut[] => outs.filter((o) => o.cut === undefined);

/** The seed of shuffle `k` of fight `i`: the same for every build. */
export function fightSeed(g: Gauntlet, i: number, k: number): number {
  return g.seedBase + 1000 * k + i;
}

/** Every (fight, shuffle) of a gauntlet, row-major: fight 0's shuffles first. */
export function gauntletSize(g: Gauntlet): number {
  return g.fights.length * g.shuffles;
}

export function fightStart(game: Game, build: Build, fight: Fight, seed: number): GameState {
  return encounterState(
    game,
    {
      caseId: fight.case as CaseIdOf<Game>,
      difficulty: fight.difficulty,
      soured: false,
      // A slot may name its tier (a card at the tier a run's growth reaches; ask delve T5-strength-tier): read where given.
      deck: build.deck.map((slot) => {
        const [card, upgraded, tier] = slot as readonly [string, boolean, number?];
        return { card: card as CardId, upgraded, ...(tier === undefined ? {} : { tier }) };
      }),
      relics: build.relics as RelicId[],
      flags: [] as FlagId[],
      hp: fight.hp,
    },
    seed,
  );
}

type CaseIdOf<_G> = Parameters<typeof encounterState>[1]["caseId"];

function usesOf(map: Record<string, Uses>, card: string): Uses {
  return (map[card] ??= { drawn: 0, played: 0, spent: 0 });
}

/**
 * Plays `state`, on the encounter screen, to the fight's end, counting what each card did and the damage dealt by turn.
 * With `turns`, it stops as turn `turns + 1` starts: the fight is read to the end of that turn.
 */
export function playOut(game: Game, start: GameState, bot: Bot, turns_?: number): LabOut {
  const limit = turns_ ?? Infinity;
  let state = start;
  bot.reset();
  const hpIn = state.run.hp;
  const cardOf = new Map<number, string>();
  for (const c of Object.values(state.run.deck)) cardOf.set(c.uid as number, c.card);
  const used: Record<string, Uses> = {};
  const dealt: number[] = [];
  let turns = 0;
  let hpLeft = 0;
  const read = (events: readonly GameEvent[]): void => {
    for (const ev of events) {
      if (ev.e === "turnStarted") turns = Math.max(turns, ev.turn);
      else if (ev.e === "cardGained") cardOf.set(ev.card as number, ev.def);
      else if (ev.e === "cardMoved") {
        const card = cardOf.get(ev.card as number);
        if (card === undefined) continue;
        if (ev.to === "hand" && ev.from !== "resolving") usesOf(used, card).drawn++;
        else if (ev.from === "hand" && ev.to === "resolving") usesOf(used, card).played++;
      } else if (ev.e === "spent") {
        for (const uid of ev.cards) {
          const card = cardOf.get(uid as number);
          if (card !== undefined) usesOf(used, card).spent++;
        }
      } else if (ev.e === "hp" && ev.unit.unit === "enemy" && ev.delta < 0) {
        const t = Math.max(1, turns) - 1;
        dealt[t] = (dealt[t] ?? 0) - ev.delta;
      }
    }
  };
  const hpByTurn: number[] = [state.run.hp];
  if (state.screen.screen === "encounter") {
    turns = state.screen.enc.turn;
    for (const h of state.screen.enc.piles.hand) {
      const card = cardOf.get(h.uid as number);
      if (card !== undefined) usesOf(used, card).drawn++;
    }
  }
  for (let i = 0; i < FIGHT_CAP && state.screen.screen === "encounter" && turns <= limit && turns <= STALL_TURNS; i++) {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`lab: ${bot.name} chose ${key}, which is not legal`);
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error("lab: a legal action was rejected");
    const events = flat(r.events);
    // The case's heal comes with its close, so the HP the fight left is read from the closing step's events.
    if (r.state.screen.screen !== "encounter") hpLeft = hpAfterFight(events, state.run.hp);
    const before = turns;
    read(events);
    state = r.state;
    if (turns > before && state.screen.screen === "encounter") hpByTurn.push(state.run.hp);
  }
  if (state.screen.screen === "encounter" && turns > limit)
    return { won: false, stopped: true, hpLeft: state.run.hp, hpLost: hpIn - state.run.hp, turns: limit, uses: used, dealt: Array.from(dealt, (d) => d ?? 0).slice(0, limit) };
  if (state.screen.screen === "encounter") {
    const cut = turns > STALL_TURNS ? endAtCap(hpByTurn.slice(0, -1), state.run.hp) : "capped";
    return { won: false, stopped: true, cut, hpLeft: state.run.hp, hpLost: hpIn - state.run.hp, turns: Math.min(turns, STALL_TURNS), uses: used, dealt: Array.from(dealt, (d) => d ?? 0) };
  }
  const won = state.run.lastEncounter?.result === "victory";
  return { won, hpLeft: won ? hpLeft : 0, hpLost: hpIn - (won ? hpLeft : 0), turns, uses: used, dealt: Array.from(dealt, (d) => d ?? 0) };
}

export function playFight(game: Game, bot: Bot, build: Build, fight: Fight, seed: number): LabOut {
  return playOut(game, fightStart(game, build, fight, seed), bot, fight.turns);
}

/** A fight's value: the HP left, or minus `death` for a loss. */
export function fightValue(out: FightOut, death: number): number {
  return out.won ? out.hpLeft : -death;
}

/**
 * What a fight is read by. `value` is the outcome and saturates (a fight every build wins at full HP shows nothing);
 * `dealt` and `taken` are paces that do not: HP taken from enemies a turn, and HP kept a turn (minus the HP lost).
 */
export type Measure = "value" | "dealt" | "taken";

export function measure(out: FightOut, m: Measure, death: number): number {
  const turns = Math.max(1, out.turns);
  if (m === "value") return fightValue(out, death);
  if (m === "dealt") return out.dealt.reduce((a, b) => a + b, 0) / turns;
  return -out.hpLost / turns;
}

export function values(outs: readonly FightOut[], g: Gauntlet, m: Measure = "value"): number[] {
  return outs.map((o) => measure(o, m, g.death));
}

/** Fights won of those that ended: a fight cut at the cap is neither (HT's "not built" 5: it read as a loss). */
export function winRate(outs: readonly FightOut[]): number {
  const done = ended(outs);
  return done.length === 0 ? 0 : done.filter((o) => o.won).length / done.length;
}
