// Starting a run (rules 98, 128, 130, 135, 150). Unit: run layer (U5).

import type { CardId, CaseId, FlagId, RelicId, Seed } from "../ids.ts";
import type { CardDef, Difficulty } from "../content.ts";
import type { Game, Sim } from "../rules.ts";
import type { CardLifetime, ForcedRoll, GameState, RunState } from "../state.ts";
import { SCHEMA } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { contentHash } from "../rng.ts";
import { cardDef, createCard } from "../engine/lookup.ts";
import { createLog } from "../engine/log.ts";
import { startDay } from "./days.ts";

export type RunSetup = {
  readonly seed: Seed;
  readonly difficulty: Difficulty;
  /** Rule 150: Act 1's cold-open variant; default the first listed. */
  readonly coldOpen?: CaseId;
  readonly forced?: Partial<Record<RngKey, ForcedRoll>>;
  // Overrides for examples and tests. Defaults: the content's starter deck (plus Hangover on Hard), max HP, start gold, nothing else.
  readonly deck?: readonly { readonly card: CardId; readonly upgraded: boolean }[];
  readonly hp?: number;
  readonly gold?: number;
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
};

/** When a card leaves the deck on its own: Junk says so (rules 9, 145), every other card stays. */
function lifetimeOf(def: CardDef): CardLifetime {
  if (def.type !== "junk" || def.leaves === "never") return "run";
  return def.leaves;
}

/**
 * The run before day 1 starts: act 1, day 1, deck cards with uids 1..n in the
 * listed order. A `deck` override replaces the whole starting deck, Hangover
 * included.
 */
export function initialRun(game: Game, setup: RunSetup): RunState {
  const content = game.content;
  const eco = content.economy;
  const act1 = content.acts[0];
  const coldOpen = setup.coldOpen ?? act1.coldOpens[0];
  if (!act1.coldOpens.includes(coldOpen)) throw new Error(`${coldOpen} is not one of act ${act1.act}'s cold opens`);
  const deck = setup.deck ?? [
    ...content.starterDeck.map((card) => ({ card, upgraded: false })),
    // Rule 135.
    ...(setup.difficulty === "hard" ? [{ card: content.hardJunk, upgraded: false }] : []),
  ];
  const run: RunState = {
    seed: setup.seed,
    forced: { ...setup.forced },
    difficulty: setup.difficulty,
    coldOpen,
    act: act1.act,
    day: 1,
    hp: setup.hp ?? eco.maxHp,
    maxHp: eco.maxHp,
    gold: setup.gold ?? eco.startGold,
    deck: {},
    nextCardUid: 1,
    relics: [...(setup.relics ?? [])],
    flags: [...(setup.flags ?? [])],
    leads: [],
    offered: [],
    closed: [],
    offDutyLeft: eco.offDutyPerAct,
    removals: 0,
    rarePity: eco.rarePity.start,
    fenceVisits: 0,
    lastEncounter: null,
  };
  for (const c of deck) createCard(run, c.card, c.upgraded, lifetimeOf(cardDef(content, c.card)));
  return run;
}

/** A new run on day 1, inside the cold open's encounter (rule 107). */
export function newRun(game: Game, setup: RunSetup): GameState {
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: initialRun(game, setup), screen: { screen: "board" } };
  const sim: Sim = { game, state, log: createLog(false) };
  startDay(sim);
  return state;
}
