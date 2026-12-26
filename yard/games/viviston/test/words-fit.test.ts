// The word of a people's weapons is explained among a part's own words while it is new, and every page reckons its room with it. It was not counted, and in the lists, at the
// docks and over the wrecks the last lines lay on the hands (found 2026-12-26).
import { expect, test } from "vitest";
import { faceOf } from "../client/face.ts";
import { highIn } from "../client/fit.ts";
import { book } from "../content/index.ts";
import { traitOf } from "../content/parts/peoples.ts";

test("a part takes as much room as all that is read on it, its people's word explained", () => {
  const all = Object.keys(book.cards).filter((id) => { const word = traitOf(id); return word !== undefined && faceOf({ id, way: null }).text.startsWith(`${word.name}. `); });
  expect(all.length).toBeGreaterThan(10);
  for (const id of all) { const face = faceOf({ id, way: null }), whole = `${traitOf(id)!.text} ${face.text}`; for (const wide of [150, 210, 300]) expect(highIn(face, wide, 16, 1.2), id).toBe(highIn({ name: face.name, way: null, text: whole }, wide, 16, 1.2)); }
});
