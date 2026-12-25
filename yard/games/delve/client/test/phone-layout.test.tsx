// The phone arrangement's tests (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1, 1.2): every page's parts on every
// phone box from 712 by 300 to 932 by 430 (the shell's FORMS.phone) stand inside the box, none over another, every tap target a finger's size,
// no text under 11 px and no card's rules under 12; the raised card's words hold the pool's longest words; the hand's
// tabs hold whole names; the stage keeps its figures at least the desk's least. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/phone-layout.test.tsx

import { describe, expect, it } from "vitest";
import { gameForRun } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { game } from "../../content/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { cardText, faceWords, levelName } from "../../mechanics/course/words.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { HERO } from "../shape.tsx";
import { hitRoom, tallOf } from "../table.tsx";
import { PARTNERS } from "../../content/seeds.ts";
import { STALL_WHYS } from "./stall-whys.ts";
import { TEXT_MORE } from "../../../../packages/shell/src/theme/text.ts";
import { OPENING_RULE, OPENING_STORY } from "../views.tsx";
import { bufferSize } from "../skin/theatre.tsx";
import { STAGE_CAPS, stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import { overPlates } from "../fight.tsx";
import { FOE_PLATE_LEAST, HERO_PLATE_W, HERO_SHARE, READ_FACE_LEAST, SHEET_FACE_LEAST, nameNeed, phoneCardSheet, phoneFightLayout, phoneHandSlots, phoneHitRoom, phoneRefusal, sheetHolds, AWAY_OVER, INTENT_PRESS_TOP, TAB_BORDER, TAB_FIRST, TAB_GAP, TAB_NAME, TAB_PAD_Y } from "../phone/fight.tsx";
import { firstStands } from "../phone/hand.tsx";
import { frameCell } from "../card.tsx";
import { PICKED_TOP, SMALL, pickedAt, smallName, smallTall } from "../phone/small.tsx";
import { capsEms, nameEms } from "../type.ts";
import { NARROW, WIDE, WIDEST, boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { titleOf } from "../../../../packages/shell/src/ui/card/name.ts";
import { SIGNS, cardHigh, laidIn, onBlock, smallCard } from "../choice-signs.tsx";
import { engine } from "../engine.tsx";
import { besideHer, hersIn, onMap } from "../frame/herself.tsx";
import { LOOK, spotsOn } from "../places.tsx";
import { cardFaceAt } from "../wiki.tsx";
import { eventAt } from "./event-at.ts";
import { EVENTS } from "../../content/events.ts";
import { atDigs, digPage, digStep } from "../../test/helpers/dig-site.ts";
import { byHer, digLayout, pressRect, signsRoom } from "../dig.tsx";
import { BESIDE, COL_W, DRAWER_TAB, MAP_STOP, besideOffer, PAIRS_LINES_H, SHELF_CUT, phoneDrawerLayout, phoneFightPage, phoneNightLayout, phonePopout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout, sheetParts } from "../phone/pages.tsx";
import type { Page, Part } from "../phone/rect.tsx";
import { LIP, PAST, STONE, phoneRoom } from "../frame/room.ts";
import { SKIP_H, skipLift } from "../slabs.tsx";
import { PHONE_NARROW, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, inside, least, meets, wrap } from "../phone/rect.tsx";

// ---- the boxes and the pool --------------------------------------------------------------------------------------

/** The phone boxes: a grid from the narrowest to the widest, both ways, and the four the kit names. */
const SIZES: readonly Size[] = (() => {
  const out: Size[] = [...PHONE_SIZES];
  for (let w = PHONE_NARROW.w; w <= PHONE_WIDE.w; w += 34) for (let h = PHONE_NARROW.h; h <= PHONE_WIDE.h; h += 18) out.push({ w, h });
  out.push(PHONE_WIDE, { w: PHONE_NARROW.w, h: PHONE_WIDE.h }, { w: PHONE_WIDE.w, h: PHONE_NARROW.h });
  return out;
})();
const at = (s: Size): string => `${s.w}x${s.h}`;

const played = gameForRun(game, {});
const CARDS = Object.values(played.content.cards);
/** Every card's name, longest first: the hand's worst. */
const NAMES = [...new Set(CARDS.map((c) => c.name))].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
/** How many blocks a card of this name takes. */
const wideOf = (name: string): number => ((c) => cardWidth(c, cardData(played, c.id)!, courseTuning(played)))(CARDS.find((c) => c.name === name)!);

/**
 * The longest words a raised card's sheet says, at any tier: what a laid card's words say (table.tsx `faceOf`), the
 * row's raise first, the ore dug so far at its longest, and the peek's line (which the phone says in its
 * own words, no longer than the desk's).
 */
const LONGEST = (() => {
  let worst = { name: "", text: "" };
  const top = TIER_NAMES.length - 1;
  for (const c of CARDS)
    for (let tier = 0; tier <= top; tier++) {
      const t = cardText(played, c, tier);
      if (t === null) continue;
      const data = cardData(played, c.id);
      const dug = data !== null && (data.wall?.healthPer?.count === "oreDug" || data.ops.some((op) => op.op === "hitPer" && (op.count === "oreDug" || op.count === "oreBeyond"))) ? " So far you have dug 999 ore beyond the seam's own in this fight." : "";
      const text = `This Work raises it to ${levelName(top)}. ${t}${dug}`;
      if (text.length > worst.text.length) worst = { name: c.name, text };
    }
  return worst;
})();
/** The longest name, as a sheet's title. */
const LONGEST_NAME = NAMES[0]!;

/** The longest keepsake's name and words (its `says`), as its row says them, and in letters. */
const RELIC_TEXT = Object.values(played.content.relics ?? {})
  .map((r) => `${r.name} — ${r.says ?? ""}`)
  .reduce((a, b) => (b.length > a.length ? b : a), "");
const RELIC_CHARS = RELIC_TEXT.length;

/** The reward's opening lines, in letters. */
/** What each of the first morning's pairs says under its cards. */
const LINES = Object.values(PARTNERS).flatMap((ps) => ps.map((p) => p.says));
const OPENING_CHARS = OPENING_STORY.length + 1 + OPENING_RULE.length;

// A keepsake's words are read: the pool's are a hundred letters and more (Every Colour of Stone, the Mossy Stone).
it("reads the keepsakes' words", () => expect(RELIC_CHARS).toBeGreaterThan(100));

// ---- the rules every page keeps -------------------------------------------------------------------------------------

/** Whether `a` stands in `b` by the `in` names, at any depth. */
function within(parts: readonly Part[], a: Part, b: Part): boolean {
  for (let p: Part | undefined = a; p?.in !== undefined; p = parts.find((x) => x.name === p!.in)) if (p.in === b.name) return true;
  return false;
}

/** What breaks the phone's rules on a page: an empty list when nothing does. */
function broken(page: Page): string[] {
  const out: string[] = [];
  const { size, parts } = page;
  const names = new Set<string>();
  for (const p of parts) {
    if (names.has(p.name)) out.push(`${p.name}: two parts of this name`);
    names.add(p.name);
    if (!inside(p.r, size)) out.push(`${p.name} ${JSON.stringify(p.r)} stands outside ${at(size)}`);
    if (!(p.r.w > 0 && p.r.h > 0)) out.push(`${p.name} has no area`);
    if ((p.kind === "control" || p.kind === "explain") && least(p.r) < TAP - 0.001) out.push(`${p.name}, a tap target, is ${Math.round(least(p.r))} px on its smaller side`);
    if (p.px !== undefined && p.px < (p.rules === true ? RULES_LEAST : TEXT_LEAST)) out.push(`${p.name}'s text is ${p.px} px`);
    if (p.in !== undefined) {
      const box = parts.find((x) => x.name === p.in);
      if (box === undefined) out.push(`${p.name} stands in ${p.in}, which the page has not`);
      else if (!inside({ x: p.r.x - box.r.x, y: p.r.y - box.r.y, w: p.r.w, h: p.r.h }, box.r)) out.push(`${p.name} ${JSON.stringify(p.r)} stands out of ${p.in} ${JSON.stringify(box.r)}`);
    }
  }
  for (let i = 0; i < parts.length; i++)
    for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i]!;
      const b = parts[j]!;
      if ((a.layer ?? 0) < 0 || (a.layer ?? 0) !== (b.layer ?? 0)) continue;
      if (meets(a.r, b.r) && !within(parts, a, b) && !within(parts, b, a)) out.push(`${a.name} ${JSON.stringify(a.r)} stands over ${b.name} ${JSON.stringify(b.r)}`);
    }
  return out;
}

