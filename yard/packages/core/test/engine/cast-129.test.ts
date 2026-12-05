// Rule 129 for rule 146's cast name chosen from closed cases: which cases you
// closed is a choice, so a case you did not close changes the name only when
// it is the one the roll would have named. Unit: engine (U1). Review finding
// R42's class.

import { describe, it } from "vitest";
import type { CaseId, Sim } from "../../src/index.ts";
import { caseId, seed } from "../../src/ids.ts";
import type { CastRef } from "../../src/content.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { castName } from "../../src/engine/encounter.ts";
import { expectStable, overSeeds } from "../stable-draw.ts";
import { K, runState } from "./harness.ts";

describe("rule 146's cast name under rule 129", () => {
  it("R42: a case not closed changes a name chosen from closed cases only when it is the one drawn", () => {
    const closed = ["k1", "k2", "k3", "k4", "k5"].map(caseId);
    const cast: CastRef = { cast: "fromClosed", choices: closed.map((c) => ({ case: c, name: `name of ${c}` })), fallback: "nobody" };
    const key = rngKeys.cast(encounterKey(K.plain, null), 1);
    overSeeds((n) =>
      expectStable(`seed ${n}`, closed, (gone) => {
        const run = { ...runState(), seed: seed(n), closed: closed.filter((c) => c !== gone) };
        const name = castName({ state: { run, screen: { screen: "board" } } } as unknown as Sim, key, cast);
        return closed.filter((c) => name === `name of ${c}`) as CaseId[];
      }),
    );
  });
});
