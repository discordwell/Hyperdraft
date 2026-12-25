// The stickers on the line say all their cards give, at every width they are drawn in: their points add up to the sum
// beside them, and their signs to what lies on the bar. Asked of every card there is, played. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/chips.test.tsx

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { edit, endTurn, fightOf, inHand, play, read } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { goesRound, laidChips, lineChips } from "../fight.tsx";
import client from "../index.tsx";
import type { LineChip } from "../kerb-line.tsx";
import { CARD, Stuck, chipWords, lieIn, lineLies, looseLay, looseOn, pileOf, piled, splitOf, stuckLay } from "../kerb-line.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { KINDS, mechOf } from "../shape.tsx";
import { figure } from "../sum.tsx";
import { numbersOf } from "../would.ts";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const draw = (part: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, part));

type Laid = { readonly k: string; readonly o: SkateObs; readonly chips: readonly LineChip[] };

/** Every card that goes on the line, plain and fixed, played as the first of a line and after an Ollie; what then lies there. */
const laid: readonly Laid[] = Object.entries(game.content.cards).flatMap(([k, def]) => {
  if (def.type === "junk") return [];
  return [false, true].flatMap((fixed) =>
    [false, true].flatMap((after): Laid[] => {
      let s: GameState = fightOf(game, fight("a1-first-boots"), [k, ...Array.from({ length: 9 }, () => "ollie")], { act: 1, fixed: fixed ? [0] : [] });
      s = edit(game, s, (es) => {
        const p = es.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; window: number[]; unseen: number[]; discard: number[] };
        const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard], own = all.find((u) => (es.run.deck as unknown as Record<number, { card: string }>)[u]!.card === k)!;
        const rest = all.filter((u) => u !== own);
        Object.assign(p, { hand: [own, ...rest.slice(0, 4)].map((uid) => ({ uid, paired: false })), window: [], unseen: rest.slice(4), discard: [] });
        es.enc.player.energy = 9 as never;
      });
      const uid = inHand(game, s, k)[0]!;
      if (after) s = play(game, s, inHand(game, s, "ollie").find((u) => u !== uid)!).state;
      const at = [null, ...read(game, s).enc.enemies.map((e) => e.uid as number)].find((e) => legalAction(game, s, `play:${uid}${e === null ? "" : `:e${e}`}`) !== null);
      if (at === undefined) return [];
      s = play(game, s, uid, at).state;
      const o = observe(game, s) as unknown as SkateObs, line = mechOf(o)?.line;
      return line === undefined || line.cards.length === 0 ? [] : [{ k: `${k}${fixed ? "+" : ""}${after ? " after an Ollie" : ""}`, o, chips: lineChips(line, o) }];
    }),
  );
});

/** What of a card may be seen, in its own px: all of it, and the least where many lie over each other, on a phone and on a desk. */
const SEEN = [54, 44, 34, 23, 17] as const;
const words = (html: string): string => html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "");

