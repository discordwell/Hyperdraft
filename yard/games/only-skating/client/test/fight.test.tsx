// The fight unit's tests (T7 r1, 2026-12-14: table.tsx, line.tsx, fight.tsx, gestures.tsx; brought to the T4 r4 rules
// by unit client, 2026-12-20; T7 r5, the fight unit, 2026-12-20). The fight's layout holds three and four foes, the line
// and a hand of ten inside every size of the grid on every set with no part over another, Scuff on her rail and each foe
// on the floor or a perch at the set's shares, and its tallest figure over half the art check's figure band; each party
// stands at its size of the composed screens; the Last Park's case stands on its own set and plate. Every legal action of
// the first fight and of a boss fight with a Bailiff standing has its gesture's target on the page; a card with no foe is
// played by a click (Pressure Flip, LN503, LN508; a card with a foe is held in test/hand.test.tsx, on a copy of the pack
// where one takes a foe); the line dragged rings every foe it can land on (LN503); each landing mark's claims are what
// the engine's own step does, and a landing of four of a kind wears the word Ultimate (LN509); each thing of the line
// anchors its term (LN496, LN606); the sticker says "Ride on" and what that takes, and is drawn off
// with why while she cannot ride; every glyph the fight draws is one the look draws, and a foe's hit is its party's
// want. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { heldTo, saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight, foe } from "../../content/keys.ts";
import { edit, endTurn, fightOf, read } from "../../test/helpers/fight.ts";
import { AIM_LINE, PLAY_LINE, clickOnCard, freePlay, playAt, playsOf, putsBack } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Perch, Shape } from "../shape.tsx";
import { hangsInAir } from "../bodies.ts";
import { glyphs } from "../glyphs.tsx";
import { SHEET } from "../sheet.ts";
import type { FightPlace } from "../shape.tsx";
import { CONTROL, DRAWN_SHARE, DROP, END, FEET_DROP, FIG, GLYPHS, KINDS, PARTY_FACES, PLATE, SEL, SET, TERM, ZONE, countryOf, heroArt, kindGlyph, mechOf, VALUE } from "../shape.tsx";
import { KIND_FOR, LINE_UID, SKATE_WITH_HER, useTermTip } from "../line.tsx";
import { blessingsOf } from "../../mechanics/debt/blessings.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { stands } from "../hand-moves.tsx";
import { LINES, SCUFF_SHARE, TAIL, encounterOf, intentOf, layoutFor, layoutOf, placeIn, saidRect, scaleOf } from "../table.tsx";
import { perchOf } from "../phone/table.ts";
import { handBoxes, lookedAtBox } from "./hand-boxes.ts";
import { turnOf } from "../turn.tsx";
import { blessingOfGod, handUid as uidInHand, lay, owing, lineData, tricksOf, uidOf } from "./pack.tsx";

const engine = client.engine;

const inside = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The design box of each window size of the grid. */
const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});

// ---- fights ---------------------------------------------------------------------------------------------------------------

/** The uid of the hand's first card of a key. */
const handUid = (_g: unknown, s: GameState, k: CardKey): number => uidInHand(s, k);

/** Act 1's boss while she owes a debt of the Carver's: the Pay Wagon and his Bailiff, three Ollies in the line. */
function bossWithABailiff(): GameState {
  const s = fightOf(game, fight("a1-boss"), STARTER, { seed: seedsOf("dev", 1)[0]!, act: 1, debt: (r) => owing(r, [blessingOfGod("spin")]) });
  return lay(s, ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie", "ollie"], 3);
}

/** Three troopers of the Levy on the stairs: the hand dealt, and the same with two Ollies in the line. */
const troopers = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER);
const troopersWithALine = (): GameState => lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"], 3);
/** The same with the first trooper at 1 health, so the landing on him fells him and carries on to the next. */
const troopersFelled = (): GameState =>
  edit(game, troopersWithALine(), (es) => {
    es.enc.enemies[0]!.hp = 1;
  });
/** The troopers with four spins on the bar, a landing of four of a kind, an Ultimate (LN509), worth `points` before the multiplier. */
const troopersFourSpins = (points = 20): GameState => {
  const spin = tricksOf("spin").find((k) => lineData(k)!.points[0] > 0)!;
  let s = troopers();
  for (let i = 0; i < 4 && read(game, s).enc.mech!["line"] !== undefined && (read(game, s).enc.mech!["line"] as { bar: { spin: number } }).bar.spin < 4; i++) s = lay(s, [spin, spin, spin, spin, spin], [spin]);
  return edit(game, s, (es) => {
    Object.assign(es.enc.mech!["line"] as object, { trickPoints: points, plainPoints: 0 });
  });
};

/** A Greedygut on his second turn: she is Grabbed; three Ollies in the line. */
function grabbed(): GameState {
  const s = endTurn(game, fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2 }), "ride").state;
  return lay(s, ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie", "ollie"], 3);
}

/** The Kick's troopers with a line open on a turn she is Whistled: she cannot ride on. */
const whistled = (): GameState => edit(game, troopersWithALine(), (es) => void ((es.enc.mech!["line"] as unknown as { whistled: boolean }).whistled = true));

