// The trophies as the things they are (skin/trophies.ts): each has a build of its own, so none is left a flat drawing
// among them in a locker. So has each section of the wiki, by the name the wiki's page asks for it (skin/wiki-things.ts).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/trophies.test.ts
import { Box3, MeshBasicMaterial, Vector3 } from "three";
import { expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { buildTrophy } from "../skin/trophies.ts";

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

