// Her Mark on a phone held sideways (the YARD kit's phone form and touch rules, DESIGN 1.1; unit hermark-phone), in the
// built page at 844 by 390 with a touch screen, in Chromium (real touches) and WebKit (touch pointer events):
// - the fight is the phone's own: the hand a row of tabs, END TURN at the bottom right, every press 44 or more and no
//   text under 11 px;
// - a tap on a tab raises the card's whole face, raising never plays, and a tap on its PLAY plays it; a hold reads it;
// - a finger's drag of a tab onto its enemy plays it; a tap on a card, then on its foe's plate, plays it there;
// - the title keeps every control in the window; the scry's tray keeps clear of DONE; a foe's panel
//   draws its chips a tap's size and its WIKI in sight;
// - a tap on an intent opens its words pinned with a close mark, and the tap that closes them presses nothing;
// - the phone turned upright draws "Turn the phone." over the page, and turned back the fight is as it was;
// - the sound starts after the first tap, and stops while the page is hidden;
// - the home screen's manifest and icons are served beside the page;
// - the lesson plays to its end by taps alone.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { Finger, Point } from "./finger.ts";
import { centre, finger, hold, tap } from "./finger.ts";
import type { CaseId } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { endingState, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { STAGE_CAPS } from "../../src/stage/resolution.ts";
import { frame, frameObs, loadFrame, loadState, waveInBeside } from "./frames.ts";

type Y = { load(x: unknown): Promise<void>; settle(): Promise<void>; observation(): { screen: { view: string; hand: readonly { uid: number; name: string }[]; enemies: readonly { uid: number; hp: number }[] } } };

async function open(page: Page, load: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  if (load !== null) await page.evaluate((l) => (window as unknown as { __yard: Y }).__yard.load(l), load);
  await hooks(page, (h) => h.settle());
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

/**
 * The errors that are the page's. WebKit's WebGL logs one when Pixi 8 allocates an empty texture array with its unpack
 * flags set (GlTextureSystem `_initEmptyTexture3D`); the allocation has no pixels to flip, and the stage draws as in
 * Chromium (checked by eye at 844 by 390), so that line is the library's, not a fault of the page. WebKit also logs the
 * wiki's file when a reload cuts its fetch short.
 */
const real = (errors: readonly string[]): string[] => errors.filter((e) => !e.includes("texImage3D: FLIP_Y or PREMULTIPLY_ALPHA isn't allowed for uploading 3D textures") && !e.includes("wiki/ask.json due to access control checks"));

const handSize = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand?.length ?? 0);
const settle = (page: Page): Promise<void> => hooks(page, (h) => h.settle());

/** Every press under 44 on its smaller side, and every text under 11 px, on the page as it stands. */
function audit(page: Page): Promise<{ readonly small: string[]; readonly tiny: string[] }> {
  return page.evaluate(() => {
    const SEL = "button, a[href], input, select, textarea, summary, [role=button], [data-control]";
    const shown = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && el.closest("[aria-hidden=true], [inert]") === null;
    };
    const small: string[] = [];
    for (const el of document.querySelectorAll(SEL)) {
      if (!shown(el)) continue;
      // Words in a sentence are exempt, as inline links are (DESIGN 1.1 sizes).
      if (getComputedStyle(el).display === "inline") continue;
      const r = el.getBoundingClientRect();
      if (Math.min(r.width, r.height) < 43.5) small.push(`${el.tagName} ${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    const tiny: string[] = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n !== null; n = w.nextNode()) {
      const t = n.textContent?.trim() ?? "";
      const el = n.parentElement;
      if (t === "" || el === null || !shown(el)) continue;
      // What a scaled part draws is its size times its scale (the case band fits its width).
      let k = 1;
      for (let a: Element | null = el; a !== null; a = a.parentElement) {
        const m = getComputedStyle(a).transform.match(/^matrix\(([^,]+)/);
        if (m !== null) k *= Number(m[1]);
      }
      const px = parseFloat(getComputedStyle(el).fontSize) * k;
      if (px < 10.95) tiny.push(`${t.slice(0, 24)} ${px.toFixed(1)}`);
    }
    return { small, tiny };
  });
}

/**
 * Every part a tap reads (a tip's anchor) whose press, its tap pad counted (ui/TapPad.tsx), is under 44 on its smaller
 * side, in the page or in the part `within` names. One inside a part that acts is pressed as that part, and words in a
 * sentence are exempt (DESIGN 1.1 sizes).
 */
function smallReads(page: Page, within = "body"): Promise<string[]> {
  return page.evaluate((within) => {
    const small: string[] = [];
    for (const el of document.querySelectorAll(`:is(${within}) [data-tip]`)) {
      const r0 = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r0.width === 0 || r0.height === 0 || cs.visibility === "hidden" || r0.right <= 0 || r0.bottom <= 0 || r0.left >= innerWidth || r0.top >= innerHeight) continue;
      if (el.closest("[aria-hidden=true], [inert]") !== null || el.parentElement?.closest('button, [role="button"], a[href], [data-tip-acts="true"]') != null) continue;
      if (cs.display === "inline") continue;
      const pad = el.querySelector(":scope > [data-tap-pad]");
      const p = pad !== null && getComputedStyle(pad).display !== "none" ? pad.getBoundingClientRect() : r0;
      const w = Math.max(r0.right, p.right) - Math.min(r0.left, p.left);
      const h = Math.max(r0.bottom, p.bottom) - Math.min(r0.top, p.top);
      if (Math.min(w, h) < 43.5) small.push(`${el.getAttribute("data-tip")} ${Math.round(w)}x${Math.round(h)}`);
    }
    return small;
  }, within);
}

/** Every control the part `sel` holds that does not stand wholly in the window (one past its foot is cut off, unreached). */
function offWindow(page: Page, sel: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`:is(${sel}) :is(button, a[href], [role=button])`)) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${el.tagName} ${(el.textContent ?? "").trim().slice(0, 16)} ${Math.round(r.left)},${Math.round(r.top)}..${Math.round(r.right)},${Math.round(r.bottom)}`);
    }
    return out;
  }, sel);
}

