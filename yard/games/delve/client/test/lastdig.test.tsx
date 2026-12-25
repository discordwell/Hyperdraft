// The run's last page as its own dig (2026-12-23; lastdig.tsx, skin/lastdig.ts): a hollow for each kind of stop, her health
// beside them, what waits below a lost run; a run of the most stops whole on the page at each size, with its words and its
// ways on over no hollow; what pointing at a hollow says; an older run by what it knows; and no button that waits for
// the picture.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Answer } from "../../../../packages/shell/src/lookback/asking.ts";
import { askingOf } from "../../../../packages/shell/src/lookback/asking.ts";
import { skinCss } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { blockCss } from "../blocks.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { clearOf, digFrame, digRoom, dugOf, hollowWords, pictured } from "../lastdig.tsx";
import { besideHer } from "../frame/herself.tsx";
import { overBelt } from "../frame/room.ts";
import { paintAhead } from "../painted.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { CONTROL, FRAME, VALUE } from "../shape.tsx";
import { INK, tone, voxel } from "../skin.tsx";
import { remainsOf } from "../skin/remains.ts";
import type { Dug, Frame, Hollow, Stop } from "../skin/lastdig.ts";
import { ACTS, ROWS, lastDig, seatOf } from "../skin/lastdig.ts";
import type { Raster } from "../skin/voxels.ts";
import { AGAIN_WORDS } from "../views.tsx";
import { wordsOn } from "./legible.ts";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const frame = (id: string): DelveState => frames.find((f) => f.id === id)!.save as DelveState;
const [won, lost] = [frame(FRAME.summary), frame("ending-lost")];

/** The same page of a run whose build did not keep her way. */
function older(s: DelveState): DelveState {
  const { dug: _, ...course } = s.inner.run.mech!["course"] as CourseRun;
  return { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course } } } } as DelveState;
}

function drawn(f: Frame, dug: Dug): Raster {
  const parts = lastDig(f, dug);
  for (;;) {
    const step = parts.next();
    if (step.done) return step.value;
  }
}
const SMALL: Frame = { w: 420, h: 240, sky: 50, foot: 20, left: 0, reached: 0 };
const stop = (row: number, s: Stop, more: Partial<Hollow> = {}): Hollow => ({ act: 0, row, stop: s, from: 1, to: 1, felled: [], stood: [], got: [], ...more });
/** What is drawn inside a hollow. */
function inside(r: Raster, f: Frame, act: number, row: number): string {
  const s = seatOf(f, act, row), out: string[] = [];
  for (let y = s.y; y < s.y + s.h; y++) out.push(...r.pixels.slice((r.h - 1 - y) * r.w + s.x, (r.h - 1 - y) * r.w + s.x + s.w));
  return out.join();
}

describe("the picture of a run's dig", () => {
  // Regression (each boss's end filmed, 2026-12-24): she had broken his house and knocked the gold off him, and here his
  // house stood whole, he had all his gold on, and he lay there with his crown on his head and his staff in his hand.
  it("has the King as his fight left him: in the ruin of his house, among his gold, or on his knee without his crown", () => {
    const f: Frame = { w: 800, h: 415, sky: 83, foot: 48, left: 0, reached: 2 }, s = seatOf(f, 2, ROWS), { crown, gold } = INK, shines = new Set<string>([crown, gold].flatMap((ink) => [-2, -1, 0, 1, 2].map((n) => tone(ink, n))));
    const hall = (felled: readonly string[]) => inside(drawn(f, { won: true, shut: [], hollows: [stop(ROWS, "boss", { act: 2, felled })] }), f, 2, ROWS).split(",");
    /** How high up its hall anything is that is not there with nobody in it, as a share of the hall. */
    const high = (felled: string) => { const was = hall([]), now = hall([felled]), seatless = felled !== "enemy/delve_stowe"; return now.findLastIndex((ink, i) => (seatless ? i % s.w < s.w * 0.3 : true) && ink !== was[i]) / s.w / s.h; };
    expect(high("enemy/delve_kinghouse")).toBeLessThan(0.6);
    expect(high("enemy/delve_kinggold")).toBeLessThan(0.6);
    // From the top down: his head, and nothing that shines till well under it (his eyes burn).
    const { raster: he } = remainsOf("enemy/delve_stowe", 1)!, top = he.pixels.slice(0, he.w * Math.floor(he.h * 0.2)), low = he.pixels.slice(he.w * Math.floor(he.h * 0.5));
    expect(top.filter(Boolean).length).toBeGreaterThan(100);
    expect(top.filter((ink) => shines.has(ink))).toEqual([]);
    expect(low.filter((ink) => shines.has(ink)).length).toBeGreaterThan(40);
  });

  it("hollows out each kind of stop as its own, and leaves the rock closed where nothing was dug", () => {
    const wolf = ["enemy/delve_wolf"];
    const kinds: readonly Hollow[] = [stop(1, "fight", { felled: wolf }), stop(1, "sleep"), stop(1, "forge"), stop(1, "fire"), stop(1, "trader"), stop(1, "event", { event: "well" }), stop(1, "event", { event: "cups" }), stop(1, "fight", { stood: wolf, to: 0 })];
    const looks = kinds.map((k) => inside(drawn(SMALL, { won: false, hollows: [stop(0, "sleep"), k], shut: [] }), SMALL, 0, 1));
    const closed = inside(drawn(SMALL, { won: false, hollows: [stop(0, "sleep")], shut: [] }), SMALL, 0, 1);
    expect(new Set([...looks, closed]).size).toBe(kinds.length + 1);
  });

  it("shows a little of what waits in a hall she did not reach, by who waits there, and darker than any hollow", () => {
    const with_ = (...waits: string[]) => drawn(SMALL, { won: false, hollows: [stop(0, "sleep")], shut: [{ act: 0, row: ROWS, stop: "boss", waits }] });
    const tor = with_("enemy/delve_tor"), other = with_("enemy/delve_serpent");
    expect(inside(tor, SMALL, 0, ROWS)).not.toBe(inside(other, SMALL, 0, ROWS));
    const light = (inks: string) => inks.split(",").reduce((n, ink) => n + parseInt(ink.slice(3, 5), 16), 0) / inks.split(",").length;
    expect(light(inside(tor, SMALL, 0, ROWS))).toBeLessThan(light(inside(tor, SMALL, 0, 0)) * 0.7);
  });

  it("draws her health as thick as it was", () => {
    const s = seatOf(SMALL, 0, 1);
    const thick = (left: number): number => {
      const r = drawn(SMALL, { won: true, hollows: [stop(0, "fight", { to: left }), stop(1, "sleep", { from: left, to: left })], shut: [] });
      let n = 0;
      for (let y = 0; y < s.y; y++) if (r.pixels[(r.h - 1 - y) * r.w + s.x + s.w - 4] === INK.health) n++;
      return n;
    };
    expect([thick(1), thick(0.5), thick(0.01)]).toEqual([7, 4, 1]);
  });
});

