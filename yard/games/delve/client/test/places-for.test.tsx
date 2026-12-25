// What a card is for, seen as it is picked up (2026-12-24): One Last Job over what stands, Both Hands between two of the
// same card, and Elbow Grease, which is never laid, in the hand it works from.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/places-for.test.tsx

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
import { edit } from "../../test/helpers/course-fixture.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { laidWords, rowFace } from "../course.tsx";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { afterLine, pressCard } from "../fight.tsx";
import { heldPlaces } from "../held-places.tsx";
import client from "../index.tsx";
import { handChips, orderIn } from "../left.tsx";
import { liftingOf } from "../lifts.tsx";
import { letGo, rolledBy } from "../table.tsx";
import type { DelveEvent, DelveState, Model, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";

afterEach(() => drags.set(null));

const LEN = 6;
/** What stands and lies block by block from the first, and `hand`, still in it. */
function turn(row: Row, hand: readonly Thing[], opts: Parameters<typeof foeFight>[2] = {}, foe: FoePut = { key: "tender2", hp: 400, full: 400 }) {
  const f = foeFight([foe], [...row, ...Array<null>(Math.max(0, LEN - row.length)).fill(null), ...hand], { len: LEN, meadow: true, ...opts });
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
const modelOf = (s: DelveState): Model => ((o) => ({ obs: o, shown: o, view: { ...engine.present(s), fired: 0 }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model)(engine.observe(s));
const held = (s: DelveState, uid: number) => heldPlaces(modelOf(s), uid);

/** The page with `uid` in the air, over a block or over none; or with nothing held. */
function page(s: DelveState, form: "desk" | "phone", uid: number | null, over: number | null = null): string {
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
const all = (html: string, attr: string): number[] => [...html.matchAll(new RegExp(`${attr}="(\\d+)"`, "g"))].map((m) => Number(m[1]));
const takes = (html: string): number => [...html.matchAll(/data-aimed="takes"/g)].length;

describe("One Last Job in the air", () => {
  it("frames what stands and nothing else, and says over each what its goes come to", () => {
    const { s, hand: [job] } = turn([{ stands: "lode" }, { stands: "standing" }, { stands: "wedgecairn" }, { stands: "cairn" }, { stands: "guide" }], ["lastjob"]);
    const spots = engine.observe(s).turn!.spots[job!]!;
    expect(spots.map((x) => "key" in x)).toEqual([true, true, true, true, true, false]);
    const { gains, idle } = held(s, job!);
    // A Struck Lode grows by each go: 3, 6 and 9.
    expect([gains.map((g) => g.says), gains.map((g) => g.short ?? g.says), idle.size]).toEqual([["Hit 18", "Guard 15", "15 Cracks", "+3", "×3"], ["18", "15", "15", "+3", "×3"], 0]);
    for (const form of ["desk", "phone"] as const) {
      const html = page(s, form, job!);
      expect([takes(html), all(html, "data-gains")], form).toEqual([5, [0, 1, 2, 3, 4]]);
    }
  });

  // Regression (2026-12-24, seen at 667x331): the wall's "x3" lay on what the Work leaves of its health.
  it("hangs its number under a wall on a phone, whose block is full of its health, and in the block of any other thing", () => {
    const { s, hand: [job] } = turn([{ stands: "cairn" }, { stands: "wall" }], ["lastjob"]), foot = [...page(s, "phone", job!).matchAll(/top:([\d.]+)px[^>]*><span[^>]*><span data-gains=/g)].map((m) => Number(m[1]));
    expect(foot[1]! - foot[0]!).toBe(12);
  });

  it("says no other than the Work then does", () => {
    const { s, on, hand: [job] } = turn([{ stands: "foot" }], ["lastjob"]);
    const [gain] = held(s, job!).gains, laid = engine.observe(go(s, KEY.lay(job!, 0))).turn!;
    const dealt = laid.dealt[on[0]!]!.map((d) => d.amount);
    expect([gain!.says, dealt.length, new Set(dealt).size]).toEqual([`Hit ${dealt[0]}×3`, 3, 1]);
  });

  it("frames quietly what gains nothing by going again, with no number, and says why", () => {
    const row: Row = [{ stands: "temper" }, { stands: "mirror" }, { stands: "waymark" }, { stands: "buttress" }, { stands: "cairn" }];
    const { s, hand: [job] } = turn(row, ["lastjob"]);
    const { gains, idle } = held(s, job!);
    expect([gains.map((g) => g.at), [...idle.keys()]]).toEqual([[4], [0, 1, 2, 3]]);
    for (const w of idle.values()) expect(w.line).toBe("Going again changes nothing. It only falls.");
    expect([...page(s, "desk", job!).matchAll(/data-aimed-idle/g)].length).toBe(4);
    // Laid there, the mark over the block says the same.
    expect(engine.observe(go(s, KEY.lay(job!, 1))).turn!.idle).toContainEqual({ at: 1, uid: job, why: "falls", rings: false });
    // A Temper that lifts makes its noise each time it goes.
    const loud = turn([{ stands: "temper" }, "pick"], ["lastjob"]);
    expect(held(loud.s, loud.hand[0]!).idle.get(0)?.line).toBe("Going again only makes noise. Then it falls.");
  });

  it("stays on its thing when a card is put beside it, and lies at the foot of the block, the thing over it", () => {
    const { s, hand: [job, brace] } = turn([null, { stands: "cairn" }, null, "pick"], ["lastjob", "brace"]);
    const laid = go(s, KEY.lay(job!, 1)), o = engine.observe(laid);
    expect([o.turn!.spots[brace!]!.map((x) => "key" in x), o.turn!.moves[job!]!.map((x) => x === null || "key" in x)]).toEqual([[true, false, true, true, true, true], [false, true, false, false, false, false]]);
    // Put on the Pick's block, Brace has the Pick step over, and not the job.
    const next = go(laid, KEY.move(brace!, 3));
    expect(next.row.find((l) => l.uid === job)!.at).toBe(1);
    const cell = (html: string) => Number(/data-laid-tile="\d+"[^>]*?height:(\d+)/.exec(html)![1]);
    expect(cell(page(laid, "phone", null))).toBeLessThan(cell(page(go(s, KEY.lay(brace!, 0)), "phone", null)));
  });
});

describe("what a run by mouse found (2026-12-24)", () => {
  // Regression: over the thing it was held on stood "\u00d75" alone, and its sum only over the others.
  it("the thing the job is held over says its sum as the others do", () => {
    const { s, hand: [job] } = turn([{ stands: "standing" }, { stands: "cairn" }, "pick"], ["lastjob"]);
    for (const form of ["desk", "phone"] as const) expect(all(page(s, form, job!, 0), "data-gains"), form).toEqual([0, 1]);
  });

  // Regression: a Cairn with the job on it lost its own number, though it gave the most of all.
  it("a Cairn with the job on it says what it gives", () => {
    const { s, hand: [job] } = turn([{ stands: "cairn" }, "pick"], ["lastjob"]);
    const o = engine.observe(go(s, KEY.lay(job!, 0))), [cairn] = o.turn!.lifts;
    expect(cairn!.n).toBe(3);
    for (const form of ["desk", "phone"] as const) expect(all(page(go(s, KEY.lay(job!, 0)), form, null), "data-gives"), form).toEqual([cairn!.by]);
  });

  // Regression: the Cairn before Both Hands said what all its goes gave it, and only the first came before its hit.
  it("a card that has gone counts no level it is given after", () => {
    const { s, hand: [both] } = turn([{ stands: "cairn" }, null, { stands: "cairn" }, "pick"], ["bothhands"]);
    const { lifts, row, fires } = ((o) => ({ ...o.turn!, row: o.row }))(engine.observe(go(s, KEY.lay(both!, 1))));
    const pick = row.find((l) => l.at === 3)!.uid;
    expect([lifts.filter((l) => l.to === both).map((l) => l.n), lifts.filter((l) => l.to === pick).reduce((a, l) => a + l.n, 0)]).toEqual([[1], 4]);
    expect(fires.find((f) => f.uid === both)!.tier).toBe(2);
  });

  // Regression: "Hit 50\u00d72" by Elbow Grease, whose three hits felled one foe with two and went on to the next.
  it("Elbow Grease says all its hits, whoever they fall on", () => {
    const f = foeFight([{ key: "tender2", hp: 8, full: 60 }, { key: "tender2", hp: 60, full: 60 }], [null, null, null, null, null, { kind: "pick", tier: 1 }, { kind: "grease", tier: 3 }], { len: LEN, meadow: true });
    const [pick, grease] = [Number(f.uids[5]), Number(f.uids[6])], o = engine.observe(go({ inner: f.s, row: [] }, KEY.lay(pick, 5)));
    expect(new Set(o.turn!.dealt[pick]!.map((d) => d.foe)).size).toBe(2);
    expect([rowFace(o, pick)!.face.text, handChips(o.turn!.left, grease)[0]!.mark]).toEqual(["Hit 5\u00d73.", "5\u00d73"]);
  });
});

// 2026-12-24: every block takes them, and each is quiet where what they are for is not there.
describe("Is That All? and Put It Back in the air", () => {
  it("with no wall every block is quiet and says so; with one, none is, and the wall says what the foes' hits leave it at", () => {
    const bare = turn([], ["isthatall"]), quiet = held(bare.s, bare.hand[0]!).idle;
    expect([quiet.size, new Set([...quiet.values()].map((w) => w.line))]).toEqual([LEN, new Set(["You have no wall."])]);
    for (const form of ["desk", "phone"] as const) expect([...page(bare.s, form, bare.hand[0]!).matchAll(/data-aimed-idle/g)], form).toHaveLength(LEN);
    const { s, hand: [card] } = turn([{ stands: { kind: "wall", health: 40 } }], ["isthatall"]);
    expect(held(s, card!).idle.size).toBe(0);
    const left = (x: DelveState) => engine.observe(x).turn!.after.walls.map((w) => [w.health, w.left]);
    const [[now, then]] = left(s) as [[number, number]], [[health, fed]] = left(go(s, KEY.lay(card!, 2))) as [[number, number]];
    expect(then).toBeLessThan(now);
    expect([health, fed - health]).toEqual([now, now - then]);
    // Laid in the same row, a wall is one.
    expect(held(turn(["wall"], ["isthatall"]).s, turn(["wall"], ["isthatall"]).hand[0]!).idle.size).toBe(0);
  });

  it("with no ore dug every block is quiet and says so; with ore dug the ore's own block says what will lie there again", () => {
    const bare = turn([], ["putback"]), quiet = held(bare.s, bare.hand[0]!);
    expect([quiet.idle.size, new Set([...quiet.idle.values()].map((w) => w.line)), quiet.leaves]).toEqual([LEN, new Set(["You have dug no ore yet."]), null]);
    // Dug out, the seam has no number of its own on the page.
    const { s, hand: [card] } = turn([], ["putback"], { before: (_, c) => void Object.assign(c, { dug: 4, seam: { ...c.seam, ore: 0 } }) });
    expect([held(s, card!).idle.size, held(s, card!).leaves]).toEqual([0, 4]);
    for (const form of ["desk", "phone"] as const) expect(all(page(s, form, card!), "data-ore-left"), form).toEqual([4]);
  });
});

describe("Burn That Bridge in the air", () => {
  const ROW: Row = ["pick", null, { stands: { kind: "wall", health: 9 } }, null, { stands: "cairn" }];

  it("has every free block framed; over one, that one is a gap, and what stands right of it says where it goes", () => {
    const { s, hand: [bridge] } = turn(ROW, ["bridge"]);
    const spots = engine.observe(s).turn!.spots[bridge!]!;
    expect([spots.flatMap((x, at) => ("key" in x ? [at] : [])), held(s, bridge!).idle.size]).toEqual([[0, 1, 3, 5], 0]);
    const moves = (html: string) => [...html.matchAll(/data-moves="([0-9-]+)"/g)].map((m) => m[1]);
    for (const form of ["desk", "phone"] as const) {
      const none = page(s, form, bridge!), first = page(s, form, bridge!, 1), last = page(s, form, bridge!, 5);
      expect([all(none, "data-gap"), moves(none), takes(none) > 0], form).toEqual([[], [], true]);
      expect([all(first, "data-gap"), moves(first)], form).toEqual([[1], ["2-1", "4-3"]]);
      // Nothing stands right of the last block.
      expect([all(last, "data-gap"), moves(last)], form).toEqual([[5], []]);
    }
  });

  it("laid, two of them move a thing two blocks, and the foe says that it runs into the gap", () => {
    const { s } = turn(["bridge", "bridge", null, { stands: "wall" }], []), after = engine.observe(s).turn!;
    expect(after.burns).toEqual({ gaps: [0, 1], moves: [{ uid: expect.any(Number), at: 3, to: 1, width: 1 }] });
    expect(after.after.foes.map((f) => [f.back, f.gap])).toEqual([[[10, 10], true]]);
    expect(page(s, "desk", null)).toContain("It runs into the gap and is hit 2 times, for 20 in all.");
  });

  it("with three blocks it is pale in the hand and says why", () => {
    const { s, hand: [bridge] } = turn(["pick", null, null], ["bridge"], { before: (_, c) => void (c.len = 3) }), o = engine.observe(s);
    expect(pressCard(o.turn, null, bridge!)).toEqual({ why: "Your row needs these three." });
    for (const form of ["desk", "phone"] as const) expect(page(s, form, null).split('data-hand-card="').slice(1).map((x) => x.includes("data-pale")), form).toEqual([true]);
  });
});

describe("Runaway Cart in the air", () => {
  const says = (s: DelveState, uid: number) => held(s, uid).gains.map((g) => [g.at, g.says, g.short]);

  it("says on every free block when it is off the end and what it hits every foe for then", () => {
    const { s, hand: [cart] } = turn([], ["runaway"]);
    expect(says(s, cart!)).toEqual([6, 5, 4, 3, 2, 1].map((n, at) => [at, `${n} ${n === 1 ? "turn" : "turns"}, ${10 * n}`, `${10 * n} in ${n}`]));
    // What stands is jumped, and counts; and once it is past the Cairn that lifts it, so it hits harder from every place.
    const jumps = turn([null, { stands: "wall" }, { stands: "wall" }, null, { stands: "cairn" }], ["runaway"]);
    expect(says(jumps.s, jumps.hand[0]!)).toEqual([[0, "3 turns, 96", "96 in 3"], [3, "2 turns, 48", "48 in 2"], [5, "1 turn, 16", "16 in 1"]]);
    for (const form of ["desk", "phone"] as const) {
      const none = page(s, form, cart!), over = page(s, form, cart!, 2);
      expect([all(none, "data-gains"), takes(none), all(none, "data-rolls")], form).toEqual([[0, 1, 2, 3, 4, 5], 6, []]);
      expect(all(over, "data-gains"), form).toContain(2);
      // Over a block it shows where it rolls from there; how long that takes stays where every block says it.
      expect([/data-moves="([0-9a-z-]+)"/.exec(none), /data-moves="([0-9a-z-]+)"/.exec(over)?.[1], all(over, "data-rolls")], form).toEqual([null, "2-3", []]);
    }
  });

  it("standing or laid, shows its next block and the same two numbers, by what the row laid puts in its way", () => {
    const moves = (html: string) => [...html.matchAll(/data-moves="([0-9a-z-]+)"/g)].map((m) => m[1]);
    const of = (row: Row) => ((t) => ({ rolls: engine.observe(t.s).turn!.after.rolls?.map(({ uid: _uid, ...x }) => x), html: (["desk", "phone"] as const).map((form) => page(t.s, form, null)) }))(turn(row, []));
    const on = of([null, { stands: "runaway" }]);
    expect([on.rolls, on.html.map(moves)]).toEqual([[{ at: 1, to: 2, turns: 5, hits: 50 }], [["1-2"], ["1-2"]]]);
    expect(on.html[0]).toContain("5 turns, 50");
    const over = of([null, { stands: "runaway" }, "cairn"]);
    expect([over.rolls, over.html.map(moves)]).toEqual([[{ at: 1, to: 3, turns: 4, hits: 80 }], [["1-3"], ["1-3"]]]);
    const off = of([null, null, null, null, null, "runaway"]);
    expect([off.rolls, off.html.map(moves)]).toEqual([[{ at: 5, to: null, turns: 1, hits: 10 }], [["5-off"], ["5-off"]]]);
    expect(of(["brace"]).rolls).toBeUndefined();
  });

  it("is where the replay has rolled it, and gone once it is off the end", () => {
    const rows: readonly (readonly [Row, number, { readonly by: number; readonly off: boolean }])[] = [[[{ stands: "runaway" }, { stands: "wall" }], 0, { by: 2, off: false }], [[null, null, null, null, null, "runaway"], 5, { by: 1, off: true }]];
    for (const [row, at, goes] of rows) {
      const { s, on } = turn(row, []), r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      const flat = (x: (typeof r.log)[number]): readonly DelveEvent[] => ("block" in x ? x.children.flatMap(flat) : [x]);
      const m = modelOf(s), rolls = r.log.flatMap(flat).find((e) => e.e === "mech" && (e.ev === "rolled" || e.ev === "rolledOff"))!;
      expect([...rolledBy({ ...m, view: engine.fold(m.view!, rolls) })]).toEqual([[on[at], goes]]);
    }
  });
});

describe("Throw It a Bone in the air", () => {
  const words = (html: string) => html.replace(/&#x27;/g, "'");

  it("over a block shows whom it wakes, that he comes in behind the others, and what he hits the front foe for", () => {
    const { s, hand: [bone] } = turn([null, "pick"], [{ kind: "bone", tier: 2 }], { sleeps: true, lit: true });
    expect(held(s, bone!).idle.size).toBe(0);
    const him = engine.observe(s).inner.screen, sleeper = him.view === "encounter" ? (him.mech!["noise"] as unknown as { next: { hit: number } }).next : null;
    for (const form of ["desk", "phone"] as const) {
      const none = page(s, form, bone!), over = words(page(s, form, bone!, 0));
      expect([none.includes("data-den-wakes"), over.includes("data-den-wakes")], form).toEqual([false, true]);
      expect(over, form).toContain(`comes in behind the others as the Work ends, and hits the front foe for ${2 * sleeper!.hit} from next turn.`);
      expect([none.includes("data-after-awaits"), over.includes("data-after-awaits")], form).toEqual([false, form === "desk"]);
      expect(over, form).toMatch(new RegExp(`From next turn on the [A-Z][A-Za-z ]+ hits it for ${2 * sleeper!.hit}\\.`));
    }
  });

  it("has quiet frames where nothing sleeps, and says so", () => {
    const { s, hand: [bone] } = turn([null, "pick"], ["bone"]);
    expect([...held(s, bone!).idle.keys()]).toEqual([0, 1, 2, 3, 4, 5]);
    expect(page(s, "desk", bone!, 0)).toContain("Nothing sleeps here.");
  });

  it("turns who is up already: his move is for the front foe, and nothing of it is told of Wren", () => {
    const up = turn([], [], { sleeps: true, lit: true, before: (es) => void Object.assign(es.enc.mech!["noise"]!, { owed: 1, sends: "delve_noonman" }) }), woken = go(up.s, KEY.work);
    const hers = woken.inner.screen.screen === "encounter" ? woken.inner.screen.enc.enemies : [];
    expect(hers.length).toBe(2);
    const on = { ...woken, inner: edit(woken.inner, (es) => void Object.assign(es.enc.mech!["noise"]!, { bone: 2 }), game) }, him = hers[0]!.uid as unknown as number, front = hers[1]!.uid as unknown as number;
    const [before, after] = [woken, on].map((s) => engine.observe(s));
    expect(after!.turn!.after.hero.hits).toBeLessThan(before!.turn!.after.hero.hits);
    expect(after!.turn!.after.foes.find((f) => f.uid === front)!.bones?.length).toBeGreaterThan(0);
    expect(after!.turn!.after.foes.find((f) => f.uid === him)!.bones).toBeUndefined();
    for (const form of ["desk", "phone"] as const) expect([page(woken, form, null), page(on, form, null)].map((html) => [html.includes("hits the front foe"), html.includes("Who you threw a bone hits it")]), form).toEqual([[false, false], [true, true]]);
  });
});

describe("See You Downstairs in the air", () => {
  const words = (html: string) => html.replace(/&#x27;/g, "'");
  const two = (row: Row, hand: readonly Thing[], opts: Parameters<typeof foeFight>[2] = {}) => ((t) => ({ ...t, s: { ...t.s, inner: edit(t.s.inner, (es) => { const e = es.enc.enemies[0]!; es.enc.enemies.push({ ...e, uid: 99 as never, origin: "s1" as never }); }, game) } }))(turn(row, hand, opts));

  it("is framed at every two free blocks side by side, and over them the foe who drops says so, and with what health she meets him again", () => {
    const { s, hand: [hole] } = two([{ stands: "cairn" }, null, null, { stands: "cairn" }, null, null], [{ kind: "downstairs", tier: 2 }]);
    expect(engine.observe(s).turn!.spots[hole!]!.map((x) => "key" in x)).toEqual([false, true, false, false, true, false]);
    for (const form of ["desk", "phone"] as const) {
      const none = page(s, form, hole!), over = words(page(s, form, hole!, 1));
      expect([takes(none), all(none, "data-after-drops").length + Number(none.includes("data-after-drops"))], form).toEqual([4, 0]);
      expect([over.match(/data-after-drops/g)?.length, over.includes("It drops down the hole. It stands in your next fight with 200 health.")], form).toEqual([1, true]);
    }
  });

  it("says that the fight is won where he was the last", () => {
    const { s, hand: [hole] } = turn([], ["downstairs"]), laid = engine.observe(go(s, KEY.lay(hole!, 0))).turn!.after;
    expect([laid.won, laid.foes[0]!.drops, afterLine(laid.foes[0]!, laid.won)]).toEqual([true, 400, "It drops down the hole, and the fight is won. It stands in your next fight with 400 health."]);
  });

  it("has no block in a boss's room, is pale in the hand, and says why", () => {
    const { s, hand: [hole] } = turn([], ["downstairs"], { room: fightId(7) });
    const o = engine.observe(s);
    expect(o.turn!.spots[hole!]!.some((x) => "key" in x)).toBe(false);
    for (const form of ["desk", "phone"] as const) expect([takes(page(s, form, hole!)), page(s, form, null).includes("data-pale")], form).toEqual([0, true]);
    expect(JSON.stringify(o.turn!.spots[hole!])).toContain("here is nothing below this room");
  });

  it("does nothing where no foe is in front of it, with quiet frames that say so", () => {
    // One that hangs over block 4 is in front of what lies under it, and of nothing else: the frames left of it stay quiet and say so.
    const { s, hand: [hole] } = turn([], ["downstairs"], {}, { key: "crawler" }), over = [0, 2].map((at) => page(s, "desk", hole!, at));
    expect(over.map((html) => [html.includes("No foe stands in front."), html.includes("data-after-drops")])).toEqual([[true, false], [true, true]]);
  });
});

describe("Both Hands in the air", () => {
  it("has a free block between two of the same card marked strongest and the two thinner, those that stand too", () => {
    for (const twin of ["pick", { stands: "cairn" }] as const) {
      const { s, hand: [both] } = turn([twin, null, twin, null, "brace"], ["bothhands"]);
      expect(held(s, both!).between).toEqual([{ at: 1, width: 1, twins: [{ at: 0, width: 1 }, { at: 2, width: 1 }] }]);
      for (const form of ["desk", "phone"] as const) {
        const html = page(s, form, both!);
        expect([all(html, "data-between"), all(html, "data-twin")], form).toEqual([[1], [0, 2]]);
      }
    }
    const apart = turn(["pick", null, "brace", null, "pick"], ["bothhands"]);
    expect(held(apart.s, apart.hand[0]!).between).toEqual([]);
  });

  it("over one of them, only the two beside it; over any other block, all of them still", () => {
    const { s, hand: [both] } = turn(["pick", null, "pick", null, "pick"], ["bothhands"]);
    expect(all(page(s, "desk", both!), "data-twin")).toEqual([0, 2, 4]);
    const marks = (over: number) => ((html) => [all(html, "data-between"), all(html, "data-twin")])(page(s, "desk", both!, over));
    expect([marks(3), marks(5)]).toEqual([[[], [2, 4]], [[1, 3], [0, 2, 4]]]);
  });
});

describe("Elbow Grease in the hand", () => {
  it("is picked up by no press, which says why, and is lifted by none", () => {
    const { s, hand: [grease] } = turn(["pick"], ["grease"]);
    expect(pressCard(engine.observe(s).turn, null, grease!)).toEqual({ why: "You never lay it. It works from your hand." });
  });

  it("has the digger say its ore and its hit, raised as what lifts it, and is lit itself with that hit", () => {
    for (const [kind, tier, dig, hit] of [["pick", 1, 2, 5], ["mattock", 1, 4, 12]] as const) {
      const wide = kind === "mattock" ? 2 : 1;
      const { s, on, hand: [grease] } = turn([...Array<null>(LEN - wide).fill(null), { kind, tier }], ["grease"]);
      const o = engine.observe(s), digger = on.at(-1)!, face = rowFace(o, digger)!.face;
      expect([face.first, face.text, face.was]).toEqual([`Dig ${dig}`, `Hit ${hit}.`, { first: `Dig ${dig}`, text: "", cost: null }]);
      const { left } = o.turn!;
      expect([liftingOf(o.turn).to.has(digger), orderIn(left, grease!), handChips(left, grease!).map((c) => [c.glyph, c.mark])]).toEqual([true, 0, [["hit", String(hit)]]]);
      for (const form of ["desk", "phone"] as const) {
        const html = page(s, form, null);
        expect([all(html, "data-lifted"), all(html, "data-will-fire")], form).toEqual([[digger], [1]]);
      }
    }
  });

  // As asked, 2026-12-24: a card one cannot play now is pale in the hand, and this one never is, for it works from there.
  it("is never pale in the hand, where a card is that no block takes now", () => {
    const pales = (row: Row, form: "desk" | "phone") => {
      const { s, hand: [job, grease, pick] } = turn(row, ["lastjob", "grease", "pick"]), html = page(s, form, null);
      const parts = html.split('data-hand-card="').slice(1);
      expect(parts).toHaveLength(3);
      return parts.filter((x) => x.includes("data-pale")).map((x) => [job, grease, pick].indexOf(parseInt(x, 10)));
    };
    for (const form of ["desk", "phone"] as const) {
      expect(pales([], form), `${form}: nothing stands`).toEqual([0]);
      expect(pales([{ stands: "cairn" }], form), `${form}: a Cairn stands`).toEqual([]);
    }
  });

  it("is quiet in a turn in which nothing digs", () => {
    const { s, hand: [grease] } = turn(["pick"], ["grease"]);
    const { left } = engine.observe(s).turn!;
    expect([handChips(left, grease!), orderIn(left, grease!)]).toEqual([[], null]);
  });
});

// 2026-12-24: one gesture for each card that lies on a thing. What it gives is said over the thing before it is let go.
describe("a card laid on a thing that stands", () => {
  const says = (s: DelveState, uid: number) => held(s, uid).gains.map((g) => [g.at, g.says, g.short, g.goes]);
  const at = (over: string) => ({ over, on: { x: 500, w: 100 }, x: 550 });

  it("over a Heaped Cairn says how many Cairns it comes to and that the card goes, whichever card it is", () => {
    const { s, hand } = turn([{ stands: "heaped" }, { stands: "cairn" }], ["brace", "mattock", "lamp"]);
    for (const uid of hand) expect(says(s, uid).filter(([b]) => b === 0)).toEqual([[0, "2 Cairns", "2", "exhausted"]]);
    // The Cairn beside it takes none of them.
    expect(engine.observe(s).turn!.spots[hand[0]!]!.map((x) => "key" in x)).toEqual([true, false, true, true, true, true]);
    for (const form of ["desk", "phone"] as const) expect(all(page(s, form, hand[0]!), "data-gains"), form).toContain(0);
  });

  it("over an Anvil says the levels a tool is back in the hand with, and frames it for tools alone", () => {
    const { s, hand: [pick, brace, mattock] } = turn([null, null, null, null, null, { stands: "anvil" }], ["pick", "brace", "mattock"]);
    expect([says(s, pick!), says(s, mattock!)].map((x) => x.filter(([b]) => b === 5))).toEqual([[[5, "+2 levels", "+2", "hand"]], [[5, "+2 levels", "+2", "hand"]]]);
    expect(["key" in engine.observe(s).turn!.spots[brace!]![5]!, says(s, brace!).some(([b]) => b === 5)]).toEqual([false, false]);
  });

  it("over a Cairn says of a Capstone the block it frees, and frames no wall", () => {
    const { s, hand: [cap] } = turn([{ stands: "wall" }, { stands: "wedgecairn" }], ["capstone"]);
    expect([says(s, cap!), takes(page(s, "desk", cap!))]).toEqual([[[1, "+1 block", "+1", undefined]], 1]);
  });

  it("gives a card to a thing only where it is let go over that very thing", () => {
    const { s, hand: [pick, mattock] } = turn([{ stands: "heaped" }, null, { stands: "anvil" }], ["pick", "mattock"]), t = engine.observe(s).turn!;
    expect(letGo(t, { uid: pick!, ...at(DROP.block(0)) })).toMatchObject({ key: KEY.lay(pick!, 0) });
    expect([DROP.near(0), DROP.block(1)].map((over) => letGo(t, { uid: pick!, ...at(over) }))).toMatchObject([{ key: KEY.lay(pick!, 1) }, { key: KEY.lay(pick!, 1) }]);
    // A wide tool has no room between them: over the free block it goes to the free ones, over the Anvil on it.
    expect(letGo(t, { uid: mattock!, ...at(DROP.block(2)) })).toMatchObject({ key: KEY.lay(mattock!, 2) });
    expect(letGo(t, { uid: mattock!, ...at(DROP.block(3)) })).toMatchObject({ key: KEY.lay(mattock!, 3) });
  });

  it("laid, the thing says it still, the card lies at its foot, and another put there takes its place", () => {
    const { s, hand: [pick, brace] } = turn([{ stands: "heaped" }, { stands: "anvil" }], ["pick", "brace"]);
    const laid = go(s, KEY.lay(pick!, 0)), t = engine.observe(laid).turn!;
    expect([t.laidOn, t.idle, t.fires.some((f) => f.uid === pick)]).toEqual([[{ uid: pick, at: 0, does: "heaped", n: 2 }], [], false]);
    expect(page(laid, "desk", null)).toContain("is gone for the fight, and the Heaped Cairn counts as one Cairn more.");
    const onAnvil = go(laid, KEY.move(pick!, 1)), o = engine.observe(onAnvil);
    expect(o.turn!.laidOn).toEqual([{ uid: pick, at: 1, does: "reworked", n: 2 }]);
    // Its words are the card's own, and no "Hit 0" (seen on the page): it does nothing itself.
    expect([rowFace(o, pick!)!.face.first, laidWords(o, pick!, rowFace(o, pick!)!.said).line]).toEqual(["Hit 5", "Pick does nothing this turn. It returns next turn, 2 levels higher for the fight. Press it to take it back to your hand."]);
    expect(page(onAnvil, "desk", null)).not.toContain("Hit 0");
    // Nor does it say its hit in the air over it, which it says over a free block (seen on the page).
    const hits = (form: "desk" | "phone", over: number): number => page(s, form, pick!, over).split(/\bHit\b/).length;
    for (const form of ["desk", "phone"] as const) expect(hits(form, 1), form).toBeLessThan(hits(form, 2));
    const other = go(laid, KEY.move(brace!, 0));
    expect(other.row).toEqual([{ uid: brace, at: 0 }]);
  });

  it("with cards on it, a Heaped Cairn says how many Cairns it is", () => {
    const { s } = turn([{ stands: "heaped" }], [], { before: (_, c) => void (c.built[0]!.n = 3) });
    for (const form of ["desk", "phone"] as const) expect(page(s, form, null), form).toContain("Counts as 4 Cairns");
  });
});
