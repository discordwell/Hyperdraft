// The cards of a hand move where the page only says where they stand (src/ui/hand/moves.ts): in both browsers, on a small
// page of its own whose hand is marked as a game's is and drawn anew as React does it, a style at a time. Each move is
// read at a time of its own, not of the machine's.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

const ENTRY = join(import.meta.dirname, "../../src/ui/hand/moves.ts");

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: ENTRY, formats: ["iife"], name: "Moves" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

/** Cards 120 by 170, a hand 900 wide at half its size on the window, so a move is told in the hand's own px. */
const HTML = `<!doctype html><style>
  body { margin: 0; height: 600px } #app { position: absolute; left: 40px; top: 60px; width: 1000px; height: 900px; transform: scale(.5); transform-origin: 0 0 }
  [data-zone="hand"] { position: absolute; left: 50px; top: 400px; width: 900px; height: 200px }
  .place { position: absolute; width: 120px; height: 170px } .face { position: absolute; inset: 0; background: #ccc }
</style><div id="app"><div data-zone="hand"></div></div>`;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Hand = {
  /** Draws the hand: these cards from left to right, each with what more its place says. */
  draw(uids: readonly number[], more?: (uid: number, i: number) => Record<string, string>): void;
  /** Draws the card large, or nothing large. */
  large(uid: number | null, at?: Record<string, string>): void;
  /** Where each card's face and each card shown large is seen, `ms` after what was drawn last. */
  seen(ms: number): Promise<Record<string, Box>>;
};
type Win = { hand: Hand; moves: { glide: number; grows: number; back: number; turns: number; way: number } | null; Moves: typeof import("../../src/ui/hand/moves.ts") };

