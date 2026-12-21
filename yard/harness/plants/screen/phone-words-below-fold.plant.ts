// Small words below a list's fold (the YARD kit, DESIGN 1.1; the verifier's probe, round 2, 2026-12-19): a shop page lays
// its wares in a list laid out to scroll down, and at the list's end, out of view at rest, are words drawn at 9 CSS px.
// The frame facts read the words in view alone; the phone walker reads these where a finger scrolls the list to them.
// `screen.phone-fits` must fail them.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-words-below-fold",
  rows: ["LN4013"],
  what: "a phone page whose list, laid out to scroll down, holds below its fold words drawn at 9 CSS px",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.phone.scrolledWords.push({ text: "small print at the end of the list", kind: "screen", font: 9, in: "region:fence" });
      }),
    };
  },
};

export default plant;
