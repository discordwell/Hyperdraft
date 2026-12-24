// How large the words stand: every kind of page is opened in a real browser at 1728 by 934, and every text a player reads
// is listed with its size on the glass, in px, the smallest first. Nothing there stands under 16 (2026-12-23). With --phone,
// held sideways at 844 by 390, it lists the same and faults on what is under 11. A card's words are read in a hand of 5, 7 and 8.
// With --said it lists instead what stands on each page in more than three words with nothing pointed at, the words of
// cards and keepsakes aside: there an icon with its number stands, or a word or two (the owner, 2026-12-23: "an icon with
// numbers is all you need"). It is a list to go down, not a fault: a story, a choice at an unknown stop, the lesson and a
// boss's line stay in words.
// Not text a player reads: what only a screen reader has, and what lies outside the window or under another page.
// On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/letters.browser.ts [--url http://127.0.0.1:5301/] [--phone] [--said] [--only shop] [--all] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { fresh, id, offered } from "../../test/helpers/run.ts";
import { Water } from "../../test/helpers/water.ts";
import type { PgState, Shape } from "../shape.tsx";
import { overLimit } from "./held.ts";
import { come, stood } from "./stood.ts";
import { wonAt } from "./won.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, only: { type: "string", multiple: true }, phone: { type: "boolean", default: false }, all: { type: "boolean", default: false }, said: { type: "boolean", default: false }, shots: { type: "string" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const [W, H, LEAST] = o.phone ? [844, 390, 11] : [1728, 934, 16];

const FLOOR = ["nautilus", "rockfish", "glass-shrimp"];
const HAND = ["krill", "nip", "wreckfish", "stir-the-silt", "moray", "cannonball", "reef-edge", "boxer-crab"];
const FIRST = FIGHTS.find((f) => f.tier === "normal" && f.act === 1)!.key;
const boss = (act: number): string => FIGHTS.find((f) => f.tier === "boss" && f.act === act)!.key;
const hunt = (n: number, more: object = {}): GameState => new Water({ hunt: "a1-first-stragglers", floor: FLOOR, hand: HAND.slice(0, n), food: 2, keepsakes: ["kettle", "torn-sail"], ...more }).state;
const press = (sel: string) => async (): Promise<void> => {
  await page.locator(sel).first().click({ timeout: 5000 });
};
const over = (sel: string, wait = 900) => async (): Promise<void> => {
  const b = await page.locator(sel).first().boundingBox({ timeout: 5000 });
  if (b === null) throw new Error(`nothing at ${sel}`);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 3, { steps: 4 });
  await page.waitForTimeout(wait);
};
/** What is shown only to who points at it. */
const POINTED = /pointed at/;
type Page = { readonly state: (() => GameState | PgState) | null; readonly then?: () => Promise<void> };
const inFight = (s: GameState): PgState => engine.pack!.enter!(s as never) as unknown as PgState;
const PAGES: Readonly<Record<string, Page>> = {
  title: { state: null },
  "new run": { state: null, then: async () => page.getByRole("button", { name: /new run/i }).first().click() },
  story: { state: null, then: async () => (await page.getByRole("button", { name: /new run/i }).first().click(), await page.waitForTimeout(700), await page.getByRole("button", { name: /^(start|begin)/i }).first().click()) },
  slope: { state: () => stood(1, STOP.fight) },
  "a stop pointed at": { state: () => stood(1, STOP.fight), then: over('[data-stop-been="next"]') },
  "hunt 5": { state: () => hunt(5) },
  "hunt 7": { state: () => hunt(7) },
  "hunt 8": { state: () => hunt(8) },
  "boss 1": { state: () => new Water({ hunt: boss(1), floor: FLOOR, hand: HAND.slice(0, 5) }).state },
  "boss 2": { state: () => new Water({ hunt: boss(2), floor: FLOOR, hand: HAND.slice(0, 5) }).state },
  "boss 3": { state: () => new Water({ hunt: boss(3), floor: FLOOR, hand: HAND.slice(0, 5) }).state },
  "spend step": { state: () => overLimit(engine, inFight(hunt(7))), then: press('[data-control="end-turn"]') },
  math: { state: () => hunt(5), then: press('[data-control="math"]') },
  look: { state: () => { const w = new Water({ hunt: "a1-first-stragglers", floor: FLOOR, hand: ["goatfish", ...HAND.slice(0, 5)], food: 2 }); w.cast("goatfish"); return w.state; } },
  "a card pointed at": { state: () => hunt(7), then: over("[data-hand-card]") },
  "the hunter pointed at": { state: () => hunt(5), then: over('[data-region="turns"]') },
  "the pool pointed at": { state: () => hunt(5), then: over('[data-value-of="manaNow"]') },
  "a pile": { state: () => hunt(5, { spent: ["krill", "nip"] }), then: press('[data-control^="pile-"]:not([disabled])') },
  reward: { state: () => wonAt(FIRST) },
  "a boss's reward": { state: () => wonAt(boss(1)) },
  shop: { state: () => come(STOP.shop) },
  den: { state: () => come(STOP.rest) },
  practise: { state: () => come(STOP.rest), then: press('[data-control="practise"], [data-choice="practise"], button:has-text("practise")') },
  treasure: { state: () => come(STOP.treasure) },
  "unknown 1": { state: () => stood(1, STOP.unknown) },
  "unknown 2": { state: () => stood(2, STOP.unknown) },
  "unknown 3": { state: () => stood(3, STOP.unknown) },
  "the cleaners' practise": { state: () => come(STOP.shop), then: press('[data-control="removal"]') },
  "a way's cards": { state: () => stood(3, STOP.unknown), then: press('[data-control="way"]:has-text("follower")') },
  gang: { state: () => stood(1, STOP.fight), then: press('[data-control="gang"], [data-zone="deck"] button') },
  rules: { state: () => stood(1, STOP.fight), then: press('[data-control="rules"]') },
  settings: { state: () => stood(1, STOP.fight), then: press('[data-control="settings"]') },
  "who stays home": { state: () => offered(fresh(game), ["lanternfish"]), then: async () => void (await page.evaluate((k) => (window as unknown as Win).__yard.act(k), `takeCard:${id("lanternfish")}`)) },
  "the last page": { state: () => { const s = stood(3, STOP.fight); return { ...s, screen: { screen: "over", result: "won" } } as unknown as GameState; } },
  "after a loss": { state: () => { const s = hunt(1); return { ...s, run: { ...s.run, hp: 0 }, screen: { screen: "over", result: "defeat" } } as unknown as GameState; } },
};

