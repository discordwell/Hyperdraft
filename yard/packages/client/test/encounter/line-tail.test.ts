// A line's bubble stands on no chip row, and neither does its tail (ui-v2 D16; LineBubble.bubblePlace). Regression
// (screen M3, 2026-12-04): the Peacoat's opening line on Twelve Dollars' first turn stood over his head with its tail
// run straight down through his tell's door chip to his face, so the chip read as part of the line.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Stood } from "../../src/encounter/LineBubble.tsx";
import { bubblePlace, chipBox, clearPlace, faceBox, headDrawn, linePlace, speakerHead, tailWedge } from "../../src/encounter/LineBubble.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { slipAt } from "../../src/encounter/Says.tsx";
import { faceShows, nameAt, nameSize } from "../../src/encounter/Standers.tsx";
import { firstTurnSession, firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { PAYS, SLIP, slipTall } from "../../src/shared/layout/encounter.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameOf, triangleMeetsRect } from "../../src/shared/layout/screens.ts";
import { sizesDown, textPx } from "../../src/shared/theme/text.ts";
import { isProperName } from "../../src/shared/ui/NameUnder.tsx";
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

// Regression (2026-12-24, seen on a phone): with the largest words a boss's line stood half off the page. It is said as large as there is a place for it.
it.each([[1728, 934], [1280, 720], [844, 390]] as const)("a line of speech in the largest words stands whole on the page at %i by %i, in any case", async (fw, fh) => {
  await assets();
  const off: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const t = testStore();
    t.store.load(firstTurnSession(noir, id));
    t.clock.advance(400);
    const f = frameOf({ w: fw, h: fh });
    if (!f.ok) throw new Error("no frame");
    const m = encounterModel(t.store.getSnapshot(), f.frame, noir.content);
    const line = m?.enc.stage.line;
    if (m == null || line == null) continue;
    const { u, backdrop, band } = m.layout;
    // About as the page draws them: a letter not half as wide as it is tall, beside the speaker's face.
    const shapes = sizesDown(18, textPx(18, "largest")).map((px) => {
      const max = 330 * (px / 18) * u, all = line.says.length * 0.46 * px * u, room = max - 60 * u;
      return { px, max, w: Math.min(max, all + 60 * u), h: (Math.ceil(all / room) * 1.25 * px + 14) * u };
    });
    const p = linePlace(m, line, shapes, m.enc.scene.intent !== null, { walls: [{ x: band.x, y: band.y, w: Math.min(band.w, 420 * u), h: band.h }], blocks: [] });
    if (p.x < 0 || p.y < 0 || p.x + p.w > backdrop.w || p.y + p.h > m.layout.hand.y) off.push(`${id} at ${p.px}`);
  }
  expect(off).toEqual([]);
});

// Regression (2026-12-24, looked for on a phone): Captain Royce's line lay on his own health and on his man's, pushed down
// there by the slip of his odd rule under the band.
describe("a line of speech and everybody's health", () => {
  it.each([
    [1728, 934],
    [844, 390],
  ] as const)("never meet at %i by %i, whoever says it, with the odd rule out", async (fw, fh) => {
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
      const l = m.layout, u = l.u;
      // Three lines of speech at their widest, and an odd rule of five beside his health.
      const [w, h] = [330 * u, 84 * u];
      const band: Rect = { x: l.band.x, y: l.band.y, w: l.band.w, h: l.band.h };
      const says: Rect = { x: l.band.x + 110 * u, y: band.y + band.h, w: 240 * u, h: 182 * u };
      const p = bubblePlace(m, line, w, h, m.enc.scene.intent !== null, [], [band, says]);
      for (const r of [...l.enemyPlates, l.playerPlate, ...(l.health === undefined ? [] : [l.health])]) if (overlaps({ x: p.x, y: p.y, w, h }, r)) met.push(`${id} ${JSON.stringify(p)} on ${JSON.stringify(r)}`);
    }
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

// Regression (seen on the first boss's first turn, 2026-12-24): the detective crouches there, and Captain Royce's line, which
// kept off the place of his head as he stands, lay over the whole of it.
it.each([[1728, 934], [844, 390], [667, 375]] as const)("nobody's line lies on the detective's face, however he holds himself, in any case (%i by %i)", async (w, h) => {
  await assets();
  const on: string[] = [];
  let lines = 0;
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id));
    clock.advance(400);
    const f = frameOf({ w, h });
    if (!f.ok) throw new Error("no frame");
    const m = encounterModel(store.getSnapshot(), f.frame, noir.content);
    const line = m?.enc.stage.line;
    if (m == null || line == null || line.who.by === "augie") continue;
    lines++;
    const [bw, bh] = w > 1000 ? [342, 85] : [230, 50];
    const p = bubblePlace(m, line, bw, bh, m.enc.scene.intent !== null, [], [m.layout.band]);
    const his = speakerHead(m, { who: { by: "augie" } })!;
    const { feet, height } = m.layout.augie;
    if ([feet.y - height, his.top].some((top) => overlaps({ x: p.x, y: p.y, w: bw, h: bh }, faceBox(his.x, top, height)))) on.push(id);
  }
  expect(on).toEqual([]);
  expect(lines).toBeGreaterThan(5);
});

