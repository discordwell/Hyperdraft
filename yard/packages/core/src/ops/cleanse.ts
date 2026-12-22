// The `cleanse` operation (Walk It Off). Unit: operations and text.
// Execute: every harmful status on you goes to 0; your Grit stays.
// Text: lose your Exposed, Shaken and Bleeding

import type { OpModule } from "../rules.ts";
import type { StatusStacks } from "../statuses.ts";
import { changeStacks } from "../engine/statuses.ts";
import { harmfulStatuses } from "../statuses.ts";
import { andList } from "../text/grammar.ts";

export const cleanse: OpModule<"cleanse"> = {
  execute(_op, _ctx, es) {
    const has: StatusStacks = es.enc.player.statuses;
    for (const d of harmfulStatuses(es.game)) changeStacks(es, { unit: "player" }, d.id, -(has[d.id] ?? 0));
  },
  text(_op, tc) {
    return `lose your ${andList(harmfulStatuses(tc.game).map((d) => d.name))}`;
  },
};
