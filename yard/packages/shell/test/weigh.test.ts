// What the end of a build says of the page's first scripts (node/weigh.ts).

import { describe, expect, it } from "vitest";
import { folderOf, said } from "../node/weigh.ts";

describe("what a page's first scripts weigh", () => {
  const files = new Map([["client/phone", [["hand.tsx", 9.2], ["top.tsx", 4]] as const], ["shell/ui", [["card.tsx", 6]] as const]]);

  it("names every file, and what grew with what is largest there", () => {
    expect(said({ shell: 100, page: 90.4 }, { "client/phone": 30, "shell/ui": 100 }, { "client/phone": 13, "shell/ui": 99, gone: 4 }, files)).toBe(
      ["The page's first 2 scripts are 190 KB: shell 100, page 90. 116 when it was last kept. What grew, and what is largest there (a part nobody needs before the first fight can come behind it: src/app/later.ts):", "  client/phone +17 KB: hand.tsx 9.2, top.tsx 4.0"].join("\n"),
    );
  });

  it("says no more where nothing grew, or where nothing is kept", () => {
    const all = "The page's first 1 scripts are 100 KB: shell 100.";
    expect(said({ shell: 100 }, { "shell/ui": 100 }, { "shell/ui": 98 }, files)).toBe(all);
    expect(said({ shell: 100 }, { "shell/ui": 100 }, null, files)).toBe(all);
  });

  it("knows a source's folder", () => {
    const of = (id: string) => folderOf(id, "/y");
    expect(of("/y/packages/shell/src/ui/card.tsx")).toBe("shell/ui");
    expect(of("/y/packages/core/src/run.ts")).toBe("core");
    expect(of("/y/games/a/client/hand.tsx")).toBe("client");
    expect(of("/y/games/a/client/phone/hand.tsx")).toBe("client/phone");
    expect(of("/y/node_modules/.pnpm/react-dom@19/node_modules/react-dom/index.js")).toBe("react-dom");
    expect(of("/y/node_modules/.pnpm/x/node_modules/@a/b/index.js")).toBe("@a/b");
    expect(of("\0yard-terms")).toBe("other");
  });
});
