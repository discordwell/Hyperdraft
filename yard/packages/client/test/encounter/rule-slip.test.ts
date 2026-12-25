import { createElement } from "react";
import { beforeAll, expect, it, vi } from "vitest";
import type { Action, CardUid, CaseId, EncounterView, TuningName } from "@yard/core";
import type { CaseRoom, CaseView } from "@yard/mechanics";
import { WITNESSES, noir } from "@yard/content-noir";
import { chipBox, faceBox } from "../../src/encounter/LineBubble.tsx";
import { besideBand, keptFrom } from "../../src/encounter/Found.tsx";
import { placeOf as panelAt } from "../../src/encounter/Inspect.tsx";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { ruleWords } from "../../src/encounter/RuleSign.tsx";
import { onHimNow, slipAt, slipRect, UnderFile } from "../../src/encounter/Says.tsx";
import { nameSize, namesAt } from "../../src/encounter/Standers.tsx";
import { tellerWords } from "../../src/encounter/telling.tsx";
import { tuneBox, tuneEnd } from "../../src/encounter/Tune.tsx";
import type { ScreenPlan } from "../../src/encounter/plan.ts";
import { bareOf, habitsAt, payRect, placeWays, roomSpec, rowsAt, standSpec, waysAt } from "../../src/encounter/ways.ts";
import { StoreContext, useSnap } from "../../src/shared/app/context.tsx";
import { firstTurnSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { BAND, PAYS, SLIP, slipTall } from "../../src/shared/layout/encounter.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { STEP_LINE } from "../../src/run/hub/notes.ts";
import { sizesDown, textPx } from "../../src/shared/theme/text.ts";
import { mounted } from "../../../shell/test/mounted.ts";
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
  const words = (noir.content.cases[id as CaseId]!.mech!["case"] as CaseRoom).says!.line;
  const [size, top] = [SLIP.size * layout.u, PAYS.tabs * layout.u];
  // A file of two steps and the last, as the page measures it.
  const does = waysAt(m, noir.content, { plan: store.currentSession()!.plan([], false)!, staged: false }, [{ x: layout.band.x, y: layout.band.y, w: 653, h: 100 }]);
  const at = slipAt(m, does, words, [size], { w: 653, h: 100 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(words, at.w, size, at.beside ? SLIP.foot * size : top) };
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
  const words = (noir.content.cases["the_eleventh_day_of_the_dance" as CaseId]!.mech!["case"] as CaseRoom).says!.line;
  const top = 1.6 * PAYS.bare * layout.u;
  const at = slipAt(m, [], words, [SLIP.phone], { w: 566, h: 80 }, top);
  const slip = { x: layout.band.x + at.x, y: layout.band.y + at.y, w: at.w, h: slipTall(words, at.w, SLIP.phone, top) };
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

// Regression (seen on a phone, 2026-12-24): in the rats' cellar the chute's sign lay on the detective's head, turn after turn.
it.each([[844, 390], [932, 430], [667, 375]])("nor does any sign of the room, or of who comes in, lie on the detective's head, under a file as short as a phone draws it (%i by %i)", (w, h) => {
  const on: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), phoneFrame(w, h), noir.content)!;
    const { feet, height } = m.layout.augie;
    const ways = waysAt(m, noir.content, { plan: store.currentSession()!.plan([], false)!, staged: false }, [{ x: m.layout.band.x, y: 0, w: 261, h: 72 }]);
    if (ways.some((s) => overlaps(faceBox(feet.x, feet.y - height, height), s))) on.push(id);
  }
  expect(on).toEqual([]);
});

// Regression (a first player on a phone, 2026-12-24): at a rush job the plate of the rat who comes in lay on the clock's 1/3,
// in the turn the three are planned by it.
it.each([[844, 390], [932, 430], [667, 375]])("nor on what a rush job pays and the turn it pays by, nor there on anybody's move (%i by %i)", (w, h) => {
  const on: string[] = [];
  let rows = 0;
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, { job: "rush_job" }));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), phoneFrame(w, h), noir.content)!;
    const ways = waysAt(m, noir.content, { plan: store.currentSession()!.plan([], false)!, staged: false }, [{ x: m.layout.band.x, y: 0, w: 261, h: 72 }]);
    rows += ways.length;
    if (ways.some((s) => [payRect(m)!, ...rowsAt(m)].some((r) => overlaps(s, r)))) on.push(id);
  }
  expect(on).toEqual([]);
  expect(rows).toBeGreaterThan(20);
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

