// Where a spend you are staging would land (rules 21 to 29, 33, 38, 183),
// for the screen's ghost pips (ui-v2 D9 and 7.5). The staged spend is the
// client's, not the state's, so this is a call beside `observe`, not a field
// of it. Unit: protocol (U7).
//
// It runs rule 21's steps 2 to 6 on a copy of the state whose hidden parts are
// drawn again from public information (public-sample.ts), and stops before the
// enemy turn: a step's call or a cleared room may bring a wave in during the
// spend, and the rest of the spend still lands, so nothing here stops at an
// arrival. Only a card you have not seen, drawn or shuffled by an end-of-turn
// effect, can make it differ from what happens, and it then says so.

import type { CardUid, StepKey } from "./ids.ts";
import type { Game, EventLog } from "./rules.ts";
import type { GameState } from "./state.ts";
import { cloneState } from "./engine/clone.ts";
import { encSim } from "./engine/lookup.ts";
import { actionKey, legalActions } from "./engine/step.ts";
import { SCREEN_SEED, redrawPiles } from "./engine/public-sample.ts";

/** One step the spend puts symbols or wilds on: how many, and its count after. */
export type StepLanding = { readonly step: StepKey; readonly optional: boolean; readonly adds: number; readonly after: number };

export type SpendLanding = {
  /** Each step the spend reaches, in the order symbols first land on it, the optional step marked (rules 27, 33, 42, 183). */
  readonly steps: readonly StepLanding[];
  /** The steps it fills, in order: those it places on, and a Defeat step already true as its beat opens (rule 35). */
  readonly filled: readonly { readonly step: StepKey; readonly optional: boolean }[];
  /** Rule 26: Hunch's wilds. */
  readonly hunch: number;
  /** Rule 29: the Floor's wilds. */
  readonly floor: number;
  /** Rule 28: symbols and wilds no step took and no later step needs. */
  readonly lost: number;
  /** Rule 28 (ruling 10): the symbols and wilds held for later steps once the spend is placed, those held before it included. */
  readonly held: number;
  /** Rule 39: the spend fills the last step, so the case closes before anyone acts. */
  readonly closes: boolean;
  /** False when a card you have not seen, drawn or shuffled at the end of your turn, decides some of it. */
  readonly certain: boolean;
};

/** Where ending your turn now with this spend would put its symbols; null when that end of turn is not a legal action. */
export function spendLanding(game: Game, state: GameState, spend: readonly CardUid[], optionalFirst: boolean): SpendLanding | null {
  const key = actionKey({ t: "endTurn", spend: [...spend].sort((a, b) => a - b), optionalFirst });
  if (!legalActions(game, state).some((l) => l.key === key)) return null;
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const steps: { step: StepKey; optional: boolean; adds: number; after: number }[] = [];
  const filled: { step: StepKey; optional: boolean }[] = [];
  let hunch = 0;
  let floor = 0;
  let lost = 0;
  let held = copy.screen.screen === "encounter" ? copy.screen.enc.progress.held.symbols.length + copy.screen.enc.progress.held.wilds : 0;
  let certain = true;
  const log: EventLog = {
    enabled: true,
    emit(e) {
      if (e.e === "placed") {
        let s = steps.find((x) => x.step === e.step && x.optional === e.optional);
        if (s === undefined) steps.push((s = { step: e.step, optional: e.optional, adds: 0, after: e.after }));
        s.adds += e.n;
        s.after = e.after;
      } else if (e.e === "stepFilled") filled.push({ step: e.step, optional: e.optional });
      else if (e.e === "hunch") hunch += e.wilds;
      else if (e.e === "floor") floor += e.wilds;
      else if (e.e === "symbolsLost") lost += e.n;
      else if (e.e === "held") held = e.symbols.length + e.wilds;
      else if ((e.e === "cardMoved" && e.from === "unseen") || e.e === "shuffled") certain = false;
    },
    open() {},
    close() {},
    take: () => [],
  };
  const es = encSim({ game, state: copy, log });
  game.rules.caseTrack.endTurnSpend(es, spend, optionalFirst);
  return { steps, filled, hunch, floor, lost, held, closes: es.enc.outcome === "victory", certain };
}
