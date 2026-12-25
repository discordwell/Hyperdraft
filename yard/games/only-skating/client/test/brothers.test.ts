// The Two Brothers as the page has them (the rule: mechanics/line/spots-bosses.ts `PLANK`; plank.ts): who stands on the
// ground and who hangs in the air, what stands over each of their heads, and what is said when both are down. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/brothers.test.ts

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { stepsIn } from "../../mechanics/line/spot-verbs.ts";
import { PLANK } from "../../mechanics/line/spots-bosses.ts";
import type { SpotTrickView } from "../../mechanics/types.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { costsOf } from "../costs.ts";
import { beatenOf } from "../diary.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import { upOf } from "../plank.ts";
import type { Shape } from "../shape.tsx";
import { chalkedAt } from "../chalked.ts";
import { liveThings } from "../spot-board.tsx";
import { landLine } from "../bill-words.ts";
import { foePlate, foesLaid, hitsBackFor, intentOf, layoutFor } from "../table.tsx";

const at = (left: number, right: number): GameState =>
  edit(game, fightOf(game, fight("a2-plank"), Array.from({ length: 10 }, () => "brace"), { difficulty: "hard" }), (es) => void [left, right].forEach((hp, i) => (es.enc.enemies[i]!.hp = hp)));
/** The same with so many points in her line, and with so much Block. */
const lined = (s: GameState, points: number, block = 0): GameState =>
  edit(game, s, (es) => {
    const line = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>;
    line.cards.push({ uid: es.enc.piles.hand[0]!.uid as number, key: "brace", tier: 0, points, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
    line.plainPoints = points;
    es.enc.player.block = block;
  });
const encOf = (s: GameState) => {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return o.screen;
};
const ups = (left: number, right: number): readonly (number | null)[] => ((foes) => foes.map((e) => upOf(e, foes)))(encOf(at(left, right)).enemies);

const DESKS = [[1728, 934], [1280, 720]] as const, PHONES = [[844, 390], [932, 430], [667, 375]] as const;
const laid = ([w, h]: readonly [number, number], left: number, right: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return layoutFor(b.box, encOf(at(left, right)));
};

describe("the Two Brothers' plank", () => {
  it("has whoever has more health left lower than the other, both alike while they are level, and whoever is left alone on the ground", () => {
    expect(ups(900, 900)[0]).toBe(ups(900, 900)[1]);
    for (const [more, less] of [[900, 890], [900, 500], [900, 10]] as const) {
      expect(ups(more, less)[0], `${more} ${less}`).toBeLessThan(ups(more, less)[1]!);
      expect(ups(less, more)[1], `${less} ${more}`).toBeLessThan(ups(less, more)[0]!);
    }
    expect(ups(900, 0)[0]).toBe(0);
    expect(ups(0, 900)[1]).toBe(0);
  });

  it("goes over as her landing hits, by the health the page shows them with, and not when all of the turn has been shown", () => {
    const enc = encOf(at(900, 900)), trick = (enc.mech as unknown as { line: { spot: { trick: SpotTrickView } } }).line.spot.trick;
    const [left, right] = enc.enemies as [EnemyView, EnemyView];
    expect(trick.things["plank"]).toBe(0.5);
    expect(liveThings(trick, enc.enemies, [{ ...left, hp: 300 }, right])["plank"]).toBeGreaterThan(0.5);
    expect(liveThings(trick, enc.enemies, [left, { ...right, hp: 0 }])["plank"]).toBe(0);
  });

  it("keeps what stands over a head by the head: lower over whoever is lower", () => {
    const heads = foesLaid(encOf(at(900, 300))).map((f) => f.head ?? 1);
    expect(heads[0]).toBeLessThan(heads[1]!);
  });

  // Regression (2026-12-24, seen on a phone at 844 by 390): the lower brother's number stood beside his head, over his brother.
  it("keeps each one's number over his own head on a phone, whichever way the plank lies", () => {
    for (const size of PHONES)
      for (const [left, right] of [[900, 900], [900, 100], [100, 900], [900, 0], [0, 900]] as const)
        for (const { uid, feet, intent } of laid(size, left, right).foes) expect(intent.x, `${size}: ${left} and ${right}, ${uid}`).toBe(feet.x);
  });

  // Regression (2026-12-24, seen on a phone at 844 by 390): it was written on the kerb under the right brother, for its place was one spot of the picture and theirs is not.
  it("has what the one has more than the other on the barrel, midway between them", () => {
    for (const size of [...DESKS, ...PHONES]) {
      const l = laid(size, 900, 100), phone = PHONES.includes(size as never), at = chalkedAt("a2-plank", 0, l, phone)!, [a, b] = l.foes;
      expect(at.x - a!.feet.x, `${size}`).toBeCloseTo(b!.feet.x - at.x, 5);
      expect(at.y, `${size}`).toBeLessThanOrEqual(l.kerb.y);
    }
  });

  // Regression (2026-12-24): as the right one went up his number came under the signs at the page's corner, and everybody on the stage was drawn a fifth smaller from then on.
  it("draws nobody smaller or larger, nor anywhere else, whichever way it lies", () => {
    for (const size of [...DESKS, [1024, 768] as const, ...PHONES]) {
      const stand = (left: number, right: number) => laid(size, left, right).foes.map((f) => [f.uid, f.height, f.feet.x, f.feet.y]);
      const level = stand(900, 900);
      expect(stand(900, 100), `${size}`).toEqual(level);
      expect(stand(100, 900), `${size}`).toEqual(level);
      // Whoever is left alone keeps his place.
      expect(level, `${size}`).toEqual(expect.arrayContaining(stand(900, 0)));
    }
  });

  it("shows the blow over the one who has more, and over the other that he doesn't hit, and why", () => {
    const enc = encOf(at(900, 500)), [left, right] = enc.enemies.map((e) => intentOf(e, enc)!.chips);
    expect(left![0]!.n).toBeGreaterThan(0);
    expect(right).toHaveLength(1);
    expect(right![0]!.n).toBeNull();
    expect(right![0]!.tip).toMatch(/doesn't hit you this turn.*more health left/);
  });

  it("has over each of them, once she points at LAND, what he hits her for after that landing, and at rest what riding brings", () => {
    const s = lined(at(900, 900), 300);
    const { turn } = engine.observe(s), enc = encOf(s), uids = enc.enemies.map((e) => e.uid as number), n = PLANK.level[1] + Math.floor(300 / PLANK.each[1]);
    const over = (onto: number | null): readonly number[] => {
      const asked = turn?.ends.find((e) => e.kind === "land" && e.foe === onto)?.key ?? null;
      return enc.enemies.map((e) => ((blow) => (intentOf(e, enc, blow)!.chips[0]!.glyph === "spares" || blow === undefined || blow.pale ? 0 : (blow.n as number)))(costsOf(turn, null, asked, { hp: 60, block: 0 }, null).blows.get(e.uid as number)));
    };
    expect(over(null)).toEqual([PLANK.level[1], 0]);
    expect(over(uids[0]!)).toEqual([0, n]);
    expect(over(uids[1]!)).toEqual([n, 0]);
  });

  // Regression (2026-12-24, somebody new, five fights): with a line that would fell either of them both wore the blow of the one
  // who would be left, and the two were added up; and the number of the one she would hit stood on, pale as a blow her Block takes.
  it("never has a number over both of them, whatever she points at: over the one who doesn't hit it is struck out, not pale", () => {
    for (const [left, right] of [[900, 900], [900, 500], [500, 900], [900, 0]] as const)
      for (const points of [100, 2000])
        for (const block of [0, 200]) {
          const s = lined(at(left, right), points, block), { turn } = engine.observe(s), enc = encOf(s), name = `${left} and ${right}, ${points} points, ${block} Block`;
          for (const asked of [null, ...turn!.ends.map((e) => e.key)]) {
            const costs = costsOf(turn, null, asked, { hp: 60, block }, null), seen = enc.enemies.map((e) => ((o) => ({ o, chip: intentOf(e, enc, o)!.chips[0]! }))(costs.blows.get(e.uid as number)));
            const hits = seen.filter(({ o, chip }) => chip.glyph !== "spares" && o !== undefined && o.n !== 0);
            expect(hits.length, `${name}, ${asked}`).toBeLessThanOrEqual(1);
            // With nothing pointed at it is what comes as things stand, and what a landing makes of it is on LAND.
            if (asked === null) expect(hits.map(({ o }) => o!.n), name).toEqual([PLANK.level[1] + Math.floor(Math.abs(left - right) / PLANK.each[1])]);
            const end = turn!.ends.find((e) => e.key === asked);
            for (const { o } of seen) if (end !== undefined && o !== undefined && o.n === 0) expect(o.pale, `${name}, ${asked}`).toBe(false);
            if (end?.kind === "land" && end.wins !== true) expect(hits.map(({ o }) => `${o!.n}`), `${name}, ${asked}`).toEqual([end.trick!.mark!.n]);
          }
        }
  });

  // Regression (2026-12-24, somebody new, five fights): under LAND stood "Next: Swing 12", and 18 or 21 came from the other one.
  it("says on LAND, and on whoever a press lands on, whose blow comes back and how hard it is", () => {
    const s = lined(at(900, 900), 300);
    const o = engine.observe(s), enc = encOf(s), left = enc.enemies[0]!, uid = left.uid as number, end = o.turn!.ends.find((e) => e.kind === "land" && e.foe === uid)!, n = PLANK.level[1] + Math.floor(300 / PLANK.each[1]);
    const says = (hp: number): string => landLine(end, () => "The Left Brother", 900, hp);
    expect(says(60)).toBe(`The Left Brother stands at 600. You end your turn, his brother hits you for ${n}, and you take ${n}.`);
    expect(says(10)).toBe(`The Left Brother stands at 600. You end your turn, his brother hits you for ${n}, and that takes all you have left: you go down, and the run is over.`);
    const tip = (presses: typeof end | null): string => foePlate(left, enc, null, null, o.gods, [], false, undefined, null, hitsBackFor(o.turn, uid, presses)).tip!;
    expect(tip(end)).toBe(`Health 900 of 1200. Land on him and his brother hits you for ${n}.`);
    expect(tip(null)).toContain("Next: ");
  });

  // Regression (2026-12-24, somebody new, five fights): on a phone, and at a desk with two Bailiffs beside them, no LAND had it.
  it("has on every LAND the blow that comes back for it, on a desk and on a phone, with two Bailiffs beside them and without", () => {
    const back = PLANK.level[1] + Math.floor(300 / PLANK.each[1]);
    for (const bailiffs of [0, 2]) {
      const s = lined(edit(game, at(900, 900), (es) => void Array.from({ length: bailiffs }, () => stepsIn(es, "bailiff_spin"))), 300, 100);
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(s as Shape["state"]);
      store.settleNow();
      for (const [[w, h], page] of [[DESKS[0], Fight], [PHONES[0], PhoneFight]] as const) {
        const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk"), html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page as never, { model: store.getSnapshot().model, send: () => undefined, box: b.ok ? b.box : null } as never)));
        const says = html.split('data-land="e').slice(1).map((x) => Number(/data-land-asks="harder".*?<\/svg><span>(\d+)<\/span>/.exec(x)?.[1]));
        // After a landing on a Bailiff they are level still, and the left one hits.
        expect(says, `${w}, ${bailiffs} Bailiffs`).toEqual([back, back, ...Array.from({ length: bailiffs }, () => PLANK.level[1])]);
      }
    }
  });

  it("draws two men, not one man twice, and both by one name when they are down", () => {
    expect(foesLaid(encOf(at(900, 900))).map((f) => f.drawn ?? f.enemy)).toEqual(["brother", "brother_right"]);
    const beaten = beatenOf({ before: { screen: { view: "encounter", case: { id: fight("a2-plank") } } }, after: { screen: { view: "reward" } } } as never, { beaten: null } as never);
    expect(beaten).toEqual({ enemy: "brother", name: "The Two Brothers", both: true });
  });
});
