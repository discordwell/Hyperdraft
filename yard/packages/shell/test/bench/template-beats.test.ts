// The blows of a fight as the client template plays them (harness/scaffold/client/beats.tsx), which every new game copies.
// Three bugs that a game took over with it (2026-12-09): no figure wound up before it struck, a hit that Block took whole
// was not seen as blocked, and a boss felled by the last blow of its fight fell as any man.

import { expect, it, vi } from "vitest";
import type { ActionKey, Beat, Log } from "../../src/game.ts";
import type { Laid } from "../../src/stage/timeline.ts";
import { layoutReplay } from "../../src/stage/timeline.ts";
import { HERO } from "../../../../harness/scaffold/client/table.tsx";
import { cues } from "./beats.tsx";
import type { BenchState, Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";

/** The scaffold's one foe is a boss here, so that its weight shows. */
vi.mock("../../../../harness/scaffold/content/index.ts", async (original) => {
  const m = await original<typeof import("../../../../harness/scaffold/content/index.ts")>();
  const enemies = Object.fromEntries(Object.entries(m.game.content.enemies).map(([k, e]) => [k, { ...e, role: "boss" as const }]));
  return { ...m, game: { ...m.game, content: { ...m.game.content, enemies } } };
});

/** The first card in hand played, on a fight changed by `change`: the step's replay laid out at Normal. */
function strike(change: (e: { player: { block: number }; enemies: { hp: number }[] }) => void = () => {}): readonly Laid<Shape>[] {
  const s = engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  change(s.inner.screen.enc as never);
  const stepped = (from: BenchState, key: ActionKey) => ((r) => (r.ok ? r : (() => { throw new Error(r.reason); })()))(engine.step(from, key));
  const placed = stepped(s, engine.legal(engine.observe(s)).find((l) => l.action.t === "place" && l.action.slot === 0)!.key).state;
  const r = stepped(placed, "fire" as ActionKey), before = engine.observe(placed), after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after) as Log<Shape["event"]>;
  return layoutReplay<Shape>(engine.present(placed), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
}
/** Every beat of a kind, with when it begins. */
const all = <K extends Beat["beat"]>(laid: readonly Laid<Shape>[], kind: K) => laid.flatMap((c) => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind).map((b) => ({ ...b, at: c.at })));

it("who strikes winds up before the blow lands, the player and the foe", () => {
  const laid = strike(), ups = all(laid, "attack"), hits = all(laid, "hit");
  for (const mine of [true, false]) {
    const up = ups.find((b) => (b.who === HERO) === mine)!, hit = hits.find((b) => (b.who === HERO) !== mine && b.at >= up.at)!;
    expect(hit.at).toBeGreaterThan(up.at);
  }
});

it("a hit that Block takes whole is seen as blocked, and one that hurts is not", () => {
  const onHero = (laid: readonly Laid<Shape>[]) => all(laid, "hit").filter((b) => b.who === HERO).map((b) => b.blocked);
  expect(new Set(onHero(strike((e) => void (e.player.block = 999))))).toEqual(new Set([true]));
  expect(new Set(onHero(strike()))).toEqual(new Set([false]));
});

it("a boss felled by the last blow of its fight falls as a boss", () => {
  expect(all(strike((e) => e.enemies.forEach((x) => void (x.hp = 1))), "defeat").map((b) => b.weight)).toEqual(["boss"]);
});
