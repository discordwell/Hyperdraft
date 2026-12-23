// The cards round (2026-12-22; "the hand shows it"): what the row as laid does with the cards left in the hand and the
// blocks left empty is on them before Work is pressed (client/left.tsx, turn.tsx `leftOf`), and it is what the Work then
// does. While a card that acts on the hand is held, what laying it would do shows.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { RelicId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { idleWords } from "../course.tsx";
import { handChips, leftShown, nth } from "../left.tsx";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { faceLine } from "../table.tsx";
import type { CourseTurn, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const BOXES = { desk: { w: 1280, h: 800 }, phone: { w: 750, h: 340 } } as const;

function render(state: DelveState, box: keyof typeof BOXES = "desk", aim: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  const b = boxFor(BOXES[box], box);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The meadow's first fight, its hand made `kinds`, left to right, and the row laid as `[place in the hand, block]`. */
function dealt(kinds: readonly (KindKey | "rubble")[], lays: readonly (readonly [number, number])[], relics: readonly string[] = []): { readonly s: DelveState; readonly uids: readonly number[] } {
  const inner = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: relics as RelicId[], flags: [], hp: 70 }, 3);
  if (inner.screen.screen !== "encounter") throw new Error("no fight");
  const uids = inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
  if (uids.length < kinds.length) throw new Error(`a hand of ${uids.length}`);
  const deck = { ...inner.run.deck } as Record<number, (typeof inner.run.deck)[keyof typeof inner.run.deck]>;
  uids.forEach((uid, i) => (deck[uid] = { ...deck[uid]!, card: kinds[i] === "rubble" ? game.content.hardJunk : kindId((kinds[i] as KindKey | undefined) ?? "brace") }));
  let s: DelveState = { inner: { ...inner, run: { ...inner.run, deck: deck as typeof inner.run.deck } }, row: [] };
  for (const [i, at] of lays) {
    const r = engine.step(s, KEY.lay(uids[i]!, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return { s, uids };
}
const turnOf = (s: DelveState): CourseTurn => engine.observe(s).turn!;
/** The marks a drawn page wears on each card of the hand: its glyph and what stands beside it. */
const marks = (page: string, uid: number): string[] => {
  const from = page.indexOf(`data-hand-card="${uid}"`);
  const next = page.indexOf("data-hand-card=", from + 20);
  return [...page.slice(from, next < 0 ? undefined : next).matchAll(/data-left="([a-z]+)"[^>]*aria-label="([^"]*)"/g)].map((m) => `${m[1]}: ${m[2]}`);
};
const handAfter = (s: DelveState): number[] => {
  const r = engine.step(s, KEY.work);
  if (!r.ok || r.state.inner.screen.screen !== "encounter") throw new Error("the fight ended");
  return r.state.inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
};

describe("the cards left in the hand", () => {
  it("Set Aside laid: the cards that will stay wear it, with the tier they gain, at the desk and on a phone, and they stay", () => {
    const { s, uids } = dealt(["aside", "brace", "pick", "wall", "pick", "brace"], [[0, 0], [1, 1]]);
    const stays = [uids[2]!, uids[3]!];
    expect(turnOf(s).left).toEqual({ stay: stays.map((uid) => ({ uid, up: 1 })), fires: [], gone: [] });
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect(uids.slice(2).map((u) => marks(page, u).length)).toEqual([1, 1, 0, 0]);
      expect(marks(page, stays[0]!)).toEqual(["kept: Stays in your hand. After this Work it stays in your hand for next turn, a level higher for the rest of the fight."]);
    }
    expect(handAfter(s).slice(0, 2)).toEqual(stays);
  });

  // Regression (a fresh player, 2026-12-22): in the hand Ambush said its 15 with nobody there for it to hit.
  it("a card that names a kind of foe with none there says so on the drawn hand, its number 0", () => {
    const { s, uids } = dealt(["ambush", "pick"], []);
    // On a phone the hand shows a card's name, and its number and words as it is held.
    for (const [box, aim] of [["desk", null], ["phone", uids[0]!]] as const) expect(render(s, box, aim), box).toContain("Every foe here now was here from the start.");
    const page = render(s), from = page.indexOf(`data-hand-card="${uids[0]}"`), card = page.slice(page.indexOf(">", from) + 1, page.indexOf("data-hand-card=", from + 20));
    // The name, then the number: its tier is cut in the frame and no longer a number on the face (2026-12-23).
    expect(card.replace(/<[^>]*>/g, "").replace(/\s+/g, " ")).toMatch(/^Ambush *0 /);
  });

  it("a Salt Pouch marks its card with nothing laid, and says no tier", () => {
    const { s, uids } = dealt(["pick", "brace"], [], ["delve_saltpouch"]);
    expect(marks(render(s), uids[0]!)).toEqual(["kept: Stays in your hand. After this Work it stays in your hand for next turn."]);
    expect(handAfter(s)[0]).toBe(uids[0]);
  });

  it("Bright as Day laid: the attacks that will fire wear their place in the order, and the forecast's foes take their hits", () => {
    const { s, uids } = dealt(["lamp", "noon", "pick", "brace", "mattock", "lamp"], [[0, 0], [1, 1], [5, 2]]);
    const t = turnOf(s);
    expect(t.left.fires.map((f) => f.uid)).toEqual([uids[4], uids[2]]);
    const page = render(s);
    expect(marks(page, uids[4]!)).toEqual([`fires: Activates from your hand. After this Work it activates from your hand, 1st, at level ${t.left.fires[0]!.tier} (${t.left.fires[0]!.tier === 1 ? "stone" : "bluesilver"}).`]);
    expect(marks(page, uids[2]!)[0]).toContain(", 2nd, at level");
    expect(marks(page, uids[3]!)).toEqual([]);
    const without = turnOf(dealt(["lamp", "brace", "pick", "brace", "mattock", "lamp"], [[0, 0], [1, 1], [5, 2]]).s);
    expect(t.after.foes[0]!.hp).toBeLessThan(without.after.foes[0]!.hp);
  });

  // 2026-12-22, asked for in these words: "the edges in the hand that will fire lift a little and light up as soon as the
  // row is laid that way, in the order they will fire", and "whatever breaks the row puts their light out at once".
  it("Edge on Edge: the hand's edges that will fire are lit in their order as the row lies, one goes dark as a card breaks it, and the forecast's foes take their hits", () => {
    const kinds = ["edgeonedge", "pick", "pick", "brace", "hammer", "mattock"] as const;
    const lit = (page: string, uids: readonly number[]) => uids.flatMap((uid, i) => {
      const from = page.indexOf(`data-hand-card="${uid}"`), next = page.indexOf("data-hand-card=", from + 20);
      const k = from < 0 ? null : /data-will-fire="(\d+)"/.exec(page.slice(from, next < 0 ? undefined : next));
      return k === null ? [] : [[kinds[i], Number(k[1])]];
    });
    for (const box of ["desk", "phone"] as const) {
      const on = (...lays: (readonly [number, number])[]) => { const { s, uids } = dealt(kinds, lays); return lit(render(s, box), uids); };
      expect(on([0, 0])).toEqual([]);
      expect(on([0, 0], [1, 1])).toEqual([["mattock", 1]]);
      expect(on([0, 0], [1, 1], [2, 2])).toEqual([["hammer", 2], ["mattock", 1]]);
      expect(on([0, 0], [1, 1], [3, 2], [2, 3])).toEqual([["mattock", 1]]);
      expect(on([0, 0], [3, 1], [1, 2], [2, 3])).toEqual([]);
    }
    const { s } = dealt(kinds, [[0, 0], [1, 1], [2, 2]]), r = engine.step(s, KEY.work);
    if (!r.ok || r.state.inner.screen.screen !== "encounter") throw new Error("the fight ended");
    const after = turnOf(s).after.foes, plain = turnOf(dealt(kinds, [[3, 0], [1, 1], [2, 2]]).s).after.foes;
    const left = r.state.inner.screen.enc.enemies;
    const sum = (xs: readonly { readonly hp: number }[]) => xs.reduce((n, x) => n + x.hp, 0);
    expect(sum(after)).toBeLessThan(sum(plain));
    expect(after.filter((f) => !f.down).map((f) => [f.uid, f.hp])).toEqual(left.filter((e) => after.some((f) => f.uid === (e.uid as number))).map((e) => [e.uid, e.hp]));
  });

  it("while a card that acts on the hand is held, the hand shows what laying it would do; any other card held leaves the row's own", () => {
    const { s, uids } = dealt(["aside", "pick", "brace", "brace"], []);
    const t = turnOf(s);
    expect([leftShown(t, null)!.stay, leftShown(t, uids[1]!)!.stay, leftShown(t, uids[0]!)!.stay.map((x) => x.uid)]).toEqual([[], [], [uids[1], uids[2]]]);
    expect(marks(render(s, "desk", uids[0]!), uids[1]!).length).toBe(1);
    expect(marks(render(s), uids[1]!)).toEqual([]);
  });

  it("Clear the Rubble laid: every Rubble in the hand is marked as leaving the fight, and it leaves", () => {
    const { s, uids } = dealt(["clear", "rubble", "pick", "rubble"], [[0, 0]]);
    expect([1, 2, 3].map((i) => marks(render(s), uids[i]!))).toEqual([1, 0, 1].map((n) => (n === 0 ? [] : ["exhausted: Leaves the fight. This Work takes it out of the fight."])));
    const r = engine.step(s, KEY.work);
    if (!r.ok || r.state.inner.screen.screen !== "encounter") throw new Error("the fight ended");
    expect(r.state.inner.screen.enc.piles.exhausted).toEqual(expect.arrayContaining([uids[1], uids[3]]));
  });

  it("Bright as Day says what it does on its block as in the hand: the hits it brings are other cards' own", () => {
    const line = (dealt?: []) => faceLine(KINDS.noon.course, 1, 1, COURSE_TUNING, undefined, dealt);
    expect(line([])).toBe(line());
    expect(line()).toContain("{glyph:lamp}");
  });

  it("a card both kept and thrown wears both, its throw first; the order is said as a person says it", () => {
    expect(handChips({ stay: [{ uid: 7, up: 2 }], fires: [{ uid: 7, tier: 2, times: 2 }], gone: [] }, 7).map((c) => [c.glyph, c.mark])).toEqual([["fires", "1st"], ["kept", "+2"]]);
    expect([1, 2, 3, 4, 11, 12, 21].map(nth)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "21st"]);
  });
});

describe("the blocks left empty", () => {
  it("each empty block a Leave a Gap counts is marked while it is laid, by the Work's own count", () => {
    const { s, uids } = dealt(["gap", "pick", "brace"], [[0, 0], [1, 3]]);
    expect(turnOf(s).gaps).toEqual({ 1: uids[0], 2: uids[0] });
    const page = render(s);
    expect([1, 2].map((b) => new RegExp(`data-marks-at="${b}"[^]*?An empty block that counts`).test(page))).toEqual([true, true]);
    expect(turnOf(dealt(["gap", "pick"], [[0, 0], [1, 1]]).s).gaps).toEqual({});
  });

  it("Sand the Blocks: the blocks it will sand are marked now, and next turn each sanded block says what a card laid there gains", () => {
    const { s } = dealt(["salt", "brace", "brace"], [[0, 0], [1, 1]]);
    const after = turnOf(s).after.sand;
    expect(Object.keys(after)).toEqual(["0", "2", "3"]);
    expect(render(s)).toContain(`This block is sanded: the card laid here next turn gains ${after[2]} levels.`);
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    expect(turnOf(r.state).course.blocks.map((b) => b.sand ?? 0)).toEqual([after[2], 0, after[2], after[2]]);
    for (const box of ["desk", "phone"] as const) expect(render(r.state, box)).toContain(`The card laid here this turn gains ${after[2]} levels.`);
  });
});

describe("a card that finds nothing says so before Work, in words of its own", () => {
  it("Clear the Rubble with no card left, Crust of Bread with nothing lost, Bright as Day with no light", () => {
    const { s, uids } = dealt(["noon", "crust", "pick"], [[0, 0], [1, 1]]);
    const said = turnOf(s).idle.filter((x) => x.why === "empty").map((x) => idleWords(x, KINDS[x.uid === uids[0] ? "noon" : "crust"].course).line);
    expect(said).toEqual(["No light is lit, or no card that hits is left in your hand, so nothing activates from it.", "The foes' last turn took nothing from you or your walls, so it heals nothing and hits for nothing."]);
    expect(idleWords({ at: 0, uid: 1, why: "empty" }, KINDS.clear.course).line).toBe("No card is left in your hand as it activates, so it hits for nothing.");
    expect(idleWords({ at: 0, uid: 1, why: "empty" }, KINDS.burst.course).line).toBe("You dig no ore this Work, and have dug none beyond the seam's own, so it hits for nothing.");
  });
});
