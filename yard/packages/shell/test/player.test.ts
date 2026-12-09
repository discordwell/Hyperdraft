// The whole-game test's player (node/player.ts): the sim's expert plays a shell game's engine through its pack. On the
// client template's engine, whose keys are the pack's, and on the bench's, whose fight is its own (place, lift, FIRE)
// and which names its bridge, it plays a run to its end in the last act with every key the engine offers. An engine
// whose keys are not its pack's and that names no bridge is refused by name, never played with keys it does not take.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game } from "../../core/src/index.ts";
import { makeBot, parseFlags } from "../../sim/src/index.ts";
import type { ActionKey, Engine, GameShape } from "../src/engine.ts";
import { enginePlayer, playOut } from "../node/player.ts";

const YARD = join(import.meta.dirname, "../../..");
// Loaded by paths the shell's own TypeScript project does not follow (template.test.ts says why).
const load = async <T>(path: string): Promise<T> => (await import(/* @vite-ignore */ join(YARD, path))) as T;
const pack = (await load<{ readonly game: Game }>("harness/scaffold/content/index.ts")).game;
const template = (await load<{ readonly engine: Engine<GameShape> }>("harness/scaffold/client/engine.tsx")).engine;
const bench = (await load<{ readonly engine: Engine<GameShape> }>("packages/shell/test/bench/engine.tsx")).engine;
const spec = parseFlags(["--skill", "expert", "--game", "stub"]).spec;
const player = (e: Engine<GameShape>) => enginePlayer(e, pack, makeBot(pack, spec));
const start = (e: Engine<GameShape>, seed: number, difficulty: "regular" | "hard") => e.newRun({ seed, difficulty, variant: null }, e.profiles.fresh);

describe("the whole-game test's player", () => {
  for (const [name, e] of [["the template", template], ["the bench", bench]] as const)
    for (const difficulty of ["regular", "hard"] as const)
      it(`plays ${name}'s engine to an ending in the last act on ${difficulty}`, () => {
        const p = playOut(e, player(e), start(e, 1, difficulty));
        expect(p.result).not.toBeNull();
        expect(p.act).toBe(pack.content.acts.length);
      });

  it("makes a bench turn by placing the cards the pack plays and firing", () => {
    const p = player(bench);
    let s = start(bench, 1, "regular");
    // Past the run layer to the first fight: the first keys that place a card.
    for (let i = 0; i < 40; i++) {
      const keys = p.next(s);
      if (keys.some((k) => k.startsWith("place:"))) {
        expect(keys.at(-1)).toBe("fire");
        expect(keys.slice(0, -1).every((k) => k.startsWith("place:"))).toBe(true);
        return;
      }
      for (const k of keys) {
        const r = bench.step(s, k);
        if (!r.ok) throw new Error(r.reason);
        s = r.state;
      }
    }
    throw new Error("no fight's turn in 40 decisions");
  });

  it("refuses an engine whose keys are not its pack's and that names no bridge", () => {
    const renamed: Engine<GameShape> = { ...template, legal: (o) => template.legal(o).map((l) => ({ ...l, key: `x:${l.key}` as ActionKey })), step: (s, k) => template.step(s, k.slice(2) as ActionKey) };
    expect(() => playOut(renamed, player(renamed), start(renamed, 1, "regular"))).toThrow(/does not offer: an engine whose keys are not its pack's/);
  });
});
