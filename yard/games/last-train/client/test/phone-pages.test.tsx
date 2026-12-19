// Last Train's pages drawn on a phone's box (the YARD kit, last-train-phone, 2026-12-19): each frame the game's facts
// make (facts.tsx `frames`), rendered through the shell's Page at the kit's phone sizes and the shell's smallest (712 by
// 300), stands its parts where the phone's layouts put them (phone/fight.tsx, phone/pages.tsx): every tap target a
// finger's size, inside the box; the words that name a mouse's gesture name a finger's for touch and stay the desk's
// for a mouse. The desk's own pages are the other tests'. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-pages.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { CONTROL, ZONE } from "../shape.tsx";
import { layoutOfModel, presentedHand } from "../table.tsx";
import { aspectOf } from "../art.tsx";
import { isPhoneLayout } from "../phone/fight.tsx";
import { FREE_FLATCAR_LINE } from "../phone/words.tsx";
import { KINDS } from "../words.tsx";
import { TAP } from "../phone/rect.tsx";
import { PHONES, attr, boxOf, drawnAt, esc, frameOf, onPhone, scripted, tagValue, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

describe("the fight on a phone", () => {
  it("draws the phone's layout at every phone size", () => {
    for (const size of PHONES) {
      const { model, box } = onPhone("fight", size);
      const l = layoutOfModel(model, box, aspectOf);
      expect(l !== null && isPhoneLayout(l)).toBe(true);
    }
  });

  it("names every hand card on a tab a finger's size, inside the hand's row, and draws END TURN in the right corner", () => {
    for (const id of FIGHTS)
      for (const size of PHONES) {
        const { markup, model, box } = onPhone(id, size);
        const l = layoutOfModel(model, box, aspectOf)!;
        if (!isPhoneLayout(l)) throw new Error("not a phone layout");
        const hand = presentedHand(model)!.hand;
        const tabs = tagsWith(markup, { "data-tab": null, "data-card-zone": ZONE.hand });
        expect(tabs.length, `${id} ${size.w}x${size.h}`).toBe(hand.length);
        for (const t of tabs) {
          const r = boxOf(t);
          expect(Math.min(r.w, r.h), `${id} ${size.w}x${size.h} ${t}`).toBeGreaterThanOrEqual(TAP);
        }
        for (const h of hand) expect(markup).toContain(`aria-label="${esc(h.name)}"`);
        const end = tagsWith(markup, { "data-control": CONTROL.endTurn });
        const done = tagsWith(markup, { "data-control": CONTROL.done });
        expect(end.length + done.length, id).toBe(1);
        const r = boxOf((end[0] ?? done[0])!);
        expect(r.x + r.w).toBeGreaterThan(size.w - 20);
        expect(r.y + r.h).toBeGreaterThan(size.h - 20);
        // The desk's band, its fanned cards and their peek are not drawn on a phone.
        expect(tagsWith(markup, { "data-fan": "hand" })).toEqual([]);
        expect(tagsWith(markup, { "data-region": "band" }).length).toBe(1);
      }
  });

  it("opens a picked card's sheet with its words, and rings each foe it can be played at", () => {
    const id = FIGHTS.find((x) => frameOf(x).tags.some((t) => t.startsWith("aim:")));
    expect(id).toBeDefined();
    const uid = tagValue(frameOf(id!).tags, "aim")!;
    for (const size of PHONES) {
      const { markup, model } = onPhone(id!, size);
      const card = presentedHand(model)!.hand.find((h) => String(h.uid) === uid)!;
      const sheet = tagsWith(markup, { "data-sheet-of": uid });
      expect(sheet.length, `${size.w}x${size.h}`).toBe(1);
      // Its words whole, as read (each keyword its own tip, LN496).
      const sheetWords = markup.slice(markup.indexOf("data-sheet-line")).replace(/<[^>]*>/g, "");
      expect(sheetWords).toContain(esc(card.text));
      expect(tagsWith(markup.slice(markup.indexOf('data-region="sheet"')), { "data-keyword": null }).filter((t) => attr(t, "data-tip") !== undefined).length).toBeGreaterThan(0);
      expect(tagsWith(markup, { "data-control": "sheet-close" }).length).toBe(1);
      expect(tagsWith(markup, { "data-control": "aim-at" }).length).toBeGreaterThan(1);
    }
  });

  // Regression (last-train-phone, the touch play in Chromium at 844 by 390): with Headbutt picked up against two Heelers,
  // a tap on a Heeler's middle met its intent, which stood over the ring, and opened the intent's tooltip; the card was
  // not played. Each foe and flatcar a held card can go to now stands over the foes' intents.
  it("stands each foe and flatcar a picked-up card can go to over every foe's intent", () => {
    const z = (tag: string): number => {
      const v = /z-index:([^;"]+)/.exec(tag)?.[1]?.trim() ?? "auto";
      if (v === "auto") return 0;
      const live = v.replace(/var\(--z-live\)/g, "10");
      const m = /^calc\((\d+) \+ (\d+)\)$/.exec(live);
      return m === null ? Number(live) : Number(m[1]) + Number(m[2]);
    };
    const id = FIGHTS.find((x) => frameOf(x).tags.some((t) => t.startsWith("aim:")))!;
    for (const size of PHONES) {
      const { markup } = onPhone(id, size, "touch");
      const intents = tagsWith(markup, { "data-intent-of": null });
      const places = [...tagsWith(markup, { "data-control": "aim-at" }), ...tagsWith(markup, { "data-control": "lay-here" })];
      expect(intents.length).toBeGreaterThan(0);
      expect(places.length).toBeGreaterThan(0);
      for (const p of places) for (const i of intents) expect(z(p), `${size.w}x${size.h}`).toBeGreaterThan(z(i));
    }
  });

  it("says a finger's gesture to touch and the desk's to a mouse", () => {
    const mouse = onPhone("fight", PHONES[1]!, "mouse").markup;
    const touch = onPhone("fight", PHONES[1]!, "touch").markup;
    const lines = (m: string) => tagsWith(m, { "data-tab": null }).map((t) => attr(t, "data-tip-line") ?? "");
    expect(lines(mouse).some((x) => x.startsWith("Drag it"))).toBe(true);
    expect(lines(touch).some((x) => x.startsWith("Tap it"))).toBe(true);
    expect(lines(touch).some((x) => x.includes("Drag it"))).toBe(false);
    const free = (m: string) => tagsWith(m, { "data-free-flatcar": null }).map((t) => attr(t, "data-tip-line") ?? "");
    expect(free(mouse).every((x) => x.startsWith(FREE_FLATCAR_LINE.mouse))).toBe(true);
    expect(free(touch).every((x) => x.startsWith(FREE_FLATCAR_LINE.touch))).toBe(true);
    expect(free(touch).length).toBeGreaterThan(0);
  });
});

/** The words a player reads on a page: its text, and what its tooltips and labels say. */
const readable = (html: string): string => [html.replace(/<[^>]*>/g, " "), ...[...html.matchAll(/(?:data-tip|data-tip-line|aria-label)="([^"]*)"/g)].map((m) => m[1]!)].join(" \n ");

/** Each px font size a page's markup sets, under `least`: none may be. */
const smallText = (html: string, least: number): string[] => [...html.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1])).filter((n) => n < least).map((n) => `${n}px`);

/** The pages between fights as the game's facts make them, each with the page it is. */
const PAGES: readonly (readonly [string, string])[] = [
  ["title", "title"],
  ["new-run", "new-run"],
  ["reward", "reward"],
  ["reward-relic", "reward"],
  ["reward-berth", "reward"],
  ["shop", "shop"],
  ["shop-remove", "shop"],
  ["shed", "shed"],
  ["run-ways", "run"],
  ["run-offDuty", "run"],
  ["run-follow+offDuty", "run"],
  ["run-berth", "run"],
  ["rest", "rest"],
  ["ending-won", "ending"],
  ["ending-lost", "ending"],
];

describe("the pages between fights on a phone", () => {
  // Regression (last-train-phone, the touch play in Chromium and WebKit, and diag.mjs): a tap on a reward card's middle
  // met its kind tag (SKILL, ATTACK), a tooltip anchor that stands at the foot of the card's picture, and opened the
  // kind's tooltip; the card was not taken, and the play stood on the reward 148 taps. On a phone an offered card draws
  // no kind tag, and its own tooltip, a hold away, says the kind and what it means.
  it("takes an offered card by a tap on its middle: no kind tag there, the kind in the card's own tooltip", () => {
    for (const [id, verb] of [["reward", "takeCard"], ["shop", "buyCard"]] as const)
      for (const size of PHONES) {
        const { markup } = onPhone(id, size, "touch");
        const where = `${id} ${size.w}x${size.h}`;
        const offers = [...markup.matchAll(/<button [^>]*data-action-key="([^"]+)"[^>]*>/g)].filter((x) => x[1]!.startsWith(`${verb}:`)).map((x) => x[0]);
        expect(offers.length, where).toBeGreaterThan(0);
        expect(markup.includes(`class="display card-kind"`), where).toBe(false);
        for (const t of offers) expect(Object.values(KINDS).some((line) => (attr(t, "data-tip-line") ?? "").includes(esc(line))), `${where}: ${attr(t, "data-tip")}`).toBe(true);
      }
  });

  // Regression (last-train-phone, the frames in Chromium): a hard fight's fitting offered on the reward stood as a box
  // as tall as the page was wide, its picture and name at its foot and its words out of sight. The shell's offer takes
  // its width as its flex basis, and the reward's options were a column, so the basis set its height.
  it("stands each fitting the reward offers by its words' height in the column, not by the page's width", () => {
    for (const size of PHONES) {
      const { markup } = onPhone("reward-relic", size, "touch");
      const offers = tagsWith(markup, { "data-offer": null });
      expect(offers.length, `${size.w}x${size.h}`).toBeGreaterThan(0);
      for (const t of offers) expect(/flex:0 1 \d+px/.test(t), `${size.w}x${size.h}: ${t}`).toBe(false);
    }
  });

  it("draws every page at every phone size with a control for each action it offers, the shop's removal behind its own control", () => {
    for (const [id, region] of PAGES)
      for (const size of PHONES) {
        const { markup, model } = onPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        expect(tagsWith(markup, { "data-region": region }).length, where).toBeGreaterThan(0);
        // At the shop the deck's removal keys are drawn only once the deck is opened by its control (LN539).
        const hidden = id === "shop" ? new Set(model.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard").map((l) => l.key)) : new Set<string>();
        for (const l of model.legal) if (!hidden.has(l.key)) expect(markup, `${where}: ${l.key}`).toContain(`data-action-key="${l.key}"`);
        // No word a player reads is under the phone's least, and none is the workshop's.
        expect(smallText(markup, 11), where).toEqual([]);
        expect(readable(markup).match(/.{0,40}\b(leads?|cases?|elites?|fence|study|relics?|gold|day off)\b.{0,40}/i)?.[0] ?? null, where).toBeNull();
      }
  });

  it("presses today's ways on the chart in the column at the right, a row a finger tall each, the stations a finger's size", () => {
    for (const id of ["run-ways", "run-offDuty", "run-follow+offDuty", "run-berth", "rest"])
      for (const size of PHONES) {
        const { markup, model } = onPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        const column = tagsWith(markup, { "data-region": "ways" });
        expect(column.length, where).toBe(1);
        const r = boxOf(column[0]!);
        expect(r.x + r.w, where).toBeLessThanOrEqual(size.w - 11);
        expect(r.x + r.w, where).toBeGreaterThan(size.w - 20);
        const ways = model.legal.filter((l) => l.action.t === "inner" && (l.action.action.t === "follow" || l.action.action.t === "offDuty"));
        expect(tagsWith(markup, { "data-way": null }).filter((t) => attr(t, "data-way") !== "berth").length, where).toBeGreaterThanOrEqual(ways.length);
        for (const t of tagsWith(markup, { "data-station": null })) {
          const s = boxOf(t);
          expect(Math.min(s.w, s.h), `${where}: ${t}`).toBeGreaterThanOrEqual(TAP);
        }
        // The key is one chip at rest, opened by a tap.
        expect(tagsWith(markup, { "data-control": "chart-key" }).length, where).toBe(1);
        expect(tagsWith(markup, { "data-region": "chart-key" }), where).toEqual([]);
      }
  });

  // Regression (last-train-phone, the frames in Chromium and WebKit at 750 to 932 wide): the piles' counts, the reward's
  // pay, the shop's prices and a Berth's heading were tooltips a finger opens 35 to 41 px tall, and a pile of copies at
  // the shop's removal and the engine shed gave each copy under the top a 40 px strip.
  it("stands every tooltip and every copy in a pile a finger's size", () => {
    const least = (tag: string): number => {
      const px = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)px`).exec(tag)?.[1] ?? 0);
      return Math.min(Math.max(px("width"), px("min-width")), Math.max(px("height"), px("min-height")));
    };
    for (const id of [...FIGHTS, "reward", "reward-berth", "run-berth", "shop", "shop-remove", "shed"])
      for (const size of PHONES) {
        const { markup } = onPhone(id, size, "touch");
        const where = `${id} ${size.w}x${size.h}`;
        // The anchors sized by their words alone: the piles' counts, the pay, the prices, a Berth's heading.
        const sized = /^(Draw pile|Discard pile|Cinders|Paid|Healed|A flatcar picked up|No room for a flatcar|Costs|Remove a card:)/;
        const anchors = [...markup.matchAll(/<span [^>]*tabindex="0"[^>]*>/g)].map((m) => m[0]).filter((t) => attr(t, "data-tip") !== undefined && (sized.test(attr(t, "aria-label") ?? "") || attr(t, "data-region") === "berth-head"));
        if (id === "reward" || id === "shop" || id.startsWith("fight")) expect(anchors.length, where).toBeGreaterThan(0);
        for (const t of anchors) expect(least(t), `${where}: ${attr(t, "aria-label") ?? attr(t, "data-tip")}`).toBeGreaterThanOrEqual(TAP);
        for (const t of [...markup.matchAll(/<button [^>]*data-action-key="(?:removeCard|upgrade):[^"]*"[^>]*>/g)].map((m) => m[0])) expect(least(t), `${where}: ${attr(t, "aria-label")}`).toBeGreaterThanOrEqual(TAP);
      }
  });

  it("keeps the desk's chart, its signs on the sidings and its key drawn open, on a desk's box", () => {
    const { markup } = drawnAt("run-ways", { w: 1440, h: 900 }, "desk");
    expect(tagsWith(markup, { "data-region": "ways" })).toEqual([]);
    expect(tagsWith(markup, { "data-region": "chart-key" }).length).toBe(1);
    expect(tagsWith(markup, { "data-control": "chart-key" })).toEqual([]);
  });

  it("stands the title's and the new-run page's buttons in one row on the board, each a finger tall", () => {
    for (const id of ["title", "new-run"])
      for (const size of PHONES) {
        const { markup } = onPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        expect(tagsWith(markup, { "data-region": "title-board" }).length, where).toBe(1);
        const ctl = id === "title" ? ["new-run", "settings"] : ["back", "start"];
        for (const c of ctl) expect(tagsWith(markup, { "data-control": c }).length, `${where}: ${c}`).toBe(1);
        for (const m of ["cowtrain", "cowtrans"]) {
          const t = tagsWith(markup, { "data-logo": m });
          expect(t.length, `${where}: ${m}`).toBe(1);
          const r = boxOf(t[0]!);
          expect(Math.min(r.w, r.h), `${where}: ${m}`).toBeGreaterThanOrEqual(TAP);
        }
      }
  });
});