const keep = (page: Page, what: string): void => expect(broken(page), `${what} at ${at(page.size)}`).toEqual([]);
/** What a page beside her has for its own things, she at its left. */
const past = (s: Size): Size => phoneRoom(s, PAST);

// ---- the fight ---------------------------------------------------------------------------------------------------

describe("the fight on a phone", () => {
  it("keeps Wren's hit room to the desk's sums (table.tsx `hitRoom`)", () => {
    for (const s of SIZES) for (const h of [60, 90, 120, 160]) expect(phoneHitRoom(s.w, h)).toBeCloseTo(hitRoom(s.w, h), 6);
  });

  it("stands every part inside the box, none over another, every tap a finger's size, at every size and count", () => {
    for (const s of SIZES)
      for (const names of [false, true])
        for (let k = 1; k <= 5; k++)
          for (let told = 0; told <= 3; told++)
            for (const len of [4, 5, 6, 7, 8, 10, 12]) {
              const foes = Array.from({ length: k }, (_, i) => i + 1);
              const l = phoneFightLayout({ size: s }, foes, told, len, 0, { tall: foes.map(() => tallOf("delve_wolf")) }, Math.max(k, 4), k, names);
              keep(phoneFightPage(l, { hand: NAMES.slice(0, 7), takes: NAMES.slice(0, 7).map(wideOf), raised: false }), `${k} foes, ${told} told, ${len} blocks, Names ${names}`);
              // Each foe's plate holds "999/999" and its Guard; the figures stand on the page; told arrivals in the rim.
              for (const f of l.figures.slice(1)) expect(f.plate.w, `${at(s)} ${k} foes`).toBeGreaterThanOrEqual(FOE_PLATE_LEAST);
              for (const f of [...l.figures, ...l.told]) expect(f.feet.y - f.height, `${at(s)} ${f.id}'s head`).toBeGreaterThanOrEqual(0);
              // A foe's intent over its head stands on the page too; with Names on its chip is a finger tall, its name in
              // it (the shell's `chipRoom`). Regression (delve-merge, 2026-12-20): with Names on the chips stood 14 px into
              // the bar at 750 by 340, a foe's "Hidden" over the deck's button. Without Names its chip is pressed a tap high
              // round its ink: that press stands on the page too (the phone checks, 2026-12-20: a tall foe's chip took the
              // foot of the act's and the deck's presses from a finger).
              for (const f of l.figures.slice(1)) expect(f.intent.y - (names ? TAP : INTENT_PRESS_TOP), `${at(s)} ${f.id}'s intent, Names ${names}`).toBeGreaterThanOrEqual(0);
              for (const f of l.told) expect(f.feet.x >= l.rim.x && f.feet.x <= l.rim.x + l.rim.w, `${at(s)} ${f.id} in the rim`).toBe(true);
              // Wren stands where her hit pose has room behind her.
              const hero = l.figures[0]!;
              expect(hero.id).toBe(HERO);
              expect(hero.feet.x).toBeGreaterThanOrEqual(hitRoom(s.w, hero.height) - 0.5);
            }
  });

  // The stage's floor: room for Wren at the desk's least share of the screen (screen.figure-size) at her share of the
  // figures' room, and the gap over her head, on every phone from a phone's Chrome (300 tall) up, Names on or off.
  it("keeps the stage's figures at least the desk's least, and the stage at least what holds Wren at it", () => {
    for (const s of SIZES)
      for (const names of [false, true])
        for (let k = 1; k <= 5; k++) {
          const foes = Array.from({ length: k }, (_, i) => i + 1);
          const l = phoneFightLayout({ size: s }, foes, 0, 6, 0, { tall: foes.map(() => tallOf("delve_wolf")) }, k, k, names);
          const tallest = Math.max(...l.figures.map((f) => f.height));
          expect(tallest / s.h, `${at(s)}, ${k} foes, Names ${names}`).toBeGreaterThanOrEqual(FIGURE_LEAST);
          expect(l.stage.h, `${at(s)}, Names ${names}`).toBeGreaterThanOrEqual(Math.ceil((FIGURE_LEAST * s.h) / HERO_SHARE) + 4);
        }
  });

  it("keeps a block a finger's size at every length, and scrolls a course its window cannot hold", () => {
    for (const s of SIZES)
      for (let len = 4; len <= 14; len++) {
        const l = phoneFightLayout({ size: s }, [1, 2], 0, len, 0);
        expect(l.course.block, `${at(s)} ${len} blocks`).toBeGreaterThanOrEqual(TAP);
        const span = len * l.course.block + (len - 1) * l.course.gap;
        expect(l.phone.scrolls, `${at(s)} ${len} blocks`).toBe(span > l.phone.courseView.w + 0.5);
        // The desk's eight never scroll: a course no prop has widened stands whole.
        if (len <= 8) expect(l.phone.scrolls, `${at(s)} ${len} blocks`).toBe(false);
      }
  });

  it("raises a card over the stage and leaves the course, Work and the hand live under it", () => {
    for (const s of SIZES)
      for (const names of [false, true]) {
        const l = phoneFightLayout({ size: s }, [1, 2, 3], 1, 6, 0, {}, 4, 3, names);
        const page = phoneFightPage(l, { hand: NAMES.slice(0, 7), takes: NAMES.slice(0, 7).map(wideOf), raised: true });
        keep(page, `a raised card, Names ${names}`);
        const sheet = phoneCardSheet(l.phone.sheet);
        for (const live of [l.phone.courseView, l.work, l.hand, l.undo, l.phone.piles]) expect(meets(sheet.box, live), `${at(s)} the sheet over ${JSON.stringify(live)}`).toBe(false);
      }
  });

  it("stands a refused lay's words inside the box over the plates, on every block", () => {
    for (const s of SIZES) {
      const l = phoneFightLayout({ size: s }, [1, 2], 0, 8, 0);
      for (let b = 0; b < 8; b++) {
        const r = phoneRefusal(l, b);
        expect(inside(r, s), `${at(s)} block ${b + 1}`).toBe(true);
        expect(meets(r, l.phone.courseView)).toBe(false);
      }
    }
  });
});

