// An end is pulled down as far as the hand goes. The first form of this fight let it down one rung a turn: in half of all first floors the most natural
// first move did nothing, and cost the turn (the owner's agent, 12-24).

import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { type Fight, START, lowBy, turnOver } from "../fight/beam.ts";
import type { Shown } from "../fight/beam.ts";
import { door } from "../fight/door.ts";

const first = (seed: number): Fight => {
  let s = game.rules.newRun({ seed, difficulty: "hard" });
  for (let i = 0; i < 12 && s.place.at !== "fight"; i++) s = (game.rules.step(s, game.rules.legal(s)[0]!.key) as { readonly state: typeof s }).state;
  return (s.place as unknown as { fight: Fight }).fight;
};
const pulled = (f: Fight, e: 0 | 1, to: number): Fight => door.step(f, door.read(f, `lift:${e}=${to}`)!).state;
const seeds = Array.from({ length: 12 }, (_, i) => i + 1);

it("throws somebody on the first floor of every run by a pull of the hand alone, either way", () => {
  for (const seed of seeds) for (const e of [0, 1] as const) expect(pulled(first(seed), e, 1).who.some((w) => w.place < 0), `seed ${seed}, end ${e}`).toBe(true);
});
it("costs nothing where it moves nobody: the end hangs there and is pulled on, or put back", () => {
  const f = seeds.map(first).find((x) => x.who.every((w) => w.id !== "boy"))!, hangs = pulled(f, 0, START - 1);
  expect([hangs.h, hangs.tips, hangs.who]).toEqual([[START - 1, START], f.tips, f.who]);
  expect(pulled(hangs, 0, START).h).toEqual(f.h);
  expect(pulled(hangs, 0, 3).tips).toBe(f.tips - 1);
});
it("asks one strength for each rung an end hangs low when the turn ends, and hangs level again", () => {
  const f = pulled(first(1), 0, 3), log: Shown[] = [];
  expect(lowBy(f, 0)).toBe(START - 3);
  turnOver(f, log);
  expect(log.map((m) => m.ev).find((ev) => ev?.t === "weigh")).toMatchObject({ up: [START - 3, 0] });
  expect(f.h).toEqual([START, START]);
});
