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
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES, STAGE_STATES } from "../src/shared/hooks/reference.ts";
import { noir } from "@yard/content-noir";
import { triangleMeetsRect } from "../src/shared/layout/screens.ts";
import { hooks, watchErrors } from "./helpers.ts";
import type { Measure } from "./palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "./palette.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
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

for (const ref of [...REFERENCES, ...STAGE_STATES]) {
  test(`${ref.id}: the stage at three sizes (${ref.title})`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = await open(page, ref.id, size);
      await snap(page, ref.id, size);
      expect(errors).toEqual([]);
    }
  });
}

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

for (const id of ["v2-crowd", "v2-first-turn", "v2-sal", "v2-cellar-open"] as const) {
  test(`${id}: every figure's feet on its spot, Augie at his step's, and no face covered, at three sizes`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = await open(page, id, size);
      const p = (await probe(page))!;
      const plate = p.plate!;
      const e = encOf(await hooks(page, (y) => y.observation()));
      const at = `${id} at ${size.width}`;
      for (const f of p.figures) {
        if (f.kind !== "fighter" || f.who === "augie") continue;
        expect(Math.abs(f.y - (plate.y + 0.82 * plate.h)), `${at}: ${f.id}'s feet on the 82% line`).toBeLessThanOrEqual(1);
      }
      const augie = p.figures.find((f) => f.who === "augie")!;
      expect(Math.abs(augie.x - (plate.x + markX(e.stage.augie.at) * plate.w)), `${at}: Augie at his step's spot`).toBeLessThanOrEqual(1);
      expect(Math.abs(augie.y - feetAt(plate, e.stage.augie.at, false)), `${at}: Augie's feet`).toBeLessThanOrEqual(1.5);
      // His step's pose, painted facing left where the step faces left (art top-ups 2 and 3; resolve.ts drawnPose).
      expect(augie.pose).toBe(e.stage.augie.faces === "left" ? `${e.stage.augie.pose}.left` : e.stage.augie.pose);
      const people = p.figures.filter((f) => f.kind === "person");
      expect(people.map((f) => f.id)).toEqual(e.stage.people.map((x) => x.who));
      e.stage.people.forEach((x, i) => {
        // Within its slow sway (stage/rig.ts IDLE: 1.5 px either way).
        expect(Math.abs(people[i]!.x - (plate.x + markX(x.at) * plate.w)), `${at}: ${x.who} at her spot`).toBeLessThanOrEqual(2.5);
        expect(Math.abs(people[i]!.y - feetAt(plate, x.at, true)), `${at}: ${x.who}'s feet upstage`).toBeLessThanOrEqual(1.5);
      });
      // The waiting figures of rule 184 (`w:`), and a told wave's at its way's opening (`t:`, screen A4).
      const waiting = p.figures.filter((f) => f.kind === "waiting" && String(f.who).startsWith("w:"));
      expect(waiting.map((f) => f.id).sort()).toEqual(e.stage.waiting.map((w) => w.enemy).sort());
      for (const w of waiting) {
        const mark = e.stage.waiting.find((x) => x.enemy === w.id)!.at;
        // A wave that comes in by a way the art cut an opening for waits in the opening, clipped to it (ui-v2 D12): its
        // head shows inside the opening. Otherwise on its spot.
        if (w.clip !== null) expect(insideClip(w.clip, { x: w.x, y: w.top + 0.1 * (w.y - w.top) }), `${at}: ${w.id}'s head in its opening`).toBe(true);
        else expect(Math.abs(w.y - feetAt(plate, mark, true)), `${at}: ${w.id} waits on its spot`).toBeLessThanOrEqual(1.5);
        expect(w.value, `${at}: ${w.id} is dark`).toBeLessThan(0.3);
        expect(w.rim, `${at}: ${w.id}'s rim lit only with its tell`).toBe(e.stage.waiting.find((x) => x.enemy === w.id)!.due ? 1 : 0);
      }
      // (The probe and the plate are whole pixels, so a spot's y is good to a pixel and a half.)
      // No face under a figure in front of it (one of the two a bystander, a waiting figure or Augie: the enemies' own
      // row is fitted by rowFit), nor under a chip, a plate, the tell, the line or the band.
      const over = await overlays(page);
      const problems: string[] = [];
      for (const f of p.figures) {
        if (f.box === null || f.leaving) continue;
        // A figure seen from the chest up through an opening shows its face where the opening puts it, not at its top.
        const tall = f.y - f.top;
        const face = f.face !== null ? { x: f.face.x - 0.12 * tall, y: f.face.y - 0.1 * tall, w: 0.24 * tall, h: 0.2 * tall } : faceOf(f.box);
        for (const g of p.figures) {
          if (g === f || g.box === null || g.y <= f.y || (f.kind === "fighter" && g.kind === "fighter" && f.who !== "augie" && g.who !== "augie")) continue;
          if (cross(face, g.box)) problems.push(`${String(g.who)} covers ${String(f.who)}'s face`);
        }
        // The line's bubble keeps off its own speaker's face too: its tail (not part of its box) points at the head.
        for (const o of over) if (cross(face, o.r)) problems.push(`${o.what} (${JSON.stringify(o.r)}) covers ${String(f.who)}'s face (${JSON.stringify(f.box)})`);
      }
      expect(problems, at).toEqual([]);
      expect(errors).toEqual([]);
    }
  });
}

