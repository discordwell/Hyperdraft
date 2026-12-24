import { beforeAll, expect, it } from "vitest";
import type { CardUid, CaseId } from "@yard/core";
import type { CaseRoom } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { chipBox, faceBox } from "../../src/encounter/LineBubble.tsx";
import { besideBand, keptFrom } from "../../src/encounter/Found.tsx";
import { placeOf as panelAt } from "../../src/encounter/Inspect.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { slipAt } from "../../src/encounter/Says.tsx";
import { tuneBox, tuneEnd } from "../../src/encounter/Tune.tsx";
import { habitsAt, rowsAt, waysAt } from "../../src/encounter/ways.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { PAYS, SLIP, slipTall } from "../../src/shared/layout/encounter.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame } from "./helpers.ts";

beforeAll(assets);

// Regression (a player, 2026-12-23): at the Other Mr. Sloane's the odd rule's slip lay over the detective's head, and at
// the Undertaker's the sign for the sons who come in lay over the slip's end.
// And (a reader, 2026-12-24) the grey 18 of the man in the cage on its first words, at Down Number Nine.
it.each(["the_other_mr_sloane", "the_toll_on_hill_road", "the_eleventh_day_of_the_dance", "coffee_on_the_picket_line_act2", "the_undertaker", "down_number_nine"])("the odd rule's slip lies over nobody's head, nor over what the band plays, the room does or who comes in would do: %s", (id) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, { hard: true }));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
  const { layout } = m;
  const letters = (noir.content.cases[id as CaseId]!.mech!["case"] as CaseRoom).says!.line.length;
  const [size, top] = [SLIP.size * layout.u, PAYS.tabs * layout.u];
  // A file of two steps and the last, as the page measures it.
  const does = waysAt(m, noir.content, { plan: store.currentSession()!.plan([], false)!, staged: false }, [{ x: layout.band.x, y: layout.band.y, w: 653, h: 100 }]);
  const at = slipAt(m, does, letters, size, { w: 653, h: 100 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(letters, at.w, size, at.beside ? SLIP.foot * size : top) };
  const heads = [faceBox(layout.augie.feet.x, layout.augie.feet.y - layout.augie.height, layout.augie.height), ...layout.enemyFeet.map((f, i) => faceBox(f.x, layout.floor - layout.enemyDrawn[i]!, layout.enemyDrawn[i]!))];
  const tune = tuneBox(m);
  expect(does).toHaveLength(id === "the_undertaker" ? 1 : id === "down_number_nine" ? 2 : 0);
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
  const at = slipAt(m, [], letters, SLIP.phone, { w: 566, h: 80 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(letters, at.w, SLIP.phone, top) };
  expect(layout.chips.map((c) => chipBox(c, layout.u)).filter((c) => overlaps(slip, c))).toEqual([]);
});

// Regression (a reader with a phone, 2026-12-24): the grey 18 of the man who comes up in the cage at Down Number Nine lay
// over the step "Talk the miner out" and its circles, which are what one plans by. The file is long there, and the row
// may stand beside it, not on it.
it("nobody who is still to come stands on the case's file on a phone, in any case", () => {
  const on: string[] = [];
  let rows = 0;
  for (const id of Object.keys(noir.content.cases))
    for (const hard of [false, true]) {
      const { store, clock } = testStore();
      store.load(firstTurnSession(noir, id, hard ? { hard } : {}));
      clock.advance(400);
      const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
      const plan = store.currentSession()!.plan([], false);
      const ways = waysAt(m, noir.content, plan === null ? null : { plan, staged: false }, [m.layout.band]);
      rows += ways.length;
      if (ways.some((w) => overlaps(m.layout.band, w))) on.push(`${id}${hard ? ", Hard" : ""}`);
    }
  expect(on).toEqual([]);
  expect(rows).toBeGreaterThan(50);
});

