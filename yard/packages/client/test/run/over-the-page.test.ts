// Whatever he opens over a page leaves it as it was: the page stands still under it, what is open goes with the click of a
// press beside it and not before, and the page goes on from where it stood.

import type { ReactNode } from "react";
import { createElement, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import { App } from "../../src/shared/app/App.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { ASK_WORDS } from "../../src/shared/app/frame.tsx";
import { BETWEEN, FIGHT } from "../../src/shared/app/parts.ts";
import type { DrawerKind } from "../../src/shared/app/store.ts";
import { Store } from "../../src/shared/app/store.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { WayBack } from "../../src/shared/ui/WayBack.tsx";
import { WikiLayer } from "../../src/shared/wiki/Frame.tsx";
import { wiki } from "../../src/shared/wiki/store.ts";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import type { Page } from "../../src/run/Laid.tsx";
import { Laid } from "../../src/run/Laid.tsx";
import { InHand } from "../../src/run/PickedUp.tsx";
import { StageClock } from "../../src/stage/clock.ts";
import { Knot, mounted } from "../../../shell/test/mounted.ts";
import { assets, phoneFrame } from "../encounter/helpers.ts";

beforeAll(() => Promise.all([assets(), BETWEEN.load(), FIGHT.load()]));

/** A fight at its speed, its first turn begun. */
function fight() {
  const clock = new ManualClock(), store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1, wikiOpen: () => wiki.isOpen() });
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
  const endTurn = () => expect(store.press(store.endTurnKey()!)).toBeNull();
  const quiet = () => { for (let i = 0; i < 2000 && store.getSnapshot().busy; i++) clock.advance(16); };
  return { store, clock, endTurn, quiet };
}

const DRAWERS: Readonly<Record<DrawerKind, true>> = { deck: true, relics: true, casebook: true, log: true, notebook: true, draw: true, discard: true, exhausted: true, window: true, map: true, help: true, settings: true, credits: true };
function WikiOver() {
  const under = useRef<HTMLDivElement>(null);
  return [createElement("div", { key: "under", ref: under }), createElement(WikiLayer, { key: "wiki", under })];
}
/** Everything that lies over a page: how it is opened, whether it is, and how it is drawn. */
const OVERS: readonly (readonly [string, (s: Store) => void, (s: Store) => boolean, () => ReactNode])[] = [
  ...(Object.keys(DRAWERS) as DrawerKind[]).map((kind) => [kind, (s: Store) => s.openDrawer(kind), (s: Store) => s.getSnapshot().drawer !== null, () => createElement(Drawers, { kind })] as const),
  ["a thing picked up", (s) => s.pickUp("x"), (s) => s.getSnapshot().pickedUp !== null, () => createElement(InHand, { actionKey: "x", label: "It", press: "TAKE IT", children: null })],
  ["the way back", (s) => s.openWay(true), (s) => s.getSnapshot().wayOpen, () => createElement(WayBack, { frame: phoneFrame() })],
  ["the wiki", () => wiki.open(null), () => wiki.isOpen(), () => createElement(WikiOver)],
];
const FINGER = { pointerType: "touch", pointerId: 7, button: 0, clientX: 700, clientY: 210, detail: 1 } as const;

// Regressions (2026-12-24): the foes' turn played on under the map, and shut again it was over, unseen; and on a phone what lay
// open went as the finger came down beside it, and the click played the raised card.
it.each(OVERS)("%s: the foes' turn stands still under it, it goes with the click beside it, and the turn goes on", async (name, opens, open, draws) => {
  const { store, clock, endTurn, quiet } = fight(), told: string[] = [];
  clock.advance(3000);
  endTurn();
  for (let i = 0; i < 5; i++) clock.advance(60);
  store.timeline.subscribe((d) => told.push(d.cue.t));
  const { t } = store.timeline.progress(), view = store.timeline.view(), { obs } = store.getSnapshot();
  opens(store);
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: phoneFrame() }, draws())));
  if (name !== "a thing picked up") {
    expect(store.covered()).toBe(true);
    await page.after(() => { for (let i = 0; i < 20; i++) clock.advance(6000); });
    expect([told, store.getSnapshot().busy, store.timeline.view()]).toEqual([[], true, view]);
  }
  await page.press("data-beside", "", { ...FINGER, timeStamp: 5000 });
  expect(open(store), "still there while the finger is down").toBe(true);
  await page.clicked("data-beside", { ...FINGER, timeStamp: 5060 });
  expect([open(store), store.covered(), store.getSnapshot().obs]).toEqual([false, false, obs]);
  await page.after(() => clock.advance(16));
  expect(store.timeline.progress().t).toBeLessThanOrEqual(t + 16);
  await page.after(quiet);
  expect([told.length > 0, store.getSnapshot().busy]).toEqual([true, false]);
});