// Screen look 1, defect 11: with four or more enemies Big Sal's line stood on his Goon's jaw, the Ragman's tail ended
// on his own chip, Sal's chip stood between his Goon's chip and him, and Augie's heart tag ended 5 px from the first
// enemy's HP ("−13 14/14" read as one run). The faces check above covered no bubble's tail, no chip row's owner and
// nothing touching, and its states had at most three on the board.
test("a crowded row: every chip row over its own enemy's head, the line's tail at its speaker's face, and no face covered and nothing touching, with five enemies, a big one, a bystander and a line", async ({ page }) => {
  for (const id of ["v2-crowd5", "v2-elite", "v2-cellar", "v2-boss"] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size);
      const at = `${id} at ${size.width}`;
      const p = (await probe(page))!;
      const k = await appScale(page);
      const parts = await page.evaluate((k) => {
        const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: (r.x - app.x) / k, y: (r.y - app.y) / k, w: r.width / k, h: r.height / k };
        };
        const all = (sel: string) => [...document.querySelectorAll(sel)].map((el) => ({ el, r: box(el) }));
        return {
          rows: all("[data-intent-of]").map((x) => ({ uid: Number(x.el.getAttribute("data-intent-of")), r: x.r })),
          plates: all("[data-enemy-uid]").map((x) => ({ uid: Number(x.el.getAttribute("data-enemy-uid")), r: x.r, hp: box(x.el.querySelector("[data-enemy-hp]") ?? x.el) })),
          player: all("[data-region=player-plate]").map((x) => x.r)[0]!,
          heart: all("[data-heart-tag]").map((x) => x.r)[0] ?? null,
          line: all("[data-line]").map((x) => ({ r: x.r, to: (x.el.getAttribute("data-tail-to") ?? "").split(",").map(Number), speaker: x.el.getAttribute("data-speaker") }))[0] ?? null,
          others: all("[data-scene-chips], [data-tell], [data-band], [data-clear-tag]").map((x) => x.r),
        };
      }, k);
      const problems: string[] = [];
      const figs = p.figures.filter((f) => f.box !== null && !f.leaving);
      const head = (f: (typeof figs)[number]) => {
        const b = f.box!;
        return { x: b.x + 0.25 * b.w, y: b.y, w: 0.5 * b.w, h: 0.2 * b.h };
      };
      // Every chip row stands over its own enemy's head: across its feet, and its foot at or over the top of its head.
      for (const r of parts.rows) {
        const f = figs.find((x) => x.who === r.uid);
        if (f === undefined) continue;
        if (!(r.r.x <= f.x && f.x <= r.r.x + r.r.w)) problems.push(`enemy ${r.uid}'s chips (${Math.round(r.r.x)} to ${Math.round(r.r.x + r.r.w)}) not over its feet at ${f.x}`);
        if (r.r.y + r.r.h > f.box!.y + 2) problems.push(`enemy ${r.uid}'s chips stand below the top of its head`);
        for (const g of figs) if (g.who !== r.uid && g.kind === "fighter" && g.who !== "augie" && Math.abs(g.x - (r.r.x + r.r.w / 2)) < Math.abs(f.x - (r.r.x + r.r.w / 2))) problems.push(`enemy ${r.uid}'s chips stand nearer ${String(g.who)} than it`);
      }
      // No face covered by a chip row, a plate, the heart tag, the line, the tell, the band or a tag.
      const over: { what: string; r: Box }[] = [...parts.rows.map((r) => ({ what: `chips of ${r.uid}`, r: r.r })), ...parts.plates.map((x) => ({ what: `plate ${x.uid}`, r: x.r })), { what: "Augie's plate", r: parts.player }, ...(parts.line === null ? [] : [{ what: "the line", r: parts.line.r }]), ...parts.others.map((r) => ({ what: "a tell, band or tag", r }))];
      for (const f of figs) for (const o of over) if (cross(head(f), o.r)) problems.push(`${o.what} covers ${String(f.who)}'s face`);
      // Nothing touching: chip rows, plates, the line.
      const flat = [...parts.rows.map((r) => ({ what: `chips of ${r.uid}`, r: r.r })), ...parts.plates.map((x) => ({ what: `plate ${x.uid}`, r: x.r })), { what: "Augie's plate", r: parts.player }, ...(parts.line === null ? [] : [{ what: "the line", r: parts.line.r }])];
      for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) if (cross(flat[i]!.r, flat[j]!.r)) problems.push(`${flat[i]!.what} touches ${flat[j]!.what}`);
      // The heart tag and the first enemy's HP never read as one run.
      if (parts.heart !== null) {
        const first = parts.plates.map((x) => x.hp).sort((a, b) => a.x - b.x)[0];
        if (first !== undefined && first.x - (parts.heart.x + parts.heart.w) < 16 && first.x > parts.heart.x) problems.push(`the heart tag ends ${Math.round(first.x - (parts.heart.x + parts.heart.w))} px from the first enemy's HP`);
      }
      // The line's tail ends at its speaker's face.
      if (parts.line !== null && parts.line.to.length === 2) {
        const sp = figs.find((f) => (parts.line!.speaker === "augie" ? f.who === "augie" : f.id === parts.line!.speaker));
        if (sp !== undefined) {
          const b = sp.box!;
          const [tx, ty] = parts.line.to as [number, number];
          if (!(tx >= b.x && tx <= b.x + b.w && ty >= b.y && ty <= b.y + 0.3 * b.h)) problems.push(`the line's tail ends at ${Math.round(tx)},${Math.round(ty)}, not at ${parts.line.speaker}'s face (${JSON.stringify(b)})`);
          if (cross({ x: tx - 2, y: ty - 2, w: 4, h: 4 }, parts.rows.find((r) => figs.find((f) => f.who === r.uid)?.id === parts.line!.speaker)?.r ?? { x: -9, y: -9, w: 0, h: 0 })) problems.push("the line's tail ends on its speaker's own chips");
        }
      }
      expect(problems, at).toEqual([]);
      await snap(page, `crowd-${id}`, size);
      expect(errors).toEqual([]);
    }
  }
});

