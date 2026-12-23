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
type Sent = Omit<FallPayload["orders"][number], "follower">;
/** `turns` turns of a hunt as the page has them, with those `sends` picks sent to strike, or to do `as`; `hp` hers as it begins. */
function turns(given: Given, count: number, sends: (ready: readonly number[]) => readonly number[], as: Sent = { kind: "s" }, hp?: number): readonly Turn[] {
  const { state: made } = new Water(given);
  let state: PgState = { inner: hp === undefined ? made : { ...made, run: { ...made.run, hp, maxHp: hp } }, draft: NO_DRAFT, spending: false };
  const out: Turn[] = [];
  for (let i = 0; i < count; i++) {
    const fall = mechOf(engine.observe(state))!.fall;
    const orders = sends(fall.followers.filter((f) => f.ready).map((f) => f.id)).map((follower) => ({ follower, ...as }));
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
      if (was.hunter?.own != null && counts != null && counts.of !== null && ["strikes", "food", "places", "hits", "toughness"].includes(counts.what)) expect([was.turn, was.hunter.own.will]).toEqual([was.turn, now.hunter?.own?.wears]);
      expect([was.turn, was.floor.next]).toEqual([was.turn, now.floor.now]);
      const left = new Set(now.fish.map((f) => f.id));
      expect(was.fish.filter((f) => f.crowded && left.has(f.id)).map((f) => f.name)).toEqual([]);
      if (was.hunter?.rests === true && was.kin.length === 0) expect([was.lanes.length, now.maren.hp]).toEqual([0, was.maren.hp]);
    }
  });

  it("the Hooded Seal strikes in the plan that would hurt it, and sleeps on with those orders taken back", () => {
    const given: Given = { hunt: "a2-seal", floor: FLOOR, health: 60 };
    const its = (b: Board): readonly number[] => b.lanes.filter((l) => typeof l.ref === "string" && l.comes).map((l) => l.lands);
    const [hurt, left] = [all, none].map((sends) => turns(given, 1, sends)[0]!) as [Turn, Turn];
    expect([hurt.was.hunter!.own!.wakes, hurt.was.hunter!.own!.will, its(hurt.was).length > 0]).toEqual([hurt.was.turn, 1, true]);
    expect(left.was.hunter!.own).toMatchObject({ until: 5, wakes: null, will: 0 });
    expect([its(left.was), left.now!.maren.hp]).toEqual([[], left.was.maren.after]);
    // And by itself on the turn it says.
    expect(turns(given, 4, none).map(({ was }) => [was.turn, its(was).length > 0])).toEqual([[2, false], [3, false], [4, false], [5, true]]);
  });

  it("whom the Swallower will take goes into it, and is in there the turn after; and when that fills it the hunt is won", () => {
    const seen = turns({ hunt: "a2-swallower", floor: ["wreckfish", "coelacanth", "wreckfish", "coelacanth"], health: 80 }, 9, none, undefined, 400);
    let taken = 0;
    for (const { was, now } of seen) for (const f of was.fish) if (f.goes === "in") {
      taken++;
      expect(was.hunter!.own!.adds).toEqual([f.art]);
      if (now !== null) expect([now.fish.some((x) => x.id === f.id), now.hunter!.own!.holds]).toEqual([false, [...was.hunter!.own!.holds, f.art]]);
    }
    expect(taken).toBe(3);
    expect(seen.at(-1)!.now).toBeNull();
    expect(seen.at(-1)!.was).toMatchObject({ verdict: "wins", hunter: { leaves: true, dies: false, own: { then: 15 } } });
  });

  it("a guard the Pram Bug will sink stands opposite the turn after, as the Barrel the page showed", () => {
    let over = 0;
    for (const { was, now } of turns({ hunt: "a2-phronima", floor: ["rockfish", "krill", "goatfish"], health: 80 }, 5, (ids) => ids.slice(0, 1), { kind: "g", guards: "h" })) for (const f of was.fish) if (f.goes === "over") {
      over++;
      expect(now!.fish.some((x) => x.id === f.id)).toBe(false);
      expect(now!.kin.filter((k) => k.glass && k.art === f.art && !was.kin.some((x) => x.uid === k.uid)).map((k) => [k.plate.power, k.plate.toughness])).toEqual([[f.stands!.power, f.stands!.toughness]]);
    }
    expect(over).toBeGreaterThan(1);
  });

  it("a big follower's hit at the Oarfish says what it throws and what that comes to, and no small one does", () => {
    const [, { was }] = turns({ hunt: "a2-oarfish", floor: ["coelacanth", "rockfish"], health: 60 }, 2, all) as [Turn, Turn];
    const most = was.hunter!.own!.count!.each!;
    expect(was.fish.map((f) => [f.cut, f.strike!.n])).toEqual(was.fish.map((f) => (f.plate.power > most ? [f.plate.power, most] : [null, f.plate.power])));
    expect(was.hunter!.hp - was.hunter!.after).toBe(was.fish.reduce((n, f) => n + f.strike!.n, 0));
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

  it("the food her orders leave is what the Rattails wear, and what each of their strikes is stronger by", () => {
    const given: Given = { hunt: "a3-rattails", floor: FLOOR, food: 12, health: 60 };
    const [full, eaten] = [turns(given, 3, none).at(-1)!.was, turns(given, 3, (ids) => ids.slice(0, 1), { kind: "e" }).at(-1)!.was];
    for (const b of [full, eaten]) expect(b.hunter!.own!.will).toBe(b.hunter!.own!.wears);
    expect(eaten.hunter!.own!.wears).toBeLessThan(full.hunter!.own!.wears);
    const bare = (b: Board): readonly number[] => b.lanes.map((l) => l.amount - b.hunter!.own!.wears);
    expect(bare(eaten)).toEqual(bare(full));
  });

  it("an arm of the Brisinga's is down for each that is told to strike, and a strike comes with it", () => {
    const given: Given = { hunt: "a3-brisinga", floor: FLOOR, health: 80 };
    const [two, one, nobody] = [2, 1, 0].map((n) => turns(given, 2, (ids) => ids.slice(0, n)).at(-1)!.was) as [Board, Board, Board];
    expect([two, one, nobody].map((b) => b.hunter!.own!.wears)).toEqual([2, 1, 0]);
    expect([two, one, nobody].map((b) => b.lanes.filter((l) => l.comes).length - nobody.lanes.length)).toEqual([2, 1, 0]);
  });

  it("a strike at the Lizardfish is seen to be lost, and a guard's bite to land", () => {
    const given: Given = { hunt: "a3-lizardfish", floor: FLOOR, health: 80 };
    const struck = turns(given, 2, (ids) => ids.slice(0, 2)).at(-1)!.was;
    const sent = struck.fish.filter((f) => f.order.kind === "s");
    expect([sent.length, sent.every((f) => f.lost && f.strike === null), struck.hunter!.after]).toEqual([2, true, struck.hunter!.hp]);
    const kept = turns(given, 2, (ids) => ids.slice(0, 1), { kind: "g", guards: "h" }).at(-1)!.was;
    expect([kept.fish.some((f) => f.lost), kept.hunter!.after < kept.hunter!.hp]).toEqual([false, true]);
  });

  it("the Goosebeak's last breath wins the hunt, with its health on it and hers lost to its last strikes", () => {
    const last = turns({ hunt: "a3-goosebeak", floor: ["wreckfish"], health: 80 }, 9, none, undefined, 400).at(-1)!;
    expect([last.was.turn, last.now]).toEqual([7, null]);
    expect(last.was.hunter).toMatchObject({ leaves: true, dies: false, after: last.was.hunter!.hp });
    expect(last.was.hunter!.own).toMatchObject({ wears: 1, will: 0, then: 0 });
    expect([last.was.verdict, last.was.maren.after < last.was.maren.hp]).toEqual(["wins", true]);
  });

  it("a Waver strikes every turn, says what it will be once it has, and is that", () => {
    let seen = 0;
    for (const { was, now } of turns({ hunt: "a3-wavers", floor: FLOOR, health: 80 }, 4, none)) for (const k of was.kin) if (was.turn > 1 && now !== null) {
      seen++;
      expect([k.does, k.then?.power]).toEqual(["strike", k.plate.power + 1]);
      expect(now.kin.find((x) => x.uid === k.uid)!.plate).toMatchObject({ power: k.then!.power, toughness: k.then!.toughness });
    }
    expect(seen).toBeGreaterThan(1);
  });
});
