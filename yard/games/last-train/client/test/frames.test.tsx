// This client's scripted frames (facts.tsx `frames`): each one page by an id of its own (the frames pass throws on an id
// met twice, packages/shell/gfx/frames.ts), each save a state of this client's engine (`LtState`) whose pack state core
// reads, every case of the pack's first turn, the run's introduction, an act seam and both endings, and the pages the
// slice must show (a lay marked, a coupled train, the highball offered, the stops) and what the pack seldom deals.
// Runs alone: it reads the frames from facts.tsx, not the joined client. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/frames.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import { introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { frames } from "../facts.tsx";
import { INTRO } from "../intro.ts";
import type { LtState } from "../shape.tsx";
import { troubleOf } from "../shape.tsx";

const all = frames.scripted();
const byId = (id: string) => all.find((f) => f.id === id);
const saveOf = (id: string): LtState => {
  const f = byId(id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as LtState;
};
const trainOf = (s: GameState): TrainState => {
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  return s.screen.enc.mech![TRAIN] as unknown as TrainState;
};
const isLt = (x: unknown): x is LtState => typeof x === "object" && x !== null && "inner" in x && Array.isArray((x as LtState).lays) && Array.isArray((x as LtState).seam);

describe("this client's scripted frames", () => {
  it("names each frame once", () => {
    const ids = all.map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("saves this client's state, whose pack state core observes, its marks a payload the module takes", () => {
    const bad: string[] = [];
    for (const f of all) {
      if (f.save === null) continue;
      if (!isLt(f.save)) {
        bad.push(`${f.id}: not an LtState`);
        continue;
      }
      const s = f.save;
      try {
        observe(game, s.inner);
      } catch (e) {
        bad.push(`${f.id}: observe threw ${(e as Error).message}`);
      }
      if (s.lays.length > 0 && legalAction(game, s.inner, `endTurn:${payloadOf({ lays: s.lays, highball: false })}`) === null) bad.push(`${f.id}: its marked lays are no payload the module takes`);
    }
    expect(bad).toEqual([]);
  });

  it("draws the title, its settings, the new-run page and each screen of the introduction in order", () => {
    for (const id of ["title", "title-settings", "new-run"]) expect(byId(id)?.save).toBeNull();
    const intro = all.filter((f) => f.tags.includes(INTRO_TAG));
    expect(intro.length).toBe(introScreens(INTRO).length);
    expect(intro.length).toBeGreaterThanOrEqual(2);
    intro.forEach((f, i) => expect(f.tags).toContain(`${INTRO_SCREEN_TAG}:${i + 1}`));
  });

  it("holds every case of the pack's first turn, in its act, with its staging blow at each motion level", () => {
    for (const c of Object.values(game.content.cases)) {
      const mine = all.filter((f) => f.tags.includes(encounterTag(c.id)));
      expect(mine.length, c.id).toBeGreaterThan(0);
      const first = byId(`encounter-${c.id}`);
      expect(first?.tags, c.id).toContain(`act:${c.act}`);
      const blows = mine.filter((f) => f.tags.includes(STAGING_TAG));
      expect(blows.map((f) => f.tags.find((t) => t.startsWith("motion:"))).sort(), c.id).toEqual(["motion:off", "motion:light", "motion:lively"].sort());
      for (const f of blows) expect(f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:play:`)), f.id).toBe(true);
    }
  });

  it("plays a seeded run that lays as well as plays: a lay marked, a card played, a coupled train, the highball offered", () => {
    const lay = saveOf("fight-lay");
    expect(lay.lays.length).toBe(1);
    expect(saveOf("fight-played").inner.screen.screen).toBe("encounter");
    const train = saveOf("fight-train");
    expect(Object.keys(trainOf(train.inner).cars).length).toBeGreaterThanOrEqual(2);
    expect(legalAction(game, saveOf("fight-highball").inner, "endTurn::hb")).not.toBeNull();
    expect(byId("fight-deck")?.tags).toContain("drawer:deck");
    expect(byId("fight-aim")?.tags.some((t) => /^aim:\d+$/.test(t))).toBe(true);
  });

  it("meets the reward with a card and with fittings, the board's rows and each stop", () => {
    const reward = observe(game, saveOf("reward").inner).screen;
    expect(reward.view === "reward" && reward.choice.choice === "card").toBe(true);
    const relic = observe(game, saveOf("reward-relic").inner).screen;
    expect(relic.view === "reward" && relic.choice.choice !== "card").toBe(true);
    expect(all.some((f) => f.id.startsWith("run-"))).toBe(true);
    expect(byId("rest")?.tags.some((t) => /^rest:[1-9]\d*$/.test(t))).toBe(true);
    expect(saveOf("shop").inner.screen.screen).toBe("fence");
    expect(saveOf("shed").inner.screen.screen).toBe("study");
  });

  // screen.map-shows-ahead (LN22, the early slice's gate, 2026-12-14) read nothing: every run frame offered one lead.
  it("records a run page with two ways on or more, so the chart's choice is read against the act ahead", () => {
    const ways = all.filter((f) => f.id.startsWith("run-") && isLt(f.save)).map((f) => observe(game, (f.save as LtState).inner).legal.filter((l) => l.action.t === "follow").length);
    expect(Math.max(0, ...ways)).toBeGreaterThanOrEqual(2);
  });

  it("crosses the seam after Act 1's boss, a frame of each picture, and ends the run both ways", () => {
    const seam = all.filter((f) => f.id.startsWith("seam-1"));
    expect(seam.length).toBeGreaterThan(0);
    seam.forEach((f, k) => {
      expect(f.tags).toContain(`seam:${k}`);
      expect((f.save as LtState).seam.length).toBe(seam.length);
    });
    for (const result of ["won", "lost"] as const) {
      const end = saveOf(`ending-${result}`).inner;
      expect(end.screen.screen === "over" && end.screen.result === result, result).toBe(true);
    }
  });

  it("builds what the pack seldom deals on a fight: a foe aboard, a foe in each place, Drag laid, the hook holding a card, the Town's two models, ten flatcars, hands of 10 and 15", () => {
    expect(Object.keys(trainOf(saveOf("fight-aboard").inner).boarders).length).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-drag").inner).drag).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-hook").inner).hook.length).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-town").inner).built).toBeGreaterThanOrEqual(2);
    const places = saveOf("fight-three-places").inner;
    if (places.screen.screen !== "encounter") throw new Error("not a fight");
    const boarders = new Set(Object.values(trainOf(places).boarders));
    const at = places.screen.enc.enemies.map((e) => (boarders.has(e.uid as number) ? "aboard" : troubleOf(String(e.enemy))));
    for (const place of ["ahead", "alongside", "aboard"]) expect(at, place).toContain(place);
    const ten = trainOf(saveOf("fight-ten-flatcars").inner);
    expect(ten.flatcars).toBe(10);
    expect(Object.keys(ten.cars).length).toBeGreaterThanOrEqual(6);
    for (const n of [10, 15]) {
      const s = saveOf(`fight-hand-${n}`).inner;
      expect(s.screen.screen === "encounter" && s.screen.enc.piles.hand.length, String(n)).toBe(n);
    }
  });

  it("is made once a variant: the same records every time it is asked", () => {
    expect(frames.scripted()).toBe(all);
  });
});
