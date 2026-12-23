// A line's bubble stands on no chip row, and neither does its tail (ui-v2 D16; LineBubble.bubblePlace). Regression
// (screen M3, 2026-12-04): the Peacoat's opening line on Twelve Dollars' first turn stood over his head with its tail
// run straight down through his tell's door chip to his face, so the chip read as part of the line.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { bubblePlace, speakerHead, tailWedge } from "../../src/encounter/LineBubble.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { arrivalW, placeWays, ruleLine, standSpec } from "../../src/encounter/ways.ts";
import { CHIP_H } from "../../src/shared/layout/encounter.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameOf, triangleMeetsRect } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt } from "./helpers.ts";

/** A line of an enemy's in the picture, whether or not his case has one to say. */
const said = (enemy: string) => ({ who: { by: "enemy", enemy }, says: "A line about as long as the ones they say." }) as unknown as Parameters<typeof bubblePlace>[1];

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// A bubble never lies over the case band, in any fight at any size. Regression (2026-12-22): at the Women at the Gate and
// in Sorkin's vault the line stood on the marks of the steps, for want of a clear place higher up. Nor over the odd
// rule's line (2026-12-22): on a phone "Shh. They've only just gone off." hid half of what the Quiet House asks.
describe("a line of speech, the case band and the odd rule's line", () => {
  it.each([
    [1728, 934],
    [1024, 768],
    [844, 390],
  ] as const)("never meet at %i by %i, whoever says it, in any case", async (fw, fh) => {
    await assets();
    const met: string[] = [];
    for (const id of Object.keys(noir.content.cases)) {
      const t = testStore();
      t.store.load(firstTurnSession(noir, id));
      t.clock.advance(400);
      const f = frameOf({ w: fw, h: fh });
      if (!f.ok) throw new Error("no frame");
      const m = encounterModel(t.store.getSnapshot(), f.frame, noir.content);
      const line = m?.enc.stage.line;
      if (m == null || line == null) continue;
      const u = m.layout.u;
      // The band as wide as the picture, its tabs hanging a line under it: the most any case can draw.
      const wall: Rect = { x: m.layout.band.x, y: m.layout.band.y, w: m.layout.band.w, h: m.layout.band.h + 10 * u };
      const [w, h] = [300 * u, 62 * u];
      // The odd rule's line as Says.tsx stands it, two lines of it.
      const l = m.layout;
      const foot = l.playerPlate.y - 6 * u;
      const says = (m.enc.mech?.["case"] as { readonly says?: unknown } | undefined)?.says == null ? [] : [{ x: l.hand.x, y: foot - 72 * u, w: l.backdrop.x + l.backdrop.w - l.hand.x, h: 72 * u }];
      const p = bubblePlace(m, line, w, h, m.enc.scene.intent !== null, [], [wall, ...says]);
      if ([wall, ...says].some((r) => overlaps({ x: p.x, y: p.y, w, h }, r))) met.push(id);
    }
    expect(met).toEqual([]);
  });
});

// Regression (the second whole run, 2026-12-23): at the Civic Improvement Ball a spend brings two in, and one's chips lay on the odd rule's line.
describe("two who come in at once on a phone", () => {
  it("have their chips off the odd rule's line under the menu buttons, in every case", async () => {
    await assets();
    const met: string[] = [];
    let ruled = 0;
    for (const id of Object.keys(noir.content.cases)) {
      const t = testStore();
      t.store.load(firstTurnSession(noir, id));
      const f = frameOf({ w: 844, h: 390 });
      if (!f.ok) throw new Error("no frame");
      const m = encounterModel(t.store.getSnapshot(), f.frame, noir.content);
      const rule = m == null ? null : ruleLine(m);
      if (m == null || rule === null) continue;
      // The box with a man sitting on its lid (Ten Cards) lets nobody in, and he sits where they would stand.
      if (m.layout.enemyFeet.some((p) => p.y < m.layout.floor)) continue;
      ruled++;
      const u = m.layout.u;
      const slots = placeWays(m, [2, 1].map((chips) => standSpec(m, [], { x: 0.86, lift: 0.3 }, 1, arrivalW(chips, true))));
      // Where a fighter's own chips fill that corner there is no place clear of both.
      const taken = m.layout.chips.some((c) => c !== undefined && c.over + 48 * u > rule.from);
      if (!taken && slots.some((s) => s.over + s.rowW / 2 > rule.from && s.foot - CHIP_H * u < rule.foot)) met.push(id);
    }
    expect(ruled).toBeGreaterThan(20);
    expect(met).toEqual([]);
  });
});

