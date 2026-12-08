// Shorthand for writing examples: a deck card, the steps of a script, and a
// run example that starts inside a case. Nothing here decides an outcome; the
// checks in each example are what the build verifies.

import type { CardId, CaseId, Check, DeckEntry, Difficulty, ExampleAction, FlagId, RelicId, RunAction, RunCheck, RunExampleSetup, RunExampleStep, StatedCoin, StatedPick } from "@yard/core";
import { cardId } from "@yard/core";
import { anchor as noir } from "../src/index.ts";

/** A deck card: `card("JabA", "jab")`. */
export const card = (label: string, id: string, upgraded = false): DeckEntry => ({ label, card: cardId(id) as CardId, upgraded });

export const play = (c: string, target: string | null = null): RunExampleStep => ({ act: { do: "play", card: c, target } });
export const endTurn = (...spend: string[]): RunExampleStep => ({ act: { do: "endTurn", spend, optionalFirst: false } });
export const endTurnOptionalFirst = (...spend: string[]): RunExampleStep => ({ act: { do: "endTurn", spend, optionalFirst: true } });
// The tag's scry answer placed one revealed card at a time (rules 86 to 90 at 17a6f39b). The trunk's engine takes one
// answer for the whole scry since 3169ccba, so its types have no such action and a script that holds one no longer runs
// (harness/fixtures/anchor.md). Kept as written, for the plant that restores the old rule.
export const scry = (at: number | "discard"): { readonly act: ExampleAction } => ({ act: { do: "scry", at } as unknown as ExampleAction });
export const act = (a: RunAction | ExampleAction): RunExampleStep => ({ act: a });
export const expect = (...checks: (Check | RunCheck)[]): RunExampleStep => ({ expect: checks });
export const after = (...checks: Check[]): RunExampleStep => ({ afterEnemyTurn: checks });

export type InCase = {
  readonly deck: readonly DeckEntry[];
  readonly shuffles: readonly (readonly string[])[];
  readonly picks?: readonly StatedPick[];
  readonly coins?: readonly StatedCoin[];
  readonly enemies?: Readonly<Record<string, number>>;
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
  readonly hp?: number;
  readonly gold?: number;
  readonly difficulty?: Difficulty;
  /** The day the case is played on (default 3). */
  readonly day?: number;
  readonly soured?: boolean;
  readonly seed?: number;
};

/** A run example's setup that starts inside `c`, as if its lead had just been followed, with its shuffles and picks stated. */
export function inCase(c: string, o: InCase): RunExampleSetup {
  const id = c as CaseId;
  const def = noir.content.cases[id];
  if (def === undefined) throw new Error(`no case ${c}`);
  const day = o.day ?? 3;
  return {
    difficulty: o.difficulty ?? "regular",
    seed: o.seed ?? 1,
    start: { at: "case", day, case: id, soured: o.soured ?? false },
    hp: o.hp ?? 70,
    gold: o.gold ?? 99,
    deck: o.deck,
    relics: o.relics ?? [],
    flags: o.flags ?? [],
    encounters: [{ case: id, day: def.street ? day : null, shuffles: o.shuffles, picks: o.picks ?? [], coins: o.coins ?? [], enemies: o.enemies ?? {} }],
  };
}