/** The page a state draws, at a window's size, settled, as markup; `then` acts on the page's store before it is drawn. */
function page(state: GameState, size: readonly [number, number] = [1024, 768], then?: (store: Store<Shape>) => void): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  then?.(store);
  const b = boxFor({ w: size[0], h: size[1] }, size[1] < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** Whether markup draws an element a selector of `[attr="value"]` parts names (the gesture table's selectors). */
function drawn(markup: string, selector: string): boolean {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((m) => ` ${m[1]}="${m[2]!.replaceAll("&", "&amp;")}"`);
  if (want.length === 0) throw new Error(`a selector with no attribute: ${selector}`);
  return [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

/** The opening tags of markup that carry an attribute, each with its value. */
const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));

// ---- the tests ------------------------------------------------------------------------------------------------------------

describe("the fight's layout", () => {
  const three = [1, 2, 3].map((uid) => ({ uid, enemy: "trooper" }));

  // The integrator, 2026-12-14: laid out over the foes the replay had folded in, the first foe of a fight stood where
  // one foe stands and jumped aside when the second walked in (gfx/input/start.spec.ts, motion off, a pop).
  it("keeps a foe's place while the next walks in: the first of three stands where it stands once all three are in", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(troopers() as Shape["state"]);
    store.settleNow();
    const whole = store.getSnapshot().model;
    const v = whole.view!;
    const first = { ...whole, view: { ...v, encounter: { ...v.encounter!, enemies: v.encounter!.enemies.slice(0, 1) } } };
    for (const { box } of boxes) {
      const all = client.views.stage(whole, box)!.figures;
      const alone = client.views.stage(first, box)!.figures;
      expect(alone.map((f) => f.id)).toEqual(["hero", "e1"]);
      for (const f of alone) expect(f.feet, f.id).toEqual(all.find((x) => x.id === f.id)!.feet);
    }
  });
  for (const { name, box } of boxes) {
    it(`holds three foes, the line and ten cards inside ${name} with no part over another`, () => {
      const { w, h } = box.size;
      const l = layoutOf(box, three);
      const hand = handBoxes(l, 10);
      const parts: [string, Rect][] = [
        ["her plate", l.hero.plate],
        ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s plate`, f.plate]),
        ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s landing mark`, { x: f.land.x - 26, y: f.land.y - 26, w: 52, h: 52 }]),
        ["the line", l.line],
        ["the piles", l.counters],
        ["the played cards and the tail", l.endColumn],
        ["the hand", l.hand],
      ];
      for (const [what, r] of [...parts, ...hand.map((r, i): [string, Rect] => [`card ${i + 1}`, r])]) expect(inside(r, w, h), `${what} at ${name}`).toBe(true);
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} at ${name}`).toBe(false);
      // The line and the plates stand on the stage, over the hand's band; every card stands in the hand.
      expect(l.line.y + l.line.h).toBeLessThanOrEqual(l.bandTop);
      for (const r of hand) expect(r.x >= l.hand.x - 0.5 && r.x + r.w <= l.hand.x + l.hand.w + 0.5, `a card in the hand at ${name}`).toBe(true);
      // Each intent's row (a chip's height over its anchor) stands on the stage.
      for (const f of l.foes) expect(f.intent.y - 36, `foe ${f.uid}'s intent at ${name}`).toBeGreaterThanOrEqual(l.stage.y);
      // Right of the hand there is room for the played cards and for the tail.
      expect(l.endColumn.w).toBeGreaterThanOrEqual((TAIL.w - TAIL.over + 82) * l.u);
      // Regression (2026-12-23, a stranger at 1024 by 768): the last card, large under the pointer, lay on what stands beside the hand.
      hand.forEach((_, i) => {
        const large = lookedAtBox(l, 10, i);
        expect(large.x + large.w, `card ${i + 1} pointed at, at ${name}`).toBeLessThanOrEqual(l.hand.x + l.hand.w + 1);
        // Regression (2026-12-24): LAND lay over its head, and a press there ended the turn. It is 50 high with its price (land.tsx).
        for (const r of [large, lookedAtBox(l, 4, Math.min(i, 3), 2)]) {
          expect(r.y, `its head at ${name}`).toBeGreaterThanOrEqual((LINES.land + 50) * l.u - 0.5);
          expect(r.y + r.h, `its foot at ${name}`).toBeLessThanOrEqual(h + 0.5);
        }
      });
    });

    it(`stands the tallest figure of every fight over half the figure band at ${name}`, () => {
      const least = FIGURE_LEAST * box.size.h;
      const fights = [three, [1, 2, 3, 4, 5, 6].map((uid) => ({ uid, enemy: "crawler" })), [{ uid: 1, enemy: "pay_wagon" }], [{ uid: 1, enemy: "knight_captain" }]];
      for (const foes of fights) {
        const l = layoutOf(box, foes);
        const tallest = Math.max(l.hero.height, ...l.foes.map((f) => f.height));
        expect(tallest, `${foes.map((f) => f.enemy).join(", ")} at ${name}`).toBeGreaterThanOrEqual(least);
        // Every head and its intent stands on the stage; the plates and landing marks stand apart, inside the box.
        for (const f of l.foes) expect(f.feet.y - f.height).toBeGreaterThanOrEqual(l.stage.y);
        for (const [i, f] of l.foes.entries()) {
          expect(inside(f.plate, box.size.w, box.size.h)).toBe(true);
          if (i > 0) expect(meet(l.foes[i - 1]!.plate, f.plate)).toBe(false);
          expect(f.land.x - 26).toBeGreaterThanOrEqual(f.plate.x - 1);
          expect(f.land.x + 26).toBeLessThanOrEqual(f.plate.x + f.plate.w + 1);
        }
      }
    });
  }

  // Regression (2026-12-23, three troopers and three Bailiffs at 1728 by 934): the first two plates came out 87 and 105
  // wide, and their health's bars stuck out of them, one under the next.
  it("gives each foe of a crowd a plate that holds three figures of health and its bar", () => {
    const six = ["trooper", "trooper", "trooper", "bailiff_spin", "bailiff_grind", "bailiff_hands"].map((enemy, i) => ({ uid: i + 1, enemy }));
    const b = boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    const l = layoutOf(b.box, six);
    for (const f of l.foes) expect(f.plate.w, `foe ${f.uid}'s plate`).toBeGreaterThanOrEqual(104);
    expect(l.foes[0]!.plate.x).toBeGreaterThanOrEqual(l.hero.plate.x + l.hero.plate.w);
    for (const [i, f] of l.foes.entries()) if (i > 0) expect(meet(l.foes[i - 1]!.plate, f.plate)).toBe(false);
  });

  // T7 r5 (packet-vigil.md section 4): the composed screens stand Scuff 0.279 of the stage, a trooper 0.358, an Attendant
  // 0.483, a Bailiff 0.526, a Greedygut 0.586 and an Unbending Sentry 0.615; the stage's 3D cast is scaled by these heights.
  it("stands each party at its size of the composed screens, as shares of Scuff's", () => {
    const l = layoutOf(boxes[2]!.box, ["trooper", "attendant", "knight"].map((enemy, i) => ({ uid: i + 1, enemy })));
    const [trooper, attendant, knight] = l.foes.map((f) => f.height / l.hero.height);
    expect(trooper).toBeCloseTo(0.358 / 0.279, 1);
    expect(attendant).toBeCloseTo(0.483 / 0.279, 1);
    expect(knight).toBeCloseTo(0.615 / 0.279, 1);
    expect(scaleOf("brute")).toBeCloseTo(0.586 / 0.279, 1);
    expect(scaleOf(String(foe("bailiff_spin")))).toBeCloseTo(0.526 / 0.279, 1);
    expect(scaleOf("crawler")).toBeLessThan(1);
    // Alone with a trooper, Scuff stands her composed share of the stage, drawn.
    const one = layoutOf(boxes[2]!.box, [{ uid: 1, enemy: "trooper" }]);
    expect(one.hero.height * DRAWN_SHARE).toBeCloseTo(SCUFF_SHARE * one.stage.h, -1);
  });
});

