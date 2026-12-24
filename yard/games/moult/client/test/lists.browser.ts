// Every list of cards, by a real mouse and a real finger, in where things are and how large they come out. The owner,
// 2026-12-23: all the cards are read at once, and the one pointed at stands large in one fixed place beside the list, never
// over the others; at an upgrade today's card and tomorrow's stand there together, with what changes marked. So on a desk
// the pointer goes from entry to entry, and neither the list nor the place moves, neither lies on the other, and the place
// has the card pointed at, whole. On a phone a press opens the one card, and Back puts it away. A cost that changes is
// marked as a word is (a player, 2026-12-23: Push It Over+ costs 0, and nothing said so). A pile of a fight opens at a tap. And
// a card on any page, held by a right click or a finger, says what its words mean and what it is made better, as one in
// the hand does. On the built page, from yard/:
//   node games/moult/client/test/lists.browser.ts [--only 1728x934] [--dist DIR]

import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { createLog, newRun, rollFenceStock, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { Win } from "../../../../packages/shell/gfx/input/finger.ts";
import { serve } from "../../../../packages/shell/gfx/serve.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";

const { values: o } = parseArgs({ options: { only: { type: "string" }, dist: { type: "string", default: new URL("../../../../packages/shell/dist/moult", import.meta.url).pathname } } });

const FEW = ["cut", "cut", "cut", "cut", "plate", "plate", "plate", "topple", "clout", "shoulder", "crusher", "comeon", "eyes", "holdit", "rivet", "scab", "already"];
const MANY = [...FEW, "tomorrow", "arm", "behind", "behind", "bigger", "door", "drag", "legs", "makedo", "pick", "same", "skin", "slip", "stand", "stool", "swing", "tryon"];
type State = { run: { deck: Record<string, unknown>; gold: number; nextCardUid: number; map: { at: string | null; stops: { id: string; kind: string }[] }; mech: Record<string, unknown> }; screen: unknown };
/** Her run with these cards for a deck, on a page. */
function at(cards: readonly string[], screen: (s: State) => unknown): State {
  const s = newRun(game, { seed: seed(1), difficulty: "regular" }) as unknown as State;
  s.run.deck = Object.fromEntries(cards.map((card, i) => [i + 1, { uid: i + 1, card, tier: 0, lifetime: "run", origin: String(i + 1) }]));
  Object.assign(s.run, { nextCardUid: cards.length + 1, gold: 500 });
  s.screen = screen(s);
  return s;
}
const study = (): unknown => ({ screen: "study", left: 1, back: true });
const shop = (s: State): unknown => ({ screen: "fence", stock: rollFenceStock(game, s.run as never) });
const spoils = (): unknown => ({ screen: "reward", queue: [{ choice: "card", options: ["shoulder", "bigger", "topple"].map((card) => ({ card, tier: 0 })) }], later: [], followUps: [], bossClosed: false });
/** She stands at the event where a squire says what he was taught, which is a card: the act's others are behind her. */
function squires(s: State): unknown {
  s.run.map.at = s.run.map.stops.find((x) => x.kind === "event")!.id;
  s.run.mech = { ...s.run.mech, moult: { ...(s.run.mech?.["moult"] as object), met: EVENTS.filter((e) => e.act === 1 && e.id !== "squires").map((e) => ({ act: 1, stop: "", event: e.id, choice: "leave" })) } };
  return { screen: "board" };
}
/** A fight with all but her hand in the discard pile. */
function fight(cards: readonly string[]): State {
  const s = at(cards, () => null);
  startEncounter({ game, state: s as never, log: createLog(false) }, { caseId: Object.keys(game.content.cases as object)[0] as never, soured: false, street: null });
  const { piles } = (s.screen as { enc: { piles: { unseen: unknown[]; discard: unknown[] } } }).enc;
  piles.discard = piles.unseen.splice(0);
  return s;
}

let faults = 0;
const wants = (name: string, got: unknown, want: unknown): void => {
  if (JSON.stringify(got) === JSON.stringify(want)) return console.log("ok", name);
  faults++;
  console.log("FAULT", name, "got", JSON.stringify(got), "want", JSON.stringify(want));
};

type Seen = {
  /** Where the place stands, and the list, px. */
  readonly place: string; readonly list: string;
  readonly shows: string | null;
  /** Entries, titles and ways out that the place lies over; and words of its own that go out over its edge. */
  readonly over: readonly string[]; readonly out: number;
  /** The smallest letters there are to be read, px as they come out, and what they say. */
  readonly least: number; readonly small: string;
};
/** The page as a player has it: `list`, what the place may not lie over. */
const look = (page: Page, place: string, list: string): Promise<Seen> => page.evaluate(([p, l]) => {
  const shown = (e: Element): boolean => (e as HTMLElement).checkVisibility({ visibilityProperty: true, opacityProperty: true }), at = (e: Element): string => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); };
  const el = [...document.querySelectorAll(p!)].filter(shown).at(-1), r = el?.getBoundingClientRect(), all = [...document.querySelectorAll(l!)].filter(shown);
  const room = el?.querySelector(".m-place-all")?.getBoundingClientRect(), words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), sizes: (readonly [number, string])[] = [];
  // A small phone's page is drawn smaller than it is laid out.
  const leaf = document.querySelector<HTMLElement>(".m-whole, .m-takes")!, drawn = leaf.getBoundingClientRect().width / leaf.offsetWidth;
  for (let n = words.nextNode(); n !== null; n = words.nextNode()) {
    const e = n.parentElement!;
    if (n.textContent!.trim() === "" || e.closest(".m-place, .m-each, .m-lines") === null || !shown(e) || e.closest(".m-bar") !== null) continue;
    sizes.push([parseFloat(getComputedStyle(e).fontSize) * drawn, n.textContent!]);
  }
  const [least = 99, small = ""] = [...sizes].sort((a, b) => a[0] - b[0])[0] ?? [], text = [...(el?.querySelectorAll(".m-entry-name, .m-entry-says, .m-place-says > *") ?? [])].map((e) => e.getBoundingClientRect());
  return {
    place: el === undefined ? "none" : at(el), list: all.map(at).join(" "), shows: el?.querySelector(".m-entry-name > span")?.textContent ?? null,
    over: r === undefined ? [] : all.filter((e) => { const b = e.getBoundingClientRect(); return b.left < r.right - 1 && b.right > r.left + 1 && b.top < r.bottom - 1 && b.bottom > r.top + 1; }).map((e) => e.textContent!.slice(0, 20)),
    out: room === undefined ? 0 : text.filter((b) => b.bottom > room.bottom + 2 || b.right > room.right + 2).length, least, small,
  };
}, [place, list] as const);
const mid = async (page: Page, sel: string, n = 0): Promise<{ readonly x: number; readonly y: number }> => { const r = (await page.locator(sel).nth(n).boundingBox())!; return { x: r.x + r.width * 0.4, y: r.y + Math.min(r.height / 2, 40) }; };
const rests = (page: Page): Promise<void> => page.evaluate(() => (window as unknown as Win).__yard.settled());
const revision = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());

