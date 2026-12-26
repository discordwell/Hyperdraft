// The pages the tests begin on: a morning of a run, a case won, a fight with these cards in the hand; and a store that shows one.

import type { CaseId, Difficulty, Game, GameState, RunState } from "@yard/core";
import { SCHEMA, buildExampleState, cardId, caseId, contentHash, createLog, finishEndedEncounters, initialRun, nobodyCalls, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { Speed } from "../../src/shared/timeline/durations.ts";
import type { ManualClock } from "../../src/shared/timeline/clock.ts";
import { testStore } from "./store-runs.ts";

/** A morning of a run as `more` has it, or as `more` makes it; nobody calls at the office. */
export function morning(more: Partial<RunState> | ((run: RunState) => void), difficulty: Difficulty = "regular"): GameState {
  const run = initialRun(noir, { seed: seed(7), difficulty, forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  if (typeof more === "function") more(run);
  else Object.assign(run, more);
  if (run.called === undefined || run.called.length === 0) nobodyCalls(noir, run);
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}

/** That morning's day spent on a case, which is won: at its reward. */
export function won(from: GameState, id: string): GameState {
  const state = structuredClone(from), sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: id as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${id} did not start`);
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  return state;
}

/** A fight on its first turn with these cards in the hand, in this order; the ones past the fifth lie on the draw pile. */
export function dealt(id: string, cards: readonly string[], more: { readonly difficulty?: Difficulty; readonly relics?: readonly string[]; readonly enemies?: Readonly<Record<string, number>>; readonly game?: Game } = {}): GameState {
  const deck = cards.map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
  return buildExampleState(more.game ?? noir, { difficulty: more.difficulty ?? "regular", hp: 70, gold: 99, relics: (more.relics ?? []) as never, flags: [], case: caseId(id), deck, shuffles: [deck.map((d) => d.label)], picks: [], enemies: more.enemies ?? {} });
}

/** The page of a state, settled. */
export function shown(state: GameState, { speed = "instant", storage = null, mode = "fixture", game = noir }: { readonly speed?: Speed; readonly storage?: KeyValueStore | null; readonly mode?: "run" | "fixture"; readonly game?: Game } = {}): { readonly store: Store; readonly clock: ManualClock } {
  const t = testStore(game, storage);
  t.store.setSettings({ speed });
  t.store.load(new Session(game, state, { mode, store: storage, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(1000);
  if (speed === "instant") t.store.timeline.finish();
  t.clock.advance(400);
  return t;
}
