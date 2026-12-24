// Places where a card's words and what it did disagreed, found by playing a player's questions through the rules
// (2026-12-24). For each the ruling was that the rule follows the words.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { plainPay } from "../mechanics/course/forge.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseState } from "../mechanics/types.ts";
import { STOPS } from "../wiki/run.ts";
import { courseIn, read } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "./helpers/foe-fight.ts";

const seamOf = (ore: number) => (_es: EncSim, c: CourseState): void => void (c.seam = { ...c.seam, metal: 0, ore, start: ore });
const holding = (key: CourseKeepsake) => (es: EncSim): void => void es.run.relics.push(keepsakeId(key) as never);
type Next = Parameters<typeof courseIn>[0];
const stands = (s: Next): readonly (readonly [string, number, number])[] => courseIn(s, game).built.filter((b) => b.at >= 0).map((b) => [String(b.card).replace("delve_", ""), b.at, b.health] as const);

describe("a card that digs from any block breaks a foe's stone and activates", () => {
  const onStone = (row: Row, at: number) => {
    const f = foeFight([{ key: "hod" }], row, { before: (es, c) => { seamOf(6)(es, c); c.stones = { [at]: es.enc.enemies[0]!.uid as number }; } });
    return { f, turn: asShown(f) };
  };
  it("Strip the Seam laid on one empties the seam, and Digging Cairn laid on one digs and stands", () => {
    const strip = onStone([null, null, "gad"], 3), cairn = onStone(["claimcairn"], 0);
    const seam = (s: Next): number => courseIn(s, game).seam.ore;
    expect([seam(strip.turn.next), courseIn(strip.turn.next, game).dug]).toEqual([0, 6]);
    expect([seam(cairn.turn.next) < 6, stands(cairn.turn.next).map(([k, at]) => [k, at])]).toEqual([true, [["claimcairn", 0]]]);
    // The stone breaks, and the card is not said to be stopped by it.
    for (const { turn } of [strip, cairn]) expect(turn.signs.filter((s) => s.kind === "breaks").map((s) => Object.keys(s.on)[0])).toEqual(["block"]);
  });
  it("one that does not dig is spent on it as before", () => {
    const { turn, f } = onStone(["swing"], 0);
    expect(turn.signs.filter((s) => s.kind === "breaks").map((s) => s.on)).toEqual([{ block: 0 }, { card: f.uids[0] }]);
    expect(turn.hits).toEqual([]);
  });
});

describe("Mother Lode has your cards count each ore you dig twice", () => {
  const dug = (row: Row) => asShown(foeFight([{ key: "hod" }], row, { before: seamOf(9) })).next;
  it("the Dirt Heap stands with twice the health", () => {
    const heap = (s: Next): number => stands(s).find(([k]) => k === "tailings")![2];
    const alone = dug([null, "tailings", null, null, "pick"]), beside = dug(["motherlode", "tailings", null, null, "pick"]);
    expect(courseIn(beside, game).dug).toBe(courseIn(alone, game).dug);
    expect([heap(alone) > 0, heap(beside)]).toEqual([true, 2 * heap(alone)]);
  });
});

describe("with Cairn Mortar a wall is a Cairn for Landslide too", () => {
  it("which hits every foe for it and throws it down, and does neither without", () => {
    const slid = (dovetail: boolean) => {
      const turn = asShown(foeFight([{ key: "hod" }, { key: "hod" }], ["wall", "landslide"], { before: dovetail ? holding("dovetail") : () => undefined }));
      return [turn.hits.map(([foe]) => foe).length, stands(turn.next).length];
    };
    expect([slid(false), slid(true)]).toEqual([[0, 1], [2, 0]]);
  });
});

describe("Brittle Ground has each hit to its right add Cracks", () => {
  const cracksAfter = (row: Row): number => {
    const f = foeFight([{ key: "hod", hp: 400, full: 400 }], row, { before: (es) => void (es.enc.enemies[0]!.statuses[CRACKS] = 5) });
    let s = f.s;
    // He strikes the wall in one of his first moves.
    for (let i = 0; i < 6; i++) {
      const turn = asShown(i === 0 ? f : nextTurn(f, s, []));
      s = turn.next;
      if (turn.hits.length > 0) return read(s, game).enc.enemies[0]!.statuses[CRACKS] ?? 0;
    }
    throw new Error("no Bounce Back hit him");
  };
  it("the one a Bounce Back gives back as well, and one to its left not", () => {
    const wall = { stands: { kind: "wall", health: 900 } } as const, back = { stands: "buttress" } as const, brittle = { stands: "brittle" } as const;
    const none = cracksAfter([null, back, wall]);
    expect([cracksAfter([brittle, back, wall]) > none, cracksAfter([back, brittle, wall])]).toEqual([true, none]);
  });
});

describe("with Mossy Cairn a Cairn on the last block digs each turn", () => {
  it("one laid there too, which stands", () => {
    const f = foeFight([{ key: "hod" }], [null, null, null, null, "cairn"], { before: (es, c) => { seamOf(9)(es, c); holding("mossy")(es); } });
    const first = asShown(f), second = asShown(nextTurn(f, first.next, [])), dug = courseIn(first.next, game).dug;
    expect([dug > 0, stands(first.next).map(([k, at]) => [k, at]), courseIn(second.next, game).dug]).toEqual([true, [["cairn", 4]], 2 * dug]);
  });
});

describe("Crust of Bread heals and hits for all she lost last turn", () => {
  it("a snap in her own Work among it, and nothing of the turn before", () => {
    const f = foeFight([{ key: "wolf", hp: 300, full: 300 }], ["pick"], { meadow: true });
    const first = asShown(f);
    const lost = f.s.run.hp - read(first.next, game).run.hp;
    expect([first.lost > 0, courseIn(first.next, game).lost]).toEqual([true, lost]);
    const quiet = asShown(nextTurn(f, first.next, []));
    expect(courseIn(quiet.next, game).lost ?? 0).toBe(read(first.next, game).run.hp - read(quiet.next, game).run.hp);
    const eaten = asShown(nextTurn(f, first.next, ["crust"]));
    expect(eaten.hits.map(([, n]) => n)).toEqual([lost]);
  });
});

describe("Keld's Mark says that the place matters on the turn it is laid", () => {
  it("a tool to its right gives all tools a level, one to its left none", () => {
    const edges = (row: Row): number => courseIn(asShown(foeFight([{ key: "hod" }], row)).next, game).edgeUp ?? 0;
    expect([edges(["pick", "mark"]), edges(["mark", "pick"])]).toEqual([0, 1]);
  });
});

describe("the wiki's map stop Fight", () => {
  it("says which Fights pay ore beyond what is dug: not those of the first and the fourth row", () => {
    const map = game.content.map!, through = map.spacing!.through as Readonly<Record<number, string>>;
    const onRow = (row: number): readonly string[] => {
      const does = map.kinds[through[row]! as keyof typeof map.kinds]!.does;
      return does.does === "fight" ? (does.cases ?? []).map(String) : [];
    };
    const passed = [...onRow(0), ...onRow(3)];
    const plain = Object.values(game.content.cases).filter((c) => c.tier === "normal").map((c) => String(c.id));
    expect(passed.length).toBeGreaterThan(0);
    expect(plain.filter((id) => plainPay(game, id) === null).sort()).toEqual([...passed].sort());
    expect(STOPS.find((s) => s.id === "fight")!.line).toBe("It holds a fight. Won, one you choose pays ore beyond what you dig in it. Those on the first and the fourth row, which every path passes, pay only what you dig.");
  });
});
