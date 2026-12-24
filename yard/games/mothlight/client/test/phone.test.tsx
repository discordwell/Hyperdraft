// The phone's own parts (client/phone/): where the fight's presses stand at every size a phone has, what a card at rest
// says of itself, and the sea's rest.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { makeMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Clock, DesignBox, GameClient, GameShape, Rect, StatusChip } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { game } from "../../content/index.ts";
import { SOLD } from "../../mechanics/road.ts";
import { fight, play, withEnergy } from "../../test/table.ts";
import client from "../index.tsx";
import { berthOf } from "../berth.ts";
import { topOf } from "../table.tsx";
import { noteFrom, phoneSpots } from "../phone/chart.tsx";
import { makeCalm } from "../phone/calm.ts";
import { chipsIn } from "../phone/figure.tsx";
import { halved } from "../phone/hand.tsx";
import { phoneFight } from "../phone/layout.ts";
import { marksOf } from "../phone/marks.ts";

/** Phones on their side: the narrowest drawn, those named in the plan, a browser's low window, the largest. */
const PHONES = [[667, 375], [712, 304], [740, 360], [756, 293], [844, 390], [932, 430]] as const;
const phoneBox = (w: number, h: number, inset = 0): DesignBox => {
  const r = boxOf({ w, h }, client.forms ?? [], { top: 0, right: inset, bottom: inset === 0 ? 0 : 21, left: inset }, true, client.bleeds);
  if (!r.ok || r.box.form !== "phone") throw new Error(`no phone's box at ${w} by ${h}`);
  return r.box;
};
const apart = (a: Rect, b: Rect) => a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5 || b.y + b.h <= a.y + 0.5;

describe("the fight on a phone", () => {
  for (const [w, h] of PHONES) for (const inset of [0, 47]) {
    if (w - 2 * inset < 700) continue;
    it(`${w} by ${h}${inset > 0 ? " under a notch" : ""}: every press is 44 px of the glass, in the window and off the others`, () => {
      const box = phoneBox(w, h, inset), { size } = box;
      for (const foes of [[1], [1, 2], [1, 2, 3]]) {
        const l = phoneFight(box, foes);
        const pressed = { energy: l.energy, boat: l.boat, turns: l.turns, book: l.book, undo: l.undo, lantern: l.lantern, end: l.end };
        for (const [name, r] of [...Object.entries(pressed), ...l.columns.map((c) => [c.id, c.r] as const)]) {
          expect.soft(Math.min(r.w, r.h) * box.scale, name).toBeGreaterThanOrEqual(43.9);
          expect.soft(r.x >= 0 && r.y >= 0 && r.x + r.w <= size.w && r.y + r.h <= size.h, `${name} in the window`).toBe(true);
        }
        // Regression (2026-12-22): Undo stood 2 px over End turn on the smallest phone, and a thumb aimed at one pressed the other.
        expect.soft((l.end.y - (l.undo.y + l.undo.h)) * box.scale, "Undo over End turn").toBeGreaterThanOrEqual(11);
        const beside = [l.energy, l.boat, l.undo, l.lantern, l.end, l.hand];
        for (const [i, a] of beside.entries()) for (const b of beside.slice(i + 1)) expect.soft(apart(a, b), JSON.stringify([a, b])).toBe(true);
        for (const [i, a] of l.columns.entries()) for (const b of l.columns.slice(i + 1)) expect.soft(apart(a.r, b.r)).toBe(true);
      }
    });
    it(`${w} by ${h}${inset > 0 ? " under a notch" : ""}: ten cards each leave a finger's width in sight`, () => {
      const box = phoneBox(w, h, inset), l = phoneFight(box, [1]), slots = l.slots(10);
      for (const [i, s] of slots.entries()) if (i > 0) expect((s.x - slots[i - 1]!.x) * box.scale).toBeGreaterThanOrEqual(44);
    });
  }
});

/** A foe with every status a foe may carry, all of them two figures long. */
const laden = (n: number): StatusChip[] => ["grit", "exposed", "shaken", "bleeding", "guard", "later"].slice(0, n).map((glyph) => ({ glyph, n: 12, tip: "" }) as StatusChip);

// Regression (2026-12-22): of four foes with four statuses each, the last status of one stood under the next one's first.
it("sets a foe's statuses within its own plate, and counts those there is no room for", () => {
  for (const [w, h] of PHONES) {
    const box = phoneBox(w, h), plate = phoneFight(box, [1, 2, 3, 4]).figures[1]!.plate;
    for (let n = 1; n <= 6; n++) {
      const row = laden(n), { shown, tight } = chipsIn(row, plate.w);
      expect(shown).toBeGreaterThan(0);
      const each = tight === undefined ? 28 : tight === "some" ? 19 : 16;
      expect(shown * (each + 16) + (shown < n ? 20 : 0), `${w} by ${h}, ${n} statuses`).toBeLessThanOrEqual(plate.w);
    }
  }
  expect(chipsIn(laden(2), 210).shown).toBe(2);
  expect(chipsIn(laden(2), 210).tight).toBeUndefined();
});

