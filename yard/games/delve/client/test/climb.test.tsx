// A run's last page climbs out of her dig (2026-12-23, climb.tsx, skin/climb.ts): every place of the run in its order, with
// whom she felled there, from the fight she fell in up to her house; how long it takes; what a press does meanwhile; what is
// heard; and the page it comes to, which is whole from its first frame and the same with no climb.

import type { ReactElement } from "react";
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BedHand, DesignBox, GameShape, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { audioOf } from "../audio.ts";
import { Climbs, climbMs, useClimb, useEndingAhead, useLights, wayUp } from "../climb.tsx";
import { engine } from "../engine.tsx";
import { besideHer } from "../frame/herself.tsx";
import { overBelt } from "../frame/room.ts";
import client from "../index.tsx";
import { digFrame, digRoom, dugOf } from "../lastdig.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL, FRAME } from "../shape.tsx";
import { climbUp, shaftOf } from "../skin/climb.ts";
import type { Dug, Hollow } from "../skin/lastdig.ts";
import { ROWS, mouthOf } from "../skin/lastdig.ts";
import { takeBeds } from "../skin/quiet.ts";
import type { Raster } from "../skin/voxels.ts";
import { script } from "./scripted.ts";

vi.mock("../skin/alive.ts", async (real) => ({ ...(await real<typeof import("../skin/alive.ts")>()), live: () => () => {} }));

const frames = script(null).frames, save = (id: string): DelveState => structuredClone(frames.find((f) => f.id === id)!.save as DelveState);
const lost = save("ending-lost"), won = save(FRAME.summary), whole = dugOf(engine.observe(won))!;
/** The way of the won run, the most stops a run has, as one that ended at its `n`th. */
function fellAt(n: number): Dug {
  const hollows = whole.hollows.slice(0, n), last = hollows.at(-1)!;
  return { won: false, shut: [], hollows: [...hollows.slice(0, -1), { ...last, felled: [], stood: ["enemy/delve_wolf"], to: 0 }] };
}
const LONGEST = whole.hollows.length, RUNS = [dugOf(engine.observe(lost))!, fellAt(1), fellAt(ROWS + 2), fellAt(LONGEST)];

const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
// The last two do not fill their windows.
const BOXES = [box(1728, 934, "desk"), box(844, 390, "phone"), box(1024, 900, "desk"), box(1000, 380, "phone")];
/** A page's body over her belt, and its picture's measure. */
function pageAt(b: DesignBox, dug: Dug) {
  const form = b.form!, body = overBelt(b.size, form), reached = dug.hollows.at(-1)!.act;
  return { form, body: { ...body, top: 0 }, measure: digFrame(digRoom(body, besideHer(b).from, form, reached, false, dug.won)!, form, b.scale, reached) };
}
const wayOf = (b: DesignBox, dug: Dug, speed: "normal" | "fast" = "normal") => {
  const { form, body, measure } = pageAt(b, dug);
  return wayUp(measure.frame, measure.cell, dug, form, b, body, speed);
};

function drawn(dug: Dug, high = 48): Raster {
  const parts = climbUp(pageAt(BOXES[0]!, dug).measure.frame, dug, high);
  for (;;) {
    const step = parts.next();
    if (step.done) return step.value;
  }
}