// Regression (a player, 2026-12-24): on the Mayor's Special, before the file was drawn, the room's clock was placed over the
// tags of what his speech does as it is filled.
it.each([[1728, 934], [1440, 900]])("on a desk no room's sign stands on the tags that hang from the steps, in any case (%i by %i)", (w, h) => {
  const on: string[] = [];
  let rooms = 0;
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), frameAt(w, h), noir.content)!;
    const { at, intent } = m.enc.scene;
    if (at === null || intent === null || !m.enc.beats.some((b) => b.steps.some((s) => s.onFillParts.length > 0))) continue;
    rooms++;
    // A tag hangs BAND.tab under its tile, and the file ends BAND.pad under it.
    if (overlaps(waysAt(m, noir.content, null, [])[0]!, { ...m.layout.band, h: m.layout.band.h + (BAND.tab - BAND.pad) * m.layout.u })) on.push(id);
  }
  expect(on).toEqual([]);
  expect(rooms).toBeGreaterThan(5);
});

// Regression (a reader, 2026-12-24): beside the long file of the Night Exchange the slip with what he found lay on the
// casebook's button. The strip ends where what he keeps and the buttons begin, and the slip then hangs under the file.
it("the slip with what he found keeps off what he keeps and the buttons at the top right", () => {
  const strip = { x: 10, y: 6, w: 1700, h: 78 };
  const buttons = { left: 1506, top: 0, bottom: 62, width: 196 }, kept = { left: 1290, top: 6, bottom: 60, width: 206 };
  expect(keptFrom(strip, [buttons, kept])).toBe(1282);
  expect(besideBand(1306, keptFrom(strip, [buttons, kept]), [100], 1).down).toBe(true);
  // A short file leaves it its place, and a strip lower than the buttons ends at the screen's edge.
  expect(besideBand(640, keptFrom(strip, [buttons, kept]), [100], 1).down).toBe(false);
  expect(keptFrom({ ...strip, y: 70 }, [buttons, kept])).toBe(1710);
});

// Regression (a phone, 2026-12-25): of two slips at once the longer lost its first row and its last.
it("two slips with what he found are each as wide as their words need, or hang under the file", () => {
  const needs = [140, 290];
  const at = besideBand(0, 460, needs, 1);
  expect(at.down).toBe(false);
  expect(at.w.every((w, i) => w >= needs[i]!)).toBe(true);
  expect(at.w[0]! + at.w[1]!).toBeLessThanOrEqual(460);
  expect(besideBand(0, 400, needs, 1).down).toBe(true);
});

// Regression (a reader with a phone, 2026-12-24): a held man's panel stood 124 to 218 px wide in the clear column, its WIKI
// and close mark on his name, and was cut off 133 px down. It has 176 px over a hand whose tabs show their pictures.
it("a held man's panel on a phone has room for his name beside its two buttons, reaches down to the hand and lies over no foe, in every case", () => {
  const bad: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
    const p = panelAt(m, "plates");
    const box = { x: p.left, y: p.top, w: p.width, h: p.maxHeight };
    if (p.width < 248 || p.left < 0 || p.top + p.maxHeight > m.layout.hand.y || p.maxHeight < 170 || m.layout.enemySlots.some((e) => overlaps(box, e))) bad.push(id);
  }
  expect(bad).toEqual([]);
});