describe("a line's tail", () => {
  it("runs through no chip row standing between the bubble and the speaker's face", async () => {
    await assets();
    const t = testStore();
    t.store.load(firstTurnSession(noir, "twelve_dollars_and_a_watch"));
    t.clock.advance(400);
    const m = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), noir.content)!;
    const line = said("peacoat");
    const head = speakerHead(m, line)!;
    // His tell's door chip, as the page stands it over his head.
    const tell: Rect = { x: head.x - 48, y: head.top - 50, w: 96, h: 40 };
    const [w, h] = [330, 64];
    const p = bubblePlace(m, line, w, h, false, [tell]);
    expect(p.tail).not.toBeNull();
    const t0 = p.tail!;
    const from = t0.side === "bottom" ? { x: p.x + t0.from, y: p.y + h } : { x: t0.side === "left" ? p.x : p.x + w, y: p.y + t0.from };
    const to = { x: p.x + t0.to.x, y: p.y + t0.to.y };
    const inside = Array.from({ length: 11 }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / 12, y: from.y + ((to.y - from.y) * (i + 1)) / 12 })).filter((q) => q.x > tell.x && q.x < tell.x + tell.w && q.y > tell.y && q.y < tell.y + tell.h);
    expect(inside).toEqual([]);
    // And the bubble covers neither the chip nor his face.
    const r = { x: p.x, y: p.y, w, h };
    expect(overlaps(r, tell)).toBe(false);
  });

  // Her Mark 4b (2026-12-10): a voice with no figure in the picture (Dunne's shout from off the rally's reverse shot)
  // spoke from the left edge under the band, over the IN PLAY rail, and hid its label. It stands clear of the rail now.
  it("a voice with no figure stands clear of the IN PLAY rail at the left", async () => {
    await assets();
    const t = testStore();
    t.store.load(firstTurnSession(noir, "twelve_dollars_and_a_watch"));
    t.clock.advance(400);
    const m = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), noir.content)!;
    const voice = { who: { by: "person", person: "nobody_in_the_picture" }, says: "A voice from off the picture." } as unknown as Parameters<typeof bubblePlace>[1];
    expect(speakerHead(m, voice)).toBeNull();
    const u = m.layout.u;
    const [w, h] = [330 * u, 64 * u];
    const free = bubblePlace(m, voice, w, h, false, []);
    // The rail's label and a card under it, where the page stands them: under the band at the picture's left edge.
    const rail: Rect = { x: 16 * u, y: free.y - 4 * u, w: 200 * u, h: 90 * u };
    const p = bubblePlace(m, voice, w, h, false, [rail]);
    expect(overlaps({ x: p.x, y: p.y, w, h }, rail)).toBe(false);
    expect([p.y, p.tail]).toEqual([free.y, null]);
    // Nell's words, once she has walked out of the Incline (2026-12-23): on a phone they lay on Ashworth's intent, pushed
    // there by a place kept for the room's chip, which hung elsewhere. A row of intents with no gap wide enough hides least.
    const intents: Rect[] = [0.5, 0.75].map((x) => ({ x: x * m.layout.backdrop.w, y: free.y, w: 60 * u, h: 40 * u }));
    const clear = bubblePlace(m, voice, w, h, true, intents);
    expect(intents.some((i) => overlaps({ x: clear.x, y: clear.y, w, h }, i))).toBe(false);
  });

  // The maintainer, 2026-12-05: Big Sal's office, Talk terms staged before any play, the tail of Sal's line ran through
  // his arrival chip's number ("12" read as "1 2"). The tail was priced per sample along its middle, a little against a
  // covered body, and could thread between two digits; now no part of its wedge may meet a chip row while any place
  // keeps it clear. Sal's arrival row over his head, wherever the page stands it along the chips' line, at three sizes.
  it("runs through no part of a speaker's own arrival row, wherever it stands over him", async () => {
    await assets();
    for (const [fw, fh] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
    ] as const) {
      const t = testStore();
      t.store.load(firstTurnSession(noir, "big_sals_back_office"));
      t.clock.advance(400);
      const m = encounterModel(t.store.getSnapshot(), frameAt(fw, fh), noir.content)!;
      const line = said("big_sal");
      const head = speakerHead(m, line)!;
      const u = m.layout.u;
      for (const dx of [-90, -60, -30, 0, 30, 60, 90]) {
        // Two chips, the fist with its number and a rider, as an arrival's row stands over a waiting figure.
        const row: Rect = { x: head.x - 40 * u + dx * u, y: head.top - 46 * u, w: 80 * u, h: 36 * u };
        const [w, h] = [300 * u, 62 * u];
        const p = bubblePlace(m, line, w, h, m.enc.scene.intent !== null, [row]);
        const wedge = p.tail === null ? [] : tailWedge(p.tail, w, h, u).map((q) => ({ x: p.x + q.x, y: p.y + q.y }));
        expect(wedge.length === 3 && triangleMeetsRect(wedge, row), `${fw}: the row ${dx} off his head`).toBe(false);
      }
    }
  });
});
