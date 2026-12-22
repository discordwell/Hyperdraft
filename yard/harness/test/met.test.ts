// What `pnpm yard met` says of a made-up game of four lines (harness/met/): the shell's fixture game, whose fight says one
// of them always, whose reward says one by chance and one for a hero who never comes, and which has one nobody asks for.

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { playRuns } from "../met/plays.ts";
import { adviceOf, fatesOf } from "../met/report.ts";
import { writtenIn } from "../met/unused.ts";

const FIXTURE = join(import.meta.dirname, "../../packages/shell/test/fixture/game.tsx");

const FILES: Readonly<Record<string, string>> = {
  "story/said.ts": `export const SAID = {
  always: "Mind the step as you go in.",
  chance: "She has left by the other door.",
  never: "Nobody asks for this one.",
  far: "He has come through without a scratch.",
};
`,
  "rules/game.ts": "export const game = { content: {} };\n",
  "client/index.tsx": `import { SAID } from "../story/said.ts";
import { tiny } from ${JSON.stringify(FIXTURE)};
const { fight: Fight, reward: Reward } = tiny.views;
export default {
  ...tiny,
  id: "made",
  views: {
    ...tiny.views,
    fight: (p) => <section><p>{SAID.always}</p><Fight {...p} /></section>,
    reward: (p) => <section><p>{p.model.obs.hp % 4 === 0 ? SAID.chance : ""}</p><p>{p.model.obs.hp > 900 ? SAID.far : ""}</p><Reward {...p} /></section>,
  },
};
`,
};

it("tells a line nobody asks for from one no run met, one met by chance and one always there", async () => {
  const root = mkdtempSync(join(tmpdir(), "met-"));
  for (const [file, text] of Object.entries(FILES)) {
    const at = join(root, "yard/games/made", file);
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  }
  const m: Manifest = { id: "made", title: "Made", root, rules: "own", pack: { module: "yard/games/made/rules/game.ts", export: "game" }, client: "yard/games/made/client/index.tsx" };
  const w = await writtenIn(m);
  expect(w.unused.map((l) => l.key)).toEqual(["SAID.never"]);
  expect(adviceOf(m.id, w)).toBe("1 of 4 written lines is used by no code: pnpm yard met --game made");

  const p = await playRuns({ manifest: m, texts: w.lines.map((l) => l.text), pictures: [], runs: 40, workers: 1, seconds: 40 });
  expect(p.runs.map((r) => r.why).filter((x) => x !== null)).toEqual([]);
  const told = Object.fromEntries(fatesOf(w, p).map((t) => [t.line.key.slice("SAID.".length), t]));
  expect(told["never"]!.fate).toBe("unused");
  expect(told["far"]!.fate).toBe("no run");
  expect(told["always"]).toMatchObject({ fate: "met", runs: told["always"]!.of });
  expect(told["chance"]!.fate).toBe("met");
  expect(told["chance"]!.runs).toBeLessThan(told["chance"]!.of);
});
