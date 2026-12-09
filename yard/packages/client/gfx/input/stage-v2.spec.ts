// The stage (audit 5.3 C3; ui-v2 D12 to D17; encounter v2 2.6) in the built
// page. The owner, 2026-12-04 (BRIEF 5.4): the characters "change their
// positions relative to what they're doing"; a person a step mentions is in
// the picture "with slight animation" and plainly not interactable; "often
// this might mean changing the background". Each state is photographed at the
// three sizes into shots/v2/, and what the stage draws is read back from its
// probe and held to the observation: Augie at his step's spot in its pose,
// fighters' feet on the 82% line and everyone else's on their spot, no face
// covered by a figure in front of it or by a chip, a plate, the tell or the
// line; a bystander cannot be targeted (audit 5.6 item 3); the picture cuts on
// the beat that moves it.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Mark, Observation } from "@yard/core";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES, STAGE_STATES } from "../../src/shared/hooks/reference.ts";
import { noir } from "@yard/content-noir";
import { triangleMeetsRect } from "../../src/shared/layout/screens.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { Measure } from "../../e2e/palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "../../e2e/palette.ts";
import { parseSpendPayload } from "@yard/core";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;
type Size = (typeof SIZES)[number];

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Figure = { readonly who: string | number; readonly kind: string; readonly id: string; readonly pose: string; readonly x: number; readonly y: number; readonly value: number; readonly alpha: number; readonly rim: number; readonly box: Box | null; readonly leaving: boolean; readonly top: number; readonly clip: readonly { readonly x: number; readonly y: number }[] | null; readonly face: { readonly x: number; readonly y: number } | null };

/** Whether a point lies inside a figure's clip (an opening on the canvas): even-odd. */
const insideClip = (poly: readonly { readonly x: number; readonly y: number }[], p: { readonly x: number; readonly y: number }): boolean =>
  poly.reduce((inside, a, i) => {
    const b = poly[(i + 1) % poly.length]!;
    return a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x) ? !inside : inside;
  }, false);
type Probe = { readonly t: number; readonly figures: readonly Figure[]; readonly plate: { readonly key: string; readonly mirror: boolean; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null; readonly dip: number };

type Yard = { load(x: unknown): Promise<void>; stage(u: readonly number[]): void; act(k: string): Promise<{ ok: boolean }>; settle(): Promise<void>; setSpeed(s: string): void; clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void } };

async function open(page: Page, id: ReferenceId, size: Size, opts: { readonly speed?: "instant" | "normal"; readonly freeze?: boolean } = {}): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.evaluate((s) => (window as unknown as { __yard: Yard }).__yard.setSpeed(s), opts.speed ?? "instant");
  await page.evaluate((r) => (window as unknown as { __yard: Yard }).__yard.load({ reference: r }), id);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  // Every figure's art loaded: each has a box.
  await expect.poll(async () => (await probe(page))?.figures.every((f) => f.box !== null) === true && (await probe(page))?.plate !== null).toBe(true);
  if (opts.freeze !== false) {
    await hooks(page, (y) => y.clock.freeze());
    await page.waitForTimeout(150);
  }
  return errors;
}

const probe = (page: Page): Promise<Probe | null> => page.evaluate(() => ((window as unknown as { __yardStage?: { probe(): unknown } }).__yardStage?.probe() as Probe | undefined) ?? null);

