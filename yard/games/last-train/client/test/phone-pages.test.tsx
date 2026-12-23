// Last Train's pages drawn on a phone's box (the YARD kit, last-train-phone, 2026-12-19): each frame the game's facts
// make (facts.tsx `frames`), rendered through the shell's Page at the kit's phone sizes and the shell's smallest (712 by
// 300), stands its parts where the phone's layouts put them (phone/fight.tsx, phone/pages.tsx): every tap target a
// finger's size, inside the box; the words that name a mouse's gesture name a finger's for touch and stay the desk's
// for a mouse. The desk's own pages are the other tests'. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-pages.test.tsx

import { gestures } from "../gestures.tsx";
import { afterEach, describe, expect, it, vi } from "vitest";
import { faceTexts } from "../../art/faces.ts";
import { inputKind, setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/hand/words.ts";
import { CONTROL, ZONE } from "../shape.tsx";
import { layoutOfModel, presentedHand } from "../table.tsx";
import { aspectOf } from "../art.tsx";
import { isPhoneLayout } from "../phone/fight.tsx";
import { FREE_FLATCAR_LINE } from "../phone/words.tsx";
import { KINDS } from "../words.tsx";
import { TAP } from "../phone/rect.tsx";
import { FITTINGS, PHONES, attr, boxAt, boxOf, drawnAt, esc, frameOf, onPhone, overOnPhone, redraw, scripted, tagValue, tagsWith, workshopWord } from "./page-at.tsx";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { nightLine } from "../skin.tsx";
import { PHONE_SIZES, SIDE, TEXT_LEAST } from "../phone/rect.tsx";
import { mapOf } from "../chart.tsx";
import { WAY_PX, phoneIntroLayout } from "../phone/pages.tsx";
import { PLATE, shopLay } from "../near.ts";
import { INTRO_LINES, introRule } from "../phone/intro.tsx";
import { INTRO } from "../intro.ts";
import { BAR_H, textW } from "../phone/rect.tsx";
import { MONEY_ROOM, phoneCardSheet, sheetHolds } from "../phone/fight.tsx";
import { PhoneSheet } from "../phone/band.tsx";
import { refusal } from "../wiki.tsx";
import { DROP, VALUE } from "../shape.tsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { PRICE } from "../cardwords.ts";
import { HELD_AT, HELD_AT_RULE } from "../fight.tsx";
import { seamPictures } from "../pages.tsx";
import { platesOver } from "../scenes.tsx";
import { wrap } from "../phone/rect.tsx";
import { pageObs } from "../shape.tsx";

afterEach(() => setInputKind("mouse", undefined));

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

describe("the new-run page on a phone", () => {
  // Regression (played by touch, 2026-12-22): REGULAR and HARD drew their letters larger than the size the board is
  // measured by (phone/pages.tsx `phoneTitleLayout`), and START hung over the board's edge.
  it("draws every button of its board in the letters the board is measured by", () => {
    const { markup } = onPhone("new-run", { w: 844, h: 390 }, "touch");
    for (const want of [{ "data-setting": "difficulty-regular" }, { "data-setting": "difficulty-hard" }, { "data-control": "back" }, { "data-control": "start" }]) {
      const tag = tagsWith(markup, want)[0]!;
      expect(/font-size:(\d+)px/.exec(tag)?.[1], JSON.stringify(want)).toBe(String(WAY_PX));
    }
  });
});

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
        expect(tagsWith(markup, { "data-tab": null, "data-card-zone": ZONE.hand }).length, `${id} ${size.w}x${size.h}`).toBe(hand.length);
        for (const t of tagsWith(markup, { "data-hand-card": null })) {
          const r = boxOf(t);
          expect(Math.min(r.w, r.h), `${id} ${size.w}x${size.h} ${t}`).toBeGreaterThanOrEqual(TAP);
        }
        // Its name alone, or what Enter on it does, for a card with one way to go.
        const labels = tagsWith(markup, { "data-fan": "hand" }).map((t) => attr(t, "aria-label") ?? "");
        hand.forEach((h, i) => expect(labels[i], `${id} ${size.w}x${size.h}`).toContain(esc(h.name)));
        const end = tagsWith(markup, { "data-control": CONTROL.endTurn });
        const done = tagsWith(markup, { "data-control": CONTROL.done });
        expect(end.length + done.length, id).toBe(1);
        const r = boxOf((end[0] ?? done[0])!);
        expect(Math.min(r.w, r.h), `${id} ${size.w}x${size.h}`).toBeGreaterThanOrEqual(TAP);
        // The lever fills the corner: its arm lies along the foot to the right edge, under the notch.
        const corner = end.length === 0 ? r : boxOf(tagsWith(markup, { "data-lever-grip": null })[0]!);
        expect(corner.x + corner.w).toBeGreaterThan(size.w - 20);
        expect(corner.y + corner.h).toBeGreaterThan(size.h - 20);
        // The desk's band, its fanned cards and their peek are not drawn on a phone.
        expect(tagsWith(markup, { "data-card-spine": null })).toEqual([]);
        expect(tagsWith(markup, { "data-peek": null })).toEqual([]);
        expect(tagsWith(markup, { "data-region": "band" }).length).toBe(1);
      }
  });

  // Regression (filmed, 2026-12-23): a card dealt, or come back with its turn, lay in its place on a phone while its copy was
  // still on its way there from the pile, and was seen twice.
  it("keeps a card's place empty until its copy has flown there, on a phone as on a desk", () => {
    for (const [size, form] of [[PHONES[0]!, "phone"], [{ w: 1728, h: 934 }, "desk"]] as const) {
      const { store, model } = drawnAt("fight", size, form);
      const [first, ...rest] = presentedHand(model)!.hand.map((h) => h.uid);
      vi.spyOn(store.fx, "flying").mockImplementation((uid) => uid === first);
      const { markup } = redraw(store, size, form);
      const hides = (uid: number): boolean => attr(tagsWith(markup, { "data-card-uid": String(uid), "data-card-zone": ZONE.hand })[0]!, "style")!.includes("visibility:hidden");
      expect([hides(first!), rest.some(hides)], form).toEqual([true, false]);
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
      // And what to do next, as the player's own hand does it (LN4015).
      expect(markup.slice(markup.indexOf("data-sheet-words"))).toContain(WHERE_IT_GOES[inputKind()]);
      expect(tagsWith(markup, { "data-control": "sheet-close" }).length).toBe(1);
      expect(tagsWith(markup, { "data-control": "aim-at" }).length).toBeGreaterThan(1);
    }
  });

  // Regression (the wiki's check, 2026-12-22): the sheet of a card with no energy left for it said "can't go anywhere
  // now", and only a hold on its tab and WHY? said what it lacked.
  it("says in the sheet of a card that can go nowhere what it lacks, after its name, as its hover does", () => {
    for (const size of PHONES) {
      const { store, model, box } = onPhone("fight", size, "touch");
      const l = layoutOfModel(model, box, aspectOf);
      if (l === null || !isPhoneLayout(l)) throw new Error("not a phone layout");
      const broke = { ...model, obs: null, shown: { ...pageObs(model)!, fight: { ...pageObs(model)!.fight!, energy: 0 } } } as typeof model;
      for (const card of presentedHand(model)!.hand) {
        const sheet = (why: string | null): string => {
          const drawn = createElement(PhoneSheet, { room: l.phone.sheet, card, held: false, idle: false, why, close: () => {} });
          return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, drawn))).replace(/<[^>]*>/g, "");
        };
        const why = refusal(broke, card);
        expect(why).toBe(`${card.name} costs ${card.cost} energy, and you have none left.`);
        expect(sheet(why), `${size.w}x${size.h}`).toContain(esc(why));
        expect(sheet(null)).not.toContain("energy, and you have");
        expect(sheetHolds(phoneCardSheet(l.phone.sheet).words, why, card.text), `${size.w}x${size.h}: ${card.name}'s words with why`).not.toBeNull();
      }
    }
  });

  // Regression (played by touch at 844 by 390, 2026-12-22): a card picked up covered the bar's UNDO with its sheet, so the
  // last play could not be taken back until the card was put down.
  it("has UNDO in the sheet of a card picked up", () => {
    const { store, model, box } = onPhone("fight", PHONES[0]!, "touch");
    const l = layoutOfModel(model, box, aspectOf);
    if (l === null || !isPhoneLayout(l)) throw new Error("not a phone layout");
    const drawn = createElement(PhoneSheet, { room: l.phone.sheet, card: presentedHand(model)!.hand[0]!, held: true, idle: false, why: null, close: () => {} });
    expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, drawn)))).toContain('data-control="undo"');
  });

  // Regression (last-train-phone, the touch play in Chromium at 844 by 390): with Headbutt picked up against two Heelers,
  // a tap on a Heeler's middle met its intent, which stood over the ring, and opened the intent's tooltip; the card was
  // not played. Each foe and flatcar a held card can go to now stands over the foes' intents.
  it("stands each foe and carriage a picked-up card can go to over every foe's intent", () => {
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
      // The places stand in one layer of the hand's, drawn after the table.
      const layer = tagsWith(markup.slice(markup.indexOf("data-hand=")), {}).find((t) => t.includes("z-index:"))!;
      expect(markup.indexOf(places[0]!)).toBeGreaterThan(markup.indexOf(layer));
      for (const i of intents) expect(z(layer), `${size.w}x${size.h}`).toBeGreaterThan(z(i));
    }
  });

  it("says a finger's gesture to touch and the desk's to a mouse", () => {
    const mouse = onPhone("fight", PHONES[1]!, "mouse").markup;
    const touch = onPhone("fight", PHONES[1]!, "touch").markup;
    const lines = (m: string) => tagsWith(m, { "data-fan": "hand" }).map((t) => (attr(t, "data-tip-line") ?? "").replace(/&#x27;/g, "'"));
    // Held, a tab says what its card does, whose words it has no room for: the explanation prints them from the card the
    // tab carries. Regression (a player's run, 2026-12-22): it said how a card is played and never what it does. And
    // (played, the same day) its line said them too, so a hold read them twice.
    expect(lines(touch).length).toBeGreaterThan(0);
    const tabs = tagsWith(touch, { "data-tab": null }).length;
    expect(tabs).toBe(lines(touch).length);
    expect(tagsWith(touch.slice(touch.indexOf("data-tab=")), { "data-card": null }).length).toBeGreaterThanOrEqual(tabs);
    for (const x of lines(touch)) expect(faceTexts().some((f) => x.includes(f.text)), x).toBe(false);
    for (const x of lines(mouse)) expect(faceTexts().some((f) => x.startsWith(f.text)), x).toBe(true);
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
  ["shop", "shop"],
  ["shop-remove", "shop"],
  ["shed", "shed"],
  ["run-ways", "run"],
  ["run-offDuty", "run"],
  ["run-stop", "run"],
  ["run-picked", "run"],
  ["run-berth", "run"],
  ["run-berth-carriage", "run"],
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

  it("draws every page at every phone size with a control for each action it offers, the shop's removal behind its own control", () => {
    for (const [id, region] of PAGES)
      for (const size of PHONES) {
        const { markup, model } = onPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        expect(tagsWith(markup, { "data-region": region }).length, where).toBeGreaterThan(0);
        // At the shop a card's removal and its sale are drawn only once the deck is open and the card picked (LN539; shop-removal.test.tsx, stop.test.tsx).
        const hidden = new Set(model.legal.filter((l) => (gestures(l, pageObs(model)!) as { readonly via?: readonly string[] }).via !== undefined).map((l) => l.key));
        // Copies of a card are drawn once in the shed: the control is the one a player presses for the act (gestures.tsx).
        const controlOf = (l: (typeof model.legal)[number]): string => /data-action-key="[^"]+"/.exec(JSON.stringify(gestures(l, pageObs(model)!)).replace(/\\"/g, '"'))?.[0] ?? `data-action-key="${l.key}"`;
        for (const l of model.legal) if (!hidden.has(l.key)) expect(markup, `${where}: ${l.key}`).toContain(controlOf(l));
        // No word a player reads is under the phone's least, and none is the workshop's.
        expect(smallText(markup, 11), where).toEqual([]);
        expect(workshopWord(readable(markup)), where).toBeNull();
      }
  });

  it("draws the whole act's chart across, every stop a finger's size, the ways open its controls, what a stop offers beside her and a Berth's cards in the column", () => {
    for (const id of ["run-ways", "run-offDuty", "run-picked", "run-berth", "rest"])
      for (const size of PHONES) {
        const { markup, model } = onPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        const map = mapOf(pageObs(model)?.inner)!;
        for (const s of map.stops) {
          const [t] = tagsWith(markup, { "data-stop": s.id });
          expect(t, `${where}: ${s.id}`).toBeDefined();
          const r = boxOf(t!);
          expect(Math.min(r.w, r.h), `${where}: ${s.id}`).toBeGreaterThanOrEqual(TAP);
        }
        const travels = model.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
        // Water's choice is answered before the run goes on; else the ways on are open.
        expect(travels.length > 0, where).toBe(id !== "run-offDuty");
        for (const l of travels) expect(tagsWith(markup, { "data-action-key": l.key, "data-stop-been": "next" }).length, `${where}: ${l.key}`).toBe(1);
        // The column stands for a Berth's cards; whatever else a stop offers or gave stands on the board beside her.
        const column = tagsWith(markup, { "data-region": "stop-offers" });
        expect(column.length, where).toBe(id === "run-berth" ? 1 : 0);
        if (id === "run-berth") expect(boxOf(column[0]!).x + boxOf(column[0]!).w, where).toBe(size.w - SIDE);
        expect(tagsWith(markup, { "data-region": "stop-board" }).length, where).toBe(["run-offDuty", "run-picked", "rest"].includes(id) ? 1 : 0);
      }
  });

  // Regressions: at 712 by 300 the window's foot cut every price at the shop in half (2026-12-22), and the last lines of 28
  // of the 46 fittings (2026-12-23). Every two fittings the shop may hold side by side, at every phone size.
  it("stands every price at the shop whole on the page, and every fitting's words on its plate, at every phone size", () => {
    for (const size of PHONES)
      for (const [i, one] of FITTINGS.entries()) {
        const l = shopLay(boxAt(size), 5, [one, FITTINGS[(i + 7) % FITTINGS.length]!]);
        const where = `${one.name} at ${size.w}x${size.h}`;
        for (const y of [...l.prices.map((p) => p.y), ...l.fittings.map((f) => f.price.y)]) expect(y + 24, where).toBeLessThanOrEqual(l.leave.y + 4);
        for (const f of l.fittings) {
          expect(f.px.words, where).toBeGreaterThanOrEqual(TEXT_LEAST);
          expect(f.r.x + f.r.w, where).toBeLessThanOrEqual(size.w);
        }
        const t = PLATE.phone;
        const plate = l.fittings[0]!.r;
        const lines = wrap(one.text, l.fittings[0]!.px.words * 0.95, plate.w - t.left - t.right - 2 * t.border).lines;
        expect(t.top + t.name + lines * l.fittings[0]!.px.words * PLATE.line + t.foot + 2 * t.border, where).toBeLessThanOrEqual(plate.h + 0.5);
      }
  });

  // Regression (last-train-phone, the frames in Chromium and WebKit at 750 to 932 wide): the piles' counts, the reward's
  // pay, the shop's prices and a Berth's heading were tooltips a finger opens 35 to 41 px tall.
  it("stands every tooltip and every card of a deck laid out a finger's size", () => {
    const least = (tag: string): number => {
      const px = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)px`).exec(tag)?.[1] ?? 0);
      return Math.min(Math.max(px("width"), px("min-width")), Math.max(px("height"), px("min-height")));
    };
    for (const id of [...FIGHTS, "reward", "run-berth", "run-berth-carriage", "shop", "shop-remove", "shed"])
      for (const size of PHONES) {
        const { markup } = onPhone(id, size, "touch");
        const where = `${id} ${size.w}x${size.h}`;
        // The anchors sized by their words alone: the piles' counts, the pay, the prices, a Berth's heading.
        const sized = /^(Draw pile|Discard pile|Cinders|Paid|Healed|A carriage picked up|No room for a carriage|Costs|Remove a card:)/;
        const anchors = [...markup.matchAll(/<span [^>]*tabindex="0"[^>]*>/g)].map((m) => m[0]).filter((t) => attr(t, "data-tip") !== undefined && (sized.test(attr(t, "aria-label") ?? "") || attr(t, "data-region") === "berth-head"));
        if (id === "reward" || id.startsWith("fight")) expect(anchors.length, where).toBeGreaterThan(0);
        for (const t of anchors) expect(least(t), `${where}: ${attr(t, "aria-label") ?? attr(t, "data-tip")}`).toBeGreaterThanOrEqual(TAP);
        for (const t of [...markup.matchAll(/<button [^>]*data-action-key="upgrade:[^"]*"[^>]*>/g)].map((m) => m[0])) expect(least(t), `${where}: ${attr(t, "aria-label")}`).toBeGreaterThanOrEqual(TAP);
        const picks = [...markup.matchAll(/<button [^>]*data-control="pick-out:[^>]*[;"]width:([\d.]+)px[^>]*>/g)].map((m) => Number(m[1]));
        expect(picks.length > 0, where).toBe(id === "shop-remove");
        for (const w of picks) expect(w, where).toBeGreaterThanOrEqual(TAP);
      }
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

// ---- what a finger reads and presses on a phone (last-train-phone, verify r1) -------------------------------------------

/** A colour the markup names (`var(--x)` or a hex), as the skin defines it. */
const inkOf = (v: string): string => {
  const vars = skinVars(nightLine);
  const name = /^var\((--[a-z0-9-]+)\)$/.exec(v.trim())?.[1];
  const hex = name === undefined ? v.trim() : vars[name];
  if (hex === undefined || !/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`no colour for ${v}`);
  return hex;
};
/** WCAG's contrast between two colours. */
const contrast = (a: string, b: string): number => {
  const lum = (hex: string): number => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
const styleOf = (tag: string, k: string): string | undefined => new RegExp(`(?:^|[;"])${k}:([^;"]+)`).exec(tag)?.[1];

describe("what a finger reads and presses on a phone (verify r1)", () => {
  // Regression (last-train-phone verify r1, zoom.mjs at 844 and 750 in Chromium and WebKit): the cost on every hand tab and
  // on a picked card's sheet was drawn bone on bone (the gauge's face and the paper are one ink), so no cost could be read
  // on a phone; neither the tab's tooltip nor the sheet's words say it.
  it("draws each hand card's cost in an ink that reads on its disc, on the tabs and on the sheet", () => {
    const id = FIGHTS.find((x) => frameOf(x).tags.some((t) => t.startsWith("aim:")))!;
    for (const f of ["fight", id])
      for (const size of PHONES) {
        const { markup } = onPhone(f, size, "touch");
        const discs = [...markup.matchAll(/<span [^>]*data-tab-cost=""[^>]*>/g)].map((m) => m[0]);
        const face = markup.indexOf("data-sheet-face");
        if (f === id) discs.push(/<span [^>]*data-price=[^>]*>/.exec(markup.slice(face))![0]);
        expect(discs.length, `${f} ${size.w}x${size.h}`).toBeGreaterThan(1);
        for (const d of discs) expect(d, `${f} ${size.w}x${size.h}`).toMatch(/data-price="(can|no)"/);
      }
    for (const [of, price] of Object.entries(PRICE)) expect(contrast(inkOf(price.disc), inkOf(price.figure)), of).toBeGreaterThanOrEqual(4.5);
  });

  // Regression (last-train-phone verify r1, frames.mjs): the speaker's name in a fight's opening line was drawn 2 px under
  // its words, 10 px where they stood at 12 (the Brand Inspector at 844 by 390, Clinker at 750 by 340), under the floor.
  it("draws the opening line's speaker at the phone's least or more", () => {
    let seen = 0;
    for (const f of scripted.filter((x) => x.save !== null))
      for (const size of PHONES) {
        const { markup } = onPhone(f.id, size, "touch");
        for (const m of markup.matchAll(/--fs-(sm|lg):(\d+(?:\.\d+)?)px/g)) {
          seen++;
          expect(Number(m[2]), `${f.id} ${size.w}x${size.h} --fs-${m[1]}`).toBeGreaterThanOrEqual(TEXT_LEAST);
        }
      }
    expect(seen).toBeGreaterThan(0);
  });

  // Regression (last-train-phone verify r1, handrow.mjs and a touch play stuck at 750 by 340): the hand's row always ended
  // at HIGHBALL's place, offered or not, so a hand of five scrolled with 127 px empty before END TURN, its fifth card out
  // of sight (28 of 33 fights at 750 by 340), and a tap where its tab should be met nothing.
  it("stands every card of a hand of five or fewer whole in the row, unscrolled, at the kit's phones", () => {
    let checked = 0;
    for (const id of FIGHTS)
      for (const size of PHONE_SIZES) {
        const { markup, model } = onPhone(id, size, "touch");
        if (presentedHand(model)!.hand.length > 5) continue;
        checked++;
        const zone = tagsWith(markup, { "data-zone": ZONE.hand });
        expect(zone.length).toBe(1);
        const row = boxOf(zone[0]!);
        expect(styleOf(zone[0]!, "overflow-x"), `${id} ${size.w}x${size.h}`).not.toBe("auto");
        for (const t of tagsWith(markup, { "data-hand-card": null })) {
          const r = boxOf(t);
          expect(r.x >= 0 && r.x + r.w <= row.w + 0.5, `${id} ${size.w}x${size.h}: ${attr(t, "data-hand-card")} at ${r.x}+${r.w} in ${row.w}`).toBe(true);
        }
      }
    expect(checked).toBeGreaterThan(10);
  });

  // Regression (last-train-phone verify r1, frames.mjs at every phone size): two tooltips the game draws were 40 px tall:
  // the water tower's "Healed" over a fight it ran into, and the cards on the Hangman's hook.
  it("stands the hook's cards a finger's size", () => {
    for (const size of PHONES) {
      const hook = tagsWith(onPhone("fight-hook", size, "touch").markup, { "data-hook-load": null });
      expect(hook.length, `${size.w}x${size.h}`).toBe(1);
      const r = boxOf(hook[0]!);
      expect(Math.min(r.w, r.h), `${size.w}x${size.h}`).toBeGreaterThanOrEqual(TAP);
    }
  });

  // Regression (last-train-phone verify r1, seam.mjs in Chromium and WebKit): the act seam's words stood in a column
  // centred in a window that hid what spilled, so a long line ran off its top and bottom, out of reach, and CONTINUE
  // stood over the last line (seam-1-3 at 844 by 390: the speaker wholly hidden, the first line cut).
  it("keeps every word of a scene on the page on a phone, its plate whole over CONTINUE and at 14 px or more", () => {
    const seams = scripted.filter((f) => f.id.startsWith("seam")).map((f) => f.id);
    expect(seams.length).toBeGreaterThan(0);
    for (const id of seams)
      for (const size of PHONES) {
        const markup = overOnPhone(id, size);
        const where = `${id} ${size.w}x${size.h}`;
        const drawn = [...markup.matchAll(/<div [^>]*data-say="[^"]*"[^>]*>/g)].map((m) => m[0]);
        expect(drawn.length, where).toBeGreaterThan(0);
        for (const t of drawn) expect(parseFloat(styleOf(t, "font-size")!), where).toBeGreaterThanOrEqual(14);
        expect(markup, where).toContain('data-control="scene-continue"');
        const area = { w: size.w, h: size.h - BAR_H };
        for (const f of scripted.filter((x) => x.id === id))
          for (const picture of seamPictures(pageObs(onPhone(f.id, size).model)))
            for (const at of platesOver(picture, area, true, size.h / 390)) {
              const what = `${where}: ${at.says[0]}`;
              expect(at.top, what).toBeGreaterThanOrEqual(0);
              expect(at.left, what).toBeGreaterThanOrEqual(0);
              expect(at.left + at.w, what).toBeLessThanOrEqual(area.w);
              expect(at.top + at.h, what).toBeLessThanOrEqual(area.h - 58);
            }
      }
  });

  it("stands no plate of a scene over another, on any page", () => {
    const told = scripted.flatMap((f) => (f.save === null ? [] : seamPictures(pageObs(onPhone(f.id, PHONES[0]!).model)).map((picture) => ({ id: f.id, picture }))));
    let twice = 0;
    for (const { id, picture } of told)
      for (const [w, h] of [[1728, 934], [1024, 768], [1920, 1080], [712, 300], [844, 390], [932, 430]] as const) {
        const phone = h < 500;
        const all = platesOver(picture, { w, h: h - (phone ? BAR_H : 37) }, phone, phone ? h / 390 : h / 934);
        if (new Set(all.map((x) => x.by)).size < all.length) twice++;
        for (const [i, a] of all.entries()) {
          const where = `${id} at ${w}x${h}: ${a.says[0]}`;
          expect(Math.min(a.left, a.top), where).toBeGreaterThanOrEqual(0);
          expect(a.left + a.w, where).toBeLessThanOrEqual(w);
          for (const b of all.slice(i + 1)) expect(a.left + a.w <= b.left || b.left + b.w <= a.left || a.top + a.h <= b.top || b.top + b.h <= a.top, `${where} / ${b.says[0]}`).toBe(true);
        }
      }
    expect(twice, "scenes one speaks in twice").toBeGreaterThan(0);
  });

  // Regression (last-train-phone verify r1, plate3.mjs in Chromium and WebKit): with a card held for a foe aboard a
  // carriage, the sheet covers most of its ring, and a tap on the lower half of its plate met the plate's Strength chip and
  // opened it; the card was not played. Its statuses wrap to a taller box than its layout's (64 px tall in Chromium, 50 in
  // WebKit), so the plate itself takes the tap too, and its explainers let it through.
  it("lets a tap anywhere on a foe's plate play a held card at it", () => {
    const { model } = onPhone("fight-aboard", PHONES[1]!, "touch");
    const plays = model.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "play" && l.action.action.target !== null ? [{ key: l.key, ...l.action.action }] : []));
    expect(plays.length).toBeGreaterThan(0);
    const screen = pageObs(model)!.inner.screen;
    const strong = new Set((screen.view === "encounter" ? screen.enemies : []).flatMap((e) => ((e.statuses["grit" as never] ?? 0) > 0 ? [e.uid] : [])));
    const card = plays[0]!.card as unknown as number;
    expect(plays.some((p) => (p.card as unknown as number) === card && strong.has(p.target!)), "a foe with Strength to play it at").toBe(true);
    const aim = (s: Parameters<NonNullable<Parameters<typeof drawnAt>[4]>>[0]) => s.send({ kind: "local", msg: { t: "aim", card } });
    for (const size of PHONES) {
      const { markup } = onPhone("fight-aboard", size, "touch", aim);
      const where = `${size.w}x${size.h}`;
      expect(markup, where).toContain(`<style>${HELD_AT_RULE}</style>`);
      for (const p of plays.filter((x) => (x.card as unknown as number) === card)) {
        const at = markup.indexOf(`data-plate-of="e${String(p.target)}"`);
        expect(at, where).toBeGreaterThan(0);
        // The plate stands in its foe's box marked as held at, with nothing of another foe between.
        const held = markup.lastIndexOf(`${HELD_AT}=""`, at);
        expect(held, where).toBeGreaterThan(0);
        expect(markup.slice(held, at).includes("data-plate-of="), where).toBe(false);
        // Ringed once, by the hand's place round the foe and its plate.
        const tag = markup.slice(markup.lastIndexOf("<div", at), markup.indexOf(">", at) + 1);
        expect(styleOf(tag, "outline"), where).toBeUndefined();
        expect(markup.split(`data-spot="${DROP.foe(p.target as unknown as number)}"`), where).toHaveLength(2);
        // Inside it, the play itself and the explainers the rule lets a tap through (its Strength among them).
        const end = markup.indexOf("data-plate-of=", at + 1);
        const inside = markup.slice(at, end < 0 ? undefined : end);
        expect(inside, where).toContain(`data-action-key="${p.key}"`);
        const explainers = [...inside.matchAll(/<[a-z]+ [^>]*data-tip="([^"]*)"[^>]*>/g)].filter((m) => !m[0].includes("data-action-key")).map((m) => m[1]);
        expect(explainers.includes("Strength"), where).toBe(strong.has(p.target!));
      }
      // Put down, the plate explains again: no rule, no mark.
      const rest = onPhone("fight-aboard", size, "touch").markup;
      expect(rest.includes(HELD_AT_RULE) || rest.includes(`${HELD_AT}=`), where).toBe(false);
    }
    // The desk's plates are as they were.
    const desk = drawnAt("fight-aboard", { w: 1440, h: 900 }, "desk", "mouse", aim).markup;
    expect(desk.includes(HELD_AT_RULE) || desk.includes(`${HELD_AT}=`)).toBe(false);
  });

  // Regression (last-train-phone verify r1, frames.mjs): with ten flatcars a free flatcar's explainer stood 43.5 wide at
  // 750 by 340 and 43 tall at 712 by 300, under a finger's size.
  it("stands every free flatcar's explainer a finger's size, ten flatcars at the smallest phone", () => {
    for (const size of PHONES) {
      const free = tagsWith(onPhone("fight-ten-flatcars", size, "touch").markup, { "data-free-flatcar": null }).map(boxOf);
      expect(free.length, `${size.w}x${size.h}`).toBeGreaterThan(2);
      for (const r of free) expect(Math.min(r.w, r.h), `${size.w}x${size.h}`).toBeGreaterThanOrEqual(TAP);
    }
  });

  // The shop's way back from the open deck is the harness's (harness-mend, page.ts WAY_BACK): [data-control="back"].
  it("marks the way back from the shop's open deck as the harness reads it", () => {
    for (const size of PHONES) expect(tagsWith(onPhone("shop-remove", size, "touch").markup, { "data-control": "back" }).length, `${size.w}x${size.h}`).toBe(1);
    expect(tagsWith(drawnAt("shop-remove", { w: 1440, h: 900 }, "desk").markup, { "data-control": "back" }).length).toBe(1);
  });
});

// ---- what a finger reads on a phone (last-train-phone, verify r2) ---------------------------------------------------------

describe("what a finger reads on a phone (verify r2)", () => {
  const INTROS = scripted.filter((f) => f.id === "intro" || f.id.startsWith("intro-")).map((f) => f.id);
  const within = (r: { x: number; y: number; w: number; h: number }, o: { x: number; y: number; w: number; h: number }): boolean => r.x >= o.x - 0.5 && r.y >= o.y - 0.5 && r.x + r.w <= o.x + o.w + 0.5 && r.y + r.h <= o.y + o.h + 0.5;

  // Regression (last-train-phone verify r2, intro.mjs and textcover.mjs in Chromium and WebKit): the shell drew the run's
  // introduction over the whole box and the run bar stood over it (LN294), so the first line of its second screen lay
  // under the bar at 750 by 340 ("and then, to add insult to injury, went to", y 35 to 52 under the bar's 0 to 48), two
  // lines at 712 by 300, and the picture's top with them; the words' column did not scroll, so nothing brought them out.
  it("stands the run's introduction under the run bar, every screen's lines whole beside its picture at the kit's phones", () => {
    expect(INTRO_LINES.length).toBe(INTRO.screens!.length);
    for (const size of PHONES) {
      const l = phoneIntroLayout(size, INTRO_LINES);
      const where = `${size.w}x${size.h}`;
      expect(l.room.y, where).toBeGreaterThanOrEqual(BAR_H);
      expect(l.room.y + l.room.h, where).toBeLessThanOrEqual(size.h);
      for (const r of [l.picture, l.lines, l.controls]) expect(within(r, l.room), `${where} ${JSON.stringify(r)}`).toBe(true);
      expect(l.picture.x + l.picture.w, where).toBeLessThanOrEqual(l.lines.x);
      expect(Math.max(l.picture.y + l.picture.h, l.lines.y + l.lines.h), where).toBeLessThanOrEqual(l.controls.y);
      expect(l.controls.h, where).toBeGreaterThanOrEqual(TAP);
      expect(l.namePx, where).toBeGreaterThanOrEqual(TEXT_LEAST);
      // At the kit's four phones every screen's words stand whole, at 14 px or more; at the shell's smallest they may scroll.
      if (PHONE_SIZES.some((x) => x.w === size.w && x.h === size.h)) {
        expect(l.fits, where).toBe(true);
        expect(l.px, where).toBeGreaterThanOrEqual(14);
      }
    }
  });

  it("brings, with the run bar, the rule that stands the shell's introduction in those parts on a phone, and none on the desk", () => {
    expect(INTROS.length).toBe(INTRO.screens!.length);
    for (const id of INTROS)
      for (const size of PHONES) {
        const where = `${id} ${size.w}x${size.h}`;
        const { markup, store, box } = drawnAt(id, size, "phone", "touch");
        const rule = introRule(phoneIntroLayout(size, INTRO_LINES));
        const style = /<style data-intro-room="">([^<]*)<\/style>/.exec(markup)?.[1];
        expect(style, where).toBeDefined();
        expect(style!.replace(/&gt;/g, ">"), where).toBe(rule);
        expect(rule, where).toContain(`padding-top:${BAR_H + 12}px !important`.replace(":", ": "));
        // The shell's introduction drawn there has the parts the rule names: the introduction, its picture, and beside
        // the picture the box that holds every line of the screen, before SKIP and CONTINUE.
        const at = store.getSnapshot().shell.introAt;
        const intro = renderToStaticMarkup(
          createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(IntroPanel, { intro: INTRO, at, box, level: "off", frame: null, onGo: () => undefined, onSkip: () => undefined }))),
        );
        expect(tagsWith(intro, { "data-region": "intro", "data-intro-screen": String(at + 1) }).length, where).toBe(1);
        const pic = intro.indexOf('data-region="intro-picture"');
        expect(pic, where).toBeGreaterThan(0);
        const shut = intro.indexOf("</div>", pic) + "</div>".length;
        expect(intro.slice(pic, shut).includes("<div", 1), where).toBe(false);
        expect(intro.startsWith("<div", shut), where).toBe(true);
        const beside = intro.slice(shut, intro.indexOf('data-control="intro-skip"'));
        for (const line of INTRO_LINES[at]!) expect(beside, where).toContain(esc(line.text));
      }
    // The desk draws no such rule.
    for (const size of [{ w: 1440, h: 900 }, { w: 1024, h: 768 }]) expect(drawnAt(INTROS[1]!, size, "desk").markup.includes("data-intro-room"), `${size.w}x${size.h}`).toBe(false);
  });

  // Regression (last-train-phone verify r1 13 and r2, textcover.mjs at every phone size): a held card's sheet stood over
  // the whole run bar, and while a card was held the run's money lay under the card's face (LN294: the money on screen
  // at every point of a run).
  it("leaves the run's money in sight beside a held card's sheet", () => {
    const aims = scripted.filter((f) => f.tags.some((t) => t.startsWith("aim:"))).map((f) => f.id);
    expect(aims.length).toBeGreaterThan(0);
    for (const id of aims)
      for (const size of PHONES) {
        const where = `${id} ${size.w}x${size.h}`;
        const { markup } = onPhone(id, size, "touch");
        const sheet = tagsWith(markup, { "data-region": "sheet" });
        expect(sheet.length, where).toBe(1);
        // The money as the bar draws it at its left: the bar's padding, then its item (a tap wide at least: the glyph, its gap, the digits).
        const money = new RegExp(`data-value-of="${VALUE.gold}">(\\d+)<`).exec(markup)?.[1];
        expect(money, where).toBeDefined();
        const right = 12 + Math.max(TAP, 18 + 5 + textW(money!.length, 16, "digits"));
        expect(boxOf(sheet[0]!).x, where).toBeGreaterThanOrEqual(right);
        expect(boxOf(sheet[0]!).x, where).toBe(MONEY_ROOM);
        // The day's item, under the sheet, is not drawn, so no sliver of its flag stands at the sheet's edge.
        expect(markup, where).not.toMatch(/aria-label="Day \d+ of \d+"/);
      }
    for (const id of aims) expect(drawnAt(id, { w: 1440, h: 900 }, "desk").markup, id).toMatch(/aria-label="Day \d+ of \d+"/);
  });

  // Regression (last-train-phone verify r2, labels.mjs at 844, 800 and 750 in Chromium and WebKit): with Settings > Names
  // on, the gauge's name stood beside its count, the gauge 138 px wide in its 92 px place: 11 px off the window's left,
  // over the draw pile, the name cut to "ENER".
  it("prints the gauge's name on its dial with Names on, so the gauge keeps its place's width", () => {
    const names = (s: Parameters<NonNullable<Parameters<typeof drawnAt>[4]>>[0]) => s.setSettings({ labels: true });
    // The gauge's markup: from its tooltip's anchor to the end of its count.
    const gaugeOf = (markup: string): string => {
      const at = markup.search(/<span [^>]*aria-label="Energy( \d+)?"/);
      expect(at).toBeGreaterThan(0);
      return markup.slice(at, markup.indexOf("</span></span>", markup.indexOf(`data-value-of="${VALUE.energy}"`, at)) + 7);
    };
    for (const size of PHONES) {
      const where = `${size.w}x${size.h}`;
      const g = gaugeOf(onPhone("fight", size, "touch", names).markup);
      // The name inside the dial's own box (56 by 44), before the needle; nothing after the count.
      const dial = g.indexOf("width:56px;height:44px");
      const name = g.indexOf('data-label-of="energy"');
      expect(dial, where).toBeGreaterThan(0);
      expect(name, where).toBeGreaterThan(dial);
      expect(name, where).toBeLessThan(g.indexOf("data-needle"));
      expect(g.slice(g.indexOf(`data-value-of="${VALUE.energy}"`)).includes("data-label-of"), where).toBe(false);
    }
    // The desk's gauge names it beside the count, as before.
    const desk = gaugeOf(drawnAt("fight", { w: 1440, h: 900 }, "desk", "mouse", names).markup);
    expect(desk.indexOf('data-label-of="energy"')).toBeGreaterThan(desk.indexOf(`data-value-of="${VALUE.energy}"`));
  });
});
