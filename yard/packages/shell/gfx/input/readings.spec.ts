// What the checks of a page read off it (gfx/facts.ts, gfx/plants.ts), on pages drawn by hand: each case is one the reading
// once got wrong, so that a good page failed or a broken one passed. The contract's own page is contract.spec.ts.

import { expect, test } from "@playwright/test";
import type { CSSProperties } from "react";
import { nameBox, nameSteps } from "../../src/ui/card/name.ts";
import { collectFacts } from "../facts.ts";
import { laidWrong } from "../laid.ts";
import type { PhoneRead } from "../phone.ts";
import { collectPhone } from "../phone.ts";
import { coverReading } from "../plants.ts";

/** A style object as an inline style. */
const inline = (style: CSSProperties): string =>
  Object.entries(style).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${typeof v === "number" && !["lineHeight", "flex", "zIndex", "opacity"].includes(k) ? `${v}px` : String(v)}`).join(";");

test("words are read as they are seen: their contrast, their size, and where they are cut", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 400 });
  // A list that scrolls, on a ground in the words' own ink: of the last card's 1 the top 4 px are in view (2026-12-09).
  const card = (top: number, words: string) => `<div style="position:absolute;left:20px;top:${top}px;width:140px;height:100px;background:#eef1f6"><span style="position:absolute;left:60px;top:40px;font:16px/19px sans-serif;color:rgb(42,52,104)">${words}</span></div>`;
  const list = `<div data-region="drawer" style="position:absolute;left:0;top:0;width:180px;height:200px;overflow-y:auto;background:#243058">${card(10, "5")}${card(156, "1")}</div>`;
  // Labels in a box of 70 px and in one of 200 (2026-12-12): one cut at both sides, one in two parts, and words for a screen reader alone.
  const label = (name: string, top: number, w: number, words: string) => `<button data-control="${name}" style="position:absolute;left:200px;top:${top}px;width:${w}px;height:30px;overflow:hidden;white-space:nowrap;display:flex;justify-content:center;align-items:center;padding:0;font:16px sans-serif">${words}</button>`;
  const labels = label("narrow", 0, 70, "I BET I CAN+") + label("spanned", 40, 70, "<span>I BET</span> <span>I CAN+</span>") + label("wide", 80, 200, "I BET I CAN+") + label("unseen", 120, 200, `Take it<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">: the words a screen reader says</span>`);
  // Words of 11 px in a box drawn at 0.8, moved by a translate: a word's own rounded width made them 10.88 (2026-12-20).
  const small = `<div style="position:absolute;left:420px;top:0;width:200px;height:100px;transform:scale(0.8);transform-origin:0 0">${["skill", "Brace", "Look"].map((w, i) => `<span style="position:absolute;left:50%;top:${i * 30}px;padding:0 2.3px;font:11px sans-serif;transform:translateX(-50%)">${w}</span>`).join("")}</div>`;
  // A card's title of three lines in its own box, in one of two lines, and one whose line box cuts its capitals (T7-card-name-ink).
  const last = nameSteps(true, true).at(-1)!, box = nameBox(last);
  const title = (left: number, words: string, style: CSSProperties) => `<div style="position:absolute;left:${left}px;top:0;width:30px;display:flex;align-items:center;font:${last.px}px Georgia,serif;line-height:1"><span style="${inline(style)}">${words}</span></div>`;
  const titles = title(620, "Brace Up Now", box) + title(680, "Brace Up Wow", { ...box, paddingBottom: 0, maxHeight: 2.45 * last.px }) + `<div style="position:absolute;left:740px;top:0;font:14px Georgia,serif;line-height:0.6"><span style="display:inline-block;overflow:hidden">Read the Grain</span></div>`;
  await page.setContent(`<!doctype html><body style="margin:0;background:rgb(42,52,104)">${list}${labels}<div style="position:absolute;left:400px;top:0;width:480px;height:200px;background:#fff">&nbsp;</div>${small}${titles}</body>`);
  const read = await page.evaluate(collectFacts, { png: (await page.screenshot()).toString("base64") });
  const run = (words: string) => read.text.find((t) => t.text === words)!;

  for (const words of ["5", "1"]) expect(run(words).contrast ?? 21, words).toBeGreaterThan(2.5);
  expect(run("1").clip).toBe("ancestor");
  expect(Object.fromEntries(read.controls.map((c) => [c.attrs["control"], c.labelCut]))).toEqual({ narrow: true, spanned: true, wide: false, unseen: false });
  for (const words of ["skill", "Brace", "Look"]) expect(run(words).font, words).toBeCloseTo(8.8, 1);
  expect(["Brace Up Now", "Brace Up Wow", "Read the Grain"].map((words) => run(words).inkCut === true)).toEqual([false, true, true]);
});

