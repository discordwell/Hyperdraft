// Regressions for the independent look at skin B (yard/VERIFY-client-b.md,
// 2026-12-03), measured on the built site at the sizes they were found at:
// what a plate, an enemy's intent chips, the Scene plaque, a Paired card and a step hold;
// where the inspect panel, the margin note and END ANYWAY's label stand; and
// Strand at Room 9's painted desk.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "./helpers.ts";

type Size = { readonly width: number; readonly height: number };
const SIZES: readonly Size[] = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
];

type Figure = { readonly id: string; readonly who: string | number; readonly x: number; readonly y: number; readonly top: number };

/** Opens in the run's skin (B, or YARD_E2E_SKIN's), or in the one named: END ANYWAY's pennant is skin B's alone. */
async function open(page: Page, size: Size, spec: unknown, save = false, skin?: "B"): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto(`index.html?hooks=1${skin === undefined ? "" : `&skin=${skin}`}`);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await load(page, spec, save);
  return errors;
}

async function load(page: Page, spec: unknown, save = false): Promise<void> {
  await page.evaluate(([s, v]) => (window as unknown as { __yard: { load(x: unknown, o: unknown): Promise<void> } }).__yard.load(s, { save: v }), [spec, save] as const);
  await hooks(page, (y) => y.settle());
  // Every fit (cards, intents, chips, the plaque, a step's line) settles once the fonts are in.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

/** The stage's figures in page pixels, once every figure has loaded. */
async function figures(page: Page): Promise<Figure[]> {
  const read = () =>
    page.evaluate(() => {
      const p = (window as unknown as { __yardStage?: { probe(): { figures: Figure[] } } }).__yardStage?.probe();
      const app = document.querySelector("[data-region=app]") as HTMLElement | null;
      if (p === undefined || app === null) return null;
      const r = app.getBoundingClientRect();
      const k = r.width / app.offsetWidth;
      return p.figures.map((f) => ({ ...f, x: r.left + f.x * k, y: r.top + f.y * k, top: r.top + f.top * k }));
    });
  await expect.poll(async () => (await read())?.every((f) => f.top < f.y - 50) ?? false).toBe(true);
  return (await read())!;
}

/** Elements under `sel` whose content runs past their own box. */
function clipped(page: Page, sel: string): Promise<string[]> {
  return page.locator(sel).evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${(e as HTMLElement).innerText.slice(0, 40)} ${e.scrollHeight}>${e.clientHeight}`));
}

for (const size of SIZES) {
  const at = `${size.width} by ${size.height}`;

  // Defect 1: at 1024 and 1280 the plate cut its chip row in half (57 px of content in a 48 px plate).
  // Defect 2: at 1280 a three-line intent covered the Goon's head. Since the redraw (audit 5.3 C1) an intent is chips
  // over the head: every row stands over its own enemy's head, the by-then mark on the Grab's number.
  test(`every plate holds its chips and every enemy's intent chips stand over its head, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "client-marked-goon", at: 3 });
    expect(await page.locator("[data-status]").count(), "the Goon's three statuses").toBeGreaterThanOrEqual(3);
    expect(await clipped(page, "[data-enemy-uid]")).toEqual([]);
    for (const plate of await page.locator("[data-enemy-uid]").all()) {
      const box = (await plate.boundingBox())!;
      for (const chip of await plate.locator("[data-status], [data-enemy-block]").all()) {
        const c = (await chip.boundingBox())!;
        expect(c.y + c.height, "a chip inside its plate").toBeLessThanOrEqual(box.y + box.height + 0.5);
      }
    }
    // The end of turn: the new Goon's Grab counts your Exposed as it will be by then.
    await load(page, { example: "client-marked-goon", at: "end" });
    expect(await clipped(page, "[data-enemy-uid]")).toEqual([]);
    await expect(page.locator("[data-by-then]").first()).toBeVisible();
    const figs = (await figures(page)).filter((f) => f.id !== "augie");
    const rows = await page.locator("[data-intent-of]").evaluateAll((els) => els.map((b) => b.getBoundingClientRect().toJSON() as DOMRect));
    expect(rows.length).toBe(figs.length);
    for (const b of rows) {
      const under = figs.filter((f) => f.x > b.left && f.x < b.right);
      for (const f of under) expect(b.bottom, `${f.id}'s chips over its head`).toBeLessThanOrEqual(f.top + 1);
    }
    expect(errors).toEqual([]);
  });

  // Defect 3: the plaque cut "The runner: 1 Pickpocket arrives and / Advance 1" through the rival's advance.
  // Defect 4: at 1280 the PAIRED tab stood on Rough Up's "...SED.".
  test(`the runner's Advance is his own chip and the meter's box it fills is dashed, and no Paired card's words run under its tab, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "client-sorkin-runner", at: "start" });
    // Since core2's A1 the runner is an enemy, not the Scene (notes/core2-client-asks.md): his Advance 1 is his own
    // chip, yellow (it changes the case, ui-v2 D1). The plaque went with audit 5.3 C2: the rival's meter at the band's
    // end shows the box his Advance fills dashed (ui-v2-additions section 3).
    await expect(page.locator('[data-intent-of] [data-chip-sym=advance][data-chip-n="+1"]')).toHaveCount(1);
    await expect(page.locator('[data-band] [data-region=rival][data-meter="0/3"][data-meter-next="1"]')).toBeVisible();
    await load(page, { example: "client-marked-goon", at: "end" });
    const paired = page.locator(".enc-card[data-paired=true]");
    expect(await paired.count()).toBeGreaterThan(0);
    const hits = await paired.evaluateAll((cards) =>
      cards.flatMap((c) => {
        const tab = c.querySelector("[data-paired-tab]")!.getBoundingClientRect();
        const text = c.querySelector(".enc-text")!;
        const range = document.createRange();
        range.selectNodeContents(text);
        // The keywords' dotted underlines too: in skin A at 1280 "BLEEDING."'s ran under the tab (screen E2E, 2026-12-04).
        return [...range.getClientRects(), ...[...text.querySelectorAll(".kw")].flatMap((k) => [...k.getClientRects()])].filter((r) => r.width > 0 && r.right > tab.left && r.left < tab.right && r.bottom > tab.top && r.top < tab.bottom).map(() => (c as HTMLElement).dataset["card"] ?? "?");
      }),
    );
    expect(hits).toEqual([]);
    expect(await clipped(page, ".enc-text")).toEqual([]);
    expect(errors).toEqual([]);
  });

  // A filled step's on-fill line ran 6 px past its card at 1440 (and two lines past it at 1280). Since audit 5.3 C2 the
  // step is a tile stamped with the tick and its on-fill sentence is its tooltip, whole, so no line can be cut.
  test(`a filled step is stamped and its on-fill sentence is its tooltip, whole, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "client-viaduct-filled", at: "end" });
    const tile = page.locator("[data-step-key=not_a_bull]");
    await expect(tile).toHaveAttribute("data-filled", "true");
    await expect(tile).toHaveAttribute("data-tone", "done");
    expect(await page.locator("[data-on-fill]").count()).toBe(0);
    await tile.hover();
    const tip = page.locator("[role=tooltip]");
    await expect(tip).toBeVisible();
    await expect(tip).toContainText("When it fills, every Jungle Buzzard flees");
    expect(await clipped(page, "[role=tooltip]")).toEqual([]);
    expect(errors).toEqual([]);
  });
}

