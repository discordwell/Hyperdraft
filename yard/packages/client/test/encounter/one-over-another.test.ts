// What page-run (yard/loops/laid.ts) does not ask of a page, for it looks at pages that stand and at nothing taken up: that
// nothing lies over what one reads or presses while a card is raised, while somebody speaks, where cards lie by cards, and
// under a panel that is open. Each kind once, in every case of the game.

import { beforeAll, expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { hitTest } from "../../src/encounter/drag.ts";
import { HandPlaces, controlsBeside } from "../../src/encounter/hand-places.ts";
import { placeOf as panelAt } from "../../src/encounter/Inspect.tsx";
import { bubblePlace, faceBox, speakerHead } from "../../src/encounter/LineBubble.tsx";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { SLOT, placesOf } from "../../src/encounter/places.ts";
import { ruleWords } from "../../src/encounter/RuleSign.tsx";
import { slipAt, slipRect } from "../../src/encounter/Says.tsx";
import { nameSize, namesAt } from "../../src/encounter/Standers.tsx";
import { tuneBox } from "../../src/encounter/Tune.tsx";
import { payRect, rowsAt, waysAt } from "../../src/encounter/ways.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { PAYS, SLIP } from "../../src/shared/layout/encounter.ts";
import { phoneRaisedRects } from "../../src/shared/layout/encounter-phone.ts";
import type { Frame, Rect } from "../../src/shared/layout/screens.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

beforeAll(assets);

const DESK = () => frameAt(1728, 934), PHONE = () => phoneFrame(), SMALL = () => phoneFrame(667, 375);
const CASES = Object.keys(noir.content.cases);
/** Rooms whose file is never as wide as its band, which are not asked about a wide one: this one's is 219 to 233 px through whole fights on a phone 667 wide (seen in a browser, 2026-12-27). */
const NARROW: ReadonlySet<string> = new Set(["night_court"]);
const opened = (id: string, favors: readonly string[] = []): Store => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, id, favors.length === 0 ? {} : { favors }));
  clock.advance(400);
  return store;
};
const on = (store: Store, frame: Frame): EncounterModel => encounterModel(store.getSnapshot(), frame, noir.content)!;
const within = (r: Rect, f: Frame) => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= f.size.w + 0.5 && r.y + r.h <= f.size.h + 0.5;
/** What of `things` lies on `r`, by name. */
const lying = (r: Rect, things: Readonly<Record<string, readonly (Rect | null | undefined)[]>>) => Object.entries(things).flatMap(([what, all]) => (all.some((x) => x != null && overlaps(r, x)) ? [what] : []));

// Regressions: a card raised from a phone's third tab had SPEND on the plate that should have played it (LN503); why a card cannot be
// played lay over its picture, and SPEND over its last lines (measured, 2026-12-24).
it("a card taken up: what one can do with it stands beside it, on the page, on no man's plate and no other card", () => {
  const bad = new Set<string>();
  for (const id of CASES) {
    const store = opened(id);
    for (const frame of [PHONE(), SMALL()]) {
      const l = on(store, frame).layout;
      for (const tab of l.handCards) {
        const { face, controls } = phoneRaisedRects(l, tab, l.enemyPlates.map((_, i) => i));
        if (!within(face, frame) || !within(controls, frame)) bad.add(`${id}: off the phone`);
        for (const what of lying(controls, { "its face": [face], "a plate": l.enemyPlates, "the hand": l.handCards })) bad.add(`${id}, phone: on ${what}`);
        if (l.enemyPlates.length === 1 && overlaps(face, l.enemyPlates[0]!)) bad.add(`${id}, phone: the card on the one plate`);
      }
    }
    const m = on(store, DESK()), l = m.layout;
    for (const { uid } of m.hand) {
      const p = new HandPlaces(), own = p.of(m).get(uid)!;
      p.move(true, { x: own.x + own.w / 2, y: own.y + own.h / 2 });
      const boxes = [...p.drawn(p.pointed()).values()], c = controlsBeside(l, boxes[m.hand.findIndex((h) => h.uid === uid)]!);
      for (const what of lying(c, { "a card": boxes, "a plate": [...l.enemyPlates, l.playerPlate], "the slots": [l.clip] })) bad.add(`${id}, desk: on ${what}`);
    }
  }
  expect([...bad]).toEqual([]);
});

// Regression (seen on the first boss's first turn, 2026-12-24): the detective crouches there, and Captain Royce's line lay over
// the whole of his face.
it("somebody speaking: his line lies on nobody's plate and not on the detective's face, however he holds himself", () => {
  const bad: string[] = [];
  let lines = 0;
  for (const id of CASES) {
    const store = opened(id);
    for (const [frame, w, h] of [[DESK(), 342, 85], [PHONE(), 230, 50], [SMALL(), 230, 50]] as const) {
      const m = on(store, frame), { line } = m.enc.stage;
      if (line == null || line.who.by === "augie") continue;
      lines++;
      const p = bubblePlace(m, line, w, h, m.enc.scene.intent !== null, [], [m.layout.band]), his = speakerHead(m, { who: { by: "augie" } })!, { feet, height } = m.layout.augie;
      const on_ = lying({ x: p.x, y: p.y, w, h }, { "his face": [feet.y - height, his.top].map((top) => faceBox(his.x, top, height)), "a plate": [m.layout.playerPlate, ...m.layout.enemyPlates] });
      for (const what of on_) bad.push(`${id} at ${frame.size.w}: on ${what}`);
    }
  }
  expect(bad).toEqual([]);
  expect(lines).toBeGreaterThan(5);
});

