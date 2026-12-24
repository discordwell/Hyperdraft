import { beforeAll, expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import type { CaseRoom } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { chipBox, faceBox } from "../../src/encounter/LineBubble.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { slipAt } from "../../src/encounter/Says.tsx";
import { tuneBox } from "../../src/encounter/Tune.tsx";
import { placeWays, roomSpec } from "../../src/encounter/ways.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { CHIP_H, PAYS, SLIP, slipTall } from "../../src/shared/layout/encounter.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame } from "./helpers.ts";

beforeAll(assets);

// Regression (a player, 2026-12-23): at the Other Mr. Sloane's the odd rule's slip lay over the detective's head, and at
// the Undertaker's the sign for the sons who come in lay over the slip's end.
it.each(["the_other_mr_sloane", "the_toll_on_hill_road", "the_eleventh_day_of_the_dance", "coffee_on_the_picket_line_act2", "the_undertaker"])("the odd rule's slip lies over nobody's head, nor over what the band plays or the room does: %s", (id) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, { hard: true }));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
  const { layout } = m;
  const letters = (noir.content.cases[id as CaseId]!.mech!["case"] as CaseRoom).says!.line.length;
  const [size, top] = [SLIP.size * layout.u, PAYS.tabs * layout.u];
  // A file of two steps and the last, as the page measures it.
  const at = slipAt(m, letters, size, { w: 653, h: 100 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(letters, at.w, size, at.beside ? SLIP.foot * size : top) };
  const heads = [faceBox(layout.augie.feet.x, layout.augie.feet.y - layout.augie.height, layout.augie.height), ...layout.enemyFeet.map((f, i) => faceBox(f.x, layout.floor - layout.enemyDrawn[i]!, layout.enemyDrawn[i]!))];
  const tune = tuneBox(m);
  const does = m.enc.scene.at === null ? [] : placeWays(m, [roomSpec(m, m.enc.scene.at)]).map((s) => ({ x: s.over - s.rowW / 2, y: s.foot - CHIP_H * layout.u, w: s.rowW, h: CHIP_H * layout.u }));
  expect(does).toHaveLength(id === "the_undertaker" ? 1 : 0);
  expect([...heads, ...does, ...(tune === null ? [] : [tune])].filter((h) => overlaps(slip, h))).toEqual([]);
  expect(tune !== null).toBe(id === "the_eleventh_day_of_the_dance");
});

it("nor under a man's move on a phone, where the band's sign leaves it no room", () => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_eleventh_day_of_the_dance"));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
  const { layout } = m;
  const letters = (noir.content.cases["the_eleventh_day_of_the_dance" as CaseId]!.mech!["case"] as CaseRoom).says!.line.length;
  const top = 1.6 * PAYS.bare * layout.u;
  const at = slipAt(m, letters, SLIP.phone, { w: 566, h: 80 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(letters, at.w, SLIP.phone, top) };
  expect(layout.chips.map((c) => chipBox(c, layout.u)).filter((c) => overlaps(slip, c))).toEqual([]);
});