it("the case's name, the stage's motion and the case's last moment wait under the map too", () => {
  const { store, clock, endTurn, quiet } = fight(), stage = new StageClock(clock, store.timeline);
  clock.advance(100);
  const at = stage.now();
  store.toggleMap();
  clock.advance(120_000);
  expect(stage.now()).toBe(at);
  store.toggleMap();
  clock.advance(16);
  expect([stage.now(), store.getSnapshot().caseName !== null]).toEqual([at + 16, true]);
  clock.advance(3000);
  for (let i = 0; i < 100 && store.getSnapshot().obs!.screen.view === "encounter"; i++) { quiet(); clock.advance(400); endTurn(); }
  store.toggleMap();
  for (let i = 0; i < 20; i++) clock.advance(6000);
  expect([store.getSnapshot().screen, store.getSnapshot().busy]).toEqual(["encounter", true]);
  store.toggleMap();
  quiet();
  expect(store.getSnapshot().screen).not.toBe("encounter");
});

// Regression (2026-12-24): the shop, pressed on the map that lay over the study, came up out of its sign and the study stood under
// it from then on, with a second pad and a second deck.
it("a page that comes up out of its place leaves nothing under it of the page it came over", async () => {
  const ways: { onfinish: (() => void) | null }[] = [], proto = Knot.prototype as unknown as { animate?: () => unknown };
  proto.animate = () => { const w = { onfinish: null, cancel() {}, updatePlaybackRate() {}, play() {} }; ways.push(w); return w; };
  let lay: (p: Page | null) => void = () => undefined;
  const Lays = () => { const [page, set] = useState<Page | null>(null); lay = set; return createElement(Laid, { page, moves: () => undefined }); };
  const at = await mounted(createElement(Lays)), looks = () => at.of("div").flatMap((d) => d["data-look"] ?? []);
  const comes = (key: string) => at.after(() => lay({ key, shows: createElement("div", { "data-look": key }), out: { of: () => null, as: "room" } })), ends = (n: number) => at.after(() => ways[n]!.onfinish?.());
  await comes("study");
  await ends(0);
  await comes("fence");
  expect(looks()).toEqual(["study", "fence"]);
  await ends(1);
  expect(looks()).toEqual(["fence"]);
  delete proto.animate;
});

// Regression (2026-12-19): a phone turned upright in the middle of a run lost its page, its open drawer and the stage, and turned
// back the figures walked in again.
it("the ask to turn the phone lies over the page, which stands still under it and comes back as it was", () => {
  const { store } = fight();
  store.openDrawer("deck");
  const at = (innerWidth: number, innerHeight: number) => {
    vi.stubGlobal("window", { innerWidth, innerHeight, devicePixelRatio: 3 });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(App)));
  };
  const flat = at(844, 390), upright = at(390, 844);
  expect(flat).not.toContain(ASK_WORDS.turn);
  expect(/<[^>]*data-region="app"[^>]*>/.exec(upright)![0]).toMatch(/(?=.*inert)(?=.*width:844px)/);
  expect(upright.indexOf(ASK_WORDS.turn)).toBeGreaterThan(upright.indexOf('data-region="drawer-deck"'));
  expect(upright).toContain('data-region="drawer-deck"');
  expect(at(844, 390)).toBe(flat);
  vi.unstubAllGlobals();
});