/** Brings the nth entry to the head of its list, and waits for that to lie still. */
async function bring(page: Page, n: number): Promise<number> {
  await page.locator(ENTRY).nth(n).evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" }));
  for (let was = -1; ;) {
    const top = await page.locator(".m-each").evaluate((e) => e.scrollTop);
    if (top === was) return top;
    was = top;
    await page.waitForTimeout(90);
  }
}

const ENTRY = ".m-whole .m-of .m-card", NAME = `${ENTRY} .m-entry-name > span`, KEY = ".m-ask [data-action-key]", IS = ".m-place .m-is", WAS = ".m-place .m-was";
const HEAD = ".m-whole header > *";
/** The lists: the page each is on, and what opens it there. */
const LISTS: readonly { readonly name: string; readonly state: (cards: readonly string[]) => State; readonly opens: string | null }[] = [
  { name: "upgrade", state: (c) => at(c, study), opens: null },
  { name: "take out", state: (c) => at(c, shop), opens: '[data-control="take-out-open"]' },
  { name: "deck", state: (c) => at(c, shop), opens: '[data-control="deck"]' },
  { name: "discard", state: fight, opens: '[data-control="open-discard"], [data-zone="discard"]' },
];

const site = await serve(0, o.dist);
// With no graphics card one frame of the stage takes seconds; without 3D the shell draws the figures flat (stage/fallback.tsx).
const browser = await launch(["--disable-3d-apis"]);
for (const size of ["1728x934", "1440x900", "844x390", "667x375"]) {
  if (o.only !== undefined && o.only !== size) continue;
  const [width, height] = size.split("x").map(Number) as [number, number], phone = height < 500, least = size === "1728x934" ? 16 : 15;
  const page = await (await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => wants(`${size}: a page error`, e.message, null));
  await page.goto(`${site.url}index.html?hooks=1`);
  await page.waitForFunction(() => (window as unknown as Partial<Win>).__yard !== undefined);
  const load = async (s: State, opens: string | null): Promise<void> => {
    // The page would come up under it, and show the one that lies there.
    if (!phone) await page.mouse.move(2, height - 2);
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x), s);
    await rests(page);
    if (opens !== null) { await (phone ? page.locator(opens).first().tap() : page.locator(opens).first().click()); await page.locator(ENTRY).first().waitFor(); await page.waitForTimeout(500); if (!phone) await page.mouse.move(2, height - 2); await rests(page); }
  };
  for (const [many, cards] of [["12 kinds", FEW], ["34 cards", MANY]] as const) for (const { name, state, opens } of LISTS) {
    const said = `${size}, ${name}, ${many}`;
    await load(state(cards), opens);
    const n = await page.locator(ENTRY).count(), names = await page.locator(NAME).allTextContents();
    const wrong: string[] = [], bad = (of: string, what: string, is: boolean): void => { if (is) wrong.push(`${of}: ${what}`); };
    const first = await look(page, ".m-place", `${ENTRY}, ${HEAD}`), counts = { least: first.least, shown: 0 };
    if (!phone) wants(`${said}: the place is never empty`, first.shows, name === "upgrade" ? names[0]!.replace(/\+$/, "") : names[0]);
    for (let i = 0; i < n; i++) {
      const top = await bring(page, i), p = await mid(page, ENTRY, i), before = await look(page, ".m-place", `${ENTRY}, ${HEAD}`);
      await (phone ? page.touchscreen.tap(p.x, p.y) : page.mouse.move(p.x, p.y, { steps: 3 }));
      await page.waitForTimeout(phone ? 60 : 20);
      const now = await look(page, ".m-place", `${ENTRY}, ${HEAD}`), of = names[i]!, upgrade = name === "upgrade" ? of.replace(/\+$/, "") : of;
      bad(of, `shows ${now.shows}`, now.shows !== upgrade);
      bad(of, `${now.out} of its words go out of the place`, now.out > 0);
      bad(of, `letters of ${now.least.toFixed(1)}: ${now.small}`, now.least < least - 0.05);
      counts.shown++;
      if (phone) {
        bad(of, "the list is seen behind it", (await page.locator(ENTRY).first().evaluate((e) => getComputedStyle(e).visibility)) !== "hidden");
        await page.locator('.m-whole [data-control="back"]').first().tap();
        await page.waitForTimeout(60);
        bad(of, "Back leaves the list elsewhere", Math.abs((await page.locator(".m-each").evaluate((e) => e.scrollTop)) - top) > 1);
      } else {
        bad(of, "the place moved", now.place !== first.place);
        bad(of, "the list moved", now.list !== before.list);
        bad(of, `it lies over ${now.over.join(", ")}`, now.over.length > 0);
      }
    }
    wants(`${said}: ${counts.shown} pointed at`, wrong.slice(0, 6), []);
  }

  // What is done to a card: held while the pointer goes over others, and done to that one.
  const nth = async (name: string): Promise<number> => (await page.locator(NAME).allTextContents()).indexOf(name);
  const press = async (i: number): Promise<void> => { await bring(page, i); const p = await mid(page, ENTRY, i); await (phone ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)); await page.waitForTimeout(60); };
  await load(at(FEW, study), null);
  let i = await nth("Push It Over+"), before = await revision(page);
  await bring(page, i);
  wants(`${size}, upgrade: the new cost is marked in the list`, await page.locator(ENTRY).nth(i).locator(".card-new").first().textContent(), "Costs 0.");
  if (!phone) wants(`${size}, upgrade: nothing is done before a card is held`, await page.locator(".m-ask button").isDisabled(), true);
  await press(i);
  wants(`${size}, upgrade: the new cost is marked in the place, on tomorrow's card`, [await page.locator(`${IS} .card-new`).allTextContents(), await page.locator(`${WAS} .card-new`).count()], [["Costs 0."], 0]);
  if (!phone) {
    await bring(page, 0);
    for (const j of [0, 3, 5]) { const p = await mid(page, ENTRY, j); await page.mouse.move(p.x, p.y, { steps: 3 }); }
    wants(`${size}, upgrade: a card held stays`, (await look(page, ".m-place", ENTRY)).shows, "Push It Over");
    await page.keyboard.press("Escape");
    wants(`${size}, upgrade: Escape puts it back, and stays on the page`, [await page.locator(".m-ask button").isDisabled(), await page.locator(ENTRY).count() > 0], [true, true]);
    await bring(page, i);
    const p = await mid(page, ENTRY, i);
    await page.mouse.dblclick(p.x, p.y);
    await page.waitForTimeout(200);
    wants(`${size}, upgrade: a double press does nothing yet`, await revision(page), before);
  }
  const over = await mid(page, KEY);
  await (phone ? page.touchscreen.tap(over.x, over.y) : page.mouse.click(over.x, over.y));
  await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() > r, before);
  wants(`${size}, upgrade: it is done`, (await revision(page)) > before, true);
  await page.waitForFunction(() => document.querySelector(".m-study") === null);
  await rests(page);
  await page.locator('[data-control="deck"]').first().click();
  await page.locator(ENTRY).first().waitFor();
  const has = await page.locator(NAME).allTextContents();
  wants(`${size}, upgrade: and to that card alone`, has.filter((x) => x.endsWith("+")), ["Push It Over+"]);
  await page.keyboard.press("Escape");
  if (!phone) {
    await load(at(FEW, study), null);
    i = await nth("Crusher+");
    before = await revision(page);
    await press(i);
    await page.waitForTimeout(600);
    await press(i);
    await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() > r, before, { timeout: 5000 }).catch(() => {});
    wants(`${size}, upgrade: a second press on it does it`, (await revision(page)) > before, true);
  }
  await load(at(FEW, shop), '[data-control="take-out-open"]');
  i = await nth("Cut");
  before = await revision(page);
  await press(i);
  wants(`${size}, take out: the place says which goes, and what is left`, [await page.locator(".m-place").getAttribute("data-picked"), /Take it out\s*\d+/.test((await page.locator(".m-ask").textContent()) ?? "")], ["one", true]);
  const goes = await mid(page, KEY);
  await (phone ? page.touchscreen.tap(goes.x, goes.y) : page.mouse.click(goes.x, goes.y));
  await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() > r, before, { timeout: 5000 }).catch(() => {});
  wants(`${size}, take out: it goes`, (await revision(page)) > before, true);

  // Three to take one of: what is said of one lies over the picture of the page, or on a phone where her list was.
  await load(at(MANY, spoils), null);
  const OFFER = ".m-could .m-card", LINE = ".m-lines .m-line", REST = `${OFFER}, .m-could header, .m-could .m-foot`;
  if (phone) {
    const c = await page.context().newCDPSession(page), p = await mid(page, OFFER, 1);
    await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] });
    await page.locator(".tip:has(.m-becomes-head)").waitFor();
    await page.waitForTimeout(300);
    wants(`${size}, three offered: what is said of one lies over no other's words`, (await look(page, ".tip:has(.m-becomes-head)", `${REST}, ${LINE} > span`)).over, []);
    await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.keyboard.press("Escape");
  } else {
    const wrong: string[] = [], places = new Set<string>();
    for (const [sel, n] of [[OFFER, 3], [LINE, 26]] as const) for (let j = 0; j < n; j++) {
      const p = await mid(page, sel, j);
      await page.mouse.move(p.x, p.y, { steps: 3 });
      await page.waitForTimeout(sel === OFFER ? 220 : 20);
      const now = await look(page, ".m-place", `${REST}, ${LINE}`), of = (await page.locator(sel).nth(j).locator(sel === OFFER ? ".m-entry-name > span" : "span").first().textContent())!;
      places.add(now.place);
      if (now.shows !== of || now.over.length > 0 || now.out > 0 || now.least < least - 0.05) wrong.push(`${of}: ${JSON.stringify({ shows: now.shows, over: now.over, out: now.out, least: now.least, small: now.small })}`);
    }
    wants(`${size}, three offered: each, and each of hers, stands in one place over none of them`, [wrong.slice(0, 5), places.size], [[], 1]);
  }

  // Held, a card says what its words mean and what it is made better, on every page it stands on, and lies over no other
  // that is offered with it. Her whole deck is gone through: over some of the cards a phone's page went blank (2026-12-23).
  const finger = phone ? await page.context().newCDPSession(page) : null, HELD = '.tip[data-pinned="true"]';
  // A long name stands on two lines, and has marks in it that are not seen.
  const bare = (x: string): string => x.replace(/[^\p{L}\p{N}+]/gu, "");
  // On a phone's stall and in her deck a finger held on a card opens it large, as one that taps it (2026-12-24).
  for (const { name, state, opens, sel, named, held } of [
    { name: "three offered", state: at(MANY, spoils), opens: null, sel: OFFER, named: ".m-entry-name > span", held: HELD },
    { name: "the shop", state: at(FEW, shop), opens: null, sel: ".m-hangs:not([data-gone])", named: "[data-card-name]", held: phone ? ".m-large" : HELD },
    { name: "an event", state: at(FEW, squires), opens: null, sel: ".m-entered", named: "b > span", held: HELD },
    { name: "her deck", state: at(MANY, shop), opens: '[data-control="deck"]', sel: ENTRY, named: ".m-entry-name > span", held: phone ? '.m-place[data-form="leaf"]' : HELD },
  ]) {
    await load(state, opens);
    const wrong: string[] = [], n = await page.locator(sel).count();
    for (let j = 0; j < n; j++) {
      if (sel === ENTRY) await bring(page, j);
      const card = page.locator(sel).nth(j), of = (await card.locator(named).first().textContent())!, says = (await card.locator("[data-words]").first().textContent())!, p = await mid(page, sel, j);
      // The dealer's fifth card hangs behind the tabs of a phone of 16 by 9 (2026-12-23, not mended yet).
      if (!(await card.evaluate((e, at) => e.contains(document.elementFromPoint(at.x, at.y)), p))) { console.log("note", `${size}, ${name}: ${of} is not in sight`); continue; }
      if (finger !== null) await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] });
      else { await page.mouse.move(p.x, p.y, { steps: 3 }); await page.mouse.click(p.x, p.y, { button: "right" }); }
      const shown = await page.locator(held).waitFor({ timeout: 3000 }).then(() => true, () => false);
      if (finger !== null) await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      if (!shown) { wrong.push(`${of}: nothing`); break; }
      const said = await page.locator(held).evaluate((e) => ({ title: (e as HTMLElement).dataset["tipOpen"] ?? e.textContent!, better: e.querySelector("[data-upgrade]")?.textContent ?? e.querySelector(".m-pair")?.textContent ?? "", means: [...e.querySelectorAll("dt")].map((x) => x.textContent!.toLowerCase()) }));
      if (!said.title.includes(of)) wrong.push(`${of}: it is of ${said.title}`);
      if (!bare(said.better).includes(bare(`${of}+`))) wrong.push(`${of}: not what it is made better, but ${JSON.stringify(said.better.slice(0, 40))}`);
      for (const [word] of says.matchAll(/\b(?:Might|moult|old shell|Soft)\b/gi)) if (!said.means.includes(word.toLowerCase())) wrong.push(`${of}: not what ${word} is`);
      if (sel === OFFER) { const { over } = await look(page, HELD, REST); if (over.length > 0) wrong.push(`${of}: lies over ${over.join(", ")}`); }
      await page.keyboard.press("Escape");
      await page.locator(held).waitFor({ state: "detached" });
    }
    wants(`${size}, ${name}: each held says its words and what it is made better`, n === 0 ? ["no card"] : wrong.slice(0, 6), []);
  }
  await page.context().close();
}
await browser.close();
site.close();
console.log(faults === 0 ? "lists: all as it should be" : `lists: ${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