// Regression (2026-12-24): each of the ten cards Dot can spend was 12 px wide on a desk, and on a phone they took the foot of the screen.
it.each([["a phone", PHONE], ["a desk", DESK], ["a small desk", () => frameAt(1024, 768)]])("cards by cards: on %s all ten that Dot spends lie in sight, no two on each other, in one place to let go on", (_, frame) => {
  const { store } = testStore(), s = new Session(noir, newRun(noir, { seed: seed(43), difficulty: "hard", profile: NEW_CLIENT_PROFILE, tuning: "deal-dot" as never }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  while (s.obs().screen.view !== "encounter") s.act(s.obs().legal[0]!.key);
  const state = structuredClone((s as unknown as { readonly state: { screen: { enc: { piles: { hand: { uid: number }[]; unseen: number[] } } } } }).state), { hand, unseen } = state.screen.enc.piles;
  while (hand.length < 10) hand.push({ ...hand[0]!, uid: unseen.shift()! });
  store.load(new Session(noir, state as never, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  const can = enc(store).hand.map((c) => c.uid as CardUid).filter((u) => store.spendable().has(u));
  expect(can.length).toBeGreaterThan(7);
  for (const [n, next] of can.entries()) {
    const m = on(store, frame()), place = m.layout.slips!, places = placesOf(store, m, next);
    expect(places.has(SLOT), `${n} spent`).toBe(true);
    for (const [x, y] of [[0.1, 0.1], [0.5, 0.5], [0.9, 0.9]] as const) expect(hitTest(m, places, place.x + place.w * x, place.y + place.h * y, 0)).toMatchObject({ zone: "spend" });
    store.stage(next);
  }
  const place = on(store, frame()).layout.slips!, px = (tag: string, k: string) => Number(new RegExp(`[;"]${k}:(-?[\\d.]+)px`).exec(tag)?.[1]);
  const slips = tagsWith(render(store, frame()), { "data-staged": "true" }).map((t) => ({ x: px(t, "left"), y: px(t, "top"), w: px(t, "width"), h: px(t, "height") }));
  expect(slips).toHaveLength(can.length);
  slips.forEach((a, i) => {
    expect([a.w >= 28 && a.h >= 13, a.x >= place.x && a.y >= place.y && a.x + a.w <= place.x + place.w && a.y + a.h <= place.y + place.h, slips.slice(i + 1).some((b) => overlaps(a, b))], `slip ${i}`).toEqual([true, true, false]);
  });
});

// Regressions (seen on a phone, 2026-12-24): in 88 rooms the calling cards of two who owed him one lay on the rule's last row, in
// others a man's sign or his health did; and a held man's panel stood so narrow that WIKI and its close mark lay on his name.
it.each([["a desk", DESK, 4], ["a phone", PHONE, 0], ["a phone", PHONE, 4], ["a small phone", SMALL, 0]] as const)("a panel open: nothing of ours lies on the odd rule's slip on %s, and a man's panel has its room and lies over no foe", (_, frame, owed) => {
  const bad = new Set<string>();
  for (const id of CASES) {
    const store = opened(id, ["kid_donnelly", "mr_plumb", "sparrow_quinn", "mrs_abernathy"].slice(0, owed)), m = on(store, frame()), l = m.layout, desk = frame === DESK;
    if (frame === PHONE) {
      const p = panelAt(m, "plates"), box = { x: p.left, y: p.top, w: p.width, h: p.maxHeight };
      if (p.width < 248 || p.maxHeight < 170 || p.left < 0 || p.top + p.maxHeight > l.hand.y || l.enemySlots.some((e) => overlaps(box, e))) bad.add(`${id}: his panel`);
    }
    const mine = m.enc.mech as { readonly case?: Parameters<typeof ruleWords>[0] & { readonly says?: { readonly line: string } } } | undefined;
    if (mine?.case?.says === undefined) continue;
    const text = ruleWords(mine.case, mine.case.says.line), { band, u } = l, plan = store.currentSession()!.plan([], false)!;
    for (const [w, h] of desk ? [[400 * u, band.h]] : [...(NARROW.has(id) ? [] : [[band.w, band.h]]), [234, 66]]) for (const top of [1.6 * PAYS.bare * u, PAYS.tabs * u]) {
      const ways = waysAt(m, noir.content, { plan, staged: false }, [{ x: band.x, y: band.y, w: w!, h: h! }]);
      const at = slipAt(m, ways, text, [desk ? SLIP.size * u : SLIP.phone], { w: w!, h: h! }, top, namesAt(m, nameSize(m))), paper = slipRect(m, at, text);
      const ours = { "a man's row": rowsAt(m), "his health": [l.health], "the tune": [tuneBox(m)], "a plate": [l.playerPlate, ...l.enemyPlates], "the pay": desk ? [payRect(m)] : [], "the bar": desk ? [] : [l.runBar] };
      for (const what of [...lying(paper, ours), ...lying({ ...paper, y: paper.y + at.top, h: paper.h - at.top }, { "a sign": ways })]) bad.add(`${id}: ${what}`);
    }
  }
  expect([...bad]).toEqual([]);
});
