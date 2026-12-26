// What was wrong with the pictures for whoever played. How a thing looks has no test.

import { expect, it } from "vitest";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { animalOf } from "../skin/roster.ts";
import { install } from "./pen.ts";

install();
const { model } = await import("../skin/figures.ts");
const { bonesOf, bottomPlate, plateKind } = await import("../skin/places.ts");
const { rig, sample } = await import("../skin/poses.ts");

it("Maren has every arm back as it was once her ink comes down (2026-12-23: the one that holds it lay under her as a black blot)", () => {
  const her = rig(false);
  const rest = sample("idle", 0);
  model(her, "maren", "blue");
  const sizes = (): readonly number[][] => {
    const all: number[][] = [];
    her.body.traverse((o) => all.push(o.scale.toArray()));
    return all;
  };
  her.hold({ ...rest, inks: 0 });
  const before = sizes();
  for (let i = 0; i < 40; i++) her.hold({ ...rest, inks: 1 });
  her.hold({ ...rest, inks: 0 });
  expect(sizes()).toEqual(before);
});

it("no fight before the turn of the story shows the old bones as ribs, which gives it away (2026-12-19)", () => {
  const turn = story.scenes.find((s) => s.key === story.spine.turn?.scene)!;
  const fights = story.scenes.filter((s) => s.act === 3 && s.fight && s.day < turn.day);
  expect(fights.map((s) => bonesOf(plateKind(bottomPlate(s.day))))).toEqual(fights.map(() => "ridge"));
  expect(fights.length).toBeGreaterThan(0);
});

it("no hunter stands there as the animal of another foe (2026-12-22: the Dragonfish and the Loosejaw both stood as the Gulper)", () => {
  const foes = Object.values(game.content.enemies).map(({ id, name }) => ({ name, hunts: id.startsWith("hunter_"), animal: animalOf("foe", id) }));
  const shared = foes.filter((a) => a.hunts && foes.some((b) => b.animal === a.animal && b.name !== a.name));
  expect(shared.map((a) => `${a.name}: ${a.animal}`)).toEqual([]);
});
