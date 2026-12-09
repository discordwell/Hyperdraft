// The client template's cue table (harness/scaffold/client/beats.tsx), which every shell game copies, laid out by the
// shell's own replay timeline over the bench fixture's real steps (ask T7-template-beats, three faults a game's T7
// inherited): an attack set on its hit's own cue, so no figure wound up before it struck; a hit Block took whole never
// seen as blocked; and a foe the step felled read from the step's last observation, where it no longer stands, so a
// boss felled by the blow that ends its fight fell as a man. The scaffold's one foe is made a boss here, as a game's
// would be, so its weight shows.

import { describe, expect, it, vi } from "vitest";
import type { ActionKey, Beat, Log } from "../../src/game.ts";
import type { Laid } from "../../src/stage/timeline.ts";
import { layoutReplay } from "../../src/stage/timeline.ts";
import type { BenchState, Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { cues } from "./beats.tsx";
import { HERO } from "../../../../harness/scaffold/client/table.tsx";

vi.mock("../../../../harness/scaffold/content/index.ts", async (original) => {
  const m = await original<typeof import("../../../../harness/scaffold/content/index.ts")>();
  const enemies = Object.fromEntries(Object.entries(m.game.content.enemies).map(([k, e]) => [k, { ...e, role: "boss" as const }]));
  return { ...m, game: { ...m.game, content: { ...m.game.content, enemies } } };
});

const fresh = (): BenchState => engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
const enc = (s: BenchState) => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null);

/** A copy of `s` changed by `edit` on its fight. */
function edit(s: BenchState, change: (e: NonNullable<ReturnType<typeof enc>>) => void): BenchState {
  const c = structuredClone(s) as BenchState;
  change(enc(c)!);
  return c;
}

/** The first strike in hand placed on the bench, then FIRE: the step's replay laid out at light motion, at Normal. */
function fireStrike(s0: BenchState): readonly Laid<Shape>[] {
  const o0 = engine.observe(s0);
  const place = engine.legal(o0).find((l) => l.action.t === "place" && l.action.slot === 0);
  if (place === undefined) throw new Error("no card to place");
  const placed = engine.step(s0, place.key);
  if (!placed.ok) throw new Error(placed.reason);
  const before = engine.observe(placed.state);
  const r = engine.step(placed.state, "fire" as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after) as Log<Shape["event"]>;
  return layoutReplay<Shape>(engine.present(placed.state), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
}

const of = <K extends Beat["beat"]>(c: Laid<Shape>, kind: K) => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);

describe("the client template's cue table", () => {
  it("winds a figure up on the cue of its play or its act, and lands the blow on the hit's own cue", () => {
    const laid = fireStrike(fresh());
    const hero = laid.findIndex((c) => of(c, "attack").some((b) => b.who === HERO));
    expect(hero).toBeGreaterThan(-1);
    expect(laid[hero]!.cue).toMatchObject({ t: "block", edge: "start", block: { block: "play" } });
    const blow = laid.findIndex((c, i) => i > hero && of(c, "hit").some((b) => b.who !== HERO));
    expect(blow).toBeGreaterThan(hero);
    expect(of(laid[blow]!, "attack")).toEqual([]);
    expect(laid[blow]!.at).toBeGreaterThan(laid[hero]!.at);
    expect(laid[hero]!.dur).toBe(laid[blow]!.at - laid[hero]!.at);
    // A foe's act: the light, then its attack on the act's start, its hit after.
    const act = laid.findIndex((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct" && of(c, "attack").length > 0);
    expect(act).toBeGreaterThan(-1);
    expect(of(laid[act]!, "attack")[0]).toMatchObject({ at: [HERO] });
    const bite = laid.findIndex((c, i) => i > act && of(c, "hit").some((b) => b.who === HERO));
    expect(laid[bite]!.at).toBeGreaterThan(laid[act]!.at);
  });

  it("marks a hit Block takes whole as blocked, and pops what reached health", () => {
    const laid = fireStrike(edit(fresh(), (e) => void (e.player.block = 999)));
    const onHero = laid.flatMap((c) => of(c, "hit").filter((b) => b.who === HERO));
    expect(onHero.length).toBeGreaterThan(0);
    for (const h of onHero) expect([h.blocked, h.amount > 0]).toEqual([true, true]);
    const bare = fireStrike(fresh()).flatMap((c) => of(c, "hit").filter((b) => b.who === HERO));
    for (const h of bare) expect(h.blocked).toBe(false);
  });

  it("gives a boss felled by the blow that ends its fight a boss's fall, read from the step's first observation", () => {
    const laid = fireStrike(edit(fresh(), (e) => e.enemies.forEach((x) => void (x.hp = 1))));
    const falls = laid.flatMap((c) => of(c, "defeat"));
    expect(falls.length).toBeGreaterThan(0);
    for (const f of falls) expect(f.weight).toBe("boss");
  });
});
