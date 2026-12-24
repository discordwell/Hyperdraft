// A press beside whatever lies open over a page (shared/ui/Beside.tsx): what is open stays under the finger until the
// press has ended, so that its click falls there and not on the page, and goes with that click. The same with a real finger, over real
// pages: gfx/input/beside.touch.spec.ts.
//
// Regression (played on a phone, 2026-12-24): the map went as the finger came down, and the click played the raised card.

import type { ReactNode } from "react";
import { createElement, useRef } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { BETWEEN } from "../../src/shared/app/parts.ts";
import type { DrawerKind, Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { WayBack } from "../../src/shared/ui/WayBack.tsx";
import { WikiLayer } from "../../src/shared/wiki/Frame.tsx";
import { wiki } from "../../src/shared/wiki/store.ts";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { InHand } from "../../src/run/PickedUp.tsx";
import { mounted } from "../../../shell/test/mounted.ts";
import { assets, phoneFrame } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(async () => {
  await assets();
  await BETWEEN.load();
});

/** Every drawer there is. */
const DRAWERS: Readonly<Record<DrawerKind, true>> = { deck: true, relics: true, casebook: true, log: true, notebook: true, draw: true, discard: true, exhausted: true, window: true, map: true, help: true, settings: true, credits: true };

/** The wiki, and the page it lies over, which steps back. */
function WikiOver() {
  const under = useRef<HTMLDivElement>(null);
  return [createElement("div", { key: "under", ref: under }), createElement(WikiLayer, { key: "wiki", under })];
}

/** What else lies over a page: how it is opened, whether it is, and how it is drawn. */
type Over = { readonly name: string; readonly opens: (s: Store) => void; readonly open: (s: Store) => boolean; readonly draws: () => ReactNode };
const OVERS: readonly Over[] = [
  ...(Object.keys(DRAWERS) as DrawerKind[]).map((kind): Over => ({ name: kind, opens: (s) => s.openDrawer(kind), open: (s) => s.getSnapshot().drawer !== null, draws: () => createElement(Drawers, { kind }) })),
  { name: "a thing picked up", opens: (s) => s.pickUp("x"), open: (s) => s.getSnapshot().pickedUp !== null, draws: () => createElement(InHand, { actionKey: "x", label: "It", press: "TAKE IT", children: null }) },
  { name: "the way back", opens: (s) => s.openWay(true), open: (s) => s.getSnapshot().wayOpen, draws: () => createElement(WayBack, { frame: phoneFrame() }) },
  { name: "the wiki", opens: () => wiki.open(null), open: () => wiki.isOpen(), draws: () => createElement(WikiOver) },
];

const FINGER = { pointerType: "touch", pointerId: 7, button: 0, clientX: 700, clientY: 210, detail: 1 } as const;

describe("a press beside what lies over a page", () => {
  it.each(OVERS.map((o) => [o.name, o] as const))("%s: goes with the press's click, and not before", async (_, over) => {
    const { store } = testStore();
    // A turn he has begun, with a card raised.
    store.load(firstTurnSession(noir, "somebodys_been_in_her_room", { seed: 1 }));
    store.timeline.finish();
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play")!.key);
    store.timeline.finish();
    const at = store.getSnapshot().obs!.screen;
    if (at.view !== "encounter") throw new Error("not a case");
    store.select(at.hand[0]!.uid);
    const was = JSON.stringify([store.getSnapshot().obs, store.getSnapshot().selected]);
    over.opens(store);
    expect(over.open(store)).toBe(true);
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: phoneFrame() }, over.draws())));
    expect(page.of("div").filter((d) => d["data-beside"] !== undefined), "one place beside it").toHaveLength(1);
    await page.press("data-beside", "", { ...FINGER, timeStamp: 5000 });
    expect(over.open(store), "still there while the finger is down").toBe(true);
    await page.clicked("data-beside", { ...FINGER, timeStamp: 5060 });
    expect(over.open(store), "gone with its click").toBe(false);
    expect(JSON.stringify([store.getSnapshot().obs, store.getSnapshot().selected])).toBe(was);
  });
});
