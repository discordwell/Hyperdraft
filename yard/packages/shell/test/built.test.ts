// What the build makes of a game's client: bugs of the build that a player met (bin/build.ts, node/).

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import type { Manifest } from "../../core/node/manifest.ts";
import { parseManifest, readManifest } from "../../core/node/manifest.ts";
import { testDir } from "../../tmp/src/test.ts";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../wiki/src/registry.ts";
import { buildOwnWiki, makingBeside, putInPlace } from "../bin/build.ts";
import { canBeLate } from "../node/checks.ts";
import { loadClientPart, shellGameIds } from "../node/load.ts";
import { yardTerms } from "../node/terms.ts";

const file = (path: string, text: string): string => (mkdirSync(join(path, ".."), { recursive: true }), writeFileSync(path, text), path);

// 2026-12-22: two builds shared a folder, and a page stood without some of its files.
it("a page stands whole in place of the one before it, and what a build that died left goes", () => {
  const root = testDir("making-"), dist = join(root, "dist/toy"), page = join(dist, "index.html");
  file(page, "old");
  file(join(dist, "gone.js"), "");
  file(join(root, "dist/.making-toy-999999999/index.html"), "a build that died");
  const making = makingBeside(dist);
  file(join(making, "index.html"), "new");
  expect(readFileSync(page, "utf8")).toBe("old");
  putInPlace(making, dist);
  expect([readFileSync(page, "utf8"), existsSync(join(dist, "gone.js")), readdirSync(join(root, "dist"))]).toEqual(["new", false, ["toy"]]);
});

// 2026-12-22: a game's wiki opened blank, built as for its maker's own machine.
it("a game's own wiki is built for players, whatever the build around it runs as", () => {
  const root = testDir("own-wiki-");
  const toy = parseManifest({ id: "toy", title: "Toy", pack: { module: "yard/games/toy/content/index.ts", export: "game" }, client: "yard/games/toy/client/index.ts" }, "toy", "yard/games/toy/game.json", root, () => true);
  file(join(root, "yard/games/toy/wiki/build.ts"), 'import { mkdirSync, writeFileSync } from "node:fs";\nconst out = process.argv[3]!;\nmkdirSync(out, { recursive: true });\nwriteFileSync(`${out}/index.html`, String(process.env.NODE_ENV));\n');
  vi.stubEnv("NODE_ENV", "development");
  expect(readFileSync(buildOwnWiki(toy, join(root, "dist"))!, "utf8")).toBe("production");
});

// 2026-12-24: a game was built without its title before the script, as a module it named has a style sheet as text.
it("a module of a client that takes a style sheet as text is read", { timeout: 60_000 }, async () => {
  const root = testDir("yard-load-");
  file(join(root, "frame.css"), ".frame { margin: 0; }");
  const at = file(join(root, "frame.ts"), 'import "./frame.css";\nimport css from "./frame.css?inline";\nexport const page = `<style>${css}</style>`;\n');
  const { part } = await loadClientPart<{ readonly page: string }>({ id: "a", title: "A", root, pack: { module: "content/index.ts" } } as unknown as Manifest, at);
  expect(part.page).toBe("<style>.frame { margin: 0; }</style>");
});

// 2026-12-22: what only the wiki says and what only a page under test reads were tens of KB of the script a player waits for,
// on a line that brings 60 to 90 KB a second.
it("a player waits for no words of the wiki's pages, and for nothing only a test reads", async () => {
  const mud = { id: "mud", name: "Mud", kind: "status" as const, forms: ["Mud", "Muddy"], short: "Slows the next step.", page: ["Each step wears off one Mud."], rules: ["mud.wear"], makes: [{ kind: "card" as const, id: "ditch" }], reads: [] };
  const terms: GameTerms = { game: "tiny", names: ["Mud Pie"], terms: [mud], questions: { "t:mud": [{ id: "clears", q: "What clears Mud?", a: "Rain does." }] }, asks: { "t:mud": ["slowed"] } };
  const p = yardTerms("/game/wiki/terms.ts", () => Promise.resolve({ file: "/game/wiki/terms.ts", exports: ["terms"], terms })) as unknown as { resolveId(id: string, by: string): string; load(id: string): Promise<string> };
  const code = await p.load(p.resolveId("../wiki/terms.ts", "/game/client/index.tsx"));
  const marks = (t: GameTerms) => findTerms(compileTerms(t, "Tiny"), "Muddy boots, a Mud Pie and Mud.").map((h) => [h.start, h.end, h.term.name, h.term.short]);
  expect(marks(JSON.parse(/^export const terms = (.*);$/m.exec(code)![1]!) as GameTerms)).toEqual(marks(terms));
  for (const said of ["Each step wears off", "What clears Mud", "slowed", "ditch", "mud.wear"]) expect(code).not.toContain(said);
  const clients = shellGameIds().map((id) => ({ id, text: readFileSync(join(readManifest(id).root, readManifest(id).client!), "utf8") })).filter(({ text }) => /from "\.\/facts\.tsx"/.test(text));
  expect(clients.length).toBeGreaterThan(5);
  expect(clients.filter(({ text }) => !canBeLate(text)).map(({ id }) => id)).toEqual([]);
});