/**
 * Every control a finger meets on the page, or in the part `within` names (a button, a link, a tab), whose middle lies
 * under another part, so a tap there presses that part instead, or that runs past the window.
 */
function coveredControls(page: Page, within = "body"): Promise<string[]> {
  return page.evaluate((within) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`:is(${within}) :is(button, a[href], [role=button], [data-control])`)) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width < 2 || r.height < 2 || cs.visibility === "hidden" || cs.pointerEvents === "none" || el.closest("[aria-hidden=true], [inert]") !== null) continue;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
      const name = `${el.tagName} ${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 24)}`;
      if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) out.push(`${name} runs past the window`);
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (at === null || at === el || el.contains(at) || at.contains(el) || at.closest("#yard-tip, [role=tooltip]") !== null) continue;
      if (at.closest("[data-tap-pad]")?.parentElement === el) continue;
      out.push(`${name} under ${at.tagName} ${at.closest("[data-tip]")?.getAttribute("data-tip") ?? at.getAttribute("data-region") ?? ""}`);
    }
    return out;
  }, within);
}

/**
 * Every part a tap or a hold reads (a tip's anchor) that a finger cannot meet: its middle past the window with no
 * scroller to bring it in, or under another part (a pin under a pin, a fact under a lead's words).
 */
function unreachedReads(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const scroller = (el: Element): Element | null => {
      for (let a = el.parentElement; a !== null && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (/(auto|scroll)/.test(s.overflowX + s.overflowY) && (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1)) return a;
      }
      return null;
    };
    for (const el of document.querySelectorAll("[data-tip]")) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width < 2 || r.height < 2 || cs.visibility === "hidden" || cs.pointerEvents === "none" || el.closest("[aria-hidden=true], [inert]") !== null) continue;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
      const name = `${el.getAttribute("data-tip")} ${Math.round(r.width)}x${Math.round(r.height)}`;
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const pane = scroller(el);
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) {
        if (pane === null) out.push(`${name} past the window`);
        continue;
      }
      // Scrolled out of its own list, above or below it, a finger brings it in.
      const p = pane?.getBoundingClientRect();
      if (p !== undefined && (x < p.left || x >= p.right || y < p.top || y >= p.bottom)) continue;
      const at = document.elementFromPoint(x, y);
      if (at === null || el.contains(at) || at.closest("#yard-tip, [role=tooltip]") !== null) continue;
      if (pane !== null && !at.contains(el)) continue;
      out.push(`${name} under ${at.tagName} ${at.closest("[data-tip]")?.getAttribute("data-tip") ?? at.getAttribute("data-region") ?? at.className}`);
    }
    return out;
  });
}

// Regression (unit hermark-phone, verify r1): the run's pages on a phone. The map left pins ring on ring (a pin under
// another, 19 of 32 facts out of reach); a district's lead words ran its facts past the window's foot; the case file's
// lead words ran under its facts and past the cards; the won page's TITLE ran 27 px past the foot.
test("the run's pages keep every control and every fact a finger can meet on the screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  // The calendar opened large is a sheet over the office whose shade takes a tap anywhere off it: its days are checked
  // for their size only.
  // Mend r1: two leads at the office window lay one over the other, at 750 by 340 a prop's arrival ran past the foot, and
  // a boss's three relics ran up over the bar.
  for (const [size, tags] of [
    ...[["screen:map"], ["screen:district"], ["screen:file"], ["screen:won"], ["screen:office", "last:fulton_street_at_dawn", "day:2"]].map((t) => [{ width: 844, height: 390 }, t] as const),
    [{ width: 750, height: 340 }, ["screen:office", "find", "act:3", "day:2"]] as const,
    [{ width: 750, height: 340 }, ["screen:relic", "choice:bossRelic"]] as const,
    // Last: the calendar stays open on the office until it is put back.
    [{ width: 844, height: 390 }, ["screen:calendar"]] as const,
    [{ width: 750, height: 340 }, ["screen:calendar"]] as const,
  ]) {
    await page.setViewportSize(size);
    const f = frame(tags);
    await page.evaluate(async (x) => {
      const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
      await y.loadSave(x.save);
      await y.place(x.tags);
      await y.settled();
    }, { save: f.save as unknown, tags: f.tags });
    await page.waitForTimeout(250);
    if (tags[0] !== "screen:calendar") {
      expect(await coveredControls(page), `${f.id}: controls`).toEqual([]);
      expect(await unreachedReads(page), `${f.id}: facts`).toEqual([]);
    }
    expect(await smallReads(page), `${f.id}: reads under a tap`).toEqual([]);
  }
  expect(real(errors)).toEqual([]);
});