// T7 r5 (shape.tsx `SET`, packet-vigil.md section 4): a fight is staged on levels, at the shares the Theatre builds its set
// at, so every figure stands on something; the plates stay on one row under the stage.
describe("the fight's set", () => {
  /** One place of each set of levels: places that share theirs lay out alike. */
  const PLACES = [...new Map((Object.keys(SET) as FightPlace[]).reverse().map((p) => [JSON.stringify([SET[p].hero, SET[p].floor, SET[p].perches]), p])).values()].reverse();
  /** Where a figure's wheels or soles touch the set: its feet passed less `FEET_DROP` of its drawn height. */
  const contact = (f: { readonly feet: { readonly y: number }; readonly height: number }): number => f.feet.y - FEET_DROP * f.height * DRAWN_SHARE;
  /** Whether wheels at `c` are on this perch, or in the air over it for one who hangs there; `y`: a share of the stage's height as a height. */
  const onPerch = (p: Perch, enemy: string, c: number, y: (share: number) => number): boolean => Math.abs(c - y(hangsInAir(enemy) ? (p.air ?? p.y) : p.y)) <= 1.5;
  const fights: readonly (readonly string[])[] = [["trooper", "trooper", "trooper"], ["trooper", "trooper", "sergeant", "trooper"], ["pay_wagon", String(foe("bailiff_spin"))], ["knight"], ["brute", String(foe("bailiff_spin"))], ["lord"], ["velvet", String(foe("rails_bailiff")), String(foe("rails_bailiff"))], ["receiver"], ["swarm_mother", "crawler", "crawler", "crawler"]];

  for (const place of PLACES)
    it(`stands Scuff on her rail and every foe on the floor or a perch of ${place}, at every size of the grid`, () => {
      const set = SET[place];
      let perched = 0;
      for (const { name, box } of boxes)
        for (const kinds of fights) {
          const l = layoutOf(box, kinds.map((enemy, i) => ({ uid: i + 1, enemy })), place);
          const at = `${kinds.join(", ")} on ${place} at ${name}`;
          const y = (share: number) => l.stage.y + share * l.stage.h;
          expect(l.hero.feet.x, at).toBe(Math.round(l.stage.x + set.hero.x * l.stage.w));
          expect(Math.abs(contact(l.hero) - y(set.hero.y)), `her wheels on the rail: ${at}`).toBeLessThanOrEqual(1.5);
          for (const f of l.foes) {
            const c = contact(f);
            const perch = set.perches.findIndex((p) => onPerch(p, kinds[f.uid - 1]!, c, y) && Math.abs(f.feet.x - (l.stage.x + p.x * l.stage.w)) <= 1);
            if (perch >= 0) perched++;
            else expect(Math.abs(c - y(set.floor)), `foe ${f.uid} on the floor: ${at}`).toBeLessThanOrEqual(1.5);
            // Every head and its intent's row stand on the stage.
            expect(f.intent.y - 36, `foe ${f.uid}'s intent: ${at}`).toBeGreaterThanOrEqual(l.stage.y);
            expect(f.feet.y - f.height, `foe ${f.uid}'s head: ${at}`).toBeGreaterThanOrEqual(l.stage.y);
          }
          // The plates stand on one row, under the stage's figures, inside the box, none over another.
          expect(new Set([l.hero.plate.y, ...l.foes.map((f) => f.plate.y)]).size, at).toBe(1);
          const plates = [l.hero.plate, ...l.foes.map((f) => f.plate)];
          for (const [i, r] of plates.entries()) {
            expect(inside(r, box.size.w, box.size.h), `plate ${i}: ${at}`).toBe(true);
            for (const q of plates.slice(i + 1)) expect(meet(r, q), `plates ${i}: ${at}`).toBe(false);
          }
          expect(Math.max(l.hero.height, ...l.foes.map((f) => f.height)), `the tallest: ${at}`).toBeGreaterThanOrEqual(FIGURE_LEAST * box.size.h);
        }
      // Each set's perch takes a foe somewhere: on the grid, or on a phone. A boss as high as the body of his file may have
      // no room over his head on a desk's perch, and stands on the floor before it.
      const phone = boxFor({ w: 844, h: 390 }, "phone");
      if (!phone.ok) throw new Error("a phone has no box");
      if (set.perches.length > 0) expect(perched + fights.filter((kinds) => perchOf(phone.box, kinds.map((enemy, i) => ({ uid: i + 1, enemy })), place) !== null).length, place).toBeGreaterThan(0);
    });

  // Regression (2026-12-24): her new body had no room on the perch, and she stood on the floor, the smallest of all.
  it("hangs Velvet in the air over the Last Park, her wheels over the Bailiffs' and the kerb's sign, at every size of a desk", () => {
    for (const { name, box } of boxes) {
      const l = layoutOf(box, ["velvet", String(foe("rails_bailiff")), String(foe("rails_bailiff"))].map((enemy, i) => ({ uid: i + 1, enemy })), "last-park"), [velvet, ...bailiffs] = l.foes;
      for (const b of bailiffs) expect(contact(b) - contact(velvet!), name).toBeGreaterThan(0.05 * l.stage.h);
    }
  });

  // Lord Alabaster comes with two Attendants, loses them and calls others: his step is under him all that time. (His body out of
  // a file had no room over its head on it, so he stood before it, and alone half beside it.)
  it("keeps Lord Alabaster on his own step, whoever stands with him", () => {
    const sizes = [[1728, 934], [1440, 900], [1280, 720]] as const;
    for (const [place, lord] of [["pool", "lord"], ["hung", "lord_collection"], ["deep", "lord_deep"]] as const)
      for (const beside of place === "pool" ? [0, 1, 2] : [0])
        for (const [w, h] of sizes) {
          const b = boxFor({ w, h }, "desk");
          if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
          const l = layoutOf(b.box, [...Array.from({ length: beside }, () => "deep_attendant"), lord].map((enemy, i) => ({ uid: i + 1, enemy })), place);
          const [step] = SET[place].perches, he = l.foes.at(-1)!, at = `${lord} with ${beside} beside him at ${w} by ${h}`;
          expect(Math.abs(he.feet.x - (l.stage.x + step!.x * l.stage.w)), at).toBeLessThanOrEqual(1);
          expect(Math.abs(contact(he) - (l.stage.y + step!.y * l.stage.h)), at).toBeLessThanOrEqual(1.5);
        }
  });

  // T7 r5 integrator: three crawlers leave Scuff the tallest, and the stage draws her picture about 0.92 of her layout
  // height, so at the old least share (0.22) the gate read her at 20.2% of the screen against its 20.8%. A small crowd's
  // tallest is drawn at 0.23 of the box at least, which the stage's trim keeps over the check's line.
  it("draws a small crowd's tallest figure big enough that the stage's drawing of it stays over the figure check's line", () => {
    for (const place of PLACES)
      for (const { name, box } of boxes) {
        const l = layoutOf(box, ["crawler", "crawler", "crawler"].map((enemy, i) => ({ uid: i + 1, enemy })), place);
        const tallest = Math.max(l.hero.height, ...l.foes.map((f) => f.height));
        expect(tallest * 0.92, `three crawlers on ${place} at ${name}`).toBeGreaterThanOrEqual(FIGURE_LEAST * box.size.h);
      }
  });

  // T7 r5 integrator: gfx:input's resize sweep caught the cold open's troopers jumping about 100 px between 1229 by 730
  // and 1254 by 725 (the window explained 48): a perch took a trooper once the room allowed. A foe stands where it stands
  // at every size of the window, so a perch is a boss's, a hard fight's lead's or a Bailiff's, chosen once per fight.
  it("keeps every foe on the same floor or perch as the window is resized, on every set", () => {
    const sizes: (readonly [number, number])[] = [];
    for (let w = 1024; w <= 2560; w += 6) for (const r of [0.5, 0.5625, 0.625, 0.75]) sizes.push([w, Math.round(w * r)]);
    for (const place of PLACES)
      for (const kinds of fights) {
        const seen = new Map<string, string>();
        for (const [w, h] of sizes) {
          const b = boxFor({ w, h });
          if (!b.ok) continue;
          const l = layoutOf(b.box, kinds.map((enemy, i) => ({ uid: i + 1, enemy })), place);
          const y = (share: number) => l.stage.y + share * l.stage.h;
          const where = l.foes.map((f) => SET[place].perches.findIndex((p) => onPerch(p, kinds[f.uid - 1]!, contact(f), y) && Math.abs(f.feet.x - (l.stage.x + p.x * l.stage.w)) <= 1)).join(",");
          seen.set(where, seen.get(where) ?? `${w}x${h}`);
        }
        expect([...seen.entries()], `${kinds.join(", ")} on ${place}`).toHaveLength(1);
      }
  });

  it("holds four foes, the line and ten cards inside 1024 by 768 on every set, with no part over another", () => {
    const box = boxes[0]!.box;
    for (const place of PLACES) {
      const l = layoutOf(box, ["trooper", "trooper", "sergeant", "trooper"].map((enemy, i) => ({ uid: i + 1, enemy })), place);
      const hand = handBoxes(l, 10);
      const parts: [string, Rect][] = [["her plate", l.hero.plate], ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s plate`, f.plate]), ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s landing mark`, { x: f.land.x - 26, y: f.land.y - 26, w: 52, h: 52 }]), ["the line", l.line], ["the piles", l.counters], ["the played cards and the tail", l.endColumn], ["the hand", l.hand]];
      for (const [what, r] of [...parts, ...hand.map((r, i): [string, Rect] => [`card ${i + 1}`, r])]) expect(inside(r, 1024, 768), `${what} on ${place}`).toBe(true);
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} on ${place}`).toBe(false);
    }
  });

  // T7 r5: the Last Park's first perch stands nearer her than the foes' part of every other set; a line said over the
  // stage stands clear of the foe on it.
  it("keeps a line said over the stage clear of every foe's intent and plate on every set", () => {
    for (const place of PLACES)
      for (const { name, box } of boxes)
        for (const kinds of fights) {
          const l = layoutOf(box, kinds.map((enemy, i) => ({ uid: i + 1, enemy })), place);
          const r = saidRect(l, box);
          for (const f of l.foes) {
            expect(r.x + r.w, `${kinds.join(", ")} on ${place} at ${name}: foe ${f.uid}'s intent`).toBeLessThanOrEqual(f.feet.x - 40);
            expect(r.x + r.w, `${kinds.join(", ")} on ${place} at ${name}: foe ${f.uid}'s plate`).toBeLessThanOrEqual(f.plate.x);
          }
          expect(r.y + r.h, `her plate on ${place} at ${name}`).toBeLessThanOrEqual(l.hero.plate.y);
        }
  });

  // The fight unit, 2026-12-20: a case's id has underscores (content/keys.ts `fight`) and the Last Park's case is dealt
  // in act 3, so `placeOfFight` read it as the Deep End: the park was drawn on the pool's plate and set.
  it("stands the Last Park's fight on the Last Park's set and plate, and each act's fight on its act's", () => {
    const park = fightOf(game, fight("a4-park"), STARTER, { act: 3 });
    const enc = engine.observe(park).screen;
    if (enc.view !== "encounter") throw new Error("not a fight");
    expect(placeIn(enc)).toBe("last-park");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(park as Shape["state"]);
    store.settleNow();
    expect(client.views.stage(store.getSnapshot().model, boxes[2]!.box)!.backdrop).toBe(PLATE["last-park"]);
    const acts: [string, 1 | 2 | 3, FightPlace][] = [["a1-first-boots", 1, "holy-ground"], ["a2-first-scouts", 2, "no-mans-land"], ["a3-first-brooms", 3, "deep-end"]];
    for (const [key, act, place] of acts) {
      const s = engine.observe(fightOf(game, fight(key), STARTER, { act })).screen;
      if (s.view !== "encounter") throw new Error("not a fight");
      expect(countryOf(placeIn(s)), key).toBe(place);
    }
  });

  it("draws Scuff with the changes of the gods whose blessings she holds", () => {
    const s = bossWithABailiff();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    const hero = client.views.stage(store.getSnapshot().model, boxes[2]!.box)!.figures.find((f) => f.id === "hero")!;
    expect(hero.art).toBe(heroArt(["spin"]));
    const bare = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    bare.setSettings({ speed: "instant" });
    bare.loadFixture(troopers() as Shape["state"]);
    bare.settleNow();
    expect(client.views.stage(bare.getSnapshot().model, boxes[2]!.box)!.figures.find((f) => f.id === "hero")!.art).toBe("player");
  });
});