// Defect 6: Big Sal (1.2 of the detective in the story) and the Peacoat (1.5) stood about his height, because no head
// could rise into the intent lane. The maintainer's ruling (2026-12-03): a big enemy's head may rise into the lane, and
// its intent then stands beside its head or wherever else it covers no face and no other enemy's (audit 5.3 C1: "Big
// enemies keep their size and their chips stay clear of every face"). At least 1.15 and 1.3
// at 1440 by 900 and 1280 by 720; as near as the room allows at 1024 by 768. Each figure's face is its idle's head as
// the stage measured it (the probe's `head`, the alpha of its top 15%).
type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
const BIG_FIGHTS = [
  // Big Sal first, as the case deals him, a Goon's Grab with its rider and the by-then mark.
  { name: "Big Sal and his Goons, a Grab with its rider", spec: { example: "client-marked-goon", at: "end" }, big: "big_sal" },
  // An arrangement the content never deals (arrivals stand at the right), set by the fixture's `order`.
  { name: "Big Sal between two Goons", spec: { example: "client-marked-goon", at: "end", order: [1, 3, 2] }, big: "big_sal" },
  { name: "the Peacoat's fight", spec: { example: "client-peacoat", at: "end" }, big: "peacoat" },
] as const;
const AT_LEAST: Readonly<Record<string, Readonly<Record<number, number>>>> = {
  big_sal: { 1440: 1.15, 1280: 1.15, 1024: 1.15 },
  peacoat: { 1440: 1.3, 1280: 1.3, 1024: 1.45 },
};

