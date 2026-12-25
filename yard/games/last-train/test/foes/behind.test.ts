// A foe with more of its kind behind it (mechanics/types.ts `FoeData.behind`, mechanics/train/foe-words/behind.ts): as one
// falls the next comes in at once, where it stood, whole, with the move that one was to make. Every end of a turn and every
// card here is held to what the page said before it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { drag, hit, onCar } from "../../content/foes/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";
import { waiting } from "../../mechanics/train/foe-words/behind.ts";
import { asNow, foeTraitsSay } from "../../mechanics/train/foe-words/table.ts";
import { ctxOf } from "../../mechanics/train/port.ts";
import type { TrainCtx } from "../../mechanics/types.ts";
import type { Scene } from "../helpers/scene.ts";
import { foe, hits, idle, scene } from "../helpers/scene.ts";
import { read, trainIn } from "../helpers/train-fixture.ts";

/** What a coupled Headbutt deals each time it activates, and one played. */
const BUTT = 200 - scene({ cars: ["headbutt"], foes: [hits(0)] }).end().foes[0]!;
const PLAYED = ((s: Scene) => s.foes[0]! - s.play("headbutt").foes[0]!)(scene({ hand: ["headbutt"], foes: [idle()] }));
const [BITE, NEXT] = [7, 11];

/** One of `hp` health with so many behind it, that bites for `BITE` and then for `NEXT`. */
const first = (hp: number, behind: number, moves: Parameters<typeof foe>[0] = [[hit(BITE)], [hit(NEXT)]]): FoeRow => foe(moves, hp, { behind });
/** The health of all on the board, in its order; none once the fight is over. */
const board = (s: Scene): readonly number[] => (s.s.screen.screen === "encounter" ? s.s.screen.enc.enemies.map((e) => e.hp) : []);
const ctx = (s: Scene): TrainCtx => ctxOf(read(s.s, s.game), trainIn(s.s, s.game));
/** How many wait still, behind the first foe of the scene. */
const waits = (s: Scene): number => waiting(ctx(s), ctx(s).foe("own_0"));
const lost = (from: Scene, to: Scene): number => from.health - to.health;

describe("a foe with more of its kind behind it", () => {
  it("has the next one in its place as it falls, whole, and biting with the others that turn and the next", () => {
    const s = scene({ hand: ["headbutt"], foes: [first(PLAYED, 2), idle(900)] });
    const after = s.play("headbutt");
    expect([board(s), waits(s), board(after), waits(after)]).toEqual([[PLAYED, 900], 2, [PLAYED, 900], 1]);
    const [one, two] = [after.end(), after.end().end()];
    expect([lost(after, one), lost(one, two)]).toEqual([BITE, NEXT]);
  });

  it("goes on being hit by the pass that felled the one before it, on every notch of the lever", () => {
    // Three Headbutts, each felling one: as the pass goes by, the train hits whoever has come in.
    const three = { cars: ["headbutt", "headbutt", "headbutt"] as const, foes: [first(BUTT, 20), idle(900)] };
    // The pass that opens the next turn, twice for a train alight from Wide open, and the ones the lever adds.
    for (const [lever, passes] of [["end", 1], ["highball", 2], ["wide", 4]] as const) {
      const s = scene(three);
      const end = s.end({ lever });
      expect([waits(end), board(end), lost(s, end)], lever).toEqual([20 - 3 * passes, [BUTT, 900], BITE]);
      // The page has each that came in, those the pass went on to fell among them.
      expect(end.said!.arrives.map((x) => x.hp), lever).toEqual([...Array<number>(3 * passes - 1).fill(0), BUTT]);
    }
  });

  it("says of each that comes in how it goes too: the health the last one is left, and whose place it has", () => {
    const two = scene({ cars: ["headbutt", "headbutt"], foes: [first(BUTT + 1, 5), idle(900)] });
    const { said } = two.end();
    const he = Object.keys(said!.foes).map(Number)[0]!;
    // The first Headbutt leaves the one that stands 1, the second fells it; the Highball's own pass goes on with the next.
    expect(said!.arrives.map((x) => [x.hp, x.falls, x.inPlaceOf])).toEqual([[BUTT + 1, null, he]]);
    const pull = two.end({ lever: "highball" }).said!;
    expect([pull.foes[String(he)]!.falls, pull.arrives.map((x) => [x.hp, x.falls, x.inPlaceOf])]).toEqual(["before", [[0, "after", he], [BUTT + 1, null, he]]]);
  });

  it("never lands a hit that reaches every foe on the one it brings in", () => {
    const s = scene({ cars: ["scalding_jet"], heat: 9, foes: [first(3, 1), idle(900)] });
    const end = s.end();
    expect([board(end)[0], waits(end)]).toEqual([3, 0]);
  });

  it("is over when the last of them has fallen: the one that falls with nobody behind it leaves its place empty", () => {
    const [one, two] = [["headbutt"], ["headbutt", "headbutt"]].map((cars) => scene({ cars: cars as ["headbutt"], foes: [first(BUTT, 1)] }).end()) as [Scene, Scene];
    expect([one.said!.won, board(one), two.said!.won]).toEqual([false, [BUTT], true]);
    const beside = scene({ cars: ["headbutt", "headbutt"], foes: [first(BUTT, 1), idle(900)] }).end();
    expect([beside.said!.won, board(beside)]).toEqual([false, [900]]);
  });

  it("felled in the foes' own turn has its place taken, and that one's first move is the next turn's", () => {
    // The first hits the Powder Car, which goes off among them all before the second has bitten.
    const s = scene({ cars: ["powder_car"], foes: [foe([[onCar(30, "car:rear")], [drag(0)]], 900), first(5, 1)] });
    const end = s.end();
    expect([end.said!.acts.length, board(end)[1], waiting(ctx(end), ctx(end).foe("own_1"))]).toEqual([1, 5, 0]);
    expect(lost(end, end.end())).toBe(NEXT);
  });

  it("wears how many wait, and nothing once none does", () => {
    const says = (x: Scene): string => {
      const { uid, key } = ctx(x).port.foes()[0]!;
      return foeTraitsSay(asNow(ctx(x), key, uid)!, String).join(" ");
    };
    const [two, one] = [2, 1].map((behind) => scene({ hand: ["headbutt"], foes: [first(PLAYED, behind), idle(900)] })) as [Scene, Scene];
    expect([says(two).includes("2 more wait."), says(two.play("headbutt")).includes("1 more waits."), says(one.play("headbutt"))]).toEqual([true, true, ""]);
  });
});
