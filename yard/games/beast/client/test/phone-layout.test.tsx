// The phone arrangement's tests (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1, 1.2): every page's parts on every
// phone box from 660 by 340 to 932 by 430, and the shell's shorter boxes down to 712 by 300, stand inside the box, none
// over another, every tap target a finger's size, no text under 11 px and no card's rules under 12; the read band and
// the raised card's sheet hold the pool's longest words; the hand's tabs hold whole names; the captions hold every
// beat; the stage keeps him at least the figure gate's least and itself at least the figure band. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-layout.test.tsx

import { describe, expect, it } from "vitest";
import { cardTextAt, gameForRun, relicText, topTier } from "../../../../packages/core/src/index.ts";
import type { RelicDef } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { SAVE_REFUSED } from "../../../../packages/shell/src/game.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { FIGURE_BAND, FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { fallenIn } from "../../art/fallen.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { stepOf } from "../../mechanics/cage/steps.ts";
import { trophyId } from "../../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_TEN } from "../../content/relics.ts";
import { FIGHT_LINES } from "../dress.tsx";
import type { ThingStand } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import type { LayoutInput } from "../table.tsx";
import { sizeOf } from "../table.tsx";
import { phoneBar, rightCorner } from "../phone/bar.tsx";
import type { BarNeeds } from "../phone/bar.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { CAPTION_PX, ENDS_W, END_ROW, HELD_PX, LINE, MARK_W, READ_FACE_MOST, captionHolds, endRow, heldFace, phoneCardSheet, phoneFightLayout, phoneHandSlots, sheetNote, TAB_GAP, TAB_NAME_LEAST, tabName, tabNameRoom } from "../phone/fight.tsx";
import { nameW, setW } from "../reads.ts";
import { CAGE_BODY, HUDDLE } from "../shares.ts";
import type { FightNeeds } from "../phone/pages.tsx";
import type { Tagged } from "../in-locker.ts";
import { inLocker } from "../in-locker.ts";
import { miniName } from "../trays.tsx";
import { ENDING_BUTTON_W, ROOM, phoneDrawerLayout, phoneEndingLayout, phoneFightPage, phonePlanGeometry, phonePopout, phoneRestLayout, phoneRestedLayout, phoneRewardLayout, phoneRunLayout, phoneSceneLayout, phoneShopLayout, phoneStudyLayout, phoneTitleLayout, phoneTraySheet, saidTabs, sheetParts } from "../phone/pages.tsx";
import { cardFace } from "../wiki.tsx";
import type { Page, Part } from "../phone/rect.tsx";
import { BONUS_PX, BONUS_REST } from "../phone/views.tsx";
import { BAR_H, PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, inside, least, lineH, meets, textW, wrap } from "../phone/rect.tsx";

// ---- the boxes and the pool --------------------------------------------------------------------------------------

/**
 * The phone boxes: the four the kit names, a grid from the narrowest to the widest both ways, its corners, and the
 * shell's shorter boxes from 712 by 300 (rect.tsx `PHONE_SHORT`) up to the grid's foot.
 */
const SIZES: readonly Size[] = (() => {
  const out: Size[] = [...PHONE_SIZES];
  for (let w = PHONE_NARROW.w; w <= PHONE_WIDE.w; w += 34) for (let h = PHONE_NARROW.h; h <= PHONE_WIDE.h; h += 18) out.push({ w, h });
  out.push(PHONE_WIDE, { w: PHONE_NARROW.w, h: PHONE_WIDE.h }, { w: PHONE_WIDE.w, h: PHONE_NARROW.h });
  for (let w = PHONE_SHORT.w; w <= PHONE_WIDE.w; w += 44) for (let h = PHONE_SHORT.h; h < PHONE_NARROW.h; h += 20) out.push({ w, h });
  return out;
})();
const at = (s: Size): string => `${s.w}x${s.h}`;

const played = gameForRun(game, {});
const TOP = topTier(played);
const CARDS = Object.values(played.content.cards);
/** Every card's name as a hand says it, made better ("+") where it can be, longest first: the hand's worst. */
const NAMES = [...new Set(CARDS.flatMap((c) => [c.name, `${c.name}+`]))].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
/** Every card's words at every tier, by its name made better: what the card picked and its sheet say. */
const FACES = CARDS.flatMap((c) => Array.from({ length: TOP + 1 }, (_, tier) => ({ name: `${c.name}+`, text: cardTextAt({ game: played, combat: null }, c, tier) })));
/** The longest, for the numbers the tests print. */
const LONGEST = FACES.reduce((a, b) => (b.text.length > a.text.length ? b : a));
/** Trophies as the tags of their lockers say them, longest words first. */
const tagged = (of: readonly RelicDef[]): readonly Tagged[] => of.map((r) => ({ name: r.name, text: relicText({ game: played, combat: null }, r) })).sort((a, b) => b.text.length - a.text.length);
/** Every trophy; a boss's, of which three are offered; and the storeroom's ten, of which the run's opening draws three (content `firstChoice`). */
const TROPHIES = tagged(Object.values(played.content.relics));
const BOSSES = tagged(Object.values(played.content.relics).filter((r) => r.rarity === "boss"));
const LOCKED = tagged(LOCKER_TEN.map((k) => played.content.relics[trophyId(k)]!));

