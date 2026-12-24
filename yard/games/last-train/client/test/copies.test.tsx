// The Copy Works on the page: at each notch of the lever its signs and the share under each copy show what it then does; a
// copy stands under its carriage as long as the rules have it, at every size of page; and its casting, its strike and its
// fall are played in that order.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Beat, GameShape, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { KILL_GAP, blowPause } from "../../../../packages/shell/src/stage/weight.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { chipsAt, meantOnPhone, shownAhead } from "../ahead.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { FALLS, valueAt } from "../rail/falls.ts";
import { FLATCARS_MOST, trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { enemyPlate, endsOf } from "../table.tsx";
import type { FoePlace, LtState, Model, Shape } from "../shape.tsx";
import { ART, FIG } from "../shape.tsx";
import { GIVES } from "../blow.ts";
import { copyRect, copyWords } from "../copied.tsx";
import { aspectOf } from "../art.tsx";
import { elements } from "./elements.ts";
import { PHONES, boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const WORKS = FIG.foe(1);

/** Its fight on Hard as it opens, with those carriages coupled from the front and a hand of one kind. */
function works(cars: readonly CardKey[], hand: CardKey = "brace"): LtState {
  const deck = [...cars, ...Array.from({ length: 24 }, () => hand)];
  const s = fightStart(game, { caseId: fight("a2_copies"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [on, rest] = [all.slice(0, cars.length), all.slice(cars.length)];
    const held = es.enc.piles.hand.map((h, i) => ({ ...h, uid: rest[i]! }));
    Object.assign(es.enc.piles, { hand: held, exhausted: [...on], discard: [], unseen: [], window: rest.slice(held.length) });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
  }, game);
  return { inner, seam: [] };
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
const keyOf = (s: LtState, notch: keyof typeof KEY) => endsOf(modelOf(s).legal)[KEY[notch]]!;
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};
const drawn = (s: LtState) => {
  const store = storeOf(s);
  return elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) }))));
};
const copiesOn = (s: LtState): string[] => drawn(s).flatMap((e) => e.attrs["data-copy-of"] ?? []);
const emptyOn = (s: LtState): string[] => drawn(s).flatMap((e) => e.attrs["data-no-copy"] ?? []);
const sharesOn = (s: LtState): number[] => drawn(s).flatMap((e) => (e.attrs["data-copy-gives"] === undefined ? [] : [Number(e.attrs["data-copy-gives"])]));

const TRAIN = ["slag_shot", "headbutt", "brace"] as const;
/** The turn after a Wide open pulled as it casts: the carriages are alight, and burn up as this turn ends. */
const alight = (): LtState => {
  const third = step(step(works(TRAIN), "endTurn:").state, "endTurn:").state;
  return step(third, keyOf(third, "wide")).state;
};