// ---- the read face ---------------------------------------------------------------------------------------------------

describe("a raised card on a phone", () => {
  it(`holds the pool's longest words (${LONGEST.name}, ${LONGEST.text.length} letters with a laid card's lines) at 12 px or more, beside a face at least ${SHEET_FACE_LEAST} wide`, () => {
    expect(LONGEST.text.length).toBeGreaterThan(150);
    for (const s of SIZES) {
      const l = phoneFightLayout({ size: s }, [1, 2, 3], 0, 6, 0, {}, 4, 3, true);
      for (const room of [l.phone.sheet, { x: 0, y: 0, w: s.w, h: s.h }]) {
        const sheet = phoneCardSheet(room);
        expect(sheet.face.w, at(s)).toBeGreaterThanOrEqual(SHEET_FACE_LEAST);
        expect(sheet.peek.w).toBe(sheet.face.w);
        const px = sheetHolds(sheet.words, LONGEST_NAME, LONGEST.text);
        expect(px, `${at(s)} words ${JSON.stringify(sheet.words)}`).not.toBeNull();
        expect(px!).toBeGreaterThanOrEqual(RULES_LEAST);
        keep({ size: s, parts: sheetParts(sheet, 0) }, "the sheet alone");
      }
    }
  });

  it("holds every card's words at every tier in the narrowest phone's fight sheet at 12 px or more", () => {
    const l = phoneFightLayout({ size: PHONE_NARROW }, [1, 2, 3, 4, 5], 3, 12, 0, {}, 5, 5, true);
    const sheet = phoneCardSheet(l.phone.sheet);
    for (const c of CARDS)
      for (let tier = 0; tier < TIER_NAMES.length; tier++) {
        const t = cardText(played, c, tier);
        if (t !== null) expect(sheetHolds(sheet.words, c.name, t), `${c.name} at level ${tier}`).not.toBeNull();
      }
  });
});

// ---- the hand --------------------------------------------------------------------------------------------------------

/** Every card as its face says it, at the levels a forge gives it. */
const SAID = CARDS.flatMap((c) => ((data) => (data === null ? [] : [1, 2, 3].map((tier) => (({ first, rest }) => ({ title: c.name, upgraded: tier > 1, plus: tier - 1, first, text: rest.join("\n") }))(faceWords(c.name, data, tier, courseTuning(played))))))(cardData(played, c.id)));