/** The figures' faces in page pixels, and how tall each stands against Augie. */
async function faces(page: Page): Promise<{ readonly id: string; readonly face: Box; readonly height: number }[]> {
  await figures(page);
  return page.evaluate(() => {
    type Head = { x: number; y: number; w: number; h: number } | null;
    const p = (window as unknown as { __yardStage: { probe(): { figures: { id: string; y: number; top: number; head: Head }[] } } }).__yardStage.probe();
    const app = document.querySelector("[data-region=app]") as HTMLElement;
    const r = app.getBoundingClientRect();
    const k = r.width / app.offsetWidth;
    return p.figures.map((f) => {
      const h = f.head!;
      return { id: f.id, face: { left: r.left + h.x * k, top: r.top + h.y * k, right: r.left + (h.x + h.w) * k, bottom: r.top + (h.y + h.h) * k }, height: f.y - f.top };
    });
  });
}

const meets = (a: Box, b: Box): boolean => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

for (const size of SIZES)
  for (const fight of BIG_FIGHTS) {
    test(`${fight.name}: the big enemy looms and no intent chip covers a face or another enemy's chips, at ${size.width} by ${size.height}`, async ({ page }) => {
      const errors = await open(page, size, fight.spec);
      const figs = await faces(page);
      const augie = figs.find((f) => f.id === "augie")!;
      const big = figs.find((f) => f.id === fight.big)!;
      const ratio = big.height / augie.height;
      test.info().annotations.push({ type: "reached", description: `${fight.big} ${ratio.toFixed(3)} of Augie at ${size.width} by ${size.height}` });
      expect(ratio, `${fight.big} against Augie`).toBeGreaterThanOrEqual(AT_LEAST[fight.big]![size.width]!);
      const rows = await page.locator("[data-intent-of]").evaluateAll((els) => els.map((b) => b.getBoundingClientRect().toJSON() as Box));
      expect(rows.length, "chips for every enemy").toBe(figs.length - 1);
      const chips = await page.locator("[data-chip-sym]").evaluateAll((els) => els.map((b) => b.getBoundingClientRect().toJSON() as Box));
      for (const [i, c] of chips.entries()) for (const f of figs) expect(meets(c, f.face), `chip ${i + 1} over ${f.id}'s face`).toBe(false);
      for (const [i, b] of rows.entries()) for (const [j, o] of rows.entries()) if (j > i) expect(meets(b, o), `rows ${i + 1} and ${j + 1}`).toBe(false);
      if (fight.big === "big_sal") {
        await expect(page.locator("[data-rider]").first(), "the Grab's Exposed rides on its chip").toBeVisible();
        await expect(page.locator("[data-by-then]").first(), "the by-then mark").toBeVisible();
        // Screen look 1, defect 10: the mark was about 7 px at 1024 by 768; it is a status chip with its count by then.
        const mark = (await page.locator("[data-by-then]").first().boundingBox())!;
        expect(mark.height, "the by-then mark's height").toBeGreaterThanOrEqual(18);
        expect(await page.locator("[data-by-then]").first().getAttribute("data-by-then-n")).not.toBeNull();
      }
      expect(errors).toEqual([]);
    });
  }

// Right-clicking an enemy opened the panel over Augie's head and shoulders.
for (const size of [SIZES[0]!, SIZES[2]!]) {
  test(`the inspect panel stands clear of Augie and the enemy it reads, at ${size.width} by ${size.height}`, async ({ page }) => {
    const errors = await open(page, size, { example: "client-marked-goon", at: "end" });
    const figs = await figures(page);
    await page.locator("[data-enemy-uid]").first().click({ button: "right" });
    const panel = (await page.locator("[data-region=inspect]").boundingBox())!;
    const augie = figs.find((f) => f.id === "augie")!;
    const reach = (augie.y - augie.top) * 0.25;
    const first = figs.filter((f) => f.id !== "augie").sort((a, b) => a.x - b.x)[0]!;
    // In the wider clear column (screen T1, 2026-12-04): between Augie and the enemies, or behind Augie.
    const behind = panel.x + panel.width <= augie.x - reach;
    if (!behind) expect(panel.x, "right of Augie").toBeGreaterThanOrEqual(augie.x + reach);
    expect(panel.x + panel.width, "left of the first enemy").toBeLessThanOrEqual(first.x - reach);
    const scene = (await page.locator("[data-region=scene]").boundingBox())!;
    expect(panel.y, "under the Scene's chips").toBeGreaterThanOrEqual(scene.y + scene.height);
    expect(errors).toEqual([]);
  });
}