describe("the stickers on the line", () => {
  it("are every card's, plain and fixed", () => {
    expect(new Set(laid.map((x) => x.k.replace(/\+| after.*/g, ""))).size).toBeGreaterThan(100);
  });

  // Regression (2026-12-23): of six cards up the last showed its grind and not its +11, and a sticker of two kinds one of them.
  it("add up to the sum beside them, and their signs to the bar", () => {
    for (const { k, o, chips } of laid) {
      const line = mechOf(o)!.line, sums = chips.map(splitOf);
      expect(sums.reduce((n, x) => n + x.line, 0), k).toBeCloseTo(line.points.tricks, 6);
      expect(sums.reduce((n, x) => n + x.after, 0), k).toBeCloseTo(line.points.plain, 6);
      for (const kind of KINDS) expect(chips.reduce((n, x) => n + (x.put[kind] ?? 0), 0), `${k}: ${kind}`).toBe(line.bar[kind]);
    }
  });

  // Regression (2026-12-23, a stranger's first runs): a ride took signs off the bar, and each card went on showing the one it had put there.
  it("have as many signs lit as the bar has, after each ride too", () => {
    let s = tricksFor(unhurt(fightOf(game, fight("a1-first-boots"), Array.from({ length: 10 }, () => "ollie"))), [[4, "spin"], [5, "hands"], [4, "spin"], [6, "grind"], [4, "spin"]]);
    for (let rides = 0; rides < 3; rides++) {
      if (rides > 0) s = endTurn(game, s, "ride").state;
      const o = observe(game, s) as unknown as SkateObs, { bar } = mechOf(o)!.line;
      const signs = lineChips(mechOf(o)!.line, o).flatMap((card) => [...draw(createElement(Stuck, { card })).matchAll(/<span data-puts="(\w+):1"( data-off="")?/g)]);
      expect(signs).toHaveLength(5);
      for (const kind of KINDS) expect(signs.filter(([, k, off]) => k === kind && off === undefined).length, `${kind} after ${rides} rides`).toBe(bar[kind]);
      expect(signs.some(([, , off]) => off !== undefined)).toBe(rides > 0);
    }
  });

  it("say it at every size they are drawn at, inside their edge", () => {
    for (const { k, chips } of laid)
      for (const c of chips)
        for (const room of SEEN) {
          const at = `${k} with ${room} of it seen`, { line, after } = splitOf(c), html = draw(createElement(Stuck, { card: c, room }));
          if (line > 0) expect(words(html), at).toContain(`+${figure(line)}`);
          if (after > 0) expect(words(html), at).toContain(`+${figure(after)}`);
          const put = [...html.matchAll(/data-puts="(\w+):(\d+)"/g)];
          for (const kind of KINDS) expect(put.filter((m) => m[1] === kind).reduce((n, m) => n + Number(m[2]), 0), `${at}: ${kind}`).toBe(c.put[kind] ?? 0);
          const lay = stuckLay(c, room);
          // 11 px on the page: each of them is drawn 1.6 as large on a desk's stone and 0.95 on a phone's.
          expect(lay.px * (room >= 23 ? 0.95 : 1.6), at).toBeGreaterThanOrEqual(room >= 23 ? 10 : 11);
          expect((lay.beside || lay.signs.length === 0 ? lay.px : lay.px + lay.sign) * (lay.apart ? 2 : 1), at).toBeLessThanOrEqual(CARD.h - 4);
        }
  });

  // Regressions (2026-12-24, somebody who played it): the number's band lay over the lower half of the picture, so an Ollie Flip
  // was plain blue; and the +4 of a hand trick and a flip touched the card's edge.
  it("show their picture above the number, and the number clear of the edge", () => {
    /** How wide a letter of the page's narrow face is, of its size: the font's own widths, a quarter larger and a little apart (skin.tsx). */
    const wide = (text: string): number => [...text].reduce((n, x) => n + 1.25 * (({ "+": 0.518, "1": 0.24, ".": 0.157 } as Record<string, number>)[x] ?? 0.363) + 0.03, 0);
    let seen = 0;
    for (const { k, chips } of laid)
      for (const c of chips)
        for (const room of SEEN) {
          const at = `${k} with ${room} of it seen`, lay = stuckLay(c, room), html = draw(createElement(Stuck, { card: c, room })), inside = room - (room < CARD.w ? 2 : 4);
          if (lay.apart) continue;
          const picture = /left:0;top:0;width:([\d.]+)px;height:([\d.]+)px;overflow:hidden/.exec(html), band = /bottom:0;height:([\d.]+)px;background/.exec(html);
          if (picture !== null) {
            seen++;
            expect(Number(picture[1]), at).toBeLessThanOrEqual(inside);
            expect(Number(picture[2]) + Number(band![1]), at).toBeLessThanOrEqual(CARD.h - 4);
            expect(Number(picture[2]), at).toBeGreaterThanOrEqual((CARD.h - 4) / 2);
          }
          const signs = lay.beside ? lay.signs.reduce((n, x) => n + lay.sign * (1 + (x.n > 1 ? 0.9 * (1.25 * 0.43 + 0.03 + wide(String(x.n))) : 0)) + 1, 0) : 0;
          expect(signs + lay.adds.reduce((n, x) => n + wide(x.text), 0) * lay.px, at).toBeLessThanOrEqual(inside - 1);
        }
    expect(seen).toBeGreaterThan(500);
  });

  // Regression (2026-12-24, somebody who played it): on a fixed card half covered by the next its signs lay on its +.
  it("show the + of a fixed one and its signs clear of each other", () => {
    let both = 0;
    for (const { k, chips } of laid)
      for (const c of chips)
        for (const room of SEEN) {
          const lay = stuckLay(c, room), html = draw(createElement(Stuck, { card: c, room }));
          if (c.fixed !== true || lay.beside) continue;
          const plus = /<svg data-plus="true"[^>]*>/.exec(html)![0], px = (name: string): number => Number((new RegExp(`[";]${name}:([\\d.]+)`).exec(plus) ?? new RegExp(`${name}="([\\d.]+)`).exec(plus))?.[1] ?? NaN);
          const at = `${k} with ${room} of it seen`, wide = lay.signs.reduce((n, x) => n + lay.sign * (1 + (x.n > 1 ? 1.1 : 0)) + 1, 0) - 1;
          both++;
          expect(px("left") >= wide || px("height") + lay.sign <= CARD.h - 4 - lay.px - 1, at).toBe(true);
          expect(px("left") + px("width"), at).toBeLessThanOrEqual(room);
          if (html.includes("data-asks=")) expect(px("left"), `${at}: what it waits for is counted in the left corner`).toBeGreaterThan(0);
        }
    expect(both).toBeGreaterThan(50);
  });

  it("lie before the total whatever their number, the first of a long line in one pile that says all they give", () => {
    const all = laid.flatMap((x) => x.chips);
    for (const [on, long, k] of [["stone", 470, 1.6], ["lip", 320, 1.12], ["phone", 238, 0.95]] as const)
      for (const n of [1, 3, 9, 14, 30]) {
        const cards = all.slice(0, n), { pile, rest } = piled(cards, long, on), slots = rest.length + (pile.length > 0 ? 1 : 0), { step, seen } = lieIn(slots, long, on), at = `${n} on the ${on}`;
        expect(pile.length + rest.length, at).toBe(n);
        expect((slots - 1) * step + CARD.w * k, at).toBeLessThanOrEqual(long - 60);
        expect(seen, at).toBeGreaterThanOrEqual(16.9);
        const sums = [...(pile.length > 0 ? [pileOf(pile)] : []), ...rest].map(splitOf), whole = cards.map(splitOf);
        expect(sums.reduce((m, x) => m + x.line, 0), at).toBeCloseTo(whole.reduce((m, x) => m + x.line, 0), 6);
        expect(sums.reduce((m, x) => m + x.after, 0), at).toBeCloseTo(whole.reduce((m, x) => m + x.after, 0), 6);
      }
  });

  it("show what is on the bar that none of them put there, and nothing a ride took off", () => {
    const card = (put: LineChip["put"], more: Partial<LineChip> = {}) => ({ uid: 1, name: "A", points: 2, plain: false, put, ...more });
    expect(looseOn({ spin: 2, grind: 0, hands: 1, flip: 0 }, [card({ spin: 1 })])).toEqual({ spin: 1, hands: 1 });
    expect(looseOn({ spin: 0, grind: 0, hands: 0, flip: 0 }, [card({ spin: 1 }, { off: { spin: 1 } })])).toEqual({});
  });

  // Regression (a machine that plays act 1 at 1280x720, 2026-12-24): with six cards up the bar's first card said "×" and "×", its
  // numbers under the next one, and its third kind stuck out at its foot.
  it("say all of what is loose on the bar, however many cards lie after it", () => {
    const all = laid.flatMap((x) => x.chips);
    for (const put of [{ hands: 1 }, { flip: 2 }, { grind: 2, hands: 2 }, { grind: 2, hands: 2, flip: 1 }, { spin: 1, grind: 1, hands: 1, flip: 1 }, { spin: 2, grind: 3, hands: 2, flip: 4 }, { grind: 12, hands: 1 }] as const)
      for (const [on, long, k] of [["stone", 470, 1.6], ["lip", 320, 1.12], ["phone", 238, 0.95]] as const)
        for (const n of [0, 1, 3, 6, 9, 14, 30]) {
          const at = `${JSON.stringify(put)} before ${n} on the ${on}`, lay = lineLies(put, all.slice(0, n), long, on), room = n === 0 ? CARD.w : lay.loose.room;
          expect(looseLay(put, room), at).toMatchObject({ fits: true });
          if (n === 0) continue;
          expect(lay.at(0), at).toBeGreaterThanOrEqual(room * k - 0.01);
          expect(lay.seen, at).toBeGreaterThanOrEqual(16.9);
          expect(lay.at(lay.n - 1) + CARD.w * k, at).toBeLessThanOrEqual(long - 60);
        }
  });

});

