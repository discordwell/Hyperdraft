// One Last Job (2026-12-24): laid on a thing that stands, it has that go so many times this Work and be thrown down. Every
// turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { rowView, rowWords } from "../../mechanics/course/data.ts";
import type { Fire } from "../../mechanics/course/forecast.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { fitsBeside, grownInto, rowProblem } from "../../mechanics/course/row.ts";
import { course } from "../../mechanics/course/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseIn, flat, read, work } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, stateOfFoe } from "../helpers/foe-fight.ts";

const TIERS = [0, 1, 2, 3, 4] as const;
/** How often it has a thing go, wood to level 4. */
const GOES = [3, 3, 4, 5, 7] as const;
const job = (tier: number): Thing => ({ kind: "lastjob", tier });

type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[] };
type Set = { readonly f: FoeFight; readonly payload: string; readonly uid: CardUid; readonly things: readonly (CardUid | null)[] };
/** A row, and One Last Job laid from block `at` (from 0), whatever is there. */
function lay(row: Row, at: number, opts: Opts = {}, card: Thing = "lastjob"): Set {
  const f = foeFight(opts.foes ?? [{ key: "tender2", hp: 500, full: 500 }], [...row, card], { len: Math.max(5, row.length), ...opts });
  const uid = f.uids[row.length]!;
  const pairs = f.payload.split(",").map((p) => p.split("@").map(Number) as [number, number]).filter(([u]) => u !== uid);
  const payload = [...pairs, [uid, at] as [number, number]].sort((a, b) => a[1] - b[1]).map(([u, b]) => `${u}@${b}`).join(",");
  return { f, payload, uid, things: f.uids.slice(0, row.length) };
}
const turn = (x: Set) => asShown(x.f, x.payload);
const firesOf = (x: Set): readonly Fire[] => preview(game, x.f.s, x.payload)!.fires;
const goes = (x: Set, i: number): number[] => firesOf(x).filter((y) => y.uid === x.things[i]).map((y) => y.tier);
const stands = (x: Set): (string | undefined)[] => courseIn(preview(game, x.f.s, x.payload)!.after, game).built.map((b) => b.card);
const downed = (x: Set) => flat(work(x.f.s, x.payload, game).events).flatMap((e) => (e.e === "mech" && e.ev === "downed" ? [e.about?.card] : []));

