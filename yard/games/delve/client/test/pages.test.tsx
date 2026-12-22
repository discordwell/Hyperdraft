// The generated sweep of this client's pages (harness/checks/page/sweep.tsx; WHY.md asks 7 and 8), with no code of the
// game's own: every card kind of the pack, drawn in hand, laid or played, and offered. Here, as a unit test, in the
// pack's first place at the narrow size; the gate's page checks read every place at every size
// (`pnpm yard check --check page.says-true --game <id>`).
//
// - Every card renders: no page throws, draws nothing or leaves the card out.
// - The page keeps no copy of an engine rule: each claim it draws (a cost mark, a forecast's words, a word on what stays
//   or leaves; page.ts `Says`) is what the engine's own step does.
//
// The client template's test reads them all in one sweep; Delve!'s is that sweep in parts, each with its own time: five
// kinds a test, and five scripted frames a test, made once in a run of the tests (scripted.ts). In one, it ran past ten
// minutes on a loaded machine (2026-12-22). From yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/pages.test.tsx

import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { script } from "./scripted.ts";

const fives = <T,>(all: readonly T[]): T[][] => Array.from({ length: Math.ceil(all.length / 5) }, (_, i) => all.slice(i * 5, i * 5 + 5));
const KINDS = fives(Object.values(game.content.cards)).map((of) => ({ of: of.map((c) => c.id as string), from: of[0]!.name, to: of.at(-1)!.name }));
const FRAMES = fives(script(null).frames).map((of) => ({ of, from: of[0]!.id, to: of.at(-1)!.id }));

/** The sweep over `kinds`, and over `frames` for the scripted ones; what it found wrong. */
function swept(kinds: readonly string[], frames: ReturnType<typeof client.frames.scripted>): ReturnType<typeof sweep> {
  const out = sweep({ ...client, frames: { ...client.frames, scripted: () => frames } }, game, { kinds });
  expect(out.blind).toBeNull();
  expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`), "no page throws, is blank or leaves the card out").toEqual([]);
  expect(out.says.map((f) => `${atLine(f)}: ${f.message}`), "each claim a page draws is what the step it names does").toEqual([]);
  return out;
}

describe("this client's pages, every card kind", () => {
  it.each(KINDS)("draws $from to $to in hand, laid and offered, and says only what the engine's step does", ({ of }) => {
    const out = swept(of, []);
    expect(out.kinds).toBe(of.length);
    expect(out.pages).toBeGreaterThan(of.length);
    expect(out.claims.read).toBeGreaterThan(0);
  });

  it.each(FRAMES)("says only what the engine's step does on the scripted frames $from to $to", ({ of }) => {
    const one = KINDS[0]!.of.slice(0, 1);
    expect(swept(one, of).pages - swept(one, []).pages).toBeGreaterThan(0);
  });
});