// Regressions (2026-12-24, two people on the main line, one of them with a card of two kinds).
describe("a sticker's words", () => {
  const card = (put: LineChip["put"], more: Partial<LineChip> = {}): LineChip => ({ uid: 1, name: "Nose Grab", points: 2, plain: false, put, ...more });
  it("name each kind it put on the bar once: a hand trick was \"A hand trick trick\"", () => {
    expect(chipWords(card({ hands: 1 })).line).toMatch(/^A hand trick: \+2 to the line\./);
    expect(chipWords(card({ grind: 1, hands: 1 })).line).toMatch(/^A grind and a hand trick: /);
    expect(chipWords(card({ spin: 2 })).line).toMatch(/^Two spins: /);
    for (const { k, chips } of laid) for (const c of chips) expect(chipWords(c).line, k).not.toMatch(/trick trick/);
  });
  it("say why a sign of it is grey", () => {
    expect(chipWords(card({ spin: 1 }, { off: { spin: 1 } })).line).toContain("The spin came off the bar as you rode on");
    expect(chipWords(card({ spin: 1 })).line).not.toContain("came off");
  });

  it("are lit under a card that does something with them: the plain ones Back to Basics has multiplied, those that say Ride under a lap", () => {
    const held: readonly CardKey[] = ["ollie", "slow_grind", "kickflip", "back_to_basics", "lap_of_honour"], start = plantHand(game, fightOf(game, fight("a1-first-boots"), [...held, ...Array.from({ length: 6 }, () => "ollie")]), held, 9);
    const s = held.slice(0, 3).reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, start), seen = (x: GameState) => observe(game, x) as unknown as SkateObs;
    const lit = (k: CardKey) => {
      const uid = inHand(game, s, k)[0]!, then = numbersOf(seen(play(game, s, uid).state))!.line;
      return laidChips(mechOf(seen(s))!.line, seen(s), [], then, goesRound(seen(s), uid)).filter((c) => c.lit === true).map((c) => c.name);
    };
    expect(lit("back_to_basics")).toEqual(["Ollie"]);
    expect(lit("lap_of_honour")).toEqual(["Slow Grind"]);
  });

  it("have the hit Any Second Now counts on it, in the burst it has where riding on is priced", () => {
    const { o, chips } = laid.find((x) => x.k === "any_second_now+")!, { next } = mechOf(o)!.line.closing;
    expect(chips.map((c) => c.closes)).toEqual([{ n: next, by: 2 }]);
    expect(draw(createElement(Stuck, { card: chips[0]! }))).toContain(`data-closing-adds="${next}"`);
  });
});