describe("the fight's gestures", () => {
  it("draws the target of every legal action of the first fight and of a boss fight with a Bailiff standing, at two sizes", () => {
    const s = bossWithABailiff();
    // The line is open: the wagon's men and the Bailiff can each be landed on, and she can ride.
    expect(engine.legal(engine.observe(s)).map((l) => l.key)).toEqual(expect.arrayContaining([END.land(uidOf(s, "unpaid")), END.land(uidOf(s, "bailiff_spin")), END.ride]));
    for (const state of [troopers(), troopersWithALine(), s]) {
      const legal = engine.legal(engine.observe(state));
      for (const size of [[1024, 768], [1440, 900]] as const) {
        const m = page(state, size);
        for (const l of legal) {
          const g = gestures(l, engine.observe(state));
          // A click that needs one before it (a card picked up, then the stage) is drawn once that one is done.
          const via = g.kind === "click" ? (g.via ?? []) : [];
          for (const sel of via) expect(drawn(m, sel), `${l.key}: ${sel} at ${size.join("x")}`).toBe(true);
          if (via.length > 0) {
            const up = page(state, size, (store) => store.send({ kind: "local", msg: { t: "aim", card: (l.action as unknown as { card: number }).card } }));
            for (const at of g.kind === "click" ? [g.at] : []) expect(drawn(up, at), `${l.key}: ${at} at ${size.join("x")}`).toBe(true);
            continue;
          }
          const at = g.kind === "drag" ? [g.from, g.to] : g.kind === "click" ? [g.at] : [];
          for (const sel of at) expect(drawn(m, sel), `${l.key}: ${sel} at ${size.join("x")}`).toBe(true);
        }
      }
    }
  });

  it("drags a landing from the line onto its foe, clicks a card with no foe and then the stage, and presses the sticker for a ride", () => {
    const s = troopersWithALine();
    const obs = engine.observe(s);
    let clicked = 0;
    for (const l of engine.legal(obs)) {
      const g = gestures(l, obs);
      if (l.key.startsWith("endTurn:land:")) expect(g).toEqual({ kind: "drag", from: SEL.control(CONTROL.line), to: SEL.drop(DROP.foe(Number(l.key.split(":")[2]))) });
      else if (l.key === END.ride) expect(g).toEqual({ kind: "click", at: SEL.control(CONTROL.endTurn) });
      else if (l.action.t === "play" && l.action.target === null) {
        expect(g).toEqual({ kind: "click", at: SEL.control(CONTROL.playHere), via: [SEL.handCard(l.action.card as number)] });
        clicked++;
      }
    }
    expect(clicked).toBeGreaterThan(0);
  });

});

