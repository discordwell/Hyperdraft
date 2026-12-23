// What the walls and stones of the cards round change shows on the thing they change, before Work (2026-12-22): the
// Guard a Standing Stone keeps on Wren's tag, a Buttress's hit back on the foe's, the cards counted over a Counting
// Stones, a Rocking Stone's count, an arrival put off a turn at the rim, and a wall that comes back.
// Each is held to what the press then does.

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
import type { CourseState, NoiseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { HERO, KEY } from "../shape.tsx";
import { laidWords, rowFace } from "../course.tsx";
import { standsDo } from "../table.tsx";
import type { CourseView } from "../../mechanics/course/words.ts";
import { tierName } from "../../mechanics/course/words.ts";

function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

type Stands = readonly [KindKey, number, number?, number?];
/** The Woken Bear's fight, lit, with these cards in the hand and these things standing (kind, block, health, number), `told` arrivals on their way, and the bear at `hp`. */
function bear(hand: readonly KindKey[], stands: readonly Stands[] = [], told = 0, hp?: number): { readonly s: DelveState; readonly hand: readonly number[] } {
  const deck = [...hand, ...stands.map(([k]) => k)].map((k) => ({ card: kindId(k), upgraded: false, tier: 1 }));
  const inner = structuredClone(encounterState(game, { caseId: fightId(4), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3));
  if (inner.screen.screen !== "encounter") throw new Error("no fight");
  const enc = inner.screen.enc;
  if (hp !== undefined) Object.assign(enc.enemies[0]!, { hp, maxHp: hp });
  const uids = Object.keys(inner.run.deck).map(Number).sort((a, b) => a - b);
  const mine = uids.slice(0, hand.length);
  const piles = enc.piles as unknown as Record<string, unknown>;
  piles["hand"] = mine.map((uid) => ({ uid, paired: false }));
  piles["unseen"] = [];
  const c = enc.mech![COURSE] as unknown as { -readonly [K in keyof CourseState]: CourseState[K] };
  c.litAlways = true;
  c.built = stands.map(([k, at, health = 0, n = 0], i) => ({ uid: uids[hand.length + i]!, card: kindId(k), tier: 1, at, width: 1, health, flat: false, n }));
  const noise = enc.mech![NOISE] as unknown as { told: NoiseState["told"] };
  noise.told = Array.from({ length: told }, () => ({ kind: (enc.mech![NOISE] as unknown as NoiseState).sends, level: 1, due: enc.turn + 1 }));
  return { s: { inner, row: [] }, hand: mine };
}

function act(s: DelveState, ...keys: readonly string[]): DelveState {
  for (const k of keys) {
    const r = engine.step(s, k as never);
    if (!r.ok) throw new Error(`${k}: ${r.reason}`);
    s = r.state;
  }
  return s;
}
const foe = (s: DelveState): EncounterView["enemies"][number] => (engine.observe(s).inner.screen as EncounterView).enemies[0]!;
const guard = (s: DelveState): number => (engine.observe(s).inner.screen as EncounterView).block;
/** The number on the element that holds `attr`: its first plain span, past its glyph. */
const numberOn = (page: string, attr: string): string | null => {
  const at = page.indexOf(attr);
  return at < 0 ? null : (/<span>([^<]*)<\/span>/.exec(page.slice(at))?.[1] ?? null);
};

describe("the walls' and stones' marks before Work", () => {
  it("Wren's tag draws the Guard a Standing Stone keeps, and her next turn starts with it", () => {
    const { s, hand } = bear(["rampart", "brace", "brace", "digin"], [["standing", 0]]);
    const laid = act(s, KEY.lay(hand[3]!, 1), KEY.lay(hand[1]!, 2));
    const kept = engine.observe(laid).turn!.after.hero.kept;
    expect(kept).toBeGreaterThan(0);
    const page = render(laid);
    expect(numberOn(page, `data-after-kept="${HERO}"`)).toBe(String(kept));
    expect(page).toContain(`You start your next turn with ${kept} of it.`);
    expect(guard(act(laid, KEY.work))).toBe(kept);
    expect(render(bear(["brace"]).s)).not.toContain("data-after-kept");
  });

  it("the foe's tag draws what a Buttress hits it back for", () => {
    const { s } = bear(["brace"], [["buttress", 0], ["wall", 1, 60]]);
    const back = engine.observe(s).turn!.after.foes[0]!.back;
    expect(back.length).toBeGreaterThan(0);
    const all = back.reduce((a, b) => a + b, 0);
    const page = render(s);
    expect(numberOn(page, `data-after-back="`)).toBe(`-${all}`);
    expect(page).toContain("It strikes your walls and is hit back");
    expect(foe(s).hp - foe(act(s, KEY.work)).hp).toBe(all);
  });

  it("under Stop Hitting Yourself the foe's tag draws all that what she stops hits it back for, the part her Guard stops too", () => {
    const { s: plain, hand } = bear(["brace"], [["wall", 1, 60]]);
    const s = act({ ...plain, inner: { ...plain.inner, run: { ...plain.inner.run, tuning: "deal-stop-hitting-yourself" } } }, KEY.lay(hand[0]!, 0));
    const after = engine.observe(s).turn!.after.foes[0]!;
    expect(after.back).toHaveLength(2);
    const all = after.back.reduce((a, b) => a + b, 0);
    const page = render(s);
    expect(numberOn(page, `data-after-back="`)).toBe(`-${all}`);
    expect(page).toContain(`What you stop of its move hits it back 2 times, for ${all} in all.`);
    expect(page).not.toContain("It strikes your walls and is hit back");
    expect(foe(s).hp - foe(act(s, KEY.work)).hp).toBe(all);
  });

  it("a Counting Stones draws the cards it has counted as the row is laid, and the fourth card's mark says it fires twice", () => {
    const { s, hand } = bear(["brace", "pick"], [["counting", 0, 0, 2]]);
    const stone = (engine.observe(s).inner.run.deck.find((c) => c.card === kindId("counting"))!.uid as unknown) as number;
    const at = (x: DelveState) => engine.observe(x).turn!.scales[stone];
    expect(at(s)).toEqual({ op: "countLaid", count: 2, of: 4, times: 2 });
    expect(render(s)).toContain("Counting Stones: 2 of 4. Of the next 2 cards you lay to its right, the last activates twice.");
    const one = act(s, KEY.lay(hand[0]!, 1));
    expect(at(one)).toMatchObject({ count: 3 });
    expect(render(one)).toContain("The next card you lay to its right activates twice.");
    const two = act(one, KEY.lay(hand[1]!, 2));
    expect(at(two)).toMatchObject({ count: 0 });
    expect(engine.observe(two).turn!.fires.filter((f) => f.uid === hand[1]).map((f) => f.times)).toEqual([1, 2]);
  });

  it("a Rocking Stone laid beside a Cairn shows the hit of two, Drive Home after it counts both, and they are what the foe takes", () => {
    const { s, hand } = bear(["foot", "drive"], [["wall", 0, 10], ["cairn", 3]], 0, 200);
    const laid = act(s, KEY.lay(hand[0]!, 1), KEY.lay(hand[1]!, 2));
    const turn = engine.observe(laid).turn!;
    expect(turn.dealt[hand[0]!]!.map((d) => d.amount)).toEqual([10]);
    expect(turn.scales[hand[1]!]).toEqual({ op: "hitStanding", count: 2, times: 4 });
    const all = [...turn.dealt[hand[0]!]!, ...turn.dealt[hand[1]!]!].reduce((a, d) => a + d.amount, 0);
    expect(foe(act(laid, KEY.work)).hp).toBe(foe(s).hp - all);
  });

  it("an arrival a Brace the Door puts off wears it at the rim, and one held back before does not", () => {
    const { s, hand } = bear(["door", "door", "brace"], [], 1);
    expect(render(s)).not.toContain("data-held-back");
    const laid = act(s, KEY.lay(hand[0]!, 0));
    const page = render(laid);
    expect(page).toContain("data-held-back");
    expect(page).toContain("Held back a turn, it comes in");
    const next = engine.observe(laid).turn!.after.noise!.told[0]!;
    const now = engine.observe(s).turn!.noise!.told[0]!;
    expect(next.turns).toBe(now.turns + 1);
  });

  it("a wall a Rebuild throws says it comes back, laid now or standing, and no chip gives it a health", () => {
    const { s, hand } = bear(["wall"], [["rebuild", 1]]);
    const laid = render(act(s, KEY.lay(hand[0]!, 0)));
    expect(laid).toContain("Your Work throws it: Drystone Wall comes back to your hand next turn, a level higher.");
    expect(laid).not.toContain("Drystone Wall has 0 health");
    const stood = render(bear(["brace"], [["wall", 0, 10], ["rebuild", 1]]).s);
    expect(stood).toContain("Your Work throws it: Drystone Wall comes back to your hand next turn, a level higher.");
    expect(stood).not.toContain("Drystone Wall has 0 health");
  });

  it("a Turf Wall beside a card that hits says before Work the hit it deals and what is left of it, and the press leaves it so", () => {
    const { s, hand } = bear(["pick", "brace"], [["turf", 2, 40]], 0, 500);
    expect(render(act(s, KEY.lay(hand[1]!, 1)))).not.toContain("In this Work it hits");
    const laid = act(s, KEY.lay(hand[0]!, 1));
    const page = render(laid);
    expect(page).toContain("In this Work it hits for 40, and loses half its health.");
    expect(page).toContain("Turf Wall has 25 health. The hit takes 20 from it.");
    // And over the wall itself (2026-12-22: the foe's number and the wall's went down, and nothing at the wall said why); a card that hits nobody puts nothing there.
    const mark = (x: string): string | undefined => /data-glyph="hit".*?<span>(\d+)<\/span>/.exec(x.split("data-marks-at=").find((row) => row.startsWith('"2"')) ?? "")?.[1];
    expect([mark(page), mark(render(act(s, KEY.lay(hand[1]!, 1))))]).toEqual(["40", undefined]);
    expect(foe(act(laid, KEY.work)).hp).toBe(500 - 5 - 40);
  });

  it("each wall a Rob the Walls takes from says before Work what it is left with and what the hit takes, and the press leaves it so", () => {
    // 5 mends to 10 and is left with the 5 it has now, so its number alone would say nothing.
    const { s, hand } = bear(["behindwall"], [["wall", 0, 20], ["wall", 1, 5]], 0, 500);
    const laid = act(s, KEY.lay(hand[0]!, 2));
    const page = render(laid);
    expect(page).toContain("Drystone Wall has 13 health. The hit takes 12 from it.");
    expect(page).toContain("Drystone Wall has 5 health. The hit takes 5 from it.");
    const { walls, foes } = engine.observe(laid).turn!.after;
    expect(walls.map((w) => [w.at, w.health, w.robbed])).toEqual([[0, 13, 12], [1, 5, 5]]);
    expect(foes[0]!.hp).toBe(500 - 5 - 12 - 5);
    const worked = act(laid, KEY.work);
    expect(foe(worked).hp).toBe(foes[0]!.hp);
    const stands = ((engine.observe(worked).inner.screen as EncounterView).mech![COURSE] as unknown as { blocks: readonly { at: number; stands: { health: number } | null }[] }).blocks;
    expect(walls.map((w) => stands.find((b) => b.at === w.at)?.stands?.health ?? 0)).toEqual(walls.map((w) => w.left));
    expect(render(s)).not.toContain("The hit takes");
  });

  it("the front foe's tag says what the Guard left hits it for after Get Behind the Wall, and not without it", () => {
    const { s, hand } = bear(["getbehind", "brace"], [["wall", 5, 90]]);
    const laid = act(s, KEY.lay(hand[0]!, 0));
    // The Guard left is what the foe's own move leaves of it: read off the forecast, and held to what the press takes after the Work.
    const { hp, guarded: left = 0 } = engine.observe(laid).turn!.after.foes[0]!;
    expect(left).toBeGreaterThan(0);
    const page = render(laid);
    expect(numberOn(page, `data-after-guarded="`)).toBe(`-${left}`);
    expect(page).toContain(`Then the Guard you have left hits it for ${left}.`);
    expect(hp - foe(act(laid, KEY.work)).hp).toBe(left);
    expect(render(act(s, KEY.lay(hand[1]!, 0)))).not.toContain("data-after-guarded");
  });

  it("a wall the foes' hits bring down says so, and that a Rebuild gives it back", () => {
    const { s } = bear(["brace"], [["rebuild", 0], ["wall", 1, 1]]);
    // The Work gives the wall its gain first; the bear's hit takes the rest.
    const wall = engine.observe(s).turn!.after.walls[0]!;
    const down = wall.left === 0;
    const page = render(s);
    expect(page.includes("It comes back to your hand next turn, a level higher.")).toBe(down);
    expect(down, "the bear's hit is more than the wall holds").toBe(true);
    const alone = bear(["brace"], [["wall", 1, 1]]).s;
    expect(render(alone)).toContain("Then the foes&#x27; hits bring it down.");
    expect(render(alone)).not.toContain("It comes back to your hand");
    // A wall laid this turn says it over its card, though it stands with what its face shows; a Turf Wall lies flat and stays.
    const { s: bare, hand } = bear(["throughstone", "turf"], [["rebuild", 0]]);
    const fresh = act(bare, KEY.lay(hand[0]!, 1));
    expect(render(fresh)).toContain("The foes&#x27; hits break it: Through-Stone comes back to your hand next turn, a level higher.");
    expect(engine.observe(act(fresh, KEY.work)).inner.screen).toMatchObject({ hand: expect.arrayContaining([expect.objectContaining({ uid: hand[0] })]) });
    expect(render(act(bare, KEY.lay(hand[1]!, 1)))).not.toContain("Turf Wall comes back to your hand");
  });
});

// Regression (2026-12-22, a fresh player): Shim laid before Mother Lode, the stairs over it said tier 4 and "The higher the
// tier, the bigger its numbers", its face stayed at its own metal's count, and the next Work counted by that.
describe("a card lifted before it stands", () => {
  const TIER = 3;
  const raised = `This Work raises it to ${tierName(TIER)}.`;
  /** What a laid card's own words say of the lift. */
  const words = (x: DelveState, uid: number): string => ((o) => laidWords(o, uid, rowFace(o, uid)!.said).line)(engine.observe(x));
  it.each([["motherlode", "count each ore you dig twice", "count each ore you dig 4 times", "count each ore you dig 4 times"], ["cart", "brings one more", "brings 3 more", "brings 3 more"]] as const)("%s shows the count it is lifted to, and stands at it in the Works after", (key, plain, lifted, says) => {
    const { s, hand } = bear(["shim", key, "brace"]);
    const face = (x: DelveState) => rowFace(engine.observe(x), hand[1]!)!.face.text;
    expect(face(act(s, KEY.lay(hand[1]!, 1)))).toContain(plain);
    const laid = act(s, KEY.lay(hand[0]!, 0), KEY.lay(hand[1]!, 1));
    expect(face(laid)).toContain(lifted);
    expect(words(laid, hand[1]!)).toContain(raised);
    // The turn after, by its own words, where it stands.
    const o = engine.observe(act(laid, KEY.work));
    const course = (o.inner.screen as EncounterView).mech![COURSE] as CourseView;
    expect([...course.beside, ...course.blocks.flatMap((b) => b.stands ?? [])]).toEqual([expect.objectContaining({ uid: hand[1], lift: TIER - 1 })]);
    expect(render(act(laid, KEY.work))).toContain(says);
  });

  it("a card whose numbers go by its own metal says before Work that the tier changes none", () => {
    const { s, hand } = bear(["shim", "cairn", "topple"]);
    for (const [card, says] of [[hand[1]!, "The level changes none of its numbers."], [hand[2]!, "Some of its numbers grow with the level, and the rest stay as they are."]] as const) {
      const said = words(act(s, KEY.lay(hand[0]!, 0), KEY.lay(card, 1)), card);
      expect([said.includes(raised), said.includes(says)], said).toEqual([true, true]);
    }
  });

  it("what stands lifted says the tier it stands at", () => {
    const { s, hand } = bear(["shim", "motherlode"]);
    const o = engine.observe(act(s, KEY.lay(hand[0]!, 0), KEY.lay(hand[1]!, 1), KEY.work)).inner;
    const card = o.run.deck.find((c) => (c.uid as unknown as number) === hand[1])!;
    const said = (lift: number | undefined, firesAt: number | null) => standsDo(card, { uid: hand[1]!, tier: 1, ...(lift === undefined ? {} : { lift }) }, o, firesAt);
    expect(said(2, null)).toMatch(/^It stands at lake-iron\. .*count each ore you dig 4 times/);
    expect(said(2, 2), "a time below it changes nothing").toBe(said(2, null));
    expect(said(2, 4)).toMatch(/^This Work raises it to roots-metal\. .*count each ore you dig 5 times/);
    expect(said(undefined, null)).toBe(card.text);
  });
});