// Regression (2026-12-22): "+6 health" ran into the name of the stop under Pip.
it("says what a rest gave where no stop and no word stands", () => {
  const box = phoneBox(667, 375), pip = { x: 300, y: 180 };
  const under = { at: { x: 300, y: 235 }, word: "Dark water" }, over = { at: { x: 300, y: 115 }, word: "Fight" };
  const clear = (stops: readonly { readonly at: { x: number; y: number }; readonly word: string }[]) => {
    const { left, top } = noteFrom(pip, "+6 health", stops, box), note = { x: pip.x + left - 40, y: pip.y + top, w: 80, h: 20 };
    for (const { at, word } of stops) for (const r of [{ x: at.x - 18, y: at.y - 18, w: 36, h: 36 }, { x: at.x - word.length * 3.6, y: at.y + 20, w: word.length * 7.2, h: 18 }]) expect(apart(note, r), JSON.stringify([note, r])).toBe(true);
  };
  clear([under]);
  clear([over]);
  clear([under, over]);
});

describe("the chart on a phone", () => {
  for (const [w, h] of PHONES) it(`${w} by ${h}: every stop is a finger's width from the next, over the foot, under the string of lights and off Pip's boat`, () => {
    const box = phoneBox(w, h);
    for (let n = 1; n <= 20; n++) for (const act of [1, 2, 3] as ActNo[]) {
      const { run, ...state } = newRun(game, { seed: seed(n), difficulty: "hard" });
      const { map } = client.engine.observe({ ...state, screen: { screen: "board" }, run: { ...run, act, map: makeMap(game, run, act) } } as GameState).run;
      const spots = Object.entries(phoneSpots(map!, box));
      for (const [i, [id, p]] of spots.entries()) {
        expect.soft(p.y - topOf(box), `${id} under the string`).toBeGreaterThan(20);
        expect.soft(p.x - 22, `${id} off the boat`).toBeGreaterThan(berthOf(box, false).w - 1);
        expect.soft((box.size.h - p.y) * box.scale, `${id} over the foot`).toBeGreaterThan(60 + 20);
        for (const [other, q] of spots.slice(i + 1)) expect.soft(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) * box.scale, `run ${n}, act ${act}: ${id} by ${other}`).toBeGreaterThanOrEqual(43);
      }
    }
  });
});

describe("a card at rest in a phone's hand", () => {
  const cards = Object.values(game.content.cards);
  /** Every card of the game, plain and upgraded, as a deck says it. */
  const told = (): readonly { readonly name: string; readonly text: string }[] => {
    const state = structuredClone(client.frames.scripted().find((f) => f.id === "fight")!.save) as GameState;
    const deck = [0, 1].flatMap((tier) => cards.map((c) => ({ card: c.id, tier, lifetime: "run" }))).map((c, i) => ({ ...c, uid: 900 + i, origin: String(900 + i) }));
    state.run.deck = Object.fromEntries(deck.map((c) => [c.uid, c])) as never;
    return client.engine.observe({ ...state, screen: { screen: "board" } as never }).run.deck;
  };

  it("shows only numbers its own words say", () => {
    const all = told();
    expect(all.length).toBe(cards.length * 2);
    for (const c of all) for (const m of marksOf(c.text)) for (const n of m.n.split("×")) expect(c.text, c.name).toMatch(new RegExp(`\\b${n}\\b|twice|double your`, "i"));
    expect(all.filter((c) => marksOf(c.text).length > 0).length).toBeGreaterThan(all.length / 2);
  });

  it("leaves out what waits for a turn, a card or an if", () => {
    expect(marksOf("Deal 6 damage. If this kills, gain 1 energy. Next turn, draw 2 cards.")).toEqual([{ glyph: "hit", n: "6" }]);
    // Found on a phone, 2026-12-22: the small card promised an energy a dark lantern does not give, and tomorrow's three cards.
    expect(marksOf("Draw 2 cards. While your lantern is lit, put out a light and gain 1 energy.").map((m) => m.glyph)).toEqual(["draw"]);
    expect(marksOf("Gain 6 Block. End your turn with 1 energy: next turn, gain 1 energy and draw 3 cards.").map((m) => m.glyph)).toEqual(["guard"]);
    expect(marksOf("Gain 11 Block. When this burns, draw 2 cards.").map((m) => m.glyph)).toEqual(["guard"]);
    expect(marksOf("Gain 8 Block. Apply 2 Shaken. Draw 1 card.").map((m) => m.glyph)).toEqual(["guard", "shaken", "draw"]);
    expect(marksOf("Take all the Flame every foe has. Then deal 12, 17 or 23 damage to every foe.")).toEqual([{ glyph: "hit", n: "12–23" }]);
    // What has no number says what it is about.
    expect(marksOf("Stays. Eat the Block of every foe. It is yours now.")).toEqual([{ glyph: "guard", n: "" }]);
    expect(marksOf("Put out every light in your lantern. For each, the next hit on you misses, and you gain 3 Flame as it does. Burns.")).toEqual([{ glyph: "lantern-out", n: "" }]);
  });

  it("breaks a long name once at most, and loses no letter", () => {
    for (const c of cards) for (const word of c.name.split(" ")) expect(halved(word).replace("\u00AD", "")).toBe(word);
  });
});