// The owner's play, 2026-12-19 (LN503, LN508: "I can't seem to play pressure flip!"): in the T4 r4 pool Pressure Flip
// takes no foe, and a click on it, the gesture a person tries, did nothing; only a drag onto the stage played it.
describe("a card with no foe", () => {
  const hand: readonly CardKey[] = ["pressure_flip", "ollie", "ollie", "brace", "boneless"];
  const withFlip = (): GameState => lay(fightOf(game, fight("a1-orders"), [...STARTER, "pressure_flip"]), hand, []);

  // The owner, 2026-12-12 (BRIEF 5.99): "sometimes I will click on a card and I don't actually want to play it". So one
  // click never spends a card, and the stage takes it on the next.
  it("picks Pressure Flip up on a click, and plays it on a click on the stage or a drag there", () => {
    const s = withFlip();
    const uid = uidInHand(s, "pressure_flip");
    const legal = engine.legal(engine.observe(s));
    const plays = playsOf(legal, uid);
    expect(plays.map((p) => p.target)).toEqual([null]);
    const key = plays[0]!.key;
    expect(clickOnCard({ touch: false, spine: false, aimed: false, plays })).toEqual({ t: "pick" });
    expect(freePlay(plays)).toBe(key);
    expect(playAt(plays, DROP.stage)).toBe(key);
    const g = gestures(legal.find((l) => l.key === key)!, engine.observe(s));
    expect(g).toEqual({ kind: "click", at: SEL.control(CONTROL.playHere), via: [SEL.handCard(uid)] });
    // The page draws the card, which says so, and the stage takes a click only while the card is up.
    const m = page(s, [1440, 900]);
    expect(drawn(m, SEL.handCard(uid))).toBe(true);
    expect(drawn(m, SEL.control(CONTROL.playHere))).toBe(false);
    expect(drawn(page(s, [1440, 900], (store) => store.send({ kind: "local", msg: { t: "aim", card: uid } })), SEL.control(CONTROL.playHere))).toBe(true);
    expect(tagsWith(m, "data-tip-line").map((t) => t.value)).toContain(PLAY_LINE);
    // The play takes it out of the hand and puts a flip on the bar.
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    expect(read(game, r.state).enc.piles.hand.some((h) => (h.uid as number) === uid)).toBe(false);
  });

  it("shows a fanned card first on a finger's tap on its spine, and picks a whole one up", () => {
    const plays = [{ key: "play:9" as never, target: null }];
    expect(clickOnCard({ touch: true, spine: true, aimed: false, plays })).toEqual({ t: "show" });
    expect(clickOnCard({ touch: true, spine: true, aimed: true, plays })).toEqual({ t: "pick" });
    // A tap on a whole card picks it up, as a click does.
    expect(clickOnCard({ touch: true, spine: false, aimed: false, plays })).toEqual({ t: "pick" });
    // A card with nothing to play does nothing; one with a foe is picked up, and put back by its next click.
    expect(clickOnCard({ touch: false, spine: false, aimed: false, plays: [] })).toEqual({ t: "none" });
    expect(clickOnCard({ touch: false, spine: false, aimed: false, plays: [{ key: "play:9:e1" as never, target: 1 }] })).toEqual({ t: "pick" });
    // A click off a foe, a card or a control puts a card picked up back; nothing is put back while none is held.
    expect(putsBack(9, 1, false)).toBe(true);
    expect(putsBack(9, 1, true)).toBe(false);
    expect(putsBack(9, 0, false)).toBe(false);
    expect(putsBack(null, 1, false)).toBe(false);
  });
});

