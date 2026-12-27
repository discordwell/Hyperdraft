// The Tutorial is played on a fight's own page: what it lays out has to be a fight.

import { expect, test } from "vitest";
import { door } from "../fight/door.ts";
import { coached } from "../fight/lesson.ts";
import type { Fight } from "../fight/rules.ts";

/** 2026-12-27: whoever pressed TUTORIAL stayed on the title. The boss of the first fight had come down to its first day, and the lesson looked for him upstairs. */
test("every step of the Tutorial that lays out a room of its own has a boss still upstairs, and a fight the page can read", () => {
  const rooms = coached.steps.flatMap((s) => (s.begins === undefined ? [] : [[s.id, s.begins()] as const]));
  expect(rooms.length).toBeGreaterThan(0);
  for (const [id, run] of rooms) {
    if (!("at" in run.place) || run.place.at !== "fight") throw new Error(`${id} is no fight`);
    const f = run.place.fight as Fight;
    expect([f.lift.filter((m) => m.top === true).length, f.room.filter((m) => m.top === true).length], id).toEqual([1, 0]);
    expect(door.health(f).foes, id).toBeGreaterThan(0);
    expect(door.legal(f).length, id).toBeGreaterThan(0);
  }
});
