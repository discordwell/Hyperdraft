// How loud a session of the game is, as the page mixes it (tools/audio/session.ts): title, a new run, the first fight, its
// reward, the map, a shop, a boss and the end, played once on the page and kept as the calls its sound was given
// (audio/session.json). 2026-12-23, as asked: "One loudness for all games: a whole session at -20 LUFS, give or take 1.5,
// its peak under -1 dB". What moves it is the master gain (client/audio.ts `mix`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LOUD, integrated, mix, truePeak, type Session } from "../../../../tools/audio/session.ts";
import type { Settings } from "../../../../packages/shell/src/game.ts";
import { BEDS } from "../../audio/beds.ts";
import { audioOf } from "../audio.ts";

const PLAYED = JSON.parse(readFileSync(join(import.meta.dirname, "../../audio/session.json"), "utf8")) as Session & { readonly settings: Settings };

it("is as loud as every game's, and never over its peak", async () => {
  const mixed = await mix(audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }]))), PLAYED, PLAYED.settings);
  expect(Math.abs(integrated(mixed) - LOUD.session)).toBeLessThan(LOUD.within);
  expect(truePeak(mixed)).toBeLessThan(LOUD.peak);
});