describe("the Copy Works' signs", () => {
  it("show its own part of the hit it lands and how many it casts, at each notch of the lever", () => {
    const [casts, strikes] = [works(TRAIN), step(works(TRAIN), "endTurn:").state];
    const seen = new Set<string>();
    for (const [name, s] of [["casts", casts], ["strikes", strikes]] as const) {
      for (const notch of ["end", "highball", "wide"] as const) {
        const m = modelOf(s);
        const { screen } = m.obs!.inner;
        if (screen.view !== "encounter") throw new Error("no fight");
        const signs = enemyPlate(screen.enemies[0]!, null, false, [], shownAhead(m, { on: "lever", notch, turn: screen.turn }, null)).intent!.chips;
        const events = flat(step(s, keyOf(s, notch)).log as never) as readonly GameEvent[];
        const lands = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
        const cast = events.filter((e) => e.e === "mech" && e.ev === "cast").length;
        const where = `${name}, ${notch}: ${JSON.stringify(signs.map((c) => [c.glyph, c.n]))}`;
        // Regression (three readers of the page, 2026-12-24): the sword had the copies' shares in it, each stood on its copy too, and two of the three added them twice.
        const given = events.reduce((n, e) => n + (e.e === "mech" && e.ev === "gives" ? e.n : 0), 0);
        expect(signs.filter((c) => c.glyph === "hit").map((c) => c.n! + given), where).toEqual(lands);
        if (name === "strikes") expect(given, where).toBeGreaterThan(0);
        expect(signs.filter((c) => c.glyph === "cast").map((c) => c.n ?? 0), where).toEqual(name === "casts" ? [cast] : []);
        for (const c of signs) seen.add(c.glyph);
      }
    }
    expect([...seen].sort()).toEqual(["cast", "grit", "hit"]);
  });

  it("have under each copy what it adds to the hit, on a turn the copies hit and on no other", () => {
    const first = works(TRAIN);
    expect([copiesOn(first), sharesOn(first)]).toEqual([[], []]);
    const second = step(first, "endTurn:").state;
    const gives = (flat(step(second, "endTurn:").log as never) as readonly GameEvent[]).flatMap((e) => (e.e === "mech" && e.ev === "gives" ? [e.n] : []));
    expect(copiesOn(second)).toEqual(["1", "2", "3"]);
    // The Brace deals nothing: its copy stands there with no number.
    expect(sharesOn(second)).toEqual(gives.filter((n) => n > 0));
    expect(sharesOn(second)).toEqual([4, 1]);
    const third = step(second, "endTurn:").state;
    expect([copiesOn(third), sharesOn(third)]).toEqual([["1", "2", "3"], []]);
  });

  // Regression (a stranger's look, 2026-12-24): a crane that had dealt 18 as the turn began, with nothing left to deal in
  // it, had a copy that "hits you for 9 this turn: half the damage Wrecking Crane+ deals", and nobody could tell of what.
  it("say of a copy what its carriage has dealt since the turn began, where the share is half of that", () => {
    const second = step(works(TRAIN), "endTurn:").state;
    const { train } = modelOf(second).obs!.fight!;
    const dealt = train.flatcars.flatMap((x) => (x.copied === undefined ? [] : [x.copied]));
    expect(dealt).toEqual([8, 2, 0]);
    expect(dealt.map((n) => Math.floor(n / 2)).filter((n) => n > 0)).toEqual(sharesOn(second));
    expect(copyWords("Slag Shot", 4, 8).line).toContain("half the 8 damage Slag Shot has dealt since the turn began");
    // What a card laid now makes it deal is still to come, and is not said to have been dealt.
    expect(copyWords("Slag Shot", 8, 8).line).toContain("will have dealt by then");
    expect(copyWords("Brace", 0, 0).line).toContain("does not hit you this turn");
    // A carriage with no copy says nothing of one.
    expect(modelOf(works(TRAIN)).obs!.fight!.train.flatcars.every((x) => x.copied === undefined)).toBe(true);
  });

  // Regression (a stranger's look, 2026-12-24): the empty iron flatcars said nothing when pointed at.
  it("say of each flatcar of its own what stands there: a copy, or none yet", () => {
    const first = works(TRAIN), all = modelOf(first).obs!.fight!.train.flatcars.map((_, i) => String(i + 1));
    expect(all.length).toBeGreaterThan(TRAIN.length);
    expect(emptyOn(first)).toEqual(all);
    const second = step(first, "endTurn:").state;
    expect([...copiesOn(second), ...emptyOn(second)]).toEqual(all);
    expect(emptyOn(second)).toEqual(all.slice(TRAIN.length));
  });

  it("show no copy once the carriages have burned up", () => {
    expect(copiesOn(alight())).toEqual(["1", "2", "3"]);
    expect(copiesOn(step(alight(), "endTurn:").state)).toEqual([]);
  });
});

describe("where its train stands", () => {
  // Regression (a stranger's look, 2026-12-24): on a phone it stood over the first copy, whose number read as its own.
  it("is under hers: itself clear of the first copy and its number, under her engine, and each copy under its carriage", () => {
    const sizes = [{ w: 1728, h: 934 }, { w: 1280, h: 720 }, ...PHONES];
    for (const [size, flatcars] of sizes.flatMap((s) => [4, 6, 8, FLATCARS_MOST].map((n) => [s, n] as const))) {
      const input = { flatcars, cars: {}, foes: [{ uid: 1, kind: "copy_works", place: { at: "alongside" } as FoePlace }] };
      const desk = !PHONES.includes(size);
      const l = desk ? trainLayout(boxAt(size, "desk"), input, aspectOf) : phoneTrainLayout(boxAt(size, "phone"), input, aspectOf);
      const f = l.foes[0]!;
      const name = `${size.w} by ${size.h}, ${flatcars} flatcars`;
      expect(f.feet.x, `${name}: it stands under her engine`).toBeLessThan(l.engine.box.x + l.engine.box.w);
      expect(f.box.x + f.box.w, `${name}: it stands before the first copy`).toBeLessThanOrEqual(l.cars[0]!.box.x + 0.12 * l.cars[0]!.box.w);
      for (const c of l.cars) {
        const r = copyRect(c.box, f);
        expect(r.x, `${name}: ${c.id}'s copy stands under it`).toBe(c.box.x);
        expect(r.y + r.h, `${name}: ${c.id}'s copy stands on the Works' own line`).toBeCloseTo(f.feet.y, 6);
        expect(r.y, `${name}: ${c.id}'s copy is clear of her rail`).toBeGreaterThan(l.rail);
      }
    }
  });
});

