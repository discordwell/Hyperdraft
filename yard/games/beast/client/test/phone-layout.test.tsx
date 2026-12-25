// The phone arrangement's tests (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1, 1.2): every page's parts on every
// phone box from 660 by 340 to 932 by 430, and the shell's shorter boxes down to 712 by 300, stand inside the box, none
// over another, every tap target a finger's size, no text under 11 px and no card's rules under 12; the read band and
// the raised card's sheet hold the pool's longest words; the hand's tabs hold whole names; the captions hold every
// beat; the stage keeps him at least the figure gate's least and itself at least the figure band. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-layout.test.tsx

import { describe, expect, it } from "vitest";
import { gameForRun, relicText } from "../../../../packages/core/src/index.ts";
import type { RelicDef } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { fallenIn } from "../../art/fallen.ts";
import { game } from "../../content/index.ts";
import { stepOf } from "../../mechanics/cage/steps.ts";
import { trophyId } from "../../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_TEN } from "../../content/relics.ts";
import type { ThingStand } from "../shape.tsx";
import type { LayoutInput } from "../table.tsx";
import { sizeOf } from "../table.tsx";
import type { BarNeeds } from "../phone/bar.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { LINE, MARK_W, phoneFightLayout, TAB_NAME_LEAST } from "../phone/fight.tsx";
import { nameW, setW } from "../reads.ts";
import type { FightNeeds } from "../phone/pages.tsx";
import type { Tagged } from "../in-locker.ts";
import { inLocker } from "../in-locker.ts";
import { miniName } from "../trays.tsx";
import { phoneFightPage, phoneRewardLayout, phoneShopLayout, phoneStudyLayout, phoneTraySheet } from "../phone/pages.tsx";
import { cardFace } from "../wiki.tsx";
import type { Page, Part } from "../phone/rect.tsx";
import { BONUS_PX, BONUS_REST } from "../phone/views.tsx";
import { BAR_H, PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, inside, least, lineH, meets, wrap } from "../phone/rect.tsx";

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
const CARDS = Object.values(played.content.cards);
/** Every card's name as a hand says it, made better ("+") where it can be, longest first: the hand's worst. */
const NAMES = [...new Set(CARDS.flatMap((c) => [c.name, `${c.name}+`]))].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
/** Trophies as the tags of their lockers say them, longest words first. */
const tagged = (of: readonly RelicDef[]): readonly Tagged[] => of.map((r) => ({ name: r.name, text: relicText({ game: played, combat: null }, r) })).sort((a, b) => b.text.length - a.text.length);
/** Every trophy; a boss's, of which three are offered; and the storeroom's ten, of which the run's opening draws three (content `firstChoice`). */
const TROPHIES = tagged(Object.values(played.content.relics));
const BOSSES = tagged(Object.values(played.content.relics).filter((r) => r.rarity === "boss"));
const LOCKED = tagged(LOCKER_TEN.map((k) => played.content.relics[trophyId(k)]!));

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

const keep = (page: Page, what: string, narrow?: ReadonlySet<string>): void => expect(broken(page, narrow), `${what} at ${at(page.size)}`).toEqual([]);

/** The bar with everything in it a fight, or a page between fights, can hold. */
const FIGHT_BAR: BarNeeds = { fight: true, trophies: 9, behind: true, owed: false, cells: false, map: true, variant: true, unsaved: true };
/** Every bonus of the pack a reward page offers for its prize money. */
const BONUSES = Object.keys(game.content.cases).flatMap((id) => ((step) => (step?.judge.judge === "or-prize" ? [step.name] : []))(stepOf(game, id)));
const RUN_BAR: BarNeeds = { fight: false, trophies: 9, behind: true, owed: true, cells: true, map: true, variant: true, unsaved: true };

// ---- the bar ----------------------------------------------------------------------------------------------------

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
});

// ---- the pages between fights ------------------------------------------------------------------------------------

describe("the pages between fights on a phone", () => {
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
});

// ---- the drawers -------------------------------------------------------------------------------------------------

