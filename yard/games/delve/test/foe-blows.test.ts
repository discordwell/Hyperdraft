// What a foe's sign says is what its blow lands for (2026-12-24). The King's Miner's pick has a most: with his Rise past it
// the pick struck for nothing while his sign said the Rise, and a Hard Hat took off his sign what it left on his blow. So
// every move of every foe, on Regular and on Hard, at no Rise and at one past any most: with the keepsakes that make a
// foe's hit smaller, and before a row that lights it and hits it.

import { describe, expect, it } from "vitest";
import { changeStacks, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { COURSE } from "../mechanics/types.ts";
import { flat, work } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
import { foeFight, headOf, shown } from "./helpers/foe-fight.ts";

const SMALLER = (["hardhat", "apron", "pocketmirror"] as const).map((k) => relicId(keepsakeId(k)));
type Has = { readonly rise: number; readonly held: typeof SMALLER };
const BEFORE: readonly (readonly [string, Row, readonly Has[]])[] = [
  ["nothing laid, with keepsakes and without", [], [{ rise: 0, held: SMALLER }, { rise: 255, held: [] }, { rise: 255, held: SMALLER }]],
  ["a row that lights it and hits it", [{ stands: "lamp" }, "pick"], [{ rise: 0, held: [] }, { rise: 255, held: [] }]],
];

describe("a foe's sign and its blow are one number", () => {
  it.each(BEFORE)("before %s, whatever its Rise", (_, row, has) => {
    const apart: string[] = [];
    for (const { id, pattern, mech } of Object.values(game.content.enemies))
      for (const { name } of pattern.actions)
        for (const hard of [false, true])
          for (const { rise, held } of has) {
            const f = foeFight([{ key: id.replace(/^delve_/, ""), move: name }], row, {
              hard, len: 6,
              before: (es) => {
                es.run.hp = es.run.maxHp = 1e6;
                es.run.relics.push(...held);
                const e = es.enc.enemies[0]!;
                e.hp = e.maxHp = 5000;
                if (rise > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, rise);
              },
            });
            const head = (headOf(f)?.parts ?? []).flatMap((p) => (p.part === "hit" && p.hits > 0 ? [p.perHit] : []));
            // A snap is no move and has a mark of its own (rule course.snaps).
            const said = new Set([...head, ...shown(f).signs.map((s) => s.n), (mech?.[COURSE] as { readonly snaps?: number } | undefined)?.snaps]);
            const lands = flat(work(f.s, f.payload, game).events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
            if (lands.some((n) => !said.has(n)) || head.some((n) => n > 0 && !lands.includes(n))) apart.push(`${id} ${name}, ${hard ? "hard" : "regular"}, Rise ${rise}, ${held.length} keepsakes: says ${head}, lands ${lands}`);
          }
    expect(apart).toEqual([]);
  });
});