const browser = await launch();
const page = await (await browser.newContext(o.phone ? { viewport: { width: W, height: H }, hasTouch: true, isMobile: true } : { viewport: { width: W, height: H } })).newPage();
let faults = 0;
page.on("pageerror", (e) => console.log("PAGE ERROR", e.message.slice(0, 200)));

type Letter = { readonly px: number; readonly text: string; readonly at: string };
/** Every text on the page as it is seen: its size on the glass, its words, and what it stands in. */
const letters = (): Promise<readonly Letter[]> =>
  page.evaluate(() => {
    const out: { px: number; text: string; at: string }[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
      const text = (n.textContent ?? "").replace(/\s+/g, " ").trim();
      const el = n.parentElement;
      if (text === "" || !/[\p{L}\p{N}]/u.test(text) || el === null || el.closest("script, style, noscript, title, desc") !== null) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true } as never)) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      if (b.width < 2 || b.height < 2 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      let [seen, clear] = [true, 1];
      for (let e: Element | null = el; e !== null; e = e.parentElement) {
        const c = getComputedStyle(e);
        clear *= Number(c.opacity);
        const at = e.getBoundingClientRect();
        if (c.overflow !== "visible" && (at.width < 3 || at.height < 3 || x < at.left || x > at.right || y < at.top || y > at.bottom)) seen = false;
      }
      if (!seen || clear < 0.15) continue;
      // Under another page: what is met first at its middle shares no parent below the page's own root.
      const top = document.elementFromPoint(x, y);
      const sheet = top?.closest('[role="dialog"], [data-drawer], [data-wiki]');
      if (sheet != null && !sheet.contains(el) && el.closest('[role="tooltip"]') === null) continue;
      const css = getComputedStyle(el);
      let k = 1;
      if (el instanceof SVGElement) {
        const m = (el as unknown as SVGGraphicsElement).getScreenCTM?.();
        if (m != null) k = Math.hypot(m.a, m.b);
      } else {
        for (let e: HTMLElement | null = el; e !== null; e = e.parentElement) if (e.offsetWidth > 20) {
          // A long name is drawn narrower and as tall as any (hand.tsx `closer`).
          k = Math.max(e.getBoundingClientRect().width / e.offsetWidth, e.getBoundingClientRect().height / e.offsetHeight);
          break;
        }
      }
      // Small capitals are drawn as large as about seven tenths of their size.
      const small = css.fontVariantCaps.includes("small-caps") ? 0.7 : 1;
      const names: string[] = [];
      for (let e: Element | null = el; e !== null && names.length < 2; e = e.parentElement) for (const a of ["data-words", "data-value-of", "data-region", "data-control", "data-zone", "data-card", "data-explain", "data-page"]) if (e.hasAttribute(a) && names.length < 2) names.push(`${a.slice(5)}=${e.getAttribute(a)!.slice(0, 24)}`);
      out.push({ px: Math.round(Number.parseFloat(css.fontSize) * k * small * 10) / 10, text: text.slice(0, 60), at: names.join(" in ") });
    }
    return out;
  });