it("reads the pool's longest words (the measures the phone is held to)", () => {
  // A card's words and a trophy's both run past a hundred letters (a hundred and forty-five and a hundred and fifty until
  // they were cut, 2026-12-23).
  expect(LONGEST.text.length).toBeGreaterThan(100);
  expect(TROPHIES[0]!.text.length).toBeGreaterThan(100);
  expect(NAMES[0]!.length).toBeGreaterThanOrEqual(22);
});

// ---- the rules every page keeps -------------------------------------------------------------------------------------

/** Whether `a` stands in `b` by the `in` names, at any depth. */
function within(parts: readonly Part[], a: Part, b: Part): boolean {
  for (let p: Part | undefined = a; p?.in !== undefined; p = parts.find((x) => x.name === p!.in)) if (p.in === b.name) return true;
  return false;
}

/** What breaks the phone's rules on a page: an empty list when nothing does. `narrow`: the parts that share less than a finger's width each (`shareCells`). */
function broken(page: Page, narrow: ReadonlySet<string> = new Set()): string[] {
  const out: string[] = [];
  const { size, parts } = page;
  const names = new Set<string>();
  for (const p of parts) {
    if (names.has(p.name)) out.push(`${p.name}: two parts of this name`);
    names.add(p.name);
    if (!inside(p.r, size)) out.push(`${p.name} ${JSON.stringify(p.r)} stands outside ${at(size)}`);
    if (!(p.r.w > 0 && p.r.h > 0)) out.push(`${p.name} ${JSON.stringify(p.r)} has no area`);
    if ((p.kind === "control" || p.kind === "explain") && (narrow.has(p.name) ? p.r.h : least(p.r)) < TAP - 0.001) out.push(`${p.name}, a tap target, is ${Math.round(least(p.r))} px on its smaller side`);
    if (p.px !== undefined && p.px < (p.rules === true ? RULES_LEAST : /^tab \d/.test(p.name) ? TAB_NAME_LEAST : TEXT_LEAST)) out.push(`${p.name}'s text is ${p.px} px`);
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

/** The cover's title (the game's name, as the shell's build sets it). */
const TITLE = "Everybody Back In";
/** As long as the title's own sentence (the game's manifest). */
const HOOK = "You're SCP-9538, the Beast of YouTube. A mass containment breach just ruined day 99 of \"100 Days Inside a Top-Secret Facility.\"";

const keep = (page: Page, what: string, narrow?: ReadonlySet<string>): void => expect(broken(page, narrow), `${what} at ${at(page.size)}`).toEqual([]);

/** The bar with everything in it a fight, or a page between fights, can hold. */
const FIGHT_BAR: BarNeeds = { fight: true, trophies: 9, behind: true, owed: false, cells: false, map: true, variant: true, unsaved: true };
/** Every bonus of the pack a reward page offers for its prize money. */
const BONUSES = Object.keys(game.content.cases).flatMap((id) => ((step) => (step?.judge.judge === "or-prize" ? [step.name] : []))(stepOf(game, id)));
const RUN_BAR: BarNeeds = { fight: false, trophies: 9, behind: true, owed: true, cells: true, map: true, variant: true, unsaved: true };

// ---- the bar ----------------------------------------------------------------------------------------------------

describe("the run bar on a phone", () => {
  it("stands every item inside the box and none over another, folding what the row has no room for", () => {
    for (const s of SIZES)
      for (const need of [FIGHT_BAR, RUN_BAR, { ...RUN_BAR, undo: true }, { ...RUN_BAR, trophies: 0, behind: false, owed: false, cells: false, variant: false }, { ...FIGHT_BAR, map: false, unsaved: false }]) {
        const bar = phoneBar(s, need);
        keep(bar, `the bar (${need.fight ? "fight" : "run"}, folds ${bar.folds.join(" ")})`);
        // Every item is a finger's size across and the bar's height down: 48, the shell's phone bar.
        for (const p of bar.parts.filter((x) => x.in === "bar")) expect(p.r.h, p.name).toBe(BAR_H);
      }
  });

  it("keeps the battery, UNDO and the keys at one place, whatever the left side holds", () => {
    for (const s of SIZES) {
      const at = rightCorner(s.w);
      for (const need of [FIGHT_BAR, { ...FIGHT_BAR, trophies: 0, behind: false }, { ...RUN_BAR, undo: true }]) {
        const bar = phoneBar(s, need);
        for (const [name, r] of [["undo", at.undo], ["map", at.map], ["rules", at.rules], ["settings", at.settings], ["health", at.health]] as const) expect(bar.parts.find((p) => p.name === name)?.r, `${name} at ${s.w}`).toEqual(r);
      }
    }
  });

  // As asked, 2026-12-24: his cells do not go for a place that is mostly empty. On Regular UNDO always stands there, so they have one of their own wherever the rest can make room.
  it("has his cells beside UNDO, and nothing moves as UNDO comes; only where the row is full do they stand in its place while it does not", () => {
    const own = new Set<boolean>();
    for (const s of SIZES)
      for (const need of [RUN_BAR, { ...RUN_BAR, unsaved: false }, { ...RUN_BAR, trophies: 1, behind: false, owed: false, variant: false, unsaved: false }]) {
        const without = phoneBar(s, need), withIt = phoneBar(s, { ...need, undo: true });
        const others = (page: Page) => page.parts.filter((p) => p.name !== "cells" && p.name !== "undo");
        expect(others(withIt), `${s.w}`).toEqual(others(without));
        const [now, then] = [without, withIt].map((page) => page.parts.find((p) => p.name === "cells")?.r);
        expect(now, `${s.w}`).toBeDefined();
        if (then !== undefined) expect(then, `${s.w}`).toEqual(now);
        if (need.unsaved === false && s.w >= 711) expect(then, `${s.w}`).toBeDefined();
        own.add(then !== undefined);
      }
    expect([...own].sort()).toEqual([false, true]);
  });

  it("gives up nothing a choice is made by: health, the purse, the deck, the trophies or a key", () => {
    for (const s of SIZES) for (const need of [FIGHT_BAR, RUN_BAR]) {
      const names = phoneBar(s, need).parts.map((p) => p.name);
      for (const name of ["rec", "prize", "deck", "trophies", "health", "map", "rules", "settings"]) expect(names, `${name} at ${s.w}`).toContain(name);
    }
  });

  it("says all three counts of his channel in a first fight on the phone most hold, with trophies too", () => {
    const plain = { ...FIGHT_BAR, behind: false, variant: false, unsaved: false };
    for (const trophies of [0, plain.trophies]) expect(phoneBar({ w: 844, h: 390 }, { ...plain, trophies }).folds, `${trophies} trophies`).toEqual([]);
  });
});

// ---- the fight ---------------------------------------------------------------------------------------------------

/** Every thing of the pack, the boss and the Hard ones first: a fight's roster of `n` takes the first `n`. */
const ENEMIES = Object.entries(played.content.enemies)
  .sort(([, a], [, b]) => ["boss", "elite", "regular"].indexOf((a as { role?: string }).role ?? "regular") - ["boss", "elite", "regular"].indexOf((b as { role?: string }).role ?? "regular"))
  .map(([id]) => id);
/** The most things a fight stands: the front gate, SCP-3125 and the nine Hard rooms walked past. */
const MOST_THINGS = 10;

/** How the things stand: all loose; some in the cage; some shut; a cell of three shut side by side and one in the cage. */
const PATTERNS: readonly { readonly name: string; readonly stand: (k: number, n: number) => ThingStand; readonly cells?: (n: number) => number[][] }[] = [
  { name: "loose", stand: () => "loose" },
  { name: "caged", stand: (k) => (k % 3 === 1 ? "cage" : "loose") },
  { name: "shut", stand: (k) => (k % 3 === 2 ? "shut" : k % 3 === 1 ? "cage" : "loose") },
  { name: "cell", stand: (k, n) => (k >= n - 3 && n >= 4 ? "shut" : k === 0 ? "cage" : "loose"), cells: (n) => (n >= 4 ? [[n - 2, n - 1, n]] : []) },
];

const enemyOf = (uid: number): string => ENEMIES[(uid - 1) % ENEMIES.length]!;

function fightAt(s: Size, n: number, pattern: (typeof PATTERNS)[number], fallen = false): PhoneFightLayout {
  const roster = Array.from({ length: n }, (_, k) => k + 1);
  const i: LayoutInput = {
    box: { size: s },
    framed: null,
    roster,
    sizes: new Map(roster.map((uid) => [uid, sizeOf(enemyOf(uid), played)])),
    stands: new Map(roster.map((uid, k) => [uid, pattern.stand(k, n)])),
    ...(pattern.cells === undefined ? {} : { cells: pattern.cells(n) }),
    fallen: fallen ? [...fallenIn(7, 1, 1, "beast_x"), ...fallenIn(11, 1, 2, "beast_y"), ...fallenIn(13, 1, 3, "beast_z")] : [],
  };
  return phoneFightLayout(i);
}

const NEEDS: readonly FightNeeds[] = [
  { bar: FIGHT_BAR, hand: NAMES.slice(0, 5), hold: false, choice: false, dares: true, picked: false, raised: false, free: false },
  { bar: FIGHT_BAR, hand: NAMES.slice(0, 7), hold: true, choice: false, dares: true, picked: true, raised: false, free: true },
  { bar: FIGHT_BAR, hand: NAMES.slice(0, 3), hold: false, choice: true, dares: true, picked: false, raised: true, free: false },
  { bar: { ...FIGHT_BAR, trophies: 0 }, hand: [], hold: false, choice: false, dares: false, picked: false, raised: false, free: false },
];

const overlap = (a: Rect, b: Rect, slack = 0.5): boolean => a.x + a.w > b.x + slack && b.x + b.w > a.x + slack && a.y + a.h > b.y + slack && b.y + b.h > a.y + slack;
const holds = (a: Rect, b: Rect, slack = 1): boolean => a.x >= b.x - slack && a.y >= b.y - slack && a.x + a.w <= b.x + b.w + slack && a.y + a.h <= b.y + b.h + slack;

/**
 * The cells at the side that are narrower than a finger. Regression (2026-12-23): on the narrow phones the cells and the
 * lines of a crowd have not a finger's width each; the lines got less than one, and a cell's place lay over the next one's.
 * There the lines keep a finger's width, and the cells share what is left evenly, and touch.
 */
function shareCells(l: PhoneFightLayout, where: string): ReadonlySet<string> {
  const shut = new Set(l.things.filter((t) => t.stand === "shut").map((t) => t.figure as string));
  const cells = l.phone.columns.filter((c) => c.r.w < TAP);
  if (cells.length === 0) return new Set();
  expect(cells.every((c) => shut.has(c.id)), `${where}: only cells are narrower than a finger`).toBe(true);
  expect(cells.length, `${where}: every cell alike`).toBe(shut.size);
  const wide = cells.map((c) => c.r.w);
  expect(Math.max(...wide) - Math.min(...wide), `${where}: even shares`).toBeLessThanOrEqual(1);
  // With up to four not shut in and three cells, every cell has a whole finger at every size.
  expect(l.phone.columns.length - cells.length > 4 || cells.length > 3, `${where}: narrower only with more than four beside them, or more than three cells`).toBe(true);
  const across = cells.map((c) => c.r).sort((a, b) => a.x - b.x);
  for (let k = 1; k < across.length; k++) expect(across[k]!.x, `${where}: cells touch`).toBe(across[k - 1]!.x + across[k - 1]!.w);
  const lines = l.phone.columns.filter((c) => !shut.has(c.id)).map((c) => c.r.w);
  expect(Math.min(...lines), `${where}: the lines have no width to give`).toBe(LINE.least);
  return new Set(cells.map((c) => c.id));
}

describe("the fight on a phone", () => {
  it("stands every part inside the box, none over another, every tap a finger's size, at every size and count", () => {
    for (const s of SIZES)
      for (let n = 1; n <= MOST_THINGS; n++)
        for (const p of PATTERNS) {
          const l = fightAt(s, n, p);
          const narrow = shareCells(l, `${at(s)}, ${n} things ${p.name}`);
          for (const need of NEEDS) keep(phoneFightPage(l, need), `the fight, ${n} things ${p.name}, ${need.hold ? "hold" : need.choice ? "choice" : "plain"}`, narrow);
        }
  });

  // Regression (the fresh player, 2026-12-22): DONE of a card's choice lay where END TURN stands. The pick closed the choice,
  // and the click he meant for DONE ended his turn.
  it("a choice's DONE stands on no part of END TURN's place", () => {
    for (const s of SIZES) for (let n = 1; n <= MOST_THINGS; n++) {
      const l = fightAt(s, n, PATTERNS[0]!);
      expect(overlap(l.done, l.ends, 0), `${at(s)}, ${n} things`).toBe(false);
    }
  });

  it("stands every figure on the stage under the captions, clear of him, the cage, each other and the corner", () => {
    for (const s of SIZES)
      for (let n = 1; n <= MOST_THINGS; n++)
        for (const p of PATTERNS) {
          const l = fightAt(s, n, p, true);
          const where = `${at(s)}, ${n} things ${p.name}`;
          const capBottom = l.phone.caption.y + l.phone.caption.h;
          const hero = l.hero.box;
          expect(hero.y, `${where}: his head under the captions`).toBeGreaterThanOrEqual(capBottom - 0.5);
          expect(overlap(hero, l.cage), `${where}: him clear of the cage`).toBe(false);
          for (const t of l.things) {
            expect(t.box.y, `${where}: ${t.figure} under the captions`).toBeGreaterThanOrEqual(capBottom - 0.5);
            expect(holds(t.box, l.stage), `${where}: ${t.figure} on the stage`).toBe(true);
            if (t.stand === "cage") {
              // One that lies in there has its body between the bars, and its ears out over the top.
              const low = sizeOf(enemyOf(t.uid), played).lies?.low ?? 1;
              expect(holds({ ...t.box, y: t.box.y + t.box.h * (1 - low), h: t.box.h * low }, { ...l.cage, w: l.cage.w * CAGE_BODY }), `${where}: ${t.figure} between the cage's bars`).toBe(true);
              continue;
            }
            for (const r of [hero, l.cage, l.dares, l.ends]) expect(overlap(t.box, r), `${where}: ${t.figure} clear of ${JSON.stringify(r)}`).toBe(false);
          }
          // A home's figure stands clear of every other home's but those of its own cell, which huddle; in a crowd, over
          // a neighbour by HUDDLE of its width at the most (and the two boxes' rounding).
          const cellOf = (f: string) => l.cells.findIndex((c) => c.includes(f as never));
          const homes = l.things.filter((t) => t.stand !== "cage");
          for (let a = 0; a < homes.length; a++)
            for (let b = a + 1; b < homes.length; b++) {
              const ca = cellOf(homes[a]!.figure);
              if (ca >= 0 && ca === cellOf(homes[b]!.figure)) continue;
              const A = homes[a]!.box;
              const B = homes[b]!.box;
              if (!l.phone.crowded) expect(overlap(A, B, 1), `${where}: ${homes[a]!.figure} clear of ${homes[b]!.figure}`).toBe(false);
              else expect(Math.max(0, Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x)), `${where}: ${homes[a]!.figure} over ${homes[b]!.figure}`).toBeLessThanOrEqual(HUDDLE * Math.max(A.w, B.w) + 2);
            }
          // The fallen lie on the stage.
          for (const f of l.fallen) expect(holds(f.box, l.stage, 2), `${where}: ${f.figure} on the stage`).toBe(true);
        }
  });

  // Regression (2026-12-23): four in the cage each had a quarter of its width for the sign of their next move, so the signs lay
  // over each other: a hit of 10 read as 1, and an 8 was not seen at all.
  it("gives every caged thing's sign its whole width, over the cage or over its own line, and lays none over another", () => {
    for (const s of SIZES)
      for (let n = 1; n <= MOST_THINGS; n++) {
        const l = fightAt(s, n, { name: "all caged", stand: () => "cage" });
        if (l.phone.crowded) continue;
        const where = `${at(s)}, ${n} in the cage`;
        const signs = [...l.phone.intents];
        for (const [k, [uid, r]] of signs.entries()) {
          expect(r.w, `${where}: ${uid}'s sign`).toBeGreaterThanOrEqual(Math.min(MARK_W - 2, l.lines.get(uid)!.w));
          for (const [other, q] of signs.slice(k + 1)) expect(meets(r, q), `${where}: ${uid}'s sign over ${other}'s`).toBe(false);
        }
        for (const need of NEEDS) keep(phoneFightPage(l, need), where);
      }
  });

  it("keeps him at least the figure gate's least, and the stage at least the figure band's share, at every size", () => {
    // The floor: the harness's figure gate (L57) reads the tallest figure against FIGURE_LEAST of the screen's height,
    // and a composed screen's figures stand in a band of five twelfths of its height (FIGURE_BAND). The phone's stage,
    // from the bar's foot to the plates, keeps at least that band, and him at least the gate's least, in every fight.
    const band = (FIGURE_BAND.bottom - FIGURE_BAND.top) / FIGURE_BAND.rows;
    for (const s of SIZES)
      for (const n of [1, 3, 5, MOST_THINGS]) {
        const l = fightAt(s, n, PATTERNS[2]!);
        expect(l.stands.get(HERO)!.height, `${at(s)}: his height`).toBeGreaterThanOrEqual(FIGURE_LEAST * s.h);
        expect(l.stage.h, `${at(s)}: the stage`).toBeGreaterThanOrEqual(band * s.h);
      }
  });

  it("gives every thing's line a finger's width, and a crowd its two rows only where one row would not hold it", () => {
    for (const s of SIZES)
      for (let n = 1; n <= MOST_THINGS; n++) {
        const l = fightAt(s, n, PATTERNS[0]!);
        for (const r of l.lines.values()) {
          expect(r.w, `${at(s)}, ${n} things: a line's width`).toBeGreaterThanOrEqual(LINE.least);
          expect(r.w, `${at(s)}, ${n} things: a line's width`).toBeLessThanOrEqual(LINE.most);
        }
        if (n <= 3) expect(l.phone.crowded, `${at(s)}: ${n} things in one row`).toBe(false);
      }
    // The front gate's ten crowd every phone; the Act 1 pack's three never do.
    expect(fightAt(PHONE_WIDE, MOST_THINGS, PATTERNS[0]!).phone.crowded).toBe(true);
  });

  // Regression (a fight by finger, 2026-12-23): with three in a short cage END TURN's row ran past both its edges.
  it("keeps the row of what an end costs inside its button: the health whole, the bars that break where both fit", () => {
    const least = ENDS_W.narrow - 12, most = ENDS_W.wide - 12;
    expect(endRow(most, { broken: 4, price: "−12 HEALTH", rare: 0 })).toEqual({ px: 12, bars: true });
    for (const w of [least, most]) for (const broken of [0, 6, 14, 120]) for (const [price, rare] of [["", 0], ["", 1], ["−6 HEALTH", 0], ["−6 HEALTH", 1], ["−28 HEALTH", 0], ["−28 HEALTH", 1], ["−28+? HEALTH", 0]] as const) {
      const { px, bars } = endRow(w, { broken, price, rare });
      const parts = [...(bars ? [END_ROW.glyph + textW(`−${broken}`, px, "display")] : []), ...(rare > 0 ? [END_ROW.glyph + textW("2", px, "display")] : []), ...(price !== "" ? [textW(price, px, "display")] : [])];
      expect(bars && broken === 0).toBe(false);
      expect(parts.reduce((a, x) => a + x, 0) + END_ROW.gap * Math.max(0, parts.length - 1), `${w}: ${broken} bars, "${price}", ${rare} rare`).toBeLessThanOrEqual(w);
    }
  });

  it("holds every fight's line in the caption band, at 11 px at the least", () => {
    for (const s of SIZES) {
      const l = fightAt(s, 3, PATTERNS[0]!);
      for (const [room, beat] of FIGHT_LINES) {
        const said = beat.map((x) => (x.by === null ? x.text : `${x.by}: ${x.text}`)).join(" ");
        expect(captionHolds(l.phone.caption, said), `${at(s)}: ${room}: "${said}"`).not.toBeNull();
      }
    }
    // At the widest, every beat at the band's own 13 px.
    const wide = fightAt(PHONE_WIDE, 3, PATTERNS[0]!);
    for (const beat of FIGHT_LINES.values()) expect(captionHolds(wide.phone.caption, beat.map((x) => (x.by === null ? x.text : `${x.by}: ${x.text}`)).join(" "))).toBe(CAPTION_PX);
  });

  // As asked (2026-12-23): the card picked says its words once, on its face over his side, at 13 px at the least at 844 by 390.
  it("holds every card's whole words, made better or not, on the card picked, at 13 px where the phone is as tall as most, at 12 on any and at 11 in the shell's boxes shorter than that, and on the sheet's cards at 13", () => {
    for (const s of SIZES) {
      const l = fightAt(s, 3, PATTERNS[0]!);
      const box = { x: 0, y: 0, w: s.w, h: s.h };
      const taken = heldFace(l), least = s.h >= 390 ? HELD_PX : s.h >= PHONE_NARROW.h ? RULES_LEAST : RULES_LEAST - 1;
      expect(taken.y >= BAR_H || s.h < 390, `${at(s)}: the card picked keeps off the corners`).toBe(true);
      expect(taken.x + taken.w, `${at(s)}: the card picked keeps off the cage`).toBeLessThanOrEqual(l.phone.cageColumn.x);
      for (const f of FACES) {
        const [name, text] = [wrap(f.name, 13, taken.w - 16, "display"), wrap(f.text, least, taken.w - 16)];
        expect(name.fits && text.fits && name.lines * 16 + text.lines * lineH(least) + 14 <= taken.h, `${at(s)}: the card picked, ${taken.w} by ${taken.h}, ${f.name}: ${f.text}`).toBe(true);
      }
      // On the sheet both cards say their words themselves (2026-12-23), large: their name, the mark over a picture at its lowest, and the words.
      for (const act of [false, true])
        for (const top of [0, BAR_H]) {
          const { face, peek } = phoneCardSheet({ x: 0, y: top, w: s.w, h: s.h - top }, act);
          expect([peek!.w, peek!.h, peek!.y], `${at(s)}: the card made better, as large`).toEqual([face.w, face.h, face.y]);
          expect(face.w, at(s)).toBeGreaterThanOrEqual(READ_FACE_MOST.w);
          for (const f of FACES) {
            const [name, text] = [wrap(f.name, 14, face.w - 16, "display"), wrap(f.text, RULES_LEAST + 1, face.w - 16)];
            expect(name.fits && text.fits && name.lines * 17 + 30 + text.lines * lineH(RULES_LEAST + 1) + 20 <= face.h, `${at(s)}: the sheet${act ? " with its act" : ""}, ${f.name}`).toBe(true);
          }
          // Beside them, in a fight, what the card does now or why it can't be played.
          const note = sheetNote(phoneCardSheet({ x: 0, y: top, w: s.w, h: s.h - top }, act, true, true));
          for (const said of ["It came up, so you can play no more cards this turn.", "The door is 12 bars short, so three of them walk straight out."]) {
            const lines = wrap(said, 13, note.w);
            expect(lines.fits && lines.lines * lineH(13) <= note.h, `${at(s)}: the sheet's note, ${Math.round(note.w)} by ${Math.round(note.h)}`).toBe(true);
          }
        }
      const sheet = phoneCardSheet(box, true);
      keep({ size: s, parts: sheetParts(sheet, 0) }, "a card's sheet");
    }
  });

  // Asked for so, 2026-12-23: all lie evenly, and no name is cut or ended by dots; and on one line, 2026-12-24.
  it("lays every hand's tabs evenly, a finger's size, each card's name whole on one line of its tab", () => {
    for (const s of SIZES) {
      const l = fightAt(s, 3, PATTERNS[0]!);
      for (const n of [0, 1, 3, 5, 7, 8, 10, 12, 14]) {
        const names = NAMES.slice(0, n), what = `${n} cards at ${at(s)}`;
        const tabs = phoneHandSlots(l, names);
        expect(tabs.slots.length, what).toBe(n);
        const w = tabs.slots[0]?.w ?? TAP;
        expect([w >= TAP, l.hand.h >= TAP], what).toEqual([true, true]);
        expect(tabs.slots.map((r) => r.x), what).toEqual(names.map((_, k) => tabs.slots[0]!.x + k * (w + TAB_GAP)));
        if (!tabs.scrolls) for (const r of tabs.slots) expect(r.x + r.w, what).toBeLessThanOrEqual(l.hand.w);
        for (const name of names) {
          const set = tabName(name, w);
          expect(set.px, `${name}, ${what}`).toBeGreaterThanOrEqual(TAB_NAME_LEAST);
          expect(setW(set), `${name}, ${what}`).toBeLessThanOrEqual(tabNameRoom(w));
        }
      }
    }
  });

  it("holds the starter's ten cards at once on the kit's four phones, and any hand of five of them", () => {
    const starter = (["surprise", "put_up_bars", "duck", "hello", "surprise"] as const).map((k) => played.content.cards[kindId(k)]!.name);
    for (const s of PHONE_SIZES) expect(phoneHandSlots(fightAt(s, 3, PATTERNS[0]!), [...starter, ...starter]).scrolls, at(s)).toBe(false);
    for (const s of SIZES) expect(phoneHandSlots(fightAt(s, 3, PATTERNS[0]!), starter).scrolls, at(s)).toBe(false);
  });

  it("moves no tab before a card that is played, and brings the next to its place", () => {
    const l = fightAt(PHONE_SIZES[0]!, 3, PATTERNS[0]!), names = ["Duck", "Encore", "Selfie", "Boo!", "Bump"];
    const left = phoneHandSlots(l, names.filter((_, i) => i !== 2), { n: names.length, names }).slots;
    expect(left).toEqual(phoneHandSlots(l, names).slots.slice(0, 4));
  });
});

// ---- the pages between fights ------------------------------------------------------------------------------------

describe("the pages between fights on a phone", () => {
  it("draws the plan across with every room a finger's size and no two rooms over each other", () => {
    for (const s of SIZES)
      for (const perRow of [Array.from({ length: 12 }, () => 4), [1, 2, 3, 4, 3, 2, 1, 4, 4, 3, 2, 1]]) {
        const page = phoneRunLayout(s, { bar: RUN_BAR, rows: 12, perRow, rested: false });
        keep(page, "the run page");
        // A room drawn leaves its corridors room: at least a quarter of the row's pitch between two rows' rooms.
        expect(page.geometry.pitch.x - page.geometry.drawn.w).toBeGreaterThanOrEqual(page.geometry.pitch.x * 0.3);
      }
    for (const s of SIZES) keep(phoneRunLayout(s, { bar: RUN_BAR, rows: 12, perRow: [1, 4], rested: true }), "the run page, rested");
  });

  it("lets what the Rest room offers into its wall, one bay each", () => {
    for (const s of SIZES) for (const things of [["rest"], ["rest", "study"], ["rest", "study", "fence"]]) keep(phoneRestLayout(s, { bar: RUN_BAR, things }), `the Rest room, ${things.join(" or ")}`);
  });

  it("gives a room of the plan a finger's size in the least plan a phone has", () => {
    const g = phonePlanGeometry(12, { x: 0, y: 0, w: 636, h: 190 });
    expect(g.room.w).toBeGreaterThanOrEqual(ROOM.least);
    expect(g.room.h).toBeGreaterThanOrEqual(ROOM.least);
  });

  it("lays the reward, its cards at a read face's width and its trophies' words whole", () => {
    for (const s of SIZES) {
      // A fight's fullest cell gives two to five cards (mechanics/cage/pays.ts `cageOffer`), and is drawn over them.
      for (const cards of [1, 2, 3, 4, 5]) {
        const page = phoneRewardLayout(s, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1 });
        keep(page, `the reward, ${cards} cards`);
        expect(page.cardsScroll, `${at(s)}: ${cards} cards in sight`).toBe(false);
        expect(page.face.w, `${at(s)}: ${cards} cards' faces`).toBeGreaterThanOrEqual(cards > 3 ? 88 : 136);
        // A room's bonus (A4) a finger's row of its own above the way out.
        const bonus = phoneRewardLayout(s, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1, bonus: 1 });
        keep(bonus, `the reward, ${cards} cards and a bonus`);
        expect(bonus.parts.find((x) => x.name === "bonus 1")?.r.h, `${at(s)}: the bonus`).toBe(TAP);
        // Regression (seen on a phone, 2026-12-23): its name and its price stood side by side, and the price took all the
        // room: the offer read "this room's 1 prize m", with no name.
        const words = bonus.parts.find((x) => x.name === "bonus 1")!.r.w - BONUS_REST;
        for (const name of BONUSES) {
          const put = wrap(name, BONUS_PX, words);
          expect(put.fits && put.lines <= 2, `${at(s)}: ${name} on ${put.lines} lines of ${words} px`).toBe(true);
        }
        expect(wrap("For 16 prize money", 11, words - 16).lines, `${at(s)}: the price`).toBe(1);
      }
    }
  });

  // One of the Lockers, a Hard fight's two (economy `eliteRelicOffer`), a boss's three, the opening's three.
  it("lays each trophy offered in its locker, its name and its words whole on its tag and its picture over them", () => {
    for (const s of SIZES)
      for (const [n, of] of [[1, TROPHIES], [2, TROPHIES], [3, BOSSES], [LOCKER_DRAWS, LOCKED]] as const) {
        for (const ways of [1, 2]) for (const paid of [false, true]) keep(phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid, ways, bonus: 1 }), `${n} lockers, ${ways} ways on`);
        const page = phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid: false, ways: 1 });
        const locker = page.parts.find((p) => p.name === "locker 1")!.r;
        for (const t of of) {
          const on = inLocker(t, locker, "phone");
          // Its name stands on one line. Regression (2026-12-24): with TAKE beside it, "Confetti Cannon" broke in two.
          expect([t.name, nameW(t.name, on.name, on.track) <= locker.w - 2 * on.pad, on.name >= 14], at(s)).toEqual([t.name, true, true]);
          expect(on.tag - on.pad, `${at(s)}: the tag of ${t.name}, one of ${n}`).toBeLessThanOrEqual(locker.h);
          // On the lowest boxes a boss's three have words alone.
          if (s.h >= PHONE_NARROW.h) expect(on.thing, `${at(s)}: the picture of ${t.name}, one of ${n}`).toBeGreaterThanOrEqual(30);
        }
      }
  });

  // Regression (2026-12-22, measured on the page at 712 by 300): under the fullest cell a card is 146 high, and at 136 wide
  // twenty-two cards lost their last line, Empty the Warehouse and Double Dare+ among them. At 168 every card's words stand whole.
  it("gives a card offered in width what its words lose in height", () => {
    for (const cards of [1, 2, 3]) {
      const { face } = phoneRewardLayout({ w: 712, h: 300 }, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1 });
      expect(face.h, `${cards} cards`).toBeLessThan(face.w * 1.4 - 1);
      expect(face.w, `${cards} cards`).toBe(168);
    }
  });

  it("lays the Shop's machine and Ruth's page", () => {
    for (const s of SIZES) {
      const shop = phoneShopLayout(s, { bar: RUN_BAR, trays: 5 });
      keep(shop, "the shop, five trays");
      // A thing on a tray says its whole name on one line. Regression (2026-12-23): "UNDER OBSER-VATION", a word broken in its middle.
      for (const name of [...Object.values(game.content.cards), ...Object.values(game.content.relics)].map((d) => d.name)) {
        const said = miniName(name, shop.thing.w);
        expect([name, setW(said) <= shop.thing.w - 8, said.h + 8 <= shop.thing.h], `${at(s)}, ${shop.thing.w} by ${shop.thing.h}`).toEqual([name, true, true]);
        expect(said.px, `${at(s)}, ${name}`).toBeGreaterThanOrEqual(s.w >= 844 ? 11 : 8);
      }
      // A tray raised: its two things a read face's width, clear of each other, of BUY and of the close mark.
      const room = { x: 0, y: BAR_H, w: s.w, h: s.h - BAR_H };
      const sheet = phoneTraySheet(room, 2);
      const [a, b] = [sheet.faces[0]!, sheet.faces[1]!];
      expect([a.x >= room.x, a.x + a.w <= b.x, b.x + b.w <= sheet.act.x, a.y + a.h <= room.y + room.h, sheet.close.y + sheet.close.h <= sheet.act.y], at(s)).toEqual([true, true, true, true, true]);
      expect(a.w, at(s)).toBeGreaterThanOrEqual(136);
      const says = Object.values(game.content.cards).map((c) => cardFace(c.id)!);
      for (const n of [0, 5, 12, 24]) keep(phoneStudyLayout(s, { bar: RUN_BAR, cards: says.slice(0, n), reading: true, ways: 3 }), `Ruth's page, ${n} cards`);
      // Every card's words stand whole at 15 px, and at the least three cards are read before the list is scrolled.
      const page = phoneStudyLayout(s, { bar: RUN_BAR, cards: says, reading: false, ways: 1 });
      for (const [i, c] of says.entries()) {
        const { w, h } = page.tabs[i]!, words = wrap(c.text, 15, w - 20);
        expect([c.title, words.fits, words.lines * lineH(15) + lineH(14) + 10 <= h], at(s)).toEqual([c.title, true, true]);
      }
      expect(page.parts.filter((p) => p.name.startsWith("card ")).length, at(s)).toBeGreaterThanOrEqual(3);
    }
  });

  it("lays the scene, the rest just taken, the ending and the title", () => {
    for (const s of SIZES) {
      keep(phoneSceneLayout(s, { bar: RUN_BAR, lineChars: 240 }), "a scene");
      keep(phoneRestedLayout(s, { bar: RUN_BAR }), "the rest just taken");
      for (const last of [false, true])
        for (const won of [false, true])
          for (const caught of [0, 3, MOST_THINGS]) keep(phoneEndingLayout(s, { bar: RUN_BAR, last, won, caught, block: true, buttons: last ? 2 : 1 }), `the ending, ${last ? "last" : "a"} page, ${won ? "won" : "lost"}, ${caught} caught`);
      // The title on one line: "Everybody Back In" at 20 px at the least; a longer one smaller.
      const KEYS = ["SETTINGS", "CREDITS", "PAST VIDEOS", "THE BOOK", "THE STORY"];
      for (const words of [TITLE, "TWENTY-FOUR LETTERS LONG"])
        for (const saved of [false, true])
          for (const ran of [false, true]) {
            const need = { keys: ran ? KEYS : KEYS.slice(0, 2), ran, title: words, hook: HOOK, saved };
            const title = phoneTitleLayout(s, need);
            // The quiet keys stand right of his head, two in a line. In a low or a narrow box the last of five may lie on TUTORIAL's head, over a run that waits.
            if (!saved || !ran || (s.h >= 350 && s.w >= 800)) keep(title, `the title${saved ? ", a run that waits" : ""}${ran ? ", his last runs" : ""}`);
            if (words === TITLE) expect(title.titlePx, at(s)).toBeGreaterThanOrEqual(20);
            if (ran && s.h >= 360) expect(title.ran, at(s)).toBe(true);
            // The ways to begin are the largest things on it: a still's height is a finger and a half at the least.
            for (const way of ["REGULAR", "HARD", "TUTORIAL"]) expect(title.parts.find((p) => p.name === way)!.r.h, `${at(s)}, ${way}`).toBeGreaterThanOrEqual(1.8 * TAP);
            // What a browser that never recorded a run is told, and a save this build does not load, find their room too.
            keep(phoneTitleLayout(s, { ...need, keys: KEYS.slice(0, 2), ran: false, saved: false, notice: RECORD_NOTICE }), "the title, runs are recorded");
            keep(phoneTitleLayout(s, { ...need, saved: false, refused: SAVE_REFUSED.unread }), "the title, a save not loaded");
          }
    }
    expect(ENDING_BUTTON_W).toBeGreaterThanOrEqual(TAP);
  });

  it("pins a popout in the box, over its anchor where it has room, its close mark a finger's size", () => {
    for (const s of SIZES)
      for (const anchor of [{ x: 0, y: 0, w: 44, h: 48 }, { x: s.w - 44, y: s.h - 60, w: 44, h: 56 }, { x: s.w / 2, y: s.h / 2, w: 44, h: 44 }])
        for (const h of [80, 200, 600]) {
          const p = phonePopout(anchor, s, h);
          expect(inside(p.box, s), `${at(s)}: the popout inside`).toBe(true);
          expect(least(p.close)).toBeGreaterThanOrEqual(TAP);
          expect(holds(p.close, p.box, 0)).toBe(true);
          expect(p.scrolls).toBe(h > s.h - 8);
        }
  });
});

// ---- the drawers -------------------------------------------------------------------------------------------------

describe("the drawers on a phone", () => {
  it("lays every drawer's rows whole, a finger's size, and leaves a strip of the page that shuts it", () => {
    for (const s of SIZES) {
      for (const videos of [0, 1, 12]) keep(phoneDrawerLayout(s, { kind: "videos", videos }), `the videos, ${videos}`);
      for (const caught of [0, 10, 30]) keep(phoneDrawerLayout(s, { kind: "video", acts: 3, caught }), `a past video, ${caught} caught`);
      keep(phoneDrawerLayout(s, { kind: "book", pages: 30 }), "the book");
      const under = phoneDrawerLayout(s, { kind: "book", pages: 1 }).parts.find((p) => p.name === "page under")!;
      expect(under.r.w, `${at(s)}: the page's strip`).toBeGreaterThanOrEqual(3 * TAP);
    }
  });
});