// Screen look 2, defect 2 (2026-12-04): on Big Sal's first turn, Talk terms staged before any play called Sal in, and
// his arrival chip, fist 12 with its Exposed 2 mark, stood under the opening line (two thirds covered at 1440, nearly
// all at 1280). The line stays until the first action and staging is not one; the line kept clear of the enemies' rows
// and the room's slot only, laid out before any arrival's row existed. The crowded-row test above reads the screen at
// rest, so no staged spend ever put an arrival's row, or a tell, beside the line. Here every legal spend is staged in
// turn on each state that opens with a line, and the line must cross no chip row: the enemies', an arrival's, the
// tell's or the room's, by-then marks and riders included.
test("the opening line crosses no chip row with any legal spend staged before the first action: an arrival's, the tell's and the room's included", async ({ page }) => {
  for (const id of ["v2-sal", "v2-crowd5", "v2-first-turn", "v2-boss", "v2-cellar-open"] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size);
      const at = `${id} at ${size.width}`;
      const k = await appScale(page);
      const spends = await page.evaluate(() => {
        const o = (window as unknown as { __yard: { observation(): Observation } }).__yard.observation();
        return [...new Set(o.legal.flatMap((l) => (l.action.t === "endTurn" ? [JSON.stringify(l.action.spend)] : [])))].map((x) => JSON.parse(x) as number[]);
      });
      const problems: string[] = [];
      let arrivals = 0;
      let calling: number[] | null = null;
      for (const spend of spends) {
        await page.evaluate((sp) => (window as unknown as { __yard: Yard }).__yard.stage(sp), spend);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
        const parts = await page.evaluate((k) => {
          const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
          // A row's box with everything drawn out of it (a by-then mark over a number's corner, a rider).
          const box = (el: Element) => {
            const rs = [el, ...el.querySelectorAll("*")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
            const x0 = Math.min(...rs.map((r) => r.left));
            const y0 = Math.min(...rs.map((r) => r.top));
            return { x: (x0 - app.x) / k, y: (y0 - app.y) / k, w: (Math.max(...rs.map((r) => r.right)) - x0) / k, h: (Math.max(...rs.map((r) => r.bottom)) - y0) / k };
          };
          const visible = (el: Element) => getComputedStyle(el).visibility !== "hidden";
          const line = document.querySelector("[data-line]");
          const rows = [...document.querySelectorAll("[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]")].filter(visible);
          const lr = line === null ? null : line.getBoundingClientRect();
          return {
            line: lr === null ? null : { x: (lr.x - app.x) / k, y: (lr.y - app.y) / k, w: lr.width / k, h: lr.height / k },
            rows: rows.map((el) => ({ what: el.getAttribute("data-arrival-of") !== null ? `the arrival ${el.getAttribute("data-arrival-of")}` : el.getAttribute("data-tell") !== null ? "the tell" : el.hasAttribute("data-scene-chips") ? "the room's chips" : `the chips of ${el.getAttribute("data-intent-of")}`, arrival: el.hasAttribute("data-arrival-of"), r: box(el) })),
          };
        }, k);
        expect(parts.line, `${at}: the line went with ${JSON.stringify(spend)} staged`).not.toBeNull();
        arrivals += parts.rows.filter((r) => r.arrival).length;
        if (calling === null && parts.rows.some((r) => r.arrival)) calling = spend;
        for (const r of parts.rows) if (cross(parts.line!, r.r)) problems.push(`${JSON.stringify(spend)} staged: the line crosses ${r.what}`);
        if (id === "v2-sal" && parts.rows.some((r) => r.arrival) && !(await page.locator("[data-arrival-of] [data-chip-n]").first().isVisible())) problems.push("Sal's arrival chip is not visible");
      }
      if (calling !== null) {
        await page.evaluate((sp) => (window as unknown as { __yard: Yard }).__yard.stage(sp), calling);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
        await snap(page, `line-staged-${id}`, size);
      }
      await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.stage([]));
      // Talk terms calls Big Sal: his chips are drawn over his waiting figure while it is staged.
      if (id === "v2-sal") expect(arrivals, at).toBeGreaterThan(0);
      expect([...new Set(problems)].slice(0, 8), at).toEqual([]);
      expect(errors).toEqual([]);
    }
  }
});