// As asked, 2026-12-23: a card picked up shows its name and all its words, small, in one fixed place over her side of the
// stage, never over a foe, a next move, a plate or a block; it grows upward, never the letters smaller.
describe("the small card of a card picked up", () => {
  it("stands over Wren, every card with its foot in the same place, whole on the page and clear of the foes, the plates and the blocks", () => {
    expect(SAID.length).toBeGreaterThan(300);
    const wider: string[] = [];
    // The lowest page it was looked at on besides: its foot lay on her plate there.
    for (const s of [...PHONE_SIZES, { w: 712, h: 300 }])
      for (const n of [1, 2, 3, 4]) {
        const l = phoneFightLayout({ size: s }, Array.from({ length: n }, (_, i) => i + 1), 0, 8, 0);
        const hero = l.figures.find((f) => f.id === HERO)!, foes = Math.min(...l.figures.filter((f) => f.id !== HERO).map((f) => f.plate.x)), plates = Math.min(...l.figures.map((f) => f.plate.y));
        for (const c of SAID) {
          const r = pickedAt(l, c, foes), as = `${at(s)} ${n} foes, ${c.title}`;
          expect([r.x, r.y + r.h], as).toEqual([hero.plate.x, plates - 4]);
          expect(r.y, as).toBeGreaterThanOrEqual(PICKED_TOP);
          expect(r.x + r.w, as).toBeLessThan(foes);
          // Its words end over her plate; the reckoning's letters are generous, and lower pages stand on the browser's own.
          if (s.h >= 360) expect(smallTall(c, r.w, r.low), as).toBeLessThanOrEqual(r.h);
          if (r.w > hero.plate.w) wider.push(`${c.title} ${at(s)}`);
        }
      }
    // Where the page has the height for it, none is wider than her plate.
    expect([...new Set(wider)].filter((x) => x.endsWith("932x430"))).toEqual([]);
  });

  it("has every name whole on one line, at 11 px or more, there and over a finger", () => {
    for (const w of [SMALL.held, HERO_PLATE_W]) for (const name of NAMES) expect(nameEms(name) * smallName({ title: name, upgraded: false }, w), `${name} at ${w}`).toBeLessThanOrEqual(w - 2 * (SMALL.frame + SMALL.pad.x));
  });
});

describe("the hand on a phone", () => {
  const check = (s: Size, hand: readonly string[]) => {
    const l = phoneFightLayout({ size: s }, [1, 2], 0, 6, 0), takes = hand.map(wideOf);
    const tabs = phoneHandSlots(l, hand, takes);
    tabs.slots.forEach((r, i) => {
      expect(r.w, `${at(s)} ${hand.length} cards, tab ${i + 1}`).toBeGreaterThanOrEqual(TAP);
      expect(r.w, `${at(s)} ${hand.length} cards: "${hand[i]}" whole on one line`).toBeGreaterThanOrEqual(nameNeed(hand[i]!, tabs));
      if (i > 0) expect(r.x).toBeGreaterThanOrEqual(tabs.slots[i - 1]!.x + tabs.slots[i - 1]!.w);
    });
    // Its name at the height it is drawn at, and what it does first under it, stand inside the tab's padding and border.
    expect(tabs.lh + tabs.first).toBeLessThanOrEqual(l.hand.h - 2 * (TAB_PAD_Y + TAB_BORDER));
    expect(tabs.px).toBeGreaterThanOrEqual(TAB_NAME.least);
    return tabs;
  };
  /** The longest names of the cards one block wide: a full hand's worst. */
  const ONES = NAMES.filter((x) => wideOf(x) === 1);

  it("holds every name whole on its tab, a finger wide a block, for every hand from 0 to 14 of the pool's longest names", () => {
    for (const s of SIZES) for (const names of [NAMES, ONES]) for (let n = 0; n <= 14; n++) check(s, names.slice(0, n));
  });

  // As asked, 2026-12-23: a card as wide as the blocks it takes, on a phone too.
  it("draws each tab as wide as the blocks its card takes, one, two or three", () => {
    for (const s of SIZES) {
      const { slots } = phoneHandSlots(phoneFightLayout({ size: s }, [1], 0, 6, 0), ["Pick", "Pick", "Pick"], [1, 2, 3]);
      const one = slots[0]!.w + TAB_GAP;
      for (const [i, r] of slots.entries()) expect(Math.abs(r.w + TAB_GAP - (i + 1) * one), at(s)).toBeLessThanOrEqual(i + 1);
    }
  });

  it("shows a dealt hand of nine blocks whole in sight with every card's sign, on a phone 340 tall and more", () => {
    for (const s of SIZES.filter((x) => x.w >= 746 && x.h >= 340)) {
      const step = Math.floor(ONES.length / 9);
      for (let from = 0; from < step; from++) {
        // Nine of the pool, long names and short ones; the nine longest of all scroll.
        const hand = Array.from({ length: 9 }, (_, i) => ONES[from + i * step]!), tabs = check(s, hand);
        expect(tabs.scrolls, `${at(s)} from ${hand[0]}`).toBe(false);
        expect(tabs.first, `${at(s)} from ${hand[0]}`).toBeGreaterThanOrEqual(TAB_FIRST.least);
      }
    }
  });

  // Regression (seen by finger at 844 by 390, 2026-12-24): the foot of the g of "Light" lay on the card's lower edge, where a
  // word with a number beside it stood whole; and lifted over that edge, it lay on the stone the card stands in.
  it("has the first word of every card whole over the stone its tab stands in, with a number beside it or none", () => {
    // The stone comes three of the frame's cells up before the tab (frame.tsx `Lip`), at a phone's one to three pixels to a px.
    const stone = Math.max(...[1, 2, 3].map((px) => 3 * frameCell(px, true))) - TAB_BORDER;
    const firsts = ["Light", "Dig 2", ...new Set(SAID.map((c) => c.first))].filter((x) => x !== "");
    expect(firsts.filter((x) => !/\d/.test(x)).length).toBeGreaterThan(1);
    for (const first of firsts)
      for (const high of [TAB_FIRST.least, TAB_FIRST.most]) {
        const { px, foot } = firstStands(first, 90, high), line = 0.14 * px * (/\d/.test(first) ? 1.3 : 1);
        // The lowest letter of the typeface hangs 0.213 of its size under the line.
        expect(foot + line - 0.213 * px, `${first} in ${high}`).toBeGreaterThanOrEqual(stone + 1);
      }
  });

  it("says what each card does in a row that scrolls too, on a phone whose tabs are tall enough", () => {
    const tabs = check({ w: 844, h: 390 }, NAMES.slice(0, 14));
    expect([tabs.scrolls, tabs.first >= TAB_FIRST.least]).toEqual([true, true]);
  });
});