async function snap(page: Page, name: string, size: Size): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}stage-${name}-${size.width}x${size.height}.png` });
}

const encOf = (o: Observation) => {
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

/** The design box's scale in the page (the app is scaled to the window). */
const appScale = (page: Page) => page.locator("[data-region=app]").evaluate((el) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth);

const markX = (m: Mark) => (typeof m === "number" ? m : m.x);

const ACT1 = Object.values(noir.content.cases)
  .filter((c) => c.act === 1)
  .map((c) => c.id)
  .sort();
const markLift = (m: Mark) => (typeof m === "number" ? 0 : m.lift);

/** The y a spot stands a figure's feet at on the plate: the fight line, raised by its lift and, for a bystander or a waiting figure, a step upstage (layout/stand.ts). */
const feetAt = (plate: NonNullable<Probe["plate"]>, m: Mark, upstage: boolean) => plate.y + (0.82 - markLift(m) - (upstage ? 0.15 * 0.42 : 0)) * plate.h;

/** Rects in the design box's pixels of everything the screen lays over the picture that must not cover a face. */
async function overlays(page: Page): Promise<{ readonly what: string; readonly r: Box }[]> {
  const k = await appScale(page);
  return page.evaluate(
    (k) =>
      [...document.querySelectorAll<HTMLElement>("[data-intent-of], [data-scene-chips], [data-tell], [data-enemy-uid], [data-region=player-plate], [data-line], [data-band]")].map((el) => {
        const r = el.getBoundingClientRect();
        const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
        return { what: el.getAttribute("data-tell") !== null ? "tell" : el.hasAttribute("data-line") ? "line" : el.hasAttribute("data-band") ? "band" : el.hasAttribute("data-enemy-uid") ? "plate" : el.dataset["region"] ?? "chips", r: { x: (r.x - app.x) / k, y: (r.y - app.y) / k, w: r.width / k, h: r.height / k } };
      }),
    k,
  );
}

const cross = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** A figure's face: the middle of the top 15% of its box. */
const faceOf = (b: Box): Box => ({ x: b.x + 0.25 * b.w, y: b.y, w: 0.5 * b.w, h: 0.15 * b.h });

test("a bystander and a waiting figure cannot be targeted: a card dropped on one springs back, and pointing says who and that they are not in the fight (audit 5.6 item 3)", async ({ page }) => {
  for (const [id, kind, title, line] of [
    ["v2-first-turn", "person", "The landlady", "Not in the fight."],
    ["v2-sal", "waiting", "Big Sal", "Not in the fight yet."],
  ] as const) {
    const errors = await open(page, id, SIZES[0], { freeze: false });
    const who = page.locator(`[data-stander=${kind}]`).first();
    const box = (await who.boundingBox())!;
    // Pointing: the name and that they are not in the fight.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.3);
    await expect(page.locator("[role=tooltip]")).toContainText(title);
    await expect(page.locator("[role=tooltip]")).toContainText(line);
    const before = encOf(await hooks(page, (y) => y.observation()));
    const jab = before.hand.find((h) => h.card === "jab")!;
    const card = (await page.locator(`[data-hand-uid="${jab.uid}"]`).boundingBox())!;
    await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
    await page.mouse.down();
    await page.mouse.move(card.x + card.width / 2, card.y - 40, { steps: 4 });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    // Over them: no target lights, and the stage does not take the card.
    expect(await page.locator("[data-aim-solid]").count()).toBe(0);
    expect(await page.locator("[data-zone=play][data-hot=true]").count()).toBe(0);
    await page.mouse.up();
    await expect(page.locator(`[data-springing="${jab.uid}"]`)).toHaveCount(1);
    await expect(page.locator(`[data-springing="${jab.uid}"]`)).toHaveCount(0);
    const after = encOf(await hooks(page, (y) => y.observation()));
    expect(after.hand.map((h) => h.uid)).toEqual(before.hand.map((h) => h.uid));
    expect(after.enemies.map((e) => e.hp)).toEqual(before.enemies.map((e) => e.hp));
    expect(after.energy).toBe(before.energy);
    // No legal action names them: every target is an enemy on the board.
    const targets = (await hooks(page, (y) => y.observation())).legal.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target] : []));
    expect(targets.every((t) => after.enemies.some((e) => e.uid === t))).toBe(true);
    // Screen look 1, defect 5: a card with no target dropped on them plays; only an aimed card springs back.
    const legal = (await hooks(page, (y) => y.observation())).legal;
    const free = after.hand.find((h) => legal.some((l) => l.action.t === "play" && l.action.card === h.uid) && legal.every((l) => l.action.t !== "play" || l.action.card !== h.uid || l.action.target === null))!;
    const fc = (await page.locator(`[data-hand-uid="${free.uid}"]`).boundingBox())!;
    await page.mouse.move(fc.x + fc.width / 2, fc.y + fc.height / 2);
    await page.mouse.down();
    await page.mouse.move(fc.x + fc.width / 2, fc.y - 40, { steps: 4 });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    expect(await page.locator("[data-zone=play][data-hot=true]").count(), `${free.name} over ${kind}`).toBe(1);
    await page.mouse.up();
    await hooks(page, (y) => y.settle());
    expect(encOf(await hooks(page, (y) => y.observation())).hand.some((h) => h.uid === free.uid), `${free.name} played`).toBe(false);
    expect(errors).toEqual([]);
  }
});

test("Augie's spot follows the observation: he walks to the step he works and takes its pose", async ({ page }) => {
  // The clock held (open freezes it) and stepped by the test, 16 ms a frame: start, middle and end of the walk.
  const errors = await open(page, "v2-first-turn", SIZES[0], { speed: "normal" });
  const e0 = encOf(await hooks(page, (y) => y.observation()));
  const plate = (await probe(page))!.plate!;
  const file = e0.hand.find((h) => h.card === "case_file")!;
  const key = (await hooks(page, (y) => y.observation())).legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 1 && parseSpendPayload(l.action.payload)!.spend[0] === file.uid)!.key;
  const augieX = async () => (await probe(page))!.figures.find((f) => f.who === "augie")!.x;
  const from = plate.x + markX(e0.stage.augie.at) * plate.w;
  expect(Math.abs((await augieX()) - from), "the start: on his first step's spot").toBeLessThanOrEqual(1);
  // Past the 300 ms after a load in which the page takes no press (SPEC §6.10), on the held clock.
  await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.clock.advance(400));
  // Pressed, not awaited: the replay runs only as the clock is stepped.
  await page.evaluate((k) => void (window as unknown as { __yard: Yard }).__yard.act(k), key);
  await expect.poll(async () => encOf(await hooks(page, (y) => y.observation())).stage.augie.step).toBe("the_loose_floorboard");
  const e1 = encOf(await hooks(page, (y) => y.observation()));
  const to = plate.x + markX(e1.stage.augie.at) * plate.w;
  const xs: number[] = [];
  for (let i = 0; i < 300 && !(await page.evaluate(() => (window as unknown as { __yard: { idle(): boolean } }).__yard.idle())); i++) {
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.clock.advance(16));
    xs.push(await augieX());
  }
  // The middle: frames between the two spots, neither of them.
  expect(xs.some((x) => x > Math.min(from, to) + 2 && x < Math.max(from, to) - 2), `seen walking from ${from} to ${to}: ${[...new Set(xs)].join(" ")}`).toBe(true);
  // The end: on the new step's spot in its pose, once the stage has had its time.
  await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.clock.advance(1500));
  expect(Math.abs((await augieX()) - to)).toBeLessThanOrEqual(1);
  expect((await probe(page))!.figures.find((f) => f.who === "augie")!.pose).toBe("lens");
  expect(errors).toEqual([]);
});

test("the picture cuts to the reverse shot on the beat that moves it, through a dip, and not before", async ({ page }) => {
  const errors = await open(page, "v2-sal", SIZES[0], { speed: "normal" });
  const e0 = encOf(await hooks(page, (y) => y.observation()));
  const spend = ["duck", "sweet_talk"].map((c) => e0.hand.find((h) => h.card === c)!.uid);
  const key = (await hooks(page, (y) => y.observation())).legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 2 && spend.every((u) => parseSpendPayload((l.action as { payload: string }).payload)!.spend.includes(u as never)))!.key;
  expect((await probe(page))!.plate!.mirror).toBe(false);
  // Past the 300 ms after a load in which the page takes no press (SPEC §6.10), on the held clock.
  await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.clock.advance(400));
  // Pressed, not awaited: the clock is frozen, and the frames are stepped below.
  await page.evaluate((k) => void (window as unknown as { __yard: Yard }).__yard.act(k), key);
  // The press waits for the page to be idle before it steps: read the step's observation once it has.
  await expect.poll(async () => encOf(await hooks(page, (y) => y.observation())).stage.place.mirror).toBe(true);
  const seen: { mirror: boolean; dip: number }[] = [];
  let shotDip = false;
  for (let i = 0; i < 600; i++) {
    // Long steps through the replay before the cut, frame-sized ones once the stage starts to dip.
    const dipping = seen.some((x) => x.dip > 0);
    await page.evaluate((ms) => (window as unknown as { __yard: Yard }).__yard.clock.advance(ms), dipping ? 16 : 48);
    const p = (await probe(page))!;
    seen.push({ mirror: p.plate!.mirror, dip: p.dip });
    if (!shotDip && p.dip > 0.99) {
      shotDip = true;
      await snap(page, "cut-dip", SIZES[0]);
    }
    if (p.plate!.mirror && p.dip === 0 && i > 10) break;
  }
  const first = seen.findIndex((s) => s.mirror);
  expect(first, "the picture turns").toBeGreaterThan(0);
  // Not before the dip: every frame before it was the old picture, and the turn came while the stage was dark.
  expect(seen.slice(0, seen.findIndex((s) => s.dip > 0)).every((s) => !s.mirror)).toBe(true);
  expect(Math.max(seen[first]!.dip, seen[first - 1]!.dip)).toBeGreaterThan(0.9);
  // The end: the clock let go and the replay finished (a beat after it runs on the clock), then the picture read.
  await hooks(page, (y) => y.clock.release());
  await hooks(page, (y) => y.settle());
  await snap(page, "cut-after", SIZES[0]);
  expect((await probe(page))!.plate!.mirror).toBe(true);
  expect(errors).toEqual([]);
});

test("a killing blow on the last one standing shows what it brings at the end of his bar, and a blow that leaves him up shows nothing (ui-v2 D13)", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, "v2-aim", size, { freeze: false });
    const e = encOf(await hooks(page, (y) => y.observation()));
    const pick = (card: string) => page.evaluate((u) => (window as unknown as { __yard: { select(u: number | null): void } }).__yard.select(u), e.hand.find((h) => h.card === card)!.uid);
    await pick("jab");
    await expect(page.locator("[data-clear-tag]")).toHaveCount(0);
    await pick("haymaker");
    const tag = page.locator("[data-clear-tag=next]");
    await expect(tag).toHaveCount(1);
    await expect(tag.locator('[data-chip-sym=arrive][data-chip-n="1"] [data-face=ragpicker]')).toHaveCount(1);
    expect(await tag.locator("[data-tip]").first().getAttribute("data-tip")).toBe(`Clears the room · ${e.ifCleared!.text}`);
    // It hangs on the screen, beside the target's plate.
    const t = (await tag.boundingBox())!;
    const plate = (await page.locator("[data-enemy-uid]").boundingBox())!;
    expect(t.x >= plate.x + plate.width - 1 || t.x + t.width <= plate.x + 1).toBe(true);
    expect(t.x + t.width).toBeLessThanOrEqual(size.width);
    await hooks(page, (y) => y.clock.freeze());
    await page.waitForTimeout(150);
    await snap(page, "aim-next", size);
    expect(errors).toEqual([]);
  }
});

/** Two boxes overlap by more than a pixel. */
const meets = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;

// Screen look 1, defect 6: dragged over the target, the card sat under the pointer and covered the target's plate and
// chip (at 1024 the only "5/5 → 0" a player could see was the other rat's), and the killing blow's tag was the tell's
// own paper chip with no ring or line. The old test selected the card through the hooks and never dragged one.
test("a card dragged at a target stands lifted in its place, the line runs to the target and the ring is under it, and nothing covers the target's plate, bar, chips or tag (mock a1)", async ({ page }) => {
  for (const [id, card, nth] of [
    ["v2-aim", "haymaker", 0],
    ["v2-cellar", "jab", 2],
  ] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size, { freeze: false });
      const e = encOf(await hooks(page, (y) => y.observation()));
      const target = e.enemies[nth]!.uid;
      const uid = e.hand.find((h) => h.card === card)!.uid;
      const from = (await page.locator(`[data-hand-uid="${uid}"]`).boundingBox())!;
      const body = (await page.locator(`[data-enemy-hit="${target}"]`).boundingBox())!;
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2, from.y - 40, { steps: 4 });
      await page.mouse.move(body.x + body.width / 2, body.y + body.height * 0.6, { steps: 8 });
      await expect(page.locator(`[data-aim-ring="${target}"][data-aim-solid=true]`)).toHaveCount(1);
      await expect(page.locator("[data-aim-ring]")).toHaveCount(e.enemies.length);
      const dragged = (await page.locator(`[data-dragged="${uid}"]`).boundingBox())!;
      expect(await page.locator(`[data-dragged="${uid}"]`).getAttribute("data-parked")).toBe("true");
      const covered = [page.locator(`[data-enemy-uid="${target}"]`), page.locator(`[data-intent-of="${target}"]`), page.locator(`[data-enemy-uid="${target}"] [data-clear-tag]`)];
      for (const l of covered) for (const b of await l.all()) expect(meets(dragged, (await b.boundingBox())!), `${id} at ${size.width}: the card over the target's parts`).toBe(false);
      // The cut shows on the target alone, and the line ends on its body.
      await expect(page.locator(`[data-enemy-uid="${target}"] [data-hp-cut]`)).toHaveCount(1);
      await expect(page.locator("[data-hp-cut]")).toHaveCount(1);
      const to = (await page.locator("[data-region=aim-line]").getAttribute("data-aim-to"))!.split(",").map(Number);
      const s = await appScale(page);
      const app = (await page.locator("[data-region=app]").boundingBox())!;
      const pt = { x: app.x + to[0]! * s, y: app.y + to[1]! * s };
      expect(pt.x >= body.x && pt.x <= body.x + body.width && pt.y >= body.y && pt.y <= body.y + body.height, `${id} at ${size.width}: the line ends on the target`).toBe(true);
      await snap(page, `aim-drag-${id}`, size);
      await page.mouse.up();
      expect(errors).toEqual([]);
    }
  }
});

