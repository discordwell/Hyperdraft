// How large a tip's words are drawn at the player's own window, 1728 by 934 (2026-12-23, as asked: nothing one has to
// read under 16 px there; the line on how to keep a tip open was 12.5). Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tip-letters.test.ts

import { expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { skinCss } from "../../../../packages/shell/src/theme/css.ts";
import { skins } from "../skin.tsx";

it("draws a mouse's tip at 16 px or more, and its small lines at 14 or more", () => {
  const box = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!box.ok) throw new Error("no box");
  const css = skinCss(skins.skins[0]!);
  const own = [...css.matchAll(/\.tip \{[^}]*--fs-sm: (?:calc\()?(\d+)px/g)].at(-1)!, small = /\.tip \{[^}]*--fs-xs: calc\(var\(--fs-sm\) \* (\d+) \/ (\d+)\)/.exec(css)!;
  const sentence = Number(own[1]) * box.box.scale;
  expect(sentence).toBeGreaterThanOrEqual(16);
  expect((sentence * Number(small[1])) / Number(small[2])).toBeGreaterThanOrEqual(14);
});
