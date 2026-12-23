// What a fish does where it is let go, by a real mouse at 1728 by 934 on floors made for it: dragged down to the hand it
// rises at once, by a drag and by a press, and is cast again for less; let go on the seabed's second button it Acts at once, and one whose Act names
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
import { sel } from "../../../../packages/shell/src/page.ts";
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
/** Where a fish has come to rest: one still on its way to its berth is gone from where it was seen. */
const fishAt = async (id: number): Promise<At> => {
  for (let was: At = { x: -99, y: -99 }, i = 0; ; i++) {
    const at = await middle(`[data-control="follower:${id}"]`);
    if (i === 40 || Math.hypot(at.x - was.x, at.y - was.y) < 1) return at;
    was = at;
    await page.waitForTimeout(120);
  }
};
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

/** A follower by its card's key, and a card of the hand by its name. */
const idNamed = async (kind: string): Promise<number> => ((await seen()).screen as unknown as { mech: { fall: { followers: { id: number; kind: string }[] } } }).mech.fall.followers.find((f) => f.kind === kind)!.id;
const cardAt = async (name: string): Promise<At> => middle(sel.card(((await seen()).screen as unknown as { mech: { fall: { hand: { card: number; name: string }[] } } }).mech.fall.hand.find((h) => h.name === name)!.card));

const HAND = ["krill", "nip", "scraps", "wreckfish"];
const SCENES: Readonly<Record<string, () => Promise<void>>> = {
  rise: async () => {
    await open({ hunt: "a1-first-stragglers", floor: ["nautilus", "rockfish", "glass-shrimp"], hand: HAND, food: 2 });
    await see("rise-0-rest");
    await carry(await fishAt(100), await middle('[data-zone="hand"]'));
    await see("rise-1-held");
    await letGo();
    wants("a drag to the hand has it rise at once", (await floorOf()).includes("nautilus"), false);
    await see("rise-2-up");
    await press(await fishAt(102));
    const at = await middle('[data-region="rise-here"]');
    await page.mouse.move(at.x, at.y, { steps: 6 });
    await see("rise-3-picked");
    await press(at);
    wants("a press on it and a press on the hand does too", (await floorOf()).includes("glass_shrimp"), false);
    await carry(await fishAt(101), await middle('[data-zone="hand"]'));
    await letGo();
    wants("one with no Rise does not", (await floorOf()).includes("rockfish"), true);
    await see("rise-4-two");
    // Cast again, for less, it is new: over the hand it is told why it stays.
    await carry(await cardAt("Nautilus"), await middle('[data-drop="place:s"]'));
    await letGo();
    wants("its card is cast again", (await floorOf()).includes("nautilus"), true);
    await see("rise-5-again");
    await carry(await fishAt(await idNamed("nautilus")), await middle('[data-zone="hand"]'));
    await letGo();
    wants("a new one does not rise", (await floorOf()).includes("nautilus"), true);
    await see("rise-6-refused");
  },
  // Regression (the lead, by mouse, 2026-12-22): with six cards in the hand the coming card lay under the last of them, its new price covered.
  room: async () => {
    const more = [...HAND, "false-bottom", "follow-the-light", "undertow", "jet-away", "goatfish", "grouper", "moray", "comb-jelly"];
    for (const n of [1, 6, 8, 12]) {
      await open({ hunt: "a1-first-stragglers", floor: ["lanternfish", "rockfish"], hand: more.slice(0, n) });
      await carry(await fishAt(100), await middle('[data-zone="hand"]'));
      await page.waitForTimeout(400);
      const held = await page.locator('[data-region="rise-slot"]').boundingBox();
      const hand = await page.locator('[data-zone="hand"]').boundingBox();
      const cards = await page.locator('[data-hand-card]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().right));
      const covers = (x: number): boolean => x > held!.x + 1;
      wants(`with ${n} in the hand the coming card lies clear of them, inside it`, [cards.some(covers), held!.x + held!.width <= hand!.x + hand!.width + 1], [false, true]);
      await see(`room-${n}-held`);
      await letGo();
      const lies = await page.locator('[data-hand-card]').last().boundingBox();
      wants(`and lies there once she lets go`, Math.abs(lies!.x - held!.x) <= 1, true);
      await see(`room-${n}-up`);
    }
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