describe("its signs", () => {
  // Regression (a stranger's look, 2026-12-24): on a phone the first of its four lay on the health Daisy would have left.
  it("stand clear of Daisy's plate on a phone, all four of them, and whole on the page", () => {
    for (const [size, flatcars] of PHONES.flatMap((s) => [4, 6, 8, FLATCARS_MOST].map((n) => [s, n] as const))) {
      const l = phoneTrainLayout(boxAt(size, "phone"), { flatcars, cars: {}, foes: [{ uid: 1, kind: "copy_works", place: { at: "alongside" } as FoePlace }] }, aspectOf);
      for (const n of [3, 4]) {
        const name = `${size.w} by ${size.h}, ${flatcars} flatcars, ${n} signs`;
        const row = chipsAt(meantOnPhone(l.foes[0]!.intent, n, [l.hero.plate], l.stage.w), n, PHONE.tap);
        const p = l.hero.plate;
        expect(row.x < p.x + p.w && p.x < row.x + row.w && row.y < p.y + p.h && p.y < row.y + row.h, name).toBe(false);
        expect([row.x >= 0, row.x + row.w <= l.stage.w], name).toEqual([true, true]);
      }
    }
  });
});

describe("the wheel that is knocked off it", () => {
  const wheel = FALLS[ART.foe("copy_works")]!.parts.find((p) => p.name === "wheel")!;

  // Regression (its fall filmed on a phone, 2026-12-24): it rolled so many times its own length, which took it off a wide
  // page; on a phone, where it stands farther from the page's end for its size, a piece of it stood there still as the prizes came.
  it("rolls off the page, whatever its size, and is gone before the prizes come", () => {
    const sizes = [{ w: 1728, h: 934 }, { w: 1280, h: 720 }, { w: 2560, h: 1080 }, { w: 3440, h: 1440 }, ...PHONES];
    for (const [size, flatcars] of sizes.flatMap((s) => [4, 8].map((n) => [s, n] as const))) {
      const input = { flatcars, cars: {}, foes: [{ uid: 1, kind: "copy_works", place: { at: "alongside" } as FoePlace }] };
      const phone = PHONES.includes(size), box = boxAt(size, phone ? "phone" : "desk");
      const f = (phone ? phoneTrainLayout : trainLayout)(box, input, aspectOf).foes[0]!;
      const right = f.box.x + (Math.max(...wheel.mended![0]!.shape.filter((_, i) => i % 2 === 0)) + valueAt(wheel.x, FALLS[ART.foe("copy_works")]!.lies + 500)) * f.box.w;
      expect(right, `${size.w} by ${size.h}, ${flatcars} flatcars`).toBeLessThan(-box.offset.x / box.scale);
    }
  });

  it("goes on at the pace it left with, turning as it rolls", () => {
    const pace = (track: typeof wheel.x, t: number) => (valueAt(track, t + 10) - valueAt(track, t)) / 10;
    for (const track of [wheel.x, wheel.turn]) expect(pace(track, 2460) / pace(track, 2435)).toBeCloseTo(1, 1);
  });
});

/** What the page plays as `key` is pressed, each beat with when; and what it is told of its words and its fall. */
function played(s: LtState, key: string, hp?: number, level: MotionLevel = "light") {
  const { engine } = client;
  if (hp !== undefined && s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = hp;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues: client.cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal");
  const told = (flat(shown as never) as readonly { readonly e: string; readonly text?: string }[]).filter((e) => e.e === "words" || e.e === "defeated").map((e) => e.text ?? e.e);
  return { beats: laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b }))), told };
}
const cue = (beats: ReturnType<typeof played>["beats"], name: string) => beats.filter(({ b }) => b.beat === "scenery" && b.cue === name);