// ---- the other pages ---------------------------------------------------------------------------------------------

describe("the pages on a phone", () => {
  it("draws the act's map across with every stop a finger's size, and the run page whole", () => {
    for (const s of SIZES)
      for (const tiles of [0, 3, 12])
        for (const leftover of [0, 1]) {
          const run = phoneRunLayout(phoneRoom(s, onMap({ size: s }).past), { tiles, leftover, rows: 7, widest: 3 });
          keep(run, `the run page, ${tiles} tiles, ${leftover} leftover`);
          expect(run.stop).toBeGreaterThanOrEqual(MAP_STOP.least);
        }
  });

  it("keeps the rest's page whole", () => {
    for (const s of SIZES) for (const leftover of [0, 1]) keep(phoneRestLayout(past(s), { choosing: true, ways: 0, tiles: 8, leftover }), `rest ${s.w}x${s.h} choosing left ${leftover}`);
    for (const s of SIZES) for (const cards of [1, 5, 24]) for (const picked of [false, true]) keep(phoneNightLayout(past(s), { cards, ...(picked ? { picked: { pad: 8, label: 30 } } : {}) }), `night list ${s.w}x${s.h} cards ${cards}${picked ? ", one picked" : ""}`);
    for (const s of SIZES) for (const ways of [1, 2, 3]) for (const leftover of [0, 1]) for (const spent of [false, true]) keep(phoneRestLayout(past(s), { ways, spent, tiles: 8, leftover }), `the rest, ${ways} ways${spent ? ", a card's night spent" : ""}`);
  });

  it("keeps the reward whole for every offer, the cards at the read face's least, three in a row unscrolled", () => {
    for (const s of SIZES)
      for (const kind of ["fight", "opening"] as const)
        for (const next of [false, true])
          for (const [leftover, waits] of [[0, false], [1, false], [0, true], [1, true]] as const) {
            for (let cards = 1; cards <= 4; cards++) {
              const corner = kind === "fight" || !besideOffer(s, cards, 0), r = phoneRewardLayout(corner ? phoneRoom(s) : past(s), { kind, corner, cards, relics: 0, gains: kind === "fight" ? 5 : 0, digOn: kind === "fight" && !waits, waits: kind === "fight" && waits, next, skip: true, tiles: 10, leftover, relicChars: RELIC_CHARS, openingChars: OPENING_CHARS });
              keep(r, `the reward, ${kind}, ${cards} cards, next ${next}`);
              expect(r.face.w).toBeGreaterThanOrEqual(READ_FACE_LEAST);
              if (cards <= 3) expect(r.cardsScroll, `${at(s)} ${cards} cards`).toBe(false);
            }
            for (const more of Object.values(TEXT_MORE)) for (let relics = 1; relics <= 3; relics++) {
              const corner = kind === "fight" || !besideOffer(s, 0, relics), r = phoneRewardLayout(corner ? phoneRoom(s) : past(s), { kind, corner, cards: 0, relics, gains: 5, digOn: kind === "fight" && !waits, waits: kind === "fight" && waits, next, skip: true, tiles: 10, leftover, relicChars: RELIC_CHARS, openingChars: OPENING_CHARS, more });
              keep(r, `the reward, ${relics} keepsakes, ${more} larger`);
              // A boss's three keepsakes stand whole, words and all, on every phone: the longest's words broken at spaces. Larger words may scroll.
              if (more === 0) expect(r.relicsScroll, `${at(s)} ${relics} keepsakes, next ${next}`).toBe(false);
              for (const p of r.parts.filter((x) => x.name.endsWith(" words"))) {
                const w = wrap(RELIC_TEXT, p.px!, p.r.w);
                expect(w.fits && w.lines * Math.ceil(p.px! * 1.32) <= p.r.h - 4, `${at(s)} "${RELIC_TEXT}" at ${p.px} px in ${JSON.stringify(p.r)}`).toBe(true);
              }
            }
          }
  });

  // Regression (a fresh player, 2026-12-23, on the desk): the forge stood at another height after each fight, by what the
  // fight gave, and a press where it had been did nothing.
  it("stands the forge and dig on in one place after every fight, whatever it gave", () => {
    for (const s of SIZES) {
      const places = [0, 1, 3, 4, 5].flatMap((gains) =>
        [{ cards: 3, relics: 0 }, { cards: 0, relics: 1 }].map((offer) => {
          const r = phoneRewardLayout(phoneRoom(s), { kind: "fight", corner: true, ...offer, gains, digOn: true, next: false, skip: true, tiles: 10, leftover: 0, relicChars: RELIC_CHARS, openingChars: OPENING_CHARS });
          const rect = (name: string) => r.parts.find((p) => p.name === name)?.r, forge = rect("forge"), last = rect("gain 5");
          // Beside the pack, not over its row: a card of it stands whole. Regression (2026-12-24): at 712 by 300 its room was 84 px, for a mark that stood elsewhere.
          const column = forge !== undefined && forge.w === COL_W, marked = column && last !== undefined && last.x === forge.x;
          if (column && !marked) expect(forge.h, `${at(s)}, ${gains} marks`).toBe(BESIDE);
          // What the forge takes, the way out loses: its word stands whole in it all the same.
          const way = rect("skip")!;
          expect(way.h - skipLift(way) - SKIP_H, `${at(s)}, ${gains} marks`).toBeGreaterThanOrEqual(0);
          // Beside a keepsake the fifth mark has no other place than over it there, on the lowest phone alone.
          return marked ? "" : JSON.stringify([forge?.y, rect("dig on")?.y, rect("skip")?.y]);
        }),
      ).filter((p) => p !== "");
      // A phone too short for all of them gives a second row of gains the room of the forge.
      expect(new Set(places.filter((p) => !p.startsWith("[null"))).size, `${at(s)}: ${places.join(" ")}`).toBe(1);
    }
  });

  // 2026-12-22 (docs/yard/BRIEF.md 5.95): the first morning lays out three pairs, six cards where the opening held three.
  it("keeps the first morning's three pairs whole and unscrolled on every phone, each card a finger's size and wide enough to read", () => {
    for (const s of SIZES)
      for (const more of Object.values(TEXT_MORE)) for (const next of [false, true]) {
        const r = phoneRewardLayout(phoneRoom(s), { kind: "opening", corner: true, cards: 3, relics: 0, gains: 0, next, skip: true, tiles: 0, leftover: 0, relicChars: RELIC_CHARS, openingChars: OPENING_CHARS, pairs: true, more });
        keep(r, `the first morning, next ${next}, ${more} larger`);
        expect(r.cardsScroll, at(s)).toBe(false);
        for (const n of [1, 2, 3]) {
          const [card, partner] = [`card ${n}`, `partner ${n}`].map((name) => r.parts.find((p) => p.name === name)!.r);
          expect(partner!.w, `${at(s)} pair ${n}`).toBeGreaterThanOrEqual(94);
          expect(card!.w, `${at(s)} pair ${n}`).toBeGreaterThan(partner!.w);
        }
        const lines = r.parts.find((p) => p.name === "opening lines")!;
        expect(wrap(`${OPENING_STORY} ${OPENING_RULE}`, lines.px!, lines.r.w).lines * PAIRS_LINES_H * (lines.px! / 12), `${at(s)}, ${more} larger`).toBeLessThanOrEqual(lines.r.h);
        expect(LINES.filter((says) => wrap(says, r.pair!.px, r.pair!.says.w).lines * 15 * (r.pair!.px / 12) > r.pair!.says.h), `${at(s)}, ${more} larger`).toEqual([]);
      }
  });

  it("keeps the pairs beside the column where a raise or a leftover action needs it, scrolling", () => {
    for (const s of SIZES) for (const [tiles, leftover] of [[10, 0], [0, 1]] as const) keep(phoneRewardLayout(phoneRoom(s), { kind: "opening", corner: true, cards: 3, relics: 0, gains: 0, next: true, skip: true, tiles, leftover, relicChars: RELIC_CHARS, openingChars: OPENING_CHARS, pairs: true }), `the first morning, ${tiles} tiles, ${leftover} leftover`);
  });

  it("keeps the trader whole, her wares at the read face's least, a finger's press each", () => {
    // Four cards to trade for, her own two and three keepsakes, the pack scrolling beside them (stall.tsx `PackStrip`); why
    // a card trades for nothing over them, as each case says it, and a way on more than Leave. An old visit's stall holds three or five.
    const lines = ["", ...STALL_WHYS];
    for (const s of SIZES)
      for (const line of lines)
        for (const [first, own] of [[4, 2], [5, 2], [3, 0]] as const) {
          const t = phoneTraderLayout(phoneRoom(s), { first, own, keepsakes: 3, line, leftover: 1 });
          keep(t, `the trader, "${line}", ${first} to trade for`);
          expect(t.face.w).toBeGreaterThanOrEqual(READ_FACE_LEAST);
          for (const w of t.wares) expect(Math.min(w.r.w, w.r.h)).toBeGreaterThanOrEqual(TAP);
          // A shelf wider than the room is cut through a ware, so it says it goes on.
          const room = t.parts.find((p) => p.name === "shop")!.r;
          const cut = t.wares.find((w) => w.r.x + w.r.w > room.x + room.w + 0.5);
          expect(cut !== undefined, at(s)).toBe(t.shelfScrolls);
          if (cut !== undefined) expect([room.x + room.w - cut.r.x >= SHELF_CUT.shown, cut.r.x + cut.r.w - room.x - room.w >= SHELF_CUT.hidden], `${at(s)}, ${first} to trade for`).toEqual([true, true]);
          // Two cards of hers stand whole unscrolled on the shortest phone.
          expect(t.parts.filter((p) => /^first \d+$/.test(p.name)).length, at(s)).toBeGreaterThanOrEqual(2);
        }
  });

  it("keeps the title and the drawers whole", () => {
    for (const s of SIZES) {
      for (const cards of [0, 10, 40]) {
        const d = phoneDrawerLayout(s, { cards, stats: false });
        keep(d, `a drawer of ${cards}`);
        for (const p of d.parts.filter((x) => x.name.startsWith("card "))) expect(wrap(LONGEST_NAME, 12, p.r.w - 8).lines).toBeLessThanOrEqual(2);
        expect(DRAWER_TAB.least).toBeGreaterThanOrEqual(TAP);
      }
      keep(phoneDrawerLayout(s, { cards: 0, stats: true }), "the run's drawer");
    }
  });

  it("stands a popout inside the box for a thing anywhere on it", () => {
    for (const s of SIZES)
      for (const anchor of [{ x: 0, y: 0, w: 44, h: 44 }, { x: s.w - 44, y: s.h - 44, w: 44, h: 44 }, { x: s.w / 2, y: s.h / 2, w: 100, h: 60 }] as Rect[])
        for (const h of [60, 200, 600]) {
          const p = phonePopout(anchor, s, h);
          expect(inside(p.box, s), `${at(s)} ${h}`).toBe(true);
          expect(meets(p.box, anchor) && h < s.h / 2 - 60, `${at(s)} the popout over its anchor`).toBe(false);
          expect(least(p.close)).toBeGreaterThanOrEqual(TAP);
        }
  });
});

