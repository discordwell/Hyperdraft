// The ways a title begins (app/begins.ts): which one is lit, off what a browser keeps, as the title before the script reads it.

import { expect, it } from "vitest";
import { litWay, playedHere } from "../src/app/begins.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

it("lights the run to go on with, else what he played last, else the tutorial", () => {
  expect(litWay({ goesOn: true, played: true, last: "hard" })).toBe("continue");
  expect(litWay({ goesOn: false, played: true, last: "hard" })).toBe("hard");
  expect(litWay({ goesOn: false, played: true, last: "regular" })).toBe("regular");
  expect(litWay({ goesOn: false, played: false, last: "regular" })).toBe("tutorial");
});

it("knows whoever has begun a run, and nobody new", () => {
  const storage = memoryStore(), { store } = testStore({ storage });
  expect([playedHere(null, tiny.ns), playedHere(storage, tiny.ns)]).toEqual([false, false]);
  store.newRun("regular");
  expect(playedHere(storage, tiny.ns)).toBe(true);
});
