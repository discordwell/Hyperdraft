// The Crawler's question (2026-12-22, the foes' round): what is under it reaches it, and it crawls nearer each turn.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { ACT_TWO_CASES } from "../content/act2/fights.ts";
import { saysOf } from "../mechanics/course/foes/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { CourseState } from "../mechanics/types.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, stateOfFoe } from "./helpers/foe-fight.ts";

const CRAWLER: FoePut = { key: "crawler" };
const WATCH: FoePut = { key: "watch" };
/** The blocks the foes are over or light, from 1, in the line's order. */
const over = (...on: (number | null)[]) => (es: EncSim, c: CourseState): void => es.enc.enemies.forEach((e, i) => void (on[i] != null && (c.foes![e.uid]!.at = on[i]! - 1)));
const turn = (row: Row, foes: readonly FoePut[] = [CRAWLER], opts: Parameters<typeof foeFight>[2] = {}) => {
  const f = foeFight(foes, row, { hard: true, lit: true, ...opts });
  const t = asShown(f);
  return { hits: t.hits.map(([foe, n]) => [f.foes.indexOf(foe), n]), lost: t.lost, comes: t.signs.flatMap((s) => (s.kind === "comes" && "block" in s.on ? [s.on.block + 1] : [])), next: t.next, foes: f.foes, said: t.said };
};
const at = (t: { readonly next: Parameters<typeof stateOfFoe>[0]; readonly foes: readonly number[] }) => t.foes.map((uid) => (stateOfFoe(t.next, uid)?.at ?? -1) + 1);

describe("what reaches the Crawler", () => {
  it("is the card or the thing under it, whichever end of the line it strikes, and no other", () => {
    expect(turn([null, null, null, "pick"]).hits).toEqual([[0, 5]]);
    expect(turn([null, null, null, "chisel"]).hits).toEqual([[0, 5]]);
    expect(turn(["pick", null, "chisel", null]).hits).toEqual([]);
    // In front of it in the line or behind it: the card under it strikes it, the others the foe that stands.
    for (const foes of [[WATCH, CRAWLER], [CRAWLER, WATCH]]) {
      const [w, c] = [foes.indexOf(WATCH), foes.indexOf(CRAWLER)];
      expect(turn(["pick", null, "chisel", "pick"], foes, { before: over(...foes.map((f) => (f === WATCH ? 2 : 4))) }).hits).toEqual([[w, 5], [w, 5], [c, 8]]);
    }
  });

  it("is a wide card with any of its blocks, and a hit on every foe from anywhere", () => {
    expect(turn(["pick", null, "crowbar", null]).hits).toEqual([[0, 15]]);
    expect(turn(["sledge"], [CRAWLER, WATCH]).hits.map(([i]) => i)).toEqual([0, 1]);
    // Cast the Light sends the next card's hit to every foe.
    expect(turn(["cast", "pick"], [CRAWLER, WATCH]).hits.map(([i]) => i)).toEqual([0, 1]);
  });

  it("has a wide card's hits both, where two hang over it: the front one and the farthest", () => {
    const two = { before: over(4, 3) };
    expect(turn([null, null, "crowbar"], [CRAWLER, CRAWLER, WATCH], two).hits).toEqual([[0, 15]]);
  });

  it("lets the rest of a card go to the line once it has fallen, a second fire and what passes it too", () => {
    const low = [{ ...CRAWLER, hp: 5 }, WATCH];
    expect(turn([null, null, null, "hammer"], low).hits).toEqual([[0, 5], [1, 5]]);
    expect(turn([null, null, "swing", "pick"], low).hits).toEqual([[0, 5], [1, 5]]);
    expect(turn([null, null, null, "crowbar"], low).hits).toEqual([[0, 15], [1, 20]]);
  });

  it("is not a card that digs on the face, nor one fired from the hand", () => {
    expect(turn([null, null, null, null, { kind: "pick", tier: 4 }], [CRAWLER], { before: over(5) }).hits).toEqual([]);
    expect(turn([null, null, null, "noon"], [CRAWLER, WATCH]).hits.every(([i]) => i === 1)).toBe(true);
  });

  it("is reached by the edges Edge on Edge fires from the hand where the last block of their row is under it", () => {
    const laid = (row: Row) => {
      const f = foeFight([CRAWLER, WATCH], [...row, "hammer"], { hard: true, lit: true, len: 6 });
      return asShown(f, f.payload.split(",").slice(0, -1).join(",")).hits.slice(-2).map(([foe]) => f.foes.indexOf(foe));
    };
    expect(laid([null, null, "edgeonedge", "pick"])).toEqual([0, 0]);
    expect(laid(["edgeonedge", "pick", null, null])).toEqual([1, 1]);
  });

  it("has a status meant for the front foe from under it alone", () => {
    const cracks = (t: ReturnType<typeof turn>) => read(t.next).enc.enemies.map((e) => (e.statuses as Record<string, number>)["cracks"] ?? 0);
    expect(cracks(turn([null, null, null, "wedge"], [CRAWLER, WATCH])).map((n) => n > 0)).toEqual([true, false]);
    expect(cracks(turn(["wedge"], [CRAWLER, WATCH])).map((n) => n > 0)).toEqual([false, true]);
  });

  it("is not a Buttress elsewhere when it bites the wall, and is the one under it", () => {
    const wall = { stands: { kind: "wall", tier: 4, health: 60 } } as const;
    const buttress = { stands: { kind: "buttress", tier: 1 } } as const;
    expect(turn([buttress, wall]).hits).toEqual([]);
    expect(turn([null, null, null, buttress, wall]).hits.map(([i]) => i)).toEqual([0]);
  });
});

