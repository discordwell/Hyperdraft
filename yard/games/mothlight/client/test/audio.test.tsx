// What a run of the game sounds like, by its rules: every sound asked for is one the table has, a long turn climbs, the
// lantern's sounds follow the lantern, and what a fight says in notes sits over its keeper's music.

import { wickOf } from "../../mechanics/wick.ts";
import { describe, expect, it, vi } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { ActionKey, Beat } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { biteOf } from "../audio/bites.ts";
import { climb } from "../audio/light.ts";
import { hz } from "../audio/kit.ts";
import { plainBob } from "../audio/music.ts";
import { SCORES } from "../audio/tune.ts";
import { GOING, voiceOf } from "../audio/voices.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { fight as table, withEnergy } from "../../test/table.ts";
import type { Rise, Trait } from "../../mechanics/foes.ts";
import client from "../index.tsx";

type Heard = Extract<Beat, { readonly beat: "sound" }> & { readonly at: number };
type Step = { readonly key: string; readonly from: GameState; readonly to: GameState; readonly heard: readonly Heard[]; /** When the last page comes, ms into the step. */ readonly over: number | null };

const engine = client.engine;
const audio = client.audio!;
if (!playable(audio)) throw new Error("mothlight has no sound");

function act(from: GameState, key: string): Step | null {
  const r = engine.step(from, key as ActionKey);
  if (!r.ok) return null;
  const before = engine.observe(from);
  const obs = engine.observe(r.state);
  const laid = layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return { key, from, to: r.state, over: laid.cues.find((c) => c.cue.t === "event" && c.cue.event.e === "runEnded")?.at ?? null, heard: laid.cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [{ ...b, at: c.at + (b.after ?? 0) }] : []))) };
}

/** A run played by a dawdling hand from a seed, up to `most` actions, its hero kept on his feet where `held`. */
function walk(seed: number, most: number, held: boolean): Step[] {
  let state = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  let x = seed;
  const steps: Step[] = [];
  while (steps.length < most) {
    if (held) {
      state = structuredClone(state);
      state.run.hp = state.run.maxHp;
    }
    const legal = engine.legal(engine.observe(state));
    if (legal.length === 0) break;
    const plays = legal.filter((l) => l.action.t === "play");
    const from = plays.length > 0 ? plays : legal;
    x = (x * 1103515245 + 12345) % 2147483648;
    const s = act(state, from[Math.floor((x / 2147483648) * from.length)]!.key);
    if (s === null) break;
    steps.push(s);
    state = s.to;
  }
  return steps;
}
const steps = [walk(5, 2500, true), walk(2, 400, false)].flat();
/** The blow that fells each keeper, for good or to come back as something else, whether or not a walk gets that far. */
const felled = Object.values(game.content.cases).filter((c) => c.tier === "boss").map((c) => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 12 }, () => ({ card: cardKey("wake"), upgraded: false })) });
  state.run.act = c.act as ActNo;
  startEncounter({ game, state, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  if (state.screen.screen === "encounter") for (const e of state.screen.enc.enemies) e.hp = 1;
  return act(state, engine.legal(engine.observe(state)).find((l) => l.action.t === "play")!.key)!;
});
const sounds = (s: Step) => s.heard.map((h) => h.sound);
const nameOf = new Map<unknown, string>(Object.entries(audio.sounds).map(([id, x]) => [x, id]));
/** When a page at Normal or at Fast starts the sounds of a step that `want` names, ms after the first of them, in order. `frame`: how long each of its frames takes, ms. */
async function apart(s: Step, speed: "normal" | "fast", want: (sound: string) => boolean, frame = 20): Promise<readonly number[]> {
  const [world, clock] = [new RecordingWorld(), new ManualClock()];
  const store = new Store({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed });
  store.loadFixture(structuredClone(s.from));
  store.settleNow();
  let press = (): void => undefined;
  installAudio(store, world, (fn) => ((press = fn), () => undefined));
  press();
  expect(store.press(s.key as ActionKey)).toBeNull();
  for (let t = 0; t < 30_000 && store.getSnapshot().shell.busy; t += frame) {
    clock.advance(frame);
    for (let i = 0; i < 20; i++) await Promise.resolve();
    world.now += frame / 1000;
  }
  const at = world.started.flatMap((x) => (x.heard && x.drawn !== null && "sound" in x.drawn && want(nameOf.get(x.drawn.sound) ?? "") ? [1000 * x.at] : [])).sort((a, b) => a - b);
  return at.map((x) => Math.round(x - at[0]!));
}
const NOTES: Readonly<Record<string, number>> = { "note.low": hz("F4"), "note.mid": hz("D5"), "note.high": hz("C6") };
/** How many semitones over C a note is struck, or null for a sound that is no note. */
const pitchClass = (h: { readonly sound: string; readonly rate?: number }): number | null => (NOTES[h.sound] === undefined ? null : Math.round(12 * Math.log2((NOTES[h.sound]! * (h.rate ?? 1)) / hz("C4"))) % 12);
const fight = (g: GameState) => {
  const o = engine.observe(g);
  return o.screen.view === "encounter" ? o.screen : null;
};

describe("the foes' voices", () => {
  // Regression (the cue log of a slow page, 2026-12-22): of three eels brought in one frame two were heard.
  it("each of several that come in together is heard, though one frame brings them all", () => {
    const came = felled.map((s) => s.heard.filter((h) => h.sound.startsWith("voice.") && h.gain === -2));
    expect(came.map((c) => c.length)).toContain(3);
    for (const c of came) expect(new Set(c.map((h) => `${h.sound} ${h.after}`)).size).toBe(c.length);
  });
});

describe("what is laid behind another sound", () => {
  // Regression (2026-12-23): at Fast each came in half its time. The first note of the wick's figure fell before the last of
  // the two that `wick.catch` has in it, and of three eels that one slow frame brought two were heard, the shell playing a
  // sound once in 40 ms.
  it("keeps its distance at Fast, where no sound plays quicker", async () => {
    // A fight won on 1 energy, the lantern lit before it: the wick catches, and there is a note for each light.
    const last = withEnergy(table(["beam", "fold", "fold", "fold"], { room: "1_steps", hp: 1, lit: 2 }), 2), lit = act(last, engine.legal(engine.observe(last)).find((l) => l.key.startsWith("play:1:"))!.key)!;
    const figure = (sound: string): boolean => sound === "wick.catch" || sound === "note.high";
    expect((await apart(lit, "fast", figure)).slice(0, 3)).toEqual([0, 290, 405]);
    const voices = (s: Step) => s.heard.filter((h) => h.sound.startsWith("voice.") && h.gain === -2);
    const eels = felled.find((s) => voices(s).length === 3)!;
    expect(await apart(eels, "fast", (x) => x === voices(eels)[0]!.sound, 2000)).toEqual([0, 45, 90]);
  });
});