// LN496, LN606 (2026-12-19): each thing on the line that has a meaning anchors its term, a kind's popout saying first
// what the kind is for, and a mouse's click opens its page (the term's id on `data-term-of`).
describe("the line's terms", () => {
  it("anchors what it comes to, and every mark on her that has one, to its term", () => {
    const m = page(troopersFourSpins(), [1440, 900]), terms = client.words.terms!.terms;
    const at = m.indexOf(tagsWith(m, "data-line-total")[0]!.tag);
    expect(m.slice(0, at)).toContain(`data-term-of="${TERM.line}"`);
    for (const id of new Set(tagsWith(m, "data-term-of").map((t) => t.value))) expect(terms.some((x) => x.id === id), id).toBe(true);
  });

  it("open their page on a click, and on no press that went off them and came back", async () => {
    const Sum = () => {
      const { tip, attrs } = useTermTip(TERM.line, () => ({ title: "42", line: "" }));
      return createElement("span", { ...tip, ...attrs, "data-sum": "" });
    };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const at = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Sum)));
    const mouse = { pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, buttons: 1, clientX: 5, clientY: 5, timeStamp: 1 };
    const opens = async (between: () => Promise<unknown>): Promise<readonly (string | null)[]> => {
      await at.point("data-sum", "", mouse);
      await at.press("data-sum", "", mouse);
      await between();
      await at.click(mouse);
      const stack = wiki.get()?.stack ?? [];
      wiki.close();
      return stack;
    };
    expect(await opens(async () => undefined)).toEqual([`t:${TERM.line}`]);
    expect(await opens(async () => (await at.point("data-nothing", "", mouse), await at.point("data-sum", "", mouse)))).toEqual([]);
  });

  it("draws each kind on the bar as many times as it lies there, on the cards that put it there", () => {
    const four = troopersFourSpins(), { bar } = mechOf(client.engine.observe(four))!.line;
    const puts = [...page(four, [1440, 900]).matchAll(/data-puts="(\w+):(\d+)"/g)];
    for (const k of KINDS) expect(puts.filter((x) => x[1] === k).reduce((n, x) => n + Number(x[2]), 0), k).toBe(bar[k]);
  });
});

describe("the line's sum on the page", () => {
  // Regression (2026-12-23, the owner: "Two numbers stand alone and say nothing of what they are"; and a person's look at the
  // lesson): a yellow 0 stood in the middle of the wall, and after a landing the sum that was, till the page had drawn again.
  it.each([[1728, 934], [1024, 768], [844, 390]] as const)("stands there only while something lies on the line, at %i by %i", (w, h) => {
    const total = (s: GameState): readonly string[] => tagsWith(page(s, [w, h]), "data-line-total").map((x) => x.value);
    expect(total(troopers())).toEqual([]);
    expect(total(troopersFourSpins())).toEqual([String(turnOf(troopersFourSpins())!.ends.find((e) => e.kind === "land")!.deals)]);
  });

  // Seen 2026-12-22: "14 ×1.58" stood over landings of 16, since the multiplier raises the tricks' points alone.
  it("comes to what a landing deals, with plain cards and tricks in one line", () => {
    const spin = tricksOf("spin")[0]!;
    const s = lay(troopers(), ["ollie", spin, "ollie", "brace", "brace"], ["ollie", spin, "ollie"], 9);
    const m = page(s, [1728, 934]);
    const read1 = (of: string): number => {
      const at = m.indexOf(`data-value-of="${of}"`);
      expect(at, of).toBeGreaterThan(-1);
      return Number(/>\+?(\d+)</.exec(m.slice(at))![1]);
    };
    const times = Number(tagsWith(m, "data-line-times")[0]!.value);
    const deals = turnOf(s)!.ends.find((e) => e.kind === "land")!.deals!;
    expect(times).toBeGreaterThan(1);
    expect(Math.floor(read1(VALUE.line) * times) + read1(VALUE.linePlain)).toBe(deals);
    expect(Number(tagsWith(m, "data-line-total")[0]!.value)).toBe(deals);
  });
});

