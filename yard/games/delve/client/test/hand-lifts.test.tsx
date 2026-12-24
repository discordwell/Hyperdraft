// What a level is worth, seen in the hand before the card is laid (2026-12-24, a stranger on Hard: "what a level is worth
// shows only once the card is laid"); and no number in the colour of harm on a card but health Wren then loses.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/hand-lifts.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoePut, Row, Thing } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { rowFace } from "../course.tsx";
import { engine } from "../engine.tsx";
import { raises } from "../hand-lifts.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { INK, METAL, voxel } from "../skin.tsx";

afterEach(() => drags.set(null));

const LEN = 5;
const KING: FoePut = { key: "tender2", hp: 400, full: 400 };
/** He bites in her Work, over a block. */
const HOUND: FoePut = { key: "hound", hp: 4000, full: 4000 };
/** What stands and lies block by block from the first, and `hand`, still in it. */
function turn(row: Row, hand: readonly Thing[], opts: Parameters<typeof foeFight>[2] = {}, foes: readonly FoePut[] = [KING]) {
  const f = foeFight(foes, [...row, ...Array<null>(Math.max(0, LEN - row.length)).fill(null), ...hand], { len: LEN, ...opts });
  const uids = f.uids.map((u) => (u === null ? 0 : Number(u)));
  let s: DelveState = { inner: f.s, row: [] };
  row.forEach((x, at) => {
    if (x !== null && !(typeof x === "object" && "stands" in x)) s = go(s, KEY.lay(uids[at]!, at));
  });
  return { s, on: uids.slice(0, row.length), hand: uids.slice(Math.max(row.length, LEN)) };
}
function go(s: DelveState, key: Parameters<typeof engine.step>[1]): DelveState {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
}
/** The first thing each card of `hand` says with the row as it is and `held` in the air, and by how many levels it is raised. */
function said(s: DelveState, hand: readonly number[], held: number | null = null): readonly (readonly [string, number] | null)[] {
  const up = raises(engine.observe(s), hand, held)!;
  return hand.map((uid) => ((x) => (x === undefined ? null : [x.face.first ?? "", x.levels] as const))(up.get(uid)));
}

