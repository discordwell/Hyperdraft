// A foe that is stronger for each Highball (mechanics/types.ts `FoeData.riled`, mechanics/train/foe-words/round.ts): it
// gains Strength once the train has gone round, so the hit it makes that turn has it already, and one the Highball fells
// gains none. Every end of a turn and every card here is held to what the page said before it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { hit } from "../../content/foes/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";
import { game } from "../../content/index.ts";
import { endsAsSaid } from "../helpers/ahead.ts";
import { braces } from "../helpers/foe-work.ts";
import type { Scene } from "../helpers/scene.ts";
import { bothTiers, foe, hits, scene } from "../helpers/scene.ts";

const [N, HIT] = [3, 20];
const riled = (moves: Parameters<typeof foe>[0] = [[hit(HIT)]], hp = 200): FoeRow => foe(moves, hp, { riled: N });
const lost = (from: Scene, to: Scene): number => from.health - to.health;
const strength = (s: Scene): readonly number[] => (s.s.screen.screen === "encounter" ? s.s.screen.enc.enemies.map((e) => e.statuses["grit"] ?? 0) : []);
/** What a coupled Headbutt deals each time it activates. */
const BUTT = 200 - scene({ cars: ["headbutt"], foes: [hits(0)] }).end().foes[0]!;

describe("a foe that is stronger for each Highball", () => {
  it("hits harder that same turn, and in every turn after", () => {
    for (const lever of ["highball", "wide"] as const) {
      const s = scene({ cars: ["headbutt"], foes: [riled()] });
      const one = s.end({ lever }), two = one.end(), three = two.end({ lever: "highball" });
      expect([lost(s, one), lost(one, two), lost(two, three)], lever).toEqual([HIT + N, HIT + N, HIT + 2 * N]);
    }
  });

  it("gains nothing on a turn you only end", () => {
    const s = scene({ cars: ["headbutt"], foes: [riled()] });
    const end = s.end();
    expect([strength(end), lost(s, end), end.said!.riled]).toEqual([[0], HIT, []]);
  });

  it("gains it for a card's Highball as the card is played, and again for the lever's that turn", () => {
    bothTiers("open_her_up", (card) => {
      const played = scene({ hand: [card], cars: ["headbutt"], foes: [riled()] }).play(card);
      const end = played.end({ lever: "highball" });
      expect([strength(played), strength(end), lost(played, end)]).toEqual([[N], [2 * N], HIT + 2 * N]);
    });
  });

  it("gains none where the Highball fells it, and each that still stands does", () => {
    const s = scene({ cars: ["headbutt"], foes: [riled([[hit(1)]], BUTT), riled(), hits(0)] });
    const end = s.end({ lever: "highball" });
    expect([end.foes[0], strength(end), end.said!.riled.length, lost(s, end)]).toEqual([0, [N, 0], 1, HIT + N]);
  });

  it("makes the move it makes before the Highball without it", () => {
    const s = scene({ cars: ["headbutt"], foes: [foe([[hit(HIT)]], 200, { riled: N, quick: true })] });
    const one = s.end({ lever: "highball" });
    expect([lost(s, one), lost(one, one.end())]).toEqual([HIT, HIT + N]);
  });

  it("is each Hound on Hard, and none on Regular: a Highball that fells none costs you their number that turn", () => {
    const costs = (difficulty: "regular" | "hard", payload: string): number => {
      const s = braces("a3_hounds", difficulty);
      return s.run.hp - endsAsSaid(game, s, payload).state.run.hp;
    };
    expect((["regular", "hard"] as const).map((d) => costs(d, ":hb") - costs(d, ""))).toEqual([0, 3]);
  });
});