it("lets the sea lie still after a while without a touch, and run on from there, with no leap", () => {
  let now = 0, touched = 0;
  const calm = makeCalm(() => true, () => now, () => touched);
  const run = (ms: number, moving = false) => {
    let sea = calm.at(now, moving), most = 0;
    for (const end = now + ms; now < end; ) {
      now += 16;
      const next = calm.at(now, moving);
      most = Math.max(most, next - sea);
      sea = next;
    }
    return { sea, most };
  };
  expect(run(10_000).sea).toBeCloseTo(10_000, -2);
  expect(calm.rests()).toBe(false);
  const still = run(20_000).sea;
  expect(calm.rests()).toBe(true);
  expect(run(60_000).sea).toBe(still);
  touched = now;
  const again = run(2_000);
  expect(calm.rests()).toBe(false);
  expect(again.most).toBeLessThanOrEqual(16);
  expect(again.sea - still).toBeGreaterThan(1_500);
  run(30_000, true);
  expect(calm.rests()).toBe(false);
});

/** A clock that never moves: a page drawn once. */
const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

const page = (id: string): string => {
  const save = client.frames.scripted().find((f) => f.id === id)?.save;
  if (save === undefined || save === null) throw new Error(`no frame ${id}`);
  return drawn(save);
};
const drawn = (save: unknown, box = phoneBox(844, 390)): string => {
  const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game: client as unknown as GameClient<GameShape>, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Page, { box })));
};

// Regression (750 by 340, 2026-12-22): the cards stood taller than their room, and the last line of each faded over Skip.
it("lays a reward's cards out whole on every phone 340 high or more", () => {
  const { save } = client.frames.scripted().find((f) => f.id === "reward")!;
  for (const [w, h] of [[750, 340], ...PHONES.filter(([, h]) => h >= 340)] as const) {
    const html = drawn(save, phoneBox(w, h));
    expect.soft(html, `${w} by ${h}`).toContain('data-zone="reward"');
    expect.soft(html, `${w} by ${h}`).not.toContain("data-scrolls");
  }
});

it("hangs a run's deal on the line over every page, as a desk does", () => {
  expect(page("fight-deal")).toContain("data-run-deal");
});

it("reads what is offered before it takes it: a tap on a card or a lantern opens it, and only its own button takes it", () => {
  for (const [id, deed] of [["reward", "takeCard"], ["reward-relic", "takeRelic"]] as const) {
    const html = page(id);
    expect(html, id).toContain(`data-opens="${deed}:`);
    expect(html, id).not.toContain(`data-action-key="${deed}:`);
  }
});

it("has every action of a fight under a finger", () => {
  for (const id of ["fight", "fight-choice"]) {
    const html = page(id), { legal } = client.engine.observe(client.frames.scripted().find((f) => f.id === id)!.save as never);
    for (const { key, action } of legal) {
      if (action.t === "play" || action.t === "chooseCard") expect(html, key).toContain(`data-card-uid="${action.card}"`);
      else if (action.t === "endTurn") expect(html).toContain('data-control="end-turn"');
      else expect(html, key).toContain(`data-action-key="${key}"`);
    }
  }
});

