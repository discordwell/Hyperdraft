// The player that plays a game whole in the page (player.ts), on the template's client and on the bench's, whose fight is its own.

import { join } from "node:path";
import { expect, it } from "vitest";
import type { Game } from "../packages/core/src/index.ts";
import type { ActionKey, Engine, GameShape } from "../packages/shell/src/engine.ts";
import { makeBot, parseFlags } from "../packages/sim/src/index.ts";
import { enginePlayer, playOut } from "./player.ts";

// By paths this project's types do not follow: a client's engine is typed against React's.
const load = async <T>(path: string): Promise<T> => (await import(/* @vite-ignore */ join(import.meta.dirname, "..", path))) as T;
const pack = (await load<{ readonly game: Game }>("harness/scaffold/content/index.ts")).game;
const [template, bench] = await Promise.all(["harness/scaffold/client/engine.tsx", "packages/shell/test/bench/engine.tsx"].map(async (f) => (await load<{ readonly engine: Engine<GameShape> }>(f)).engine)) as [Engine<GameShape>, Engine<GameShape>];
const play = (e: Engine<GameShape>) => playOut(e, enginePlayer(e, pack, makeBot(pack, parseFlags(["--skill", "expert", "--game", "stub"]).spec)), e.newRun({ seed: 1, difficulty: "regular", variant: null }, e.profiles.fresh));

it("a run is played to its end in the last act, also where the fight is the game's own", () => {
  for (const e of [template, bench]) expect(play(e)).toMatchObject({ result: expect.stringMatching(/won|lost/), act: pack.content.acts.length });
});

it("what the engine takes and does not list is played, and an engine whose words are not its pack's is refused by name", () => {
  expect(play({ ...template, legal: (o) => template.legal(o).filter((l) => !l.key.startsWith("play:")) }).result).not.toBeNull();
  expect(() => play({ ...template, legal: (o) => template.legal(o).map((l) => ({ ...l, key: `x:${l.key}` as ActionKey })), step: (s, k) => template.step(s, k.slice(2) as ActionKey) })).toThrow(/an engine whose keys are not its pack's/);
});
