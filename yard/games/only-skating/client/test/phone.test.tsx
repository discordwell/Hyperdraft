// The phone unit's tests (T7 r5, 2026-12-20; LN4011 to LN4014; phone/table.ts, phone/fight.tsx, phone/line.tsx,
// phone/bar.tsx, phone/pages.tsx). On every size of the phone grid (targets.ts PHONE_GRID) and the phone box's two
// corners, in every place a fight stands: every part of the fight's layout stands inside the box, no plate over another,
// over the line or in the band, Scuff and every foe whose drawing reaches under the line kept under it, each figure's
// feet on its set's levels (shape.tsx SET), and a hand of the most cards the game holds fanned with every spine at least
// the phone's press floor (targets.ts `screen.phone-press`). Drawn on a phone box, every scripted page of a run draws a
// control for each legal action (a card's play by its card in the hand and its foe's drop) and the run's coin. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/phone.test.tsx

import { createElement } from "react";
import type { ComponentProps, ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { FORMS, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LIMITS, PHONE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, FOES, STARTER, fight } from "../../content/keys.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { TIP_AMONG, placeAmong, placeAt, placeLeast, placeTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import { act, edit, fightOf, play } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, standing, toCome, unhurt } from "../../test/helpers/spots.ts";
import { MARK_H } from "../marks.tsx";
import { landOut, landWide } from "../land.tsx";
import { thingAt } from "../spot-board.tsx";
import { PhoneFight, phoneLayoutFor } from "../phone/fight.tsx";
import { signsStand } from "../phone/signs.ts";
import { PHONE_PAGES, WARES, zineScroll, zineSize } from "../phone/pages.tsx";
import { ON_PHONE, beforeHisDome, besideStop, layerOf, signWide, startOf, zineGeometry } from "../grid.tsx";
import { OVER_HEAD, PILES, besideHer, intentRoom, landTop, perchOf, phoneCard, phoneLayoutOf, phonePerchOf, phoneRow } from "../phone/table.ts";
import { position } from "../lesson.ts";
import { DOORS } from "../doors.ts";
import { rowOf } from "./hand-boxes.ts";
import type { FightLayout, FightMech, FightPlace, Shape } from "../shape.tsx";
import { CONTROL, DROP, DRAWN_SHARE, FEET_DROP, FIG, FORMS_LAID, HUB, KINDS, SET, kindGlyph, mechOf, pageObs, readHub } from "../shape.tsx";
import { SHEET } from "../sheet.ts";
import { saidOn } from "../spot-sign.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { topOf } from "../bodies.ts";
import { ON_HIS_WAY, cardMarks, foesLaid, laidFoes, onHisWay, placeIn, presentedHand } from "../table.tsx";

/** Half a pile's width on the grip, in px of the page as drawn (grip.tsx). */
const PILE_HALF = 22;
/** The press floor on a phone. */
const PRESS = LIMITS["screen.phone-press"].value as number;

const inside = (r: Rect, w: number, h: number): boolean => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

/** The phone box of a window, as the shell picks it for this client's forms (layout/screens.ts `boxOf`). */
function phoneBox(w: number, h: number): DesignBox {
  const b = boxOf({ w, h }, FORMS_LAID);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
}

/** The phone grid's sizes, and the phone box's narrowest and widest. */
const SIZES: readonly (readonly [number, number])[] = [...PHONE_GRID, [FORMS.phone.narrow.w, FORMS.phone.narrow.h], [FORMS.phone.wide.w, FORMS.phone.wide.h]];
/** One place of each set of levels: places that share theirs lay out alike. */
const PLACES_FOUGHT = [...new Map((Object.keys(SET) as FightPlace[]).reverse().map((p) => [JSON.stringify([SET[p].hero, SET[p].floor, SET[p].perches]), p])).values()].reverse();

/** Foes of the pack by what they are, read from its own keys, so a tuned pool keeps the tests. */
const foesOf = (kind: string, party?: string): string[] =>
  (Object.entries(FOES) as [string, { readonly kind: string; readonly party: string }][]).filter(([id, f]) => f.kind === kind && (party === undefined || f.party === party) && id in game.content.enemies).map(([id]) => id);
const plain = foesOf("plain");
const boss = foesOf("boss")[0]!;
const hard = foesOf("hard")[0]!;
const swarm = foesOf("plain", "swarm")[0] ?? plain[0]!;
const fights: readonly { readonly name: string; readonly foes: readonly { readonly uid: number; readonly enemy: string }[] }[] = [
  { name: "one trooper", foes: [{ uid: 1, enemy: plain[0]! }] },
  { name: "three of a party", foes: [1, 2, 3].map((uid) => ({ uid, enemy: plain[0]! })) },
  { name: "a boss and two", foes: [{ uid: 1, enemy: boss }, { uid: 2, enemy: plain[1]! }, { uid: 3, enemy: plain[2]! }] },
  { name: "a hard fight's lead and two", foes: [{ uid: 1, enemy: hard }, { uid: 2, enemy: plain[0]! }, { uid: 3, enemy: plain[0]! }] },
  { name: "Velvet and four Bailiffs", foes: ["velvet", "rails_bailiff", "rails_bailiff", "bailiff_hands", "bailiff_grind"].map((enemy, i) => ({ uid: i + 1, enemy })) },
  { name: "a crowd of five", foes: [1, 2, 3, 4, 5].map((uid) => ({ uid, enemy: uid === 1 ? swarm : plain[uid % plain.length]! })) },
];

/** A figure's drawn height and where its drawing's feet touch, from the layout's feet and height (shape.tsx FEET_DROP, DRAWN_SHARE). */
const drawnOf = (f: { readonly feet: { readonly y: number }; readonly height: number }) => {
  const drawn = f.height * DRAWN_SHARE;
  return { drawn, contact: f.feet.y - FEET_DROP * drawn };
};

describe("the fight's layout on a phone", () => {
  it("is the phone form at scale 1 on every size of the phone grid", () => {
    for (const [w, h] of PHONE_GRID) {
      const b = phoneBox(w, h);
      expect(b.form, `${w}x${h}`).toBe("phone");
      expect(b.scale, `${w}x${h}`).toBe(1);
    }
  });

  for (const [w, h] of SIZES)
    it(`stands every part inside ${w}x${h}, in every place, no plate over another, the line or the band`, () => {
      const box = phoneBox(w, h);
      for (const place of PLACES_FOUGHT)
        for (const fight of fights) {
          const at = `${fight.name} at ${place}, ${w}x${h}`;
          const l = phoneLayoutOf(box, fight.foes, place);
          const plates: [string, Rect][] = [["her plate", l.hero.plate], ...l.foes.map((f): [string, Rect] => [`e${f.uid}'s plate`, f.plate])];
          for (const [name, r] of [["the stage", l.stage], ["the line", l.line], ["the hand", l.hand], ["the counters", l.counters], ["the end column", l.endColumn], ...plates] as [string, Rect][]) expect(inside(r, box.size.w, box.size.h), `${name} inside, ${at}`).toBe(true);
          for (let i = 0; i < plates.length; i++) {
            expect(meet(plates[i]![1], l.line), `${plates[i]![0]} over the line, ${at}`).toBe(false);
            expect(plates[i]![1].y + plates[i]![1].h, `${plates[i]![0]} in the band, ${at}`).toBeLessThanOrEqual(l.bandTop + 0.5);
            for (let j = i + 1; j < plates.length; j++) expect(meet(plates[i]![1], plates[j]![1]), `${plates[i]![0]} over ${plates[j]![0]}, ${at}`).toBe(false);
          }
          for (const a of [l.hand, l.counters, l.endColumn]) for (const b of [l.hand, l.counters, l.endColumn]) if (a !== b) expect(meet(a, b), `the band's parts apart, ${at}`).toBe(false);
          // Each landing ring (52 across) stands inside the box.
          for (const f of l.foes) expect(inside({ x: f.land.x - 26, y: f.land.y - 26, w: 52, h: 52 }, box.size.w, box.size.h), `e${f.uid}'s landing ring inside, ${at}`).toBe(true);
        }
    });

  for (const [w, h] of SIZES)
    it(`keeps every foe's intent clear of the next one's at ${w}x${h}, a crowd's and the Last Park's with two debts owed`, () => {
      // Two chips side by side are about 68 px across (measured in the build): Velvet's 3 stood under a Bailiff's 12.
      const box = phoneBox(w, h);
      for (const [place, foes] of [["last-park", ["velvet", "rails_bailiff", "rails_bailiff", "bailiff_hands", "bailiff_grind"]], ["last-park", ["velvet", "rails_bailiff", "rails_bailiff", "bailiff_hands"]]] as const) {
        const l = phoneLayoutOf(box, foes.map((enemy, i) => ({ uid: i + 1, enemy })), place);
        // One that `ends` before his head stands at its room's right; it may stand a row under his neighbour's.
        const rows = l.foes.map(({ intent: { x, y, ends } }) => ({ x: ends === true ? x + OVER_HEAD.half - PHONE.tap / 2 : x, y })).sort((a, b) => a.x - b.x);
        for (let i = 1; i < rows.length; i++) if (Math.abs(rows[i]!.y - rows[i - 1]!.y) < OVER_HEAD.crowd) expect(rows[i]!.x - rows[i - 1]!.x, `intents ${i} and ${i + 1} of ${foes.length}, ${w}x${h}`).toBeGreaterThanOrEqual(PHONE.tap);
      }
    });

  for (const [w, h] of SIZES)
    it(`keeps seven foes' plates even and apart at ${w}x${h} (the Last Park with four debts owed)`, () => {
      const l = phoneLayoutOf(phoneBox(w, h), ["velvet", "rails_bailiff", "rails_bailiff", "bailiff_hands", "bailiff_spin", "bailiff_flip", "bailiff_grind"].map((enemy, i) => ({ uid: i + 1, enemy })), "last-park");
      const foes = [...l.foes].sort((a, b) => a.feet.x - b.feet.x);
      const widths = foes.map((f) => f.plate.w);
      expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
      for (let i = 1; i < foes.length; i++) expect(meet(foes[i]!.plate, foes[i - 1]!.plate), `plates ${i} and ${i + 1}`).toBe(false);
    });

  // Regression (2026-12-23): two of the Pay Wagon's men stood behind it on a phone, and she lands only on those before it.
  it("stands whoever is before the lead in the row before him on the stage: the Pay Wagon's men, at every size", () => {
    for (const [w, h] of SIZES)
      for (const men of [2, 3, 4, 5])
        for (const owed of [[], ["bailiff_grind"]]) {
          const foes = [...Array.from({ length: men }, () => "unpaid"), "pay_wagon", ...owed].map((enemy, i) => ({ uid: i + 1, enemy }));
          const xs = phoneLayoutOf(phoneBox(w, h), foes, "gate").foes.map((f) => [f.uid, f.feet.x] as const).sort((a, b) => a[1] - b[1]);
          expect(xs.map(([uid]) => uid), `${men} men, ${owed.length} owed, ${w}x${h}`).toEqual(foes.map((f) => f.uid));
        }
  });

  // Regression (2026-12-24): the lesson's captain, first in his row, stood last on a phone, so what was left of the landing on him ran on to a man at the other end.
  it("stands whoever is after the lead in the row past him on the stage: the lesson's captain, at every size", () => {
    const foes = ["knight_captain", "trooper", "trooper"].map((enemy, i) => ({ uid: i + 1, enemy }));
    for (const [w, h] of SIZES) {
      const xs = phoneLayoutOf(phoneBox(w, h), foes, "holy-ground").foes.map((f) => [f.uid, f.feet.x] as const).sort((a, b) => a[1] - b[1]);
      expect(xs.map(([uid]) => uid), `${w}x${h}`).toEqual(foes.map((f) => f.uid));
    }
  });

  // Regression (2026-12-24): the right one stood before the left one on a phone, and their plank was a splinter between them.
  it("stands the Two Brothers left and right with their plank between them, as large as others stand, at every size", () => {
    for (const [w, h] of SIZES)
      for (const owed of [[], ["bailiff_grind"], ["bailiff_grind", "bailiff_spin"], ["bailiff_grind", "bailiff_spin", "bailiff_flip", "bailiff_hands"]]) {
        const at = `${owed.length} owed, ${w}x${h}`, box = phoneBox(w, h), foes = ["brother", "brother", ...owed].map((enemy, i) => ({ uid: i + 1, enemy }));
        const l = phoneLayoutOf(box, foes, "camp-plank").foes, x = l.map((f) => f.feet.x), [left, right] = l;
        expect([...x].sort((a, b) => a - b), at).toEqual(x);
        expect(right!.feet.x - left!.feet.x, at).toBeGreaterThan(left!.height);
        // One who is owed stands under the signs at the page's corner, and everyone is as large as he can be there.
        expect(drawnOf(left!).drawn, at).toBeGreaterThan(h * (owed.length === 0 ? 0.15 : 1 / 7));
      }
  });

  it("keeps the Town Clock's face the largest thing there, and what it costs off it", () => {
    for (const [w, h] of SIZES)
      for (const beside of [[], [{ uid: 2, enemy: "bailiff_hands" }]]) {
        const l = phoneLayoutOf(phoneBox(w, h), [{ uid: 1, enemy: "town_clock" }, ...beside], "gate-clock"), [tower, ...others] = l.foes, at = `${w}x${h}, ${beside.length} beside it`;
        for (const o of others) expect(tower!.height, at).toBeGreaterThan(1.4 * o.height);
        if (tower!.intent.y > tower!.feet.y - 0.9 * tower!.height) expect(Math.abs(tower!.intent.x - tower!.feet.x), at).toBeGreaterThanOrEqual(0.27 * tower!.height + OVER_HEAD.half);
      }
  });

  for (const [w, h] of SIZES)
    it(`stands every figure over the line's iron at ${w}x${h}, its head and its intent on the page`, () => {
      const box = phoneBox(w, h);
      for (const place of PLACES_FOUGHT)
        for (const fight of fights) {
          const at = `${fight.name} at ${place}, ${w}x${h}`;
          const l = phoneLayoutOf(box, fight.foes, place);
          const her = drawnOf(l.hero);
          expect(her.contact - her.drawn, `Scuff's head, ${at}`).toBeGreaterThanOrEqual(0);
          expect(her.contact, `Scuff's wheels, ${at}`).toBeLessThanOrEqual(l.kerb.y);
          for (const f of l.foes) {
            const { drawn, contact } = drawnOf(f);
            expect(contact - drawn, `e${f.uid}'s head, ${at}`).toBeGreaterThanOrEqual(0);
            expect(contact, `e${f.uid}'s feet, ${at}`).toBeLessThanOrEqual(l.kerb.y);
            expect(f.intent.y - intentRoom(l.u, l.foes.length), `e${f.uid}'s intent, ${at}`).toBeGreaterThanOrEqual(0);
          }
        }
    });

  for (const [w, h] of SIZES)
    it(`stands each figure on its set's levels at ${w}x${h}: Scuff on what she rides, a lead on the first perch past the line, the rest on the floor`, () => {
      const box = phoneBox(w, h);
      for (const place of PLACES_FOUGHT)
        for (const fight of fights) {
          const at = `${fight.name} at ${place}, ${w}x${h}`;
          const l = phoneLayoutOf(box, fight.foes, place);
          const level = (y: number) => l.stage.y + y * l.stage.h;
          expect(Math.abs(drawnOf(l.hero).contact - level(SET[place].hero.y)), `Scuff's wheels, ${at}`).toBeLessThanOrEqual(1.5);
          expect(Math.abs(l.hero.feet.x - (l.stage.x + SET[place].hero.x * l.stage.w)), `Scuff's place, ${at}`).toBeLessThanOrEqual(1);
          const perched = perchOf(box, fight.foes, place);
          if (SET[place].perches.length > 0 && (fight.name.startsWith("a boss") || fight.name.startsWith("a hard"))) expect(perched?.uid, `a lead on a perch, ${at}`).toBe(1);
          // The perch the layout stands its lead on: its candidate's, or the floor where that leaves Scuff under her least.
          const stood = phonePerchOf(box, fight.foes, place);
          for (const f of l.foes) {
            const want = f.uid === stood?.uid ? level(stood.perch.y) : level(SET[place].floor);
            expect(Math.abs(drawnOf(f).contact - want), `e${f.uid}'s feet, ${at}`).toBeLessThanOrEqual(1.5);
          }
        }
    });

  it("draws Scuff and a fight's foes at a size a player reads on every size of the phone grid, up to three foes", () => {
    for (const [w, h] of PHONE_GRID) {
      const box = phoneBox(w, h);
      for (const place of PLACES_FOUGHT)
        for (const fight of fights.slice(0, 4)) {
          const l = phoneLayoutOf(box, fight.foes, place);
          // With who stands on him.
          const tallest = Math.max(...l.foes.map((f, i) => drawnOf(f).drawn * Math.max(1, topOf(fight.foes[i]!.enemy) ?? 1)));
          // The stage is under half the box's height on a phone: its tallest figure a seventh of the box at the least (the
          // Last Park's rail stands Scuff high, under the line), Scuff, the smallest of the cast beside a boss two and a
          // half times her height on its perch, a fourteenth.
          expect(tallest, `${fight.name} at ${place}, ${w}x${h}`).toBeGreaterThanOrEqual(h / 7);
          expect(drawnOf(l.hero).drawn, `Scuff, ${fight.name} at ${place}, ${w}x${h}`).toBeGreaterThanOrEqual(h / 14);
        }
    }
  });

  // Regression (2026-12-23, three troopers and three Bailiffs at 844 by 390): the first plates came out 44 wide, their
  // health ran out of them, and one lay over the next.
  it("gives each foe of a crowd a plate that holds three figures of health, none over the next", () => {
    const l = phoneLayoutOf(phoneBox(844, 390), ["trooper", "trooper", "trooper", "bailiff_spin", "bailiff_grind", "bailiff_hands"].map((enemy, i) => ({ uid: i + 1, enemy })));
    for (const [i, f] of l.foes.entries()) {
      expect(f.plate.w, `foe ${f.uid}'s plate`).toBeGreaterThanOrEqual(60);
      if (i > 0) expect(f.plate.x, `foe ${f.uid}'s plate`).toBeGreaterThanOrEqual(l.foes[i - 1]!.plate.x + l.foes[i - 1]!.plate.w);
    }
  });

  it("is the same for the same box, foes and place", () => {
    const box = phoneBox(844, 390);
    for (const place of PLACES_FOUGHT) for (const fight of fights) expect(phoneLayoutOf(box, fight.foes, place)).toEqual(phoneLayoutOf(box, fight.foes, place));
  });

  it("stands the cards to draw and UNDO left of her hand, and the played ones and the tail right of it, at every phone size", () => {
    for (const [w, h] of SIZES) {
      const l = phoneLayoutOf(phoneBox(w, h), fights[0]!.foes, "holy-ground"), at = `${w}x${h}`;
      // With a gap: the first card of a short hand stands beside UNDO, not against it.
      expect(l.hand.x - PILES.undo * l.u, at).toBeGreaterThanOrEqual(8 * l.u);
      expect(l.hand.x + l.hand.w, at).toBeLessThanOrEqual(w - (PILES.played + PILE_HALF) * l.u);
      expect(l.endColumn, at).toMatchObject({ x: l.hand.x + l.hand.w, w: w - l.hand.x - l.hand.w });
      expect(l.endColumn.h, at).toBeGreaterThanOrEqual(2 * PRESS);
    }
  });
});

describe("the hand on a phone", () => {
  // The grip's field is as drawn (the owner's sheet, 2026-12-24): ten lie a little closer in it, and the one a finger slides onto comes up.
  it("leaves a tap's width of every card in sight up to one less than the most cards the game holds, and nearly that then", () => {
    const l = phoneLayoutOf(phoneBox(844, 390), fights[0]!.foes, "holy-ground"), rules = phoneRow(phoneCard(phoneBox(844, 390)), 150);
    const most = game.content.economy.handCap;
    for (const p of rowOf(most - 1, l.hand.w, rules).spots) expect(p.inSight).toBeGreaterThanOrEqual(PRESS);
    for (const p of rowOf(most, l.hand.w, rules).spots) expect(p.inSight).toBeGreaterThanOrEqual(PRESS * 0.88);
  });
});

// ---- the pages, drawn on a phone box ---------------------------------------------------------------------------------------

/** A scripted frame's page as markup on a phone box: the phone's fight or the phone's page for its route, or its drawer. */
function phoneMarkup(state: GameState, size: readonly [number, number], drawer: string | null, /** The card she looks at, by its place in her hand. */ looks?: number): { readonly html: string; readonly store: Store<Shape>; readonly route: string } {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (looks !== undefined) store.send({ kind: "local", msg: { t: "aim", card: presentedHand(store.getSnapshot().model)!.hand[looks]!.uid as number } });
  const box = phoneBox(size[0], size[1]);
  const snap = store.getSnapshot();
  const m = snap.model;
  const r = client.views.route(m, snap.shell);
  const name = drawer ?? (r.view === "service" ? (r.service === "fence" ? "fence" : "study") : r.view);
  const V = (name === "fight" ? PhoneFight : PHONE_PAGES[name as keyof typeof PHONE_PAGES]) as ComponentType<ViewProps<Shape>> | undefined;
  if (V === undefined) throw new Error(`the phone has no page for ${name}`);
  const send = (msg: Parameters<Store<Shape>["send"]>[0]) => store.send(msg);
  const html = renderToStaticMarkup(
    createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(V, { box, model: m, send }))),
  );
  return { html, store, route: name };
}

