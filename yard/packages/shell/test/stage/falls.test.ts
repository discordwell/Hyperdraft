// A foe goes down with the blow that fells him, is seen to go before the page turns, and lies where one can count him.

import { expect, it } from "vitest";
import type { FigureId, Log, MotionSetting } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const strike = (at: readonly FigureId[], o: { readonly past?: true } = {}): FxEvent => ({ e: "strike", who: "hero", at, hits: at.length, swing: at.length > 1 ? "sweep" : "blow", ...o });
/** A blow that leaves `who` nothing and his fall, one after the other as the engine says them, or both on one cue. */
const fells = (who: FigureId, apart = true): FxEvent[] => (apart ? [{ e: "hurt", who, amount: 6 }, { e: "hp", who, hp: 0 }, { e: "fall", who, how: "fall" }] : [{ e: "kill", who, amount: 6 }]);
const act = (...children: FxEvent[]): Log<FxEvent>[number] => ({ block: "act", label: "hero", children });

// Regression (every game, 2026-12-23): a foe with nothing left stood for some 450 ms before he began to fall.
it("one who has nothing left goes down with the blow, while the sweep goes on to the next", () => {
  const foes: readonly Cast[] = [{ id: "e1", x: 760 }, { id: "e2", x: 960 }], m = mount(foes);
  m.play([act(strike(["e1", "e2"]), ...fells("e1"), ...fells("e2"))]);
  m.settle();
  for (const { id } of foes) {
    const hit = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "hurt" && c.d.cue.event.who === id)!;
    const falls = Array.from({ length: 200 }, (_, i) => 8 * i).find((ms) => m.driver.director.rigs.get(id)!.pose.at(hit.t + ms) === "defeat")!;
    expect(falls, id).toBeLessThan(200);
  }
});

// Regression (2026-12-09): a fight won swapped to its reward on a foe still falling, and a newcomer saw no foe fall.
it("the page turns once the last who falls has gone, and soon after", () => {
  for (const [art, weight] of [["duelist", "medium"], ["duelist", "boss"], ["blob", "heavy"]] as const) for (const motion of ["full", "lively"] as const) for (const apart of [true, false]) {
    const m = mount([{ id: "e1", art, weight, x: 760 }], { motion });
    m.play([act(strike(["e1"]), ...fells("e1", apart)), { e: "won" }]);
    m.settle();
    const turns = m.cues.find((c) => c.d.beats.some((b) => b.beat === "cut"))!.t, gone = m.driver.director.rigs.get("e1")!.leaveAt!;
    expect(turns, `${art} ${weight} ${motion}`).toBeGreaterThanOrEqual(gone - 1);
    expect(turns - gone, `${art} ${weight} ${motion}`).toBeLessThan(500);
  }
});

// Regressions (filmed, 2026-12-23 and 24): two of three who fell lay in one heap, with motion off too, and she came to rest on the last of them
// or half out of the picture.
it.each<MotionSetting>(["full", "reduced"])("whoever falls lies clear of the others, and she stands beside the last of them, in the picture: motion %s", (motion) => {
  const three: readonly Cast[] = [700, 860, 1020].map((x, i) => ({ id: `e${i}`, art: "blob", x }));
  for (const [from, to] of [[-70, 70], [-20, 150]] as const) for (const force of [0, 1]) {
    const m = mount(three, { motion, env: { falls: (who) => (who === "hero" ? null : [{ at: 320, hard: 1 }]), lain: (who) => (who === "hero" ? null : [from, to]) } }), d = m.driver.director;
    d.ground = { floor: 650, raised: [] };
    d.travels = { foot: 700, after: 100 };
    m.play(three.map(({ id }, i) => act(strike([id], i === 2 ? { past: true } : {}), { e: "fell", who: id, amount: 12, force: i === 2 ? force : 0 })));
    m.settle();
    const t = m.cues.filter((c) => c.d.beats.some((b) => b.beat === "hit")).at(-1)!.t + 1300, x = (who: FigureId): number => m.look(who, t)!.x;
    expect(x("e1") + from, `${from} thrown ${force}`).toBeGreaterThan(x("e0") + to);
    expect(x("e2") + from, `${from} thrown ${force}`).toBeGreaterThan(x("e1") + to);
    if (motion === "reduced") continue;
    const half = d.rigs.get("hero")!.height * 0.42;
    expect(x("hero") - half, `${from} thrown ${force}`).toBeGreaterThan(x("e2") + to);
    expect(x("hero") + half, `${from} thrown ${force}`).toBeLessThan(1440 * 1.28);
  }
});