// The run's hook, said over its first case (hook.ts), at two of the four with the odd rule out. Regression (2026-12-24, on
// the page): on a phone at the Night Court it lay on the rule and on a man's sign, and on the smallest on his health.
it.each([[1728, 934], [1440, 900], [1024, 768], [844, 390], [750, 340]] as const)("Augie's line over a run's first case lies on no text, no sign, no number, nobody's face and no card (%i by %i)", async (w, h) => {
  await assets();
  const on: string[] = [];
  for (const id of noir.content.acts[0]!.coldOpens) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id));
    clock.advance(400);
    const f = frameOf({ w, h });
    if (!f.ok) throw new Error("no frame");
    const m = encounterModel(store.getSnapshot(), f.frame, noir.content)!;
    const l = m.layout;
    const u = l.u;
    const phone = l.phone === true;
    // As the page draws them: the file, the slip under it, and his line, in four rows, three or two.
    const says = (m.enc.mech?.["case"] as { readonly says?: { readonly line: string } } | undefined)?.says;
    const file: Rect = { x: l.band.x, y: l.band.y, w: Math.min(l.band.w, ({ night_court: 205, box_forty_one: 690 }[id as string] ?? 400) * u), h: l.band.h };
    const size = phone ? SLIP.phone : SLIP.size * u;
    const at = says === undefined ? null : slipAt(m, [], says.line, [size], file, phone ? 1.6 * PAYS.bare * u : PAYS.tabs * u);
    const slip: Rect[] = at === null ? [] : [{ x: l.band.x + at.x, y: l.band.y + at.y, w: at.w, h: slipTall(says!.line, at.w, size, at.top) }];
    // The names of the people in the picture, as they stand there the first time he meets them.
    const names = m.extras.filter((e) => e.kind === "person" && isProperName(e.name) && faceShows(m, e)).map((e): Rect => {
      const s = nameAt(m, e, nameSize(m)) as { readonly left: number; readonly top: number; readonly transform?: string };
      const [nw, nh] = [e.name.length * 6.5 * Math.max(1, u) + 12, 20];
      return { x: s.transform === undefined ? s.left : s.left - nw / 2, y: s.top, w: nw, h: nh };
    });
    const p = clearPlace(m, [[330, 105], [460, 82], [520, 60]].map(([w, h]) => ({ px: 18, max: w! * u, w: w! * u, h: h! * u })), [file, ...slip, ...names]);
    if (p === null) {
      on.push(`${id}: no place`);
      continue;
    }
    const r = { x: p.x, y: p.y, w: p.w, h: p.h };
    const his = speakerHead(m, { who: { by: "augie" } })!;
    // On the smallest phone it may hide another's face where there is no room beside them.
    const others = w === 750 ? [] : [...l.enemyFeet.map((feet, i) => faceBox(feet.x, feet.y - l.enemyDrawn[i]!, l.enemyDrawn[i]!)), ...m.extras.map((e) => faceBox(e.feet.x, e.box.y, e.box.h))];
    const met = [file, ...slip, ...names, faceBox(his.x, his.top, his.h), ...others, ...l.chips.map((c) => chipBox(c, u)), ...l.enemyPlates, l.playerPlate, ...(l.health === undefined ? [] : [l.health]), l.hand].filter((x) => overlaps(r, x));
    if (met.length > 0) on.push(`${id}: ${JSON.stringify(r)} on ${JSON.stringify(met)}`);
  }
  expect(on).toEqual([]);
});

