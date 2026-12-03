// What a player sees (bible part 3 section 2, `observe`; section 4 Tier 2: the
// screen, the legal actions, and computed consequences). Bots and model
// players see only this, never GameState. Plain JSON; protocol renders it as
// text. Unit: protocol (U7).

import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, FlagId, LeadId, RelicId, StepKey } from "./ids.ts";
import type { ActNo, CardType, Difficulty } from "./content.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import type { Statuses } from "./statuses.ts";
import type { LegalAction } from "./actions.ts";
import type { Game } from "./rules.ts";
import type { GameState } from "./state.ts";
import { notImplemented } from "./todo.ts";

export type CardView = {
  readonly uid: CardUid;
  readonly card: CardId;
  readonly name: string;
  readonly type: CardType;
  /** Null for Junk. */
  readonly cost: number | null;
  /** After symbolIsWild statics, as the case will read them. */
  readonly symbols: readonly CardSymbol[];
  readonly upgraded: boolean;
  /** Rendered with combat numbers when in an encounter. */
  readonly text: string;
};

export type HandCardView = CardView & { readonly paired: boolean; readonly playable: boolean };

export type IntentView = {
  readonly action: ActionId;
  readonly name: string;
  /** "Bite 2"; numbers include current statuses (rule 47). */
  readonly text: string;
  readonly hesitate: boolean;
  /** For an attack: damage per hit after statuses, before Block, and hits. */
  readonly attack: { readonly perHit: number; readonly hits: number } | null;
};

export type EnemyView = {
  readonly uid: EnemyUid;
  readonly enemy: EnemyId;
  readonly name: string;
  readonly cast: string | null;
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly intent: IntentView | null;
};

export type StepView = {
  readonly key: StepKey;
  readonly name: string;
  /** "2 of lens or book". */
  readonly text: string;
  readonly placed: number;
  /** The symbol goal's count, or null for a step without one. */
  readonly size: number | null;
  readonly survived: number;
  readonly filled: boolean;
  readonly current: boolean;
};

export type EncounterView = {
  readonly view: "encounter";
  readonly case: { readonly id: CaseId; readonly name: string };
  readonly turn: number;
  readonly heatTurn: number;
  readonly energy: number;
  readonly drunk: number;
  readonly spendLimit: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly hand: readonly HandCardView[];
  /** Rule 85: always visible. */
  readonly window: readonly CardView[];
  readonly unseenCount: number;
  readonly discard: readonly CardView[];
  readonly exhausted: readonly CardView[];
  readonly habits: readonly CardView[];
  readonly enemies: readonly EnemyView[];
  readonly scene: { readonly name: string; readonly intent: IntentView | null };
  readonly steps: readonly StepView[];
  readonly optional: StepView | null;
  readonly meter: { readonly name: string; readonly filled: number; readonly size: number } | null;
  readonly pending: { readonly choice: "scryPlace"; readonly card: CardView; readonly remaining: number } | null;
  /** Computed consequence: total incoming from shown intents next enemy turn, and what gets past current Block. */
  readonly incoming: { readonly total: number; readonly afterBlock: number };
};

export type LeadView = {
  readonly lead: LeadId;
  readonly title: string;
  readonly text: string;
  readonly hints: readonly Sym[];
  readonly routes: readonly string[];
  readonly lastDay: number;
  readonly reward: string;
  readonly cold: string;
  readonly redPencil: boolean;
  readonly soured: boolean;
};

export type BoardView = {
  readonly view: "board";
  readonly leads: readonly LeadView[];
  readonly offDutyLeft: number;
};

export type RewardView = {
  readonly view: "reward";
  readonly choice:
    | { readonly choice: "card"; readonly options: readonly (CardView & { readonly offer: true })[] }
    | { readonly choice: "bossRelic"; readonly options: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[] };
};

export type FenceView = {
  readonly view: "fence";
  readonly cards: readonly { readonly card: CardView; readonly price: number; readonly sold: boolean }[];
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string; readonly price: number; readonly sold: boolean }[];
  readonly removalPrice: number;
  readonly removalUsed: boolean;
};

export type StudyView = { readonly view: "study"; readonly left: number };
export type OverView = { readonly view: "over"; readonly result: "won" | "lost" };

export type ScreenView = EncounterView | BoardView | RewardView | FenceView | StudyView | OverView;

export type RunView = {
  readonly act: ActNo;
  readonly day: number;
  readonly difficulty: Difficulty;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[];
  readonly deck: readonly CardView[];
  readonly flags: readonly FlagId[];
};

export type Observation = {
  readonly run: RunView;
  readonly screen: ScreenView;
  readonly legal: readonly LegalAction[];
};

export function observe(game: Game, state: GameState): Observation {
  return notImplemented("observe");
}