// As asked, 2026-12-24: a choice's signs stand in one line before its thing, and a card's name is "16 px and whole" on it.
describe("an event's signs (choice-signs.tsx)", () => {
  it("fit between two things of a place, each number large and each card's name whole over its picture, 16 px at the least, at every size", () => {
    const boxes = [...SIZES.map((s) => boxFor(s, "phone")), ...[NARROW, WIDE, { w: WIDEST, h: NARROW.h }].map((s) => boxFor(s))].flatMap((b) => (b.ok ? [b.box] : []));
    expect(boxes.length).toBe(SIZES.length + 3);
    const events = EVENTS.filter((e) => e.dig === undefined).flatMap((e) => e.acts.map((act) => ({ id: e.id, act, choices: engine.observe(eventAt(e.id, { act, gold: 300 })).event!.choices })));
    for (const box of boxes) {
      const form = box.form ?? "desk", { w } = spotsOn(box.size, besideHer(box), form), pic = form === "phone" ? 22 : 40;
      for (const { id, act, choices } of events) for (const c of choices.filter((x) => !x.walk)) {
        const where = `${id}, ${c.label}, act ${act} at ${at(box.size)}`, laid = laidIn(c, w, SIGNS[form]), its = [...c.pays, ...c.ways.flatMap((x) => x.gets)];
        expect(laid.px, where).toBeGreaterThanOrEqual(16);
        expect(laid.left, where).toBeGreaterThanOrEqual(c.bet ? c.ways.reduce((n, x) => n + x.chances, 0) * (laid.cell + 3) - 3 : 0);
        // The card she gives may be any she took.
        const names = its.flatMap((x) => (x.k === "goes" ? CARDS.map((k) => cardFaceAt(k.id, 4)!) : x.k === "card" ? [cardFaceAt(x.card, x.tier)!] : [])).map(titleOf);
        for (const name of names) {
          const small = smallCard(name, laid.left, cardHigh(form), SIGNS[form]);
          expect(small.whole, `${where}: ${name}`).toBe(true);
          expect(small.px, `${where}: ${name}`).toBeGreaterThanOrEqual(16);
          expect(small.pic, `${where}: ${name}`).toBeGreaterThanOrEqual(pic);
        }
      }
    }
  });
});

