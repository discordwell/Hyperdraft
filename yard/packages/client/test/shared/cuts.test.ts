// Into which built file each module goes (scripts/cuts.ts): a new build costs a returning player only the files that changed.

import { describe, expect, it } from "vitest";
import { cut } from "../../scripts/cuts.ts";

const yard = "/x/yard/packages";
const asks = (of: Record<string, readonly string[]>) => new Map(Object.entries(of).map(([id, to]) => [`${yard}/${id}`, to.map((t) => (t.startsWith("/") ? t : `${yard}/${t}`))]));
const REACT = "/x/yard/node_modules/react/index.js";

const page = {
  "client/src/main.tsx": ["client/src/run/TitlePage.tsx", REACT],
  "client/src/run/TitlePage.tsx": [REACT],
  "client/src/game.tsx": ["content-noir/src/index.ts", "client/src/shared/ui/Pile.tsx", "client/src/run/TitlePage.tsx"],
  "content-noir/src/index.ts": ["content-noir/src/cards/act1.ts", "content-noir/src/act2/cases.ts", "content-noir/src/act1/cases.ts"],
  "content-noir/src/cards/act1.ts": ["core/src/content.ts"],
  "content-noir/src/act1/cases.ts": ["content-noir/src/act2/shared.ts", "core/src/content.ts"],
  "content-noir/src/act2/cases.ts": ["content-noir/src/act2/shared.ts"],
  "content-noir/src/act2/shared.ts": [],
  "core/src/content.ts": [],
  "client/src/shared/ui/Pile.tsx": [REACT],
  "client/src/run/between.ts": ["client/src/run/Shop.tsx"],
  "client/src/run/Shop.tsx": ["client/src/shared/ui/Pile.tsx"],
};
const files = cut(new Map([...asks(page), [REACT, []]]));
const fileOf = (id: string) => files.get(id.startsWith("/") ? id : `${yard}/${id}`);

describe("the page's files", () => {
  it("keep a library, the rules, the cards and each act apart", () => {
    expect(fileOf(REACT)).toBe("react");
    expect(fileOf("core/src/content.ts")).toBe("rules");
    expect(fileOf("content-noir/src/cards/act1.ts")).toBe("cards");
    expect(fileOf("content-noir/src/act2/cases.ts")).toBe("act2");
  });

  it("never ask for each other: a module goes down into the lowest that asks for it", () => {
    expect(fileOf("content-noir/src/act2/shared.ts")).toBe("act1");
    const between = [...asks(page)].flatMap(([id, to]) => to.map((t) => [files.get(id), files.get(t)] as const)).filter(([a, b]) => a !== undefined && b !== undefined && a !== b);
    expect(between.filter(([a, b]) => between.some(([c, d]) => a === d && b === c))).toEqual([]);
  });

  it("leave what a player comes to after the first scene to scripts of its own, and each part its first module", () => {
    expect(fileOf("client/src/run/Shop.tsx")).toBeUndefined();
    expect(fileOf("client/src/main.tsx")).toBeUndefined();
    expect(fileOf("client/src/game.tsx")).toBeUndefined();
    expect(fileOf("client/src/run/TitlePage.tsx")).toBe("front");
  });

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
