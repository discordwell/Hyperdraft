// What a run sounds like (KEPT.md R25): one loudness for a whole session, no event that breaks the sound, and what
// happens once heard once.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LOUD, integrated, mix, truePeak, type Session } from "../../../../tools/audio/session.ts";
import type { GameAudio, Settings } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { BEDS } from "../../audio/beds.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import { engine } from "../engine.tsx";
import type { DelveEvent, DelveObs, DelveState, DelveView, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { frame } from "./drawn.tsx";
import { choiceKey, eventAt } from "./event-at.ts";

// 2026-12-23, as asked: "One loudness for all games: a whole session at -20 LUFS, give or take 1.5, its peak under -1 dB". The
// session is one played on the page and kept as the calls its sound was given (audio/session.json).
it("a session is as loud as every game's, and never over its peak", async () => {
  const played = JSON.parse(readFileSync(join(import.meta.dirname, "../../audio/session.json"), "utf8")) as Session & { readonly settings: Settings };
  const mixed = await mix(audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }]))), played, played.settings);
  expect(Math.abs(integrated(mixed) - LOUD.session)).toBeLessThan(LOUD.within);
  expect(truePeak(mixed)).toBeLessThan(LOUD.peak);
});

// 2026-12-13: the sound had the shape of an older table, so nothing at all played.
it("every event of a fight's Works, its own row events among them, is taken without a throw", () => {
  const { event } = client.audio as GameAudio<Shape>, seen = new Set<string>();
  const hear = (xs: readonly unknown[]): void => {
    for (const x of xs as readonly ({ readonly children: readonly unknown[] } | DelveEvent)[]) {
      if ("children" in x) hear(x.children);
      else expect(() => event!(x), (seen.add(x.e), x.e)).not.toThrow();
    }
  };
  let s: DelveState = frame("fight");
  for (let i = 0; i < 4 && s.inner.screen.screen === "encounter"; i++) for (const key of [engine.observe(s).legal.find((l) => l.action.t === "lay")?.key, KEY.work]) {
    const r = key === undefined ? null : engine.step(s, key);
    if (r === null || !r.ok) continue;
    hear(r.log);
    s = r.state;
  }
  expect([seen.has("row"), seen.size > 5]).toEqual([true, true]);
});

// As asked, 2026-12-24: a boss comes in with "each its own kind before the common arrival, under half a second". Five of them came
// in with one and the same sound. The King in gold comes by the King's own gate.
it("every boss comes in with a sound of his own before the common one", () => {
  const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView, own = new Map<string, string[]>();
  for (const [def, e] of Object.entries(game.content.enemies)) if (e.role === "boss" && def !== "delve_kinggold") {
    const comes = { e: "arrived", enemy: 3, def, name: "", hp: 100, cast: null, from: null } as unknown as DelveEvent, obs = { foes: [{ uid: 3, enemy: def }], inner: { screen: { view: "encounter", enemies: [] } } } as unknown as DelveObs;
    const sounds = layoutReplay<Shape>(view, { shown: [{ block: "encounterStart", label: "", children: [comes] }], panels: [] }, { engine: { fold: (v: DelveView) => v }, cues, obs, timing: { level: "light", reach: () => 0 } } as never, "normal").cues.flatMap((c) => c.beats).flatMap((b) => (b.beat === "sound" ? [b] : []));
    expect(sounds.filter((b) => b.sound === "foe.arrive.boss"), def).toHaveLength(1);
    const first = sounds.filter((b) => (b.after ?? 0) < 500).map((b) => `${b.sound} ${b.rate ?? 1}`).join(", ");
    own.set(first, [...(own.get(first) ?? []), def]);
  }
  expect([...own].filter(([, who]) => who.length > 1)).toEqual([]);
  expect(own.size).toBeGreaterThan(5);
});

// Regressions (runs filmed, 2026-12-23): the 6 health the cottage's anvil costs went off the run bar without a sound, and a
// fight's pay was heard whole as well as piece by piece.
it("health an event's choice costs is heard once, and a fight's pay once", () => {
  let paid = 0;
  for (const e of EVENTS.filter((x) => x.dig === undefined)) for (const [i, c] of e.choices.entries()) for (let seed = 1; seed <= 3; seed++) {
    const s = eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20, seed }), before = engine.observe(s), r = engine.step(s, choiceKey(before, i)!);
    if (!r.ok) throw new Error(`${e.id}: ${c.label}`);
    const after = engine.observe(r.state), costs = after.inner.run.hp < before.inner.run.hp;
    if (costs) paid++;
    for (const level of ["light", "off"] as const) {
      const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } } as never, "normal").cues;
      expect(laid.flatMap((x) => x.beats).filter((b) => b.beat === "sound" && b.sound === "hit.wren").length, `${e.id}: ${c.label}, seed ${seed}, motion ${level}`).toBe(costs ? 1 : 0);
    }
  }
  expect(paid).toBeGreaterThan(3);
  // The page after a fight hears each piece as it lands (won.tsx), so the replay's own gold is silent there, and there alone.
  const gold = (block: string) => cues.beats({ t: "event", event: { e: "gold", delta: 11, after: 110 }, within: [{ block, label: "", children: [] }], at: [] } as unknown as Parameters<typeof cues.beats>[0], { view: { row: [] }, obs: null, before: null, level: "full" } as unknown as Parameters<typeof cues.beats>[1]);
  expect([gold("reward"), gold("event")]).toEqual([[], [{ beat: "sound", sound: "ore.pay" }]]);
});
