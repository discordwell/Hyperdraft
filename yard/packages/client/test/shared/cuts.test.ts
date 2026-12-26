// Into which built file each module goes (scripts/cuts.ts): a new build costs a returning player only the files that changed.

import { describe, expect, it } from "vitest";
import { cut } from "../../scripts/cuts.ts";

const yard = "/x/yard/packages";
const asks = (of: Record<string, readonly string[]>) => new Map(Object.entries(of).map(([id, to]) => [`${yard}/${id}`, to.map((t) => (t.startsWith("/") ? t : `${yard}/${t}`))]));

describe("the page's files", () => {

  // Regression (a first visit on a line of 130 KB a second, 2026-12-24): the act's card lay in the fight's file, so the
  // opening's first words waited in the dark for the fight and the 3D library, 320 KB.
  it("the opening asks for no file of the fight under it", () => {
    const told = cut(asks({
      "client/src/run/hub/Prologue.tsx": ["client/src/run/ActCard.tsx", "client/src/run/hub/parts.tsx"],
      "client/src/run/hub/parts.tsx": ["client/src/shared/ui/Button.tsx"],
      "client/src/encounter/fight.ts": ["client/src/run/ActCard.tsx", "client/src/encounter/Hand.tsx"],
      "client/src/encounter/Hand.tsx": ["client/src/shared/ui/Button.tsx"],
      "client/src/run/ActCard.tsx": [],
      "client/src/shared/ui/Button.tsx": [],
    }));
    const of = (id: string) => told.get(`${yard}/client/src/${id}`);
    expect([of("run/ActCard.tsx"), of("shared/ui/Button.tsx"), of("encounter/Hand.tsx")]).toEqual(["opening", "opening", "hand"]);
  });

  // Regression (WIKI pressed on the title on a line of 75 KB a second, 2026-12-25): for one small function in each it waited for
  // the fight's file, the figures' and the 3D library, 300 KB.
  it("the wiki asks for no file of the fight or the title's picture", () => {
    const told = cut(asks({
      "client/src/stage/title.tsx": ["shell/src/app/held.ts", "client/src/stage/body.ts"],
      "client/src/encounter/fight.ts": ["wiki/src/meant.ts", "shell/src/app/held.ts", "client/src/stage/body.ts"],
      "client/src/shared/wiki/Frame.tsx": ["shell/src/app/held.ts", "wiki/src/meant.ts"],
      "client/src/stage/body.ts": [],
      "shell/src/app/held.ts": [],
      "wiki/src/meant.ts": [],
    }));
    expect(["shell/src/app/held.ts", "wiki/src/meant.ts", "client/src/stage/body.ts"].map((id) => told.get(`${yard}/${id}`))).toEqual(["lent", "lent", "figures"]);
  });
});