// The maintainer, 2026-12-05: in Big Sal's office with Talk terms staged before any play, the tail of Sal's line ran
// through his arrival chip's number ("12" read as "1 2"). The test above held the bubble off every chip row but never
// the tail, and bubblePlace priced a tail through a chip per sample along its middle, so a covered body cost more and a
// tail between two digits cost nothing. Every Act 1 case's first turn, every legal spend staged: the tail's whole wedge
// meets no chip row (an enemy's, an arrival's, the tell's, the room's), their numbers and marks included.
for (const size of SIZES) {
  test(`a line's tail crosses no chip row on any Act 1 case's first turn, every legal spend staged, at ${size.width} by ${size.height}`, async ({ page }) => {
    test.setTimeout(900_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.setSpeed("instant"));
    const k = await appScale(page);
    const problems: string[] = [];
    let lines = 0;
    for (const id of ACT1) {
      await page.evaluate((c) => (window as unknown as { __yard: Yard }).__yard.load({ firstTurn: c }), id);
      await hooks(page, (y) => y.settle());
      const spends = await page.evaluate(() => {
        const o = (window as unknown as { __yard: { observation(): Observation } }).__yard.observation();
        return [[], ...new Set(o.legal.flatMap((l) => (l.action.t === "endTurn" ? [JSON.stringify(l.action.spend)] : [])))].map((x) => (typeof x === "string" ? (JSON.parse(x) as number[]) : x));
      });
      for (const spend of spends) {
        await page.evaluate((sp) => (window as unknown as { __yard: Yard }).__yard.stage(sp), spend);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
        const parts = await page.evaluate((k) => {
          const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
          const tail = document.querySelector("[data-line] svg polygon");
          if (tail === null || getComputedStyle(document.querySelector("[data-line]")!).visibility === "hidden") return null;
          const svg = (tail as SVGPolygonElement).ownerSVGElement!.getBoundingClientRect();
          const wedge = [...(tail as SVGPolygonElement).points].map((q) => ({ x: (svg.x + q.x * k - app.x) / k, y: (svg.y + q.y * k - app.y) / k }));
          const rows = [...document.querySelectorAll("[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]")].filter((el) => getComputedStyle(el).visibility !== "hidden");
          return {
            wedge,
            parts: rows.flatMap((row) =>
              [row, ...row.querySelectorAll("*")]
                .map((e) => e.getBoundingClientRect())
                .filter((r) => r.width > 0 && r.height > 0)
                .map((r) => ({ what: row.getAttribute("data-arrival-of") ?? row.getAttribute("data-tell") ?? row.getAttribute("data-intent-of") ?? "room", r: { x: (r.x - app.x) / k, y: (r.y - app.y) / k, w: r.width / k, h: r.height / k } })),
            ),
          };
        }, k);
        if (parts === null) continue;
        lines++;
        for (const p of parts.parts) if (triangleMeetsRect(parts.wedge, p.r)) problems.push(`${id} with ${JSON.stringify(spend)} staged: the tail crosses ${p.what}`);
      }
      await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.stage([]));
    }
    expect(lines, "first turns with a line and a tail").toBeGreaterThan(20);
    expect([...new Set(problems)].slice(0, 12)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

// Screen look 2, defect 6 (2026-12-04): on a Grab whose number counts a status by then, the by-then mark ("Exposed 2",
// the status the number counts) sat half over the rider ("Exposed 2", the status the Grab puts on you), and at 1280 over
// the top of the number too; two identical glyph-and-2 chips touched and only the tooltip told them apart. The old
// tests read the mark's size and its count, never what it stood over. Every chip with a mark on v2-crowd5 (Goon C's
// Grab) and v2-elite (the Peacoat's swings, a Grab before them): the mark crosses neither its number nor a rider, and it
// is not drawn as the rider is (a status chip in the hurt or help family).
test("a by-then mark crosses neither its number nor a rider, and is not drawn as a rider, at three sizes", async ({ page }) => {
  let marks = 0;
  for (const id of ["v2-crowd5", "v2-elite", "v2-sal"] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size);
      const at = `${id} at ${size.width}`;
      const found = await page.evaluate(() => {
        const r = (el: Element) => el.getBoundingClientRect();
        const cross = (a: DOMRect, b: DOMRect) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
        return [...document.querySelectorAll("[data-by-then]")].map((m) => {
          const chip = m.closest("[data-chip]")!;
          const row = chip.parentElement!;
          const number = m.parentElement!.closest("[data-chip-number]") ?? m.parentElement!;
          const numberText = [...number.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
          const range = document.createRange();
          if (numberText !== undefined) range.selectNodeContents(numberText);
          const digits = numberText === undefined ? null : range.getBoundingClientRect();
          const riders = [...row.querySelectorAll("[data-rider]")].map((x) => r(x));
          const mk = r(m);
          const style = getComputedStyle(m);
          return { overNumber: digits !== null && cross(mk, digits), overRider: riders.some((x) => cross(mk, x)), border: style.borderStyle, background: style.backgroundColor, height: mk.height };
        });
      });
      marks += found.length;
      const rider = await page.evaluate(() => {
        const x = document.querySelector("[data-rider] [data-status-chip]");
        return x === null ? null : { border: getComputedStyle(x).borderStyle, background: getComputedStyle(x).backgroundColor };
      });
      for (const f of found) {
        expect.soft(f.overNumber, `${at}: the by-then mark crosses its number`).toBe(false);
        expect.soft(f.overRider, `${at}: the by-then mark crosses a rider`).toBe(false);
        if (rider !== null) expect.soft(f.border === rider.border && f.background === rider.background, `${at}: the by-then mark is drawn as the rider is`).toBe(false);
        expect.soft(f.height, `${at}: the by-then mark's height`).toBeGreaterThanOrEqual(18);
      }
      await snap(page, `marks-${id}`, size);
      expect(errors).toEqual([]);
    }
  }
  expect(marks).toBeGreaterThan(0);
});

// Screen look 2, defect 7 (2026-12-04): the cellar's third rat stands on the drain, and the drain's chip (door, rat face,
// 1) stood over the rat's bite 2, so the column read as two moves of that rat. The crowded-row test held each enemy's
// chips over its own head and the room's chips off faces, and never asked whose column the room's chips stood in.
test("the room's chips stand in no enemy's chip column, their tail running down to the hazard, at three sizes", async ({ page }) => {
  for (const id of ["v2-cellar-open", "v2-cellar"] as const) {
    for (const size of SIZES) {
      const errors = await open(page, id, size);
      const at = `${id} at ${size.width}`;
      const k = await appScale(page);
      const parts = await page.evaluate((k) => {
        const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: (r.x - app.x) / k, y: (r.y - app.y) / k, w: r.width / k, h: r.height / k };
        };
        return {
          room: [...document.querySelectorAll("[data-scene-chips]")].map(box)[0] ?? null,
          rows: [...document.querySelectorAll("[data-intent-of]")].map(box),
          tail: document.querySelector("[data-room-tail]")?.getAttribute("data-room-tail") ?? null,
        };
      }, k);
      const o = await page.evaluate(() => (window as unknown as { __yard: { observation(): Observation } }).__yard.observation());
      const plate = (await probe(page))!.plate!;
      const drain = encOf(o).scene.at!;
      expect(parts.room, at).not.toBeNull();
      const r = parts.room!;
      // The room's chips stand in no enemy's column: their middle is over no enemy's chip row, and a row they reach over
      // sideways stands wholly under them, apart.
      const mid = r.x + r.w / 2;
      for (const row of parts.rows) {
        if (mid > row.x && mid < row.x + row.w) expect.soft(`the room's chips (${Math.round(r.x)} to ${Math.round(r.x + r.w)}) stand in an enemy's column (${Math.round(row.x)} to ${Math.round(row.x + row.w)})`, at).toBe("");
        else if (row.x < r.x + r.w && r.x < row.x + row.w && !(r.y + r.h <= row.y)) expect.soft(`the room's chips reach over an enemy's chips at their height`, at).toBe("");
      }
      // A tail never crosses more than the enemy it stands beside: it ends within two columns of the room's chips.
      if (parts.tail !== null) expect(Math.abs(Number(parts.tail.split(",")[0]) - mid), `${at}: the tail's run`).toBeLessThan(2.5 * 96 * (size.width / 1440));
      // The tail, when the chips stand off the drain, ends on it.
      if (parts.tail !== null) {
        const [tx] = parts.tail.split(",").map(Number);
        expect(Math.abs(tx! - (plate.x + markX(drain) * plate.w)), `${at}: the tail ends at the drain`).toBeLessThan(3);
      }
      await snap(page, `room-${id}`, size);
      expect(errors).toEqual([]);
    }
  }
});

