// One act of a run without the acts before it (one-act.ts): the run is played there by the copy alone, and the save the page
// is given is the shell's own of the very state the copy stands in, with the run's keys kept so that they are chosen once.

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game } from "../packages/core/src/index.ts";
import type { ActionKey, Engine, GameShape } from "../packages/shell/src/engine.ts";
import { makeBot, parseFlags } from "../packages/sim/src/index.ts";
import { removeDir, tempDir } from "../packages/tmp/src/index.ts";
import { keptWalk, saveAfter, stateAfter, through, walk } from "./one-act.ts";
import type { EnginePlayer } from "./player.ts";
import { enginePlayer } from "./player.ts";

const YARD = join(import.meta.dirname, "..");
const load = async <T>(path: string): Promise<T> => (await import(/* @vite-ignore */ join(YARD, path))) as T;
const pack = (await load<{ readonly game: Game }>("harness/scaffold/content/index.ts")).game;
const engine = (await load<{ readonly engine: Engine<GameShape> }>("harness/scaffold/client/engine.tsx")).engine;
const spec = parseFlags(["--skill", "greedy", "--game", "stub"]).spec;
const player = (): EnginePlayer<GameShape> => enginePlayer(engine, pack, makeBot(pack, spec));
/** A player nobody may ask: the keys are all known. */
const asleep = (): EnginePlayer<GameShape> => ({ ...player(), next: () => { throw new Error("the player was asked"); } });
const setup = { seed: 1, difficulty: "regular" } as const;
const last = pack.content.acts.length;

describe("a run played up to an act by the copy alone", () => {
  const w = walk(engine, player(), setup, last);

  it("goes through the act it was asked for or ends, and says where its acts begin", () => {
    expect(w.result !== null || through(w, last)).toBe(true);
    expect(w.acts[1]).toBe(0);
    for (const at of Object.values(w.acts)) expect(at).toBeLessThanOrEqual(w.keys.length);
  });

  it("plays known keys again without its player, and goes on with the player where the rules refuse one", () => {
    expect(walk(engine, asleep(), setup, last, { had: w.keys })).toEqual(w);
    const other = [...w.keys.slice(0, 5), "no such key" as ActionKey, ...w.keys.slice(5)];
    expect(walk(engine, player(), setup, last, { had: other }).keys.slice(0, 5)).toEqual(w.keys.slice(0, 5));
    expect(() => walk(engine, asleep(), setup, last, { had: other })).toThrow("the player was asked");
  });

  it("keeps a run's keys as it goes, so that a second play asks nobody", () => {
    const dir = tempDir("yard-one-act-");
    try {
      expect(keptWalk(dir, engine, player(), setup, last)).toEqual(w);
      expect(readdirSync(dir)).toHaveLength(1);
      expect(keptWalk(dir, engine, asleep(), setup, last)).toEqual(w);
    } finally {
      removeDir(dir);
    }
  });

  it("is saved for the page as the shell saves it, in the state the copy stands in", async () => {
    const n = Math.floor(w.keys.length / 2);
    const { key, slot } = await saveAfter({ id: "stub", ns: "stub", engine }, w, n);
    expect(key).toBe("yard.stub.save");
    const saved = JSON.parse(slot) as { readonly game: string; readonly state: unknown; readonly rec: unknown };
    expect(saved.game).toBe("stub");
    expect(saved.state).toEqual(JSON.parse(JSON.stringify(stateAfter(engine, w, n))));
    expect(saved.rec).toBeNull();
  });

  it("begins in a state laid by hand as well, and saves it before its first step", async () => {
    const start = stateAfter(engine, w, 6);
    const on = walk(engine, asleep(), { ...setup, start }, last, { had: w.keys.slice(6) });
    expect(on.keys).toEqual(w.keys.slice(6));
    expect(on.result).toBe(w.result);
    const { slot } = await saveAfter({ id: "stub", ns: "stub", engine }, on, 0);
    expect((JSON.parse(slot) as { readonly state: unknown }).state).toEqual(JSON.parse(JSON.stringify(start)));
  });
});