/** Whether markup holds an opening tag with every one of these attributes. */
function drawn(html: string, attrs: Readonly<Record<string, string>>): boolean {
  const want = Object.entries(attrs).map(([k, v]) => ` ${k}="${v.replaceAll("&", "&amp;")}"`);
  return [...html.matchAll(/<[a-zA-Z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

const frames = client.frames.scripted().filter((f) => f.save !== null && !f.tags.includes("intro") && !f.tags.some((t) => t === "page:newRun"));

/** What `is` finds in markup, with what each stands in, the nearest first. */
function standsIn(html: string, is: (tag: string) => boolean): readonly (readonly string[])[] {
  const open: string[] = [], found: string[][] = [];
  for (const [tag] of html.matchAll(/<\/?[a-zA-Z][^>]*>/g)) {
    if (tag.startsWith("</")) open.pop();
    else {
      if (is(tag)) found.push([tag, ...open.toReversed()]);
      if (!tag.endsWith("/>") && !/^<(?:img|input|br|hr|link|meta|source)\b/.test(tag)) open.push(tag);
    }
  }
  return found;
}

describe("every page of a run on a phone", () => {
  // Regression (played by thumb, 2026-12-24): the prices of the second row stood cut in half at the foot of the first.
  it("has each price on the cart's shelves on a thing that is in sight whole or not at all", () => {
    const pieces = WARES.split(", ").map((x) => [...x.matchAll(/\[([\w-]+="[^"]*")\]/g)].map((m) => m[1]!)[0]!);
    let prices = 0;
    for (const f of frames) {
      const { html, route } = phoneMarkup(f.save as GameState, [844, 390], null);
      if (route !== "fence") continue;
      const said = standsIn(html, (tag) => /aria-label="\d+ coin"/.test(tag)).filter((up) => up.some((t) => t.includes('data-region="fence"')));
      for (const up of said) expect(pieces.some((p) => up.some((t) => t.includes(p))), `${f.id}: ${up[0]}`).toBe(true);
      prices += said.length;
    }
    expect(prices).toBeGreaterThan(8);
  });

  // Regression (played by thumb, 2026-12-24): what a held Rest said lay over FIX, and a tap for that stood her in the wiki.
  it("is a page of choices to what a finger holds open on it, and the wiki's word there is all of its control", () => {
    for (const f of frames) {
      const { html, route } = phoneMarkup(f.save as GameState, [844, 390], null);
      if (route !== "rest" && route !== "fence" && route !== "reward") continue;
      const controls = standsIn(html, (tag) => tag.startsWith("<button") && !tag.includes("disabled"));
      expect(controls.length, f.id).toBeGreaterThan(0);
      expect(controls.filter((up) => !up.some((t) => t.includes(TIP_AMONG))), f.id).toEqual([]);
    }
    // At a Rest on the road, as its two things stand there: the words of each, where any tooltip's would be, and of the size a phone has them.
    let rests = 0;
    for (const f of frames) for (const [w, h] of [[750, 340], [844, 390], [932, 430]] as const) {
      const { html, route } = phoneMarkup(f.save as GameState, [w, h], null);
      const things = [...html.matchAll(/data-placed="" style="[^"]*?left:(-?[\d.]+)px;top:(-?[\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/g)].map(([, x, y, wide, high]) => ({ x: Number(x), y: Number(y), w: Number(wide), h: Number(high) }));
      if (route !== "rest" || things.length !== 2) continue;
      rests++;
      for (const [i, held] of things.entries()) for (const tip of [{ w: 284, h: 92 }, { w: 284, h: 128 }]) {
        const at = placeAmong(held, tip, { w, h }, [], [things[1 - i]!], placeTip(held, tip, { w, h })), box = { ...at, ...tip };
        expect(meet(box, things[1 - i]!), `${f.id} at ${w}x${h}: the words of ${i} at ${at.x}, ${at.y} on ${JSON.stringify(things)}`).toBe(false);
        expect(inside(box, w, h), `${f.id} at ${w}x${h}`).toBe(true);
      }
    }
    expect(rests).toBeGreaterThan(2);
    const word = SHEET.split("\n").find((x) => x.includes("[data-tip-wiki]") && x.startsWith('[data-form="phone"]'));
    expect(word).toMatch(/min-height: 0 !important;.*padding: [0-5]px [0-5]px !important/);
  });

  for (const size of [[844, 390], [750, 340]] as const)
    it(`draws a control for each legal action and the run's coin on every scripted page at ${size[0]}x${size[1]}`, () => {
      const missing: string[] = [];
      let pages = 0;
      for (const f of frames) {
        const drawerTag = f.tags.find((t) => t.startsWith("drawer:"))?.slice("drawer:".length) ?? null;
        const { html, store, route } = phoneMarkup(f.save as GameState, size, drawerTag === "deck" || drawerTag === "map" ? drawerTag : null);
        pages++;
        if (drawerTag === "deck") {
          const deck = store.getSnapshot().model.obs?.run.deck ?? [];
          // Cards alike lie on one pile (card-list.tsx).
          const piles = [...html.matchAll(/data-pile="([^"]*)"/g)].map((x) => x[1]!.split(" "));
          for (const pile of piles) if (!drawn(html, { "data-card-uid": pile[0]!, "data-card-zone": "deck" })) missing.push(`${f.id}: the pile of ${pile.join()}`);
          for (const c of deck) if (!piles.some((pile) => pile.includes(String(c.uid)))) missing.push(`${f.id}: the deck's card ${c.uid}`);
          continue;
        }
        if (drawerTag === "map") {
          if (!html.includes('data-region="map"')) missing.push(`${f.id}: the map`);
          continue;
        }
        if (route !== "ending" && !drawn(html, { "data-value-of": "gold" })) missing.push(`${f.id}: the coin`);
        for (const l of store.getSnapshot().model.legal) {
          const a = l.action as { readonly t: string; readonly card?: number; readonly target?: number | null };
          if (a.t === "play") {
            if (!drawn(html, { "data-card-uid": String(a.card), "data-card-zone": "hand" })) missing.push(`${f.id}: ${l.key} (its card)`);
            if (a.target !== null && a.target !== undefined && !drawn(html, { "data-drop": `e${a.target}` })) missing.push(`${f.id}: ${l.key} (its foe's drop)`);
            continue;
          }
          // The cart's removal is one control: the deck it opens holds the rest (shop.test.tsx).
          if (a.t === "removeCard") {
            if (!drawn(html, { "data-control": TAKE_OUT.open })) missing.push(`${f.id}: the cart's removal`);
            continue;
          }
          // What is paid for or cannot be taken back is lifted before it is taken: its control brings it up large.
          if (a.t === "buyCard" || a.t === "buyRelic" || a.t === "upgrade" || readHub(l.key as string)?.t === "take") {
            if (!drawn(html, { "data-control": CLOSER.at(l.key as string) })) missing.push(`${f.id}: ${l.key} (its closer look)`);
            continue;
          }
          // The Wood Chipper is fed a card that is held: the card and the machine it goes into (hand.test.tsx holds one).
          const fed = /^mech:line:feed:(\d+)$/.exec(l.key as string)?.[1];
          if (fed !== undefined) {
            if (!drawn(html, { "data-card-uid": fed, "data-card-zone": "hand" }) || !drawn(html, { "data-drop": DROP.chipper })) missing.push(`${f.id}: ${l.key} (its card and the machine)`);
            continue;
          }
          // A Stash's card and its coin, one of Wheels's first parts, and sleep are looked at before they are hers.
          if ((a.t === "takeThing" || a.t === "takeRelic" || a.t === "offDuty") && drawn(html, { "data-control": CLOSER.at(l.key as string) })) continue;
          // A card a fight pays is raised first (raise.tsx).
          if (a.t === "takeCard" && drawn(html, { "data-raises": l.key as string })) continue;
          // The first offer has one way out: Walk on turns the gods down and leaves the parts (sellers.tsx).
          if (a.t === "leaveRelic" && drawn(html, { "data-control": "walk-on", "data-action-key": HUB.walk })) continue;
          if (!drawn(html, { "data-action-key": l.key as string })) missing.push(`${f.id}: ${l.key}`);
        }
      }
      expect(pages).toBeGreaterThan(20);
      expect(missing).toEqual([]);
    });

  // Regression (2026-12-22): what a foe said stood over the whole of Scuff, and a long line over the first foe's intent.
  it("says a foe's line in the room between Scuff and the foes, on every phone and at every place", () => {
    for (const [w, h] of [[712, 300], [750, 340], [844, 390], [932, 430]] as const) for (const f of frames.filter((x) => x.id.startsWith("encounter-") && !x.id.endsWith("-land"))) {
      const l = phoneLayoutFor(phoneMarkup(f.save as GameState, [w, h], null).store.getSnapshot().model as never, phoneBox(w, h));
      if (l === null) continue;
      const r = besideHer(l, phoneBox(w, h)), at = `${f.id} at ${w}x${h}`;
      expect(r.x, at).toBeGreaterThanOrEqual(l.hero.feet.x + (l.hero.height * DRAWN_SHARE) / 2);
      expect(r.w, at).toBeGreaterThanOrEqual(150);
      for (const foe of l.foes) expect(r.x + r.w, at).toBeLessThanOrEqual(foe.plate.x + PHONE.gap);
    }
  });

  // Regression (2026-12-24): what Lord Alabaster says first lay on the second row of his floor's rule, which is said whole till a card is played.
  it("says a foe's line under the place's rule while that is said whole, on every phone", () => {
    for (const [w, h] of [[712, 300], [750, 340], [844, 390], [932, 430]] as const) for (const k of ["a3-boss", "a3-deep", "a3-collection"]) {
      const { html, store } = phoneMarkup(spotFight(k), [w, h], null), model = store.getSnapshot().model, box = phoneBox(w, h);
      const l = phoneLayoutFor(model as never, box)!, says = /data-spoken="" style="([^"]*)"/.exec(html), at = `${k} at ${w}x${h}`;
      expect(says, at).not.toBeNull();
      const top = Number(/(?:^|;)top:([\d.]+)/.exec(says![1]!)![1]) + besideHer(l, box).y;
      expect(top, at).toBeGreaterThanOrEqual(saidOn(mechOf(pageObs(model)!)!.line.spot.trick!, box, l).foot);
    }
  });

  // A real fault (played by thumb, 2026-12-25): once the last wave had come her Styles in play had no room at all, and of their names stood "CRO" and "VE +" for the rest of the fight.
  it("leaves the Styles in play their room once nobody is left to come", () => {
    const wide = (s: GameState, size: readonly [number, number]): number => Number(/data-region="in-play"[^>]*?[;"]width:([\d.]+)px/.exec(phoneMarkup(s, size, null).html)![1]);
    const first = unhurt(spotFight("a2-first-swarm", {}, ["vertigo", ...STARTER])), uid = Number(Object.keys(first.run.deck)[0]);
    const before = play(game, edit(game, first, (es) => { Object.assign(es.enc.piles, { hand: [{ uid, paired: false }], window: [], unseen: Object.keys(es.run.deck).map(Number).filter((u) => u !== uid) }); }), uid).state;
    let last = before;
    while (toCome(last) > 0) last = act(game, lineFor(last, 9999), `endTurn:land:${standing(last)[0]!.uid}`).state;
    for (const size of [[712, 300], [844, 390], [932, 430]] as const) expect(wide(last, size), size.join("x")).toBeGreaterThanOrEqual(wide(before, size));
  });

  // Regression (2026-12-24): how often Lord Alabaster gets up lay across his shins, and his first line across the first piece of his collection.
  it("has Lord Alabaster's own signs before his feet, and his first line under what hangs over it", () => {
    for (const [w, h] of [[712, 300], [750, 340], [844, 390], [932, 430]] as const) for (const k of ["a3-boss", "a3-deep", "a3-collection"]) {
      const { html, store } = phoneMarkup(spotFight(k), [w, h], null), box = phoneBox(w, h), l = phoneLayoutFor(store.getSnapshot().model as never, box)!, lord = l.foes.at(-1)!, at = `${k} at ${w}x${h}`;
      const right = Number(new RegExp(`data-status-row="e${lord.uid}" style="[^"]*?right:calc\\(50% \\+ (-?\\d+)px\\)`).exec(html)?.[1]);
      expect(lord.plate.x + lord.plate.w / 2 - right, at).toBeLessThanOrEqual(lord.feet.x - lord.height / 5);
      const labels = [...html.matchAll(/data-hung-is="up" style="[^"]*?top:([\d.]+)px/g)].map((m) => Number(m[1]) + 18);
      expect(labels, at).toHaveLength(k === "a3-collection" ? 4 : 0);
      expect(Number(/data-spoken="" style="[^"]*?top:([\d.]+)px/.exec(html)![1]) + besideHer(l, box).y, at).toBeGreaterThanOrEqual(Math.max(0, ...labels));
    }
  });

  // Regression (2026-12-23): two Styles in play lay over the heat on Suet's pot and the button that tips it.
  it("hangs the Styles in play clear of the number on Suet's pot, on every phone", () => {
    const styles = ["muscle_memory", "ambidextrous"];
    const state = edit(game, spotFight("a2-boss", {}, [...STARTER, ...styles]), (es) => {
      const p = es.enc.piles, is = (u: CardUid): boolean => styles.includes(es.run.deck[u]!.card);
      p.habits = [...p.hand.map((c) => c.uid), ...p.unseen].filter(is);
      p.hand = p.hand.filter((c) => !is(c.uid));
      p.unseen = p.unseen.filter((u) => !is(u));
    });
    for (const [w, h] of [[750, 340], [844, 390], [932, 430]] as const) {
      const { html, store } = phoneMarkup(state, [w, h], null), l = phoneLayoutFor(store.getSnapshot().model as never, phoneBox(w, h))!;
      const top = Number(/data-region="in-play"[^>]*?[;"]top:(\d+)px/.exec(html)?.[1]), high = Number(/data-region="in-play"[^>]*?[;"]height:(\d+)px/.exec(html)?.[1]);
      expect(top + high, `${w}x${h}`).toBeLessThanOrEqual(thingAt(l, "a2-boss").at.y - 12);
    }
  });

  /** A fight's page on a phone `t` ms into a moment of a replay, which `is` lays on the model. */
  function midway(state: GameState, size: readonly [number, number], t: number, is: (foe: number) => Partial<Shape["model"]>): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: (...of) => ({ ...fakeReplayer(...of), progress: () => ({ replay: 1, t, factor: 1, total: 99_999 }) }) });
    store.loadFixture(state as Shape["state"]);
    store.settleNow();
    const model = store.getSnapshot().model, box = phoneBox(size[0], size[1]);
    const page = createElement(PhoneFight, { box, model: { ...model, ...is(model.view!.encounter!.enemies[0]!.uid as number) }, send: () => {} } as ComponentProps<typeof PhoneFight>);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, page)));
  }

  // Regression (seen on film, 2026-12-24): the plaques of her Styles lay over the sum as it climbed, and over the whole of it.
  it("puts her Styles in play away from her first trick until the blow, where the sum climbs", () => {
    const state = lineFor(edit(game, spotFight("a3-deep", {}, [...STARTER, "muscle_memory"]), (es) => {
      const p = es.enc.piles, style = [...p.hand.map((c) => c.uid), ...p.unseen].find((u) => es.run.deck[u]!.card === "muscle_memory")!;
      p.habits = [style];
      p.hand = p.hand.filter((c) => c.uid !== style);
      p.unseen = p.unseen.filter((u) => u !== style);
    }), 5);
    const at = (t: number): { readonly sum: boolean; readonly styles: boolean } => {
      const html = midway(state, [844, 390], t, (foe) => ({ landed: { foe, replay: 1, at: 0 } }));
      expect(html).toContain('data-region="in-play"');
      return { sum: html.includes("data-landing-count"), styles: !/<div data-makes-room[^>]*opacity:0[^>]*><div data-region="in-play"/.test(html) };
    };
    expect([1, 300, 99_000].map(at)).toEqual([{ sum: true, styles: false }, { sum: true, styles: false }, { sum: false, styles: true }]);
  });

  // Regression (seen on film, 2026-12-24): GETS BACK UP lay across the sign over his plate that says with how much, and over
  // him as he knelt, who is no higher on a phone than the words are.
  it("has the words over him who gets back up clear of the signs over his plate, and before him where he does it by himself", () => {
    for (const size of [[712, 300], [750, 340], [844, 390], [932, 430]] as const) for (const k of ["a3-deep", "a2-boss"]) for (const ms of [900, undefined]) {
      const state = spotFight(k), l = phoneLayoutFor(phoneMarkup(state, size, null).store.getSnapshot().model as never, phoneBox(size[0], size[1]))!, at = `${k} at ${size.join("x")}`;
      const html = midway(state, size, 400, (foe) => ({ fallen: { uid: foe, up: 2000, ...(ms === undefined ? {} : { ms }), replay: 1, at: 0 } }));
      const [, left, top, high, across] = /data-fallen="up"[^>]*?[;"]left:([\d.]+)px;top:([\d.]+)px;font-size:([\d.]+)px[^>]*?translate\(clamp\([^,]+, (-\d+)%/.exec(html)!, f = l.foes[0]!;
      expect(Number(top) + (Number(high) * 1.2) / 2, at).toBeLessThan(f.plate.y - l.kerb.iron - MARK_H.phone);
      expect([Number(across), Number(left) < f.feet.x - f.height * 0.2], at).toEqual(ms === undefined ? [-50, false] : [-100, true]);
    }
  });

  it("draws every card of the line on a phone, and one thing to hold for all it says", () => {
    const f = frames.find((x) => x.id === "line-counter")!;
    const { html, store } = phoneMarkup(f.save as GameState, [844, 390], null);
    const line = mechOf(pageObs(store.getSnapshot().model)!)!.line;
    expect(html).toContain('data-control="line"');
    expect(line.cards.length).toBeGreaterThan(0);
    for (const c of line.cards) expect(drawn(html, { "data-stuck": String(c.uid) }), c.name).toBe(true);
    for (const tag of html.matchAll(/<span[^>]*data-stuck="[^>]*>/g)) expect(tag[0]).not.toContain("data-tip-line");
  });

  it("draws every card of a fight's hand in the hand's zone with its signs, its words a hold away", () => {
    const f = frames.find((x) => x.id === "fight-hand-10")!;
    const { html, store } = phoneMarkup(f.save as GameState, [750, 340], null);
    const hand = store.getSnapshot().model.view?.encounter?.hand ?? [];
    expect(hand.length).toBeGreaterThan(5);
    for (const c of hand) expect(drawn(html, { "data-card-uid": String(c.uid), "data-card-zone": "hand" }), String(c.uid)).toBe(true);
    // A phone's hand card is too small for its words at 12 px: each shows its picture, its name and what it gives as icons.
    expect([...html.matchAll(/data-card-marks=""/g)].length).toBe(hand.length);
  });
});

// Regression (2026-12-24): Velvet at 1 health has three signs, beginning beside her face, and the last ran past the page's right edge.
describe("what stands over a head on a phone", () => {
  it("ends inside the page however much of it there is, where it begins beside a face", () => {
    const to = 750 - PHONE.gap, head = { x: 600, y: 40, w: 40, h: 40 };
    for (const wide of [60, 120, 180, 220]) {
      const s = signsStand([{ uid: 1, x: 645, left: 200, right: 2 * (to - 620), foot: 60, side: 1, wide: (of) => wide * of, high: (of) => 43 * of }], [head], [], { from: 340, to }).get(1)!;
      expect(s.x + s.wide / 2, `${wide}`).toBeLessThanOrEqual(to + 0.01);
    }
  });
});

describe("the act's page on a phone", () => {
  // grid.tsx's zine page drew every stop at its least, 40 px, in a phone's room (318 px high at most under the bar), under
  // the press floor; drawn at zineSize every stop has a tap of its own, in a box that scrolls where the room is too low.
  it("gives every stop at least the press floor on every size of the phone grid, in a box that scrolls where it must", () => {
    const seen = new Set<string>();
    for (const f of frames.filter((x) => x.tags.includes("page:run"))) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(f.save as Shape["state"]);
      store.settleNow();
      const map = layerOf(store.getSnapshot().model).map;
      if (map === undefined || seen.has(map.stops.map((x) => x.id).join())) continue;
      seen.add(map.stops.map((x) => x.id).join());
      for (const [w, h] of PHONE_GRID)
        for (const side of [0, Math.max(280, Math.round(w * 0.4))]) {
          const room = { w: w - 2 * 12 - side, h: h - 48 - 2 * 12 };
          const size = zineSize(map, room);
          expect(size.w, `${f.id} at ${w}x${h}`).toBeGreaterThanOrEqual(room.w);
          expect(size.h, `${f.id} at ${w}x${h}`).toBeGreaterThanOrEqual(room.h);
          const geo = zineGeometry(map, size.w, size.h, game, true), at = `${f.id} at ${w}x${h}${side > 0 ? " beside the offer" : ""}`;
          expect(geo.stop, at).toBeGreaterThanOrEqual(ON_PHONE.least);
          expect(geo.press, at).toBeGreaterThanOrEqual(PRESS);
        }
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  // Regression (Act 3 played by a finger at 844 by 390, 2026-12-24): what the first tap on a stop said lay on the stop, for it was
  // too wide for either side and too tall for over and under; the second tap, which goes there, fell on it.
  it.each([[932, 430], [844, 390], [667, 375]])("has room beside every stop at %d by %d for what it says, however tall that is", (w, h) => {
    for (let n = 1; n <= 12; n++) {
      const map = { stops: newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops, kinds: {}, paths: [] } as unknown as MapFacts, size = zineSize(map, { w, h: h - 52 }), g = zineGeometry(map, size.w, size.h, game, true);
      for (const s of map.stops) {
        const p = g.at(s.id), d = g.sizeOf(s, true), wide = signWide(420, besideStop(p.x, d, size.w)), r = (d * 1.14) / 2, anchor = { x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r };
        // As wide as a phone's largest letters make it, or as every slip.
        const tip = { w: wide === undefined ? 268 : (wide * 16) / 14, h: h - 16 }, at = placeTip(anchor, tip, { w, h });
        expect(at.x + tip.w <= anchor.x || at.x >= anchor.x + anchor.w, `seed ${n}, ${s.id}: ${Math.round(tip.w)} px wide at ${Math.round(at.x)}, the stop at ${Math.round(p.x)}`).toBe(true);
      }
    }
  });

  // Regression (played by thumb, 2026-12-24): the page was 80 px higher than the room it had, so its top row was cut and the
  // undercity lay under the edge. And whoever stands at the last column stood over Lord Alabaster before his dome.
  it.each([[932, 430], [844, 390]])("holds an act whole at %d by %d, with nobody of the last column over him who waits before the dome", (w, h) => {
    for (let n = 1; n <= 12; n++) {
      const stops = newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops;
      const map = { stops, kinds: {}, paths: [] } as unknown as MapFacts, room = { w, h: h - 52 };
      expect(zineSize(map, room), `seed ${n}`).toEqual(room);
      const g = zineGeometry(map, room.w, room.h, game, true), him = beforeHisDome(map, g);
      const street = map.stops.map((s) => g.at(s.id)).filter((p) => p.y < (g.below?.y ?? Infinity)).map((p) => p.x);
      const last = Math.max(...street), column = Math.max(...street.filter((x) => x < last));
      expect(him, `seed ${n}`).toBeGreaterThan(column + g.figure.broad / 2);
      expect(him, `seed ${n}`).toBeLessThanOrEqual(last);
    }
  });

  // Regression (played by thumb at 844 by 390, 2026-12-24): beside the gods' offer, which takes two fifths of the page, it
  // stood upright, cut above and below.
  it.each([[932, 430], [844, 390]])("is whole beside the gods' offer too at %d by %d, and lies on its side as it always does", (w, h) => {
    for (let n = 1; n <= 12; n++) {
      const map = { stops: newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops, kinds: {}, paths: [] } as unknown as MapFacts, room = { w: w - Math.round(0.4 * w), h: h - 54 };
      expect(zineSize(map, room), `seed ${n}`).toEqual(room);
      expect(zineGeometry(map, room.w, room.h, game, true).orient, `seed ${n}`).toBe("across");
    }
  });

  // Regression (played by thumb, 2026-12-24): Act 2 opened with nobody on its map, so it did not say where she was.
  it.each([[1, 932, 430], [1, 844, 390], [2, 932, 430], [2, 844, 390]])("has her before act %d's first stops at %d by %d, under them and on the page", (act, w, h) => {
    for (let n = 1; n <= 24; n++) {
      const stops = (act === 1 ? newRun(game, { seed: seed(n), difficulty: "hard" }) : DOORS["a2-boss"]!(n)).run.map!.stops;
      const map = { stops, kinds: {}, paths: [] } as unknown as MapFacts, size = zineSize(map, { w, h: h - 52 }), g = zineGeometry(map, size.w, size.h, game, true);
      const first = stops.filter((s) => !stops.some((x) => (x.to as readonly string[]).includes(s.id))).map((s) => g.at(s.id)), her = startOf(first, g);
      expect(her, `seed ${n}`).not.toBeNull();
      expect(her!.y - her!.tall, `seed ${n}`).toBeGreaterThan(Math.max(...first.map((p) => p.y)) - g.stop / 2);
      expect(her!.y, `seed ${n}`).toBeLessThan(size.h - g.stop * 0.34);
    }
  });

  // Regression (seen at 932 by 430, 2026-12-24): the map opened with five marks cut through by the edge it goes on past.
  it("opens at 712 by 300, where an act can't stand whole, with every way on whole, and an act's start with no mark cut through", () => {
    for (let n = 1; n <= 12; n++) {
      const stops = newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops, map = { stops, kinds: {}, paths: [] } as unknown as MapFacts;
      const room = { w: 712, h: 248 }, size = zineSize(map, room), g = zineGeometry(map, size.w, size.h, game, true), ways = stops.filter((s) => !stops.some((x) => (x.to as readonly string[]).includes(s.id))).map((s) => s.id);
      const { y } = zineScroll(map, ways, size, room), of = (id: string) => ({ from: g.at(id).y - g.stop / 2 - y, to: g.at(id).y + g.stop / 2 - y });
      expect(size.h, `seed ${n}`).toBeGreaterThan(room.h);
      for (const id of ways) expect([of(id).from >= 0, of(id).to <= room.h], `seed ${n}: ${id}`).toEqual([true, true]);
      for (const s of stops) for (const edge of [0, room.h]) expect(of(s.id).from < edge - 2 && of(s.id).to > edge + 2, `seed ${n}: ${s.id} at ${edge}`).toBe(false);
      for (const at of stops.filter((s) => s.to.length > 0)) {
        const y = zineScroll({ ...map, at: at.id }, at.to, size, room).y;
        for (const id of at.to) expect([g.at(id).y - g.stop / 2 >= y, g.at(id).y + g.stop / 2 <= y + room.h], `seed ${n}: ${id} from ${at.id}`).toEqual([true, true]);
      }
    }
  });

  // Regression (played by thumb, 2026-12-24): beside the gods' offer the map opened with the ways on in sight and her head cut
  // off by the box's top, though there was room for all of her under it.
  it.each([["beside an offer at 844 by 390", 510, 335], ["at 712 by 300", 712, 248]])("opens with all of her in sight %s, wherever the box can hold her with every way on", (_, w, h) => {
    let held = 0;
    for (let n = 1; n <= 12; n++) {
      const stops = newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops, map = { stops, kinds: {}, paths: [] } as unknown as MapFacts;
      const room = { w, h }, size = zineSize(map, room), g = zineGeometry(map, size.w, size.h, game, true);
      for (const s of stops.filter((x) => x.to.length > 0)) {
        const all = [s.id, ...s.to].map((id) => g.at(id).y), top = Math.min(...all) - g.figure.tall, head = Math.max(0, g.at(s.id).y - g.figure.tall), end = Math.max(...all) + g.stop / 2;
        // What an edge says of the page beyond it takes 30 of the box at each end.
        if (end - top + 60 > h) continue;
        held++;
        const { y } = zineScroll({ ...map, at: s.id }, s.to, size, room);
        expect([head >= y, g.at(s.id).y + g.stop / 2 <= y + h], `seed ${n}, from ${s.id}`).toEqual([true, true]);
      }
    }
    expect(held).toBeGreaterThan(50);
  });

  // Regression (2026-12-23, a test player's F9): the map opened on day 3 with one of day 4's ways cut off above its box, which
  // says that it goes on below and to the right and never above. The box is lower than any phone's, so that there are places it cannot hold.
  it("opens with none of the ways on cut off above it, from every stop of an act", () => {
    let places = 0, short = 0;
    for (let n = 1; n <= 12; n++) {
      const map = newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!;
      const facts = { stops: map.stops, kinds: {}, paths: map.stops.flatMap((s) => s.to.map((to) => [s.id, to])) } as unknown as MapFacts;
      const room = { w: 820, h: 200 }, size = zineSize(facts, room), g = zineGeometry(facts, size.w, size.h, game, true);
      for (const s of map.stops.filter((x) => x.to.length > 0)) {
        const y = zineScroll({ ...facts, at: s.id }, s.to, size, room).y;
        const ways = facts.stops.filter((x) => (s.to as readonly string[]).includes(x.id)).map((x) => ({ y: g.at(x.id).y, half: g.sizeOf(x, true) / 2 }));
        for (const x of ways) expect(x.y - x.half - y, `seed ${n}, from ${s.id}`).toBeGreaterThanOrEqual(0);
        places++;
        if (ways.some((x) => x.y + x.half - y > room.h)) short++;
      }
    }
    expect(places).toBeGreaterThan(100);
    expect(short, "and there are places whose ways a box can't hold").toBeGreaterThan(0);
  });

  it("draws the act's page in a box that scrolls both ways on the run page and in the map's drawer", () => {
    const f = frames.find((x) => x.id === "run")!;
    for (const drawer of [null, "map"] as const) {
      const { html } = phoneMarkup(f.save as GameState, [750, 340], drawer);
      expect(html, String(drawer)).toMatch(/data-region="map-scroll"[^>]*overflow:auto/);
      expect(html, String(drawer)).toContain('data-region="map"');
    }
  });
});

describe("what a debt asks on a phone", () => {
  // Regression (seen, 2026-12-24): four foes with the Bailiff at the end, under the signs of the page's corner. What pays him
  // stood under those signs, and then on what the next foe will do.
  it.each([[844, 390], [712, 300]] as const)("is over the Bailiff's sign or by the counter, and once, where the page's corner leaves him little room: %i by %i", (w, h) => {
    const save = frames.find((x) => x.id === "boss-bailiff")!.save as GameState, { html, store } = phoneMarkup(save, [w, h], null);
    expect(html.match(/data-asks=""/g)).toHaveLength(1);
    const l = phoneLayoutFor(store.getSnapshot().model as never, phoneBox(w, h))!, his = l.foes.at(-1)!, byCounter = /data-debt-asks="[^"]*"(?:(?!data-debt-asks).)*data-asks=""/.test(html);
    // A splash and what is over it, under the corner's 40.
    if (his.intent.y < 40 + 2 * 21) expect(byCounter).toBe(true);
    // Never on his head.
    expect(html).not.toMatch(/data-asks=""[^>]*top:100%/);
  });
});

describe("the stage on a phone", () => {
  // The contract (shape.tsx `SceneOf`): on a phone box the stage stands each figure where the phone's layout puts it, so a
  // plate stands under its figure, on the same set (table.tsx `placeIn`): at the Last Park too, whose case is no act's.
  for (const id of ["fight", "boss-bailiff", "last"])
    it(`stands Scuff and each foe where the phone's plates stand: frame ${id}`, () => {
      const f = frames.find((x) => x.id === id)!;
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(f.save as Shape["state"]);
      store.settleNow();
      const m = store.getSnapshot().model;
      const enc = m.obs!.screen.view === "encounter" ? m.obs!.screen : null;
      for (const [w, h] of PHONE_GRID) {
        const box = phoneBox(w, h);
        const scene = client.views.stage(m, box)!;
        const l: FightLayout = phoneLayoutFor(m, box)!;
        expect(l, `${w}x${h}`).toEqual(phoneLayoutOf(box, foesLaid(laidFoes(m)!), placeIn(enc!)));
        expect(scene.rect, `${w}x${h}`).toEqual(l.stage);
        for (const fig of scene.figures) {
          const want = fig.id === "hero" ? l.hero : l.foes.find((x) => `e${x.uid}` === fig.id)!;
          // Whoever has just stepped in is still half a pace behind his plate.
          const him = enc!.enemies.find((e) => `e${e.uid}` === fig.id), back = him !== undefined && onHisWay(him, m) ? ON_HIS_WAY.back * want.height : 0;
          expect({ x: fig.feet.x + l.stage.x, y: fig.feet.y + l.stage.y }, `${fig.id} at ${w}x${h}`).toEqual({ x: want.feet.x + back, y: want.feet.y });
          expect(fig.height, `${fig.id} at ${w}x${h}`).toBe(want.height);
        }
      }
      if (id === "last") expect(placeIn(enc!)).toBe("last-park");
    });
});

describe("what LAND and RIDE ON say on a phone", () => {
  // Regression (2026-12-24, somebody new, by thumb): the words of a held RIDE ON lay over two of the three LANDs and the
  // bars, just where riding is weighed against landing.
  it.each([[844, 390], [932, 430]] as const)("stands at her side at %d by %d in every fight, over no LAND and no bar, however long it is", (w, h) => {
    const box = phoneBox(w, h), room = box.size;
    let things = 0;
    for (const key of FIGHT_KEYS) {
      const { html, store } = phoneMarkup(lineFor(spotFight(key), 40), [w, h], null), l = phoneLayoutFor(store.getSnapshot().model as never, box)!;
      const bars = l.foes.map((f) => f.plate), thing = /<button[^>]*data-land="thing"[^>]*left:([\d.]+)px;top:calc\(([\d.]+)px/.exec(html), on = { size: "phone", parts: 1 } as const, wide = landWide(on) * l.u;
      // The place's own thing has a LAND too, where it stands on the stage; its price hangs out at the strip's end.
      const lands = [...bars.map((b) => ({ x: b.x, y: landTop(l), w: b.w, h: 34 * l.u })), ...(thing === null ? [] : [{ x: Number(thing[1]) - wide / 2, y: Number(thing[2]) - 16 * l.u, w: wide, h: 34 * l.u }])], prices = lands.slice(bars.length).map((r) => ({ ...r, x: r.x + r.w + landOut(on) * l.u - 55 * l.u, w: 55 * l.u })), line = /<[a-z]+[^>]*data-lies="[^"]*"[^>]*>/.exec(html)![0];
      const [x, y, lw, lh] = ["left", "top", "width", "height"].map((s) => Number(new RegExp(`[";]${s}:([\\d.]+)px`).exec(line)![1])) as [number, number, number, number], clear = [...bars, ...lands, ...prices, { x, y, w: lw, h: lh }];
      const tail = { x: room.w - 122 * l.u, y: room.h - 137 * l.u, w: 122 * l.u, h: 137 * l.u };
      // What each says of where its words stand: the nearest part round it that says it (the shell's `TipLayer`).
      const says = (mark: string): string => [...html.slice(0, html.indexOf(mark)).matchAll(/data-tip-stands="(foot[^"]*)"/g)].at(-1)![1]!;
      things += thing === null ? 0 : 1;
      for (const [who, anchor, at] of [["RIDE ON", tail, says("data-tail=")], ...lands.slice(0, bars.length).map((r, i) => [`LAND ${i + 1}`, r, says("data-land=")] as const)] as const)
        for (let high = 80; high <= room.h - 16; high += 10) {
          const tip = { w: 268 * l.u, h: high }, others = clear.filter((c) => c !== anchor);
          const p = placeAt(at, anchor, anchor, tip, room, others) ?? placeLeast(at, anchor, tip, room, others, placeTip(anchor, tip, room, others));
          // No place is clear of the thing's whole strip: its price is.
          expect([...bars, ...lands.slice(0, bars.length), ...prices, anchor].filter((r) => meet({ ...p, ...tip }, r)), `${key}, ${who}, ${high} px high at ${Math.round(p.x)}, ${Math.round(p.y)}`).toEqual([]);
        }
    }
    expect(things).toBeGreaterThan(0);
  }, 120_000);
});

// Regression (2026-12-24, a player with Frenzy): her wheel had a piece for each of three, and the fourth she had lost to a fall was missing nowhere.
it("has a piece of the wheel for all the energy her turns begin with, what a debt gives her too, and one she lost is missing", () => {
  const pieces = (energy: number): readonly [number, number] => {
    const s = edit(game, fightOf(game, fight("a1-example"), STARTER, { debt: (r) => ({ ...r, blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1 }], letGo: [1], nextId: 2 }) }), (es) => void (es.enc.player.energy = energy));
    const wheel = /<span[^>]* data-energy="".*?<\/svg>/s.exec(phoneMarkup(s, [844, 390], null).html)![0];
    return [wheel.split('data-tyre="has"').length - 1, wheel.split('stroke="#2a3038"').length - 1];
  };
  expect([pieces(4), pieces(3)]).toEqual([[4, 0], [3, 1]]);
});

describe("a hand card on a phone", () => {
  // Regression (2026-12-24): LAND's strip came to lie over the place that plays a card, and a press there landed the line
  // without it, at a price that counted it.
  it("has the press on LAND's strip while it is up, as on all of the stage", () => {
    const at = (looks?: number): string => phoneMarkup(position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless"], energy: 1 }), [844, 390], null, looks).html;
    const strips = (html: string): string[] => [...html.matchAll(/<button[^>]*data-land="[^"]*"[^>]*>/g)].map((m) => /pointer-events:(\w+)/.exec(m[0])![1]!);
    expect(new Set(strips(at()))).toEqual(new Set(["auto"]));
    expect(at(0)).toContain(`data-control="${CONTROL.playHere}"`);
    expect(new Set(strips(at(0)))).toEqual(new Set(["none"]));
  });

  // Regression (2026-12-24, somebody new, by thumb): LAND's strip lay across the picture of the card she held. Before that
  // the card lay over half of the strip, and "22" read as "2": test/on-head.test.tsx has where the strip is then.
  it("lies over all of the page while it is up, LAND's strips and whoever is turned up with them", () => {
    const { html } = phoneMarkup(frames.find((x) => x.id === "fight-line")!.save as GameState, [844, 390], null, 0);
    const over = (what: string): number[] => [...html.matchAll(new RegExp(`<[a-z]+[^>]*${what}="[^"]*"[^>]*z-index:calc\\(var\\(--z-live\\) \\+ (\\d+)\\)`, "g"))].map((m) => Number(m[1]));
    expect(over("data-peek-of")).toHaveLength(1);
    expect(over("data-strip-on-head").length).toBeGreaterThan(0);
    expect(Math.max(...over("data-strip-on-head"))).toBeLessThan(over("data-peek-of")[0]!);
  });

  // 2026-12-22: a card in a phone's hand was a name over an empty face, so each had to be lifted to be known.
  it("prints what it gives under its name: its symbols and points, then its Block", () => {
    const f = frames.find((x) => x.id === "fight")!;
    const { html, store } = phoneMarkup(f.save as GameState, [844, 390], null);
    const hand = store.getSnapshot().model.obs?.screen;
    if (hand?.view !== "encounter") throw new Error("no fight");
    expect(html.match(/data-card-marks=""/g) ?? []).toHaveLength(hand.hand.length);
    expect(cardMarks({ type: "attack", card: "nose_grab" as never, tier: 0 })).toEqual([[{ glyph: kindGlyph("hands") }, { text: "+2" }], [{ glyph: "guard", text: "3" }]]);
    expect(cardMarks({ type: "attack", card: "ollie" as never, tier: 0 })).toEqual([[{ text: "+6" }]]);
    expect(cardMarks({ type: "attack", card: "carve" as never, tier: 0 }).at(-1), "a card with more to it").toEqual([{ glyph: kindGlyph("spin") }, { text: "+3" }]);
    expect(cardMarks({ type: "attack", card: "five_forty" as never, tier: 0 }), "three of a kind").toEqual([[{ glyph: kindGlyph("spin") }, { text: "×3" }, { text: "+6" }]]);
  });

  // 2026-12-23: on No., where a trick counts double, a phone's hand printed each trick's half while its words said the whole.
  it("prints the points its words say, on whatever board she rides", () => {
    const { save } = frames.find((x) => x.id === "board-no")!;
    const played = gameForRun(game, (save as GameState).run);
    const s = structuredClone(save as GameState);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const says = observe(played, s).screen;
    if (says.view !== "encounter") throw new Error("no fight");
    const trick = says.hand.find((c) => c.card === ("nose_grab" as never))!;
    expect(trick.text).toContain("+4 to the line");
    expect(cardMarks(trick)[0]).toEqual([{ glyph: kindGlyph("hands") }, { text: "+4" }]);
  });
});