describe("where the Crawler hangs", () => {
  it("is block 4 for the fight's first and block 2 for its second, the last block where the fight says so, and the page is told the next", () => {
    const opens = (caseId: string) => {
      const v = observe(game, encounterState(game, { caseId: caseId as never, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1)).screen;
      const c = (v.view === "encounter" ? v.mech!["course"] : null) as unknown as CourseView;
      return c.foes.filter((f) => f.ask === "crawler").map((f) => [f.at! + 1, f.next! + 1, f.hangs, f.front]);
    };
    // The second sits out their first turn (content `late`), so it hangs where it is the turn after.
    expect(opens(fightId(10))).toEqual([[4, 3, true, false], [2, 2, true, false]]);
    expect(opens("delve_a2_lamp")).toEqual([[5, 4, true, false]]);
    expect(opens("delve_a2_iron")).toEqual([[5, 4, true, false]]);
    expect(ACT_TWO_CASES.find((c) => c.id === "delve_a2_iron")!.enemies.map((e) => e.enemy)).toEqual(["delve_eel", "delve_crawler"]);
  });

  it("comes one block nearer after its move, and stays where it is when it has lost it", () => {
    const t = turn(["brace"]);
    expect([t.comes, at(t), t.said.at(-1)]).toEqual([[3], [3], "Crawler comes to block 3."]);
    const still = turn(["brace"], [{ ...CRAWLER, stilled: true }]);
    expect([still.comes, at(still), still.lost]).toEqual([[], [4], 0]);
  });

  it("over block 1 it Drops in place of its move and goes back over the last block, and its order goes on after", () => {
    const on = turn([null], [{ ...CRAWLER, move: "Skitter" }], { before: over(2) });
    expect([on.lost, at(on)]).toEqual([21, [1]]);
    const shows = (s: typeof on.next) => game.content.enemies["delve_crawler" as never]!.pattern.actions.find((a: { readonly id: string }) => a.id === read(s).enc.enemies[0]!.intent!.action)!.name;
    expect(shows(on.next)).toBe("Drop");
    const drops = foeFight([{ ...CRAWLER, move: "Drop" }], [null], { hard: true, lit: true, before: over(1) });
    const t = asShown(drops);
    expect([t.lost, stateOfFoe(t.next, drops.foes[0]!)!.at]).toEqual([25, 4]);
    expect(["Bite", "Skitter"]).toContain(shows(t.next));
  });

  it("never the block of another: the second takes the next one nearer to her", () => {
    const two = [CRAWLER, CRAWLER];
    expect(at(turn(["brace"], two))).toEqual([3, 1]);
    expect(at(turn(["brace"], [{ ...CRAWLER, stilled: true }, CRAWLER], { before: over(4, 5) }))).toEqual([4, 3]);
  });

  it("has the design's numbers and words", () => {
    const skitter = (hard: boolean) => turn([null], [{ ...CRAWLER, move: "Skitter" }], { hard }).lost;
    expect([turn([null], [CRAWLER], { hard: false }).lost, turn([null]).lost, skitter(false), skitter(true)]).toEqual([10, 16, 15, 21]);
    expect([game.content.enemies["delve_crawler" as never]!.hp, game.content.enemies["delve_crawler" as never]!.hardBaseHp]).toEqual([33, 65]);
    expect([false, true].map((hard) => saysOf("delve_crawler", hard))).toEqual(["", " Felled from under it, it drops on you for 5."].map((more) => `Only a card under it reaches it, or one that hits every foe. It crawls nearer each turn.${more}`));
  });
});

// 2026-12-22: on Hard most Crawlers fell in the Work they came in, and a fight with one cost the strongest player nothing.
describe("the Crawler as it falls, on Hard", () => {
  const low = { ...CRAWLER, hp: 5 };
  const drops = (row: Row, foes: readonly FoePut[] = [low], opts: Parameters<typeof turn>[2] = {}) => {
    const f = foeFight(foes, row, { hard: true, lit: true, ...opts });
    const t = asShown(f);
    return [t.signs.flatMap((s) => (s.kind === "drops" ? [[f.foes.indexOf(s.foe), s.n]] : [])), t.lost];
  };

  it("drops on her for 5 past walls when what lay under it felled it, and Guard laid further left meets it", () => {
    expect(drops([null, null, null, "pick"])).toEqual([[[0, 5]], 5]);
    expect(drops([{ stands: { kind: "wall", tier: 4, health: 60 } }, null, null, "pick"])).toEqual([[[0, 5]], 5]);
    // One plain Brace is all of it, as asked on 2026-12-22: "fully met by Guard laid in the same row".
    expect(drops(["brace", null, null, "pick"])).toEqual([[[0, 5]], 0]);
    expect(drops([null, null, null, "pick"], [low], { hard: false })).toEqual([[], 0]);
  });

  it("drops on nobody when a hit on every foe felled it from elsewhere, or with its move lost", () => {
    expect(drops(["cast", { kind: "pick", tier: 4 }])).toEqual([[], 0]);
    expect(drops([null, null, null, "pick"], [{ ...low, stilled: true }])).toEqual([[], 0]);
  });

  it("each drops where two fall to one wide card", () => {
    expect(drops([null, null, "sledge"], [low, low], { before: over(4, 3) })).toEqual([[[0, 5], [1, 5]], 10]);
  });
});