describe("the shaft of a lost run", () => {
  it("has a room for each stop in the run's order, each under the one before and a ladder between them, from the grass by her house down", () => {
    for (const dug of RUNS) {
      const { frame: f } = pageAt(BOXES[0]!, dug).measure, s = shaftOf(f, dug, 84), at = `${dug.hollows.length} stops`;
      expect(s.rooms, at).toHaveLength(dug.hollows.length);
      expect(s.downs[0], at).toMatchObject({ x: mouthOf(f, dug) });
      for (const [i, room] of s.rooms.entries()) {
        const over = s.rooms[i - 1], down = s.downs[i]!;
        expect([room.x >= 0, room.x + room.w <= f.w, room.y > 0], at).toEqual([true, true, true]);
        if (over !== undefined) expect(room.y + room.h, at).toBeLessThan(over.y);
        // The ladder stands in this room, and its top in the one over it, or at the grass.
        expect([down.y, down.y + down.h], at).toEqual([room.y, over?.y ?? s.h]);
        for (const o of [room, ...(over === undefined ? [] : [over])]) expect([down.x >= o.x, down.x + down.w <= o.x + o.w], `${at}, ladder ${i}`).toEqual([true, true]);
      }
      // Each act's ground begins between its first stop and the last of the act over it.
      expect(s.acts.map((a) => a.act), at).toEqual([...new Set(dug.hollows.map((o) => o.act))]);
    }
  });

  it("has in each room those the save says fell there, and in the last who felled her", () => {
    const o = engine.observe(lost), dug = dugOf(o)!, { stops } = o.dig!;
    expect(dug.hollows.map((h) => h.felled)).toEqual(stops.map((s) => (s.felled ?? []).map((id) => `enemy/${id}`)));
    expect(dug.hollows.at(-1)!.stood[0]).toBe(`enemy/${o.fell!.by!.enemy}`);
    const run = fellAt(LONGEST), was = drawn(run), { rooms } = shaftOf(pageAt(BOXES[0]!, run).measure.frame, run, 48);
    for (const [i, room] of rooms.entries()) {
      const other = (h: Hollow): Hollow => ({ ...h, ...(i === rooms.length - 1 ? { stood: ["enemy/delve_tor"] } : { felled: ["enemy/delve_tor", "enemy/delve_tor"] }) });
      const now = drawn({ ...run, hollows: run.hollows.map((h, j) => (j === i ? other(h) : h)) });
      const changed = now.pixels.flatMap((ink, k) => (ink === was.pixels[k] ? [] : [{ x: k % now.w, y: now.h - 1 - Math.floor(k / now.w) }]));
      expect(changed.length, `room ${i}`).toBeGreaterThan(0);
      expect(changed.filter((p) => p.x < room.x || p.x >= room.x + room.w || p.y < room.y - 2 || p.y >= room.y + room.h), `room ${i}`).toEqual([]);
    }
  });

  it("climbs past what an older run holds, and draws nothing that it does not say", () => {
    const { dug: _, ...course } = lost.inner.run.mech!["course"] as CourseRun;
    const older = dugOf(engine.observe({ ...lost, inner: { ...lost.inner, run: { ...lost.inner.run, mech: { ...lost.inner.run.mech, course } } } } as DelveState))!;
    expect(older.hollows.length).toBeGreaterThan(0);
    expect(shaftOf(pageAt(BOXES[0]!, older).measure.frame, older, 84).rooms).toHaveLength(older.hollows.length);
    expect(drawn(older).pixels.some(Boolean)).toBe(true);
    // 2026-12-23, as asked, of an event: "her own sign for it, small, or an empty lit room; nothing invented".
    const second = (h: Partial<Hollow>) => drawn({ ...fellAt(3), hollows: fellAt(3).hollows.map((o, i) => (i === 1 ? { act: 0, row: 1, stop: "event" as const, from: null, to: null, felled: [], stood: [], got: [], ...h } : o)) }).pixels.join();
    expect(second({})).toBe(second({ stop: "fight" }));
    expect(second({ event: "well" })).not.toBe(second({}));
  });
});