describe("the page of a run's dig", () => {
  const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
    const b = boxFor({ w, h }, form, true);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box;
  };
  const BOXES = [box(1728, 934, "desk"), box(1280, 720, "desk"), box(1024, 768, "desk"), box(844, 390, "phone"), box(712, 300, "phone"), box(932, 430, "phone")];

  /** `whole`: with the corner the shell lays over a page of a run. */
  function pageOf(s: DelveState, b = BOXES[0]!, on: (store: Store<Shape>) => void = () => {}, whole = false): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    on(store);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, createElement(Page, { box: b }), whole && hasCorner(client.views, store.getSnapshot()) && createElement(CornerLayer, { box: b, fight: false, panel: null, inert: false }))));
  }

  // Regression (2026-12-24): once the shell laid its corner here too, every stone stood there twice, one on the other, and as
  // two pieces of the page had one name its turn was dropped.
  it("has the four stones every page has, each once, and UNDO's only where it leads back", () => {
    for (const s of [won, lost])
      for (const b of BOXES) {
        const page = pageOf(s, b, undefined, true);
        expect(page.split('data-region="corner"').length - 1, `${b.size.w}`).toBe(1);
        for (const sign of ["deck", "map", "rules", "settings"]) expect(page.split(`data-control="${sign}"`).length - 1, `${sign}, ${b.size.w}`).toBe(1);
        expect(page).not.toContain('data-control="undo"');
      }
  });

  it("has room for the most stops a map allows, each a hollow of its own between the page's words and its ways on", () => {
    for (const b of BOXES)
      for (const deals of [false, true])
        for (let reached = 0; reached < ACTS; reached++) {
          const phone = b.form === "phone", room = digRoom(overBelt(b.size, b.form!), besideHer(b).from, b.form!, reached, deals), at = `${b.size.w} by ${b.size.h}, act ${reached + 1}, deals ${deals}`;
          if (room === null) {
            // Only a low phone with the deals laid out gives the picture up.
            expect([phone, deals], at).toEqual([true, true]);
            continue;
          }
          const m = digFrame(room, b.form!, b.scale, reached), { frame: f, cell } = m;
          expect(clearOf(m), at).toBeLessThan(Math.max(room.w * 0.43, phone ? 0 : 540));
          const seats = Array.from({ length: reached + 1 }, (_, act) => Array.from({ length: ROWS + 1 }, (_, row) => seatOf(f, act, row))).flat();
          for (const [i, s] of seats.entries()) {
            expect(s.x, at).toBeGreaterThanOrEqual(0);
            expect(s.x + s.w, at).toBeLessThanOrEqual(f.w);
            expect(s.y * cell, at).toBeGreaterThanOrEqual(room.foot - 1);
            expect((s.y + s.h) * cell, at).toBeLessThanOrEqual(room.h - room.sky);
            for (const o of seats.slice(i + 1)) expect(s.x < o.x + o.w && o.x < s.x + s.w && s.y < o.y + o.h && o.y < s.y + s.h, at).toBe(false);
          }
        }
  });

  it("says at each hollow who was there and what it cost her", () => {
    const o = engine.observe(won), { stops } = o.dig!;
    expect(stops).toHaveLength(ACTS * (ROWS + 1));
    for (const s of stops) {
      const { title, line } = hollowWords(o, s);
      expect(title).not.toBe("");
      const cost = s.came! - s.left!;
      expect(line).toBe(cost > 0 ? `It cost you ${cost} health.` : cost < 0 ? `It gave you ${-cost} health back.` : "It cost you no health.");
    }
    const fell = engine.observe(lost), last = fell.dig!.stops.at(-1)!;
    expect(hollowWords(fell, last).title.startsWith(fell.fell!.by!.name)).toBe(true);
    expect(hollowWords(fell, last).line).toBe(`It took your last ${last.came} health.`);
  });

  it("draws an older run by what it knows: its fights and its map, no health and no biggest Work", () => {
    for (const s of [older(won), older(lost)]) {
      const o = engine.observe(s), dug = dugOf(o)!;
      expect(dug.hollows.length).toBeGreaterThan(0);
      for (const h of dug.hollows) expect([h.from, h.to]).toEqual([null, null]);
      for (const x of o.dig!.stops) expect(hollowWords(o, x).line).toMatch(/^You (won|fell|stopped) here\.$/);
      const f = { ...SMALL, reached: ACTS - 1 };
      expect(drawn(f, dug).pixels.includes(INK.health)).toBe(false);
      const page = pageOf(s);
      expect(page).toContain("data-hollow=");
      expect(page).not.toContain(VALUE.bestWork);
    }
  });

  it("answers before the picture is there, won or lost, at each size", () => {
    for (const s of [won, lost])
      for (const b of BOXES) {
        const page = pageOf(s, b);
        expect(page).toContain('data-region="last-dig"');
        expect(page).not.toContain("data-drawn");
        for (const control of ["again", s.inner.run.difficulty === "hard" ? "new-regular" : "new-hard", CONTROL.toTitle]) {
          const tag = [...page.matchAll(/<button[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(`data-control="${control}"`));
          expect(tag, control).toHaveLength(1);
          expect(tag[0]).not.toContain("disabled");
        }
      }
  });

  // Regression (a film of a lost run's answer, 2026-12-24): SHOW ME stood in it as a second yellow block.
  it("has one yellow button after a loss, the next run's, whatever \"Why did I lose?\" has come to", () => {
    const css = skinCss(voxel) + blockCss(), show = { state: lost, ways: [] }, NOT: Answer = { thinking: null, told: null, failed: false };
    const answers: readonly (readonly [Answer, string])[] = [
      [NOT, "why-lost"],
      [{ ...NOT, failed: true }, "why-lost"],
      [{ ...NOT, told: { lines: ["Turn 1."], end: "found", show } }, "why-lost-show"],
    ];
    for (const b of BOXES)
      for (const [answer, control] of answers) {
        const page = pageOf(lost, b, (store) => {
          vi.spyOn(store, "lostFight").mockReturnValue({ id: null, name: null, hp: null, whole: true, base: lost, keys: [], before: null, lost: true });
          vi.spyOn(askingOf(store as unknown as Store<GameShape>)!, "of").mockReturnValue(answer);
        });
        expect(page).toContain(`data-control="${control}"`);
        expect(wordsOn(page, css).filter((r) => !r.off && r.under === INK.work).map((r) => r.text), `${Math.round(b.size.w)} wide, ${control}`).toEqual([expect.stringContaining(AGAIN_WORDS)]);
      }
  });

  // Regression (a film of a lost run and of a won one, 2026-12-23): the page stood about a second as four flat bands of
  // colour before its picture came. The fight's last turn paints it (views.tsx `EndingAhead`).
  it("stands whole from the first frame where the last turn had time to paint it", () => {
    const work: (() => void)[] = [];
    vi.stubGlobal("requestIdleCallback", (w: () => void) => work.push(w));
    vi.stubGlobal("cancelIdleCallback", (id: number) => (work[id - 1] = () => {}));
    try {
      for (const s of [won, lost]) {
        const o = engine.observe(s), dug = dugOf(o)!, reached = dug.won ? ACTS - 1 : dug.hollows.at(-1)!.act, b = BOXES[0]!;
        const room = digRoom(overBelt(b.size, "desk"), besideHer(b).from, "desk", reached, false, dug.won)!;
        expect(pageOf(s, b)).not.toContain("data-drawn");
        paintAhead(pictured(digFrame(room, "desk", b.scale, reached).frame, dug));
        for (let i = 0; i < work.length; i++) work[i]!();
        expect(pageOf(s, b)).toContain('data-region="last-dig" data-drawn=""');
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

/** Only the last page holds it. */
it("no other page's observation holds the run's dig", () => {
  for (const f of frames) if (f.save !== null) expect((engine.observe(f.save as DelveState) as DelveObs).dig !== undefined, f.id).toBe((f.save as DelveState).inner.screen.screen === "over");
});
