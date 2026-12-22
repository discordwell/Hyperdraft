// Plays a built toy with a real mouse, or a real finger on a phone, and takes pictures of it: for looking, not a gate.
// `const toy = await open("ink", "desk", "/tmp/shots")`, then `await toy.drag(toy.card("krill"), toy.water(346, 380))`.
// Time is held but while a hand moves or `run` is told to pass it, so a picture is the same whenever it is taken.

import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { finger } from "../../../../packages/shell/gfx/input/finger.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";

export type Point = { readonly x: number; readonly y: number };
type Spot = Point | (() => Promise<Point>);

export async function open(name: string, form: "desk" | "phone", out: string, size?: { readonly width: number; readonly height: number }) {
  mkdirSync(out, { recursive: true });
  const phone = form === "phone";
  const viewport = size ?? (phone ? { width: 844, height: 390 } : { width: 1728, height: 934 });
  const browser = await launch();
  const context = await browser.newContext(phone ? { viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("request", (r) => /^https?:/.test(r.url()) && errors.push(`asked for ${r.url()}`));
  await page.goto(`file://${resolve(import.meta.dirname, "..", name, "index.html")}`);
  await page.waitForSelector("[data-hand]");
  await page.evaluate(() => void (window.__toy!.hold = true));
  const touch = phone ? await finger(page, "chromium") : null;
  const r = boxOf({ w: viewport.width, h: viewport.height }, ["desk", "phone"]);
  if (!r.ok) throw new Error("no box");
  const { box } = r;

  // In tenths, the page drawn between them, as it is when it runs by itself.
  const run = (secs: number): Promise<void> =>
    page.evaluate(async (s) => {
      for (let left = s; left > 1e-6; left -= 0.1) {
        window.__toy!.step(Math.min(left, 0.1));
        await new Promise((done) => setTimeout(done));
      }
    }, secs);
  const at = async (s: Spot): Promise<Point> => (typeof s === "function" ? s() : s);
  let where: Point = { x: 0, y: 0 };
  const go = async (p: Point): Promise<void> => {
    where = p;
    await (touch === null ? page.mouse.move(p.x, p.y) : touch.move(p));
  };
  const toy = {
    page, errors, box, run,
    /** A picture now. */
    shot: async (file: string): Promise<void> => void (await page.screenshot({ path: join(out, `${file}.png`) })),
    /** A place on the water, in the stage's units, in the window's pixels. */
    water: (x: number, y: number): Spot => async () => {
      const b = (await page.locator("[data-region=water]").boundingBox())!;
      const w = 1728;
      const k = Math.min(b.width / box.scale / w, b.height / box.scale / 694) * box.scale;
      return { x: b.x + x * k, y: b.y + y * k };
    },
    /** The middle of what of a card is in sight. */
    card: (key: string, n = 0): Spot => async () => {
      const b = (await page.locator(`[data-hand="${key}"]`).nth(n).boundingBox())!;
      return { x: b.x + b.width / 2, y: phone ? Math.min(b.y + b.height / 2, viewport.height - 24) : b.y + b.height / 2 };
    },
    fish: (name: string, n = 0): Spot => async () => {
      const b = (await page.locator(`[data-fish="${name}"]`).nth(n).boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    },
    /** The nth kin still here, a little over its numbers. */
    kin: (n = 0): Spot => async () => {
      const b = (await page.locator('[data-plate^="e"]').nth(n).boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y - (phone ? 12 : 30) };
    },
    /** Takes hold of something. */
    take: async (s: Spot): Promise<void> => {
      where = await at(s);
      if (touch === null) {
        await page.mouse.move(where.x, where.y);
        await page.mouse.down();
      } else await touch.down(where);
      await run(0.05);
    },
    /** Moves what is held to a place, in steps, time passing. A finger is told where the card should be: it goes below it. */
    move: async (s: Spot, secs = 0.4): Promise<void> => {
      const from = where;
      const q = await at(s);
      const to = touch === null ? q : { x: q.x, y: q.y + 60 };
      const n = Math.max(2, Math.round(secs * 25));
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const e = u * u * (3 - 2 * u);
        await go({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
        await run(secs / n);
      }
    },
    drop: async (): Promise<void> => {
      await (touch === null ? page.mouse.up() : touch.up());
      await run(0.02);
    },
    drag: async (from: Spot, to: Spot, secs = 0.4): Promise<void> => {
      await toy.take(from);
      await toy.move(to, secs);
      await run(0.15);
      await toy.drop();
    },
    press: async (control: string): Promise<void> => {
      const b = (await page.locator(`[data-control="${control}"]`).boundingBox())!;
      const p = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      if (touch === null) await page.mouse.click(p.x, p.y);
      else {
        await touch.down(p);
        await touch.up();
      }
      await run(0.02);
    },
    /** What the page says: the lives, the food, the mana, the followers, the strike, the hand. */
    said: () => page.evaluate(() => {
      const all = (q: string) => [...document.querySelectorAll<HTMLElement>(q)];
      const life = (who: string) => { const e = document.querySelector<HTMLElement>(`[data-life=${who}]`)!; return `${e.dataset["now"]}>${e.dataset["after"]}`; };
      return {
        maren: life("maren"), hunter: life("hunter"), strike: all("[data-strike]").map((e) => [...e.querySelectorAll("span span")].map((x) => x.textContent).join(">")).join(), food: all("[data-food]")[0]?.dataset["food"], mana: all("[data-mana]")[0]?.dataset["mana"],
        plates: all("[data-plate]").map((e) => `${e.dataset["plate"]}:${e.textContent}${e.dataset["dies"] === undefined ? "" : "x"}`).join(" "), hand: all("[data-hand]").filter((e) => e.style.visibility !== "hidden").map((e) => e.dataset["hand"]).join(" "), undo: document.querySelector("[data-undo-word]")?.textContent ?? "", verdict: document.querySelector<HTMLElement>("[data-verdict]")?.dataset["verdict"] ?? "", resting: document.querySelector("[data-resting]") !== null,
      };
    }),
    close: (): Promise<void> => browser.close(),
  };
  await run(1.2);
  return toy;
}
export type Looking = Awaited<ReturnType<typeof open>>;