describe("the climb", () => {
  // 2026-12-23, as asked: "A run of one place: the climb is short, 0.6 s at least. A run of thirty: never over 3 s at Normal, a third of it at Fast, none at Instant".
  it("is as long as the run, within its bounds, a third of it at Fast and nothing at Instant", () => {
    const each = Array.from({ length: 30 }, (_, i) => climbMs(i + 1, "normal"));
    expect(each[0]).toBeGreaterThanOrEqual(600);
    expect(each[0]).toBeLessThan(1000);
    expect(each).toEqual([...each].sort((a, b) => a - b));
    expect(each.at(-1)).toBeLessThanOrEqual(3000);
    for (const [i, ms] of each.entries()) expect([Math.abs(climbMs(i + 1, "fast") - ms / 3) < 1, climbMs(i + 1, "instant")]).toEqual([true, 0]);
  });

  it("begins as the fight's page lies in the window, and ends as the page at rest", () => {
    const lies = (css: string, name: string, at: string) => new RegExp(`@keyframes ${name} \\{.*?(?:^|\\s)${at}% \\{ transform: translate\\((-?[\\d.]+)px, (-?[\\d.]+)px\\) scale\\(([\\d.]+)\\)`).exec(css)!.slice(1).map(Number);
    for (const b of BOXES)
      for (const dug of RUNS) {
        const { css } = wayOf(b, dug), at = `${b.size.w} by ${b.size.h}, ${dug.hollows.length} stops`;
        for (const [name, when] of [["delve-climb-back", "0.0"], ["delve-climb", "100.0"]] as const) {
          const [x, y, k] = lies(css, name, when);
          expect([Math.abs(x!) <= 0.1, Math.abs(y!) <= 0.1, k], `${at}, ${name}`).toEqual([true, true, 1]);
        }
      }
  });

  it("is heard as steps in her own time, softer than a blow, and a wind that comes with the grass", () => {
    const { sounds } = audioOf({});
    for (const b of BOXES)
      for (const dug of RUNS)
        for (const speed of ["normal", "fast"] as const) {
          const { heard, ms } = wayOf(b, dug, speed), at = `${b.form}, ${dug.hollows.length} stops, ${speed}`, steps = heard.filter((x) => x.ask.sound === "walk.step");
          expect(heard.filter((x) => x.ask.sound !== "walk.step").map((x) => x.ask.sound), at).toEqual(["climb.wind"]);
          expect(heard.every((x) => x.at >= 0 && x.at <= ms), at).toBe(true);
          expect(steps.length, at).toBeGreaterThanOrEqual(2);
          for (const [i, x] of steps.entries()) {
            if (i > 0 && steps.length > 2) expect(x.at - steps[i - 1]!.at, at).toBeGreaterThan(100);
            expect(sounds["walk.step"]!.level + (x.ask.gain ?? 0), at).toBeLessThan(sounds["hit.foe"]!.level - 3);
          }
        }
  });
});

/** The browser's idle moments and its frames, had when a test says so. */
const idle: (() => void)[] = [], nextFrame: (() => void)[] = [];
beforeEach(() => {
  idle.length = nextFrame.length = 0;
  vi.stubGlobal("requestIdleCallback", (w: () => void) => idle.push(w));
  vi.stubGlobal("cancelIdleCallback", (id: number) => (idle[id - 1] = () => {}));
  vi.stubGlobal("requestAnimationFrame", (w: () => void) => nextFrame.push(w));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => (nextFrame[id - 1] = () => {}));
});
const paints = () => {
  for (let i = 0; i < idle.length; i++) idle.splice(i, 1, () => {})[0]!();
};

/** What the page's sound is asked for, in order. */
const asked: string[] = [];
takeBeds({ sink: () => {}, end: () => asked.push("music ends"), again: () => asked.push("music"), play: (a: SoundAsk) => asked.push(a.sound) } satisfies BedHand as BedHand);
beforeEach(() => void (asked.length = 0));

const storeOf = (s: DelveState, settings: Parameters<Store<Shape>["setSettings"]>[0]): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(s);
  store.setSettings({ speed: "instant" });
  store.settleNow();
  store.setSettings(settings);
  return store;
};
const inStore = (store: Store<Shape>, b: DesignBox, what: ReactElement) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, what));

/** The last turn of her last fight, with what is painted under it, and then the page that comes of it; `turns` brings that. */
async function climbing(b: DesignBox, settings: Parameters<Store<Shape>["setSettings"]>[0] = { speed: "normal", motion: "full" }, dug = RUNS[2]!) {
  const { form, body, measure } = pageAt(b, dug);
  let turn = () => {}, now = 0;
  const Fight = () => (useEndingAhead(measure, dug, form), null);
  const Top = () => createElement(Climbs, { climb: useClimb(dug, measure, b, body), measure, children: createElement("b", { "data-words": "" }) });
  function Both() {
    const [page, to] = useState("fight");
    turn = () => to((was) => (was === "ending" ? "gone" : "ending"));
    return page === "fight" ? createElement(Fight) : page === "ending" ? createElement(Top) : null;
  }
  const page = await mounted(inStore(storeOf(lost, settings), b, createElement(Both)));
  const doc = document as unknown as { createElement: (name: string) => object }, make = doc.createElement;
  doc.createElement = (name) => Object.assign(make(name), { getContext: () => ({}), getAnimations: () => [{ currentTime: now }] });
  return {
    page, way: wayOf(b, dug, settings.speed === "fast" ? "fast" : "normal"),
    turns: () => page.after(() => turn()),
    climbs: () => page.of("div").some((d) => "data-climbs" in d),
    shaft: () => page.of("div").some((d) => "data-shaft" in d),
    /** The climb is `ms` on its way. */
    at: (ms: number) => page.after(() => {
      now = ms;
      for (const w of nextFrame.splice(0)) w();
    }),
  };
}

