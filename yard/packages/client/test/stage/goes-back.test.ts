// UNDO on Regular goes back over turns, cases and the end of a fight, in the middle of what is being told too (the owner,
// 2026-12-24: "basically all the way up to the last act boss"). The stage then shows what one opened at that moment
// shows: nobody of another case, nobody on his way, no dark closing over a loss.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { initialRun, SCHEMA, contentHash, seed } from "@yard/core";
import { rand } from "@yard/sim";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Director } from "../../src/stage/director.ts";
import { StageDriver } from "../../src/stage/driver.ts";
import { stageEnv } from "../../src/stage/StageCanvas.tsx";
import { mount, sceneNow } from "./stage-harness.ts";

/** Everybody on the stage as he is drawn at `t`, and what lies over the picture. */
const picture = (d: Director, t: number) => ({
  who: Object.fromEntries([...d.rigs.values()].map((r) => [r.who, { id: r.id, x: Math.round(r.slot.at(t) + r.lunge.at(t)), y: Math.round(r.feetY + r.dy.at(t)), h: Math.round(r.height), pose: r.pose.at(t), alpha: r.alpha.at(t), value: r.value.at(t), lies: r.lie.at(t), pool: r.pool.at(t), goes: r.leaveAt !== null }])),
  over: d.fx.map((f) => f.kind),
  lamp: d.lampHolder(),
});

it("stands as a stage opened there does, wherever he goes back to", { timeout: 120_000 }, () => {
  const from = { fight: 0, lost: 0, other: 0 };
  // One who goes through a case and more, and two who lose.
  for (const [hp, maxHp, s] of [[2000, 2000, 1], [6, 70, 2], [6, 70, 3]] as const) {
    const m = mount({ prune: true });
    const run = { ...initialRun(noir, { seed: seed(s), difficulty: "regular", forced: {}, hp, gold: 100, relics: [], flags: [] }), maxHp, act: 1 as const, day: 3 };
    m.store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }));
    const r = rand(s);
    const goes = (to: () => void) => {
      const was = m.store.getSnapshot();
      to();
      const now = m.store.getSnapshot();
      m.run(1, 1);
      const scene = sceneNow(m.store);
      const [a, b] = [was.encounter, now.encounter];
      // A step back within a turn moves whoever it moves, as before.
      if (scene === null || (was.screen === "encounter" && a?.turn === b?.turn && a?.case.id === b?.case.id)) return;
      const opened = new StageDriver(m.clock, m.store.timeline, { ...stageEnv(m.store), hasArt: () => false });
      opened.place(scene);
      expect(picture(m.driver()!.director, m.now())).toEqual(picture(opened.director, opened.time.now()));
      if (was.screen === "encounter") from[a?.case.id === b?.case.id ? "fight" : "other"]++;
      if (was.obs?.screen.view === "over") from.lost++;
    };
    for (let i = 0; i < 160; i++) {
      const { legal } = m.store.getSnapshot().obs!;
      const out = legal.filter((l) => l.action.t === "follow");
      const some = out.length > 0 ? out : legal;
      if (some.length > 0) m.store.press(some[Math.floor(r.next() * some.length)]!.key);
      m.run(r.chance(0.3) ? 400 + 1600 * r.next() : 6000, 50);
      // Lost, or in the middle of what is told.
      if (some.length === 0 || r.chance(0.1)) goes(() => m.store.undo());
    }
    const way = m.store.getSnapshot().undoDepth;
    for (let i = 0; i < 40; i++) {
      goes(() => m.store.goTo(Math.floor(r.next() * way)));
      m.run(500 * r.next(), 50);
    }
  }
  // It has gone back within a fight, from one case's into another's, and out of a lost one.
  for (const [what, n] of Object.entries(from)) expect(n, what).toBeGreaterThan(0);
});