describe("a landing mark", () => {
  it("claims what the engine's own step does, on every foe it takes from and on her health", () => {
    const states = [bossWithABailiff(), troopersWithALine(), grabbed(), troopersFelled()];
    expect(turnOf(troopersFelled())!.ends.some((e) => e.took.some((t) => t.falls))).toBe(true);
    let held = 0;
    for (const s of states) {
      const before = engine.observe(s);
      for (const c of saysIn(page(s))) {
        if ("bad" in c) throw new Error(c.bad);
        for (const key of c.on) {
          if (!key.startsWith("endTurn:")) continue;
          const r = engine.step(s, key as never);
          if (!r.ok) throw new Error(`${key}: ${r.reason}`);
          // Who walks off alive takes the number the claim is read from with him: a man of the Pay Wagon's who has had his pay.
          if (cuesOf(r.log).some((x) => x.t === "event" && x.event.e === "defeated" && x.event.how === "fled" && c.of === valueField.hp(FIG.foe(x.event.enemy)))) continue;
          const v = heldTo(client, c, before, engine.observe(r.state));
          // Every claim is read (the integrator, 2026-12-14): a foe a landing fells leaves the fight, so a `hits` claim on
          // it was left unread by page.says-true (466 claims at the gate's sweep, on 30 felled foes).
          expect(typeof v === "object" && v !== null ? v.unread : null, `${c.what} ${c.n} of ${c.of} on ${key}`).toBeNull();
          expect(v, `${c.what} ${c.n} of ${c.of} on ${key}`).toBeNull();
          held++;
        }
      }
    }
    expect(held).toBeGreaterThanOrEqual(6);
  });

  it("stands on each foe the line can land on, and only on the grabber while she is Grabbed", () => {
    const three = troopersWithALine();
    expect(tagsWith(page(three), "data-land").map((t) => t.value).sort()).toEqual(read(game, three).enc.enemies.map((e) => `e${e.uid}`).sort());
    const s = grabbed();
    const grabber = turnOf(s)!.ends.filter((e) => e.kind === "land").map((e) => `e${e.foe}`);
    expect(grabber).toHaveLength(1);
    expect(tagsWith(page(s), "data-land").map((t) => t.value)).toEqual(grabber);
  });

  it("draws nothing while the line is empty", () => {
    expect(tagsWith(page(troopers()), "data-land")).toEqual([]);
  });

  // 2026-12-23: the title's words ride out under a mark LAND's own numbers wore too (`data-leaves`), and for forty minutes
  // every LAND said "211 →" and no more.
  it("wears no mark that the pages' own sheet hides things by", () => {
    const rules = SHEET.replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").match(/[^{}]+\{[^{}]*\}/g) ?? [];
    const hiding = rules.filter((r) => /opacity: 0[;\s}]/.test(r)).flatMap((r) => [...r.slice(0, r.indexOf("{")).matchAll(/\[(data-[\w-]+)\]/g)].map((m) => m[1]!));
    expect(hiding).toContain("data-rides-out");
    const html = page(troopersWithALine());
    expect(hiding.filter((mark) => tagsWith(html, mark).length > 0)).toEqual([]);
  });

  it("says what the landing leaves its foe at, which is where the step leaves it", () => {
    for (const hp of [1, 18, 200]) {
      const s = edit(game, troopersWithALine(), (es) => {
        for (const e of es.enc.enemies) e.hp = hp;
      });
      const says = tagsWith(page(s), "data-scrape").map((t) => Number(t.value));
      const foes = read(game, s).enc.enemies;
      expect(says).toHaveLength(foes.length);
      foes.forEach((e, i) => {
        const r = engine.step(s, turnOf(s)!.ends.find((x) => x.foe === e.uid)!.key);
        if (!r.ok) throw new Error(r.reason);
        const o = engine.observe(r.state);
        const after = o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.uid === e.uid) : undefined;
        expect(says[i], `foe ${e.uid} at ${hp}`).toBe(after?.hp ?? 0);
      });
    }
  });

  // LN503 (2026-12-19): the screen shows where a thing held can go. The line held in a drag rings every foe it can land on.
  it("rings every foe the line can land on while the line is dragged, and none at rest", () => {
    const s = troopersWithALine();
    const rings = (m: string): number => tagsWith(m, "data-takes").length;
    expect(rings(page(s))).toBe(0);
    drags.set({ uid: LINE_UID, from: ZONE.line, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 200, h: 40, over: null });
    try {
      expect(rings(page(s))).toBe(read(game, s).enc.enemies.length);
    } finally {
      drags.set(null);
    }
  });

  // Regression (2026-12-24, somebody who had read every sign for an evening): dragged, the line was a white lens 640 px wide with half the word LINE in it, across the legs of whom she aimed at, and showed no sum.
  it.each([[1728, 934], [1440, 800], [844, 390]] as const)("lies in the air as its tricks and its total: over one of them on the iron under his feet, at %i by %i", (w, h) => {
    const s = troopersWithALine(), enc = encounterOf(engine.observe(s))!, fits = boxFor({ w, h }, h < 500 ? "phone" : "desk"), l = layoutFor(fits.ok ? fits.box : boxes[0]!.box, enc), foe = enc.enemies.at(-1)!, his = l.foes.find((f) => f.uid === foe.uid)!.plate;
    const held = (x: number, y: number, over: string | null) => {
      drags.set({ uid: LINE_UID, from: ZONE.line, x, y, grab: { x: 100, y: 20 }, w: 200, h: 40, over });
      try {
        const m = page(s, [w, h]), at = m.slice(m.indexOf("data-drag-ghost=")), n = (r: RegExp): number => Number(r.exec(at)![1]);
        return { m, total: tagsWith(m, "data-held-total")[0]!.value, x: n(/translate:(-?[\d.]+)px 0/), y: n(/translate:0 (-?[\d.]+)px/), w: n(/;width:([\d.]+)px/), h: n(/;height:([\d.]+)px/) };
      } finally {
        drags.set(null);
      }
    };
    const on = held(his.x + 10, l.foes[0]!.feet.y - 60, `e${foe.uid}`);
    expect(on.total).toBe(String(turnOf(s)!.ends.find((e) => e.foe === foe.uid)!.deals));
    expect(on.y).toBeGreaterThanOrEqual(l.kerb.y);
    expect(on.y + on.h).toBeLessThanOrEqual(l.kerb.y + l.kerb.iron);
    if (his.x + his.w / 2 + on.w / 2 < w - 4) expect(on.x + on.w / 2).toBeCloseTo(his.x + his.w / 2, 0);
    expect(on.w).toBeLessThan(w * 0.25);
    // Over her side of the street its middle is at the pointer.
    const off = held(w * 0.25, h * 0.3, null);
    expect([off.x + off.w / 2, off.y + off.h / 2]).toEqual([expect.closeTo(w * 0.25, 0), expect.closeTo(h * 0.3, 0)]);
    expect(page(s, [w, h])).not.toContain("data-held-total");
  });

  // LN509 (2026-12-19): a line that lands four tricks of one kind is an Ultimate, a named thing with its own star, which stands before the line's total (the owner's sheet, 2026-12-24).
  it("has the star of an Ultimate before the total of a line with four of a kind, and before no other", () => {
    const four = troopersFourSpins();
    expect((read(game, four).enc.mech!["line"] as { bar: { spin: number } }).bar.spin).toBeGreaterThanOrEqual(4);
    const lands = tagsWith(page(four), "data-land");
    expect(lands.length).toBeGreaterThan(0);
    for (const t of lands) expect(t.tag).toContain('data-ultimate="spin"');
    for (const size of [[1728, 934], [844, 390]] as const) {
      expect(page(four, size)).toContain('data-ultimate-sign="spin"');
      expect(page(troopersWithALine(), size)).not.toContain("data-ultimate");
    }
  });
});

// Regression (2026-12-23, a person on Hard at The Ledges): spins were roped off, and her spin lay in the hand as bright as the others.
describe("a trick roped off", () => {
  it("has its picture out and the rope's own sign on it, and nothing else in the hand has", () => {
    const s = edit(game, lay(troopers(), ["ollie", tricksOf("spin")[0]!, tricksOf("grind")[0]!, "brace", "brace"], []), (es) => {
      Object.assign(es.enc.mech!["line"] as object, { roped: true, ropedOff: "spin" });
    });
    for (const m of [page(s), page(s, [844, 390])]) {
      expect(tagsWith(m, "data-roped")).toHaveLength(1);
      expect(m.slice(m.indexOf('data-roped=""')).split("data-stale")[1]).toContain('data-glyph="no-spin"');
    }
    expect(tagsWith(page(troopers()), "data-roped")).toEqual([]);
  });
});