// Regression (2026-12-22): with the last act's kit and five relics on a page's bar at 750 by 340, the Rules button pushed
// Menu wholly past the window (where `coveredControls` does not look), and the relics were drawn 4 px wide.
test("the last act's bar keeps Menu in the window and draws its relic whole, with a kit and five relics", async ({ page }) => {
  await page.setViewportSize({ width: 750, height: 340 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (h) => h.ready());
  await loadFrame(page, [frameObs(["screen:office"], (o) => o.run.kit !== undefined && o.run.relics.length >= 5).id]);
  await settle(page);
  const bar = page.locator("[data-region=run-bar]");
  await expect(bar.locator("[aria-label=Menu]")).toBeVisible();
  expect(await offWindow(page, "[data-region=run-bar]")).toEqual([]);
  expect(Math.min(...(await bar.locator("[data-relic-id]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width))))).toBeGreaterThanOrEqual(20);
});

// Regression (unit hermark-phone, mend r1): at 750 by 340 a card reward's faces drew their type tags at 10.6 px.
test("a card reward on a small phone draws no word under 11 px", async ({ page }) => {
  await page.setViewportSize({ width: 750, height: 340 });
  await open(page, null);
  const f = frame(["screen:reward", "choice:card"]);
  await page.evaluate(async (x) => {
    const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
    await y.loadSave(x.save);
    await y.place(x.tags);
    await y.settled();
  }, { save: f.save as unknown, tags: f.tags });
  await page.waitForTimeout(250);
  await expect(page.locator(".enc-type-tag").first()).toBeVisible();
  expect((await audit(page)).tiny, f.id).toEqual([]);
});

// Regression (unit hermark-phone, verify r2): the title's row of WIKI, SETTINGS and CREDITS ran past the window's foot
// at 750 by 340 and 800 by 360, and at 844 by 390 with CONTINUE or THE LAST RUN over the rest, cut off by the title's
// hidden overflow.
test("the title keeps every control in the window, with a run to continue and without", async ({ page, browserName }) => {
  // Twelve page loads, some 15 s apiece on a busy machine.
  test.setTimeout(480_000);
  const errors = watchErrors(page);
  const restart = async () => {
    await page.reload();
    await hooks(page, (h) => h.ready());
    await page.waitForTimeout(300);
  };
  await page.goto("index.html?hooks=1");
  await hooks(page, (h) => h.ready());
  const f = await finger(page, browserName);
  for (const kept of [null, ["turn-start"], ["screen:won"]] as const) {
    await page.evaluate(() => localStorage.clear());
    if (kept !== null) await loadFrame(page, kept, { save: true });
    for (const size of [{ width: 750, height: 340 }, { width: 800, height: 360 }, { width: 844, height: 390 }, { width: 932, height: 430 }]) {
      await page.setViewportSize(size);
      await restart();
      const at = `${kept?.join(" ") ?? "no save"} at ${size.width}x${size.height}`;
      await expect(page.locator("[data-region=title] [data-control=hard]")).toBeVisible();
      if (kept !== null) await expect(page.locator("[data-region=title] [data-control=continue]")).toHaveCount(1);
      expect(await offWindow(page, "[data-region=title]"), `the title, ${at}`).toEqual([]);
      expect(await coveredControls(page), `the title, ${at}`).toEqual([]);
    }
  }
  expect(real(errors)).toEqual([]);
});

test.describe("the fight on a phone", () => {
  // A test that loads several fights loads each afresh, some 10 s apiece on a busy machine.
  test.describe.configure({ timeout: 150_000 });

  // Regression (unit hermark-phone, 2026-12-19): a part drawn smaller by a transform to fit its room (the last fight's
  // crowded case band at 844 by 390, the cellar's row of arrival chips at 800 by 360) drew its tap pads smaller with
  // it, so its words were pressed in 40 and in 43.
  test("every part a tap reads is a tap's size, its pad counted, in a band and a row of chips drawn smaller to fit", async ({ page }) => {
    const at = [
      { size: { width: 844, height: 390 }, load: { ending: { hp: 30 } } },
      { size: { width: 800, height: 360 }, load: { reference: "v2-cellar" } },
      { size: { width: 844, height: 390 }, load: { reference: "v2-first-turn" } },
    ];
    for (const a of at) {
      await page.setViewportSize(a.size);
      const errors = await open(page, a.load);
      expect(await smallReads(page), `${JSON.stringify(a.load)} at ${a.size.width}x${a.size.height}`).toEqual([]);
      expect(real(errors)).toEqual([]);
    }
    // Regression (unit hermark-phone, mend r1): eight foes at 750 by 340 drew each plate 39 wide, its words under a tap.
    await page.setViewportSize({ width: 750, height: 340 });
    await open(page, null);
    const f = frame(["enemies:8", "turn-start"]);
    await page.evaluate(async (x) => {
      const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; settled(): Promise<void> } }).__yard;
      await y.loadSave(x);
      await y.settled();
    }, f.save as unknown);
    await settle(page);
    await expect(page.locator("[data-enemy-uid]")).not.toHaveCount(0);
    expect(await smallReads(page), `${f.id} at 750x340`).toEqual([]);
  });

  // Regression (unit hermark-phone, 2026-12-19, the frame times at ratio 3): the 3D street under the fight drew at the
  // desk's cap (1.6), not the phone's (1.5), while the 2D stage over it drew at the phone's (2).
  test("draws the fight's stages at the phone's caps on a screen of ratio 3", async ({ page }) => {
    await open(page, { reference: "v2-first-turn" });
    await hooks(page, (h) => h.settle());
    await page.waitForTimeout(300);
    const ratios = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLCanvasElement>("[data-region=backdrop] canvas")].map((c) => ({ street: c.dataset["cinema"] === "fight", k: c.clientWidth > 0 ? c.width / c.clientWidth : 0 })),
    );
    expect(ratios.length).toBe(2);
    for (const r of ratios) expect(r.k, r.street ? "the street" : "the stage").toBeCloseTo(r.street ? STAGE_CAPS.phone.three : STAGE_CAPS.phone.pixi, 2);
  });

  test("is laid out for the phone: tabs, END TURN under the right thumb, every press 44, no text under 11", async ({ page }) => {
    for (const size of [{ width: 844, height: 390 }, { width: 750, height: 340 }, { width: 932, height: 430 }]) {
      await page.setViewportSize(size);
      const errors = await open(page, { reference: "v2-first-turn" });
      await expect(page.locator("[data-region=app]")).toHaveAttribute("data-form", "phone");
      await expect(page.locator(".enc-phone-tab")).toHaveCount(await handSize(page));
      const end = await page.locator("[data-region=end-turn]").boundingBox();
      expect(end!.x + end!.width).toBeGreaterThan(size.width - 20);
      expect(end!.y + end!.height).toBeGreaterThan(size.height - 20);
      const a = await audit(page);
      expect(a.small, `presses under 44 at ${size.width}x${size.height}`).toEqual([]);
      expect(a.tiny, `text under 11 at ${size.width}x${size.height}`).toEqual([]);
      expect(real(errors)).toEqual([]);
    }
  });

  // Regression (the hosted phone build, 2026-12-20): a tap on END TURN focused it, and its focus opened the turn's
  // forecast over the start of the question; under that lay the row that holds the foes' marks.
  test("the question before an empty end of turn, in a first run's first fight, is read whole", async ({ page }) => {
    for (const size of [{ width: 844, height: 390 }, { width: 750, height: 340 }]) {
      await page.setViewportSize(size);
      const errors = await open(page, null);
      // As a run the player continues, with a new profile; the first fight's showing comes first (encounter/Demo.tsx).
      await loadFrame(page, [frameObs(["turn-start", "case:fulton_street_at_dawn"], (o) => o.run.day === 1).id], { save: true });
      await settle(page);
      await hooks(page, (y) => y.clock.freeze());
      await hooks(page, (y) => y.clock.advance(6400));
      const end = (await page.locator("[data-control=end-turn-arm][data-arms=ask]").boundingBox())!;
      // The browser's own tap, which focuses what it presses: finger.ts sends WebKit pointer events alone.
      await page.touchscreen.tap(end.x + end.width / 2, end.y + end.height / 2);
      const ask = page.locator("[data-end-turn-ask]");
      await expect(ask).toBeVisible();
      await page.waitForTimeout(100);
      const hidden = await ask.evaluate((el) => {
        const words = document.createRange();
        words.selectNodeContents(el);
        return [...words.getClientRects()].flatMap((r) =>
          [0.01, 0.25, 0.5, 0.75, 0.99].flatMap((k) => {
            const x = r.left + r.width * k;
            // A tap's pad is not drawn: what is drawn over the words hides them.
            const over = document.elementsFromPoint(x, r.top + r.height / 2).find((e) => !e.matches("[data-tap-pad]")) ?? null;
            return el.contains(over) ? [] : [`${Math.round(k * 100)}% along, under ${over?.closest("[data-region]")?.getAttribute("data-region") ?? "nothing"}`];
          }),
        );
      });
      expect(hidden, `the question's words out of sight at ${size.width}x${size.height}`).toEqual([]);
      expect(real(errors)).toEqual([]);
    }
  });

  test("a tap on a tab raises the card's whole face and plays nothing; a tap on its PLAY plays it", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    const n = await handSize(page);
    const jab = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
    await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`));
    await expect(page.locator(`[data-raised="${jab}"]`)).toBeVisible();
    // The whole face, its rules at 12 px or more.
    const rules = await page.locator(`[data-raised="${jab}"]`).evaluate((el) => Math.min(...[...el.querySelectorAll("p, [data-rules], div")].filter((e) => (e.textContent ?? "").includes("damage")).map((e) => parseFloat(getComputedStyle(e).fontSize))));
    expect(rules).toBeGreaterThanOrEqual(12);
    await settle(page);
    expect(await handSize(page), "raising never plays").toBe(n);
    const play = page.locator(`[data-card-controls="${jab}"] button[data-action-key]`).first();
    await expect(play).toBeVisible();
    await tap(f, await centre(page, `[data-card-controls="${jab}"] button[data-action-key]`));
    await settle(page);
    expect(await handSize(page), "the tap on PLAY played it").toBe(n - 1);
  });

  test("a tap on the raised card's tab, or its close mark, puts it back", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    await tap(f, await centre(page, ".enc-phone-tab"));
    await expect(page.locator("[data-raised]")).toHaveCount(1);
    await tap(f, await centre(page, "[data-control=put-back]"));
    await expect(page.locator("[data-raised]")).toHaveCount(0);
    await tap(f, await centre(page, ".enc-phone-tab"));
    await expect(page.locator("[data-raised]")).toHaveCount(1);
    await tap(f, await centre(page, ".enc-phone-tab"));
    await expect(page.locator("[data-raised]")).toHaveCount(0);
  });

  test("a hold on a tab reads the card and plays nothing", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    const n = await handSize(page);
    await hold(page, f, await centre(page, ".enc-phone-tab"), 800);
    const held = "[data-explain='1'][data-pinned]";
    await expect(page.locator(`${held} [data-explain-card]`)).toBeVisible();
    await settle(page);
    expect(await handSize(page)).toBe(n);
    // The whole explanation is on the screen, its close mark and its way to the wiki a tap's size.
    const box = await page.locator(held).boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(390);
    for (const sel of [`${held} [data-tip-close]`, `${held} [data-tip-wiki]`]) {
      const r = await page.locator(sel).boundingBox();
      expect(Math.min(r!.width, r!.height), sel).toBeGreaterThanOrEqual(44);
    }
    await tap(f, await centre(page, `${held} [data-tip-close]`));
    await expect(page.locator(held)).toHaveCount(0);
  });

  test("a finger's drag of a tab onto its enemy plays it", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    const n = await handSize(page);
    const y = page.evaluate.bind(page);
    const jab = await y(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
    const from = await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`);
    const to = await centre(page, "[data-enemy-uid]");
    await f.down(from);
    for (let i = 1; i <= 12; i++) await f.move({ x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 });
    await f.up();
    await settle(page);
    expect(await handSize(page)).toBe(n - 1);
  });

  // Regression (LN503; unit hermark-phone, verify r1): with a card raised, a tap on its enemy opened the enemy's panel
  // and the card stayed raised, so a card that takes a target did not play by a tap on the card, then a tap on the
  // enemy, which is what the guided cellar tells the player to do ("press the card and then the rat").
  test("a tap on a card, then a tap on its enemy, plays it on that enemy, with one enemy and with several", async ({ page, browserName }) => {
    for (const load of [{ reference: "v2-first-turn" }, { reference: "v2-cellar" }]) {
      await open(page, load);
      const f = await finger(page, browserName);
      const before = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen);
      const jab = before.hand.find((h) => h.name === "Jab")!.uid;
      const foe = before.enemies[before.enemies.length - 1]!.uid;
      await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`));
      await expect(page.locator(`[data-raised="${jab}"]`)).toBeVisible();
      await tap(f, await centre(page, `[data-enemy-uid="${foe}"]`));
      await settle(page);
      const after = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen);
      expect(after.hand.map((h) => h.uid), `${JSON.stringify(load)}: Jab played`).not.toContain(jab);
      const hp = (s: typeof after) => s.enemies.find((e) => e.uid === foe)?.hp ?? 0;
      expect(hp(after), `${JSON.stringify(load)}: on the enemy tapped`).toBeLessThan(hp(before));
      await expect(page.locator("[data-region=inspect]")).toHaveCount(0);
    }
  });

  // Regression (LN503; unit hermark-phone, verify r2): a card raised from the second tab or later stood its controls over
  // a lone foe's plate, so the tap on the plate pressed SPEND (Jab, Sweet Talk and Gumshoe; the guided cellar's "Play Jab
  // on Sewer Rat 3"); with five foes, the tap on the Mugger's plate opened the words of a status chip on it.
  test("a tap on any card that takes a foe, then on that foe's plate, plays it there, from every tab", async ({ page, browserName }) => {
    test.setTimeout(300_000);
    await open(page, null);
    const f = await finger(page, browserName);
    let tried = 0;
    for (const reference of ["v2-first-turn", "v2-sal", "v2-crowd5"]) {
      const load = () => page.evaluate(async (r) => {
        const h = (window as unknown as { __yard: Y }).__yard;
        await h.load({ reference: r });
        await h.settle();
      }, reference);
      await load();
      const cards = await page.evaluate(() => {
        const o = (window as unknown as { __yard: { observation(): { screen: { hand: readonly { uid: number; name: string }[] }; legal: readonly { action: { t: string; card?: number; target?: number | null } }[] } } }).__yard.observation();
        return o.screen.hand
          .map((h) => ({ uid: h.uid, name: h.name, targets: o.legal.filter((l) => l.action.t === "play" && l.action.card === h.uid).map((l) => l.action.target ?? null) }))
          .filter((c) => c.targets.length > 0 && c.targets.every((t) => t !== null));
      });
      for (const c of cards) {
        await load();
        const foe = c.targets[c.targets.length - 1]!;
        const n = await handSize(page);
        await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${c.uid}"]`));
        await expect(page.locator(`[data-raised="${c.uid}"]`), `${reference}: ${c.name} raised`).toBeVisible();
        await tap(f, await centre(page, `[data-enemy-uid="${foe}"]`));
        await settle(page);
        expect(await handSize(page), `${reference}: ${c.name}(${c.uid}) played on foe ${foe} by a tap on its plate`).toBe(n - 1);
        await expect(page.locator("[data-tip-open]"), `${reference}: ${c.name} opened no words`).toHaveCount(0);
        tried++;
      }
    }
    expect(tried).toBeGreaterThanOrEqual(6);
  });

  // Regression (unit hermark-phone, verify r1): a raised uncommon card's close mark lay under the card's rarity corner,
  // so a tap on it opened "Uncommon" and the card stayed raised.
  test("a tap on a raised uncommon card's close mark puts it back", async ({ page, browserName }) => {
    await open(page, { reference: "v2-boss" });
    const f = await finger(page, browserName);
    const knuckle = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Knuckle Up")!.uid);
    await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${knuckle}"]`));
    await expect(page.locator(`[data-raised="${knuckle}"] [data-rarity-mark=uncommon]`)).toHaveCount(1);
    await tap(f, await centre(page, "[data-control=put-back]"));
    await expect(page.locator("[data-raised]")).toHaveCount(0);
    await expect(page.locator("[data-tip-open]")).toHaveCount(0);
  });

  // Regression (unit hermark-phone, verify r1): the last case's band of four steps together, fitted to a phone's width,
  // drew its open steps' names at 6.4 to 9.5 px.
  test("a case band fitted to the phone draws no word under 11 px", async ({ page }) => {
    for (const size of [{ width: 844, height: 390 }, { width: 750, height: 340 }]) {
      await page.setViewportSize(size);
      await open(page, null);
      const f = frame(["rite:4", "beat:1", "turn-start"]);
      await page.evaluate(async (x) => {
        const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; settled(): Promise<void> } }).__yard;
        await y.loadSave(x);
        await y.settled();
      }, f.save as unknown);
      await settle(page);
      await expect(page.locator("[data-band] .enc-tile")).not.toHaveCount(0);
      expect((await audit(page)).tiny.filter((t) => !/^[0-9×]+ /.test(t)), `${f.id} at ${size.width}x${size.height}`).toEqual([]);
    }
  });

  // Regression (unit hermark-phone, verify r1): a waiting foe's intent chip reached its tap pad over the run bar's Deck
  // and Log, a foe's status chips lay over a hand tab and a spend slot, and the run bar ran 6 px past the window, so a
  // tap there opened words, or nothing, in place of the control.
  test("no control lies under another part at its middle, and none runs past the window", async ({ page }) => {
    for (const load of [{ reference: "v2-first-turn" }, { reference: "v2-elite" }, { reference: "v2-boss" }, { reference: "v2-cellar" }, { reference: "v2-crowd5" }, { reference: "v2-refused" }]) {
      await open(page, load);
      expect(await coveredControls(page), JSON.stringify(load)).toEqual([]);
    }
  });

  // Regression (unit hermark-phone, mend r1): five foes' rows of chips, drawn smaller to fit, drew a by-then mark's "4"
  // at 9 px and a hits' count "3×" at 10.9.
  test("a crowded row of chips keeps its small print at 11 px on the glass", async ({ page }) => {
    for (const size of [{ width: 844, height: 390 }, { width: 750, height: 340 }]) {
      await page.setViewportSize(size);
      await open(page, { reference: "v2-crowd5" });
      await expect(page.locator("[data-by-then]").first()).toBeVisible();
      expect((await audit(page)).tiny, `v2-crowd5 at ${size.width}x${size.height}`).toEqual([]);
    }
  });

  // Regression (unit hermark-phone, mend r1): in the last act the fight bar carries the kit's four slots; it ran 66 px
  // left of its room, its Relics over the case band's optional-step press. And a wave's row, kept right of the left
  // column, lay over the IN PLAY rail's MORE (the last act's coal cellar, a Habit in play).
  test("the last act's fight bar, kit and all, keeps clear of the case band", async ({ page }) => {
    const kit = frame(["act:3", "kit:3", "turn-start"]);
    // Four Habits in play fold the rail into MORE, beside the drain's own row.
    const cellar = { id: "the last act's coal cellar, its wave in", save: waveInBeside("case:rats_in_the_coal_cellar_act3", ["bad_temper", "the_long_con", "hard_boiled", "mean_streak"]) };
    for (const [size, f] of [
      [{ width: 844, height: 390 }, kit],
      [{ width: 750, height: 340 }, kit],
      [{ width: 750, height: 340 }, cellar],
    ] as const) {
      await page.setViewportSize(size);
      await open(page, null);
      await page.evaluate(async (x) => {
        const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; settled(): Promise<void> } }).__yard;
        await y.loadSave(x);
        await y.settled();
      }, f.save as unknown);
      await settle(page);
      await expect(page.locator('[data-region="run-bar"] [data-region="kit"]')).toHaveCount(1);
      const clear = await page.evaluate(() => {
        const bar = Math.min(...[...document.querySelectorAll('[data-region="run-bar"] > *')].map((e) => e.getBoundingClientRect().left));
        return bar - document.querySelector("[data-band]")!.getBoundingClientRect().right;
      });
      expect(clear, `${f.id} at ${size.width}x${size.height}`).toBeGreaterThanOrEqual(0);
      expect(await coveredControls(page), `${f.id} at ${size.width}x${size.height}`).toEqual([]);
      const overRail = await page.evaluate(() => {
        const rail = document.querySelector('[data-region="in-play"]')?.getBoundingClientRect();
        const lies = (r: DOMRect) => rail !== undefined && r.width > 0 && r.left < rail.right - 1 && r.right > rail.left + 1 && r.top < rail.bottom - 1 && r.bottom > rail.top + 1;
        return [...document.querySelectorAll("[data-scene-chips]")].filter((e) => lies(e.getBoundingClientRect())).length;
      });
      expect(overRail, `${f.id} at ${size.width}x${size.height}: rows over the IN PLAY rail`).toBe(0);
    }
    await expect(page.locator('[data-region="in-play"] button')).toHaveText(/^\+?\d+$/);
    await expect(page.locator("[data-scene-chips]")).not.toHaveCount(0);
  });

  // Regression (a player with a phone, 2026-12-24): in a case of six steps what he keeps lay over the last one's sign.
  test("a case of six steps shows each of them whole beside what he keeps", async ({ page }) => {
    test.setTimeout(180_000);
    // The last act's cases with its kit beside what he keeps, and two of the first act's.
    const relics = Object.keys(noir.content.relics).slice(0, 7);
    const six = ["the_midnight_incline", "pruitt_against_the_ashworth_trust", "the_ashworth_house_bell_candle_chant", "one_of_each", "the_night_exchange"].map((id) => {
      const s = firstTurnState(noir, id, { hard: true, relics });
      return [id, { ...s, run: { ...s.run, act: noir.content.cases[id as CaseId]!.act } }] as const;
    });
    for (const size of [{ width: 844, height: 390 }, { width: 750, height: 340 }]) {
      await page.setViewportSize(size);
      await open(page, null);
      for (const [id, state] of six) {
        await loadState(page, state);
        await settle(page);
        const over = await page.evaluate(() => {
          const bar = [...document.querySelectorAll(".fight-kept > *")].filter((e) => getComputedStyle(e).visibility === "visible").map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
          return [...document.querySelectorAll("[data-band] [data-step-key]")].filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width < 2 || r.left < 0 || bar.some((b) => b.left < r.right - 0.5 && b.right > r.left + 0.5 && b.top < r.bottom - 0.5 && b.bottom > r.top + 0.5);
          }).map((e) => e.getAttribute("data-step-key"));
        });
        expect(await page.locator("[data-band] [data-step-key]").count(), id).toBeGreaterThanOrEqual(6);
        expect(over, `${id} at ${size.width}x${size.height}`).toEqual([]);
      }
    }
  });

  test("a tap on an intent opens its words pinned with a close mark; the tap that closes them presses nothing", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    await tap(f, await centre(page, "[data-intent-of] [data-tip]"));
    await expect(page.locator("[data-tip-open]")).toBeVisible();
    await expect(page.locator("[data-tip-close]")).toBeVisible();
    const close = await page.locator("[data-tip-close]").boundingBox();
    expect(Math.min(close!.width, close!.height)).toBeGreaterThanOrEqual(44);
    // A tap on a tab while the words are open closes them, and raises nothing.
    await tap(f, await centre(page, ".enc-phone-tab"));
    await expect(page.locator("[data-tip-open]")).toHaveCount(0);
    await expect(page.locator("[data-raised]")).toHaveCount(0);
  });

  // Regression (unit hermark-phone, verify r2): a foe's panel drew its pattern's chips 41 by 37 with no tap pad, and its
  // WIKI link sat under the fold of a panel that showed no sign it scrolled.
  test("a foe's panel draws its pattern's chips a tap's size, and its WIKI in sight", async ({ page, browserName }) => {
    await open(page, { reference: "v2-boss" });
    const f = await finger(page, browserName);
    const foes = await page.locator("[data-enemy-uid]").evaluateAll((els) => els.map((e) => e.getAttribute("data-enemy-uid")!));
    expect(foes.length).toBeGreaterThanOrEqual(2);
    for (const uid of foes.slice(0, 2)) {
      await tap(f, await centre(page, `[data-enemy-uid="${uid}"]`));
      await expect(page.locator("[data-region=inspect]")).toBeVisible();
      expect(await smallReads(page, "[data-region=inspect]"), `foe ${uid}'s panel`).toEqual([]);
      const wiki = await page.locator("[data-region=inspect] [data-inspect-wiki]").evaluate((a) => {
        const r = a.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { reached: at !== null && (at === a || a.contains(at)), w: r.width, h: r.height };
      });
      expect(wiki, `foe ${uid}'s WIKI`).toEqual(expect.objectContaining({ reached: true }));
      expect(Math.min(wiki.w, wiki.h)).toBeGreaterThanOrEqual(44);
      // Read to its foot, the panel is left open: a tap on the next foe reads that one in it, its WIKI in sight (mend r2:
      // it opened as far down as the last one was read, its WIKI out of sight).
      await page.locator("[data-region=inspect]").evaluate((p) => (p.scrollTop = p.scrollHeight));
      // Its head stays in sight as it scrolls: the close mark is still the part a tap at its middle meets.
      const close = await page.locator("[data-region=inspect] button[aria-label=Close]").evaluate((b) => {
        const r = b.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return at !== null && (at === b || b.contains(at));
      });
      expect(close, `foe ${uid}'s panel read to its foot: its close mark`).toBe(true);
    }
    await tap(f, await centre(page, "[data-region=inspect] button[aria-label=Close]"));
    await expect(page.locator("[data-region=inspect]")).toHaveCount(0);
  });

  // Regression (unit hermark-phone, verify r2): at 750 by 340 the scry's tray stacked its cards up the panel, two of them
  // over DONE, so the tap on DONE took a tray card and the scry stayed open.
  test("the scry's tray keeps clear of DONE however many cards are sent to it", async ({ page, browserName }) => {
    await page.setViewportSize({ width: 750, height: 340 });
    await open(page, { example: "client-scry-owner", at: 1 });
    const f = await finger(page, browserName);
    // Regression (2026-12-21): the panel's line of what to do was cut there: "Drag to order: 1 i…".
    const cut = await page.locator("[data-choice-line]").evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]);
    expect(Math.max(...cut), "px of the scry's line cut").toBeLessThanOrEqual(1);
    const cards = await page.locator("[data-scry-card]").evaluateAll((els) => els.map((e) => e.getAttribute("data-scry-card")!));
    expect(cards.length).toBeGreaterThanOrEqual(2);
    for (const c of cards.slice(0, 2)) {
      await tap(f, await centre(page, `[data-scry-card="${c}"] [data-tip-acts=true]`));
      await page.waitForTimeout(150);
      await tap(f, await centre(page, "[data-scry-tray]"));
      await page.waitForTimeout(200);
    }
    await expect(page.locator("[data-scry-out]")).not.toHaveCount(0);
    // The panel is modal: the hand, the piles and END TURN lie under it until the scry is done, by design.
    expect(await coveredControls(page, "[data-region=scry-panel]")).toEqual([]);
    await tap(f, await centre(page, "[data-region=scry-panel] button[data-action-key]"));
    await settle(page);
    const pending = await page.evaluate(() => (window as unknown as { __yard: { observation(): { screen: { pending?: { choice: string } | null } } } }).__yard.observation().screen.pending?.choice ?? "none");
    expect(pending, "DONE closed the scry").not.toBe("scryPlace");
  });
});

