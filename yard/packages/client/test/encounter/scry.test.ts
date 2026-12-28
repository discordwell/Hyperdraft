// The cards of a scry, in their row and in the tray (scry.ts, ScryPanel.tsx): a card goes where its middle is, and nothing is lost on the way.

import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import type { CardUid, CardView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterModel } from "../../src/encounter/model.ts";
import type { ScryPending } from "../../src/encounter/scry.ts";
import { Arranger, IN_AIR, answerKey, arrangerOf, discard, fresh, placeAt, put, restore, scryGeometry, slotRect, trayRect, trayStack } from "../../src/encounter/scry.ts";
import { ScryPanel } from "../../src/encounter/ScryPanel.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { trackInput } from "../../src/shared/app/input.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { STAGE, encounterLayout } from "../../src/shared/layout/encounter.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { mounted } from "../mounted.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt } from "./helpers.ts";

const view = (uid: number): CardView => ({ uid: uid as CardUid, name: `C${uid}` }) as unknown as CardView;
const pending = (win: readonly number[], rev: readonly number[]): ScryPending => ({ choice: "scryPlace", window: win.map(view), revealed: rev.map(view), shuffledAt: null, by: null });
const layoutAt = (w: number, h: number, hand = 5) => {
  const f = frameOf({ w, h });
  if (!f.ok) throw new Error("frame");
  return encounterLayout(f.frame, { heights: [1, 1], tallest: 1, hand, spendSlots: 2, augie: STAGE.detectiveX });
};

describe("the row and the tray", () => {
  it("take any card out, a placed one too, and bring it back to its shown place until DONE", () => {
    const p = pending([7, 6], [9, 10, 11]);
    const out = discard(discard(fresh(p), 6 as CardUid), 10 as CardUid);
    expect([out.kept, out.out, answerKey(out)]).toEqual([[7, 9, 11], [6, 10], "scryPlace:7,9,11"]);
    expect(restore(out, p, 6 as CardUid)).toMatchObject({ kept: [7, 6, 9, 11], out: [10] });
  });

  // Regression (2026-12-24): the pointer decided the place, so a card taken at its right edge and laid on another's left
  // half went behind it, and one let go far off the row went to the row's end.
  it("take a card in the place its own middle is over, and beside them all in none", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) for (const n of [2, 5, 12]) {
      const g = scryGeometry(layoutAt(w, h), n), p = pending([], Array.from({ length: n }, (_, i) => i + 1)), t = trayRect(g), [first] = [slotRect(g, 0)];
      for (const a of [fresh(p), discard(fresh(p), 1 as CardUid)]) for (const uid of p.revealed.map((c) => c.uid)) {
        for (let i = 0; i < a.kept.length + (a.kept.includes(uid) ? 0 : 1); i++) {
          const r = slotRect(g, i), then = put(a, uid, i);
          for (const f of [0.05, 0.5, 0.95]) expect(placeAt(g, a, uid, r.x + r.w * f, r.y + r.h * f)).toBe(i);
          expect([then.kept.indexOf(uid), then.out.includes(uid), then.kept.filter((u) => u !== uid)]).toEqual([i, false, a.kept.filter((u) => u !== uid)]);
        }
        expect([placeAt(g, a, uid, t.x + t.w / 2, t.y + t.h / 2), put(a, uid, "tray").out.includes(uid)]).toEqual(["tray", true]);
        expect(placeAt(g, a, uid, first.x + first.w / 2, first.y - Math.max((g.card.w * IN_AIR) / 2, g.badge) - 6)).toBeNull();
      }
    }
  });

  // Regression (2026-12-28, a new player on a phone): a card shown again by the next scry stood where it had in the last, over another.
  it("stand each at a place of its own in the scry after one that sent a card away", () => {
    const arranger = new Arranger(), [one, next] = [pending([], [1, 2, 3, 4]), pending([], [5, 3, 6, 1])];
    arranger.set(discard(arranger.of(one), 2 as CardUid), arranger.of(one));
    const a = arranger.of(next);
    expect(a.kept.map((uid) => arranger.placeOf(a, uid))).toEqual([0, 1, 2, 3]);
  });

  // Regressions: on a phone the tray's cards were taller than the tray, and the top one lay over DONE, so that no finger could
  // finish the scry (unit hermark-phone); and six cards were 68 by 94 with their names cut, "THE LON" (2026-12-24).
  it("have room for as many cards as there are on every size of phone, each large enough to read and to press, clear of DONE and of the hand", () => {
    for (const [w, h, wide, tall] of [[750, 340, 58, 84], [844, 390, 70, 100], [932, 430, 78, 104]] as const) for (const hand of [3, 10]) for (const n of [1, 6, 8]) {
      const l = layoutAt(w, h, hand), g = scryGeometry(l, n), tray = trayRect(g), at = `${n} cards at ${w}x${h}`;
      expect([g.rows, g.card.w >= wide, g.card.h >= tall], at).toEqual([1, true, true]);
      expect([g.panel.y >= 0, g.panel.y + g.panel.h <= l.bottom.y, slotRect(g, n - 1).x + g.card.w <= tray.x], at).toEqual([true, true, true]);
      for (let sent = 1; sent <= n; sent++) {
        const s = trayStack(g, sent, true), top = tray.y + s.first, foot = top + (sent - 1) * s.step + s.card.h;
        expect([top >= tray.y + 30, foot <= g.panel.h, sent === 1 || s.step + s.dx > 0 || s.card.w >= tray.w - 16], `${sent} of ${at} sent`).toEqual([true, true, true]);
      }
    }
  });
});

