// How a card is made better (the coordinator, 2026-12-23: "THE BLACK BAR COMES OFF"; black-bar.tsx): the bars lie over what
// is new on this card and nothing else, go one after another inside one stop's time, and what tells of it is there. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/black-bar.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cues } from "../beats.tsx";
import { BlackBars, StripEnd, barsAt, barsOver, pullsOf, tugged } from "../black-bar.tsx";
import type { BeastObs } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import { STOPS, stopBeats } from "../stops.ts";
import { MadeMark } from "../views.tsx";

const B = STOPS.betters;
const LINES = [{ x: 60, y: 200, w: 120, h: 17 }, { x: 10, y: 217, w: 180, h: 17 }, { x: 150, y: 20, w: 34, h: 24 }];
/** How wide a path's shapes are, first to last. */
const span = (d: string): number => {
  const xs = [...d.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map((m) => Number(m[1]));
  return xs.length === 0 ? 0 : Math.max(...xs) - Math.min(...xs);
};

/** A card as it is drawn `k` times its size at 100, 50, and what is marked new on it, by the lines each stands on. */
function cardWith(k: number, news: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>>): HTMLElement {
  const rect = ([x, y, w, h]: readonly [number, number, number, number]) => ({ left: 100 + x * k, top: 50 + y * k, right: 100 + (x + w) * k, bottom: 50 + (y + h) * k, width: w * k, height: h * k });
  return {
    style: { transform: "rotate(9deg)" },
    getBoundingClientRect: () => rect([0, 0, 240, 340]),
    querySelectorAll: (of: string) => (news[of] ?? []).map((r) => ({ getClientRects: () => [rect(r)] })),
  } as unknown as HTMLElement;
}

describe("the black bars on a card made better", () => {
  it("lie over each line of what is new and over a new Loud number, whatever size the card is drawn at", () => {
    const news = { ".card-new": [[60, 200, 30, 17], [94, 200, 80, 17], [10, 217, 180, 17]], "[data-loud][data-new]": [[150, 20, 34, 24]] } as const;
    for (const k of [0.3, 1, 1.4]) {
      const card = cardWith(k, news);
      const bars = barsOver(card, 240).map((b) => [b.x, b.y, b.w, b.h].map(Math.round));
      // The two pieces side by side on the first line are under one.
      expect(bars, `${k}`).toEqual([[57, 200, 120, 17], [7, 217, 186, 17], [147, 20, 40, 24]]);
      expect(card.style.transform).toBe("rotate(9deg)");
    }
  });

  it("are wide enough to be taken hold of over one figure, in its middle", () => {
    const [bar] = barsOver(cardWith(1, { ".card-new": [[100, 200, 8, 17]] }), 240);
    expect(bar!.w).toBeGreaterThanOrEqual(20);
    expect(bar!.x + bar!.w / 2).toBeCloseTo(104);
  });

  it("go one after another, all inside the time that one takes", () => {
    for (let n = 1; n <= 7; n++) {
      const pulls = pullsOf(n, B.peels, B.sticks);
      expect(pulls[0]!.from, `${n}`).toBe(B.peels);
      expect(pulls.at(-1)!.to, `${n}`).toBeCloseTo(B.sticks);
      for (const [i, p] of pulls.entries()) if (i > 0) expect(p.from, `${i} of ${n}`).toBeGreaterThan(pulls[i - 1]!.from);
    }
  });

  it("hide all of it until she pulls, and none of it once the last has let go", () => {
    const [before, stuck, after] = [B.peels - 1, B.snaps - 1, B.snaps].map((t) => barsAt(LINES, t, B));
    expect(before!.bright).toBe("");
    expect(before!.lying.match(/Z/g)).toHaveLength(LINES.length);
    expect(before!.face + before!.back).toBe("");
    // The last of them is all that still lies, by its end.
    expect(stuck!.lying.match(/Z/g)).toHaveLength(1);
    expect(span(stuck!.lying)).toBeLessThan(LINES.at(-1)!.w / 3);
    expect(after!.lying).toBe("");
    expect(after!.bright.match(/Z/g)).toHaveLength(LINES.length);
    expect(after!.glow).toBe(1);
  });

  it("take the card along as they stick, and let it fall back", () => {
    expect(tugged(B.peels, B)).toBe(0);
    expect(tugged(B.snaps - 1, B)).toBeGreaterThan(0.9);
    expect(tugged(B.snaps + 1, B)).toBeLessThan(0);
    expect(Math.abs(tugged(B.ends, B))).toBeLessThan(0.01);
  });
});

describe("Ruth's stop, a card made better", () => {
  it("is no longer than it was, and winds up, tears and lets go in that order, each heard", () => {
    const { turned, reads, stops, peels, sticks, snaps, shakes, gone, ends } = B;
    const times = [0, turned, reads, stops, peels, sticks, snaps, shakes, gone, ends];
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(ends).toBeLessThanOrEqual(880);
    const run = (tier: number) => ({ run: { gold: 0, relics: [], deck: [{ uid: 1, card: "duck", tier }] }, screen: { view: "study" } }) as unknown as BeastObs;
    const beats = stopBeats({ t: "event", event: { e: "cardUpgraded" } } as never, { obs: run(1), before: run(0), level: "lively" })!;
    expect(beats.flatMap((b) => (b.beat === "sound" ? [[b.sound, b.after]] : []))).toEqual([["read.line", reads], ["bar.peels", peels], ["bar.snaps", snaps]]);
    expect(beats).toContainEqual({ beat: "hold", ms: ends });
  });
});

describe("what stays on a card made better", () => {
  it("is the torn end of a strip, no larger than the mark that was there, and a strip still on where playing will take it off", () => {
    const size = (x: string) => [Number(/width="([\d.]+)"/.exec(x)![1]), Number(/height="([\d.]+)"/.exec(x)![1])];
    const [desk, phone] = [createElement(MadeMark), createElement(MadeMark, { h: 20 })].map((x) => renderToStaticMarkup(x));
    expect(desk).toContain('data-made-better=""');
    expect(desk).toContain('data-strip="torn"');
    expect(size(desk!)).toEqual([34, 24]);
    expect(size(phone!)[0]).toBeLessThanOrEqual(29);
    expect(renderToStaticMarkup(createElement(StripEnd, { h: 20, on: true }))).toContain('data-strip="on"');
  });

  it("is pulled by nobody off her page", () => {
    const [hers, alone] = [createElement(BlackBars, { w: 240, h: 340 }), createElement(BlackBars, { w: 50, h: 62, alone: true })].map((x) => renderToStaticMarkup(x));
    expect(hers).toContain('data-bar="hand"');
    expect(alone).not.toContain('data-bar="hand"');
    expect(alone).toContain('data-bar="face"');
  });
});

describe("a card made better as it is played", () => {
  const upgraded = { e: "cardUpgraded", card: 7 }, play = { block: "play", label: "", children: [upgraded] };
  const cue = (within: readonly unknown[]) => ({ t: "event", event: upgraded, within, step: {} }) as never;
  const fight = { run: { gold: 0, relics: [], deck: [] }, screen: { view: "encounter" } };
  const sounds = (within: readonly unknown[], level: string) => cues.beats(cue(within), { level, obs: fight, before: fight } as never).flatMap((b) => (b.beat === "sound" ? [b.sound] : []));

  it("is told, for its bar to come off it where it lies", () => {
    expect(toldAfter(null, { cue: cue([play]) } as never)?.better).toBe(7);
    expect(toldAfter(null, { cue: cue([]) } as never)?.better).toBeUndefined();
  });

  it("sounds with its bar and not before, but where nothing moves with the event", () => {
    expect(sounds([play], "lively")).toEqual([]);
    expect(sounds([play], "off")).toEqual(["card.better"]);
    expect(sounds([], "lively")).toEqual(["card.better"]);
  });
});