// Screen look 3, defect 3 (2026-12-05): in the wine cellar the drain's "2 come in" lay under the wave's tell "1"; in the
// coal cellar the heap's tell stood over the first rat's bite and read as that rat's; in the Jungle the Yard Bull's
// arrival (shield, his face, 8), staged by *Not a bull*, stood over the road kid. Each case is played from its first
// turn by the largest spend, and at each turn's start every legal spend is staged: no row of what is off the fight line
// (the room's chips, a tell, an arrival a spend brings) stands in a fighter's chip column or reaches over a fighter's
// chips at their height, and no two such rows touch.
for (const size of [SIZES[0], SIZES[1]]) {
  test(`what is off the fight line stands in no fighter's chip column and on no other such row, every legal spend staged (the cellars, the Jungle) at ${size.width} by ${size.height}`, async ({ page }) => {
    test.setTimeout(900_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.setSpeed("instant"));
    const k = await appScale(page);
    const faults: string[] = [];
    let checked = 0;
    const check = async (at: string) => {
      await page.waitForTimeout(40);
      const parts = await page.evaluate((k) => {
        const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: (r.x - app.x) / k, y: (r.y - app.y) / k, w: r.width / k, h: r.height / k, what: el.getAttribute("data-tell") ?? el.getAttribute("data-arrival-of") ?? el.getAttribute("aria-label") ?? "" };
        };
        return { fighters: [...document.querySelectorAll("[data-intent-of]:not([data-arrival-of])")].map(box), ways: [...document.querySelectorAll("[data-tell], [data-scene-at=hazard], [data-arrival-of]")].map(box) };
      }, k);
      checked++;
      for (const w of parts.ways) {
        const mid = w.x + w.w / 2;
        for (const f of parts.fighters) {
          if (mid > f.x && mid < f.x + f.w) faults.push(`${at}: "${w.what}" stands in a fighter's column (${Math.round(f.x)} to ${Math.round(f.x + f.w)})`);
          else if (f.x < w.x + w.w && w.x < f.x + f.w && w.y + w.h > f.y + 1) faults.push(`${at}: "${w.what}" reaches over a fighter's chips at their height`);
        }
      }
      parts.ways.forEach((a, i) => {
        for (const b of parts.ways.slice(i + 1)) if (a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1) faults.push(`${at}: "${a.what}" and "${b.what}" touch`);
      });
    };
    for (const id of ["wine_cellar", "rats_in_the_coal_cellar_act1", "the_jungle_under_the_viaduct"]) {
      await page.evaluate((c) => (window as unknown as { __yard: Yard }).__yard.load({ firstTurn: c }), id);
      await hooks(page, (y) => y.settle());
      for (let turn = 1; turn <= 6; turn++) {
        const o = await hooks(page, (y) => y.observation());
        if (o.screen.view !== "encounter" || o.screen.pending !== null) break;
        await check(`${id} turn ${turn}`);
        const ends = o.legal.filter((l) => l.action.t === "endTurn");
        for (const l of ends) {
          const spend = (l.action as { spend: readonly number[] }).spend;
          if (spend.length === 0) continue;
          await page.evaluate((u) => (window as unknown as { __yard: Yard }).__yard.stage(u), spend);
          await check(`${id} turn ${turn}, ${l.key} staged`);
        }
        await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.stage([]));
        if (faults.length > 0) await snap(page, `ways-fault-${id}`, size);
        const end = ends.reduce((a, b) => ((b.action as { spend: readonly number[] }).spend.length > (a.action as { spend: readonly number[] }).spend.length ? b : a));
        await page.evaluate((key) => (window as unknown as { __yard: Yard }).__yard.act(key), end.key);
        await hooks(page, (y) => y.settle());
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(faults).toEqual([]);
    expect(errors).toEqual([]);
  });
}

