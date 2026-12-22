// This client's facts (facts.tsx `facts`), held on observations made from core states: the frames' own saves, observed
// as the contract says the engine observes them (contract.md section 3, `FightObs`), without the client's engine. What a
// page may show by `data-value-of`, where each card stands (a card marked to lay on its flatcar, a coupled one in its
// car, LN222), each figure's statuses and intent chips, Daisy's cast, the pending choice and the act seam's lines.
// Runs alone. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/facts.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { EndingPanel, PartView } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, observe } from "../../../../packages/core/src/index.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import type { AshView } from "../../mechanics/ash/index.ts";
import { highballCost, layCost } from "../../mechanics/train/payload.ts";
import { ctxOf } from "../../mechanics/train/port.ts";
import type { TrainView } from "../../mechanics/train/words.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { scenesSeen } from "../engine.tsx";
import { facts, frames, heldChip } from "../facts.tsx";
import type { FightObs, LtObs, LtState } from "../shape.tsx";
import { FIG, VALUE, ZONE } from "../shape.tsx";

/** The client's observation of a state, as the contract says its engine makes it (no legal actions: the facts read none). */
function obsOf(s: LtState): LtObs {
  const inner = observe(game, s.inner);
  const sc = inner.screen;
  let fight: FightObs | null = null;
  if (sc.view === "encounter" && s.inner.screen.screen === "encounter") {
    const es = encSim({ game, state: s.inner, log: createLog(false) });
    const ctx = ctxOf(es, s.inner.screen.enc.mech![TRAIN] as unknown as TrainState);
    const reserved = [...s.lays].sort((a, b) => a.flatcar - b.flatcar).reduce((n, l, nth) => n + layCost(ctx, l.card, nth), 0);
    fight = { train: sc.mech!["train"] as unknown as TrainView, ash: (sc.mech!["ash"] ?? null) as unknown as AshView | null, energy: sc.energy - reserved, reserved, highballCost: highballCost(ctx), end: null, highball: null, wide: null, pulls: { highball: { energy: 0, cinders: 0, why: null }, wide: { energy: 0, cinders: 0, why: null } }, unreached: {}, aim: null, aimed: [] };
  }
  return { inner, lays: s.lays, seam: s.seam, fight, legal: [] };
}

const all = frames.scripted();
const frame = (id: string): LtState => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as LtState;
};

describe("the facts of a fight", () => {
  it("place a card marked to lay on its carriage, and show energy less what the marked lays cost", () => {
    const s = frame("fight-lay");
    const o = obsOf(s);
    const [lay] = s.lays;
    expect(facts.where!(o)[`card:${lay!.card}`]).toBe(ZONE.lay(lay!.flatcar));
    const sc = o.inner.screen;
    if (sc.view !== "encounter") throw new Error("not a fight");
    expect(o.fight!.reserved).toBeGreaterThan(0);
    expect(facts.truth(o)[VALUE.energy]).toBe(sc.energy - o.fight!.reserved);
    // The rest of the hand stays in the hand, and nothing is in a car before the whistle.
    for (const c of sc.hand) if (c.uid !== lay!.card) expect(facts.where!(o)[`card:${c.uid}`]).toBe(ZONE.hand);
    expect(Object.values(facts.where!(o)).some((p) => p.startsWith("car:"))).toBe(false);
  });

  it("place each coupled card in its carriage, and a spent card apart from them", () => {
    const o = obsOf(frame("fight-train"));
    const where = facts.where!(o);
    const cars = o.fight!.train.flatcars.filter((f) => f.card !== null);
    expect(cars.length).toBeGreaterThanOrEqual(2);
    for (const f of cars) expect(where[`card:${f.card!.uid}`]).toBe(ZONE.car(f.flatcar));
    const hooked = obsOf(frame("fight-hook"));
    const sc = hooked.inner.screen;
    if (sc.view !== "encounter") throw new Error("not a fight");
    const inCars = new Set(hooked.fight!.train.flatcars.flatMap((f) => (f.card === null ? [] : [f.card.uid])));
    const spent = sc.exhausted.filter((c) => !inCars.has(c.uid as number));
    expect(spent.length).toBeGreaterThan(0);
    for (const c of spent) expect(facts.where!(hooked)[`card:${c.uid}`]).toBe(ZONE.exhausted);
  });

  it("say every number the fight shows as the state holds it: health, Block, gold, the deck, the piles, Heat, Drag and each foe", () => {
    const s = frame("fight-drag");
    const o = obsOf(s);
    const t = facts.truth(o);
    const sc = o.inner.screen;
    if (sc.view !== "encounter") throw new Error("not a fight");
    const train = s.inner.screen.screen === "encounter" ? (s.inner.screen.enc.mech![TRAIN] as unknown as TrainState) : null;
    expect(t).toMatchObject({
      [valueField.hp(FIG.hero)]: o.inner.run.hp,
      [valueField.maxHp(FIG.hero)]: o.inner.run.maxHp,
      [valueField.block(FIG.hero)]: sc.block,
      [VALUE.gold]: o.inner.run.gold,
      [VALUE.deck]: o.inner.run.deck.length,
      [VALUE.draw]: sc.unseenCount,
      [VALUE.discard]: sc.discard.length,
      [VALUE.heat]: train!.heat,
      [VALUE.drag]: train!.drag,
      [VALUE.energy]: sc.energy,
    });
    expect(t[VALUE.drag]).toBeGreaterThan(0);
    for (const e of sc.enemies) {
      const id = FIG.foe(e.uid as number);
      expect([t[valueField.hp(id)], t[valueField.maxHp(id)], t[valueField.block(id)]]).toEqual([e.hp, e.maxHp, e.block]);
    }
    expect(facts.pending(o)).toBeNull();
    expect(facts.staging!(o)).toEqual({ actor: "Daisy", on: [...new Set(sc.enemies.map((e) => e.name))], by: [] });
  });

  it("give each figure's statuses and intent as the chips the fight draws, unread in the smoke", () => {
    const o = obsOf(frame("fight-hook"));
    const sc = o.inner.screen;
    if (sc.view !== "encounter") throw new Error("not a fight");
    const figs = facts.figures!(o);
    expect(figs[0]).toMatchObject({ figure: FIG.hero, intent: null });
    for (const e of sc.enemies) {
      const f = figs.find((x) => x.figure === FIG.foe(e.uid as number))!;
      expect(f.statuses).toEqual(Object.fromEntries(Object.entries(e.statuses).filter(([, n]) => n !== 0)));
      expect(f.intent?.chips.length ?? 0).toBe(e.intent?.parts.length ?? 0);
    }
    // The Drovers ride in the smoke: their intent is unread until something hits them.
    const smoke = obsOf(frame("encounter-a3_drovers"));
    const drovers = facts.figures!(smoke).filter((f) => f.figure !== FIG.hero);
    expect(drovers.some((f) => f.intent?.unread === true)).toBe(true);
  });

  it("draw the train's words to an intent by their glyphs, with a number where they carry one", () => {
    const mech = (ev: string, n: number): PartView => ({ part: "mech", by: TRAIN, ev, n, text: "" });
    expect(heldChip(mech("drag", 2))).toEqual({ glyph: "drag", n: 2, times: 1 });
    expect(heldChip(mech("board:rear", 0))).toEqual({ glyph: "board", n: null, times: 1 });
    expect(heldChip(mech("hook", 0))).toEqual({ glyph: "hook", n: null, times: 1 });
    expect(heldChip(mech("pull", 0))).toEqual({ glyph: "pull", n: null, times: 1 });
    expect(heldChip(mech("town", 8))).toEqual({ glyph: "build", n: 8, times: 1 });
    expect(heldChip({ part: "hit", how: "club", hits: 2, perHit: 5, byThen: [] })).toEqual({ glyph: "hit", n: 5, times: 2 });
    expect(heldChip({ part: "status", status: "grit" as never, stacks: 1, on: "self" })).toEqual({ glyph: "grit", n: 1, times: 1 });
  });
});

