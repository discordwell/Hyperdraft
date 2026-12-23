// Which of a page's frames stands on the sheet of all games side by side (film/games.ts).

import { expect, it } from "vitest";
import { frameFor } from "../film/games.ts";

const frame = (id: string, ...tags: string[]) => ({ id, tags, save: {} });

it("takes each page as it is found, under either name the shell's games give it", () => {
  const frames = [frame("intro", "page:fight", "intro"), frame("hit", "page:fight", "moment:hit"), frame("fight-1", "page:fight"), frame("smith", "page:service"), frame("shop-1", "page:service"), frame("talk", "page:board", "seam:0"), frame("road", "page:board"), frame("pause", "page:run", "drawer:settings")];
  expect(["fight", "map", "reward", "shop", "settings", "title"].map((s) => frameFor(s, frames)?.id ?? null)).toEqual(["fight-1", "road", null, "shop-1", "pause", null]);
});
