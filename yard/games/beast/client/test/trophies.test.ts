// The trophies as the things they are (skin/trophies.ts): each has a build of its own, so none is left a flat drawing
// among them in a locker. So has each section of the wiki, by the name the wiki's page asks for it (skin/wiki-things.ts).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/trophies.test.ts
import { Box3, MeshBasicMaterial, Vector3 } from "three";
import { expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { entries } from "../../wiki/entries.ts";
import { buildTrophy } from "../skin/trophies.ts";
import { buildSectionThing } from "../skin/wiki-things.ts";

it("builds every trophy the game has", () => {
  const material = new MeshBasicMaterial();
  const ids = Object.keys(game.content.relics);
  expect(ids.length).toBeGreaterThan(50);
  for (const id of ids) {
    const root = buildTrophy(id, material);
    expect(root, id).not.toBeNull();
    const size = new Box3().setFromObject(root!, true).getSize(new Vector3());
    expect(Math.min(size.x, size.y, size.z), id).toBeGreaterThan(5);
  }
});

it("builds the thing of every section of the wiki, large and small", () => {
  const material = new MeshBasicMaterial();
  expect(entries.drawn).toHaveLength(8);
  for (const pic of entries.drawn!) for (const small of [false, true]) expect(buildSectionThing(pic.replace("section/", ""), material, small), pic).not.toBeNull();
});
