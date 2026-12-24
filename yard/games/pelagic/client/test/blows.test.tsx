// What comes has to get there, and nothing of it may stay (board/blows.ts): whoever strikes is at whoever it strikes as the
// blow lands, at any speed the turn is told; a foe's health falls with the blow that takes it and not before; and when
// all is told no arm, burst or striker is left out in the water. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/blows.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { payloadText } from "../../mechanics/types.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import { frontOf, strikesOf } from "../board/blows.ts";
import { engine } from "../engine.tsx";
import type { FallPayload, PgState } from "../shape.tsx";
import { FIG, mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";
import type { Told } from "./told.ts";
import { tell } from "./told.ts";

const FLOOR = ["grouper", "wreckfish^2", "rockfish", "goatfish"] as const;

/** A hunt's turn from the second on, its first `strikers` told to strike and one more to stand before it. */
function turnOf(given: Given, turn: number, strikers: number): Told {
  let state: PgState = { inner: new Water(given).state, draft: NO_DRAFT, spending: false };
  for (let i = 0; ; i++) {
    const fall = mechOf(engine.observe(state))!.fall;
    const orders: FallPayload["orders"] = i < turn ? [] : fall.followers.filter((f) => f.ready).slice(0, strikers + 1).map((f, n) => (n < strikers ? { follower: f.id, kind: "s" } : { follower: f.id, kind: "g", guards: "h" }));
    const draft: FallPayload = { orders, spend: fall.hand.map((c) => c.card as number).slice(0, Math.max(0, fall.hand.length - 8)) };
    const before: PgState = { ...state, draft, spending: draft.spend.length > 0 };
    const key = `endTurn:${payloadText(draft)}` as unknown as ActionKey;
    const r = engine.step(before, key);
    if (!r.ok) throw new Error(r.reason);
    if (i === turn) return { key, before, after: r.state };
    state = { ...r.state, draft: NO_DRAFT };
  }
}

describe("a blow", () => {
  it.each([
    ["one that eats and then strikes", { hunt: "a1-tiger", floor: FLOOR, health: 80, food: 6 }, 1],
    ["one that brings its tail over", { hunt: "a1-thresher", floor: FLOOR, health: 80 }, 1],
    ["one that throws an arm", { hunt: "a3-phantom", floor: FLOOR, health: 80 }, 1],
    ["a school that sends one of them", { hunt: "a1-barracudinas", floor: FLOOR, health: 80 }, 1],
    ["a pack", { hunt: "a2-blackfish", floor: FLOOR, health: 80 }, 1],
    ["small ones that turn off to one of hers", { hunt: "a2-cookies", floor: FLOOR, health: 80 }, 0],
    ["one with four strikes", { hunt: "a3-spider", floor: FLOOR, health: 80 }, 1],
  ] as const)("gets there as it lands, at any speed, and leaves nothing behind: %s", (_, given, turn) => {
    const t = turnOf(given, turn, 2);
    for (const speed of [1, 2, 8]) {
      const far: string[] = [];
      let landed = 0;
      let lands: { readonly by: string; readonly on: string }[] = [];
      const told = tell(t, speed, (s) => {
        for (const { by, on } of lands) {
          const a = s.actor(by)!;
          const c = s.blows.contacts.findLast((x) => x.who === on);
          // The one that ends the hunt is told in that end.
          if (c === undefined) continue;
          landed++;
          const { x, y } = frontOf(s, a);
          if (strikesOf(a.art) === "darts" && Math.hypot(x - c.x, y - c.y) > (speed === 8 ? 200 : 90)) far.push(`${by} is not at ${on}: ${Math.round(x - c.x)}, ${Math.round(y - c.y)}`);
        }
        lands = [];
      }, (b) => {
        if (b.beat !== "own" || (b.n ?? 0) <= 0) return;
        if (b.move === "land") lands.push({ by: b.who, on: b.to! });
        if (b.move === "struck") lands.push({ by: b.to!, on: b.who });
      });
      const { s } = told!;
      expect(landed, `${speed}`).toBeGreaterThan(1);
      expect(far, `${speed}`).toEqual([]);
      expect([s.blows.limb, s.blows.contacts, s.blows.on, s.blows.row], `${speed}`).toEqual([null, [], null, null]);
      const out = [...s.actors.values()].filter((a) => !a.gone && a.on === null && (a.play !== null || Math.hypot(a.x - a.goal.x, a.y - a.goal.y) > 30)).map((a) => `${a.id} ${JSON.stringify(a.play)} ${Math.round(a.x - a.goal.x)} ${Math.round(a.y - a.goal.y)}`);
      expect(out, `${speed}: everyone is home`).toEqual([]);
      expect(s.actor(FIG.hero)!.flash).toBeLessThan(0.05);
    }
  });
});
