// Two of a kind in one room are two different ones (skin/prisoners.ts). The pigs of the Showers never were: there were two to
// choose from, by their place in the row, and a guard stands between them (2026-12-24).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/twins.test.ts

import { expect, it } from "vitest";
import { ACT_ONE_PIECES } from "../../content/act1/index.ts";
import { ACT_TWO_PIECES } from "../../content/act2/index.ts";
import { ACT_THREE_PIECES } from "../../content/act3/index.ts";
import { thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { dressedAs } from "../skin/prisoners.ts";

/** Not mended yet: there are two gorillas, and an overall goes round between them. Out of here once there is a third. */
const TWINS_YET = ["laundry: gorilla"];

it("deals no room where two of a kind are the same one, unless there are more of them than there are to choose from", () => {
  const twins = [...ACT_ONE_PIECES, ...ACT_TWO_PIECES, ...ACT_THREE_PIECES].flatMap((room) => [room.things, ...[room.then ?? []].flat().map((next): readonly string[] => next.things)].flatMap((row) => [...new Set(row)].filter((key) => {
    const art = look.figureArt(thingId(key)), many = new Set(Array.from({ length: 12 }, (_, n) => dressedAs(art, n))).size, here = row.flatMap((k, n) => (k === key ? [dressedAs(art, n)] : []));
    return many > 1 && here.length <= many && new Set(here).size < here.length;
  }).map((key) => `${room.key}: ${key}`)));
  expect(twins).toEqual(TWINS_YET);
});