// LN621, LN622 (2026-12-19): Skate with her, a second control beside the landing, only while it is listed: Velvet stands
// at 1, Scuff holds eight blessings free and clear, and the 8x4 is landed or in the line.
describe("Skate with her", () => {
  /** The Last Park with eight blessings and the 8x4 on the bar, Velvet at 1 (planted). */
  const theSecret = (): GameState => {
    const ids = blessingsOf(debtTuning(game)).slice(0, 8);
    const s = fightOf(game, fight("a4-park"), STARTER, { act: 3, debt: (r) => ({ ...r, blessings: ids.map((b, i) => ({ id: b.id, god: b.god, act: 1 + Math.floor(i / 2), debt: i + 1 })), nextId: 9 }) });
    return edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as { bar: Record<string, number>; cards: unknown[]; trickPoints: number };
      l.bar = { spin: 8, grind: 8, hands: 8, flip: 8 };
      l.cards.push({ uid: es.enc.piles.hand[0]!.uid as number, key: "ollie", tier: 0, points: 200, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
      l.trickPoints = 200;
      es.enc.enemies.find((e) => (e.enemy as string).includes("velvet"))!.hp = 1;
    });
  };

  it("stands beside Velvet's landing, by the bible's words, carrying the skate, while it is listed", () => {
    const s = theSecret();
    const skate = turnOf(s)!.ends.find((e) => e.kind === "skate")!;
    expect(skate).toBeDefined();
    const m = page(s, [1440, 900]);
    const t = tagsWith(m, "data-skate");
    expect(t.map((x) => x.value)).toEqual([`e${skate.foe}`]);
    expect(t[0]!.tag).toContain(`data-action-key="${skate.key}"`);
    const at = m.indexOf(t[0]!.tag);
    expect(m.slice(at, m.indexOf("</button>", at)).replace(/<[^>]*>/g, "")).toContain(SKATE_WITH_HER);
    expect(SKATE_WITH_HER).toBe("Skate with her");
    // The fight unit, 2026-12-20: the skate's gesture clicked the kicktail, which carries the ride, not Skate with her.
    const legal = engine.legal(engine.observe(s)).find((l) => l.key === skate.key)!;
    const g = gestures(legal, engine.observe(s));
    expect(g).toEqual({ kind: "click", at: SEL.action(skate.key) });
    expect(drawn(m, SEL.action(skate.key))).toBe(true);
  });

  it("is drawn nowhere else", () => {
    for (const s of [troopersWithALine(), bossWithABailiff(), troopersFourSpins()]) expect(tagsWith(page(s), "data-skate")).toEqual([]);
  });
});

describe("the sticker", () => {
  const sticker = (m: string) => {
    const t = tagsWith(m, "data-control").find((x) => x.value === CONTROL.endTurn);
    if (t === undefined) throw new Error("no sticker drawn");
    const at = m.indexOf(t.tag);
    return { tag: t.tag, words: m.slice(at, m.indexOf("</button>", at)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() };
  };

  it("says Ride on with a line open or none, and what riding on takes off her, as the step does", () => {
    for (const s of [troopersWithALine(), troopers()]) {
      const ride = turnOf(s)!.ends.find((e) => e.key === END.ride)!;
      const drawn = sticker(page(s));
      expect(ride.after!.takes).toBeGreaterThan(0);
      // One price, and beside it only what riding adds: the hits stand over whoever deals them, with what riding makes of a landing's.
      const parts = ride.bill.parts.filter((p) => p.why !== "energy").map((p) => p.n), blows: number[] = [];
      for (const [, n, rides] of page(s).matchAll(/data-blow="(\d+)"|data-blow-does="ride" data-blow-does-n="([^"]+)"/g)) {
        const was = blows.at(-1) ?? 0;
        if (n !== undefined) blows.push(Number(n));
        else blows[blows.length - 1] = rides!.startsWith("×") ? was * Number(rides!.slice(1)) : was === 0 ? Number(rides) : was + Number(rides!.replace("−", "-"));
      }
      expect(drawn.words).toBe(["Ride on", `−${ride.after!.takes}`, ...ride.bill.parts.map((p) => p.n)].join(" "));
      expect([...blows, ...parts].reduce((a, b) => a + b, 0) - read(game, s).enc.player.block).toBe(ride.after!.takes);
      expect(drawn.tag).toContain(`data-action-key="${END.ride}"`);
      const r = engine.step(s, END.ride);
      if (!r.ok) throw new Error(r.reason);
      expect(engine.observe(s).run.hp - engine.observe(r.state).run.hp).toBe(ride.after!.takes);
    }
  });

  it("is drawn off, with why, while she cannot ride with a line open", () => {
    const s = whistled();
    const t = sticker(page(s));
    expect(t.words).toBe("Ride on");
    expect(t.tag).toContain("disabled");
    expect(t.tag).not.toContain("data-action-key");
    expect(t.tag).toContain(`data-tip-line="${turnOf(s)!.noRide!.replaceAll("'", "&#x27;")}`);
  });

  // The integrator, 2026-12-14: while Whistled the sticker was off with its reason only in its tooltip, which
  // screen.pending-choice fails (a disabled control that moves the turn on says why on the screen).
  it("draws why it is off beside it, on what its aria-describedby names", () => {
    const m = page(whistled());
    const id = /aria-describedby="([^"]+)"/.exec(sticker(m).tag)?.[1];
    expect(id).toBeDefined();
    const why = new RegExp(`<span[^>]*\\sid="${id!.replace(/[:]/g, "\\:")}"[^>]*>`).exec(m)?.[0];
    expect(why).toContain('data-off-sign="whistled"');
    expect(why).toMatch(/aria-label="[^"]+"/);
    expect(sticker(page(troopersWithALine())).tag).not.toContain("aria-describedby");
  });
});

describe("the fight's glyphs", () => {
  it("draws only glyphs the look draws", () => {
    // The closed list, the parties' faces and the shell's own names the look draws beside them (glyphs.tsx `MORE`: a
    // just-in foe's waiting mark, T7 r1 p1 fixer, 2026-12-15).
    const known = new Set<string>([...GLYPHS, ...PARTY_FACES, ...Object.keys(glyphs)]);
    for (const g of known) expect(glyphs[g], `the look draws ${g}`).toBeDefined();
    for (const s of [bossWithABailiff(), troopersWithALine(), grabbed(), troopersFourSpins()]) {
      const used = new Set(tagsWith(page(s), "data-glyph").map((t) => t.value));
      for (const g of used) expect(known.has(g), `the glyph ${g}`).toBe(true);
    }
  });

  it("draws a trooper's hit as the blade over a coin and its number", () => {
    const s = troopers();
    const enc = engine.observe(s).screen;
    if (enc.view !== "encounter") throw new Error("not a fight");
    for (const e of enc.enemies) {
      const hits = (e.intent?.parts ?? []).filter((p) => p.part === "hit");
      const chips = intentOf(e, enc)!.chips;
      expect(chips.length).toBe(e.intent!.parts.length);
      for (const [i, p] of hits.entries()) {
        const chip = chips[e.intent!.parts.indexOf(p)]!;
        expect(chip.glyph, `trooper ${e.uid}'s hit ${i + 1}`).toBe("hit_coin");
        expect(chip.n).toBe(p.part === "hit" ? p.perHit : null);
      }
    }
  });
});
