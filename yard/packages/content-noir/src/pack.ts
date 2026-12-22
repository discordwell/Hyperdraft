// What one act puts in the game. Each act keeps its own folder (act1/, act2/, act3/), whose index.ts exports one pack;
// acts.ts lists the three and everything else reads that list, so an act's fights, people and leads are added inside its
// folder and nowhere else here. The words the story says between cases are apart already (story/act1.ts to act3.ts).

import type { ActDef, CallerDef, CardDef, CaseDef, EnemyDef, FlagDef, JobId, LeadDef, LeadId, PersonDef, RelicDef } from "@yard/core";
import type { ArtKey, DistrictId, Pt } from "./city/types.ts";
import type { Speaker } from "./story/types.ts";

export type ActPack = {
  readonly act: ActDef;
  readonly enemies: readonly EnemyDef[];
  readonly cases: readonly CaseDef[];
  readonly leads: readonly LeadDef[];
  readonly people: readonly PersonDef[];
  readonly flags: readonly FlagDef[];
  /** By case id, the kinds of lead it can come as (jobs.ts); a case left out comes as none. */
  readonly jobs?: Readonly<Record<string, readonly JobId[]>>;
  /** Who may call at the office, and what comes back of an answer given in this act. */
  readonly callers?: readonly CallerDef[];
  /** Cards that only this act's people give you or put in your hand, never a reward's. */
  readonly cards: readonly CardDef[];
  /** Relics only this act gives. */
  readonly relics: readonly RelicDef[];
  /** Each lead's card on the board: its line, who says it, its own picture and what its corner holds. */
  readonly hooks: {
    readonly says: Readonly<Record<LeadId, string>>;
    readonly by: Readonly<Record<LeadId, Speaker>>;
    readonly pictures: Readonly<Record<LeadId, ArtKey>>;
    readonly corners: Readonly<Record<LeadId, ArtKey>>;
  };
  /** The map: by case id, its district and its pin's spot; by lead id, the bust on its pin, where the lead has one. */
  readonly city: {
    readonly where: Readonly<Record<string, { readonly district: DistrictId; readonly spot: Pt }>>;
    readonly contact: Readonly<Record<string, ArtKey>>;
  };
};
