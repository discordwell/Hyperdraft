// What the end of a build says of the page's first scripts (node/weigh.ts).

import { describe, expect, it } from "vitest";
import { TITLE_KB, folderOf, kbIn, said, titleSaid } from "../node/weigh.ts";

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

// The early page reckons by it how long the title's pictures hold the scripts up (app/early.ts `takes`).
it("weighs a file as it goes over the line, by its address in the page", () => {
  const code = "export const said = 'the same words'; ".repeat(2000);
  const bundle = {
    "assets/page.js": { type: "chunk", code },
    "assets/hero.webp": { type: "asset", source: new Uint8Array(150 * 1024) },
    "assets/sheet.css": { type: "asset", source: "é".repeat(512) },
    // A script of its own (a worker, a frame's page) goes over the line packed as the page's do.
    "assets/table.js": { type: "asset", source: code },
  } as unknown as Parameters<typeof kbIn>[0];
  const kb = kbIn(bundle);
  expect(kb("./assets/hero.webp")).toBe(150);
  expect(kb("assets/sheet.css")).toBe(1);
  expect(kb("./assets/page.js")).toBeGreaterThan(0);
  expect(kb("./assets/page.js")).toBeLessThan(1);
  expect(kb("./assets/table.js")).toBe(kb("./assets/page.js"));
  expect(kb("./assets/elsewhere.webp")).toBe(0);
});

describe("what a title is drawn with", () => {
  it("is told by its parts, and as advice once it is heavy, with its largest pictures", () => {
    expect(titleSaid({ scripts: 700.4, pictures: 120, letters: 0, "the page": 60 }, { "hero.webp": 120 })).toBe("Its title is drawn with 880 KB: scripts 700, pictures 120, the page 60.");
    const pictures = Object.fromEntries([40, 300, 20, 90, 80, 70].map((kb, i) => [`${"abcdef"[i]!}.webp`, kb]));
    const said = titleSaid({ scripts: 700, pictures: 600, letters: 40, "the page": 60 }, pictures);
    expect(said).toBe(`Its title is drawn with 1400 KB: scripts 700, pictures 600, the page 60, letters 40. That is 4.7 s on a line of 300 KB a second; ${TITLE_KB} KB is what a title should keep to. Its largest pictures: b.webp 300, d.webp 90, e.webp 80, f.webp 70, a.webp 40.`);
  });
});