// At 1024 the margin note covered Augie's back and drew its pencil line through the Ragpicker plate's name.
test("the first encounter's margin note stops short of Augie, its pencil line under the plates, at 1024 by 768", async ({ page }) => {
  const errors = await open(page, SIZES[2]!, { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, true);
  const note = page.locator("[data-region=margin-note] > *").first();
  await expect(note).toBeVisible();
  const box = (await note.boundingBox())!;
  const augie = (await figures(page)).find((f) => f.id === "augie")!;
  // Augie's back: his idle reaches about a quarter of his height behind his feet (style B: 59 of 340 px at 1440).
  expect(box.x + box.width).toBeLessThanOrEqual(augie.x - (augie.y - augie.top) * 0.16);
  const z = await page.evaluate(() => {
    const leader = document.querySelector("[data-teach-leader]") as HTMLElement;
    const plate = document.querySelector("[data-enemy-uid]") as HTMLElement;
    return { leader: Number(getComputedStyle(leader).zIndex), plate: Number(getComputedStyle(plate).zIndex) };
  });
  expect(z.leader).toBeLessThan(z.plate);
  expect(errors).toEqual([]);
});

// END ANYWAY's label sat on the pennant's top edge.
for (const size of [SIZES[0]!, SIZES[1]!]) {
  test(`END ANYWAY's label stands in the middle of its pennant, at ${size.width} by ${size.height}`, async ({ page }) => {
    const errors = await open(page, size, { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, true, "B");
    await page.keyboard.press("e");
    const anyway = page.locator("[data-region=end-turn] button", { hasText: "END ANYWAY" });
    await expect(anyway).toBeVisible();
    const button = (await anyway.boundingBox())!;
    const region = (await page.locator("[data-region=end-turn]").boundingBox())!;
    const label = (await anyway.locator(".pennant-label").boundingBox())!;
    expect(button.height).toBeCloseTo(region.height, 0);
    expect(Math.abs(label.y + label.height / 2 - (button.y + button.height / 2))).toBeLessThanOrEqual(3);
    expect(errors).toEqual([]);
  });
}

// In Room 9 Strand's bust ended in a hard cut 26 px above the painted table, so he floated on the wall.
test("Room 9 seats Strand's cut on the painted table's back edge", async ({ page }) => {
  const errors = await open(page, SIZES[0]!, { example: "run-lost", at: "start" });
  const real = await page.evaluate(() =>
    fetch("art/B/status.json")
      .then((r) => r.json())
      .then((s: { real: Record<string, string> }) => "panel.room9" in s.real && "bust.strand" in s.real)
      .catch(() => false),
  );
  test.skip(!real, "Room 9's painted panel or Strand's bust is not on disk");
  const end = await page.evaluate(() => (window as unknown as { __yard: { legal(): { key: string }[] } }).__yard.legal().find((l) => l.key.startsWith("endTurn"))!.key);
  await hooks(page, (y) => y.setSpeed("normal"));
  await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), end);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9", { timeout: 20_000 });
  await expect(page.locator("[data-strand=desk] img")).toBeVisible();
  const m = await page.evaluate(async () => {
    const strand = document.querySelector("[data-strand=desk]") as HTMLElement;
    const panel = strand.parentElement!.getBoundingClientRect();
    const k = panel.width / 960;
    const box = strand.getBoundingClientRect();
    const image = async (src: string, w: number, h: number) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0, w, h);
      return g.getImageData(0, 0, w, h).data;
    };
    // The table's back edge under him: the first bright row below the panel's middle, in his middle half.
    const room = await image("art/B/panel.room9.webp", 960, 540);
    const left = (box.left - panel.left) / k;
    const edges: number[] = [];
    for (let x = Math.round(left + 0.25 * (box.width / k)); x < left + 0.75 * (box.width / k); x += 8)
      for (let y = 270; y < 540; y++) {
        const i = (y * 960 + x) * 4;
        if (room[i]! + room[i + 1]! + room[i + 2]! > 250) {
          edges.push(y);
          break;
        }
      }
    edges.sort((a, b) => a - b);
    // The bust's own cut: its lowest opaque row, as the page draws it.
    const img = strand.querySelector("img")!;
    const ib = img.getBoundingClientRect();
    const bust = await image(img.currentSrc || img.src, 256, 256);
    let cut = 0;
    for (let y = 255; y >= 0 && cut === 0; y--) for (let x = 0; x < 256; x++) if (bust[(y * 256 + x) * 4 + 3]! > 20) cut = y + 1;
    return { edge: edges[Math.floor(edges.length / 2)]!, cut: (ib.top - panel.top + (cut / 256) * ib.height) / k, bottom: (box.bottom - panel.top) / k };
  });
  // The cut stands on the edge (the table hides the bust below it), within the edge's own ragged few pixels.
  expect(Math.abs(Math.min(m.cut, m.bottom) - m.edge), JSON.stringify(m)).toBeLessThanOrEqual(6);
  expect(errors).toEqual([]);
});
