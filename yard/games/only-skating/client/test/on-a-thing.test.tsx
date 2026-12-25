// A landing on a thing of the place (the pot in Suet's fight, the pots in the camp), as the page tells it before and while it
// falls: what she made of the line, what the thing gives of that, and what comes back at her.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/on-a-thing.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { POT } from "../../mechanics/line/spots-bosses.ts";
import type { LineView } from "../../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, flat, lineIn, read } from "../../test/helpers/fight.ts";
import { lineFor, viewOf } from "../../test/helpers/spots.ts";
import { landLine, partLine, sumLine, sumTitle } from "../bill-words.ts";
import { PART_TITLE } from "../cost.tsx";
import { cardLanding, forceOf, playbackOf } from "../playback.ts";
import type { End } from "../shape.tsx";
import { tallyOf } from "../tally.ts";
import { turnOf } from "../turn.tsx";

const at = (key: string, points: number, more: (s: GameState) => void = () => {}): GameState => edit(game, lineFor(fightOf(game, fight(key), STARTER, { difficulty: "hard", hp: 60, act: 2 }), points), (es) => more(es.state));
const blood = (s: GameState): void => void debtIn(game, s).blessings.push({ id: "bloodIn", god: blessingDef("bloodIn").god, act: 1, debt: 1 });
const ends = (s: GameState): readonly End[] => turnOf(s)!.ends;
const onThing = (s: GameState): End => ends(s).find((e) => e.kind === "thing")!;
const cook = (s: GameState): number => read(game, s).enc.enemies.find((e) => e.enemy === "cook")!.uid as number;

describe("a landing on a thing of the place", () => {
  // Regression (2026-12-24, two who had beaten Suet): "159 x38.17" and "x1.33 for Blood In" stood over 1,045 as she landed, where the bar had said 8,091.
  it("is counted up to what she made, as large as any landing of that, and what the thing gives of it is its own", () => {
    for (const [key, points, gives] of [["a2-boss", 6000, 1020], ["a2-boss", 200, 150], ["a2-pots", 120, 80]] as const) {
      const s = at(key, points, blood), made = Math.floor((points * 4) / 3), landing = flat(endTurn(game, s, "thing").events).map((e) => cardLanding(e)?.landing).find((l) => l != null)!;
      expect([landing.comes, landing.deals], key).toEqual([made, gives]);
      expect(playbackOf(landing).force).toBe(forceOf(made));
      expect(onThing(s).gives, key).toMatchObject({ n: gives, of: made });
      expect(tallyOf(viewOf(s)).total).toBe(made);
    }
  });

  it("says how much goes on into one of them once the last of what it tips has gone: LAND tells of a part lost only where there is one", () => {
    for (const [points, rest] of [[6000, 6980], [1100, 446], [200, undefined]] as const) expect(onThing(at("a2-boss", points, blood)).gives?.rest, `${points} points`).toBe(rest);
  });

  // Regression (2026-12-24, a player held by Suet himself): 222 stood by the bar, and 296 landed.
  it("has all that counts in the number by the bar, whether or not anybody can be landed on", () => {
    for (const points of [60, 90, 300]) {
      const s = at("a2-boss", points, (x) => { blood(x); lineIn(game, x).grabbedBy = cook(x); }), v = viewOf(s);
      expect(v.lands).toEqual([]);
      expect(tallyOf(v)).toEqual({ total: Math.floor((points * 4) / 3), more: [expect.objectContaining({ sign: "×" })] });
      if (v.thing !== null) expect(v.thing.landing.comes).toBe(tallyOf(v).total);
    }
    expect(tallyOf(viewOf(at("a2-boss", 0, blood)) as LineView).total).toBe(0);
  });

  // Regression (2026-12-24): the 5 of whoever brings the next pot was told as "Hits back: You're hit at once for 5".
  it("says of the hit of whoever steps in that it is his", () => {
    const e = onThing(at("a2-boss", 200)), his = e.bill.parts.find((p) => p.n === POT.swing[1]);
    expect(his?.why).toBe("enters");
    expect([PART_TITLE[his!.why], partLine(his!)]).toEqual(["Who steps in", `Hits you at once for ${POT.swing[1]}.`]);
    expect(sumLine(e, 0)).toContain(`${POT.swing[1]} as the next one steps in`);
  });

  // Regression (2026-12-24): with 9 health left the splash's words were "You take 9" over "21 from their hits and 2 as they close in".
  it("has the words over a sum say what it adds up to, where that is more than she has too", () => {
    const s = at("a2-boss", 60, (x) => void (x.run.hp = 3));
    for (const e of ends(s).filter((x) => x.after !== null && x.after.takes >= 3)) {
      const said = [...sumLine(e, 0)!.split(", less ")[0]!.matchAll(/\d+/g)].reduce((n, x) => n + Number(x[0]), 0);
      if (!sumLine(e, 0)!.startsWith("All of it")) expect(sumTitle(e, 0)).toBe(`You take ${said}`);
    }
  });

  // Regression (2026-12-24): of the two Greedyguts and Suet, "2 of them fall and 1 of them takes 150".
  it("calls one who stands alone in what becomes of him by his name", () => {
    const s = at("a2-boss", 200), named = (uid: number): string => (uid === cook(s) ? "Suet the Cook" : `Greedygut ${uid}`);
    expect(landLine(onThing(s), named, null, 60)).toMatch(/^2 of them fall and Suet the Cook takes 150\./);
  });
});
