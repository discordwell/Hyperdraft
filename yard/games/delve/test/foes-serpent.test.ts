// The Lake Serpent (mechanics/course/foes/serpent.ts; 2026-12-22, the foes' round): each turn played as it was shown,
// with the design's own rows and numbers.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { COIL } from "../mechanics/course/foes/serpent.ts";
import { CRACKS, UNDERMINED } from "../content/statuses.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const STRIKE: FoePut = { key: "serpent", move: "Strike" };
const HARD = { hard: true } as const;
const taken = (t: ReturnType<typeof asShown>): number[] => t.hits.map(([, n]) => n);
const caps = (t: ReturnType<typeof asShown>) => t.signs.map((s) => [s.kind, "card" in s.on ? s.on.card : null, s.n]);
const health = (t: ReturnType<typeof asShown>): number => read(t.next, game).enc.enemies[0]!.hp;

const hp = (n: number) => ({ ...HARD, before: (es: EncSim) => void (es.enc.enemies[0]!.hp = n) });

describe("Lake Serpent", () => {
  it("each card takes it no further than the end of its coil, and one that ends on it leaves the next a whole one", () => {
    // A Temper of bluesilver lifts each past what a coil holds (2026-12-23: a stone one lifts a level alone).
    const row: Row = [{ stands: { kind: "temper", tier: 2 } }, "wall", { kind: "hammer", tier: 2 }, { kind: "pick", tier: 2 }, { kind: "chisel", tier: 2 }];
    const f = foeFight([STRIKE], row, HARD);
    const t = asShown(f);
    expect([taken(t), health(t)]).toEqual([[40, 40, 40], 120]);
    expect(caps(t)).toEqual([2, 3, 4].map((i) => ["cap", f.uids[i], 40]));
    expect(t.said[0]).toBe("Hammer+ takes 40 from Lake Serpent and no more. The coil ends there.");
  });

  it("has six coils, of 30 and of 40 on Hard", () => {
    for (const [hard, coil] of [[false, COIL[0]], [true, COIL[1]]] as const) expect(read(foeFight([STRIKE], [], { hard }).s, game).enc.enemies[0]!.hp).toBe(6 * coil);
  });

  it("a card's end is that of the coil it first struck in, however often it fires, and what comes after it finds the coil it left", () => {
    // 7 left in the coil: the Pick that fires twice takes them and no more, and the next Pick has a whole coil.
    const f = foeFight([STRIKE], ["swing", "pick", "pick"], hp(207));
    const t = asShown(f);
    expect([taken(t), health(t)]).toEqual([[5, 2, 5], 195]);
    expect(caps(t)).toEqual([["cap", f.uids[1], 7]]);
  });

  it("its Guard goes first and is no part of a coil, and a hit cut to nothing gives it nothing", () => {
    const t = asShown(foeFight([STRIKE], [{ kind: "pick", tier: 4 }], { ...HARD, before: (es) => Object.assign(es.enc.enemies[0]!, { hp: 205, block: 12 }) }));
    expect([taken(t), health(t)]).toEqual([[17], 200]);
  });

  it("Undermined makes a hit half as hard again and no coil deeper; Cracks run through every coil", () => {
    const t = asShown(
      foeFight([STRIKE], [{ kind: "pick", tier: 4 }], {
        ...HARD,
        before: (es) => {
          const unit = { unit: "enemy" as const, uid: es.enc.enemies[0]!.uid };
          es.enc.enemies[0]!.hp = 203;
          changeStacks(es, unit, UNDERMINED, 2);
          changeStacks(es, unit, CRACKS, 60);
        },
      }),
    );
    expect([taken(t), health(t)]).toEqual([[3], 140]);
  });
});
