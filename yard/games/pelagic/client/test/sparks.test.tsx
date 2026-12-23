// What the water shows of the rules of the Sparks' hunts is what the turn does (board/sparks.ts; the owner, 2026-12-21: "I
// want to make the mechanic something that a human will infer, without text, simply from how the visual elements work"):
// as many teeth over each striker as bite it, each strike seen once; the Long Arms far off once they have had their fill;
// whom the Fangtooth counts; whom the hook is on; the Squids up again with what they ate. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/sparks.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { FALL_EV, payloadText } from "../../mechanics/types.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { crowdOf, cutBy, jetted, taker } from "../board/sparks.ts";
import { engine } from "../engine.tsx";
import type { FallPayload, PgState } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";
import type { Told } from "./told.ts";
import { modelOf, tell } from "./told.ts";

type Send = (id: number, i: number) => FallPayload["orders"][number]["kind"];
const FLOOR = ["grouper", "wreckfish^2", "rockfish", "goatfish", "krill"] as const;
const strikes: Send = () => "s";

/** The turns of a hunt, each with its orders given and not yet ended, and as it is after. */
function ends(given: Given, count: number, send: Send): readonly (Told & { readonly board: Board; readonly events: readonly { readonly ev: string; readonly n: number }[] })[] {
  let state: PgState = { inner: new Water(given).state, draft: NO_DRAFT, spending: false };
  const out = [];
  for (let i = 0; i < count; i++) {
    const fall = mechOf(engine.observe(state))!.fall;
    const orders = fall.followers.filter((f) => f.ready).flatMap((f, n) => (send(f.id, n) === "w" ? [] : [{ follower: f.id, kind: send(f.id, n) }]));
    const draft: FallPayload = { orders, spend: fall.hand.map((c) => c.card as number).slice(0, Math.max(0, fall.hand.length - 8)) };
    const before: PgState = { ...state, draft };
    const key = `endTurn:${payloadText(draft)}` as unknown as ActionKey;
    const r = engine.step(before, key);
    if (!r.ok) throw new Error(r.reason);
    const told = engine.shown(r.log, engine.observe(before), engine.observe(r.state));
    out.push({ key, before, after: r.state, board: boardOf(modelOf(before))!, events: JSON.stringify(told).match(/"ev":"[a-z-]+","n":-?\d+/g)?.map((x) => JSON.parse(`{${x}}`) as { ev: string; n: number }) ?? [] });
    if (engine.observe(r.state).screen.view !== "encounter") break;
    state = { ...r.state, draft: NO_DRAFT };
  }
  return out;
}

describe("the Sparks' rules in the water", () => {
  // Each of hers struck the Daggertooth twice on the page, the second time for 0 (hunts-page-2, 2026-12-23).
  it("each that strikes the Daggertooth goes in once, and as many teeth shut on it as strike", () => {
    const all = ends({ hunt: "a2-first-teeth", floor: FLOOR, health: 80 }, 2, strikes);
    expect(cutBy(all[0]!.board).length).toBeGreaterThan(1);
    for (const t of all) {
      const due = cutBy(t.board).map((f) => f.id);
      const most = new Map<number, number>();
      const lands: string[] = [];
      const told = tell(t, 1, (s) => {
        for (const [id, q] of s.sparks.bites) most.set(id, Math.max(most.get(id) ?? 0, Math.round(q.n)));
      }, (b) => void (b.beat === "own" && b.move === "lunge" && lands.push(b.who)));
      expect(told).not.toBeNull();
      expect([...new Set(lands)].length).toBe(lands.length);
      expect([...most].sort()).toEqual(due.map((id) => [id, due.length]).sort());
    }
  });

  it.each([
    ["the Long Arms are far off as soon as they have had 20, and back for their own turn", { hunt: "a2-giant", floor: ["wreckfish^6", "wreckfish^6", "wreckfish^6"], health: 80 }, 1, 20],
    ["and Carmine as soon as he has had 45, once he has risen", { hunt: "boss-3", floor: ["sperm-whale^60", "krill", "krill", "krill", "krill", "krill"], health: 30 }, 3, 45],
  ] as const)("%s", (_, given, turn, most) => {
    const t = ends(given, turn, strikes).at(-1);
    const { fig, hp } = t!.board.hunter!;
    let lost = 0;
    const went: number[] = [];
    const seen: boolean[] = [];
    tell(t!, 1, (s) => {
      // Its health goes as each strike lands, as the page has it.
      if (s.board.playing && s.board.hunter!.hp !== hp - lost) s.set({ ...s.board, hunter: { ...s.board.hunter!, hp: hp - lost } });
      if (jetted(s)) went.push(lost);
      if (s.past.hunt) seen.push(jetted(s));
    }, (b) => {
      if (b.beat === "own" && b.move === "land" && b.to === fig) lost += b.n ?? 0;
    });
    expect([went.length > 0, Math.min(...went), lost]).toEqual([true, most, most]);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.some((x) => x)).toBe(false);
  });

  it("whom the Fangtooth has its threads on is how much stronger it strikes", () => {
    for (const t of ends({ hunt: "a2-fangtooth", floor: FLOOR, health: 90 }, 3, (_, i) => (i < 2 ? "s" : "w"))) {
      expect(crowdOf(t.board).length).toBe(t.events.find((e) => e.ev === FALL_EV.crowds)?.n);
    }
  });

  it("the hook is out in the plan of a turn that makes a Pram of somebody, and in no other", () => {
    const seen = ends({ hunt: "a2-phronima", floor: ["rockfish", "krill", "goatfish"], health: 80 }, 5, () => "w").map((t) => {
      let out = false;
      tell(t, 1, (s) => (out ||= s.sparks.hook.way > 0.5));
      return [t.board.fish.some((f) => f.goes === "over"), out, t.board.fish.some((f) => f.goes === "over") && taker(t.board) === undefined];
    });
    expect(seen.map(([goes]) => goes)).toContain(true);
    expect(seen.map(([goes]) => goes)).toContain(false);
    for (const [goes, out, lost] of seen) expect([out, lost]).toEqual([goes, false]);
  });

  it("the Squids of the Cold Squid have the food before hers do, and none of them lies turned for it", () => {
    const [t] = ends({ hunt: "a2-first-cold", floor: FLOOR, food: 6, health: 60 }, 1, (_, i) => (i < 2 ? "e" : "w"));
    const eaters = t!.board.kin.filter((k) => k.does === "eat" && k.ate > 0).map((k) => k.fig);
    expect(eaters.length).toBeGreaterThan(1);
    const order: string[] = [];
    let turned = 0;
    let up = 0;
    tell(t!, 1, (s) => {
      for (const id of s.past.fed) if (!order.includes(id)) order.push(id);
      for (const id of eaters) if (s.past.fed.has(id) && s.board.playing) {
        up++;
        if (s.actor(id)!.goal.lie > 0 || s.actor(id)!.goal.sleep > 0) turned++;
      }
    });
    expect(order.slice(0, eaters.length).sort()).toEqual([...eaters].sort());
    expect([up > 0, turned]).toEqual([true, 0]);
  });
});