// Regression (2026-12-24, the pictures of this change): the rule's slip kept clear of one chip over each man's head, and
// the arrow of the next turn before it lay on the slip's words, "Drop >", at Dutch Albrecht's Funeral; on a phone, where
// a head cost it as much as a chip, a row lay on it in many cases. The chips are drawn over it, so it goes over a head first.
// The owner, 2026-12-24: at Settings' largest words nothing lies over a number.
const OPENS = ["somebodys_been_in_her_room", "night_court", "fulton_street_at_dawn", "box_forty_one"];
it.each(["normal", "large", "largest"] as const)("the odd rule's slip lies under no row of chips, a man's own, the room's or who comes in's, in any case that has a place for it, its words %s", (text) => {
  // Big Sal's row and his Goon's fill the strip.
  const nowhere = new Set(["desk big_sals_back_office"]);
  const on = new Set<string>();
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.setSettings({ text });
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const rule = (noir.content.cases[id as CaseId]!.mech?.["case"] as CaseRoom | undefined)?.says?.line;
    // What is different in a run somebody else tells lies there first in the cases a run opens on.
    const said = [...(rule === undefined ? [] : [rule]), ...(OPENS.includes(id) ? Object.values(WITNESSES).flatMap((w) => (w.first === undefined ? [] : [tellerWords(w.first)])) : [])];
    const plan = store.currentSession()!.plan([], false)!;
    // A short file and a long one, as the page measures them.
    for (const line of said) for (const [form, frame, w, h] of [["desk", frameAt(1728, 934), 466, 96], ["desk", frameAt(1728, 934), 880, 104], ["phone", phoneFrame(), 245, 66], ["phone", phoneFrame(), 353, 82], ["phone", phoneFrame(), 420, 76], ["phone", phoneFrame(), 576, 72]] as const) {
      const m = encounterModel(store.getSnapshot(), frame, noir.content)!;
      const { band, u } = m.layout;
      const [sizes, top] = form === "phone" ? [sizesDown(SLIP.phone, textPx(SLIP.phone, text)), PAYS.tabs * u] : [sizesDown(SLIP.size, textPx(SLIP.size, text)).map((px) => px * u), 1.6 * PAYS.bare * u];
      const ways = waysAt(m, noir.content, { plan, staged: false }, [{ x: band.x, y: band.y, w, h }]);
      const at = slipAt(m, ways, line, sizes, { w, h }, top);
      const slip = { x: band.x + at.x, y: band.y + at.y, w: at.w, h: slipTall(line, at.w, at.size, at.top) };
      // Where the Mayor's four fill a phone's strip, the room's sign stands on the slip's blank head, its words under it.
      const words = at.top > top ? { ...slip, y: slip.y + at.top, h: slip.h - at.top } : slip;
      // A room that acts at no place of its own has its sign in the lane: the clock in the Ragman's Vault.
      const { scene } = m.enc, lane = m.layout.scene;
      const sign = scene.at === null && scene.intent !== null ? [{ x: lane.x + lane.w / 2 - 20 * u, y: lane.y + lane.h - 30 * u, w: 40 * u, h: 30 * u }] : [];
      if (rowsAt(m, { x: band.x, y: band.y, w, h }).some((r) => overlaps(slip, r)) || [...ways, ...sign].some((r) => overlaps(words, r))) on.add(`${form} ${id}`);
    }
  }
  expect([...on].filter((x) => !nowhere.has(x))).toEqual([]);
});

