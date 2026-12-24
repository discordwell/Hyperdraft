// The owner's rule for a page (2026-12-23): "an icon with numbers is all you need", explained where it is pointed at, in a
// sentence or two, and the wiki has the rest. Held on every page of the game, desk and phone (signs.tsx).
// SIGNS_TABLE=<file> writes the table of them all.

import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { CARD_KEYS, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { SIGN_SAYS } from "../foe-signs.ts";
import { elements } from "./elements.ts";
import type { El } from "./elements.ts";
import { boxAt } from "./page-at.tsx";
import { isNumber, pagesOf, sentencesIn, table, wordsIn } from "./signs.tsx";

const all = (["desk", "phone"] as const).flatMap((form) => [...pagesOf(form)].flatMap((p) => p.signs));
if (process.env["SIGNS_TABLE"] !== undefined) writeFileSync(process.env["SIGNS_TABLE"], table(all));

/** The skull stamped on a foe felled before it can act lets the pointer through to the foe, whose own words say it falls. */
const THROUGH = "on a foe: it falls";
/** A foe's order of moves is a list of names, as long as the list is. */
const ORDER = /^(It opens with|Its moves go|After this move|It does the same)/;
const MOST = { sentences: 2, words: 26 } as const;

describe("a sign on a page", () => {
  it("is explained where it is pointed at, by mouse and by finger, whatever its picture or number", () => {
    const mute = all.filter((s) => s.says === null && (s.glyph !== null || isNumber(s)) && s.place !== THROUGH);
    expect([...new Set(mute.map((s) => `${s.form} ${s.page}: ${s.glyph ?? s.text}, ${s.place}`))]).toEqual([]);
  });

  it("is explained in two sentences at most, each thing it says on a line of its own", () => {
    const long = all.flatMap((s) => (s.says?.line ?? "").split("\n").filter((l) => !ORDER.test(l) && (sentencesIn(l) > MOST.sentences || wordsIn(l) > MOST.words)).map((l) => `${s.says!.title}: ${l}`));
    expect([...new Set(long)]).toEqual([]);
  });

  it("is seen for every foe's every move, with a picture that is that move's alone", () => {
    const drawn = new Set(all.map((s) => s.glyph));
    const never = Object.keys(SIGN_SAYS).filter((g) => !drawn.has(g));
    expect(never).toEqual([]);
    const pictures = Object.entries(client.glyphs as Readonly<Record<string, { readonly svg: string; readonly title: string }>>);
    for (const by of ["svg", "title"] as const) expect(pictures.filter(([, g], i) => pictures.findIndex(([, x]) => x[by] === g[by]) !== i).map(([name]) => name), by).toEqual([]);
  });
});

/** A stream of numbers below n, the same for a seed. */
function dice(seed: number): (n: number) => number {
  let x = seed;
  return (n) => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) % n;
  };
}
const above = (e: El, attr: string): string | null => {
  for (let x: El | null = e; x !== null; x = x.parent) if (x.attrs[attr] !== undefined) return x.attrs[attr];
  return null;
};
const inFight = (s: LtState) => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null);
const press = (s: LtState, key: string): LtState => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const desk = boxAt({ w: 1728, h: 934 }, "desk");

describe("what a foe's signs say it will do", () => {
  // Regression (every fight played at random, each sign held to what then came, 2026-12-23): "Drag 1" stood over a foe whose
  // Drag the Butter Dish stops, "8 money" over one that found none, and a hit on a carriage kept its sign with no carriage there.
  it("is what it then does: its Drag, the money it takes and whom it hits, in every fight", () => {
    const wrong: string[] = [];
    let turns = 0;
    for (const [i, key] of FIGHT_KEYS.entries()) {
      const roll = dice(7919 + 104729 * (i + 1));
      const deck = [...STARTER.slice(roll(8)), ...Array.from({ length: 6 }, () => CARD_KEYS[roll(CARD_KEYS.length)]!)].map((k) => ({ card: card(k), tier: 0 }));
      const relics = [...new Set(["sand_dome" as const, ...FITTING_KEYS.filter((k) => !k.startsWith("berth") && roll(5) === 0)])].map(fitting);
      let s: LtState = { inner: fightStart(game, { caseId: fight(key), deck, relics, hp: 80, maxHp: 80, flatcars: 4, seed: 1 + roll(1000) }), seam: [] };
      for (let turn = 0; turn < 5; turn++) {
        const keys = (): string[] => client.engine.legal(client.engine.observe(s)).map((l) => String(l.key));
        for (let n = roll(4); n > 0 && inFight(s) !== null; n--) {
          const can = keys().filter((k) => /^(lay|play)/.test(k));
          if (can.length > 0) s = press(s, can[roll(can.length)]!);
        }
        while (inFight(s)?.pending != null) s = press(s, keys()[0]!);
        const before = inFight(s);
        const end = client.engine.observe(s).fight?.end;
        if (before === null || end == null) break;
        turns++;
        const store = storeOf(s);
        const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: desk, model: store.getSnapshot().model as never, send: sendOf(store) as never })));
        const signs = elements(markup).filter((e) => e.attrs["data-chip-glyph"] !== undefined && above(e, "data-chip-idle") === null && above(e, "data-then-act") === null);
        const sum = (glyphs: readonly string[], foe: string): number => signs.filter((e) => above(e, "data-intent-of") === foe && glyphs.includes(e.attrs["data-chip-glyph"]!)).reduce((t, e) => t + Number(e.attrs["data-chip-n"] ?? 0) * Number(e.attrs["data-chip-times"] ?? 1), 0);
        for (const act of end.acts) {
          const id = `e${act.foe}`;
          // One that acts twice shows its second move apart; one felled first shows none.
          if (end.acts.filter((a) => a.foe === act.foe).length > 1 || end.foes[String(act.foe)]?.falls === "before") continue;
          const said = { drag: sum(["drag"], id), rob: sum(["rob"], id) };
          if (said.drag !== act.drag || said.rob !== act.robs) wrong.push(`${key} turn ${turn} ${id}: says ${JSON.stringify(said)}, does ${act.drag} and ${act.robs}`);
          const onCar = signs.some((e) => above(e, "data-intent-of") === id && e.attrs["data-chip-glyph"] === "car-hit");
          if (act.hits.length > 0 && onCar && act.hits.every((h) => h.struck === null)) wrong.push(`${key} turn ${turn} ${id}: a hit on a carriage, and Daisy takes it`);
        }
        const had = { gold: s.inner.run.gold, drag: trainOf(s.inner)!.drag };
        const says = { drag: end.acts.reduce((t, a) => t + a.drag, 0), robs: end.acts.reduce((t, a) => t + a.robs, 0) };
        s = press(s, "endTurn:");
        const train = inFight(s) === null ? null : trainOf(s.inner);
        if (train !== null && train.drag !== 0 && (train.drag !== had.drag + says.drag || s.inner.run.gold !== had.gold - says.robs)) wrong.push(`${key} turn ${turn}: Drag ${had.drag} to ${train.drag} and money ${had.gold} to ${s.inner.run.gold}, said ${JSON.stringify(says)}`);
      }
    }
    expect(turns).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  });
});
