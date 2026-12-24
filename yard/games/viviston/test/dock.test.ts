// A dock in the new look: faults that were met in play, 2026-12-23.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { portals, readsStores } from "../../../packages/shell/node/marked.ts";
import { faceOf } from "../client/face.ts";
import { highIn } from "../client/fit.ts";
import { CARDS } from "../content/cards.ts";
import { CRANES, OVER_HER, UNDER_HER, clear, dotOf, needOf, numberAt, shapeOf, standing } from "../look/dock-lay.ts";
import { FLANK, SITS, onBox } from "../look/flank.ts";
import { NAMED, listed } from "../look/list-lay.ts";
import { partIn, partOf, standsIn } from "../look/parts.ts";
import { SHOTS } from "../look/shots.ts";
import { PEOPLE } from "../content/people.ts";
import { berthed, berthsBy, berthsOf, idles } from "../look/stows.ts";
import { cargoIn } from "../rules/cubicles.ts";
import type { Observation } from "../rules/observe.ts";
import { begin, quick, wander } from "./quick.ts";

it.each([["1296x700", 1440, 778], ["1280x720", 1422, 800], ["1440x900", 1440, 900], ["1728x934", 1665, 900]] as const)("in a window of %s the words of a dock end above her arms and her back, wherever the longest are, and all of her is on the page", (_, w, h) => {
  const wide = (w - 80) / 7, back = SITS.y - FLANK.h / FLANK.w / 2;
  for (const longest of [20, 60, 110, 150]) for (let nth = 0; nth < 7; nth++) {
    const words = Array.from({ length: 7 }, (_, i) => ({ from: 40 + i * wide, to: 40 + (i + 1) * wide, deep: i === nth ? longest : 44 })), { high, stand } = clear({ form: "desk", size: { w, h } } as never, words);
    for (const { from, to, deep } of words) for (const [x, y] of FLANK.back) {
      // The bar, the row's own room, the hand, the station with a name, and the words.
      const at = stand.x + (x / FLANK.w - 0.5 + SITS.x) * stand.w, top = Math.min(y, ...CRANES.filter((q) => x > q.from && x < q.to).map((q) => q.top)); if (at > from && at < to) expect(54 + 6 + high + 58 + deep).toBeLessThanOrEqual(stand.y + (back + top / FLANK.w) * stand.w);
    }
    expect(stand.y + UNDER_HER * stand.w).toBeLessThanOrEqual(h);
    expect(high).toBeGreaterThanOrEqual(150);
    expect(stand.w).toBeGreaterThanOrEqual(w * 0.5);
  }
});
/** Everything that is painted in a hand, as a dock 1 high holds it out. */
const held = Object.keys(CARDS).flatMap((id) => { const shape = shapeOf(id); return shape === null ? [] : [{ id, shape }]; });
it("what it costs stands beside every hand and its thing, not before it and not under it: at five of them it hid the thing, or looked like a part of it", () => {
  expect(held.length).toBeGreaterThan(50);
  for (const { id, shape } of held) for (const high of [150, 230]) for (const n of [1, 2, 3, 4]) for (const side of ["left", "right"] as const) for (const less of [1, 0.7]) {
    const { left, right, cost } = needOf(shape, high, n, side)(less), { of, wrist, drawn } = shape.outline!, { dot, foot, longer } = drawn(high), s = dot * less, [from, to] = side === "right" ? [cost!, right] : [-cost! - 58, left];
    // Up to a little over the uppermost container, at every height, all that is painted ends before the first of them begins.
    of[side].forEach((far, i) => { const up = (i * of.step - wrist + foot) * s + longer * less; if (up > -of.step * s && up < n * 25 + 20) expect(far * s, `${id}, ${n} at the ${side}`).toBeLessThan(from - 5); });
    expect(from).toBeGreaterThanOrEqual(0.2 * high); expect(to).toBeGreaterThanOrEqual(from + 58);
  }
});
it.each([["1728x934", 1665, 14, 40, 230, null], ["1440x900", 1440, 14, 40, 188, null], ["a phone", 844, 10, 12, 90, { hand: 64, most: 78, words: (room: number) => Array.from({ length: 4 }, () => Math.min(236, room / 4)) }]] as const)("in a window of %s a part that is held out, and what it costs, stand over their own words, beside the next one and on the page", (_, w, gap, side, high, beside) => {
  const ways = (shape: (typeof held)[number]["shape"]) => (beside === null ? (["right", "left"] as const).map((by) => needOf(shape, high, 2, by)) : [(less: number) => { const { left, right } = shape.reach(high); return { left: left * less, right: right * less, cost: null }; }]);
  const plain = held.find(({ id }) => id === "fatLip")!, words = 0.9 * ((w - 2 * side - 5 * gap) / 6);
  for (const a of held) for (const b of held) {
    const those = beside === null ? [a, b, a, plain, b] : [a, b, a], at = standing([...those.map((x) => ({ ways: ways(x.shape), all: x.shape.all(high), words })), { room: beside === null ? words : 90 }], { first: false, last: false }, { w, high, gap, side, beside });
    those.forEach(({ id, shape }, i) => {
      const { left, wide, hand, wrist, less, cost, ends } = at[i]!, reach = shape.reach(high), over = beside === null ? 0.01 : 3.01, next = at[i + 1]!, room = beside === null ? wide : hand;
      expect(Math.min(wrist - reach.left * less, cost ?? wrist), id).toBeGreaterThanOrEqual(-over); expect(Math.max(wrist + reach.right * less, cost === null ? wrist : cost + 58), id).toBeLessThanOrEqual(room + over);
      expect(next.left - left - wide).toBeGreaterThanOrEqual(gap - 0.01); expect(less).toBeGreaterThanOrEqual(0.36);
      // What goes out of the room ends before the hand, the price and the thing of the next one, and at the edge of the page.
      const x = left + wrist, there = those[i + 1], y = next.left + next.wrist; expect(x - ends.left, id).toBeGreaterThanOrEqual(-0.01);
      if (beside !== null) { expect(ends.right, id).toBeLessThanOrEqual(hand + over - wrist); /* over the words of the one before it */ if (i > 0) expect(x - ends.left, id).toBeGreaterThanOrEqual(at[i - 1]!.left + at[i - 1]!.wide); } else expect(x + ends.right, id).toBeLessThanOrEqual((there === undefined ? next.left : Math.min(y - there.shape.reach(high).left * next.less, y - next.ends.left, next.cost === null ? y : next.left + next.cost)) + 0.01);
    });
    expect(at[0]!.left).toBeGreaterThanOrEqual(side - 0.01); expect(at.at(-1)!.left + at.at(-1)!.wide).toBeLessThanOrEqual(w - side + 0.01);
  }
});
// 2026-12-24: beside a ship in tow or two that collide the hands were a third as tall as the free one, with a gap up to their numbers.
it("at a dock every hand is as tall as the free one, whatever it holds, and its number stands beside its fingers", () => {
  for (const { id, shape } of held) for (const high of [90, 150, 232, 268]) {
    const knuckles = partIn(id)!.hand.knuckles, { dot, foot, longer, tips } = shape.outline!.drawn(high), one = dotOf(knuckles, high);
    expect(tips, id).toBeLessThanOrEqual(0.9 * high + 0.01); expect(dot, id).toBeLessThanOrEqual(1.25 * one + 1e-6);
    // Smaller over the knuckles only where two of hers stand one over the other, or an arm lies along the row; shorter only where the thing over it reaches the top of the row.
    const { left, right } = shape.reach(high); if (dot < one - 1e-6 && left + right < 0.9 * high - 0.01) expect(tips, id).toBeCloseTo(0.9 * high); if (tips < 0.8 * high - 0.01) expect(foot * dot + longer, id).toBeGreaterThanOrEqual(high - 0.01);
    const room = { less: 1, wrist: 90, hand: 200, ends: { left: 90, right: 110 } }, { x, up } = numberAt(shape, high, room, 1, 38); expect(x, id).toBeGreaterThanOrEqual(0); expect(x + 21, id).toBeLessThanOrEqual(200.5); expect(up, id).toBeLessThanOrEqual(0.9 * high + 0.01); expect(up - tips, id).toBeLessThan(38);
  }
});
it("every part whose hand is painted is shown in it: 22 hands lay there and had no row in the table, and a dock went on with the old ones", () => {
  const painted = Object.keys(CARDS).filter((id) => { const name = partOf(id); return name !== null && existsSync(join(import.meta.dirname, "../look/art", `${name.startsWith("arm-") ? name : `part-${name}`}.webp`)); });
  expect(painted.length).toBeGreaterThan(50);
  expect(painted.filter((id) => partIn(id) === null)).toEqual([]);
});
it("every part there is has a picture of this look, wherever it is shown, and only a Palm is a plain hand: the last five were photographs of the old one (asked for so, 2026-12-24)", () => {
  expect(Object.keys(CARDS).filter((id) => partIn(id) === null)).toEqual(["palm"]);
  const seen = Object.keys(CARDS).filter((id) => !standsIn(id)).flatMap((id) => partIn(id)?.src ?? []); expect(seen.filter((src, i) => seen.indexOf(src) !== i)).toEqual([]);
});
it("no class is laid out by two style sheets of the look: with the list there every hand of a dock lay on one place", () => {
  const sheets = import.meta.glob<Record<string, unknown>>("../look/*-css.ts", { eager: true }), of = new Map<string, Set<string>>();
  for (const [file, has] of Object.entries(sheets)) for (const css of Object.values(has).filter((x) => typeof x === "string")) {
    for (const [, all] of css.replace(/\/\*[^]*?\*\//g, "").matchAll(/([^{}]+)\{/g)) for (const one of all!.split(",").map((x) => x.trim())) if (/^\.lk-[a-z-]+$/.test(one)) of.set(one, (of.get(one) ?? new Set()).add(file));
  }
  expect(of.size).toBeGreaterThan(20);
  expect([...of].filter(([, files]) => files.size > 1).map(([one, files]) => `${one}: ${[...files].join(", ")}`)).toEqual([]);
});
it("a container is gripped at every place of it, not only near its middle", () => {
  const { w, h } = FLANK.hold;
  for (const [x, y] of [[0, 0], [0.48, 0], [-0.48, 0], [0.48, 0.48], [-0.48, -0.48]] as const) expect(onBox(x * w, y * h)).toBeLessThan(1);
  expect(onBox(w, 0)).toBeGreaterThan(1);
});

describe("a list of her parts, where one is chosen or only looked at", () => {
  const ids = Object.keys(CARDS);
  it.each([["1728x934", "desk", 1665, 900, 1.0377, 16], ["1440x900", "desk", 1440, 900, 1, 15], ["1280x692", "desk", 1440, 779, 0.889, 14], ["a phone", "phone", 844, 390, 1, 12]] as const)("in a window of %s all of it is read, in letters large enough, and from one to the next there is no gap", (_, form, w, h, scale, least) => {
    for (const n of [5, 8, 12, 17, 24]) for (const from of [0, 20, 45]) {
      const says = ids.slice(from, from + n).map((id) => ({ ...faceOf({ id, way: "own" }), broad: 0.8 })), at = listed({ form, size: { w, h } }, [{ cells: says }], form === "phone" ? 40 : 54), pad = form === "phone" ? 5 : 8;
      expect(at.letters * scale).toBeGreaterThanOrEqual(least);
      expect(at.cells).toHaveLength(says.length);
      at.cells.forEach((c, i) => {
        expect(highIn(says[i]!, c.w - 2 * pad, at.letters, NAMED[form])).toBeLessThanOrEqual(c.words);
        expect(c.words + c.hand).toBeLessThanOrEqual(c.h);
        const next = at.cells[i + 1]; if (next === undefined) return;
        // The next one begins where this one ends, or the next row where this row does.
        if (next.y === c.y) expect(next.x).toBeCloseTo(c.x + c.w, 3); else expect(next.y).toBeCloseTo(c.y + c.h, 3);
      });
      // What is pointed at stands under the list and beside her, over nobody.
      expect(at.place.x + at.place.w <= at.stand.x - 0.46 * at.stand.w || at.place.y + at.place.h <= at.stand.y - 0.026 * at.stand.w).toBe(true);
      expect(at.view.y + at.view.h <= at.place.y || at.view.x + at.view.w <= at.place.x).toBe(true);
    }
  });
  // With an Offering Hand among them a phone's list had no places at all, and the page broke (2026-12-24).
  it.each([["phone", 844, 390, 40], ["desk", 1440, 900, 54]] as const)("every hand has a place, however wide its picture is: %s", (form, w, h, bar) => {
    const says = ids.map((id) => { const hand = partIn(id)?.hand; return { ...faceOf({ id, way: "own" }), broad: hand === undefined ? 0.8 : hand.w / (hand.heel ?? hand.wrist.y - 135) }; });
    expect(Math.max(...says.map((c) => c.broad))).toBeGreaterThan(3);
    for (const one of says) expect(listed({ form, size: { w, h } }, [{ cells: [one] }], bar).cells, one.name).toHaveLength(1);
  });
});

// "You leave one part here" with somebody who comes back for it: the words of what was pointed at lay over that on a phone, and the first row did in a narrow window (2026-12-24).
it("what is under the title of a list begins where the title ends, and one that is short moves nothing", () => {
  const cells = ["palm", "sling", "greatArm", "greenThumb", "mother"].map((id) => ({ ...faceOf({ id, way: "own" }), broad: 0.8 }));
  for (const [form, w, h, bar] of [["phone", 844, 390, 40], ["desk", 1024, 768, 36], ["desk", 1440, 800, 50]] as const) {
    const box = { form, size: { w, h } }, was = listed(box, [{ cells }], bar), at = listed(box, [{ cells }], bar, 77), under = form === "phone" ? "place" : "view";
    expect(listed(box, [{ cells }], bar, 33)).toEqual(was); expect(at[under].y, `${w}`).toBeGreaterThan(at.title.y + 77); expect(at[under].y + at[under].h, `${w}`).toBeCloseTo(was[under].y + was[under].h);
  }
});

const count = (html: string, what: string): number => html.split(what).length - 1;
/** The first page of a run that is wanted. */
function met(wants: (obs: Observation) => boolean): Observation {
  let obs: Observation | null = null;
  for (let seed = 1; seed < 60 && obs === null; seed++) wander(seed, (s) => { const o = quick.observe(s); if (!wants(o)) return undefined; obs = o; return "stop"; }, begin(seed));
  if (obs === null) throw new Error("no such page"); return obs;
}
let look: typeof import("./drawn.tsx");
beforeAll(async () => { readsStores(); ({ other: look } = await loadClientWith<typeof look>(readManifest("viviston"), join(import.meta.dirname, "drawn.tsx"), undefined, [portals()])); }, 120_000);
it.each([["1280x692", 1440, 779], ["1440x800", 1440, 800], ["1440x900", 1440, 900], ["1728x934", 1665, 900]] as const)("in a window of %s everything that a dock can offer is on the page, whoever stands there beside the broadest parts", (_, w, h) => {
  const { BARE, desk } = look, part = (id: string) => { const { name, text, way } = faceOf({ id, way: "own" }); return { name, way, says: [text], price: 3, shape: shapeOf(id) ?? BARE.plain }; }, broad = [...held].sort((a, b) => { const [p, q] = [a, b].map((x) => { const r = x.shape.reach(200); return r.left + r.right; }); return q! - p!; }).slice(0, 4).map((x) => part(x.id));
  const others = [{ name: "Make a part better", says: ["You choose which, and which of its two ways."], price: 2, shape: BARE.surgery }, { name: "+18 blood", says: ["That makes 58 of 70."], price: 2, shape: BARE.blood }, { name: "Leave a part here", says: ["It stays for good. If it had a rack, that is free again."], price: 2, shape: BARE.home }];
  const wiebke = [part("greenThumb"), part("bigLoudOne"), part("mother")]; let seen = 0;
  for (const person of Object.keys(PEOPLE)) for (const parts of [wiebke, broad.slice(0, 3), broad.slice(1, 4)]) {
    const who = { name: "Wiebke Harms", says: ["A ship that breaks while two hands hold it leaves two wrecks, each with full pay.", "Each has half the number."], price: 3, person }, row = [...parts, who, ...others]; seen += person in SHOTS ? 1 : 0;
    for (const order of [row, [who, ...parts, ...others], [...parts, ...others, who]]) {
      const { places, high } = desk(order, { form: "desk", size: { w, h } } as never), column = (w - 80 - 14 * 6 - 68) / 7.5, ends = [places[0]!, places.at(-1)!].map((q) => q.own?.stands.end ?? null);
      expect(places[0]!.left, `${person} at the left`).toBeGreaterThanOrEqual(ends[0] === "first" ? 0 : 39.5); expect(places.at(-1)!.left + places.at(-1)!.wide, `${person} at the right`).toBeLessThanOrEqual(ends[1] === "last" ? w + 0.5 : w - 39.5); expect(high).toBeGreaterThanOrEqual(150);
      places.forEach((q, i) => { const next = places[i + 1]; if (q.own !== null) expect(q.own.stands.wide, person).toBeLessThanOrEqual(1.5 * column + 0.01); /* only the lowest row in a small window has smaller ones, and then all alike */ else expect(q.less, `${order[i]!.name} beside ${person}`).toBeCloseTo(high > 150 ? 1 : Math.max(0.75, places.find((o) => o.own === null)!.less)); if (next !== undefined) expect(next.left - q.left - q.wide, person).toBeGreaterThanOrEqual(13.5); });
    }
  }
  expect(seen).toBeGreaterThan(30);
});
// 2026-12-24: at 712x325 "Undock" lay over the last hand, and the second row over her.
it.each([[932, 430], [844, 390], [740, 360], [712, 325], [667, 375]] as const)("on a phone of %i by %i both rows of a dock end over her and over its last button, and all that is offered is on the page", (w, h) => {
  const { BARE, phone } = look, part = ({ id }: { readonly id: string }) => { const { name, text, way } = faceOf({ id, way: "own" }); return { name, way, says: [text], price: 3, shape: shapeOf(id) ?? BARE.plain }; };
  const others = [{ name: "One part grows further", says: ["You choose which, and which of its two ways."], price: 2, shape: BARE.surgery }, { name: "+18 blood", says: ["That makes 58 of 70."], price: 2, shape: BARE.blood }, { name: "Leave a part here", says: ["Only a part that joined on the way leaves a cubicle free."], price: 2, shape: BARE.home }];
  const who = { name: "Samira Haddad", says: ["One more place: a hand more each turn.", "The smallest wreck kept from a fight does not pay, held or stowed."], price: 3, person: "fatoumata" }, off: string[] = [];
  for (let i = 0; i + 4 <= held.length; i++) for (const four of [held.slice(i, i + 4).map(part), [...held.slice(i, i + 3).map(part), who]]) {
    const { rows, places, highs, stand } = phone([...four, ...others], { form: "phone", size: { w, h } } as never), ends = 40 + highs.reduce((n, x) => n + x + 11, -4);
    if (ends > stand.y - OVER_HER * stand.w || ends > h - 50) off.push(`${rows[0]![0]!.name} and three more end at ${Math.round(ends)}, she begins at ${Math.round(stand.y - OVER_HER * stand.w)}`);
    for (const row of places) { const end = row.at(-1)!; if (row[0]!.left < 0 || end.left + end.wide > w + 0.5) off.push(`${four[0]!.name}: a row goes from ${row[0]!.left} to ${end.left + end.wide}`); }
  }
  expect(off).toEqual([]);
});
describe("a hand and what is said of it come together", () => {
  /** A page wants a window while it is drawn, and nothing of it is looked at here. */
  const paper = (): object => new Proxy({ style: {}, dataset: {}, children: [], isConnected: true }, { get: (own, k) => (k in own ? own[k as keyof typeof own] : () => null) });
  beforeEach(() => { vi.stubGlobal("innerWidth", 1728); vi.stubGlobal("innerHeight", 934); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("matchMedia", () => ({ matches: false })); vi.stubGlobal("document", { createElement: paper, getElementById: () => null, body: paper(), head: paper(), documentElement: paper() }); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  // 2026-12-23: three seconds after the first dock of a run two collars stood empty over "4 Overdrive" and "3 Lure Magnet".
  it("at a dock a hand whose picture is not there yet has no number, no name and no price over its collar", () => {
    const obs = met((o) => "at" in o.page && o.page.at === "port"), page = obs.page as Extract<Observation["page"], { at: "port" }>, html = look.dock(obs);
    expect(count(html, "lk-yet")).toBe(page.deals.filter((d) => !d.done).length + 1);
    for (const said of ["hf-grip-of", "lk-name", "lk-says", "lk-cost"]) expect(count(html, said), said).toBe(0);
  });
  it("a new hand has them once its picture is there, and one that never comes keeps nobody waiting", async () => {
    vi.useFakeTimers(); vi.stubGlobal("Image", class { src = ""; decode = async (): Promise<void> => { if (this.src.includes("hand-empty")) throw new Error("the line is dead"); }; });
    const obs = met((o) => "ask" in o.page && o.page.ask === "parts"), { cards } = obs.page as Extract<Observation["page"], { ask: "parts" }>;
    expect([count(look.grow(obs), "hf-grip-of"), count(look.grow(obs), "hf-hold-told")]).toEqual([0, 0]);
    const all = look.sent(cards); await vi.advanceTimersByTimeAsync(20_000); await all;
    expect([count(look.grow(obs), "class=\"hf-grip-of"), count(look.grow(obs), "hf-hold-told")]).toEqual([cards.length, cards.length + 1]);
  });
});

describe("where her containers stand at a dock", () => {
  const holds = [[16, 0, 8], [16, 5, 9], [16, 11, 5], [19, 12, 7], [24, 3, 21]] as const;
  it.each(holds)("of %i racks, %i of them a part's, %i containers: when a part joins, the only one that is moved is the one whose cubicle it takes", (all, parts, containers) => {
    let berths = berthsOf({ all, parts, containers }); const hold = { all, parts, containers };
    // Her arms have put some of them elsewhere before.
    for (let i = 0; i < 9; i++) { const it = idles(hold, berths, i); if (it === null) continue; expect(berths).not.toContain(it.to); expect(berths[it.box]).toBe(it.from); berths = berths.map((n, box) => (box === it.box ? it.to : n)); }
    const now = { all, parts: parts + 1, containers: containers - 2 }, after = berthed(now, berths), hers = cargoIn(now.all, now.parts, now.containers);
    expect(after).toHaveLength(now.containers); expect(new Set(after).size).toBe(now.containers); for (const n of after) expect(hers).toContain(n);
    after.forEach((n, i) => { if (hers.includes(berths[i]!)) expect(n).toBe(berths[i]); });
    // It is taken back: nobody who stayed is moved, and who comes back has a place of its own.
    const back = berthed(hold, after); expect(back.slice(0, after.length)).toEqual(after); expect(new Set(back).size).toBe(containers);
  });
  it("two arms that have nothing to do never work across one another", () => {
    const hold = { all: 16, parts: 0, containers: 7 }, berths = berthsOf(hold), bay = (n: number): number => Math.floor(n / 4);
    for (let i = 0; i < 40; i++) { const a = idles(hold, berths, i)!, b = idles(hold, berths.map((n, box) => (box === a.box ? a.to : n)), i + 1, [a]); if (b !== null) expect([a.from, a.to].map(bay)).not.toEqual(expect.arrayContaining([bay(b.from)])); }
    // Each stays in the bay of its own crane as long as there is room.
    for (let i = 0; i < 40; i++) { const it = idles(hold, berths, i)!; expect(bay(it.to)).toBe(bay(it.from)); }
  });
});

it("what is left of a wreck stands in the very cubicle that it was let go of over, and nobody else moves for it (asked for so, 2026-12-24)", () => {
  const hold = { all: 16, parts: 0, containers: 5 }, was = berthsOf(hold), free = berthsOf({ ...hold, containers: 16 }).filter((n) => !was.includes(n));
  for (const at of free) expect(berthsBy({ ...hold, containers: 6 }, [{ fate: "strip", at }, { fate: null }], was)).toEqual([...was, at]);
});
