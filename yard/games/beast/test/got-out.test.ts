// What the page says a thing will hit for once it gets out of the cage, while he still chooses the end of his turn, is what it then hits for (2026-12-24). From yard/:
//   node_modules/.bin/vitest run games/beast/test/got-out.test.ts

import { describe, expect, it } from "vitest";
import type { IntentView } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { keyOf } from "../mechanics/cage/foes/index.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import { cageIn, edit } from "./helpers/cage-fixture.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { asShown, foeFight, playIn, press } from "./helpers/foe-fight.ts";

/** The next move over the head of the row's thing at that place, as every screen reads it. */
function signOf(f: FoeFight, i = 0): IntentView | null {
  const { screen } = observe(f.game, f.s);
  return screen.view === "encounter" ? (screen.enemies.find((e) => (e.uid as number) === f.things[i])?.intent ?? null) : null;
}
const winds = (i: IntentView | null, ev = "winds"): number | null => i?.parts.flatMap((p) => (p.part === "mech" && p.ev === ev ? [p.n] : []))[0] ?? null;
const hits = (i: IntentView | null): number => (i?.parts ?? []).reduce((sum, p) => sum + (p.part === "hit" ? p.hits * p.perHit : 0), 0);

/** The fight with no bar up and the row's first in the cage or loose, as it is after `out` bursts it got out in. */
const put = (f: FoeFight, out: number, inside: boolean): FoeFight => ({
  ...f,
  s: edit(f.s, (es, c) => {
    const e = es.enc.enemies.find((x) => (x.uid as number) === f.things[0])!;
    c.bars = 0;
    if (inside) {
      e.hp = 0;
      c.inCage = [e.uid as number];
    }
    if (out > 0) {
      c.cornered[String(e.uid)] = out;
      cagePort(es, null).corner(e.uid as number, 1);
    }
  }, f.game),
});

describe("a thing that winds up as it gets out of the cage", () => {
  // Regression (the Mac's word probes, 2026-12-24): their signs said 11 while he chose between the burst and holding the door, and they hit for 15.
  it("says what it will hit for harder already, in Three Moths", () => {
    const circling = { key: "moth", move: "Look for the Exit", in: true } as const;
    const f = foeFight([circling, circling], ["duck"], { room: "moths" });
    const said = [0, 1].map((i) => winds(signOf(f, i)));
    const { does, after } = asShown(f);
    expect([does, said]).toEqual(["burst", [0, 1].map((i) => hits(signOf(after, i)))]);
    // Lose Count takes it off, on the sign too.
    const g = playIn(put(foeFight([{ key: "moth", move: "Look for the Exit" }], ["lose_count"], { room: "moths" }), 1, false), 0, 0);
    expect(winds(signOf(g))).toBe(hits(signOf(press(g).after)));
  });

  it("says so in every room, once out and again, a turn and two turns before", () => {
    let held = 0;
    for (const c of Object.values(game.content.cases))
      for (const difficulty of ["regular", "hard"] as const) {
        let s = encounterState(game, { caseId: c.id, difficulty, soured: false, deck: Array(5).fill({ card: kindId("duck"), upgraded: false, tier: 0 }), relics: [], flags: [], hp: 900, act: c.act }, 1) as FoeFight["s"];
        for (let t = 1; t <= 2 && s.screen.screen === "encounter"; t++) {
          for (const e of s.screen.enc.enemies) {
            // The Doorman's furnace adds the card that burns as he hits, which nobody knows yet: his sign says so. And
            // whether SCP-3198 shoots at him at all is up to who stands in front of it by then. SCP-650 walks in by itself as a turn without a
            // sound ends, so while none is made its sign says what it hits for out of one burst more; and SCP-2303 the same, for the cards he keeps.
            const f: FoeFight = { game, s, things: [e.uid as number], hand: [] };
            if (["gate_fire", "scout", "tapper", "ink"].includes(keyOf(e.enemy)) || (winds(signOf(f)) ?? winds(signOf(f), "windsLong")) === null) continue;
            for (const [out, inside] of [[0, true], [1, true], [1, false]] as const) {
              const g = put(f, out, inside), at = `${c.id}, ${difficulty}, turn ${t}: ${e.enemy}, out ${out} times, ${inside ? "in the cage" : "loose"}`;
              const [soon, late] = [winds(signOf(g)), winds(signOf(g), "windsLong")], then = press(g).after;
              // One that is in the cage again as his next turn starts, frightened back in by SCP-7598, says what it would hit for out of a second burst.
              const strikes = soon !== null ? then : press(then).after;
              if ([then, strikes].some((x) => cageIn(x.s, game).inCage.includes(e.uid))) continue;
              held += 1;
              if (soon !== null) expect(soon, at).toBe(hits(signOf(strikes)));
              else expect([late, winds(signOf(then))], at).toEqual(Array(2).fill(hits(signOf(strikes))));
            }
          }
          s = press({ game, s, things: [], hand: [] }).after.s;
        }
      }
    expect(held).toBeGreaterThan(200);
  }, 60_000);
});