it("has every action of the road under a finger, each read before it is made", () => {
  const seen = new Set<string>();
  for (const { id, save } of client.frames.scripted()) {
    if (save === null) continue;
    const { legal, screen } = client.engine.observe(save as never);
    if (screen.view !== "board" && screen.view !== "fence") continue;
    const html = drawn(save);
    for (const { key, action: a } of legal) {
      seen.add(a.t);
      if (a.t === "removeCard") expect(html, `${id}: ${key}`).toContain('data-control="burn"');
      else if (a.t === "mech" && a.payload === SOLD) expect(html, `${id}: ${key}`).toContain('data-control="sell"');
      else if (a.t === "mech" && a.payload.includes(":")) expect(html, `${id}: ${key}`).toContain(`data-opens="ask-${a.payload.split(":")[0]}"`);
      else expect(html.includes(`data-opens="${key}"`) || ((["offDuty", "leaveFence"].includes(a.t) || key === "mech:wick:on") && html.includes(`data-action-key="${key}"`)), `${id}: ${key}`).toBe(true);
    }
  }
  // Which relics the shops of these saves can sell goes by the charts and the purse.
  expect([...seen]).toEqual(expect.arrayContaining(["buyCard", "leaveFence", "mech", "offDuty", "removeCard", "travel"]));
});

it("shows the place of the card the dark has taken from the first hand, until a card is played", () => {
  const dark = fight(Array.from({ length: 12 }, () => "fold"), { room: "2_pier", lit: 0 });
  expect([dark, play(dark, "play:1")].map((state) => drawn(state).includes('data-region="lost-to-dark"'))).toEqual([true, false]);
});

// Regression (750 by 340, 2026-12-23): it lay under the last card of a hand that is a fan, and read "st to the dark".
it("lays the place the dark has taken over the last card, as each card lies over the one before it", () => {
  const dark = fight(Array.from({ length: 12 }, () => "fold"), { room: "2_pier", lit: 0 });
  const html = drawn(dark, phoneBox(750, 340)), layers = [...html.matchAll(/z-index:(\d+)[^>]*>(?=<button[^>]*data-fan="hand")/g)].map((x) => Number(x[1]));
  expect(layers.length).toBeGreaterThan(2);
  expect(Number(/data-region="lost-to-dark"[^>]*z-index:(\d+)/.exec(html)?.[1])).toBe(Math.max(...layers) + 1);
});

// Regression (750 by 340, 2026-12-23): the middle lantern stood over "Take one with you", the first words of a run.
it("heads the lanterns in the strip on a phone too low to stand them under it", () => {
  const first = client.engine.newRun({ seed: 3, difficulty: "regular", variant: null }, client.engine.profiles.fresh);
  for (const [w, h] of [[750, 340], ...PHONES] as const) {
    const html = drawn(first, phoneBox(w, h));
    expect.soft(html, `${w} by ${h}`).toContain("Take one with you");
    expect.soft(html.includes('data-strip=""'), `${w} by ${h}`).toBe(h < 390);
  }
});

// The owner, 2026-12-24 (brief 5.148): "we should show highlights of the acceptable positions".
it("marks every foe a card picked up can go to and says what it would do there, one that would fall another way, and none for a card of the sea", () => {
  const two = (room: string) => fight(["beam", "fold", "fold", "fold", "fold"], { room, foes: [1, 400] });
  const carried = (uid: number, state = two("1_pool")): readonly { readonly place: string; readonly said: string | null; readonly frame: readonly string[]; readonly light: string }[] => {
    drags.set({ uid, from: "hand", x: 400, y: 320, grab: { x: 0, y: 0 }, w: 93, h: 114, over: null });
    try {
      const html = drawn(state);
      return [...html.matchAll(/data-column-of="(e\d+)"[^>]*style="([^"]*)"/g)].map(([, place, style]) => ({ place: place!, said: new RegExp(`data-outcome="${place}"[^>]*><span>([^<]*)`).exec(html)?.[1] ?? null, frame: style!.match(/border(-style|-width)?:[^;]*/g) ?? [], light: /box-shadow:([^;]*)/.exec(style!)?.[1] ?? "" }));
    } finally {
      drags.set(null);
    }
  };
  const aimed = carried(1), sea = carried(2);
  expect(aimed.map((x) => [x.said, x.light !== ""])).toEqual([["−10 falls", true], [expect.stringMatching(/^−[1-9]/), true]]);
  expect(aimed[0]!.light).not.toBe(aimed[1]!.light);
  expect(sea.map((x) => [x.said, x.light])).toEqual([[null, ""], [null, ""]]);
  // On the pier the bollard takes the first card, so the crab is no place for it.
  expect(carried(1, two("1_pier")).map((x) => [x.said, x.light !== ""])).toEqual([[expect.stringMatching(/^−[1-9]/), true], [null, false]]);
  // Said in the same words with the light and without it: else React took the words away with the light, and a white frame stood round every foe.
  expect(sea.map((x) => x.frame)).toEqual(aimed.map((x) => x.frame));
});

it("strikes through the hits that will miss, as the desk does", () => {
  const out = play(withEnergy(fight(["blowout", "fold", "fold"], { room: "1_quay", lit: 3 }), 3), "play:1");
  expect(drawn(out).match(/data-chip-misses=""/g)).toHaveLength(1);
});
