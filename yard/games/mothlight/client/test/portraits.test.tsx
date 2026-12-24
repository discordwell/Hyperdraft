// The lanterns and the finds as pictures (skin/portraits.ts): every one has a file, and none is left of what is gone.

import { readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { lanterns, relics } from "../../content/relics.ts";
import { portraits } from "../skin/portraits.ts";

const files = readdirSync(new URL("../pictures/find", import.meta.url)).map((f) => f.replace(/\.webp$/, "")).sort();

it("has a picture for every relic there is, and for every lantern gone out", () => {
  for (const { id } of relics) expect(files, id).toContain(id.replace(/^moth_/, ""));
  for (const { id } of lanterns) expect(files, id).toContain(`${id.replace(/^moth_/, "")}-out`);
});

it("keeps none that is not drawn any more", () => { expect(files).toEqual([...portraits].sort()); });