// Regression (a player with a phone, 2026-12-24): his health hung under the odd rule's slip in the first turn, went up 73
// to 109 px as the second began, and lay on what the band plays in the Dance.
it.each(["normal", "largest"] as const)("on a phone his health keeps its place from the first turn on, off the slip and off what the band plays, in every case, the words %s", (text) => {
  const bad: string[] = [];
  let slips = 0;
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.setSettings({ text });
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    const snap = store.getSnapshot();
    const first = encounterModel(snap, phoneFrame(), noir.content)!;
    const second = encounterModel({ ...snap, encounter: { ...snap.encounter!, turn: 2 } }, phoneFrame(), noir.content)!;
    const health = first.layout.health!;
    if (JSON.stringify(second.layout.health) !== JSON.stringify(health)) bad.push(`${id}: it goes`);
    // The band's sign on a phone hangs from the stage's top, 38 px tall.
    if (overlaps(health, { x: 0, y: first.layout.stage.y, w: tuneEnd(first), h: 38 })) bad.push(`${id}: on the tune`);
    const words = (noir.content.cases[id as CaseId]!.mech?.["case"] as CaseRoom | undefined)?.says?.line;
    if (words === undefined) continue;
    slips++;
    const { band, u } = first.layout;
    // A file of one step, as at Ring the Bell, and longer ones.
    for (const [w, h, top] of [[180, 66, 1.6 * PAYS.bare * u], [245, 66, 1.6 * PAYS.bare * u], [420, 76, PAYS.tabs * u]] as const) {
      const at = slipAt(first, [], words, sizesDown(SLIP.phone, textPx(SLIP.phone, text)), { w, h }, top);
      if (overlaps(health, { x: band.x + at.x, y: band.y + at.y, w: at.w, h: slipTall(words, at.w, at.size, top) })) bad.push(`${id}: under the slip of a file ${w} wide`);
      // Larger words never bring its foot down on the bar of his health.
      if (at.size > SLIP.phone && band.y + at.y + slipTall(words, at.w, at.size, at.top) > first.layout.playerPlate.y) bad.push(`${id}: on his health's bar from a file ${w} wide`);
    }
  }
  expect(bad).toEqual([]);
  expect(slips).toBeGreaterThan(50);
});

it("a phone's rule sign hangs right of what the band plays, and the slip with what he found right of the sign", () => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_eleventh_day_of_the_dance"));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
  expect(tuneEnd(m)).toBeGreaterThan(160);
  expect(tuneEnd(encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!)).toBe(0);
});

// Regression (seen on a phone, 2026-12-24): in the Midnight Incline, every move hidden and both men stopped by what he spent, the
// five who come in kept off the places of those two, over whom nothing stood, and two of the five lay on one another.
it("five who come in stand side by side on a phone where the men who stand there show nothing", () => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_midnight_incline"));
  clock.advance(400);
  const seen = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
  const m = { ...seen, enc: { ...seen.enc, intentsHidden: true } };
  const plan = { staged: true, plan: { actors: m.enc.enemies.map((e) => ({ uid: e.uid, arrival: null, acts: false })) } } as unknown as ScreenPlan;
  // Beside the room's own sign, at the right.
  const come = [roomSpec(m, m.enc.scene.at!), ...Array.from({ length: 5 }, () => standSpec(m, [], null, 1))];
  const rows = placeWays(m, come, undefined, bareOf(m, plan)).map((s) => ({ x: s.over - s.rowW / 2, y: s.foot - 20, w: s.rowW, h: 20 }));
  expect(rows.flatMap((a, i) => rows.slice(i + 1).filter((b) => overlaps(a, b)))).toEqual([]);
  expect(bareOf(m, { ...plan, staged: false })).not.toContain(true);
});

// Regression (a first player on a phone, 2026-12-24): that line lay over the detective's head and chest until the first press.
it.each([[844, 390], [932, 430]])("nor on a phone on the detective's head, with the file down to his last step (%i by %i)", (w, h) => {
  for (const id of ["three_minutes_with_victor", "captain_royce"]) {
    const state = structuredClone(firstTurnState(noir, id, {}));
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.turn = 4;
    for (const b of state.screen.enc.progress.beats) for (const s of b.steps) if (s.def.goals.every((g) => g.goal === "symbols")) s.filled = true;
    const { store, clock } = testStore();
    store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), phoneFrame(w, h), noir.content)!;
    const { band, augie, u, chips } = m.layout;
    for (const file of [250, 350, 450]) {
      const [words, top] = [onHimNow(6), 1.6 * PAYS.bare * u];
      const at = slipAt(m, [], words, [SLIP.phone], { w: file, h: 72 }, top);
      const slip = { x: band.x + at.x, y: band.y + at.y, w: at.w, h: slipTall(words, at.w, SLIP.phone, top) };
      expect([faceBox(augie.feet.x, augie.feet.y - augie.height, augie.height), ...chips.map((c) => chipBox(c, u))].filter((r) => overlaps(slip, r)), id).toEqual([]);
    }
  }
});