// 2026-12-09: a game's wrapper round a card, reaching over the card before it, was taken for a thing that hides that card.
test("a hand whose cards' wrappers overlap is read as shown, and one under a veil as hidden", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 300 });
  const card = (i: number) => `<div style="position:absolute;left:${40 + i * 126 - 72}px;top:40px;padding-left:72px;z-index:${i}"><div data-card-uid="${i}" data-card-zone="hand" style="width:120px;height:170px;background:repeating-linear-gradient(45deg,#334 0 6px,#f2ecd9 6px 20px)">Card ${i}</div></div>`;
  await page.setContent(`<!doctype html><body style="margin:0;background:repeating-linear-gradient(90deg,#1d2a33 0 9px,#2e4250 9px 18px)"><div data-region="app" style="position:absolute;inset:0">${[1, 2, 3].map(card).join("")}</div></body>`);
  await page.evaluate(() => void Object.assign(window, { __yard: { version: 2, facts: () => ({ reach: ["hand"] }) } }));
  const shown = async () => (await coverReading(page)).map((c) => c.shown ?? 0);
  expect(Math.min(...(await shown()))).toBeGreaterThan(0.9);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `<div data-region="veil" style="position:fixed;inset:30px 0 70px;z-index:99;background:rgba(0,0,0,.9);pointer-events:none"></div>`));
  const veiled = await shown();
  expect(veiled).toHaveLength(3);
  expect(Math.max(...veiled)).toBeLessThan(0.3);
});

// 2026-12-19: a row of 758 px in a list laid out to scroll down was cut at the phone's 750, and passed as anything in a list did.
test("on a phone, what a list cuts at its side is cut, and what it scrolls to is not", async ({ page }) => {
  await page.setViewportSize({ width: 750, height: 340 });
  await page.setContent(`<!doctype html><body style="margin:0"><div data-region="app" data-form="phone" style="position:relative;width:750px;height:340px;overflow:hidden">
    <div data-region="list" style="position:absolute;left:0;top:0;width:750px;height:200px;overflow-y:auto;display:flex;flex-direction:column;align-items:flex-start">
      <button data-control="cut" style="flex-shrink:0;margin-left:720px;width:60px;height:48px;padding:0">Go</button>
      <div style="flex-shrink:0;height:400px">A long list.</div>
      <button data-control="below" style="flex-shrink:0;width:120px;height:48px">Below</button>
    </div>
    <div data-region="strip" style="position:absolute;left:0;top:210px;width:750px;height:130px;overflow-x:auto;display:flex">${Array.from({ length: 10 }, (_, i) => `<div data-card-uid="${i + 1}" style="flex-shrink:0;width:108px;height:120px">Card ${i + 1}</div>`).join("")}</div>
  </div></body>`);
  const read = (await page.evaluate(collectPhone)) as PhoneRead;
  expect(read.outside.filter((o) => !o.id.startsWith("words:Go")).map((o) => [o.id, Math.round(o.past), o.in])).toEqual([["control:cut", 30, "region:list"]]);
  expect(["cut", "below"].map((id) => read.presses.find((p) => p.id === `control:${id}`)!.scrolls)).toEqual([false, true]);
});

