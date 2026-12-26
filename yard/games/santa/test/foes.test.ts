// What shows only after some turns in the first two acts, and would go wrong without a word.

import { expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { END, after, enc, game, into } from "./fight.ts";

const observeEnemy = (s: ReturnType<typeof into>) => { const { screen } = observe(game, s); if (screen.view !== "encounter") throw new Error("no fight"); return screen.enemies[0]!; };

// 2026-12-25: nothing held its maximum, and it stood there with 0 health.
it("a Rollback whose maximum has run out is gone", () => {
  let s = into("river");
  const max = (): number | undefined => enc(s).enemies.find((e) => e.enemy === "rollback")?.maxHp;
  const seen: (number | undefined)[] = [max()];
  for (let reset = 0; reset < 5; reset++) { s = after(s, END, END, END); seen.push(max()); }
  expect(seen).toEqual([60, 48, 36, 24, 12, undefined]);
});

// 2026-12-25: "Clear the room and 2 Zombie Process, lyings come in."
it("two of a name with a comma in it keep the name", () => {
  expect(JSON.stringify(observe(game, into("cellar")))).toContain("2 Zombie Process, lying come in");
});

// Regression (counted, 2026-12-25): each new Fork became two as well, and a fight with four of them came to no end.
it("the Forks run out: six new ones come, and no more", () => {
  let s = into("drawer");
  const seen = new Set<number>(), forks = () => enc(s).enemies.filter((e) => e.enemy === "fork");
  for (let turn = 0; turn < 12; turn++) {
    forks().forEach((e) => seen.add(e.uid));
    // All but one of them dead each turn: the one left standing used to bring back as many as there is room for.
    s = structuredClone(s);
    enc(s).enemies.splice(0, enc(s).enemies.length, forks()[0]!);
    s = after(s, END);
  }
  expect(seen.size).toBe(4 + 6);
  expect(forks()).toHaveLength(1);
});

// Regression (counted by the players, 2026-12-26): she called one more each clock reset for ever, and one fight stood still from turn 6 to turn 69.
it("the ants run out: she calls sixty, and then the way to her stays clear", () => {
  let s = into("queen");
  const ants = (): number => enc(s).enemies.filter((e) => e.enemy === "ant").reduce((n, e) => n + e.hp / 2, 0);
  const sweep = (): number => { const n = ants(); s = structuredClone(s); enc(s).enemies.splice(0, enc(s).enemies.length, ...enc(s).enemies.filter((e) => e.enemy !== "ant")); return n; };
  sweep();
  let came = 0;
  for (let turn = 0; turn < 20; turn++) { s = after(s, END); came += sweep(); }
  expect(came).toBe(60);
  s = after(s, END);
  expect(ants()).toBe(0);
});

// The owner, 2026-12-25: "every time you use it it takes another card".
it("the Watchdog wants one card more each time it is fed, whatever the clock says, and bites as hard on every turn it is not", () => {
  let s = into("yard", Array.from({ length: 30 }, () => "fix"));
  const wants = (): number => observeEnemy(s).traits!.find((t) => t.id === "wants")!.n ?? 0;
  const feed = (): void => { const way = observe(game, s).legal.find((l) => l.action.t === "mech" && l.action.payload.startsWith("feed:")); s = after(s, way!.action); };
  const seen: number[] = [], lost: number[] = [];
  for (const fed of [true, true, false, true, false, true]) {
    seen.push(wants());
    for (let n = wants(); fed && n > 0; n--) { expect(wants()).toBe(n); feed(); }
    const was = s.run.hp;
    s = after(s, END);
    lost.push(was - s.run.hp);
  }
  expect(seen).toEqual([1, 2, 3, 3, 4, 4]);
  expect(lost).toEqual([0, 0, 24, 0, 24, 0]);
});
