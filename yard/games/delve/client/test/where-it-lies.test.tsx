// The cards that go by where they lie (2026-12-24), as the row shows them before Work: the Guard each card right of a Hunker Down
// gives, the hit of one right of a Drop Your Guard, the level Sharpen brings, the empty block a Counting Stones names, how a
// Rocking Stone weighs the row, whom a Swinging Gate sends back, and what Every Weak Spot comes to. Each is held to what the
// press then does.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { idleWords, laidWords, raisedTo, rowFace } from "../course.tsx";
import { cardData } from "../../mechanics/course/data.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { CourseTurn, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

function render(state: DelveState, form: "desk" | "phone" = "desk"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

type Card = KindKey | readonly [KindKey, number];
const kindOf = (c: Card): KindKey => (typeof c === "string" ? c : c[0]), tierOf = (c: Card): number => (typeof c === "string" ? 1 : c[1]);

/** A fight of the pack, lit, with these cards in the hand, these standing (kind, block, health), and 500 health on every foe. */
function fight(hand: readonly Card[], stands: readonly (readonly [Card, number, number?])[] = [], at = 4): { readonly s: DelveState; readonly uid: readonly number[] } {
  const deck = [...hand, ...stands.map(([c]) => c)].map((c) => ({ card: kindId(kindOf(c)), upgraded: tierOf(c) > 0, tier: tierOf(c) }));
  const inner = structuredClone(encounterState(game, { caseId: fightId(at), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3));
  if (inner.screen.screen !== "encounter") throw new Error("no fight");
  const enc = inner.screen.enc;
  for (const e of enc.enemies) Object.assign(e, { hp: 500, maxHp: 500 });
  const uids = Object.keys(inner.run.deck).map(Number).sort((a, b) => a - b), uid = uids.slice(0, hand.length);
  Object.assign(enc.piles, { hand: uid.map((x) => ({ uid: x, paired: false })), unseen: [] });
  const c = enc.mech![COURSE] as unknown as { -readonly [K in keyof CourseState]: CourseState[K] };
  c.litAlways = true;
  c.built = stands.map(([k, b, health = 0], i) => ({ uid: uids[hand.length + i]!, card: kindId(kindOf(k)), tier: tierOf(k), at: b, width: 1, health, flat: false, n: 0 }));
  return { s: { inner, row: [] }, uid };
}

function act(s: DelveState, ...keys: readonly string[]): DelveState {
  for (const k of keys) {
    const r = engine.step(s, k as never);
    if (!r.ok) throw new Error(`${k}: ${r.reason}`);
    s = r.state;
  }
  return s;
}
const turn = (s: DelveState): CourseTurn => engine.observe(s).turn!;
const face = (s: DelveState, uid: number) => rowFace(engine.observe(s), uid)!.face;
const says = (s: DelveState, uid: number): string => laidWords(engine.observe(s), uid, { title: "", line: "" }).line;
const foes = (s: DelveState): EncounterView["enemies"] => (engine.observe(s).inner.screen as EncounterView).enemies;
const idle = (s: DelveState, uid: number, kind: KindKey): string | null => ((x) => (x === undefined ? null : idleWords(x, cardData(game, kindId(kind))).line))(turn(s).idle.find((i) => i.uid === uid));

describe("the cards that go by where they lie, before Work", () => {
  it("right of a Hunker Down each card shows the Guard it will give, by its width, and nothing else", () => {
    const { s, uid: [down, pick, mattock] } = fight(["digin", "pick", "mattock"]);
    const laid = act(s, KEY.lay(down!, 0), KEY.lay(pick!, 1), KEY.lay(mattock!, 2));
    const one = Number(/^Guard (\d+)$/.exec(face(laid, down!).first!)![1]);
    expect([face(laid, pick!).first, face(laid, mattock!).first]).toEqual([`Guard ${one}`, `Guard ${2 * one}`]);
    expect([face(laid, pick!).text, face(laid, mattock!).text]).toEqual(["It does not activate.", "It does not activate."]);
    // Its own words' number is no new one, and what the row makes of it is marked as one.
    expect(face(laid, pick!).was?.first).toMatch(/^Hit /);
    // A phone's tile, which holds no words, has the sign and the number, the same as its hit's or not.
    expect(raisedTo(engine.observe(laid), pick!)).toEqual({ word: null, n: `${one}`, glyph: "guard" });
    // Left of it a card does as ever.
    const left = act(s, KEY.lay(pick!, 0), KEY.lay(down!, 1), KEY.lay(mattock!, 2));
    expect([face(left, pick!).first, face(left, pick!).was, raisedTo(engine.observe(left), pick!)]).toEqual(["Hit 5", undefined, null]);
    expect(says(laid, pick!)).toContain(`This turn it does not activate: it gives ${one} Guard.`);
    expect([turn(laid).after.hero.block, turn(laid).idle]).toEqual([3 * one, []]);
    expect(idle(act(s, KEY.lay(down!, 1)), down!, "digin")).toMatch(/^Nothing is to its right/);
  });

  it("right of a Hunker Down a card with nothing to find is not said to change nothing: it gives its Guard", () => {
    for (const k of ["weakspot", "isthatall", "putback"] as const) {
      const { s, uid: [down, card] } = fight(["digin", k]);
      expect([k, idle(act(s, KEY.lay(card!, 1)), card!, k) !== null, turn(act(s, KEY.lay(down!, 0), KEY.lay(card!, 1))).idle]).toEqual([k, true, []]);
    }
  });

  it("right of a Drop Your Guard a card's Guard is the hit it will be, and the foe loses that", () => {
    const { s, uid: [drop, brace, down, pick] } = fight(["counterweight", "brace", "digin", "pick"]);
    const guard = Number(/\d+/.exec(face(act(s, KEY.lay(brace!, 1)), brace!).first!)![0]);
    const laid = act(s, KEY.lay(drop!, 0), KEY.lay(brace!, 1));
    // "Hit 6" over "6 more if the next card digs", and not over "6, 6 more".
    expect([face(laid, brace!).first, face(laid, brace!).text]).toEqual([`Hit ${guard}`, face(s, brace!).text]);
    expect(says(laid, brace!)).toContain(`This turn the Guard it gives hits the front foe instead, for ${guard}.`);
    expect([turn(laid).after.hero.block, foes(act(laid, KEY.work))[0]!.hp]).toEqual([0, 500 - guard]);
    // And what a Hunker Down makes of a card is a hit too.
    const both = act(s, KEY.lay(drop!, 0), KEY.lay(down!, 1), KEY.lay(pick!, 2));
    expect([face(both, pick!).first, face(both, pick!).text]).toEqual([expect.stringMatching(/^Hit \d+$/), "It does not activate."]);
    expect(idle(act(s, KEY.lay(brace!, 0), KEY.lay(drop!, 1)), drop!, "counterweight")).toBe("No card to its right gives Guard, so nothing hits.");
  });

  it("Sharpen shows the next card at the level of the card before it, and says so where that is no higher", () => {
    const { s, uid: [high, sharpen, low] } = fight([["pick", 3], "drawedge", "pick"]);
    const laid = act(s, KEY.lay(high!, 0), KEY.lay(sharpen!, 1), KEY.lay(low!, 2));
    expect([face(laid, low!).first, face(laid, low!).was?.first]).toEqual([face(laid, high!).first, "Hit 5"]);
    expect(turn(laid).lifts).toContainEqual({ by: sharpen, to: low, n: 2 });
    const back = act(s, KEY.lay(low!, 0), KEY.lay(sharpen!, 1), KEY.lay(high!, 2));
    expect(idle(back, sharpen!, "drawedge")).toBe("No higher card is on its left, so it raises nothing.");
  });

  it("the block a Counting Stones names says so while it is empty, and what is laid there goes twice", () => {
    const { s, uid: [brace, down] } = fight(["brace", "digin"], [["counting", 1]]);
    const line = "The card you lay here activates twice this turn, by your Counting Stones.";
    expect(turn(s).named).toEqual({ 3: { times: 2, up: 0, by: [expect.any(Number)] } });
    expect(render(s)).toContain(line);
    const raised = fight(["brace"], [[["counting", 2], 1]]);
    expect(turn(raised.s).named).toEqual({ 3: { times: 2, up: 1, by: [expect.any(Number)] } });
    expect(render(raised.s)).toContain("The card you lay here activates twice this turn, a level higher, by your Counting Stones+.");
    expect(turn(act(raised.s, KEY.lay(raised.uid[0]!, 3))).lifts).toEqual([{ by: expect.any(Number), to: raised.uid[0]!, n: 1 }]);
    const beside = act(s, KEY.lay(brace!, 2)), there = act(s, KEY.lay(brace!, 3));
    const guard = (x: DelveState): number => Number(/^Guard (\d+)$/.exec(face(x, brace!).first!)![1]);
    expect([turn(there).named, guard(there), render(there).includes(line)]).toEqual([{}, 2 * guard(beside), false]);
    expect(render(beside)).toContain(line);
    // Right of a Hunker Down a card there gives its Guard once.
    expect(turn(act(s, KEY.lay(down!, 2))).named).toEqual({});
    // Laid this turn it says it too, and two of them add up; on that block itself it has nothing to give.
    const two = fight(["counting"], [["counting", 1]]), stone = two.uid[0]!;
    expect(turn(act(two.s, KEY.lay(stone, 0))).named[3]!.times).toBe(3);
    expect(idle(act(two.s, KEY.lay(stone, 3)), stone, "counting")).toBe("It lies on block 4 itself, so nothing there activates more often.");
  });

  it("a Rocking Stone shows the cards on each side, dashed until it is the middle one, and hits as it says", () => {
    const { s, uid: [a, b] } = fight(["brace", "brace"], [["foot", 2]]), stone = Number(Object.keys(turn(s).scales)[0]);
    const chip = (x: DelveState): readonly string[] => /data-scale-of="\d+"( data-counts="false")?.*?data-value-of="scale-left:\d+">(\d+)<.*?data-value-of="scale:\d+">(\d+)</.exec(render(x))!.slice(1).map((y) => y ?? "");
    expect([turn(s).scales[stone], chip(s)]).toEqual([{ op: "balance", left: 0, right: 0, counts: true }, ["", "0", "0"]]);
    const one = act(s, KEY.lay(a!, 0)), both = act(one, KEY.lay(b!, 3));
    expect([chip(one), chip(both)]).toEqual([[' data-counts="false"', "1", "0"], ["", "1", "1"]]);
    expect(render(one)).toContain("One card on its left, none on its right. It is not the middle card, so it hits nobody.");
    const hit = turn(both).dealt[stone]![0]!.amount;
    expect(render(both)).toContain(`It is the middle card, so it hits every foe for ${hit}.`);
    expect([foes(act(one, KEY.work))[0]!.hp, foes(act(both, KEY.work))[0]!.hp]).toEqual([500, 500 - hit]);
  });

  it("a Swinging Gate says over its block who goes to the end of the line, where another foe stands behind him", () => {
    // The first of the pack's fights whose front foe hits it, with one behind.
    const found = [1, 2, 3, 5, 6, 7, 8].map((n) => fight(["hurdle"], [], n)).map(({ s, uid }) => ({ s: act(s, KEY.lay(uid[0]!, 0)), uid: uid[0]! })).find(({ s }) => foes(s).length > 1 && turn(s).after.sent.length > 0)!;
    const { by, foe } = turn(found.s).after.sent.at(-1)!;
    expect([by, render(found.s).includes("to the end of the line.")]).toEqual([found.uid, true]);
    // One more may come in as her turn starts, behind them all.
    const was = foes(found.s).map((e) => e.uid);
    expect(foes(act(found.s, KEY.work)).filter((e) => was.includes(e.uid)).at(-1)!.uid).toBe(foe);
    const alone = fight(["hurdle"]);
    expect(turn(act(alone.s, KEY.lay(alone.uid[0]!, 0))).after.sent).toEqual([]);
  });

  it("Every Weak Spot shows what it comes to after the cards before it, and that it comes to nothing first", () => {
    const { s, uid: [weak, pick, hammer] } = fight(["weakspot", ["pick", 3], ["hammer", 3]]);
    const laid = act(s, KEY.lay(pick!, 0), KEY.lay(hammer!, 1), KEY.lay(weak!, 2));
    const before = [pick!, hammer!].flatMap((x) => turn(laid).dealt[x]!).reduce((n, d) => n + d.amount, 0), half = Math.floor(before / 2);
    expect([face(laid, weak!).first, face(laid, weak!).text]).toEqual([`Hit ${half}`, "half the health the front foe has lost this turn."]);
    expect(foes(act(laid, KEY.work))[0]!.hp).toBe(500 - before - half);
    expect(idle(act(s, KEY.lay(weak!, 0), KEY.lay(pick!, 1)), weak!, "weakspot")).toBe("The front foe has lost no health this turn when it activates, so it hits for nothing.");
  });

  it("a phone draws the same marks, and lists their words with the block", () => {
    const { s, uid: [brace] } = fight(["brace"], [["foot", 1], ["counting", 0]]), page = render(act(s, KEY.lay(brace!, 2)), "phone");
    expect(page).toContain("data-scale-of=");
    expect(page).toContain("×2");
  });
});
