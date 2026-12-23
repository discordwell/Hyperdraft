// The settings are drawn over the shell's own page by its marks alone (bed.ts): a choice the shell names anew, or puts the
// other way round, would lie there with no snail and no clam, or with one that says the opposite. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/bed.test.tsx

import { createElement } from "react";
import { expect, it } from "vitest";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import { render, testStore } from "../../../../packages/shell/test/helpers.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { LIES } from "../bed.ts";

it("has a thing for every choice in the shell's settings, and a clam for what is on first and off last", () => {
  // One that has sound, or its loudness is not asked for.
  const audio = { sounds: {}, bed: () => null } as unknown as NonNullable<typeof tiny.audio>;
  const html = render(testStore({ game: { ...tiny, audio } }).store, createElement(Settings));
  const choices = [...html.matchAll(/role="radiogroup" aria-label="([^"]+)"[^>]*>(.*?)<\/div>/g)].map(([, name, inner]) => ({ name: name!, of: [...inner!.matchAll(/data-setting="[^"]*-([a-z]+)"/g)].map((x) => x[1]!) }));
  expect(choices.map((c) => c.name).sort()).toEqual([...LIES.grooves, ...LIES.clams].sort());
  for (const c of choices) {
    if (LIES.clams.includes(c.name)) expect(c.of, c.name).toEqual(["on", "off"]);
    else expect(c.of.length, c.name).toBeLessThanOrEqual(4);
  }
});