/** What the run's last page waits for, asked as the shell asks it. */
const comesTo = (b: DesignBox) => client.needs!("ending", null, { model: storeOf(lost, { speed: "instant" }).getSnapshot().model, box: b });

describe("the page of a lost run, on its way up", () => {
  it("waits for its picture under the fight, climbs once, and is at rest when it gets there and when it is come back to", async () => {
    for (const b of BOXES.slice(0, 2)) {
      const { page, turns, climbs, shaft } = await climbing(b);
      const comes = comesTo(b);
      expect(comes, b.form).toBeInstanceOf(Promise);
      paints();
      await comes;
      expect(comesTo(b), b.form).toBeNull();
      await turns();
      expect([climbs(), shaft()], b.form).toEqual([true, true]);
      await page.tells("animationend", { animationName: "delve-climb-opens" });
      expect(climbs(), b.form).toBe(true);
      await page.tells("animationend", { animationName: "delve-climb" });
      expect([climbs(), shaft(), page.of("b").length], b.form).toEqual([false, false, 1]);
    }
  });

  // 2026-12-23, as asked: "a press anywhere else ends the climb at the top. No second press for anybody."
  it("is at the top at the first press or key, which goes on to what it was made on", async () => {
    for (const kind of ["pointerdown", "keydown"]) {
      const { page, turns, climbs, at, way } = await climbing(BOXES[0]!);
      paints();
      await turns();
      const second = way.heard.filter((x) => x.ask.sound === "walk.step")[1]!.at;
      await at(second);
      expect(asked.filter((s) => s === "walk.step"), kind).toHaveLength(2);
      const press = { preventDefault: vi.fn(), stopPropagation: vi.fn(), stopImmediatePropagation: vi.fn() };
      expect(await page.tells(kind, press), kind).toBeGreaterThan(0);
      expect([climbs(), page.of("b").length], kind).toEqual([false, 1]);
      for (const kept of Object.values(press)) expect(kept, kind).not.toHaveBeenCalled();
      // Her steps end with it, and the page's music begins.
      await at(way.ms);
      expect(asked.filter((s) => s !== "music ends"), kind).toEqual(["walk.step", "walk.step", "music"]);
      asked.length = 0;
    }
  });

  it("has its music begin once she is up, and no sound of the loss over her steps", async () => {
    const audio = audioOf({}), { model, shell } = storeOf(lost, { speed: "normal" }).getSnapshot(), knell = { e: "runEnded", result: "lost" } as Parameters<NonNullable<typeof audio.event>>[0];
    expect(shell.screen).toBe("game");
    expect(audio.event!(knell)).toBe("run.lost");
    const { page, turns, at, way } = await climbing(BOXES[1]!);
    paints();
    await turns();
    await page.after(() => audio.page!("fight", "ending", model.obs, model));
    expect([asked, audio.event!(knell)]).toEqual([["music ends"], null]);
    await at(way.ms);
    expect(asked.filter((s) => s === "walk.step").length).toBe(way.heard.length - 1);
    expect(asked).toContain("climb.wind");
    expect(asked).not.toContain("music");
    await page.tells("animationend", { animationName: "delve-climb" });
    expect([asked.at(-1), audio.event!(knell)]).toEqual(["music", null]);
    await turns();
    expect(audio.event!(knell)).toBe("run.lost");
  });

  it("is at the top at once at Instant, with motion off, and where nothing was painted for it", async () => {
    for (const settings of [{ speed: "instant", motion: "full" }, { speed: "normal", motion: "reduced" }] as const) {
      const { turns, climbs } = await climbing(BOXES[0]!, settings);
      expect(comesTo(BOXES[0]!)).toBeNull();
      paints();
      await turns();
      expect(climbs(), `${settings.speed}, ${settings.motion}`).toBe(false);
    }
  });
});

