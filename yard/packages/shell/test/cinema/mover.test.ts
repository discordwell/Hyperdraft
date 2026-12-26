// A figure in a move of its own, as the 3D stage draws it (cinema/scene.tsx `mover`). Ruling 5.99: "Every card's blow is
// seen. The figure goes there and does that thing."

import { Group, Vector3 } from "three";
import { expect, it } from "vitest";
import { mover } from "../../src/cinema/scene.tsx";
import { FOES, goes, heroOf, landings, play } from "../stage/acts-fixture.ts";
import type { Mounted } from "../stage/stage-harness.ts";
import { mount } from "../stage/stage-harness.ts";

/** The hero as a figure that hops onto whom it strikes and back: where it is drawn now, in px from its place. */
function hopper(m: Mounted): () => { readonly x: number; readonly up: number } {
  const root = new Group();
  const moves = mover({
    root,
    plays: () => "goes",
    animate(_time, _attack, _hit, act) {
      if (!act?.to) return;
      const out = act.at < 0.5 ? act.at * 2 : 2 - act.at * 2;
      root.position.set(act.to.across * out, (act.to.up + act.to.tall) * out, 0);
    },
  });
  return () => {
    const d = m.driver.director, r = heroOf(m), t = m.now();
    moves.animate(t / 1000, 0, 0, d.actAt(r, t), d.awayAt(r, t));
    moves.bob.updateMatrixWorld(true);
    const at = root.getWorldPosition(new Vector3());
    return { x: at.x * r.height + r.lunge.at(t), up: at.y * r.height };
  };
}

/** Whether anything still goes on. */
const goesOn = (m: Mounted): boolean => m.replayer.busy() || m.driver.director.moving(m.now());

it("lands on the head of the one it strikes as its blow lands, and is home as the page rests", () => {
  const m = mount(FOES, { env: { plays: goes } }), where = hopper(m);
  m.play(play(["e2"], { hold: 400 }));
  let lands: ReturnType<typeof where> | null = null, now = where();
  while (goesOn(m)) {
    m.run(1, 1);
    now = where();
    if (lands === null && m.now() >= (landings(m)[0] ?? Number.POSITIVE_INFINITY)) lands = now;
  }
  expect(lands!.x).toBeCloseTo(1020 - 400, 0);
  expect(lands!.up).toBeCloseTo(340 + 30, 0);
  expect(now).toEqual({ x: 0, up: 0 });
});

it("is brought home by a hit that cuts its move, never dropped there", () => {
  const m = mount(FOES, { env: { plays: goes } }), where = hopper(m), path = [where()];
  m.play(play(["e2", "e2"], { hold: 400, between: [{ e: "hurt", who: "hero", amount: 3 }] }));
  while (goesOn(m)) {
    m.run(8, 8);
    path.push(where());
  }
  expect(Math.max(...path.map((p) => p.x))).toBeGreaterThan(500);
  expect(Math.max(...path.slice(1).map((p, i) => Math.hypot(p.x - path[i]!.x, p.up - path[i]!.up)))).toBeLessThan(75);
  expect(path.at(-1)).toEqual({ x: 0, up: 0 });
});

// 2026-12-23: where a page stood still for the whole of a move, the figure was drawn nowhere until its way home was over.
it("stands in its place after a move that began and ended between two pictures", () => {
  const m = mount(FOES, { env: { plays: goes } }), where = hopper(m);
  const act = () => m.driver.director.actAt(heroOf(m), m.now());
  m.play(play(["e2"]));
  while (goesOn(m)) {
    m.run(8, 8);
    where();
  }
  m.play(play(["e1"]));
  while (act() === null) m.run(8, 8);
  while (act() !== null) m.run(8, 8);
  expect(where()).toEqual({ x: 0, up: 0 });
});
