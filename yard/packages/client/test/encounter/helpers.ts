// Shared by the encounter UI's tests: a store on S1 (SPEC §15, Regular seed 1
// opening on Somebody's Been in Her Room) at the speed asked, the encounter
// screen rendered to markup, and hand lookups by name.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardUid, EncounterView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Screen } from "../../src/shared/app/App.tsx";
import { Beats } from "../../src/run/Seam.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { BETWEEN, FIGHT } from "../../src/shared/app/parts.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { frameFor, frameOf } from "../../src/shared/layout/screens.ts";
import type { Speed } from "../../src/shared/timeline/durations.ts";
import { cellarSession } from "../../src/shared/hooks/fixtures.ts";
import type { ManualClock } from "../../src/shared/timeline/clock.ts";
import { testStore } from "../shared/store-runs.ts";
import { DRAWINGS } from "../../src/shared/app/parts.ts";

// A screen rendered to markup waits for nothing: the page's later parts are here before any is.
await Promise.all([BETWEEN.load(), FIGHT.load()]);

export function frameAt(w: number, h: number): Frame {
  const f = frameFor({ w, h });
  if (!f.ok) throw new Error("no frame");
  return f.frame;
}

/** A phone held sideways, of the common size where none is named. */
export function phoneFrame(w = 844, h = 390): Frame {
  const f = frameOf({ w, h });
  if (!f.ok) throw new Error("no frame");
  return f.frame;
}

export async function assets(): Promise<void> {
  // And the pictures drawn in code, which the page fetches with the first thing that has no painting.
  await Promise.all([initAssets(noir.content, async () => null), DRAWINGS.load()]);
}

/** S1, settled, past the 300 ms after the intro card. */
export function s1(speed: Speed = "instant"): { readonly store: Store; readonly clock: ManualClock } {
  const t = testStore();
  t.store.setSettings({ speed });
  t.store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
  t.clock.advance(1000);
  t.store.timeline.finish();
  t.clock.advance(400);
  return t;
}

/** The wine cellar on turn 3 with six Sewer Rats (SPEC §5.3's fixture). */
export function cellar(speed: Speed = "instant"): { readonly store: Store; readonly clock: ManualClock } {
  const t = testStore();
  t.store.setSettings({ speed });
  t.store.load(cellarSession(noir, { shuffles: 1, emptyTurns: 2 }));
  t.clock.advance(400);
  return t;
}

export function enc(store: Store): EncounterView {
  const o = store.getSnapshot().obs;
  if (o === null || o.screen.view !== "encounter") throw new Error("not in an encounter");
  return o.screen;
}

export function uidOf(store: Store, name: string): CardUid {
  const c = enc(store).hand.find((h) => h.name === name);
  if (c === undefined) throw new Error(`no ${name} in hand`);
  return c.uid;
}

export function render(store: Store, frame: Frame = frameAt(1440, 900)): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Screen, { frame })));
}

/** The screen and, as App lays it over all, the cutscene playing (a seam's, the notebook's, the won run's ending). */
export function renderWithCutscene(store: Store, frame: Frame = frameAt(1440, 900)): string {
  const c = store.getSnapshot().cutscene;
  const layers = [createElement(Screen, { key: "screen", frame }), c === null ? null : createElement(Beats, { key: "cutscene", beat: { at: "cutscene", scene: c, again: false }, next: () => store.advanceCutscene() })];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, ...layers));
}

/** Every element's opening tag that carries all of `attrs` (name="value"). */
export function tagsWith(markup: string, attrs: Readonly<Record<string, string>>): string[] {
  return [...markup.matchAll(/<[a-z]+\s[^>]*>/g)].map((m) => m[0]).filter((tag) => Object.entries(attrs).every(([k, v]) => tag.includes(`${k}="${v}"`)));
}
