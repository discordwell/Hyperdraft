// What stands under a painting until it has come (src/shared/ui/Art.tsx).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import { makeReady } from "../../src/shared/assets/ready.ts";
import { artBase, initAssets } from "../../src/shared/assets/resolve.ts";
import { Art } from "../../src/shared/ui/Art.tsx";

const SMALL = "map.harrow.small.webp";
const map = () => renderToStaticMarkup(createElement(Art, { assetKey: "map/harrow", act: 1 }));

beforeAll(async () => {
  // A line on which nothing comes.
  vi.stubGlobal("Image", class {});
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real: { "map.harrow": "map.harrow.webp", "map.harrow.small": SMALL }, standins: {} }), async () => null);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await initAssets(noir.content, async () => null);
});

// Regression (filmed at 75 KB a second, 2026-12-25): the map came half a second before its small copy did, which was then
// never shown: a blur for six seconds more, until the painting's own megabyte was in.
it("a small copy still on its way is shown as it comes, over the blur", () => {
  expect(map()).not.toContain(SMALL);
  void makeReady(`${artBase()}${SMALL}`);
  expect(map()).toMatch(/url\([^)]*map\.harrow\.small\.webp\), url\(data:image\/webp/);
});
