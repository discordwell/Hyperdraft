// A picture's own small copy is seen on whatever ground a game's sheet lays behind its pictures (ui/Art.tsx). Regression
// (2026-12-24): one game's sheet lays one by `background: … !important`, and until its cards' pictures came each was a box
// of one colour.

import { beforeEach, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { forgetComing, keepStills } from "../src/art/coming.ts";
import type { ArtTable, GameShape } from "../src/game.ts";
import { Art } from "../src/ui/Art.tsx";
import { mounted } from "./mounted.ts";

const art: ArtTable = { picture: (key) => `${key}.webp`, figure: () => null, standIn: () => () => `<svg xmlns="http://www.w3.org/2000/svg"/>` };

beforeEach(() => {
  forgetComing();
  vi.stubGlobal("Image", class {});
});

it("is laid over it, and a drawing made in code is not", async () => {
  keepStills({ "card/ram.webp": "data:image/webp;base64,AA==" });
  const page = await mounted(
    <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
      <Art artKey="card/ram" w={100} h={50} />
      <Art artKey="card/ewe" w={100} h={50} />
    </StoreContext.Provider>,
  );
  const [ram, ewe] = page.of("img");
  expect(ram!["style background-image"]).toBe('url("data:image/webp;base64,AA==") !important');
  expect(ram!["style background-size"]).toBe("cover !important");
  expect(ewe).not.toHaveProperty("style background-image");
});