// Regression (a reader, 2026-12-24): at the Lamplighters' Round the lamp's Exposed 2 lay on the name of a Habit in play.
it.each([[1728, 934], [1440, 900]])("on a desk no room's move and nobody who is still to come stands on the names of the Habits in play, in any case (%i by %i)", (w, h) => {
  const on: string[] = [];
  let rows = 0;
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const at = encounterModel(store.getSnapshot(), frameAt(w, h), noir.content)!;
    const plan = store.currentSession()!.plan([], false);
    for (const n of [2, 4]) {
      const m = { ...at, pv: { ...at.pv, habits: ([9001, 9002, 9003, 9004] as CardUid[]).slice(0, n) } };
      const ways = waysAt(m, noir.content, plan === null ? null : { plan, staged: false }, []);
      rows += ways.length;
      if (ways.some((x) => habitsAt(m).some((r) => overlaps(r, x)))) on.push(`${id}, ${n}`);
    }
  }
  expect(on).toEqual([]);
  expect(rows).toBeGreaterThan(50);
});

// Regression (a reader, 2026-12-24): beside the long file of the Night Exchange the slip with what he found lay on the
// casebook's button. The strip ends where what he keeps and the buttons begin, and the slip then hangs under the file.
it("the slip with what he found keeps off what he keeps and the buttons at the top right", () => {
  const strip = { x: 10, y: 6, w: 1700, h: 78 };
  const buttons = { left: 1506, top: 0, bottom: 62, width: 196 }, kept = { left: 1290, top: 6, bottom: 60, width: 206 };
  expect(keptFrom(strip, [buttons, kept])).toBe(1282);
  expect(besideBand(1306, keptFrom(strip, [buttons, kept]), 1, 1).down).toBe(true);
  // A short file leaves it its place, and a strip lower than the buttons ends at the screen's edge.
  expect(besideBand(640, keptFrom(strip, [buttons, kept]), 1, 1)).toEqual({ down: false, w: 230 });
  expect(keptFrom({ ...strip, y: 70 }, [buttons, kept])).toBe(1710);
});

// Regression (a reader with a phone, 2026-12-24): a held man's panel stood 124 to 218 px wide in the clear column, its WIKI
// and close mark on his name, and was cut off 133 px down.
it("a held man's panel on a phone has room for his name beside its two buttons, reaches down to the hand and lies over no foe, in every case", () => {
  const bad: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
    const p = panelAt(m, "plates");
    const box = { x: p.left, y: p.top, w: p.width, h: p.maxHeight };
    if (p.width < 248 || p.left < 0 || p.top + p.maxHeight > m.layout.hand.y || p.maxHeight < 190 || m.layout.enemySlots.some((e) => overlaps(box, e))) bad.push(id);
  }
  expect(bad).toEqual([]);
});

// Regression (2026-12-24, the pictures of this change): the rule's slip kept clear of one chip over each man's head, and
// lay on the arrow of the next turn before it: "Drop >", at Dutch Albrecht's Funeral; on a phone at the Women at the Gate.
it.each([["dutch_albrechts_funeral", false, 466, 96], ["the_women_at_the_gate", true, 576, 72]] as const)("the odd rule's slip lies on no man's row of chips, the arrow before it included: %s", (id, onPhone, w, h) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, {}));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), onPhone ? phoneFrame() : frameAt(1728, 934), noir.content)!;
  const { layout } = m;
  const letters = (noir.content.cases[id as CaseId]!.mech!["case"] as CaseRoom).says!.line.length;
  const [size, top] = onPhone ? [SLIP.phone, PAYS.tabs * layout.u] : [SLIP.size * layout.u, 1.6 * PAYS.bare * layout.u];
  const at = slipAt(m, [], letters, size, { w, h }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(letters, at.w, size, at.beside ? SLIP.foot * size : top) };
  const rows = rowsAt(m);
  expect(rows.some((r, i) => r.w > chipBox(layout.chips[i]!, layout.u).w)).toBe(true);
  expect(rows.filter((r) => overlaps(slip, r))).toEqual([]);
});

it("a phone's rule sign hangs right of what the band plays, and the slip with what he found right of the sign", () => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_eleventh_day_of_the_dance"));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
  expect(tuneEnd(m)).toBeGreaterThan(160);
  expect(tuneEnd(encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!)).toBe(0);
});
