// From one moment of a fight to the next nobody jumps a place or changes his size, and nobody stands still as he is hit: fights as they are played.

import { expect, test } from "vitest";
import { type Shown, isThing } from "../../fight/beam.ts";
import { type Pose, type Two, goesHome, lain, layIn, meets, movesOf } from "../../fight/moves.ts";
import { door } from "../../fight/door.ts";
import { played } from "../../test/played.ts";
import { gripOf } from "../moving.ts";

type Step = { readonly says: string; readonly log: readonly Shown[]; readonly was: Shown["fight"] };
function* fought(): Generator<Step> {
  for (const { says, f, next } of played(2)) if (next !== null) yield { says, log: door.step(f, door.read(f, next)!).events as unknown as readonly Shown[], was: f };
}
const l = layIn({ x: 16, y: 48, w: 1408, h: 454 }), FRAME = 1000 / 60;

/** So far does nobody come in one picture of sixty in a second: a fall over the whole lid, the boy who runs round, and all of them hopping to the other end at once. */
const FAST = 90;

test("nobody jumps a place, springs to another size, or stands still as he is hit", () => {
  // A key that has all of them sit elsewhere had them there at once; whoever went home of a blow was back on his place first; the knees of the two sprang straight; and who hung from an end took a blow without a sign (12-24).
  const faults: string[] = [];
  let moments = 0, hits = 0;
  for (const { says: at, log, was } of fought()) {
    let before = was, h: Two = was.h, slid: ReadonlyMap<string, number> = new Map(), left: ReadonlyMap<string, Pose> = new Map(), two: readonly number[] | null = null;
    for (const [i, m] of log.entries()) {
      const { ev } = m;
      if (ev === null) { before = m.fight; h = m.fight.h; continue; }
      moments++;
      const moves = movesOf(l, before, h, m, gripOf, slid), says = `${at} ${i} ${ev.t}${"does" in ev ? ` ${ev.does}` : ""}`, now = new Map<string, Pose>();
      // How high the ends hang and how far the two give, in px.
      const bears = (t: number): readonly number[] => [...moves.h(t).map((x) => x * l.u), 60 * moves.knee(0, t), 60 * moves.knee(1, t)];
      bears(0).forEach((x, k) => { if (two !== null && Math.abs(x - two[k]!) > 14) faults.push(`${says}: ${["his end", "her end", "his knees", "her knees"][k]}`); });
      two = bears(m.ms);
      for (const b of [...m.fight.who, ...before.who.filter((x) => m.fight.who.every((y) => y.uid !== x.uid))].filter((x) => !isThing(x))) {
        const gone = ev.t === "go" && ev.uids.includes(b.uid), pose = meets(left.get(b.uid), gone ? goesHome(l, before, b, ev.uids.indexOf(b.uid), ev.last === true).pose : (t) => moves.body(b, t));
        const last = left.get(b.uid), first = pose(0), there = (p: Pose | undefined): p is Pose => p !== undefined && p.there > 0.5, far = (p: Pose, o: Pose): number => Math.hypot(p.x - o.x, p.y - p.up - o.y + o.up);
        if (there(last) && there(first) && (far(last, first) > 14 || Math.abs(last.sx - first.sx) > 0.1 || Math.abs(last.sy - first.sy) > 0.1)) faults.push(`${says}: ${b.id} is not where he was`);
        for (let t = FRAME, p = first; t <= m.ms; t += FRAME) { const q = pose(t); if (there(p) && there(q) && far(p, q) > FAST) faults.push(`${says}: ${b.id} jumps ${far(p, q).toFixed(0)} px`); p = q; }
        if ("lost" in ev && (ev.lost[b.uid] ?? 0) > 0) {
          hits++;
          const at = moves.falls.get(b.uid) ?? 0, was_ = pose(Math.max(0, at - FRAME)), gives = Array.from({ length: 12 }, (_, k) => pose(at + k * FRAME)).map((p) => far(p, was_) + Math.abs(p.turn - was_.turn) + 60 * (Math.abs(p.sx - was_.sx) + Math.abs(p.sy - was_.sy)));
          if (Math.max(...gives) < 8) faults.push(`${says}: ${b.id} stands still as he is hit`);
        }
        now.set(b.uid, pose(m.ms));
      }
      left = now, slid = moves.slipped, before = m.fight, h = lain(m.fight);
    }
  }
  expect([moments > 300, hits > 60]).toEqual([true, true]);
  expect(faults).toEqual([]);
});