describe("the facts between fights", () => {
  it("say the run's money and health on every page of a run, and the water tower's heal on the board", () => {
    for (const f of all) {
      if (f.save === null) continue;
      const o = obsOf(f.save as LtState);
      const t = facts.truth(o);
      expect(t[VALUE.gold], f.id).toBe(o.inner.run.gold);
      expect(t[valueField.hp(FIG.hero)], f.id).toBe(o.inner.run.hp);
      if (o.inner.screen.view === "board") expect(t[VALUE.restHeal], f.id).toBe(o.inner.screen.restHeals);
      if (o.inner.screen.view !== "encounter") {
        expect(facts.where!(o), f.id).toEqual({});
        expect(facts.figures!(o), f.id).toEqual([]);
        expect(facts.staging!(o), f.id).toBeNull();
        expect(t[VALUE.energy], f.id).toBeUndefined();
      }
    }
  });

  // The seam is read off the state, never off a fixed content (the architect's shape rule 1): a seam made here on a page
  // between fights, and each seam the walk crossed where the content declares one (frames.test.tsx holds which).
  it("state the pictures the step played, its act seam then its row's scenes, each with every line said in it, and none past them", () => {
    const page = frame("reward");
    const made: readonly EndingPanel[] = [
      { panel: "scene/close", lines: [{ name: "Daisy", says: "One." }, { name: "The Devil", says: "Two." }] },
      { panel: "scene/open", lines: [{ name: "Daisy", says: "Three.", narrated: true }] },
    ];
    expect(facts.scenes!(obsOf({ ...page, seam: made }))).toEqual([
      { id: "scene/close", lines: ["One.", "Two."] },
      { id: "scene/open", lines: ["Three."] },
    ]);
    expect(facts.scenes!(obsOf(page))).toEqual([]);
    const scenes = all.filter((x) => x.tags.some((t) => t.startsWith("seam:")));
    expect(scenes.some((f) => f.id.startsWith("scene-"))).toBe(true);
    for (const f of scenes) {
      const s = f.save as LtState;
      const rows = obsOf(s).inner.run.map?.scenes ?? [];
      expect(s.seam.length + rows.length, f.id).toBeGreaterThan(0);
      expect(facts.scenes!(obsOf(s)), f.id).toEqual([...s.seam, ...rows.flatMap((x) => x.panels)].map((p) => ({ id: p.panel, lines: p.lines.map((l) => l.says) })));
      // Once gone on from (core's next step, or a lay: engine.tsx `scenesSeen`), none.
      expect(facts.scenes!(obsOf({ ...s, inner: scenesSeen(s.inner), seam: [] })), f.id).toEqual([]);
    }
  });
});