/** The page with `uid` in the air, over a block or over none; or with nothing held. */
function page(s: DelveState, form: "desk" | "phone", uid: number | null = null, over: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  const b = form === "desk" ? boxFor({ w: 1728, h: 934 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  if (uid !== null) drags.set({ uid, from: ZONE.hand, x: 408, y: 207, grab: { x: 48, y: 67 }, w: 96, h: 134, over: over === null ? null : DROP.block(over), on: null });
  try {
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  } finally {
    drags.set(null);
  }
}
const gains = (html: string): number[] => [...html.matchAll(/data-would-gain="(\d+)"/g)].map((m) => Number(m[1]));

describe("a card of the hand that the row would raise", () => {
  const HAND = ["temper", "pick", "adze", "brace"] as const;

  it("shows its new number as Temper is picked up, while it lies there, and not where no place is left right of it", () => {
    const { s, hand } = turn([], HAND), [temper, pick] = hand;
    expect(said(s, hand)).toEqual([null, null, null, null]);
    expect(said(s, hand, temper!)).toEqual([null, ["Hit 8", 1], ["Hit 8", 1], null]);
    expect(said(go(s, KEY.lay(temper!, 0)), hand.slice(1))).toEqual([["Hit 8", 1], ["Hit 8", 1], null]);
    expect(said(go(s, KEY.lay(temper!, LEN - 1)), hand.slice(1))).toEqual([null, null, null]);
    // In the air over a place left of it the card says what it is there.
    const right = go(s, KEY.lay(temper!, 2));
    expect([1, 3].map((at) => rowFace(engine.observe(go(right, KEY.lay(pick!, at))), pick!)!.face.first)).toEqual(["Hit 5", "Hit 8"]);
  });

  it("shows it for whatever lifts: what stands, the next card alone, a keepsake", () => {
    const hits = ["pick", "adze"] as const, one = (row: Row, opts: Parameters<typeof foeFight>[2] = {}) => ((t) => said(t.s, t.hand))(turn(row, hits, opts));
    expect(one([{ stands: "cairn" }])[0]).toEqual(["Hit 8", 1]);
    expect(one(["chisel"])).toEqual([["Hit 8", 1], ["Hit 8", 1]]);
    // The one place it lifts is taken.
    expect(one(["chisel", "brace"])).toEqual([null, null]);
    // Stepping Stone: what lies on block 1.
    const stone: Parameters<typeof foeFight>[2] = { before: (es) => void es.run.relics.push(keepsakeId("plumb") as never) };
    expect(one([], stone)).toEqual([["Hit 8", 1], ["Hit 8", 1]]);
    expect(one(["brace"], stone)).toEqual([null, null]);
  });

  // Regression (played by mouse, 2026-12-24): behind a Cairn, Every Weak Spot and Rocking Stone stood in the hand as "Hit 0", with a +1.
  it("says no 0 for a card that has nothing to count yet, and its number where a free place gives it one", () => {
    const worth = (row: Row) => ((t) => said(t.s, t.hand))(turn(row, ["weakspot", "foot"]));
    expect(worth([{ stands: "cairn" }])).toEqual([null, null]);
    expect(worth([{ stands: "cairn" }, null, null, null, { stands: "wall" }])).toEqual([null, ["Hit 16", 1]]);
  });

  // Regression (played by mouse, 2026-12-24): right of a Cairn, with Stone Hounds that bite in her Work, Burn That Bridge stood in the
  // hand as "Hit 96" over its own words.
  it("puts no hit before the words of a card that has none", () => {
    const { s, hand } = turn([{ stands: "cairn" }], ["bridge"], {}, [HOUND]), o = engine.observe(s);
    const up = raises(o, hand, null)!.get(hand[0]!)!;
    expect([up.face.first ?? "", up.levels]).toEqual(["", 1]);
    expect(up.face.text).toContain("foes that try take 16.");
    expect(rowFace(engine.observe(go(s, KEY.lay(hand[0]!, 1))), hand[0]!)!.face.first).toBe("Hit 16");
  });

  /** Every hand card in every way these rows lie, against the row itself once the card is really laid there. */
  it("says what the row says once it lies there, and nothing where no free place would raise it", () => {
    const hand = ["temper", "chisel", "pick", "mattock", "cairn", "lamp", "brace"] as const;
    for (const row of [[], ["temper"], [null, "temper"], [{ stands: "cairn" }, null, "chisel"], ["temper", null, { stands: "cairn" }]] as readonly Row[]) {
      const { s, hand: uids } = turn(row, hand), o = engine.observe(s), up = raises(o, uids, null)!;
      for (const uid of uids) {
        const there = o.turn!.spots[uid]!.flatMap((spot, at) => ("key" in spot && spot.back === undefined ? [engine.observe(go(s, KEY.lay(uid, at)))] : [])).map((then) => ({ face: rowFace(then, uid)!.face, lifted: then.turn!.lifts.filter((l) => l.to === uid).reduce((n, l) => n + l.n, 0) }));
        const x = up.get(uid), name = `${JSON.stringify(row)} ${hand[uids.indexOf(uid)]}`;
        if (x === undefined) expect(there.filter((t) => t.lifted > 0 && t.face.was !== undefined && t.face.was.first !== t.face.first), name).toEqual([]);
        else expect(there.some((t) => t.lifted === x.levels && t.face.first === x.face.first && t.face.text === x.face.text), name).toBe(true);
      }
    }
  });

  it("stands on the page, desk and phone, with the +1 a raised card has", () => {
    const { s, hand } = turn([], HAND), [temper, pick] = hand;
    for (const form of ["desk", "phone"] as const) {
      expect([gains(page(s, form)), gains(page(s, form, temper)), gains(page(go(s, KEY.lay(temper!, 0)), form))], form).toEqual([[], [1, 1], [1, 1]]);
      // Over the last block it leaves no place to its right; over the first, all of them.
      expect([gains(page(s, form, temper, LEN - 1)), gains(page(s, form, temper, 0))], form).toEqual([[], [1, 1]]);
      // The one in the air wears none.
      expect(gains(page(go(s, KEY.lay(temper!, 1)), form, pick, 0)), form).toEqual([1]);
    }
  });
});

describe("red is what hurts the player", () => {
  it("is on no level of a card, however high (a red 6 was read as damage)", () => {
    const pinned = voxel.card!.pinned!, red = [INK.rose, METAL["roots-metal"], "var(--game-metal-roots-metal)"];
    for (let n = 1; n < 12; n++) {
      const html = renderToStaticMarkup(createElement("div", null, pinned(String(n), 157)));
      expect(red.filter((ink) => html.includes(ink)), `level ${n}`).toEqual([]);
    }
  });

  it("is on a laid card for what a foe's blow takes past her Guard, and no mark is there for one that takes nothing", () => {
    const watch: FoePut = { key: "watch", hp: 90, full: 90 };
    const mark = (row: Row) => {
      const { s, on } = turn(row, [], { hard: true }, [watch]), o: DelveObs = engine.observe(s), html = page(s, "desk");
      const sign = o.turn!.after.signs.find((x) => x.kind === "spear");
      return { on: "card" in (sign?.on ?? {}) && on.includes((sign!.on as { card: number }).card), n: /data-sign="spear" data-sign-n="(\d+)"/.exec(html)?.[1] ?? null, lost: o.inner.run.hp - o.turn!.after.hero.hp };
    };
    expect(mark([null, null, null, null, "pick"])).toEqual({ on: true, n: "12", lost: 12 });
    expect(mark(["brace", null, null, null, "pick"])).toEqual({ on: true, n: "6", lost: 6 });
    expect(mark(["brace", "brace", null, null, "pick"])).toEqual({ on: true, n: null, lost: 0 });
  });

  it("is under the row for what gets past her Guard of a Lake Eel's Shock, and its line is not red where none does", () => {
    const eel = { key: "eel", move: "Shock" } as const, line = (row: Row, foes: readonly FoePut[]) => {
      const html = page(turn(row, [], { hard: true, lit: true }, foes).s, "desk"), at = html.slice(html.indexOf('data-sign-range="stretch"'));
      return [/data-sign="stretch" data-sign-n="([^"]+)"/.exec(html)?.[1] ?? null, /border-bottom:[^;]*(#[0-9A-Fa-f]{6})/.exec(at)?.[1]];
    };
    expect([line(["pick", "pick", "pick"], [eel]), line(["brace", "pick", "pick"], [eel]), line(["brace"], [eel]), line(["brace", "brace"], [eel, eel])]).toEqual([["18", INK.rose], ["12", INK.rose], [null, INK.stone], ["12", INK.rose]]);
  });
});
