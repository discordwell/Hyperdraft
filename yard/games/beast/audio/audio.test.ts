// What was asked of the sounds (table.ts), and one that was heard wrong. Cues, takes, peaks, loudness and licences are `pnpm audio:report --game beast`
// and `node tools/audio/takes.ts --game beast`. From yard/:
//   node_modules/.bin/vitest run --config games/beast/audio/vitest.config.ts

import { expect, it } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { RATE, kWeight } from "../../../packages/client/tools/audio/loudness.ts";
import type { SignKind } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import type { BeastSound } from "./cues.ts";
import { COMES_SOUND, slam, soundOf } from "./cues.ts";
import { KIND_ENTERS, KIND_LANDS } from "./kinds.ts";
import { audio } from "./table.ts";

const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;

// 2026-12-23: winding up was heard as running.
it("a thing that winds up is not heard as one that runs", () => {
  const sign = (kind: SignKind) => soundOf(ev({ e: "mech", by: CAGE, ev: "sign", n: 1, about: { own: { foe: 1, kind, on: { thing: 1 } } } }));
  expect(sign("winds")).not.toBeNull();
  expect(sign("winds")).not.toBe(sign("slips"));
});

// As asked, 2026-12-22: the slam climbs in sound as it does in size.
it("a door on more of them is heard lower, longer and louder", async () => {
  const forces = [0, 0.25, 0.5, 0.75, 1];
  const loud = await Promise.all(forces.map(async (force) => {
    let sum = 0;
    for (const s of slam(force)) for (const v of await audio.render(s.sound, 0)) sum += (v * 10 ** ((s.gain ?? 0) / 20)) ** 2 / (s.rate ?? 1);
    return sum;
  }));
  const rates = forces.map((f) => slam(f)[0]!.rate!);
  expect([loud, rates]).toEqual([[...loud].sort((a, b) => a - b), [...rates].sort((a, b) => b - a)]);
  expect([loud[0]! < loud[4]!, rates[0]! > rates[4]!]).toEqual([true, true]);
});

// As asked, 2026-12-23: who hits him is heard under how hard.
it("a kind's landing lies well under the blow, and nobody comes or walks in louder than a blow", async () => {
  const loudest = async (id: BeastSound): Promise<number> => {
    const x = kWeight(await audio.render(id, 0)), w = RATE / 10;
    let run = 0, best = 0;
    for (let i = 0; i < x.length; i++) best = Math.max(best, (run += x[i]! ** 2 - (i < w ? 0 : x[i - w]! ** 2)));
    return best;
  };
  const blow = await loudest("hit.beast"), over: string[] = [];
  for (const id of KIND_LANDS) if ((await loudest(id)) > blow / 2) over.push(id);
  for (const id of [...Object.values(COMES_SOUND), ...KIND_ENTERS]) if ((await loudest(id)) > blow) over.push(id);
  expect(over).toEqual([]);
});