describe("the page she comes up to", () => {
  const pageOf = (s: DelveState, b: DesignBox, settings: Parameters<Store<Shape>["setSettings"]>[0]) => renderToStaticMarkup(inStore(storeOf(s, settings), b, createElement(Page, { box: b })));
  /** What of a page moves as it climbs: the element with `data-climbs`, whole. */
  function moves(page: string): string {
    const from = page.lastIndexOf("<div", page.indexOf("data-climbs"));
    let deep = 0;
    for (const tag of page.slice(from).matchAll(/<(\/?)div\b[^>]*>/g)) {
      deep += tag[1] === "/" ? -1 : 1;
      if (deep === 0) return page.slice(from, from + tag.index + tag[0].length);
    }
    throw new Error("no end of what climbs");
  }

  it("has every word and button it has with no climb, and its buttons stand still, to be pressed from the first frame", async () => {
    for (const b of BOXES.slice(0, 2)) {
      const s = storeOf(lost, { speed: "normal", motion: "full" }), still = pageOf(lost, b, { speed: "instant" });
      const said = (page: string) => page.replace(/<style>.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      expect(still).not.toContain("data-climbs");
      // Under the last turn of the fight she fell in.
      const { form, measure } = pageAt(b, RUNS[0]!);
      await mounted(inStore(s, b, createElement(() => (useEndingAhead(measure, RUNS[0]!, form), null))));
      const comes = comesTo(b);
      expect(comes, b.form).toBeInstanceOf(Promise);
      paints();
      await comes;
      expect(comesTo(b), b.form).toBeNull();
      const page = renderToStaticMarkup(inStore(s, b, createElement(Page, { box: b })));
      expect(page, b.form).toContain("data-climbs");
      expect(said(page), b.form).toBe(said(still));
      const up = moves(page);
      for (const control of ["again", "new-hard", CONTROL.toTitle]) {
        const tag = [...page.matchAll(/<button[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(`data-control="${control}"`));
        expect([tag.length, tag[0]?.includes("disabled"), up.includes(`data-control="${control}"`)], `${b.form}, ${control}`).toEqual([1, false, false]);
      }
    }
  });

  // 2026-12-24, as asked: a won run's page climbs "by the same way as after a lost run and no longer than it".
  it("is climbed up to after a won run too, and the win is heard once she is up", async () => {
    const { turns, climbs, page } = await climbing(BOXES[0]!, { speed: "normal", motion: "full" }, whole);
    paints();
    await turns();
    expect([climbs(), wayOf(BOXES[0]!, whole).ms, asked.includes("run.won")]).toEqual([true, climbMs(LONGEST, "normal"), false]);
    await page.tells("animationend", { animationName: "delve-climb" });
    expect([climbs(), asked.filter((s) => s === "run.won" || s === "music")]).toEqual([false, ["run.won", "music"]]);
  });

  // 2026-12-23, as asked: "DEFEND THE HOUSE AGAIN lights them".
  it("lights her windows at the press that starts the next run, and goes on a moment later, once", async () => {
    vi.useFakeTimers();
    try {
      const sent: string[] = [];
      let send: (a: { kind: string }) => void = () => {};
      const Way = () => {
        const l = useLights(((a: { kind: string }) => void sent.push(a.kind)) as never);
        send = l.send as never;
        return createElement("i", { "data-lit": String(l.lit) });
      };
      const page = await mounted(inStore(storeOf(lost, { speed: "normal", motion: "full" }), BOXES[0]!, createElement(Way))), lit = () => page.of("i")[0]!["data-lit"];
      await page.after(() => send({ kind: "title" }));
      expect([sent, lit()]).toEqual([["title"], "false"]);
      await page.after(() => (send({ kind: "newRun" }), send({ kind: "newRun" })));
      expect([sent, lit()]).toEqual([["title"], "true"]);
      await page.after(() => vi.advanceTimersByTime(1000));
      expect(sent).toEqual(["title", "newRun"]);
    } finally {
      vi.useRealTimers();
    }
  });
});
