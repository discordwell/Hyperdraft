// What a foe's sign says is what its blow lands for (2026-12-24). The King's Miner's pick has a most: with his Rise past it
// the pick struck for nothing while his sign said the Rise, and a Hard Hat took off his sign what it left on his blow. The
// Lamp-eater puts out the light by which that hat was counted, and a foe that has struck in her Work was read again once
// she had blinded it. So every move of every foe, on Regular and on Hard, at no Rise and at one past any most, with each
// keepsake that makes a foe's hit smaller and with all of them: before nothing, before a row that lights it and hits it,
// and before one that blinds it at its last block.

import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { changeStacks, observe, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { COURSE } from "../mechanics/types.ts";
import { flat, work } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
import { foeFight, headOf, shown } from "./helpers/foe-fight.ts";

const SMALLER = (["hardhat", "apron", "pocketmirror"] as const).map((k) => relicId(keepsakeId(k)));
const HELD: readonly (readonly RelicId[])[] = [[], ...SMALLER.map((k) => [k]), SMALLER];
const BEFORE: readonly (readonly [string, Row])[] = [
  ["nothing laid", []],
  ["a row that lights it and hits it", [{ stands: "lamp" }, "pick"]],
  ["a row that blinds it at its last block", [{ stands: "lamp" }, null, null, null, { stands: "wall" }, "penin"]],
];
/** Every move of every foe; one that comes up out of the ground is under it. */
const MOVES = Object.values(game.content.enemies).flatMap(({ id, pattern }) => pattern.actions.map(({ name }) => ({ id, name, under: name === "Break Ground" })));
/** What the page is given of the course. */
const viewOf = (s: GameState): CourseView => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o.mech![COURSE] as unknown as CourseView;
};

describe("a foe's sign and its blow are one number", () => {
  it.each(BEFORE)("before %s, whatever its Rise and whatever she holds", (_, row) => {
    const apart: string[] = [];
    for (const { id, name, under } of MOVES)
      for (const hard of [false, true])
        for (const rise of [0, 255])
          for (const held of HELD) {
            const f = foeFight([{ key: id.replace(/^delve_/, ""), move: name }], row, {
              hard, len: 6,
              before: (es, c) => {
                es.run.hp = es.run.maxHp = 1e6;
                es.run.relics.push(...held);
                const e = es.enc.enemies[0]!;
                e.hp = e.maxHp = 5000;
                if (rise > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, rise);
                if (under) Object.assign(c.foes![e.uid]!, { under, at: 1 });
              },
            });
            const head = (headOf(f)?.parts ?? []).flatMap((p) => (p.part === "hit" && p.hits > 0 ? [p.perHit] : []));
            // A snap is no move and has a number of its own (rule course.snaps).
            const said = new Set([...head, ...shown(f).signs.map((s) => s.n), ...viewOf(f.s).foes.map((e) => e.snaps)]);
            const lands = flat(work(f.s, f.payload, game).events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
            if (lands.some((n) => !said.has(n)) || head.some((n) => n > 0 && !lands.includes(n))) apart.push(`${id} ${name}, ${hard ? "hard" : "regular"}, Rise ${rise}, with ${held.join(" ") || "nothing"}: says ${head}, lands ${lands}`);
          }
    expect(apart).toEqual([]);
  });
});