describe("a card in his hand over them", () => {
  beforeAll(assets);

  const pointer = { pointerId: 1, button: 0, buttons: 1, pointerType: "mouse", isPrimary: true, clientX: 0, clientY: 0 };
  /** The scry open on the page, `out` in the tray, and where on the page a place of it is. */
  const opened = async (out = 0) => {
    const { store } = testStore();
    store.load(exampleSession(noir, "scry-stacks", 3));
    store.timeline.finish();
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!, p = enc(store).pending as ScryPending, arranger = arrangerOf(store);
    for (const c of p.revealed.slice(0, out)) arranger.set(discard(arranger.of(p), c.uid));
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(ScryPanel, { m })));
    const g = scryGeometry(m.layout, p.window.length + p.revealed.length, p.by !== null);
    const over = (r: { x: number; y: number; w: number; h: number }) => ({ ...pointer, clientX: g.panel.x + r.x + r.w / 2, clientY: g.panel.y + r.y + r.h / 2 });
    return { page, p, now: () => arranger.of(p), slot: over(slotRect(g, 0)), tray: over(trayRect(g)), held: () => page.of("div").find((d) => d["data-scry-held"] !== undefined) };
  };

  // Regression (2026-12-24): one dragged out of the tray and let go in the row stood in it twice until DONE.
  it("lies once in the row when it is carried out of the tray", async () => {
    const { page, p, now, slot } = await opened(1), { uid } = p.revealed[0]!;
    await page.press("data-scry-out", String(uid), pointer);
    for (const type of ["pointermove", "pointerup"]) await page.tells(type, slot);
    expect(now().kept[0]).toBe(uid);
    expect(page.of("div").flatMap((d) => (d["data-scry-pos"] === undefined ? [] : [Number(d["data-scry-card"])])).sort()).toEqual([...now().kept].sort());
  });

  // Regression (2026-12-24): it stayed in his hand at Escape, at the mouse's other button and as the window lost the focus, and lay wherever it was then let go.
  it.each([
    ["Escape", { key: "Escape", preventDefault() {}, stopImmediatePropagation() {} }, "keydown"],
    ["the mouse's other button", { buttons: 3 }, "pointermove"],
    ["the focus lost", {}, "blur"],
  ])("goes home at %s, and its release puts it nowhere", async (_, how, kind) => {
    const { page, now, tray, held } = await opened(), before = now();
    await page.press("data-tip-acts", "true", pointer);
    await page.tells("pointermove", tray);
    expect(held()?.["data-lies"]).toBe("tray");
    await page.tells(kind, { ...tray, ...how });
    await page.tells("pointerup", tray);
    expect(now()).toEqual(before);
  });

  // Regression (2026-12-24): on an iPhone, where Safari says of a tap's click that a mouse made it, a card tapped went along
  // with the next finger that moved, as it does with a mouse.
  it.each([["mouse", true], ["touch", false]] as const)("pressed by %s and clicked, as Safari tells it, goes along: %s", async (pointerType, along) => {
    const { page, now, held } = await opened(), { body } = document;
    const untracked = trackInput({ documentElement: body, addEventListener: body.addEventListener.bind(body), removeEventListener: body.removeEventListener.bind(body) } as unknown as Document);
    const at = { ...pointer, pointerType };
    await page.point("data-tip-acts", "true", at);
    await page.press("data-tip-acts", "true", { ...at, down: true });
    await page.tells("pointerup", at);
    await page.click({ ...pointer, detail: 1 });
    expect(now().picked).toBe(now().kept[0]);
    await page.tells("pointermove", { ...at, clientX: 300, clientY: 300 });
    expect(held() !== undefined).toBe(along);
    untracked();
  });
});
