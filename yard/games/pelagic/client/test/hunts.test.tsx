// What the page draws of a hunter's own rule is what END TURN does (board/own.ts; the owner, 2026-12-21: "I want to make
// the mechanic something that a human will infer, without text, simply from how the visual elements work"): the count its
// body will wear, the strikes that will not come, the places its ring takes and whom that sinks, whom its tail hits, its
// quiet turn, and that it swims off alive. Each hunt that has a rule or a count is played some turns with everyone who can
// strike striking, and each turn's drawing is held to the next. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hunts.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHTS } from "../../content/keys.ts";
import { payloadText } from "../../mechanics/types.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { FallPayload, PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";

function boardIn(s: PgState): Board | null {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return boardOf(store.getSnapshot().model);
}

type Turn = { readonly was: Board; readonly now: Board | null };
/** `turns` turns of a hunt as the page has them, with those `sends` picks sent to strike. */
function turns(given: Given, count: number, sends: (ready: readonly number[]) => readonly number[]): readonly Turn[] {
  let state: PgState = { inner: new Water(given).state, draft: NO_DRAFT, spending: false };
  const out: Turn[] = [];
  for (let i = 0; i < count; i++) {
    const fall = mechOf(engine.observe(state))!.fall;
    const orders = sends(fall.followers.filter((f) => f.ready).map((f) => f.id)).map((follower) => ({ follower, kind: "s" as const }));
    const spend = fall.hand.map((c) => c.card as number).slice(0, Math.max(0, fall.hand.length - 8));
    const draft: FallPayload = { orders, spend };
    const planned: PgState = { ...state, draft };
    const was = boardIn(planned)!;
    const r = engine.step(planned, `endTurn:${payloadText(draft)}` as unknown as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const next = engine.observe(r.state);
    const goes = next.screen.view === "encounter";
    out.push({ was, now: goes ? boardIn({ ...r.state, draft: NO_DRAFT }) : null });
    if (!goes) break;
    state = { ...r.state, draft: NO_DRAFT };
  }
  return out;
}
const FLOOR = ["grouper", "wreckfish", "rockfish", "goatfish", "krill"] as const;
const all = (ids: readonly number[]): readonly number[] => ids;
const none = (): readonly number[] => [];

describe("a hunter's own rule on the page", () => {
  it.each(FIGHTS.map((f) => f.key))("%s: the number its body will wear, her places and who has none are as the plan says", (hunt) => {
    for (const sends of [all, none]) for (const { was, now } of turns({ hunt, floor: FLOOR, food: 4, health: 60 }, 4, sends)) {
      if (now === null) continue;
      // One that has no end, or counts the turns or this turn's own strikes, is not the plan's to change.
      const counts = was.hunter?.own?.count;
      if (was.hunter?.own != null && counts != null && counts.of !== null && ["strikes", "food", "places"].includes(counts.what)) expect([was.turn, was.hunter.own.will]).toEqual([was.turn, now.hunter?.own?.wears]);
      expect([was.turn, was.floor.next]).toEqual([was.turn, now.floor.now]);
      const left = new Set(now.fish.map((f) => f.id));
      expect(was.fish.filter((f) => f.crowded && left.has(f.id)).map((f) => f.name)).toEqual([]);
      if (was.hunter?.rests === true && was.kin.length === 0) expect([was.lanes.length, now.maren.hp]).toEqual([0, was.maren.hp]);
    }
  });

  // It said "34 -> 0" of a shark that swims off with all its health (Pelagic's Act 1 hunts, 2026-12-22).
  it("one that will swim away is won with the health it has, and does not die", () => {
    const last = turns({ hunt: "a1-tiger", food: 20, health: 30 }, 9, none).at(-1)!;
    expect(last.now).toBeNull();
    expect(last.was.hunter).toMatchObject({ leaves: true, dies: false, hp: 30, after: 30 });
    expect(last.was.hunter!.own!.then).toBe(last.was.hunter!.own!.count!.of);
    expect([last.was.verdict, last.was.maren.after]).toEqual(["wins", last.was.maren.hp]);
  });

  it("the tail is up on the turns it hits, over each that strikes and nobody else", () => {
    const seen = turns({ hunt: "a1-thresher", floor: ["wreckfish", "wreckfish", "grouper"], health: 60 }, 4, (ids) => ids.slice(0, 2));
    expect(seen.map(({ was }) => was.hunter!.tail !== null)).toEqual([false, true, false, true]);
    for (const { was } of seen) {
      expect(was.hunter!.own!.wears).toBe(was.hunter!.tail === null ? 0 : 1);
      if (was.hunter!.tail !== null) expect(was.hunter!.tail.on).toEqual(was.fish.filter((f) => f.order.kind === "s").map((f) => f.id));
    }
  });

  it("with each four health taken from the Barracudinas one strike the page shows does not come", () => {
    const [{ was }] = turns({ hunt: "a1-barracudinas", floor: ["wreckfish", "grouper"] }, 1, all) as [Turn];
    const { own } = was.hunter!;
    expect(own!.then).toBeLessThan(own!.count!.n);
    expect(was.lanes.filter((l) => l.comes).length).toBeLessThanOrEqual(own!.then!);
  });
});
