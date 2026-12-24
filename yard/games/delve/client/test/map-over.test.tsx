// The act's map over any page of a run (map-over.tsx; 2026-12-24, as asked: "You should always have a map button that you can
// pull up because sometimes when you're taking a card, you have to decide on the map.").

import type { ComponentType } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { entriesRead } from "../../../../packages/shell/test/helpers.ts";
import { forgetPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { game } from "../../content/index.ts";
import { stops } from "../../wiki/events.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { mapOver } from "../map-over.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { DRAWER, FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const BOXES = [box(1728, 934, "desk"), box(844, 390, "phone")];

function opened(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(s));
  store.settleNow();
  return store;
}
const drawnIn = <P extends object>(store: Store<Shape>, b: DesignBox, view: ComponentType<P>, props: P): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, createElement(view, props))));
const pageOf = (store: Store<Shape>, b: DesignBox): string => drawnIn(store, b, Page, { box: b });

/** The corner's stones over the page, and whether a press of the map's opens it: M is a press of that stone (the shell's app/keys.ts), and does nothing where none stands. */
const stonesOf = (store: Store<Shape>, b: DesignBox) => {
  const corner = drawnIn(store, b, client.views.corner!, { model: store.getSnapshot().model, send: store.send, box: b });
  return { has: (name: string) => corner.includes(`data-control="${name}"`), opens: /<button[^>]* data-control="map"[^>]* aria-expanded=/.test(corner) };
};

/** What a map is, whatever has been done on it. */
const roads = (m: MapView) => ({ stops: m.stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: m.paths });

const saves = script(null).frames.flatMap(({ id, save }) => ((save as DelveState | null)?.inner ? [{ id, s: save as DelveState }] : []));