// Regression (2026-12-25): as the row closed up round the Mayor, what he was saying went from his left to his right from one
// picture to the next, and pointed at Augie's face.
it("a line that is up stays on the side of its speaker it is on, as the row closes up", async () => {
  await assets();
  const f = frameOf({ w: 1728, h: 934 });
  if (!f.ok) throw new Error("no frame");
  let seen = 0;
  const hops: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const model = (gone: number | null) => {
      const state = firstTurnState(noir, id, {});
      if (state.screen.screen !== "encounter") return null;
      if (gone !== null) state.screen.enc.enemies.splice(gone, 1);
      const t = testStore();
      t.store.load(saveSession(noir, state));
      t.clock.advance(400);
      return encounterModel(t.store.getSnapshot(), f.frame, noir.content);
    };
    const m = model(null);
    if (m === null || m.pv.enemies.length < 3) continue;
    const [w, h] = [300 * m.layout.u, 62 * m.layout.u];
    for (const speaker of m.pv.enemies) {
      const kind = m.kindOf(speaker.uid)!;
      if (m.pv.enemies.filter((e) => m.kindOf(e.uid) === kind).length > 1) continue;
      const line = said(kind);
      const at = (on: NonNullable<typeof m>, stood: Stood | null) => {
        const head = speakerHead(on, line)!;
        const p = bubblePlace(on, line, w, h, false, [], [on.layout.band], stood);
        return { dx: p.x - head.x, dy: p.y - head.top, w, h, tail: p.tail };
      };
      const first = at(m, null);
      m.pv.enemies.forEach((e, gone) => {
        if (e.uid === speaker.uid) return;
        const on = model(gone)!;
        const head = speakerHead(on, line)!;
        // Where it would leave the page there, or hide somebody's face, it has to go.
        const there: Rect = { x: head.x + first.dx, y: head.top + first.dy, w, h };
        const faces = on.layout.enemyFeet.map((foot, i) => faceBox(foot.x, foot.y - on.layout.enemyDrawn[i]!, on.layout.enemyDrawn[i]!));
        if (there.x < 0 || there.x + w > on.layout.backdrop.w || faces.some((face) => overlaps(there, face))) return;
        const after = at(on, first);
        seen++;
        if (after.tail?.side !== first.tail?.side || Math.sign(after.dx + w / 2) !== Math.sign(first.dx + w / 2)) hops.push(`${id}: ${kind}, without ${gone}`);
      });
    }
  }
  expect(seen).toBeGreaterThan(0);
  expect(hops).toEqual([]);
});

// Regression (2026-12-24, seen on the page where June Lacey tells it, at the barber's): he gets down to the tray in a
// crouch, but until its body has come over the line he stands there, and the tail of his line ended on his belly.
it("the tail of Augie's line ends at his face as the stage draws him, standing where his step has him crouch", async () => {
  await assets();
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "five_chairs"));
  clock.advance(400);
  const at = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
  const { feet, height } = at.layout.augie;
  expect(at.augie.pose).toBe("lens");
  // His face as the stage has it (stage/app.ts `face`).
  const face = { x: feet.x - 0.12 * height, y: feet.y - height, w: 0.4 * height, h: 0.2 * height };
  const m = { ...at, augie: { ...at.augie, head: headDrawn(at, face)! } };
  const shape = { px: 18, max: 330, w: 330, h: 105 };
  for (const p of [clearPlace(m, [shape], [m.layout.band])!, bubblePlace(m, { who: { by: "augie" } } as Parameters<typeof bubblePlace>[1], 330, 105, false)]) {
    const tip = { x: p.x + p.tail!.to.x - 1, y: p.y + p.tail!.to.y - 1, w: 2, h: 2 };
    expect(overlaps(tip, faceBox(feet.x, feet.y - height, height))).toBe(true);
  }
  // Where he crouches as his step has him, a line already up does not hop for the few pixels between the two.
  expect(headDrawn(at, { ...face, y: feet.y - 0.62 * height })).toBeUndefined();
  // Nowhere, or still where the last fight had him: his place in the picture says where his head is.
  expect(headDrawn(at, null)).toBeUndefined();
  expect(headDrawn(at, { ...face, x: face.x + height })).toBeUndefined();
});
