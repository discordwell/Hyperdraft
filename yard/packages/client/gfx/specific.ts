// Checks one frame alone needs (a state drawn, held to what that state must show): ported from room.spec, which loaded
// these states and read them. Each names the frame it reads and runs at every size the frame is drawn.

import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";

type Specific = { readonly frame: string; readonly name: string; readonly check: (page: Page) => Promise<string[]> };

const count = async (page: Page, sel: string, n: number, what: string): Promise<string[]> => ((await page.locator(sel).count()) === n ? [] : [`${what}: ${await page.locator(sel).count()} of ${sel}, not ${n}`]);

export const SPECIFIC: readonly Specific[] = [
  {
    frame: "ex/client-sorkin-runner@start",
    name: "the rival's meter",
    check: async (page) => [...(await count(page, "[data-region=rival][data-meter-face=runner][data-meter-end=clue]", 1, "the meter with the runner's face and the clue at its end")), ...(await count(page, "[data-region=rival] [data-face=runner]", 1, "the runner's face on the meter"))],
  },
  {
    frame: "ex/client-pier-nine@start",
    name: "Pier Nine's coin and water",
    check: async (page) => {
      const out = await count(page, "[data-reward=coin][data-reward-n='+10']", 1, "the glovebox's coin and +10");
      const row = page.locator("[data-scene-chips][data-scene-at=hazard]");
      if ((await row.count()) === 0) return [...out, "the cold water draws no chip on its hazard"];
      // Over the water's spot as the content stages it, in the picture the app box draws.
      const b = (await row.boundingBox())!;
      const o = (await page.evaluate("window.__yard.observation()")) as Observation;
      if (o.screen.view !== "encounter" || o.screen.scene.at === null) return [...out, "no hazard"];
      const spot = typeof o.screen.scene.at === "number" ? o.screen.scene.at : o.screen.scene.at.x;
      const app = (await page.locator("[data-region=app]").boundingBox())!;
      const vw = page.viewportSize()!.width;
      const off = Math.abs((b.x + b.width / 2) / vw - (app.x + spot * app.width) / vw);
      return off < 0.03 ? out : [...out, `the water's chip stands ${off.toFixed(3)} of the screen off its spot ${spot}`];
    },
  },
];

export function specificFor(frame: string, _size: { readonly width: number }): readonly Specific[] {
  return SPECIFIC.filter((s) => s.frame === frame);
}