/** Every line on the page of more than three words, by the block it stands in. */
const lines = (): Promise<readonly { text: string; at: string }[]> =>
  page.evaluate(() => {
    const out = new Map<Element, string>();
    for (const el of document.body.querySelectorAll("*")) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent ?? "")) || el.closest("script, style, noscript, title, desc, [data-card], [data-hand-card], [data-words=\"kept\"]") !== null) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true } as never)) continue;
      let block: Element = el;
      while (block.parentElement !== null && getComputedStyle(block).display === "inline") block = block.parentElement;
      const b = block.getBoundingClientRect();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      if (b.width < 3 || b.height < 3 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      let clear = 1;
      for (let e: Element | null = el; e !== null; e = e.parentElement) {
        const [c, at] = [getComputedStyle(e), e.getBoundingClientRect()];
        clear *= c.overflow !== "visible" && (at.width < 3 || at.height < 3 || x < at.left || x > at.right || y < at.top || y > at.bottom) ? 0 : Number(c.opacity);
      }
      const sheet = document.elementFromPoint(x, y)?.closest('[role="dialog"], [data-drawer], [data-wiki]');
      if (clear < 0.15 || (sheet != null && !sheet.contains(el))) continue;
      out.set(block, (block as HTMLElement).innerText.replace(/\s+/g, " ").trim());
    }
    return [...out].filter(([, t]) => (t.match(/\p{L}[\p{L}'’]*/gu) ?? []).length > 3).map(([el, text]) => {
      const names: string[] = [];
      for (let e: Element | null = el; e !== null && names.length < 3; e = e.parentElement) for (const { name, value } of e.attributes) if (/^data-(?!art|status)/.test(name) && names.length < 3) names.push(`${name.slice(5)}=${value.slice(0, 24)}`);
      return { text, at: names.join(" in ") };
    });
  });

for (const [name, p] of Object.entries(PAGES)) {
  if (o.only !== undefined && !o.only.includes(name)) continue;
  if (o.said && POINTED.test(name)) continue;
  try {
    await page.goto(`${o.url}?hooks=1&motion=off&nowebgl`);
    await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    if (p.state !== null) {
      const s = p.state();
      await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), ("inner" in s ? s : engine.pack!.enter!(s as never)) as unknown);
    }
    await still(page, 60_000).catch(() => undefined);
    await page.waitForTimeout(500);
    if (p.then !== undefined) await p.then();
    await page.waitForTimeout(900);
  } catch (e) {
    faults++;
    console.log(`FAULT ${name} could not be opened: ${String(e).slice(0, 200)}`);
    continue;
  }
  if (o.shots !== undefined) {
    mkdirSync(o.shots, { recursive: true });
    await page.screenshot({ path: join(o.shots, `${o.phone ? "phone-" : ""}${name.replace(/[^a-z0-9]+/gi, "-")}.jpg`), type: "jpeg", quality: 84 });
  }
  if (o.said) {
    const stand = await lines();
    console.log(`\n${name}: ${stand.length}`);
    for (const l of stand) console.log(`  ${l.text}   [${l.at}]`);
    continue;
  }
  const all = [...new Map((await letters()).map((l) => [`${l.px}|${l.text}`, l])).values()].sort((a, b) => a.px - b.px);
  const under = all.filter((l) => l.px < LEAST - 0.05);
  faults += under.length;
  console.log(`\n${name}: ${all.length} texts, ${under.length} under ${LEAST}`);
  for (const l of o.all ? all : under) console.log(`  ${String(l.px).padStart(5)}  ${l.text}   [${l.at}]`);
}
await browser.close();
if (!o.said) console.log(faults === 0 ? "every word is large enough" : `\n${faults} to look at`);
process.exit(faults === 0 ? 0 : 1);
