// What a player on a slow line sees before a picture has come is its small copy, which the build writes into the page with the title.
// Regression (2026-12-23): at 75 KB a second half the title stood empty for ten seconds, and the first fight for fourteen.
import { expect, test } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { clientForEarly } from "../../../../packages/shell/node/early.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";

const NEW = { save: false, runs: 0, streak: false, device: null } as const;

test("the page has the title's pictures and those of the first pages in small", async () => {
  const { client, other } = await clientForEarly(readManifest("moult"));
  for (const [w, h] of [[1728, 934], [844, 390]] as const) {
    const fit = boxOf({ w, h }, client.forms ?? [], undefined, client.fillsWindow === true);
    if (!fit.ok) throw new Error(`no title at ${w} by ${h}`);
    const shown = other.shownOn([other.titleOf(client, NEW)], [fit.box]).pictures, brought = [...shown.keys()].map((url) => url.replace(/^.*\/(pictures|pic)\/(book\/)?|\.webp$/g, ""));
    expect(brought).toEqual(expect.arrayContaining([
      "page/her", "hanger-wood", "scene/open-1", // the title and the story's first picture
      "hero/idle", "foe/watchman/rest", // the first fight
      "foe/stag/rest", "foe/wallfish/rest", "foe/hornet/rest", // one of them is in the first map's crown
    ]));
    // The build makes each a third as wide: hers is large on that page, and has to be made out.
    expect([...shown].find(([url]) => url.includes("page/her"))![1] / 3).toBeGreaterThan(150);
  }
});
