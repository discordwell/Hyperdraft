// What a fish does where it is let go, by a real mouse at 1728 by 934 on floors made for it: dragged down to the hand it is
// told to rise, by a drag and by a press; let go on the seabed's second button it Acts at once, and one whose Act names
// something waits for a press on it; and the water as it stands on a full floor, against a hunter that eats and one that
// rises again. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/water.browser.ts [--url http://127.0.0.1:5301/] [--shots DIR] [--only rise] [--phone]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import type { PgObs, PgState } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" }, only: { type: "string", multiple: true }, phone: { type: "boolean", default: false } } });
type Win = { __yard: ShellHooks };
type At = { readonly x: number; readonly y: number };

const browser = await launch();
const page: Page = await (await browser.newContext({ viewport: o.phone ? { width: 844, height: 390 } : { width: 1728, height: 934 }, ...(o.phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.waitForTimeout(650);
  await page.screenshot({ path: join(o.shots, `${o.phone ? "phone-" : ""}${name}.jpg`), type: "jpeg", quality: 88 });
};
const wants = (name: string, got: unknown, want: unknown): void => (JSON.stringify(got) === JSON.stringify(want) ? console.log("ok", name) : fault(name, "got", JSON.stringify(got), "want", JSON.stringify(want)));

const open = async (given: Given): Promise<Water> => {
  const w = new Water(given);
  const save: PgState = { inner: w.state, draft: { orders: [], spend: [] }, spending: false };
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), save as unknown);
  await still(page);
  return w;
};
const seen = (): Promise<PgObs> => page.evaluate(() => (window as unknown as Win).__yard.observation()) as Promise<PgObs>;
const orderIn = async (id: number): Promise<string> => (await seen()).turn?.draft.orders.find((x) => x.follower === id)?.kind ?? "w";
const middle = async (sel: string): Promise<At> => {
  const b = await page.locator(sel).first().boundingBox();
  if (b === null) throw new Error(`${sel} is not on the page`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const fishAt = (id: number): Promise<At> => middle(`[data-control="follower:${id}"]`);
/** Takes hold at `a` and carries to `b`; the button stays down. */
const carry = async (a: At, b: At): Promise<void> => {
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 8 });
  await page.mouse.move(b.x, b.y, { steps: 8 });
};
const letGo = async (): Promise<void> => {
  await page.mouse.up();
  await still(page);
};
const press = async (p: At): Promise<void> => {
  await page.mouse.move(p.x, p.y, { steps: 4 });
  await page.mouse.down();
  await letGo();
};
const floorOf = async (): Promise<string[]> => ((await seen()).screen as unknown as { mech: { fall: { followers: { kind: string }[] } } }).mech.fall.followers.map((f) => f.kind);

const HAND = ["krill", "nip", "scraps", "wreckfish"];
const SCENES: Readonly<Record<string, () => Promise<void>>> = {
  rise: async () => {
    await open({ hunt: "a1-first-stragglers", floor: ["lanternfish", "rockfish", "glass-shrimp"], hand: HAND, food: 2 });
    await see("rise-0-rest");
    await carry(await fishAt(100), await middle('[data-zone="hand"]'));
    await see("rise-1-held");
    await letGo();
    wants("a drag to the hand tells it to rise", await orderIn(100), "r");
    await see("rise-2-told");
    await press(await fishAt(102));
    const at = await middle('[data-region="rise-here"]');
    await page.mouse.move(at.x, at.y, { steps: 6 });
    await see("rise-3-picked");
    await press(at);
    wants("a press on it and a press on the hand tells it to rise", await orderIn(102), "r");
    await carry(await fishAt(101), await middle('[data-zone="hand"]'));
    await letGo();
    wants("one that may not rise does not", await orderIn(101), "w");
    await see("rise-4-two");
    // Out of the hand's place again, and then the turn's end brings the other up.
    await carry(await fishAt(102), await middle('[data-drop="place:s"]'));
    await letGo();
    wants("it is taken out of there again", await orderIn(102), "s");
    await press(await middle('[data-control="end-turn"]'));
    await page.waitForTimeout(400);
    await still(page);
    wants("the one told to is back in her hand", (await floorOf()).includes("lanternfish"), false);
    await see("rise-5-next");
  },
  act: async () => {
    await open({ hunt: "a1-first-stragglers", floor: ["splitting-star", "sea-spider", "krill", "wreckfish"], hand: HAND, food: 3 });
    await carry(await fishAt(100), await middle('[data-drop="act"]'));
    await see("act-1-over");
    await letGo();
    wants("let go on the second button it Acts at once", (await seen()).screen.view, "encounter");
    await see("act-2-split");
    const before = await floorOf();
    await carry(await fishAt(101), await middle('[data-drop="act"]'));
    await letGo();
    await see("act-3-asks");
    wants("what it may name is ringed", await page.locator("[data-named]").count(), before.length - 1);
    const krill = await fishAt(102);
    await page.mouse.move(krill.x, krill.y, { steps: 6 });
    await see("act-4-points");
    await press(krill);
    wants("a press on one names it", (await floorOf()).includes("krill"), false);
    await see("act-5-done");
  },
  eats: async () => {
    await open({ hunt: "a1-biggest", floor: ["rockfish", "krill", "krill", "lanternfish"], hand: HAND, kin: ["kin-squid-1", "kin-squid-1"], food: 4 });
    for (let i = 0; i < 4; i++) {
      await see(`eats-turn${i}`);
      if (await page.locator("[data-after=eats]").count() > 0) {
        await carry(await fishAt(100), await middle('[data-drop="place:e"]'));
        await see(`eats-turn${i}-hers-first`);
        await letGo();
      }
      await press(await middle('[data-control="end-turn"]'));
      await page.waitForTimeout(500);
      await still(page);
    }
  },
  full: async () => {
    await open({ hunt: "boss-3", floor: ["wreckfish", "krill", "krill", "rockfish", "lanternfish", "sea-spider"], hand: ["krill", "nip", "scraps", "wreckfish", "spawning-run"], food: 6 });
    await see("full-0-rest");
    await carry(await fishAt(103), await middle('[data-drop="place:s"]'));
    await letGo();
    await carry(await fishAt(100), await middle('[data-drop="place:s"]'));
    await letGo();
    const guard = page.locator('[data-drop^="place:g>"]').last();
    const g = await guard.boundingBox();
    if (g !== null) await carry(await fishAt(101), { x: g.x + g.width / 2, y: g.y + g.height / 2 });
    await see("full-1-guards");
    await letGo();
    await see("full-2-set");
    for (const card of ["krill", "wreckfish", "spawning_run"]) {
      const uid = (await seen()).screen.view === "encounter" ? ((await seen()).screen as unknown as { hand: { uid: number; card: string }[] }).hand.find((h) => h.card === card)?.uid : undefined;
      if (uid === undefined) continue;
      await carry(await middle(`[data-zone="hand"] [data-card-uid="${uid}"]`), await middle('[data-drop="place:s"]'));
      await see(`full-3-holds-${card}`);
      const whole = page.locator('[data-drop="way:whole"]').first();
      const w = await whole.count() > 0 ? await whole.boundingBox() : null;
      if (w !== null) {
        // The smallest of the seven makes room.
        await page.mouse.move(w.x + w.width / 2, w.y + w.height / 2, { steps: 8 });
        await see(`full-4-room-${card}`);
      }
      await page.keyboard.press("Escape");
      await page.mouse.up();
      await still(page);
    }
  },
};

await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
for (const [name, run] of Object.entries(SCENES)) {
  if (o.only !== undefined && !o.only.includes(name)) continue;
  try {
    await run();
  } catch (e) {
    fault(name, (e as Error).message.split("\n").slice(0, 3).join(" "));
    await see(`${name}-fault`);
  }
}
console.log("said by the page", await page.evaluate(() => (window as unknown as Win).__yard.errors()));
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