// Regression (seen on the page, 2026-12-24): the slip that says any symbol goes on Captain Royce now came out under the
// names of the Habits in play, and one read "goes on him too, is health".
it.each([[1728, 934], [1440, 900]])("the line said as a man's own step opens lies on no Habit in play (%i by %i)", (w, h) => {
  const line = onHimNow(6);
  for (const id of ["captain_royce", "the_ledger_cage", "sorkins_vault", "the_roofs", "the_school_on_cable_street", "three_minutes_with_victor", "soldier_dace"]) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, {}));
    clock.advance(400);
    // From turn 2 on the names stand right under the file.
    store.press(store.endTurnKey()!);
    store.timeline.finish();
    const at = encounterModel(store.getSnapshot(), frameAt(w, h), noir.content)!;
    expect(at.enc.turn).toBe(2);
    for (const n of [1, 2, 4]) {
      const m = { ...at, pv: { ...at.pv, habits: ([9001, 9002, 9003, 9004] as CardUid[]).slice(0, n) } };
      const { layout } = m;
      const [size, top] = [SLIP.size * layout.u, 1.6 * PAYS.bare * layout.u];
      const file = { w: 458 * layout.u, h: 100 * layout.u };
      const lies = slipAt(m, [], line, [size], file, top);
      const slip = { x: layout.band.x + lies.x, y: layout.band.y + lies.y + (lies.beside ? 0 : lies.top), w: lies.w, h: slipTall(line, lies.w, size, 0) };
      expect(habitsAt(m).filter((r) => overlaps(slip, r)), `${id}, ${n}`).toEqual([]);
    }
  }
});

// Regression (seen on a phone, 2026-12-24): reckoned by the count of its letters, the slip beside the Mayor's file came out a row
// taller on the page, and his men's next moves lay on it. The heights are the page's own.
it.each([["the_mayors_special", 187, 13, 79], ["the_wake_for_augie_sloane", 107, 12, 82], ["the_women_at_the_gate", 122, 15, 182]] as const)("the slip is reckoned no lower than the page draws it: %s", (id, w, size, h) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, {}));
  clock.advance(400);
  const room = (encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!.enc.mech as { readonly case: Parameters<typeof ruleWords>[0] }).case;
  const tall = slipTall(ruleWords(room, (noir.content.cases[id as CaseId]!.mech!["case"] as CaseRoom).says!.line), w, size, SLIP.foot * size);
  expect(tall).toBeGreaterThanOrEqual(h - 1);
  // The two letters a row is kept short of cost a narrow slip up to two rows of caution, and no more: else it would pass by places it fits.
  expect(tall).toBeLessThan(h + 2 * SLIP.row * size);
});

/** The form of a page, and files as long as the page measures them there, with nothing hanging from their steps and with tabs. */
const PAGES = {
  desk: { frame: () => frameAt(1728, 934), files: [[385, 98], [653, 100], [1067, 98]] },
  phone: { frame: () => phoneFrame(), files: [[178, 66], [276, 66], [414, 76], [576, 76]] },
  small: { frame: () => phoneFrame(667, 375), files: [[180, 60], [245, 60], [390, 66]] },
} as const;

/** Every place the odd rule's slip takes in a room's first turn on such a page, and its fight; `first`: a line that stands on it before the rule. */
function slipsIn(id: string, page: keyof typeof PAGES, owed: number, first: string | null = null, files: readonly (readonly [number, number])[] = PAGES[page].files) {
  const says = (noir.content.cases[id as CaseId]!.mech?.["case"] as CaseRoom | undefined)?.says;
  if (says === undefined) return [];
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, owed === 0 ? {} : { favors: FRIENDS.slice(0, owed) }));
  clock.advance(400);
  const plan = store.currentSession()!.plan([], false)!;
  const m = encounterModel(store.getSnapshot(), PAGES[page].frame(), noir.content)!;
  const { band, u } = m.layout;
  const text = `${first === null ? "" : `${first}\n`}${ruleWords((m.enc.mech as { readonly case: Parameters<typeof ruleWords>[0] }).case, says.line)}`;
  return files.flatMap(([w, h]) => [1.6 * PAYS.bare * u, PAYS.tabs * u].map((top) => {
    const ways = waysAt(m, noir.content, { plan, staged: false }, [{ x: band.x, y: band.y, w, h }]);
    const names = namesAt(m, nameSize(m));
    const at = slipAt(m, ways, text, [page === "desk" ? SLIP.size * u : SLIP.phone], { w, h }, top, names);
    const paper = slipRect(m, at, text);
    return { m, ways, paper, words: { ...paper, y: paper.y + at.top, h: paper.h - at.top } };
  }));
}
const FRIENDS = ["kid_donnelly", "mr_plumb", "sparrow_quinn", "mrs_abernathy"];

