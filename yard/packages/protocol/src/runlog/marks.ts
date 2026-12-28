// What one step means to a reader of people's runs (`pnpm yard runs`; docs/yard/site/DESIGN.md 5): the fight it opens,
// each card played in a fight, the fight's end, and the hero's health at each. A designer tunes a game by its fights,
// so the reader tables each fight: how often it is met and won, the health it costs, its turns, the cards played in it
// and the deaths there. Any game says these from its own events: a game the shell draws through its engine's `marks`
// (packages/shell/src/engine.ts), a game on the chassis through `coreMarks`, which the reader also uses for the first
// game's runs. Pure: no DOM, no Node.

import type { CardId, CaseId, EventBlock, Game, GameEvent, LogEntry, Observation } from "@yard/core";

export type RunMark =
  /** A fight began: its encounter's id and name, and the hero's health as it began. */
  | { readonly t: "fight"; readonly id: string; readonly name: string; readonly hp: number }
  /** A card was played in the fight: its card id (not a copy's uid) and name. */
  | { readonly t: "play"; readonly card: string; readonly name: string }
  /**
   * The fight ended: won, lost (the hero fell) or away (the foe got away and both live), the hero's health then, and the turn
   * it ended on. `act`: it was the last fight of an act, its boss's. `last`: the run is won with it, though he may still say
   * whether he goes on to one more.
   */
  | { readonly t: "fought"; readonly result: "won" | "lost" | "away"; readonly hp: number; readonly turns: number; readonly act?: true; readonly last?: true };

/** A fight's opening, as a mark. */
export type FightMark = Extract<RunMark, { readonly t: "fight" }>;

/**
 * The fight a run on the chassis begins in, from its first observation; null when it begins anywhere else. A run that
 * opens on a fight has no step that opens it, so no step's marks say it (site check 2, 2026-12-08: every run's first
 * fight was missing from the reader's table).
 */
export function coreOpening(first: Observation): FightMark | null {
  return first.screen.view === "encounter" ? { t: "fight", id: first.screen.case.id, name: first.screen.case.name, hp: first.run.hp } : null;
}

/** The first card that leaves the hand to resolve in a play block: the card played. */
function playedUid(children: readonly LogEntry[]): number | null {
  for (const x of children) {
    if ("block" in x) continue;
    if (x.e === "cardMoved" && x.from === "hand" && x.to === "resolving") return x.card;
  }
  return null;
}

/**
 * The marks of one step of a game on the chassis (packages/core): `events` its log, `before` the observation it was
 * taken from (its hand names the cards played) and the hero's health then. Blocks and events the chassis does not
 * write (a game's own, such as the bench's) are walked through and otherwise skipped.
 */
export function coreMarks(game: Game, events: readonly LogEntry[], before: Observation): RunMark[] {
  const out: RunMark[] = [];
  const hand = before.screen.view === "encounter" ? before.screen.hand : [];
  const cases = game.content.cases as Readonly<Record<CaseId, { readonly name: string; readonly tier: string } | undefined>>;
  const cards = game.content.cards as Readonly<Record<CardId, { readonly name: string } | undefined>>;
  let hp = before.run.hp;
  let fight: CaseId | null = before.screen.view === "encounter" ? before.screen.case.id : null;
  const walk = (entries: readonly LogEntry[]): void => {
    for (const x of entries) {
      if ("block" in x) {
        const b = x as EventBlock;
        if (b.block === "play") {
          const uid = playedUid(b.children);
          const card = uid === null ? undefined : hand.find((h) => h.uid === uid);
          if (card !== undefined) out.push({ t: "play", card: card.card, name: cards[card.card]?.name ?? card.name });
        }
        walk(b.children);
        continue;
      }
      const e = x as GameEvent;
      if (e.e === "hp" && e.unit.unit === "player") hp = e.after;
      else if (e.e === "encounterStarted") {
        fight = e.case;
        out.push({ t: "fight", id: e.case, name: cases[e.case]?.name ?? e.case, hp });
      } else if (e.e === "encounterEnded") out.push({ t: "fought", result: e.result === "victory" ? "won" : "lost", hp, turns: e.turn, ...(fight !== null && cases[fight]?.tier === "boss" && e.onward === undefined ? { act: true as const } : {}), ...(e.asks === true ? { last: true as const } : {}) });
    }
  };
  walk(events);
  return out;
}
