// What the page shows of Stargazer, It Grows Back and Trade Teeth before END TURN or before the card is let go is what
// then happens: who answers each strike that reaches Maren and for how much, her health once a won fight has given her arm
// back, and what each follower would have of the trade and which strike comes for less. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hers-answer.test.tsx

import { describe, expect, it } from "vitest";
import type { ShownStrike } from "../../mechanics/fall/block.ts";
import { shownStrikes } from "../../mechanics/fall/block.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { NO_DRAFT, offerOf, outcomeOf } from "../turn.tsx";

const HUNT = "a1-shark";
const keyed = (w: Water, id: number): string => w.s.followers.find((f) => f.id === id)!.key;
const foeHp = (w: Water): number => w.es.enc.enemies[0]!.hp;

describe("what hers do because a strike reached Maren", () => {
  it("is said strike by strike, and is what they do", () => {
    const w = new Water({ hunt: HUNT, floor: ["stargazer", "wreckfish", "krill"] });
    const { after } = outcomeOf(w.state, { ...NO_DRAFT, orders: [{ follower: w.follower("krill").id, kind: "s" }] })!;
    const each = [["stargazer", 3], ["wreckfish", 4]];
    expect(after.hunt.map((h) => h.answers.map((a) => [keyed(w, a.follower), a.n]))).toEqual(after.hunt.map(() => each));
    expect(after.hunt.length).toBe(2);
    w.end([["krill", "s"]]);
    expect(foeHp(w)).toBe(after.foes[w.es.enc.enemies[0]!.uid as number]!.hp);
    expect(w.state.run.hp).toBe(after.hp);
  });

  it("is nothing under a strike that is guarded", () => {
    const w = new Water({ hunt: HUNT, floor: ["stargazer", "ghost"] });
    const { after } = outcomeOf(w.state, { ...NO_DRAFT, orders: [{ follower: w.follower("ghost").id, kind: "g", guards: "h" }] })!;
    expect(after.hunt.map((h) => h.answers.length)).toEqual([0, 1]);
  });
});

describe("the arm Maren gave", () => {
  it("is in the health she is said to have after a turn that wins, and not where it sank", () => {
    const w = new Water({ hunt: HUNT, hand: ["it-grows-back"], health: 6 });
    w.cast("it-grows-back");
    const { after } = outcomeOf(w.state, { ...NO_DRAFT, orders: [{ follower: w.follower("arm").id, kind: "s" }] })!;
    const before = w.state.run.hp;
    w.end([["arm", "s"]]);
    expect(after.hp).toBe(before + 10);
    expect(w.state.run.hp).toBe(after.hp);
  });
});

describe("Trade Teeth held over the floor", () => {
  it("says what each it may go to would have, and which strike would come for less", () => {
    const w = new Water({ hunt: HUNT, floor: ["fry", "krill", "wreckfish^9"], hand: ["trade-teeth"] });
    const o = engine.observe({ inner: w.state, draft: NO_DRAFT, spending: false });
    const card = w.es.enc.piles.hand[0]!.uid as number;
    const keys = new Map(engine.legal(o).flatMap(({ key }) => { const [play, id] = key.split(">f"); return play === `play:${card}` ? [[Number(id), key] as const] : []; }));
    expect([...keys.keys()].map((id) => keyed(w, id))).toEqual(["fry", "krill"]);
    const offer = offerOf(o.turn!, keys)!;
    const [first, second] = shownStrikes(w.es) as [ShownStrike, ShownStrike];
    expect(first.amount).toBeGreaterThan(second.amount);
    expect([...offer.bodies.values()].map((b) => b.power)).toEqual([first.amount, first.amount]);
    expect([...offer.less]).toEqual([first.ref]);
    w.cast("trade-teeth", { name: ["fry"] });
    expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1, second.amount]);
  });
});