// Regression (2026-12-21, looked at at 750 by 340): "−7 +5" ran over both edges of its day's tile on the run's end.
test("a day's tile on the run's end holds what the case cost and what its close healed", async ({ page }) => {
  await page.setViewportSize({ width: 750, height: 340 });
  await open(page, { ending: { hp: 30 } });
  const state = endingState(noir, 30);
  const blow = legalActions(noir, state).find((l) => {
    const r = step(noir, structuredClone(state), l.action);
    return r.ok && r.state.screen.screen === "over";
  });
  await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<void> } }).__yard.act(k), blow!.key);
  await settle(page);
  for (let i = 0; i < 12 && (await page.locator("[data-region=cutscene]").count()) > 0; i++) await page.keyboard.press("Escape").then(() => settle(page));
  await expect(page.locator(".day-case").first()).toBeVisible();
  const over = await page.locator(".day-case").first().evaluate((tile) => {
    // The figures a long fight leaves, on the page's own tile.
    const hp = tile.querySelector(".day-hp")!;
    while (hp.children.length < 2) hp.append(hp.children[0]!.cloneNode(true));
    [...hp.children].forEach((f, i) => (f.querySelector(".fact-n")!.textContent = i === 0 ? "−23" : "+5"));
    const r = tile.getBoundingClientRect();
    return [...hp.children].map((f) => f.getBoundingClientRect()).map((f) => Math.round(Math.max(r.left - f.left, f.right - r.right)));
  });
  expect(Math.max(...over), `px past the tile's edge: ${over.join(", ")}`).toBeLessThanOrEqual(0);
});