// Regressions (filmed, 2026-12-23 and 24): the felled hung over the front edge of what they stood on, or lay up the front of it.
it("whoever falls lies on what he stood on", () => {
  for (const [x, y, floor] of [[1100, 570, 560], [1220, 570, 560], [1100, 660, 650]] as const) {
    const m = mount([{ id: "e1", art: "blob", x, y }], { env: { falls: (who) => (who === "hero" ? null : [{ at: 500, hard: 1 }]), lain: (who) => (who === "hero" ? null : [-60, 60]) } }), d = m.driver.director;
    d.ground = { floor: 650, raised: [{ from: 950, to: 1250, top: 560 }] };
    m.play([act(strike(["e1"], { past: true }), { e: "fell", who: "e1", amount: 12 }), { e: "count", ms: 100 }]);
    m.settle();
    expect(d.liesOn(d.rigs.get("e1")!, m.now() + 1500), `one who stood at ${x}, ${y}`).toMatchObject({ down: 1, y: floor });
    if (floor === 650) continue;
    const lies = m.look("e1", m.now() + 1500)!.x;
    expect([lies - 60 >= 950, lies + 60 <= 1250], `whole on it, at ${Math.round(lies)}`).toEqual([true, true]);
  }
});

// Regression (a player's look, 2026-12-24): a dog was thrown, and thrown again as the next page's scene came in his flight.
it("one who lies in the next page's scene goes down once, whichever of the two is known first", () => {
  for (const after of [-16, 0, 16, 300, 480]) {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "tumbles" } } })));
    const lies = scene([{ id: "e1", x: 1150, y: 640, height: 300, kind: "down", lies: { turn: Math.PI / 2, foot: 0.2, from: -0.5, to: 0.4 } }]);
    d.place(scene([{ id: "e1", x: 1000 }]), 0);
    d.beat({ beat: "hit", who: "e1", amount: 20, blocked: false, by: null }, 100, 100);
    if (after < 0) d.place(lies, 100);
    d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium" }, 100, 400);
    if (after >= 0) d.place(lies, 100 + after);
    const r = d.rigs.get("e1")!, at = (t: number) => sample(r, t, { now: 0, reduced: false, idles: false });
    const up = Array.from({ length: 300 }, (_, i) => at(100 + 8 * i)).map((s) => s.ground - s.y), top = up.indexOf(Math.max(...up));
    expect(up[top]).toBeGreaterThan(30);
    up.slice(top).forEach((h, i, down) => expect(h - Math.min(...down.slice(0, i + 1)), `scene ${after} ms after, ${8 * (top + i)} ms on: up again`).toBeLessThan(10));
    expect([at(3000).x, at(3000).y]).toEqual([1150, 640]);
  }
});

// Regression (2026-12-22): a boss's second part read as a flicker: he faded, and was back within half a second.
it.each<MotionSetting>(["full", "reduced"])("a boss with a second part gets up in his place, whole, fights on and can fall again: motion %s", (motion) => {
  const m = mount([{ id: "boss", x: 900 }], { motion, prune: true }), kill: FxEvent = { e: "kill", who: "boss", amount: 30 };
  m.play([kill, { e: "enter", who: "boss", from: "floor" }]);
  m.settle();
  m.run(3000);
  expect(m.look("boss", m.now())).toMatchObject({ pose: "idle", alpha: 1, x: 900, drain: 0 });
  expect(m.driver.director.present(m.now())).toContain("boss");
  m.play([kill]);
  m.settle();
  m.run(4000);
  expect(m.driver.director.rigs.has("boss")).toBe(false);
});

// A game's caged foes. Regression (2026-12-11): on a frozen page, and in a save opened in the middle of the fight, they stood there as before.
it("one whose defeat is no death stays down where he fell, and is so in a save opened later", () => {
  const looks = { looks: () => ({ hit: "flash", defeat: "stays" }) as const }, m = mount([{ id: "e1", x: 760 }, { id: "e2", x: 1000 }], { env: looks, stays: ["e1"], prune: true });
  m.play([act(strike(["e1"]), { e: "kill", who: "e1", amount: 20 }), act(strike(["e2"]), { e: "hurt", who: "e2", amount: 4 })]);
  m.settle();
  m.run(3000);
  expect(m.look("e1", m.now())).toMatchObject({ pose: "defeat", alpha: 1, drain: 0 });
  const opened = new Director({ ...tableEnv(), ...looks });
  opened.place(scene([{ id: "e1", x: 760, kind: "down" }]), 0);
  for (const frozen of [false, true]) {
    if (frozen) opened.snap();
    expect(sample(opened.rigs.get("e1")!, 0, { now: 0, reduced: false, idles: false }).pose).toBe("defeat");
  }
});