// Screen look 3, defect 8 (2026-12-05): with four in a row the first enemy stood 0.14 of the picture from Augie, and his
// boot or jab pose landed in that enemy's face (Ninth Street's fourth turn, Twelve Dollars' sixth); with defect 4's fix he
// stands at a boss's Defeat, nearer still. Played from their first turns by the largest spend, at every turn's start and
// at three sizes: Augie's figure as drawn, in his step's pose, ends left of every fighter's.
test("Augie and the enemies' row stand apart as drawn, in every pose he works, with four or five in the row (Ninth Street, Twelve Dollars)", async ({ page }) => {
  test.setTimeout(900_000);
  const errors = watchErrors(page);
  const faults: string[] = [];
  let crowded = 0;
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.setSpeed("instant"));
    for (const [id, turns] of [["ninth_street_shakedown", 5], ["twelve_dollars_and_a_watch", 7]] as const) {
      await page.evaluate((c) => (window as unknown as { __yard: Yard }).__yard.load({ firstTurn: c }), id);
      await hooks(page, (y) => y.settle());
      for (let turn = 1; turn <= turns; turn++) {
        const o = await hooks(page, (y) => y.observation());
        if (o.screen.view !== "encounter") break;
        await page.waitForTimeout(300);
        await expect.poll(async () => (await probe(page))?.figures.every((f) => f.box !== null) === true).toBe(true);
        const p = (await probe(page))!;
        const augie = p.figures.find((f) => f.who === "augie")!;
        const fighters = p.figures.filter((f) => f.kind === "fighter" && f.who !== "augie" && !f.leaving);
        if (fighters.length >= 4) crowded++;
        for (const f of fighters) if (augie.box!.x + augie.box!.w > f.box!.x) faults.push(`${id} turn ${turn} at ${size.width}: Augie (${augie.pose}, to ${Math.round(augie.box!.x + augie.box!.w)}) reaches into ${f.id} (from ${Math.round(f.box!.x)}) with ${fighters.length} in the row`);
        if (turn === turns - 1) await snap(page, `row-${id}`, size);
        const ends = o.legal.filter((l) => l.action.t === "endTurn");
        const end = ends.reduce((a, b) => ((b.action as { spend: readonly number[] }).spend.length > (a.action as { spend: readonly number[] }).spend.length ? b : a));
        await page.evaluate((key) => (window as unknown as { __yard: Yard }).__yard.act(key), end.key);
        await hooks(page, (y) => y.settle());
      }
    }
  }
  expect(crowded, "turns with four or more in the row").toBeGreaterThan(2);
  expect(faults).toEqual([]);
  expect(errors).toEqual([]);
});