describe("the act's map over a page", () => {
  // Regression (2026-12-24, found before it went out): on a run's first page, where its pair of cards is chosen, the act has no
  // map yet, and on the lesson's boards there is none at all; there its stone lit up, the page paled, and nothing was drawn.
  it("has its stone and its key exactly where there is a map to open: on every page of a run, its first one too", () => {
    const lessons = Object.entries(engine.starts!).filter(([name]) => name.startsWith("lesson-")).map(([id, start]) => ({ id, s: start(1) }));
    expect(lessons.length).toBeGreaterThan(0);
    const without: string[] = [];
    for (const { id, s } of [...saves, ...lessons]) {
      const { screen, run } = s.inner;
      if (screen.screen === "over") continue;
      for (const b of BOXES) {
        const store = opened(s), at = `${id}, ${b.form}`, page = pageOf(store, b), stones = stonesOf(store, b), map = mapOver(store.getSnapshot().model, b) !== null;
        expect(stones.has("map"), at).toBe(map);
        expect(["deck", "rules", "settings"].filter((name) => !stones.has(name)), at).toEqual([]);
        // The map's own page shows it already.
        if (!page.includes('data-region="section"')) expect(stones.opens, at).toBe(map);
        if (!map) without.push(id);
      }
      // A fight set up by itself (the lesson's, a scripted one's) is no page of a run.
      if (run.map === undefined && screen.screen !== "encounter") expect(without, id).not.toContain(id);
    }
    expect(lessons.every(({ id }) => without.includes(id))).toBe(true);
    expect(without).not.toContain(FRAME.opening);
  });

  // Regression (played by mouse, 2026-12-24): opened in a fight, it had all of that fight's foes lying felled, and said "Done."
  // of a boss who stood beside it; and on the run's last page every room of it was bare.
  it("shows the fight she stands in, or fell in, as not won, and every one before it as won", () => {
    const starts = Object.entries(engine.starts!).filter(([id]) => !id.startsWith("lesson-")).map(([id, start]) => ({ id, s: start(1) }));
    const seen = { fight: 0, boss: 0, won: 0, lost: 0 };
    for (const { id, s } of [...saves, ...starts]) {
      const { screen, run } = s.inner, at = run.map?.stops.find((x) => x.id === run.map!.at);
      if (at === undefined || (screen.screen !== "encounter" && screen.screen !== "over")) continue;
      for (const b of BOXES) {
        const store = opened(s);
        store.openDrawer(DRAWER.map);
        const { model } = store.getSnapshot(), { dug } = mapOver(model, b)!.rock, here = dug.find((x) => x.row === at.row)!;
        const page = drawnIn(store, b, client.views.drawers[DRAWER.map]! as ComponentType<ViewProps<Shape>>, { model, send: store.send, box: b } as ViewProps<Shape>);
        const says = new RegExp(`<span[^>]*data-stop="${at.id}"[^>]*aria-label="([^"]*)"`).exec(page)![1]!, king = /aria-label="The King\. ([^"]*)"/.exec(page)?.[1];
        const won = screen.screen === "over" && screen.result === "won", standing = screen.screen === "encounter" ? screen.enc.enemies.map((e) => e.enemy as string) : null;
        if (standing !== null) expect(here.stood, id).toEqual(standing);
        if (standing !== null) expect(here.felled ?? [], id).toHaveLength(Object.keys((screen as { enc: { mech?: { course?: { felled?: object } } } }).enc.mech?.course?.felled ?? {}).length);
        expect((here.stood ?? []).length > 0, id).toBe(!won);
        expect(says.includes("Done."), `${id}: ${says}`).toBe(won && at.kind === LAST_STOP);
        if (king !== undefined) expect(king === "Done.", `${id}: ${king}`).toBe(won);
        for (const x of dug) if (x !== here && x.case !== undefined) expect([x.stood, x.felled!.length > 0], `${id}, row ${x.row}`).toEqual([undefined, true]);
        if (won) expect(here.felled!.length, id).toBeGreaterThan(0);
        seen[won ? "won" : standing === null ? "lost" : at.kind === LAST_STOP ? "boss" : "fight"]++;
      }
    }
    expect(Object.values(seen).every((n) => n > 0), JSON.stringify(seen)).toBe(true);
  });

  // The shell stands the offered cards small beside a map that covers them (its ui/Offered.tsx); at 1440 by 900 this one lies on the first pair.
  it("says it keeps the offered cards in sight where it does: beside a won fight's, and beside the first morning's in a window wide enough", () => {
    const keeps = (id: string, b: DesignBox): boolean => client.views.keepsOffers!(opened(saves.find((f) => f.id === id)!.s).getSnapshot().model, b);
    const won = saves.find(({ s }) => s.inner.screen.screen === "reward" && s.inner.screen.opening !== true)!.id;
    const wide = box(1728, 934, "desk"), narrow = box(1440, 900, "desk"), phone = box(844, 390, "phone");
    expect([wide, narrow, phone].map((b) => keeps(FRAME.opening, b))).toEqual([true, false, false]);
    expect([wide, narrow, phone].map((b) => keeps(won, b))).toEqual([true, true, false]);
  });

  it("is drawn over a run's first page with every stop's sign", () => {
    const { s } = saves.find((f) => f.id === FRAME.opening)!;
    for (const b of BOXES) {
      const store = opened(s);
      store.openDrawer(DRAWER.map);
      const over = drawnIn(store, b, client.views.drawers[DRAWER.map]! as ComponentType<ViewProps<Shape>>, { model: store.getSnapshot().model, send: store.send, box: b } as ViewProps<Shape>);
      for (const stop of store.obs()!.ahead!.map.stops) expect(over, `${stop.id}, ${b.form}`).toContain(`data-stop="${stop.id}"`);
    }
  });

  // The owner's Mac, 2026-12-24: "whatever says a name on the page can be looked up from there, the map included".
  it("leads from every stop to who waits there, else to what such a stop is", async () => {
    const { s } = saves.find((f) => f.id === FRAME.opening)!;
    await entriesRead({ stops, foes: Object.values(game.content.enemies).map(({ id, name, role }) => ({ id, name, act: 1, role, fights: [] })) as never });
    try {
      for (const b of BOXES) {
        const store = opened(s);
        store.openDrawer(DRAWER.map);
        const over = drawnIn(store, b, client.views.drawers[DRAWER.map]! as ComponentType<ViewProps<Shape>>, { model: store.getSnapshot().model, send: store.send, box: b } as ViewProps<Shape>), { map, heads } = store.obs()!.ahead!;
        const named = (stop: string) => new RegExp(`<[^>]*data-stop="${stop}"[^>]*>`).exec(over)?.[0].match(/data-thing="([^"]*)"/)?.[1];
        expect(Object.keys(heads!).length, b.form).toBeGreaterThan(1);
        const ofKind = (kind: string) => `s:${stops.find((x) => x.name === game.content.map!.kinds[kind]?.word)?.id}`;
        for (const { id, kind } of map.stops) expect(named(id), `${kind} ${id}, ${b.form}`).toBe(heads![id] === undefined ? ofKind(kind) : `e:${heads![id]!.foe}`);
      }
    } finally {
      forgetPages();
    }
  });

  it("is on a run's first page the very map the run then goes by, whichever pair is taken or none", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (let seed = 1; seed <= 8; seed++) {
        const s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), { ahead, legal } = engine.observe(s);
        for (const { key } of legal) {
          const at = `${difficulty}, ${seed}, ${key}`, r = engine.step(s, key);
          if (!r.ok) throw new Error(r.reason);
          const then = engine.observe(r.state);
          expect(then.ahead, at).toBeUndefined();
          expect(roads(ahead!.map), at).toEqual(roads(then.inner.run.map!));
          expect([ahead!.heads, ahead!.king], at).toEqual([then.heads, then.king]);
        }
      }
  });
});
