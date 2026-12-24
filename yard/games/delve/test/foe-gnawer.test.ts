// The Root Gnawer's question (2026-12-22, the foes' round): what has stood longest on the course comes down each turn.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { NOISE } from "../mechanics/types.ts";
import { courseIn, edit, read, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn } from "./helpers/foe-fight.ts";

const GNAWER: FoePut = { key: "gnawer", hp: 200, full: 200 };
/** A turn: the place in the row of each thing brought down and by which Gnawer, what she lost, and the moves over their heads. */
const turnOf = (f: FoeFight) => {
  const heads = f.foes.map((uid) => headOf(f, uid)?.name);
  const t = asShown(f);
  return { ...t, f, heads, down: t.signs.map((s) => [f.foes.indexOf(s.foe), "card" in s.on ? f.uids.indexOf(s.on.card as never) : null]) };
};
const turn = (row: Row, foes: readonly FoePut[] = [GNAWER], opts: Parameters<typeof foeFight>[2] = {}) => turnOf(foeFight(foes, row, { meadow: true, ...opts }));
const standing = (t: ReturnType<typeof turn>) => courseIn(t.next, game).built.map((b) => t.f.uids.indexOf(b.uid as never));

describe("the Root Gnawer", () => {
  it("brings down the thing further left of two set in one Work, and does not bite", () => {
    const t = turn(["brace", "wall", "cairn"]);
    expect([t.down, standing(t), t.lost, t.heads]).toEqual([[[0, 1]], [2], 0, ["Bring Down"]]);
    expect(read(t.next, game).enc.piles.discard.concat(read(t.next, game).enc.piles.hand.map((h) => h.uid))).toContain(t.f.uids[1]);
  });

  it("does nothing when what it was after lies flat by its turn", () => {
    // The Heave of the Great Digger in front lays the Turf Wall flat.
    const t = turn([null, { stands: { kind: "turf", health: 1 } }], [{ key: "delver", hp: 200, full: 200 }, GNAWER]);
    expect([t.heads[1], t.signs.map((s) => s.kind), standing(t)]).toEqual(["Bring Down", ["cracks"], [1]]);
  });

  it("bites for 7 with nothing there, a thing beside the course being nothing", () => {
    const bare = turn(["pick"]);
    expect([bare.down, bare.lost, bare.heads]).toEqual([[], 7, ["Gnaw"]]);
    const lamp = turn(["lamp"], [{ ...GNAWER, key: "gnawer" }]);
    expect([lamp.down, lamp.heads]).toEqual([[], ["Gnaw"]]);
  });

  it("brings down the oldest, wherever it stands", () => {
    const first = foeFight([{ ...GNAWER, stilled: true }], ["brace", "brace", "cairn"], { meadow: true });
    const one = asShown(first);
    const f = nextTurn(first, one.next, ["wall", null]);
    const t = turnOf(f);
    expect(t.down).toEqual([[0, -1]]);
    expect(courseIn(t.next, game).built.map((b) => b.at)).toEqual([0]);
  });

  it("two bring down the two oldest, and with one thing between them the second bites", () => {
    const two = turn(["wall", "cairn", "cairn"], [GNAWER, GNAWER]);
    expect([two.down, standing(two), two.lost]).toEqual([[[0, 0], [1, 1]], [2], 0]);
    const one = turn(["wall"], [GNAWER, GNAWER]);
    expect([one.down, one.lost, one.heads]).toEqual([[[0, 0]], 7, ["Bring Down", "Gnaw"]]);
  });

  it("leaves everything standing when it has lost its move, and the next one takes the oldest", () => {
    const t = turn(["wall", "cairn"], [{ ...GNAWER, stilled: true }, GNAWER]);
    expect([t.down, standing(t)]).toEqual([[[1, 0]], [1]]);
  });

  it("a thing of a fight saved before the order was kept is the oldest", () => {
    const t = turn([{ stands: "wall" }, { stands: "cairn" }], [GNAWER]);
    expect(t.down).toEqual([[0, 0]]);
  });

  // Test for the class: pool/draws-in.test.ts. What is shown before Work is held to what happens (`asShown`).
  it("brings its thing down and bites as well once the dark has drawn in, and only then", () => {
    const drawn = (still: number) => turn(["wall", "cairn"], [GNAWER], { before: (es) => { (es.enc.mech![NOISE] as { still?: number }).still = still; } });
    const [before, after] = [drawn(5), drawn(6)];
    expect([before.down, before.lost, before.heads]).toEqual([[[0, 0]], 0, ["Bring Down"]]);
    expect([after.down, after.lost, after.heads, standing(after)]).toEqual([[[0, 0]], 7, ["Bring Down and Bite"], [1]]);
    // A second wall is still up as it bites, and meets the bite.
    const walls = turn(["wall", "wall"], [GNAWER], { before: (es) => { (es.enc.mech![NOISE] as { still?: number }).still = 6; } });
    expect([walls.down, walls.lost]).toEqual([[[0, 0]], 0]);
  });

  it("comes up in An Old Tunnel once the Work that split the rock is done: nothing in the row strikes it, and it sits that turn out", () => {
    const cards = ["pick", "chisel", "chisel"] as const;
    const s0 = encounterState(game, { caseId: fightId(2), difficulty: "hard", soured: false, deck: Array.from({ length: 9 }, (_, i) => ({ card: kindId(cards[i % 3]!), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 1);
    const uids = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
    const s = edit(
      s0,
      (es) => {
        es.enc.enemies[0]!.hp = 1;
        es.enc.piles.hand = uids.slice(0, 3).map((uid) => ({ uid, paired: false }));
        es.enc.piles.unseen = uids.slice(3);
      },
      game,
    );
    // The first card sticks in the rock, the second fells it, and the third has nobody to strike.
    const { state } = work(s, uids.slice(0, 3).map((uid, i) => `${uid}@${i}`).join(","), game);
    const { enemies, turn: now, outcome } = read(state, game).enc;
    expect([enemies.map((e) => [e.enemy, e.hp]), now, outcome, state.run.hp]).toEqual([[["delve_gnawer", 16]], 2, null, 70]);
  });

  // As asked, 2026-12-23: "the Root Gnawer comes on turn 3 and stands beside the stone." On Hard, as asked on 2026-12-24, it is there on turn
  // two and does nothing in it.
  it.each([["regular", 1], ["hard", 2]] as const)("comes up in An Old Tunnel while the rock still stands, on %s with %i in the room on turn two, and pulls down her wall on turn three, once the rock has struck", (difficulty, two) => {
    const deck = Array.from({ length: 9 }, () => ({ card: kindId("wall"), upgraded: true, tier: 1 }));
    let s = encounterState(game, { caseId: fightId(2), difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    const line = () => read(s, game).enc.enemies.map((e) => String(e.enemy));
    const go = (row: string) => void (s = work(s, row, game).state);
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone"], 1]);
    go("");
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone", "delve_gnawer"].slice(0, two), 2]);
    const early = read(s, game).enc.piles.hand[0]!.uid;
    go(`${early}@0`);
    expect(courseIn(s, game).built.map((b) => b.uid), "it does nothing on turn two").toContain(early);
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone", "delve_gnawer"], 3]);
    expect(read(s, game).enc.enemies[1]!.intent?.hesitate).toBe(false);
    go("");
    expect(courseIn(s, game).built.map((b) => b.uid)).not.toContain(early);
  });

  it("says so", () => {
    expect(turn(["wall"]).said).toEqual(["Root Gnawer brings down Drystone Wall."]);
    expect(saysOf("delve_gnawer", false)).toBe("It brings down what has stood longest on your blocks; with nothing there, it bites you.");
    expect(ruleOf("delve_gnawer")).toHaveLength(5);
  });
});