// 2026-12-04 (the task after screen look 1): "a sewer rat stands as high as the detective's hip in the cellar ... a big
// rat is knee-high at most". The manifest drew the rat at 0.4 of Augie; no test compared a figure's size with the room.
test("a sewer rat stands knee-high to the detective, at three sizes", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, "v2-cellar-open", size);
    const p = (await probe(page))!;
    const augie = p.figures.find((f) => f.who === "augie")!;
    const rats = p.figures.filter((f) => f.id === "sewer_rat");
    expect(rats.length).toBeGreaterThan(0);
    // Augie's own height on the fight line (he stands raised in a pose, so his box is not his height): the layout's.
    const tall = (f: (typeof p.figures)[number]) => f.y - f.top;
    for (const r of rats) expect(tall(r) / tall(augie), `a rat at ${size.width}`).toBeLessThanOrEqual(0.28);
    expect(errors).toEqual([]);
  }
});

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
  const errors = await open(page, "v2-first-turn", SIZES[0], { speed: "normal", freeze: false });
  const e0 = encOf(await hooks(page, (y) => y.observation()));
  const plate = (await probe(page))!.plate!;
  const file = e0.hand.find((h) => h.card === "case_file")!;
  const key = (await hooks(page, (y) => y.observation())).legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 1 && l.action.spend[0] === file.uid)!.key;
  // Where he stands on every frame while the end of turn plays, read in the page as it draws.
  const xs = await page.evaluate(async (k) => {
    const w = window as unknown as { __yard: Yard; __yardStage: { probe(): Probe } };
    const seen: number[] = [];
    let on = true;
    const tick = () => {
      const a = w.__yardStage.probe().figures.find((f) => f.who === "augie");
      if (a !== undefined) seen.push(a.x);
      if (on) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    await w.__yard.act(k);
    await new Promise((r) => setTimeout(r, 1200));
    on = false;
    return seen;
  }, key);
  const from = plate.x + markX(e0.stage.augie.at) * plate.w;
  const e1 = encOf(await hooks(page, (y) => y.observation()));
  const to = plate.x + markX(e1.stage.augie.at) * plate.w;
  expect(e1.stage.augie.step).toBe("the_loose_floorboard");
  // On the way: frames between the two spots, neither of them.
  expect(xs.some((x) => x > Math.min(from, to) + 2 && x < Math.max(from, to) - 2), `seen walking from ${from} to ${to}: ${[...new Set(xs)].join(" ")}`).toBe(true);
  await hooks(page, (y) => y.settle());
  await expect.poll(async () => (await probe(page))!.figures.find((f) => f.who === "augie")!.x).toBeCloseTo(to, 0);
  expect((await probe(page))!.figures.find((f) => f.who === "augie")!.pose).toBe("lens");
  expect(errors).toEqual([]);
});

test("the picture cuts to the reverse shot on the beat that moves it, through a dip, and not before", async ({ page }) => {
  const errors = await open(page, "v2-sal", SIZES[0], { speed: "normal" });
  const e0 = encOf(await hooks(page, (y) => y.observation()));
  const spend = ["duck", "sweet_talk"].map((c) => e0.hand.find((h) => h.card === c)!.uid);
  const key = (await hooks(page, (y) => y.observation())).legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 2 && spend.every((u) => (l.action as { spend: readonly number[] }).spend.includes(u)))!.key;
  expect((await probe(page))!.plate!.mirror).toBe(false);
  // Pressed, not awaited: the clock is frozen, and the frames are stepped below.
  await page.evaluate((k) => void (window as unknown as { __yard: Yard }).__yard.act(k), key);
  expect(encOf(await hooks(page, (y) => y.observation())).stage.place.mirror).toBe(true);
  const seen: { mirror: boolean; dip: number }[] = [];
  let shotDip = false;
  for (let i = 0; i < 600; i++) {
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.clock.advance(16));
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
  await hooks(page, (y) => y.clock.release());
  await hooks(page, (y) => y.settle());
  await page.waitForTimeout(400);
  await snap(page, "cut-after", SIZES[0]);
  expect((await probe(page))!.plate!.mirror).toBe(true);
  expect(errors).toEqual([]);
});