describe("what it does, played", () => {
  it("casts the copies one behind another, from the front, with its own picture", () => {
    const { beats } = played(works(TRAIN), "endTurn:");
    const cast = cue(beats, "cast");
    expect(cast.map(({ b }) => (b as { who: string }).who)).toEqual([1, 2, 3].map(FIG.car));
    expect(new Set(cast.map((c) => c.at)).size).toBe(3);
    for (const c of cast) expect(beats.some(({ at, b }) => at === c.at && b.beat === "pose" && b.who === WORKS && b.pose === "cast")).toBe(true);
  });

  // Regression (a stranger's film, 2026-12-24): the shares ran into the Works, and only its own blow was seen to hit her.
  it("has each copy's share land on her before the Works' own blow does", () => {
    const { beats } = played(step(works(TRAIN), "endTurn:").state, "endTurn:");
    const strikes = beats.find(({ b }) => b.beat === "attack" && b.who === WORKS)!;
    const gives = cue(beats, "gives");
    expect(gives.map(({ b }) => (b as { n: number }).n)).toEqual([4, 1]);
    const lands = beats.find(({ b }) => b.beat === "hit" && b.who === FIG.hero)!;
    for (const g of gives) expect(g.at + GIVES.lands).toBeLessThan(lands.at);
    // Its blow sets out only as the last share is on its way, and does not stand there struck out before the hit.
    expect(strikes.at).toBeGreaterThanOrEqual(gives.at(-1)!.at);
  });

  it("hits her in one blow with the motion off, with nothing thrown before it", () => {
    const { beats } = played(step(works(TRAIN), "endTurn:").state, "endTurn:", undefined, "off");
    expect(cue(beats, "gives")).toEqual([]);
    const strikes = beats.findIndex(({ b }) => b.beat === "attack" && b.who === WORKS);
    expect(strikes).toBeGreaterThanOrEqual(0);
    expect(beats.findIndex(({ b }) => b.beat === "hit" && b.who === FIG.hero)).toBeGreaterThan(strikes);
  });

  it("melts the copies as their carriages burn up", () => {
    expect(cue(played(alight(), "endTurn:").beats, "melts").map(({ b }) => (b as { who: string }).who).sort()).toEqual([1, 2, 3].map(FIG.car));
  });

  // Regression (films, 2026-12-24): felled, a boss stood there for a moment as if nothing had been, and only then went.
  it("has all it cast go with the blow that fells it, as its pause ends, whatever struck it", () => {
    const holds = works(TRAIN, "headbutt");
    const card = client.engine.legal(client.engine.observe(holds)).map((x) => x.key as string).find((k) => k.startsWith("play:"))!;
    for (const [name, s, key] of [["a card", holds, card], ["a carriage", works(TRAIN), "endTurn:"]] as const) {
      const { beats } = played(s, key, 1);
      const back = cue(beats, "recalls")[0]!;
      const blow = beats.filter(({ at, b }) => at <= back.at && b.beat === "hit" && b.who === WORKS).at(-1)!;
      expect(back.at - blow.at, name).toBeCloseTo(blowPause(blow.b as Extract<Beat, { beat: "hit" }>) + KILL_GAP, 5);
    }
  });

  it("is heard to fall where it is seen to: its own knock, the crash, and the wheel coming down", () => {
    const { beats } = played(works(TRAIN), "endTurn:", 1);
    const falls = beats.find(({ b }) => b.beat === "defeat")!;
    const heard = (sound: string): number | undefined => beats.flatMap(({ at, b }) => (at === falls.at && b.beat === "sound" && b.sound === sound ? [b.after ?? 0] : []))[0];
    // The crash is a noise that swells: it begins a frame before.
    expect([heard("by.hammer"), heard("goes.house")! + 30, heard("goes.ploughs")]).toEqual(FALLS[ART.foe("copy_works")]!.jolts);
  });

  it("has its last words heard to their end before it falls", () => {
    const { beats, told } = played(works(TRAIN), "endTurn:", 1);
    expect(told.at(-1)).toBe("defeated");
    expect(told).toHaveLength(2);
    const falls = beats.find(({ b }) => b.beat === "defeat")!;
    const says = beats.filter(({ at, b }) => at < falls.at && b.beat === "hold").at(-1)!;
    expect(falls.at - says.at).toBeGreaterThanOrEqual((says.b as { ms: number }).ms);
    // All it has cast goes back into it while it speaks (rail/copies.ts), so nothing of its train is left on the line. It
    // stood there cold through the fall and behind the prizes (a stranger's look, 2026-12-24).
    const back = cue(beats, "recalls");
    expect(back.map(({ b }) => (b as { who: string }).who)).toEqual([WORKS]);
    expect(falls.at - back[0]!.at).toBeGreaterThanOrEqual(1500);
  });
});