describe("the signs on a block of a site that is dug (dig.tsx)", () => {
  // As asked, 2026-12-24: at 667 by 331 "no number stands under 12 px".
  it("stand clear of her plate, the road's sign and each other, 12 px or more on the screen, at every size and after each swing", () => {
    const boxes = SIZES.flatMap((s) => { const b = boxFor(s, "phone"); return b.ok ? [b.box] : []; });
    for (const [key, act] of [["seam", 1], ["well", 1], ["chalk", 2], ["table", 3], ["sky", 3]] as const)
      for (let s = atDigs(key, act, 1)[0]!, i = 0; i < 6; i++) {
        const v = digPage(s)!, near = v.blocks.flatMap((b, to) => (b.swing === null ? [] : [to]));
        for (const box of boxes) {
          const l = digLayout(box.size, true, v, true);
          const signs = near.flatMap((to) => {
            const { signs: c } = v.blocks[to]!, r = pressRect(l, v.w, to, true), stand = onBlock(c ?? { walk: false, bet: false, pays: [], ways: [] }, signsRoom(l, v, to, true), "phone", []);
            return c === null ? [] : [{ row: Math.floor(to / v.w), px: stand.px, from: r.x + stand.x - stand.wide / 2, to: r.x + stand.x + stand.wide / 2 }];
          });
          expect(l.face.x + l.face.w, `${key} at ${at(box.size)}: the road's sign`).toBeLessThanOrEqual(l.way.to - 56);
          // She stands at a shaft's mouth in the page's first rows, where its name hangs.
          if (key === "well") expect(l.face.x + ((v.w - 1) / 2) * l.block, `at ${at(box.size)}: the board`).toBeGreaterThan(box.size.w / 2 + (capsEms(EVENTS.find((e) => e.id === key)!.name) * LOOK.phone.name) / 2 + 8);
          for (const [k, x] of signs.entries()) {
            const where = `${key} after ${i} at ${at(box.size)}`;
            expect(x.px * box.scale, where).toBeGreaterThanOrEqual(12);
            expect([x.from >= l.hers.x + l.hers.w, x.to <= l.way.to - 56], where).toEqual([true, true]);
            for (const y of signs.slice(k + 1)) expect(x.row !== y.row || x.to <= y.from, where).toBe(true);
          }
        }
        if (near.length === 0) break;
        s = digStep(s, v.blocks[near.at(-1)!]!.swing!.payload).state;
      }
  });

  // Regression (2026-12-24): with a Lampstone found and one gone on to the next fight, both lay under her plate at 667 by 331.
  it("leave her plate, the noise and what was found each its own place, at every size", () => {
    for (const s of SIZES) {
      const b = boxFor(s, "phone"), l = b.ok ? digLayout(b.box.size, true, { w: 5, h: 4 }, true) : null;
      if (!b.ok || l === null) continue;
      const { plate } = hersIn(b.box), { noise, found } = byHer(l, plate, "phone"), down = [noise, plate, found];
      for (const [i, r] of down.entries()) {
        expect(r.y, `${at(s)}: ${i}`).toBeGreaterThanOrEqual(i === 0 ? 0 : down[i - 1]!.y + down[i - 1]!.h);
        expect(r.x + r.w, `${at(s)}: ${i}`).toBeLessThanOrEqual(l.hers.x + l.hers.w);
      }
      expect([found.y + found.h <= l.room.h - LIP.phone, noise.h >= 48], at(s)).toEqual([true, true]);
    }
  });
});

