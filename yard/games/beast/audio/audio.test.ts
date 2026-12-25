// The sounds (table.ts) as they are heard. Peaks, loudness, licences and hashes are `pnpm audio:report --game beast`. From yard/:
//   node_modules/.bin/vitest run --config games/beast/audio/vitest.config.ts

import { expect, it } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { RATE, kWeight } from "../../../packages/client/tools/audio/loudness.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { engineEvents } from "../../../tools/audio/events.ts";
import { auditCues } from "../../../tools/audio/report.ts";
import { EVEN, takesApart } from "../../../tools/audio/takes.ts";
import type { SignKind } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { BEDS } from "./beds.ts";
import { AUDIO_CREDITS } from "./credits.ts";
import type { BeastSound } from "./cues.ts";
import { COMES_SOUND, SOUNDS, bedFor, slam, soundOf } from "./cues.ts";
import { KIND_ENTERS, KIND_LANDS } from "./kinds.ts";
import { PATCHES } from "./patches.ts";
import { audio } from "./table.ts";

const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;

it("whatever happens has a cue, and every cue a sound", () => {
  expect(auditCues(audio, engineEvents()).filter((l) => l.problems.length > 0)).toEqual([]);
});

it("an event the table does not know plays nothing and throws nothing", () => {
  for (const e of [{ e: "mech", by: CAGE, ev: "a new event", n: 1 }, { e: "mech", by: CAGE, ev: "toString", n: 1 }, { e: "mech", by: "another module", ev: "shut", n: 1 }, { e: "a kind not yet in the engine" }]) expect(soundOf(ev(e))).toBeNull();
});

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

// Regression (2026-12-23): of a blow he blocks one take in three was much softer than its brothers.
it("the takes of a sound are as loud as each other", async () => {
  const uneven: string[] = [];
  for (const id of SOUNDS) if ((await takesApart(id, PATCHES[id])) > EVEN) uneven.push(id);
  expect(uneven, "node tools/audio/takes.ts --game beast").toEqual([]);
});

it("every page of a run has music, given to everybody, and the credits name its page", () => {
  const ids = new Set(BEDS.map((b) => b.id)), pages = AUDIO_CREDITS.flatMap((p) => p.lines.map((c) => c.page));
  expect(PAGE_KINDS.flatMap((page) => [null, 1, 2, 3].flatMap((act) => [false, true].map((boss) => bedFor(page, { act, boss })))).filter((id) => !ids.has(id))).toEqual([]);
  expect(BEDS.filter((b) => b.licence !== "CC0" || b.evidence !== b.page.page || !pages.includes(b.evidence)).map((b) => b.id)).toEqual([]);
});
