// What a run of the game sounds like, by its rules: every sound asked for is one the table has, a turn of many plays
// climbs, and the lantern's sounds follow the lantern.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { climb } from "../audio/light.ts";
import { hz } from "../audio/kit.ts";
import { plainBob } from "../audio/music.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

type Heard = Extract<Beat, { readonly beat: "sound" }> & { readonly at: number };
type Step = { readonly key: string; readonly from: GameState; readonly to: GameState; readonly heard: readonly Heard[] };

const engine = client.engine;
const audio = client.audio!;
if (!playable(audio)) throw new Error("mothlight has no sound");

function act(from: GameState, key: string): Step | null {
  const r = engine.step(from, key as ActionKey);
  if (!r.ok) return null;
  const before = engine.observe(from);
  const obs = engine.observe(r.state);
  const laid = layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return { key, from, to: r.state, heard: laid.cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [{ ...b, at: c.at + (b.after ?? 0) }] : []))) };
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
const steps = [walk(12, 2500, true), walk(2, 400, false)].flat();
const sounds = (s: Step) => s.heard.map((h) => h.sound);
const fight = (g: GameState) => {
  const o = engine.observe(g);
  return o.screen.view === "encounter" ? o.screen : null;
};

describe("a run's sounds", () => {
  it("are all in the table, and none is played so fast or slow that it is another sound", () => {
    const asked = steps.flatMap((s) => s.heard);
    expect(new Set(asked.map((h) => h.sound)).size).toBeGreaterThan(40);
    expect(asked.filter((h) => !(h.sound in audio.sounds) || (h.rate ?? 1) < 0.5 || (h.rate ?? 1) > 2)).toEqual([]);
  });

  it("the wick is heard to catch at each play that leaves exactly one energy, and at no other", () => {
    let caught = 0;
    for (const s of steps) {
      const [before, after] = [fight(s.from), fight(s.to)];
      if (before === null || after === null || !s.key.startsWith("play:") || before.turn !== after.turn) continue;
      const catches = before.energy !== 1 && after.energy === 1;
      expect([s.key, sounds(s).filter((x) => x === "wick.catch").length]).toEqual([s.key, catches ? 1 : 0]);
      caught += Number(catches);
    }
    expect(caught).toBeGreaterThan(20);
  });

  it("a card is heard laid once, whether or not its play waits on a choice", () => {
    const chosen = steps.filter((s) => s.key.startsWith("chooseCard:"));
    expect(chosen.length).toBeGreaterThan(0);
    for (const s of steps) expect([s.key, sounds(s).filter((x) => x === "card.lay").length]).toEqual([s.key, s.key.startsWith("play:") ? 1 : 0]);
  });

  it("the lantern says which way it went at each fight won", () => {
    const said = { lit: "lantern.kept", out: "lantern.out", dark: "fight.won" } as const;
    for (const s of steps) {
      const heard = sounds(s).filter((x) => Object.values(said).includes(x as "fight.won"));
      const to = engine.observe(s.to);
      const boss = sounds(s).includes("keeper.falls");
      if (fight(s.from) === null || fight(s.to) !== null || to.run.hp <= 0) expect(heard).toEqual([]);
      else if (!boss) expect(heard).toEqual([said[to.lantern.last!]]);
    }
  });

  it("a keeper's great fall is heard once, as the fight ends, and not as it comes back as something else", () => {
    const bosses = (g: GameState) => fight(g)?.enemies.filter((e) => game.content.enemies[e.enemy]?.role === "boss").map((e) => e.uid) ?? [];
    const fell = steps.filter((s) => bosses(s.from).some((uid) => !bosses(s.to).includes(uid)) && engine.observe(s.to).run.hp > 0);
    const [ends, turns] = [fell.filter((s) => fight(s.to) === null), fell.filter((s) => fight(s.to) !== null)];
    expect([ends.length > 0, turns.length > 0]).toEqual([true, true]);
    for (const s of ends) expect(sounds(s).filter((x) => x === "keeper.falls").length).toBe(1);
    for (const s of turns) expect(sounds(s)).not.toContain("keeper.falls");
  });
});

describe("a turn of many plays", () => {
  const notes = { "note.low": hz("F4"), "note.mid": hz("D5"), "note.high": hz("C6") };
  const pitch = (n: number) => climb(n)[0]!.rate * notes[climb(n)[0]!.sound];

  it("climbs for eleven plays, then never strikes one note twice running", () => {
    for (let n = 2; n <= 11; n++) expect(pitch(n)).toBeGreaterThan(pitch(n - 1));
    for (let n = 12; n <= 40; n++) expect(pitch(n)).not.toBeCloseTo(pitch(n - 1), 1);
  });
});

describe("the beds", () => {
  const under = (page: Parameters<typeof audio.bed>[0], act: number | null, part?: number) => audio.bed(page, { act, boss: part !== undefined, ...(part === undefined ? {} : { part }) });

  it("lay the act's own sea under every page, and the keeper's music over it in two parts", () => {
    for (const act of [1, 2, 3]) {
      for (const page of ["run", "fight", "reward", "service", "rest", "ending"] as const) expect(under(page, act)).toContain(`sea.${act}`);
      expect(under("ending", act)).toEqual([`sea.${act}`]);
      expect(under("fight", act)).toEqual([`sea.${act}`]);
      expect(under("fight", act, 1)).toEqual([`sea.${act}`, `keeper.${act}`]);
      expect(under("fight", act, 2)).toEqual([`sea.${act}`, `keeper.${act}`, `keeper.${act}.late`]);
    }
    const over = (result: string) => audio.at!({ run: { act: 3 }, screen: { view: "over", result } } as never);
    expect([over("won"), over("lost")].map((at) => audio.bed("ending", at))).toEqual([["sea.3", "ferry"], ["sea.3"]]);
    for (const b of [1, 2, 3].map((n) => `keeper.${n}`)) expect((audio.beds[`${b}.late`] as { seconds: number }).seconds).toBe((audio.beds[b] as { seconds: number }).seconds);
  });

  it("rings the Mother of Bells a true course: sixty rows, none twice, home at the end", () => {
    const rows = plainBob();
    expect(new Set(rows.map(String)).size).toBe(60);
    expect(rows.at(-1)).toEqual([0, 1, 3, 2, 5, 4]);
  });
});
