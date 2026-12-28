// Nothing that is still to be painted reaches a player, and no two things are taken for one another. How a picture looks is judged by eye.
import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { standIn } from "../client/peoples.ts";
import { CARDS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { FLANK } from "../look/flank.ts";
import { gripOf, ownOf } from "../look/grips.ts";
import { inFight, partIn, partOf, pieceIn, standsIn } from "../look/parts.ts";

const there = (path: string): boolean => existsSync(new URL(`../${path}.webp`, import.meta.url)), parts = Object.keys(CARDS), twice = (all: readonly string[]): readonly string[] => all.filter((q, i) => all.indexOf(q) !== i);

// 2026-12-23: a ship was a dark shape, and a part lay on her strip like somebody's bare legs; 2026-12-24: the last five hands were photographs of the old look. She begins with the four that have no piece, and they never come to a seat.
test("every ship has a painting, and every part a hand and a piece for her strip", () => {
  expect(Object.keys(KINDS).filter((id) => !there(`art/foe/${standIn(id)}`))).toEqual([]);
  expect(parts.filter((id) => partIn(id) === null)).toEqual(["palm"]);
  expect(parts.filter((id) => !there(`look/art/seat-${id}`)).toSorted()).toEqual(["greatArm", "palm", "seam", "sling"]);
});

// 2026-12-23: Cradle, Scar Bud and Submission Hold were three times one plain hand; 2026-12-24: hands that looked the same were taken for each other in two fights.
test("no two parts are held out as one picture, and no two hands have one in a fight", () => {
  const own = parts.filter((id) => !standsIn(id)); expect(twice(own.map((id) => partIn(id)?.src ?? pieceIn(id) ?? id))).toEqual([]);
  const inFights = own.filter((id) => id !== "palm" && inFight(id) === partOf(id)).map((id) => { const tool = gripOf(id); return tool === null ? (ownOf(id) ?? `${id} has none`) : (["grip", "part"].map((of) => `${of}-${tool}`).find((q) => there(`look/art/${q}`)) ?? `${id} has none`); });
  expect(inFights.filter((q) => q.endsWith("has none"))).toEqual([]); expect(twice(inFights)).toEqual([]);
});

// Regression (reported 2026-12-26): a wound opened in the wall beside its bay, and whoever saw it could not tell of which of the two it was.
test("a wound opens inside its own bay, and no piece lies on it", () => {
  const { at, seats } = FLANK.bays!;
  FLANK.cuts!.forEach((cut, rib) => {
    const { x, wide } = at[rib]!.storeys[1]; expect(Math.abs(cut.x - x) + cut.wide / 2, `bay ${rib}`).toBeLessThan(wide / 2);
    expect(seats.filter((q) => Math.abs(q.x - cut.x) < (q.wide + cut.wide) / 2 - 0.5), `bay ${rib}`).toEqual([]);
  });
});