test("the phone turned upright asks to be turned back over the page, and the fight comes back as it was", async ({ page, browserName }) => {
  await open(page, { reference: "v2-first-turn" });
  const f = await finger(page, browserName);
  await tap(f, await centre(page, ".enc-phone-tab"));
  await expect(page.locator("[data-raised]")).toHaveCount(1);
  const raised = await page.locator("[data-raised]").getAttribute("data-raised");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-region=turn]")).toHaveText("Turn the phone.");
  // The page stays under the ask, mounted, the fight and the raised card in it.
  await expect(page.locator("[data-region=encounter]")).toHaveCount(1);
  await expect(page.locator("[data-region=app]")).toHaveAttribute("inert", "");
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator("[data-region=turn]")).toHaveCount(0);
  await expect(page.locator(`[data-raised="${raised}"]`)).toBeVisible();
});

// Regression (unit hermark-phone, verify r1, WebKit): a card held by a finger while the window turned upright with no
// orientationchange (a resize alone) was played on its release under the turn ask.
test("a card held while the phone turns upright springs back on its release, and plays nothing", async ({ page, browserName }) => {
  await open(page, { reference: "v2-first-turn" });
  const f = await finger(page, browserName);
  const n = await handSize(page);
  const jab = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
  const from = await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`);
  const to = await centre(page, "[data-enemy-uid]");
  await f.down(from);
  for (let i = 1; i <= 8; i++) await f.move({ x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  await f.up();
  await page.setViewportSize({ width: 844, height: 390 });
  await settle(page);
  expect(await handSize(page)).toBe(n);
});

test("the sound starts after the first tap, and stops while the page is hidden", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "WebKit's headless page has no sound to start");
  await open(page, null);
  const f = await finger(page, browserName);
  const state = () => page.evaluate(() => (window as unknown as { __yardAudio?: { state(): { context: string } } }).__yardAudio?.state().context ?? "none");
  await tap(f, await centre(page, "[data-control=settings]"));
  await expect.poll(state).toBe("running");
  const shown = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await shown(true);
  await expect.poll(state).toBe("suspended");
  await shown(false);
  await expect.poll(state).toBe("running");
});

test("the home screen's manifest and icons are served beside the page", async ({ page }) => {
  await open(page, null);
  const href = await page.locator("link[rel=manifest]").getAttribute("href");
  expect(href).not.toBeNull();
  const [manifest, type] = await page.evaluate(async (h) => {
    const res = await fetch(h);
    return [await res.json(), res.headers.get("content-type")] as const;
  }, href!);
  expect(type, "the manifest is served as one").toBe("application/manifest+json");
  expect(manifest.name).toBe("Harrow, 1931");
  expect(manifest.orientation).toBe("landscape");
  for (const icon of manifest.icons as { src: string }[]) {
    const r = await page.evaluate(async (src) => {
      const res = await fetch(src);
      return { ok: res.ok, type: res.headers.get("content-type") };
    }, icon.src);
    expect(r.ok).toBe(true);
    expect(r.type).toBe("image/png");
  }
  await expect(page.locator("link[rel=apple-touch-icon]")).toHaveCount(1);
});

/** The enemies (their plates and figures) that the shown card controls stand over. */
function controlsOverEnemy(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const c = document.querySelector("[data-card-controls]")?.getBoundingClientRect();
    if (c === undefined) return [];
    return [...document.querySelectorAll("[data-enemy-uid], [data-guide=target]")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return Math.min(r.right, c.right) - Math.max(r.left, c.left) > 0.5 && Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top) > 0.5;
      })
      .map((e) => e.getAttribute("data-enemy-uid") ?? "target");
  });
}

/**
 * One move of the lesson by taps alone, as its marks show it; false when nothing is marked. `direct` plays a card
 * that takes a foe by a tap on the card, then a tap on the marked foe, as the guide's words tell the player; otherwise
 * by its AIM.
 */
async function guidedMove(page: Page, f: Finger, direct: boolean): Promise<boolean> {
  const at = (sel: string): Promise<Point | null> => page.locator(sel).first().isVisible().then((v) => (v ? centre(page, sel) : null));
  const play = await at(".enc-phone-tab[data-guide=play]");
  if (play !== null) {
    await tap(f, play);
    // Regression (unit hermark-phone, verify r2): the raised face's Paired mark was pressed in 23 by 17.
    await expect(page.locator("[data-raised]")).toHaveCount(1);
    expect(await smallReads(page, "[data-raised]"), "the raised face's reads").toEqual([]);
    const marked = direct ? await at("[data-guide=target]") : null;
    const aim = await at("[data-card-controls] [data-aim]");
    if (marked !== null) {
      // Regression (LN503; unit hermark-phone, verify r2): "Play Jab on Sewer Rat 3", Jab raised from the third tab stood
      // its SPEND over the rat's plate, and the tap on the rat spent the card.
      const n = await handSize(page);
      await tap(f, marked);
      await settle(page);
      expect(await handSize(page), "the tap on the marked foe played the card").toBeLessThan(n);
    } else if (aim !== null) {
      await tap(f, aim);
      // Aimed, the card's controls stand over no enemy: a tap on the enemy plays the card. Regression: they stood beside
      // the raised face, over Sewer Rat 3's plate, and the tap that should have played Jab on it pressed SPEND.
      expect(await controlsOverEnemy(page)).toEqual([]);
      const target = await at("[data-guide=target]");
      if (target !== null) await tap(f, target);
    } else {
      const p = await at("[data-card-controls] button[data-action-key]");
      if (p !== null) await tap(f, p);
    }
    return true;
  }
  const spend = await at(".enc-phone-tab[data-guide=spend]");
  if (spend !== null) {
    await tap(f, spend);
    const s = await at("[data-card-controls] [data-spend-selected]");
    if (s !== null) await tap(f, s);
    return true;
  }
  const end = await at("[data-guide=end]");
  if (end !== null) {
    await tap(f, end);
    return true;
  }
  return false;
}

for (const direct of [false, true]) {
  test(`the lesson plays to its end by taps alone, ${direct ? "the card, then the marked foe" : "by AIM"}`, async ({ page, browserName }) => {
    test.setTimeout(480_000);
    const errors = await open(page, null);
    const f = await finger(page, browserName);
    await tap(f, await centre(page, "[data-control=tutorial]"));
    await settle(page);
    // Where nothing is marked a turn is ended as it stands, and AGAIN marks the way.
    const [note, solved] = [page.locator("[data-region=guide] [data-lesson]"), page.locator('[data-lesson="6"][data-right=true]')];
    for (let i = 0; i < 120; i++) {
      await settle(page);
      if ((await solved.count()) > 0) break;
      const right = await note.getAttribute("data-right");
      if (right !== null) await tap(f, await centre(page, `[data-control=lesson-${right === "true" ? "next" : "again"}]`));
      else if (!(await guidedMove(page, f, direct))) await tap(f, await centre(page, "[data-region=end-turn] button"));
    }
    await expect(solved).toBeVisible();
    expect(real(errors)).toEqual([]);
  });
}