async function open(page: Page, step = 130): Promise<void> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code}\nwindow.Moves = Moves;` });
  await page.evaluate((step) => {
    const w = window as unknown as Win;
    w.moves = { glide: 180, grows: 100, back: 80, turns: 120, way: 1 };
    const app = document.getElementById("app")!;
    const zone = app.querySelector<HTMLElement>('[data-zone="hand"]')!;
    w.Moves.watchHand(document.body, { moves: () => w.moves, away: () => false });
    const px = (n: number) => `${n}px`;
    const boxed = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      const z = zone.getBoundingClientRect();
      const round = (n: number) => Math.round(n * 10) / 10;
      return { x: round((r.left - z.left) * 2), y: round((r.top - z.top) * 2), w: round(r.width * 2), h: round(r.height * 2) };
    };
    w.hand = {
      draw: (uids, more) => {
        for (const el of [...zone.querySelectorAll<HTMLElement>(".place")]) if (!uids.includes(Number(el.dataset["n"]))) el.remove();
        uids.forEach((uid, i) => {
          let el = zone.querySelector<HTMLElement>(`[data-n="${uid}"]`);
          if (el === null) {
            zone.insertAdjacentHTML("beforeend", `<div class="place" data-n="${uid}"><button class="face"><span data-card-uid="${uid}" data-card-zone="hand"></span></button></div>`);
            el = zone.lastElementChild as HTMLElement;
          }
          Object.assign(el.style, { left: px(450 - (uids.length * step) / 2 + i * step), top: "20px", zIndex: String(i), ...more?.(uid, i) });
        });
      },
      large: (uid, at) => {
        document.querySelector("[data-peek]")?.remove();
        if (uid === null) return;
        app.insertAdjacentHTML("beforeend", `<div data-peek="" data-peek-of="${uid}" style="position: absolute; pointer-events: none"></div>`);
        Object.assign((app.lastElementChild as HTMLElement).style, at);
      },
      seen: async (ms) => {
        await Promise.resolve();
        for (const a of document.getAnimations()) (a.pause(), (a.currentTime = ms));
        const out: Record<string, Box> = {};
        for (const el of zone.querySelectorAll<HTMLElement>(".place")) out[el.dataset["n"]!] = boxed(el.firstElementChild!);
        for (const el of document.querySelectorAll('[data-peek], [data-fx="peek"]')) out[el.hasAttribute("data-peek") ? "large" : "back"] = boxed(el);
        return out;
      },
    };
  }, step);
}

/** The page at rest: every move over, and its cards looked at where they stand. */
const rest = (page: Page) =>
  page.evaluate(async () => {
    for (const a of document.getAnimations()) a.finish();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });

const near = (a: Box | undefined, b: Partial<Box>, by = 1): void => {
  expect(a).toBeDefined();
  for (const k of Object.keys(b) as (keyof Box)[]) expect(Math.abs(a![k] - b[k]!), `${k}: ${a![k]}, not ${b[k]}`).toBeLessThanOrEqual(by);
};

test("the cards that stay glide to their new places", async ({ page }) => {
  await open(page);
  await page.evaluate(() => (window as unknown as Win).hand.draw([1, 2, 3, 4, 5]));
  await rest(page);
  const at = (ms: number) =>
    page.evaluate(async (ms) => {
      const { hand } = window as unknown as Win;
      if (document.querySelector('[data-n="3"]') !== null) hand.draw([1, 2, 4, 5]);
      return hand.seen(ms);
    }, ms);
  // Five stood 125 to 645, the four stand 190 to 580: at first where they were seen, then on their way, then there.
  const first = await at(0);
  near(first["1"], { x: 125, y: 20, w: 120 });
  near(first["5"], { x: 645, y: 20 });
  const mid = await at(60);
  expect(mid["1"]!.x).toBeGreaterThan(140);
  expect(mid["1"]!.x).toBeLessThan(188);
  expect(mid["5"]!.x).toBeLessThan(630);
  const last = await at(180);
  near(last["1"], { x: 190 });
  near(last["5"], { x: 580 });
});

test("a card played while the hand still moves turns it from where it is seen", async ({ page }) => {
  await open(page);
  const got = await page.evaluate(async () => {
    const { hand } = window as unknown as Win;
    hand.draw([1, 2, 3, 4, 5]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    hand.draw([1, 2, 4, 5]);
    const half = await hand.seen(50);
    // Painted there, then the next card goes.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    hand.draw([1, 2, 5]);
    return { half, turned: await hand.seen(0), there: await hand.seen(180) };
  });
  near(got.turned["1"], { x: got.half["1"]!.x });
  near(got.there["1"], { x: 255 });
});

test("a card shown large grows out of its place and goes back into it, and those beside it go aside, each still seen whole", async ({ page }) => {
  await open(page);
  await page.evaluate(() => (window as unknown as Win).hand.draw([1, 2, 3, 4, 5]));
  await rest(page);
  const LARGE = { left: "390px", top: "310px", width: "180px", height: "255px" };
  const at = (ms: number) =>
    page.evaluate(
      async ([ms, LARGE]) => {
        const { hand } = window as unknown as Win;
        if (document.querySelector("[data-peek]") === null) hand.large(3, LARGE);
        return hand.seen(ms);
      },
      [ms, LARGE] as const,
    );
  // Card 3 stands 385 to 505 in the hand.
  const first = await at(0);
  near(first["large"], { x: 385, y: 20, w: 120, h: 170 });
  near(first["2"], { x: 255 });
  const last = await at(100);
  near(last["large"], { x: 340, y: -90, w: 180, h: 255 });
  // It stands from 340 to 520 across the hand, and every other card is seen whole beside it, 4 px from the next.
  near(last["2"], { x: 340 - 124 }, 2);
  near(last["1"], { x: 340 - 248 }, 2);
  near(last["4"], { x: 520 + 4 }, 2);
  near(last["5"], { x: 520 + 128 }, 2);
  // The pointer still finds each card where it stood.
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('[data-n="2"]')!.offsetLeft)).toBe(255);
  await rest(page);
  const back = (ms: number) =>
    page.evaluate(async (ms) => {
      const { hand } = window as unknown as Win;
      if (document.querySelector("[data-peek]") !== null) hand.large(null);
      return hand.seen(ms);
    }, ms);
  const goes = await back(0);
  near(goes["back"], { x: 340, y: -90, w: 180, h: 255 });
  near(goes["2"], { x: 216 }, 2);
  expect(await page.evaluate(() => document.querySelectorAll("[data-peek], [data-peek-of]").length)).toBe(0);
  const gone = await back(79);
  near(gone["back"], { x: 385, y: 20, w: 120, h: 170 }, 2);
  near(gone["2"], { x: 255 });
  await rest(page);
  expect(await page.evaluate(() => document.querySelectorAll('[data-fx="peek"]').length)).toBe(0);
});

test("a card that stands out of its row by a rule of the page keeps that while it stands aside and as it comes back", async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: '[data-n="2"] > .face { translate: 0 -8px }' });
  await page.evaluate(() => (window as unknown as Win).hand.draw([1, 2, 3, 4, 5]));
  await rest(page);
  const seen = (large: boolean, ms: number) =>
    page.evaluate(
      async ([large, ms]) => {
        const { hand } = window as unknown as Win;
        if (large !== (document.querySelector("[data-peek]") !== null)) hand.large(large ? 3 : null, { left: "390px", top: "310px", width: "180px", height: "255px" });
        return (await hand.seen(ms))["2"];
      },
      [large, ms] as const,
    );
  near(await seen(true, 50), { y: 12 });
  near(await seen(true, 100), { x: 216, y: 12 }, 2);
  await rest(page);
  near(await seen(false, 0), { x: 216, y: 12 }, 2);
  near(await seen(false, 79), { x: 255, y: 12 });
});

test("in a hand whose faces go aside by its own doing, a card grows from where its face is seen and goes back to where that goes", async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: "[data-aside] { transition: translate 100ms linear }" });
  await page.evaluate(() => {
    const zone = document.querySelector<HTMLElement>('[data-zone="hand"]')!;
    zone.dataset["goesAside"] = "read";
    (window as unknown as Win).hand.draw([1, 2, 3, 4, 5]);
    for (const face of zone.querySelectorAll<HTMLElement>(".face")) face.dataset["aside"] = "";
  });
  await rest(page);
  const LARGE = { top: "310px", width: "180px", height: "255px" };
  /** Draws card `uid` large at `left`, each face as far aside as `by` says, and reads the page `ms` later. */
  const show = (uid: number, left: string, by: readonly number[], ms: number) =>
    page.evaluate(
      async ([uid, at, by, ms]) => {
        const { hand } = window as unknown as Win;
        if (document.querySelector("[data-peek]")?.getAttribute("data-peek-of") !== String(uid)) {
          hand.large(uid, at);
          document.querySelectorAll<HTMLElement>("[data-aside]").forEach((face, i) => (face.style.translate = `${by[i]}px 0px`));
        }
        return hand.seen(ms);
      },
      [uid, { ...LARGE, left }, by, ms] as const,
    );
  near((await show(3, "390px", [-33, -39, 0, 9, 3], 0))["large"], { x: 385, y: 20, w: 120 });
  // The page's own way, and none of the shell's on top of it.
  near((await show(3, "390px", [-33, -39, 0, 9, 3], 100))["2"], { x: 255 - 39 });
  await rest(page);
  const next = await show(4, "520px", [-33, -39, -39, 0, 9], 0);
  near(next["large"], { x: 515 + 9, y: 20, w: 120, h: 170 });
  near(next["back"], { x: 340, y: -90, w: 180, h: 255 });
  near((await show(4, "520px", [-33, -39, -39, 0, 9], 79))["back"], { x: 385 - 39, y: 20, w: 120, h: 170 }, 2);
});

test("a fanned card that stands up and grows in its own place turns and grows from how it was seen", async ({ page }) => {
  await open(page, 60);
  const fan = (up: number | null) =>
    page.evaluate((up) => {
      const { hand } = window as unknown as Win;
      hand.draw([1, 2, 3, 4, 5], (uid, i) => ({ transformOrigin: "50% 100%", transform: uid === up ? "scale(1)" : `rotate(${(i - 2) * 4}deg) scale(.75)` }));
    }, up);
  await fan(null);
  await rest(page);
  const before = await page.evaluate(() => (window as unknown as Win).hand.seen(0));
  // The mouse stands on the strip card 5 leaves of card 4, which is drawn upright and whole for it.
  await page.mouse.move(40 + (50 + 505) / 2, 60 + (400 + 130) / 2);
  expect(await page.evaluate(() => document.querySelector('[data-n="4"]')!.matches(":hover"))).toBe(true);
  await fan(4);
  const [first, last] = [await page.evaluate(() => (window as unknown as Win).hand.seen(0)), await page.evaluate(() => (window as unknown as Win).hand.seen(100))];
  near(first["4"], before["4"]!, 1.5);
  near(last["4"], { x: 480, y: 20, w: 120, h: 170 });
  // The one over it stands aside, the pointer's card does not.
  expect(last["5"]!.x).toBeGreaterThan(before["5"]!.x + 10);
});

// Regression (a judge's film, 2026-12-24): as others were drawn, the whole cards of a hand were narrow ones without a word
// from one frame to the next.
test("a card that loses its words as the row closes up has its new face come down over the old one, and neither is clear", async ({ page }) => {
  await open(page);
  const made = (still: boolean) =>
    page.evaluate(async (still) => {
      const w = window as unknown as Win;
      w.moves = still ? null : { glide: 180, grows: 100, back: 80, turns: 120, way: 1 };
      const painted = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const zone = document.querySelector<HTMLElement>('[data-zone="hand"]')!;
      const face = (uid: number, words: string | null) => {
        const el = document.createElement("div");
        Object.assign(el.dataset, { cardUid: String(uid), cardZone: "hand", ...(words === null ? { cardSpine: "" } : {}) });
        el.style.cssText = "position: relative; height: 100%; background: #eee";
        el.textContent = words ?? "a name";
        return el;
      };
      zone.replaceChildren();
      for (const uid of [1, 2]) {
        const place = Object.assign(document.createElement("div"), { className: "place" });
        Object.assign(place.dataset, { handCard: String(uid) });
        place.style.left = `${uid * 130}px`;
        place.append(face(uid, "It says what it does."));
        zone.append(place);
      }
      await painted();
      const place = zone.querySelector<HTMLElement>('[data-hand-card="1"]')!;
      // As React does it: the old face off, the new one in its place.
      place.firstElementChild!.remove();
      place.append(face(1, null));
      await Promise.resolve();
      const read = (ms: number) => {
        for (const a of document.getAnimations()) (a.pause(), (a.currentTime = ms));
        const now = place.querySelector<HTMLElement>("[data-card-spine]")!;
        return { faces: [...place.children].map((el) => el.textContent), marked: place.querySelectorAll("[data-card-uid]").length, clip: getComputedStyle(now).clipPath, seen: [...place.children].every((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) };
      };
      const [first, half] = [read(0), read(60)];
      for (const a of document.getAnimations()) a.finish();
      await painted();
      return { first, half, last: read(120), other: zone.querySelector('[data-hand-card="2"]')!.childElementCount };
    }, still);
  const { first, half, last, other } = await made(false);
  expect(first).toMatchObject({ faces: ["It says what it does.", "a name"], marked: 1, seen: true });
  expect(first.clip).toMatch(/ 100%/);
  expect(half.clip).toMatch(/ (calc\()?(50%|38%)/);
  expect([last.faces, last.clip, other]).toEqual([["a name"], "none", 1]);
  expect((await made(true)).first).toMatchObject({ faces: ["a name"], clip: "none" });
});

test("what already moves by itself, a hand given another size, and a player who wants no motion are left alone", async ({ page }) => {
  await open(page);
  const made = (act: string) =>
    page.evaluate(async (act) => {
      const w = window as unknown as Win;
      w.moves = { glide: 180, grows: 100, back: 80, turns: 120, way: 1 };
      const zone = document.querySelector<HTMLElement>('[data-zone="hand"]')!;
      const own = act === "itself" ? { transition: "left .16s linear" } : { transition: "none" };
      zone.style.width = "900px";
      w.hand.draw([1, 2, 3], () => own);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const a of document.getAnimations()) a.finish();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (act === "size") zone.style.width = "800px";
      if (act === "still") w.moves = null;
      w.hand.draw([1, 2], () => own);
      await Promise.resolve();
      return document.getAnimations().filter((a) => !(a instanceof CSSTransition)).length;
    }, act);
  expect(await made("moves")).toBe(2);
  expect(await made("itself")).toBe(0);
  expect(await made("size")).toBe(0);
  expect(await made("still")).toBe(0);
});