// delve-merge (2026-12-20): what the second touch player left open on the phone's fight.
describe("the fight on a phone, what the second touch player left open (delve-merge)", () => {
  // Fault (5c): a refused lay's words stood in the plates' row, and on the blocks at the left hid Wren's plate at 932.
  it("stands a refused lay's words clear of every plate, its forecast in it, on every block, at every size", () => {
    for (const s of SIZES)
      for (const foes of [[1], [1, 2], [1, 2, 3]]) {
        const l = phoneFightLayout({ size: s }, foes, 0, 8, 0);
        for (let b = 0; b < 8; b++) {
          const r = phoneRefusal(l, b);
          expect(inside(r, s), `${at(s)} block ${b + 1}`).toBe(true);
          for (const f of l.figures) expect(meets(r, f.plate), `${at(s)} ${foes.length} foes, block ${b + 1}: over ${f.id}'s plate`).toBe(false);
          expect(meets(r, l.phone.courseView), `${at(s)} block ${b + 1}`).toBe(false);
        }
      }
  });

  // Fault (the first act by finger, 2026-12-23): the card held over her first block lay on what the course leaves her.
  it("hangs a card held over a block clear of the plates, at one height over them all", () => {
    for (const s of SIZES)
      for (const foes of [[1], [1, 2], [1, 2, 3]]) {
        const l = phoneFightLayout({ size: s }, foes, 0, 8, 0);
        const plates = Math.min(...l.figures.map((f) => f.plate.y));
        for (const y of [l.course.y + 1, l.course.y + l.course.block / 2, l.course.y + l.course.block - 1]) expect(y - overPlates(l, y), `${at(s)} ${foes.length} foes, finger at ${y}`).toBe(plates - 4);
      }
  });

  it("leaves the foes' heads clear of a refused lay's words on the kit's four phones", () => {
    for (const s of PHONE_SIZES) {
      const l = phoneFightLayout({ size: s }, [1, 2, 3], 0, 8, 0);
      for (let b = 0; b < 8; b++) for (const f of l.figures) expect(phoneRefusal(l, b).y, `${at(s)} block ${b + 1}, ${f.id}`).toBeGreaterThanOrEqual(f.intent.y);
    }
  });

  // ADDENDUM-5 (the lane's 61398123d): a card let go away from every block says why where it was let go.
  it("stands a let-go card's words by the point it left, inside the page, a finger's room from it", () => {
    for (const s of SIZES) {
      const l = phoneFightLayout({ size: s }, [1, 2, 3], 0, 8, 0);
      // Down to the page's foot: a card that no block takes is pressed in the hand, and its words lie over none beside it (2026-12-24).
      for (let y = 0; y < s.h; y += 17)
        for (let x = 0; x <= s.w; x += 53) {
          const r = phoneRefusal(l, 0, { x, y });
          expect(r.y + r.h, `${at(s)} let go at ${x},${y}, over the hand`).toBeLessThanOrEqual(l.hand.y);
          expect(r.y, `${at(s)} let go at ${x},${y}`).toBeGreaterThanOrEqual(0);
          expect(r.y + r.h, `${at(s)} let go at ${x},${y}`).toBeLessThanOrEqual(s.h);
          // Before the corner's stones (2026-12-24): at the right "Lay it on a block." ran under them.
          expect(r.x >= 0 && r.x + r.w <= s.w - STONE.phone.w, `${at(s)} let go at ${x},${y}`).toBe(true);
          // Over the point, or under it where the page leaves no room: never on the finger.
          const clear = r.y + r.h <= y - AWAY_OVER + 0.5 || r.y >= y + AWAY_OVER - 0.5;
          if (r.y + r.h < s.h - 0.5) expect(clear, `${at(s)} let go at ${x},${y}: ${JSON.stringify(r)}`).toBe(true);
        }
    }
  });
});

// delve-merge (2026-12-20): the lane's voxel stage on a phone takes the shell's phone cap for a 3D stage.
describe("the voxel stage's buffer on a phone (delve-merge)", () => {
  it("draws at the shell's phone cap for a 3D stage on a phone, and at the lane's own on the desk", () => {
    for (const s of SIZES) {
      const b = bufferSize(s.w, s.h, 1, "phone", 3);
      const r = stageResolution(3, 1, "phone", "three", s.w);
      expect(b.width, at(s)).toBe(Math.round(s.w * r));
      expect(b.width / s.w, at(s)).toBeLessThanOrEqual(STAGE_CAPS.phone.three + 0.01);
    }
    // The desk's buffer is the lane's: its own call, unchanged.
    expect(bufferSize(1440, 900, 1, "desk", 2)).toEqual({ width: Math.round(1440 * stageResolution(2, 1)), height: Math.round(900 * stageResolution(2, 1)) });
  });
});