// Regression (seen on a phone, 2026-12-24): each builder kept the slip clear of what stood on it in the room he looked at, and
// in 88 rooms the calling cards of two who owed him one lay on the rule's last row, in others a man's sign or his health did.
// One law for every room: nothing of ours lies on the slip. A friend's card and a name at somebody's feet lie under it (Favors.tsx, Standers.tsx).
it.each([["desk", 4], ["phone", 0], ["phone", 2], ["phone", 4], ["small", 0]] as const)("nothing of ours lies on the odd rule's slip in any room, on a %s, with %i who owe him one", (page, owed) => {
  const on: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    for (const { m, ways, paper, words } of slipsIn(id, page, owed)) {
      const l = m.layout, tune = tuneBox(m), pay = payRect(m);
      const ours = { row: rowsAt(m), health: l.health === undefined ? [] : [l.health], tune: tune === null ? [] : [tune], plate: [l.playerPlate, ...l.enemyPlates], pay: pay === null || page !== "desk" ? [] : [pay], bar: page === "desk" ? [] : [l.runBar] };
      for (const [what, rects] of Object.entries(ours)) if (rects.some((r) => overlaps(paper, r))) on.push(`${id}: ${what}`);
      if (ways.some((r) => overlaps(words, r))) on.push(`${id}: way`);
    }
  }
  expect([...new Set(on)]).toEqual([]);
}, 60000);

// Regression (a first player's very first turn on a phone, 2026-12-24): with the step's own line before it the rule had three
// rows there, and they lay over the detective's hat and face. Each with its own file, as the page measures it.
it.each([["night_court", 234, 66], ["mrs_toths_furniture", 399, 73], ["fulton_street_at_dawn", 326, 66], ["he_cant_talk", 259, 66], ["ring_the_bell", 245, 66], ["box_forty_one", 564, 76]] as const)("on a phone it leaves the detective's face free in a first fight, the step's own line on it: %s", (id, w, h) => {
  const on = slipsIn(id, "phone", 0, STEP_LINE, [[w, h]]).filter(({ m, paper }) => {
    const { feet, height } = m.layout.augie;
    return overlaps(paper, faceBox(feet.x, feet.y - height, height));
  });
  expect(on).toEqual([]);
});

// Regression (2026-12-24, by finger from the title): the case lies ready under the black page with the run's hook, and the
// one press that took the page away folded the rule too, so whoever began at the title never saw it large.
it("the press that takes the opening's black page away leaves the odd rule out; the next one folds it", async () => {
  const { store, clock } = testStore();
  store.newRun("regular", { seed: 1, coldOpen: "night_court" });
  clock.advance(1000);
  store.advancePrologue(true);
  expect(store.getSnapshot().prologue?.phase).toBe("black");
  // Somebody who has played before: his first fight shows him nothing.
  store.markTaught("step");
  const File = () => {
    useSnap();
    return createElement(UnderFile, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, tabs: false, fit: 1, reduced: true });
  };
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(File)));
  const out = () => page.of("div").some((d) => d["data-region"] === "says" && d["data-out"] === "true");
  const press = () => page.tells("pointerdown", { button: 0, target: null });
  expect(out()).toBe(true);
  for (let i = 0; i < 9 && store.getSnapshot().prologue !== null; i++) {
    await press();
    await page.after(() => store.advancePrologue());
  }
  await page.after(() => clock.advance(2000));
  expect(store.getSnapshot().prologue).toBeNull();
  expect(out()).toBe(true);
  await press();
  expect(out()).toBe(false);
});

