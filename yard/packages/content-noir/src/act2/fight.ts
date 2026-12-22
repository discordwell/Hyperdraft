// One new Act 2 fight, whole, in one file (fights/): who is in it, the case, how its lead reads on the board, where it
// stands on the map, and what is said as it closes. index.ts and act.ts put every fight of fights/index.ts in the game.

import type { CardDef, CaseDef, EnemyDef, FlagDef, LeadDef, PersonDef, RelicDef } from "@yard/core";
import type { ArtKey, DistrictId, Pt } from "../city/types.ts";
import type { CaseStory, LeadStory, Speaker } from "../story/types.ts";

export type FightLead = {
  readonly def: LeadDef;
  /** The act may open on it (ActDef `opensOn`): two of them are on its first board, and drawn on no other. */
  readonly opens?: true;
  /** The one line on its card, and whose face says it. */
  readonly says: string;
  readonly by: Speaker;
  /** The bust on its pin on the map, where the lead has one. */
  readonly pin?: ArtKey;
  /** Its card's own picture, in place of its case's room. */
  readonly picture?: ArtKey;
  readonly story: Omit<LeadStory, "lead">;
};

export type Fight = {
  readonly kase: CaseDef;
  readonly enemies?: readonly EnemyDef[];
  readonly people?: readonly PersonDef[];
  readonly flags?: readonly FlagDef[];
  readonly cards?: readonly CardDef[];
  readonly relics?: readonly RelicDef[];
  /** The leads that bring it; a boss's or a late case has none. */
  readonly leads: readonly FightLead[];
  readonly spot: { readonly district: DistrictId; readonly spot: Pt };
  readonly story: Omit<CaseStory, "case">;
};