describe("One Last Job", () => {
  it("has what it lies on go 3, 3, 4, 5 and 7 times, and then it is thrown down and its block is free", () => {
    for (const t of TIERS) {
      // A Cairn lifts everything to its right a level each time it goes.
      const x = lay([{ stands: "cairn" }, "pick"], 0, {}, job(t));
      expect([t, goes(x, 0).length, goes(x, 1)]).toEqual([t, GOES[t], [1 + GOES[t]]]);
      expect([stands(x), downed(x)]).toEqual([[], [x.things[0]]]);
      const p = read(turn(x).next, game).enc.piles;
      expect([...p.hand.map((h) => h.uid), ...p.unseen, ...p.discard]).toEqual(expect.arrayContaining([x.things[0], x.uid]));
      expect(cardText(game, game.content.cards[kindId("lastjob")]!, t)).toBe(`Lay it on something that stands. That activates ${GOES[t]} times and is thrown down.`);
    }
  });

  it("without it the Cairn goes once and stays: the thing's own go is one of them", () => {
    const f = foeFight([{ key: "tender2" }], [{ stands: "cairn" }, "pick"]);
    expect(preview(game, f.s, f.payload)!.fires.map((y) => [y.uid === f.uids[0], y.tier])).toEqual([[true, 1], [false, 2]]);
  });

  it("goes on nothing else: not on an empty block, nor on a card of its own row, and says why", () => {
    const x = lay([{ stands: "cairn" }, "wall", null], 2);
    const es = read(x.f.s, game), c = courseIn(x.f.s, game);
    const v = rowView(es, c), w = rowWords(es, c), wall = x.things[1]!;
    const no = (...row: { uid: CardUid; at: number }[]) => rowProblem(v, row, w);
    expect(no({ uid: x.uid, at: 2 })).toBe("nothing stands on block 3, so lay One Last Job on block 1");
    expect(no({ uid: wall, at: 1 }, { uid: x.uid, at: 1 })).toMatch(/^Drystone Wall does not stand yet$/);
    expect(no({ uid: x.uid, at: 0 }, { uid: wall, at: 1 })).toBeNull();
    // The search and the page read the same answer.
    const card = v.hand.find((h) => h.uid === x.uid)!;
    expect(fitsBeside(v, [], card)).toEqual([{ from: 0, to: 0 }]);
    expect(grownInto(v, []).filter((r) => r[0]!.uid === x.uid)).toEqual([[{ uid: x.uid, at: 0 }]]);
    expect(course.endTurn!.problem(es, `${x.uid}@0`)).toBeNull();
    expect(course.endTurn!.problem(es, `${x.uid}@2`)).toMatch(/^nothing stands on block 3/);
  });

  it("what is given its block is the thing's: a level more, and once more", () => {
    const x = lay(["shim", { stands: "cairn" }, "pick"], 1);
    expect(goes(x, 1)).toEqual([3, 3, 3]);
    expect(goes(lay(["swing", { stands: "cairn" }, "pick"], 1), 1)).toEqual([1, 1, 1, 1]);
  });

  it("has a Struck Lode shake its ore loose and strike for each go, grown each time", () => {
    const x = lay([{ stands: "lode" }], 0);
    const { hits } = turn(x);
    expect(hits.length).toBe(GOES[1]);
    expect(hits.map(([, n]) => n)).toEqual([3, 6, 9]);
  });

  it("a wall heals each time, and with a Rebuild beside it comes back to the hand a level higher", () => {
    const x = lay([{ stands: { kind: "wall", health: 10 } }, { stands: "rebuild" }], 0);
    const mended = flat(work(x.f.s, x.payload, game).events).flatMap((e) => (e.e === "mech" && e.ev === "mended" && e.about?.card === x.things[0] ? [e.n] : []));
    expect([mended.length, stands(x)]).toEqual([3, [kindId("rebuild")]]);
    expect(read(turn(x).next, game).enc.piles.hand.map((h) => h.uid)).toContain(x.things[0]);
  });

  it("is thrown down before Long Shift has everything standing go again", () => {
    const x = lay([{ stands: "cairn" }, { stands: "cairn" }, { kind: "longshift", tier: 1 }], 0);
    expect([goes(x, 0).length, goes(x, 1).length]).toEqual([3, 2]);
  });

  it("on a full course lies on the thing and throws nothing else down", () => {
    const row: Row = [{ stands: "cairn" }, { stands: "cairn" }, { stands: "wall" }, { stands: "cairn" }, { stands: "cairn" }];
    const x = lay(row, 2);
    expect(flat(work(x.f.s, x.payload, game).events).filter((e) => e.e === "mech" && e.ev === "cleared")).toEqual([]);
    expect(stands(x)).toEqual(Array(4).fill(kindId("cairn")));
  });

  it("does nothing under the Shield-bearer's shield, where the thing stays", () => {
    const x = lay([{ stands: "cairn" }, null, null, { stands: "cairn" }, null, null], 3, { foes: [{ key: "bearer" }], before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { from: 3, to: 5 }) });
    expect([goes(x, 3), downed(x), stands(x).length]).toEqual([[], [], 2]);
    turn(x);
  });

  it("is a card laid to the Foreman", () => {
    const lost = (x: Set) => turn(x).lost;
    const row: Row = [{ stands: "cairn" }, "pick", "pick", null, null];
    const foes = [{ key: "foreman", move: "Drive" }];
    // On three: two Picks are one short, and One Last Job makes it up.
    expect(lost(lay(row, 0, { foes, hard: true }))).toBe(22);
    const f = foeFight(foes, row, { hard: true });
    expect([stateOfFoe(f.s, f.foes[0]!)!.n, asShown(f).lost]).toEqual([3, 44]);
  });

  it("two of them on two things throw down both", () => {
    const f = foeFight([{ key: "tender2" }], [{ stands: "cairn" }, { stands: "cairn" }, "lastjob", "lastjob"]);
    const [a, b] = f.uids.slice(2);
    expect(courseIn(preview(game, f.s, `${a}@0,${b}@1`)!.after, game).built).toEqual([]);
    asShown(f, `${a}@0,${b}@1`);
  });
});