// Regression (somebody who had won, 2026-12-25): what else there is to know of a rule was said only at the sign the slip folds
// into, so whoever read the large words before his first card played that turn without it.
it("out, the odd rule's slip says to whoever points at it what its large words leave out, in every case", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const said: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, { hard: true }));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
    const more = (m.enc.mech?.["case"] as CaseView | undefined)?.says?.more;
    if (more === undefined) continue;
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(UnderFile, { m, tabs: false, fit: 1, reduced: true })));
    expect(page.of("span").find((x) => x["class"] === "enc-says")?.["data-tip-line"], id).toBe(more);
    said.push(id);
  }
  expect(said).toContain("visiting_hours");
});

// Regression (a stranger with a phone, 2026-12-24): whoever begins a run as Dot tells it learned in the fourth turn that a
// beaten man gets up. What is different with the cards in one's hand is said in the run's first fight, before its own odd rule.
it("a run somebody else tells says first what is different with the cards, and the case's own rule after it, one at a time", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const says = async (id: keyof typeof WITNESSES) => {
    const { store, clock } = testStore();
    store.newRun("hard", { seed: 1, coldOpen: "night_court", tuning: `deal-${id}` as TuningName });
    store.markTaught("step");
    clock.advance(1000);
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    clock.advance(2000);
    const File = () => {
      useSnap();
      return createElement(UnderFile, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, tabs: false, fit: 1, reduced: true });
    };
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(File)));
    const at = () => page.of("div").filter((d) => d["data-region"] === "says" || d["data-region"] === "rule-sign").map((d) => (d["data-region"] === "rule-sign" ? "sign" : d["data-out"] === "true" ? d["data-words"] : "goes")).join(" ");
    const seen = [at()];
    for (let i = 0; i < 2; i++) {
      await page.tells("pointerdown", { button: 0, target: null });
      await page.after(() => new Promise((r) => setTimeout(r, 160)));
      seen.push(at());
    }
    await page.away();
    return seen;
  };
  expect(await says("dot")).toEqual(["telling", "rule", "sign"]);
  // Nothing is different with the Judge's own cards.
  expect(await says("judge-birdsall")).toEqual(["rule", "sign", "sign"]);
});

// Regression (2026-12-25): with a case's odd rule out on its first turn, UNDO held and the line of an earlier case that has no
// such rule pressed, the slip went back into the file saying a rule that room does not have, and the whole page was blank.
it("the way back from a case with an odd rule into one that has none leaves the page standing, and so does the way on again", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  vi.stubGlobal("requestAnimationFrame", () => 0);
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "somebodys_been_in_her_room", { oneBlow: true }));
  const now = () => store.getSnapshot().obs!;
  const oddRule = (id: CaseId): boolean => (noir.content.cases[id]!.mech?.["case"] as CaseRoom | undefined)?.says !== undefined;
  const ruled = () => now().screen.view === "encounter" && oddRule((now().screen as EncounterView).case.id);
  const press = (is: (a: Action) => boolean) => (clock.advance(1000), store.press(now().legal.find((l) => is(l.action))!.key));
  expect(ruled()).toBe(false);
  press((a) => a.t === "play");
  press((a) => a.t === "takeCard");
  press((a) => a.t === "follow" && ((target) => target.kind === "case" && oddRule(target.case))(noir.content.leads[a.lead]!.target));
  clock.advance(1000);
  expect(ruled()).toBe(true);
  const Fight = () => (useSnap(), createElement(CaseBand, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, preview: null }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(Fight)));
  const slip = () => page.of("div").some((d) => d["data-region"] === "says");
  expect(slip()).toBe(true);
  await page.after(async () => store.openWay(true));
  const on = store.way()!.lines.find((l) => l.where === "here")!.at;
  for (const at of [0, on, 0]) {
    await page.after(async () => (store.goTo(at), clock.advance(1000)));
    expect([ruled(), slip()]).toEqual([at === on, at === on]);
  }
  await page.away();
});