// Screen look 2, defect 10 (2026-12-04): while an aimed card was dragged, the SPEND ON THE CASE frame round the band's
// whole strip ran through Big Sal's Block and Grit chips, and PLAY ON A TARGET sat under them. The drag test above held
// the dragged card off the target's parts, never the zones' frames and labels off the chips. Here a Jab is dragged at
// Big Sal (his chips stand in the band's strip) and at a Goon in the crowd of five, at three sizes: no zone's frame edge
// and no zone label crosses a chip row.
test("while an aimed card is dragged, no drop zone's frame or label crosses a chip row, at three sizes", async ({ page }) => {
  for (const [id, who] of [["v2-crowd5", "big_sal"], ["v2-crowd5", "goon"]] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size, { freeze: false });
      const e = encOf(await hooks(page, (y) => y.observation()));
      const target = e.enemies.find((x) => x.enemy === who)!.uid;
      const uid = e.hand.find((h) => h.card === "jab")!.uid;
      const from = (await page.locator(`[data-hand-uid="${uid}"]`).boundingBox())!;
      const body = (await page.locator(`[data-enemy-hit="${target}"]`).boundingBox())!;
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2, from.y - 40, { steps: 4 });
      await page.mouse.move(body.x + body.width / 2, body.y + body.height * 0.6, { steps: 8 });
      await expect(page.locator(`[data-aim-ring="${target}"][data-aim-solid=true]`)).toHaveCount(1);
      const found = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]")].map((x) => x.getBoundingClientRect());
        const cross = (a: DOMRect | { left: number; top: number; right: number; bottom: number }, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const out: string[] = [];
        for (const z of document.querySelectorAll(".enc-zone")) {
          const r = z.getBoundingClientRect();
          const bw = parseFloat(getComputedStyle(z).borderTopWidth) + 1;
          const edges = [
            { left: r.left, top: r.top, right: r.right, bottom: r.top + bw },
            { left: r.left, top: r.bottom - bw, right: r.right, bottom: r.bottom },
            { left: r.left, top: r.top, right: r.left + bw, bottom: r.bottom },
            { left: r.right - bw, top: r.top, right: r.right, bottom: r.bottom },
          ];
          for (const row of rows) if (edges.some((ed) => cross(ed, row))) out.push(`the ${z.getAttribute("data-zone")} zone's frame crosses a chip row`);
        }
        for (const lab of document.querySelectorAll(".enc-zone-label")) for (const row of rows) if (cross(lab.getBoundingClientRect(), row)) out.push(`"${lab.textContent}" crosses a chip row`);
        return out;
      });
      expect([...new Set(found)], `${id} at ${size.width}, aiming at ${who}`).toEqual([]);
      await snap(page, `aim-zones-${who}`, size);
      await page.mouse.up();
      expect(errors).toEqual([]);
    }
  }
});

test("without WebGL the stage still stands everyone where the staging says, and draws the line and the tell", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize(SIZES[0]);
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  for (const id of ["v2-crowd", "v2-first-turn"] as const) {
    await page.evaluate((r) => (window as unknown as { __yard: Yard }).__yard.load({ reference: r }), id);
    await hooks(page, (y) => y.settle());
    await expect(page.locator("[data-stage=fallback]")).toBeVisible();
    await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
    const e = encOf(await hooks(page, (y) => y.observation()));
    // Augie, each enemy, each bystander and each waiting figure: one figure each.
    await expect(page.locator("[data-stage=fallback] [data-figure]")).toHaveCount(1 + e.enemies.length + e.stage.people.length + e.stage.waiting.length);
    await expect(page.locator("[data-tell]")).toHaveCount(e.scene.tell === null ? 0 : 1);
    await expect(page.locator("[data-line]")).toHaveCount(e.stage.line === null ? 0 : 1);
    await snap(page, `fallback-${id}`, SIZES[0]);
  }
  expect(errors).toEqual([]);
});