// Screen look 3, defect 1: the School on Cable Street cuts from the mirrored Flats to its unmirrored cellar school
// inside one encounter, and the plate was drawn flipped about its left edge, off the screen, for the rest of the fight.
test("a cut from a mirrored plate to an unmirrored one draws the new plate over the picture (the School on Cable Street)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize(SIZES[0]);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.setSpeed("instant"));
  await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.load({ firstTurn: "the_school_on_cable_street" }));
  await hooks(page, (y) => y.settle());
  const width = await page.locator("[data-region=app]").evaluate((el) => (el as HTMLElement).offsetWidth);
  const covers = async (mirror: boolean) => {
    await expect.poll(async () => (await probe(page))?.plate?.mirror).toBe(mirror);
    const p = (await probe(page))!.plate!;
    expect(p.x, `${p.key}: the plate's left edge`).toBeGreaterThanOrEqual(-1);
    expect(p.x + p.w, `${p.key}: the plate's right edge`).toBeLessThanOrEqual(width + 1);
    expect(p.w, `${p.key}: the plate's width`).toBeGreaterThan(width - 2);
  };
  expect(encOf(await hooks(page, (y) => y.observation())).stage.place.mirror).toBe(true);
  await covers(true);
  // Spend as much as each turn allows until the cellar door opens and the picture cuts to the school.
  for (let turn = 0; turn < 6 && encOf(await hooks(page, (y) => y.observation())).stage.place.mirror; turn++) {
    const legal = (await hooks(page, (y) => y.observation())).legal.filter((l) => l.action.t === "endTurn");
    const key = legal.reduce((a, b) => ((b.action as { spend: readonly number[] }).spend.length > (a.action as { spend: readonly number[] }).spend.length ? b : a)).key;
    await page.evaluate((k) => (window as unknown as { __yard: Yard }).__yard.act(k), key);
    await hooks(page, (y) => y.settle());
  }
  const e = encOf(await hooks(page, (y) => y.observation()));
  expect(e.stage.place).toMatchObject({ plate: "bg/case/the_school_on_cable_street", mirror: false });
  await covers(false);
  await snap(page, "cut-school", SIZES[0]);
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

// ui-v2 section 10 (e2e/palette.ts): the whole interface over the stage, pictures grey, with the line, the tell at its
// way in and the aim preview's tag on screen, stays in the skin's palette (slate first, red for harm, yellow for the
// case), not orange and black. Written to shots/v2/palette-stage.json.
test("the stage's interface stays in the skin's palette, not orange and black", async ({ page }) => {
  const rows: { id: string; m: Measure }[] = [];
  for (const id of ["v2-first-turn", "v2-cellar-open", "v2-sal", "v2-crowd", "v2-aim"] as const) {
    await open(page, id, SIZES[0], { freeze: false });
    if (id === "v2-aim") {
      const e = encOf(await hooks(page, (y) => y.observation()));
      await page.evaluate((u) => (window as unknown as { __yard: { select(u: number | null): void } }).__yard.select(u), e.hand.find((h) => h.card === "haymaker")!.uid);
      await expect(page.locator("[data-clear-tag]")).toHaveCount(1);
    }
    await page.addStyleTag({ content: GREY_PICTURES });
    await page.waitForTimeout(100);
    const m = await measure(page, null);
    rows.push({ id, m });
    if ((await skinOf(page)) === "A") expect(oneHue(m), `${id}: skin A's ink, paper and spot colour, ${JSON.stringify(m.byHue)}`).toBe(true);
    else {
      expect(m.byHue["orange"]!, `${id}: orange share of the saturated pixels`).toBeLessThanOrEqual(2);
      expect(m.nearBlack, `${id}: near-black share`).toBeLessThanOrEqual(10);
      expect(m.byHue["blue-slate"]!, `${id}: slate first`).toBeGreaterThan(m.byHue["red"]!);
    }
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}palette-stage.json`, `${JSON.stringify(rows, null, 1)}\n`);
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

test("skin A draws the same staging with its own tokens", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize(SIZES[0]);
  await page.goto("index.html?hooks=1&skin=A");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  for (const id of ["v2-crowd", "v2-first-turn", "v2-aim"] as const) {
    await page.evaluate((r) => (window as unknown as { __yard: Yard }).__yard.load({ reference: r }), id);
    await hooks(page, (y) => y.settle());
    await expect.poll(async () => (await probe(page))?.figures.every((f) => f.box !== null) === true).toBe(true);
    const p = (await probe(page))!;
    const e = encOf(await hooks(page, (y) => y.observation()));
    expect(p.figures.filter((f) => f.kind === "person").length).toBe(e.stage.people.length);
    expect(p.figures.filter((f) => f.kind === "waiting").length).toBe(e.stage.waiting.length);
    if (id === "v2-aim") {
      await page.evaluate((u) => (window as unknown as { __yard: { select(u: number | null): void } }).__yard.select(u), e.hand.find((h) => h.card === "haymaker")!.uid);
      await expect(page.locator("[data-clear-tag]")).toHaveCount(1);
    }
    await hooks(page, (y) => y.clock.freeze());
    await page.waitForTimeout(150);
    await snap(page, `A-${id}`, SIZES[0]);
    await hooks(page, (y) => y.clock.release());
  }
  expect(errors).toEqual([]);
});