// 2026-12-25, docs/yard/TESTS.md: "Text over text, or a thing outside the page, is one check over every page, in `playable`".
// Two leads let go of some fifty tests for it, so it names each such fault, and nothing on a page that lies well.
test("words over words, a sign over words or a button, and what runs off the page are named, and a page that lies well is let be", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 400 });
  const at = (left: number, top: number, more = "") => `style="position:absolute;margin:0;left:${left}px;top:${top}px;white-space:nowrap;${more}"`;
  const lies = async (body: string): Promise<readonly string[]> => {
    await page.setContent(`<!doctype html><body style="margin:0;background:#204060;color:#fff;font:18px/24px sans-serif"><div data-region="app" style="position:absolute;inset:0;overflow:hidden">${body}</div></body>`);
    return (await page.evaluate(laidWrong)).map((l) => l.what.replace(/\d+ px of its \d+/, "so much"));
  };
  const button = (name: string, says: string, left: number, top: number, w = 60) => `<button data-control="${name}" ${at(left, top, `width:${w}px;height:40px;padding:0`)}>${says}</button>`;

  expect(await lies(`<b ${at(20, 20)}>KEEPSAKES</b><span ${at(80, 24)}>63 pearls</span>
    <p ${at(20, 80)}>Press the cards to stuff in</p>${button("deck", "Deck", 220, 72)}
    ${button("close", "Close", 300, 150)}${button("menu", "Menu", 312, 142)}
    ${button("go", "Go on", 770, 200)}<span ${at(20, 388)}>The last line</span>`)).toEqual([
    '"Go on" runs off the page at the right, by so much', '"The last line" runs off the page at the foot, by so much',
    '"KEEPSAKES" and "63 pearls" lie over each other', '"Press the cards to stuff in" lies partly under "Deck"', 'a press on "Close" goes in part to "Menu", which lies over it',
  ]);

  // Lines whose tails touch, a figure whose own box goes past the foot, a hand of cards, a list that goes on, a panel opened
  // over the page, a sign that stands on its button, three of a kind one behind the other, a bookmark over the edge, words
  // for whoever hears the page, a price struck out, and a sign that stands there twice.
  const card = (i: number) => `<div data-card-uid="${i}" ${at(20 + 40 * i, 230, "width:90px;height:110px;background:#eee;color:#111")}>Rivet Gun ${i}</div>`;
  expect(await lies(`<b ${at(20, 20)}>Keepsakes, Jay</b><span ${at(20, 38)}>Tall kings Hold</span>
    <b ${at(20, 338, "font:64px/76px sans-serif")}>66</b><div data-region="hand">${[1, 2, 3].map(card).join("")}</div>
    <div ${at(400, 230, "width:120px;height:60px;overflow-y:auto")}>One<br>Two<br>Three<br>Four</div>
    <p ${at(300, 100)}>What the page says under it</p>${button("under", "Under", 320, 130)}
    <div role="dialog" ${at(310, 90, "width:200px;height:100px;background:#fff;color:#111")}>Settings</div>
    ${button("buy", "Buy it now", 20, 90, 140)}<i ${at(130, 84, "width:34px;height:20px;background:#fc0;color:#111")}>63</i>
    ${[0, 1, 2].map((i) => `<div ${at(600 + 12 * i, 80 + 9 * i, "width:80px;height:56px")}>${button("fish", "Rockfish", 0, 0, 80)}</div>`).join("")}
    ${button("mark", "Map", 746, 300)}<span ${at(600, 20, "width:1px;height:1px;overflow:hidden")}>Three stops on</span>
    <div ${at(620, 200)}><b>+22</b><i ${at(-3, 11, "width:40px;height:3px;background:#fff;rotate:-7deg")}></i></div>
    <b ${at(620, 240)}>60 to 80</b><b ${at(618, 238, "padding:2px;background:#eee;color:#111")}>60 to 80</b>`)).toEqual([]);

  // A question over a page that is dimmed, whose words stand on the dark itself.
  expect(await lies(`<b ${at(300, 100)}>Each time it gets up it hits you</b>
    <div ${at(0, 0, "width:800px;height:320px;background:rgb(0 0 0/.7)")}><p ${at(310, 98)}>What do they get?</p></div>`)).toEqual([]);
});
