// The Devil in the moon on the page: the moon behind him has the light his sign says a hit counts by, and takes its next one as
// he shows his next move, before the turn's end is over; what he throws goes to what he bites, with one more behind it each time the
// moon has come round; what the page says of a hand and an energy that are kept, and of a Highball in the dark, is what
// comes; he hangs from his cord as he says his last words, and her train goes over the moon engine first; and he stands over
// her carriages with all of it in sight.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { cues } from "../beats.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { plateRow, trainLayout } from "../layout.tsx";
import { intentPress, isPhoneLayout, phoneTrainLayout } from "../phone/fight.tsx";
import { meets } from "../phone/rect.tsx";
import type { LampUp } from "../rail/lamp.ts";
import { HANGS, LEAPS, leapOf } from "../rail/leaps.ts";
import { sceneOf } from "../scene.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { LAMP_OUT, badgeOf, barMarkOf, enemyPlate, layoutInputOf } from "../table.tsx";
import { thingPage } from "../wiki.tsx";
import { elements } from "./elements.ts";
import { boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const HIM = FIG.foe(1);

/** His fight on Hard after `turns` turns only ended, `cars` coupled then, and this much health left him. */
function night(turns: number, cars: readonly CardKey[] = ["headbutt", "brace"], foeHp?: number): LtState {
  let inner = fightStart(game, { caseId: fight("a3_devil_moon"), deck: [...cars, ...Array.from({ length: 24 }, () => "brace" as const)].map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  for (let i = 0; i < turns; i++) inner = step({ inner, seam: [] }, "endTurn:").state.inner;
  return { seam: [], inner: edit(inner, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const on = all.slice(0, cars.length);
    Object.assign(es.enc.piles, { hand: [], discard: [], unseen: [], exhausted: [...on], window: all.slice(cars.length) });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    if (foeHp !== undefined) es.enc.enemies[0]!.hp = foeHp;
  }, game) };
}
function step(s: LtState, key: string) {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
/** The marks of his fight's page on a desk. */
function marksOf(s: LtState) {
  const store = storeOf(s);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) })));
  return { markup, els: elements(markup) };
}
const lampOf = (m: Model): LampUp => JSON.parse((sceneOf(m, DESK, aspectOf)!.scenery as { readonly moon?: string }).moon!) as LampUp;
/** The number his sign has: what a hit on him counts by. */
const signOf = (m: Model): string => String(badgeOf(Object.values(m.obs!.fight!.foes)[0])!.signs[0]!.n);

/** What the page plays as `key` is pressed, a cue at a time: its beats, when, and the moon's light as it opens. */
function played(s: LtState, key: string) {
  const { engine } = client;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return { state: r.state, laid: laid.map((c) => ({ at: c.at, dur: c.dur, light: c.view.moon?.light ?? null, beats: c.beats })) };
}
type Laid = ReturnType<typeof played>["laid"];
const sceneries = (laid: Laid, of: (cue: string) => boolean) => laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "scenery" && of(b.cue) ? [{ ...b, at: c.at, dur: c.dur }] : [])));

describe("the moon behind him", () => {
  it("has the light his sign says, a turn each: dark, half and full, and dark again", () => {
    const seen = [0, 1, 2, 3].map((n) => modelOf(night(n))).map((m) => [lampOf(m).light, signOf(m)]);
    expect(seen).toEqual([[0, "×0"], [1, "×1"], [2, "×2"], [0, "×0"]]);
  });

  it("takes its next light once his blow has landed, and before her next pass opens the turn", () => {
    for (const turns of [0, 1, 2]) {
      const { laid } = played(night(turns), "endTurn:");
      const [now, then] = [turns, (turns + 1) % 3];
      const changed = laid.findIndex((c) => c.light === then);
      const blow = laid.findIndex((c) => c.beats.some((b) => b.beat === "hit" && b.who !== HIM));
      const pass = laid.findIndex((c) => c.beats.some((b) => b.beat === "attack" && b.who !== HIM));
      expect(laid.slice(0, changed).every((c) => c.light === now), `turn ${turns + 1}`).toBe(true);
      expect([blow < changed, changed < pass, laid.at(-1)!.light], `turn ${turns + 1}`).toEqual([true, true, then]);
    }
  });

  // Regression (a stranger's look, 2026-12-24): the run that fells him after a dark turn was seen to hit him in the dark for
  // three seconds, beside a sign that said ×0: whoever is down as the step ends was given no next light.
  it("comes on after a dark turn for the run that fells him too", () => {
    const { laid } = played(night(3, ["headbutt", "headbutt", "headbutt"], 4), "endTurn:");
    const struck = laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === HIM));
    expect(struck.map((c) => c.light)).toEqual(struck.map(() => 1));
    expect(struck.length).toBeGreaterThan(0);
  });

  it("is what the shadow he throws is by, and that goes to what he bites: the back carriage in the dark, and then the engine", () => {
    const shades = [0, 1, 2].map((n) => sceneries(played(night(n), "endTurn:").laid, (c) => c.startsWith("shade:")).map((b) => [b.cue, b.n]));
    expect(shades).toEqual([[["shade:0:1", 2]], [["shade:1:1", 0]], [["shade:2:1", 0]]]);
  });

  it("one more of them runs with that shadow each time the moon has come round, to three, and is heard", () => {
    const dogs = [2, 3, 5, 6, 8, 9].map((n) => {
      const { laid } = played(night(n), "endTurn:");
      const [shade] = sceneries(laid, (c) => c.startsWith("shade:"));
      return [Number(shade!.cue.split(":")[2]), laid.flatMap((c) => c.beats).filter((b) => b.beat === "sound" && b.sound === "voice.hound").length];
    });
    expect(dogs).toEqual([[1, 0], [2, 1], [2, 1], [3, 2], [3, 2], [3, 2]]);
  });
});

describe("at half his health", () => {
  const HALF = 800;
  /** His fight under the full moon, so much over half, two Headbutts in her hand and one coupled before a Brace. */
  const near = (over: number, turns = 2): LtState => {
    const s = night(turns, ["headbutt", "brace"], HALF + over);
    return { ...s, inner: edit(s.inner, (es) => {
      const [a, b, ...window] = [...es.enc.piles.window];
      Object.assign(es.enc.piles, { hand: [a!, b!].map((uid) => ({ uid, paired: false })), window });
      for (const uid of [a!, b!]) (es.run.deck[uid] as { card: unknown }).card = card("headbutt");
    }, game) };
  };
  const plate = (m: Model) => { const { screen } = m.obs!.inner; if (screen.view !== "encounter") throw new Error("no fight"); return screen.enemies[0]!; };
  const mark = (s: LtState) => { const m = modelOf(s); return barMarkOf(m.obs!.fight!.foes["devil_moon"], plate(m).maxHp, m.view, undefined); };
  const butt = (s: LtState): string => modelOf(s).legal!.map((x) => String(x.key)).find((k) => /^play:\d+:e1$/.test(k))!;

  it("a mark on his bar says so until he has done it, and its page is his own", () => {
    expect(mark(near(5))).toMatchObject({ hp: HALF, glyph: "moon-dark", title: LAMP_OUT });
    const out = step(near(5), butt(near(5))).state;
    expect([mark(out), signOf(modelOf(out)), lampOf(modelOf(out)).light]).toEqual([null, "×0", 0]);
    expect(thingPage(LAMP_OUT)).toBe("e:devil_moon");
  });

  it("the hit that takes him there is seen in the full light, then he pulls the cord and it is dark, and his blow comes out of the dark", () => {
    const s = near(3);
    const { laid } = played(s, "endTurn::hb");
    const [out, ...more] = sceneries(laid, (c) => c === "lampOut");
    expect([out!.who, more]).toEqual([HIM, []]);
    const pulls = laid.findIndex((c) => c.beats.some((b) => b.beat === "scenery" && b.cue === "lampOut"));
    expect([new Set(laid.slice(0, pulls).map((c) => c.light)), new Set(laid.slice(pulls).map((c) => c.light))]).toEqual([new Set([2]), new Set([0])]);
    const struck = laid.findIndex((c) => c.beats.some((b) => b.beat === "hit" && b.who === HIM));
    expect(struck).toBeGreaterThan(-1);
    expect(struck).toBeLessThan(pulls);
    // Seen, and no longer than a boss's other great moments.
    expect(out!.dur).toBeGreaterThan(900);
    expect(out!.dur).toBeLessThan(2500);
    expect(sceneries(laid, (c) => c.startsWith("shade:")).map((b) => b.cue)).toEqual(["shade:0:1"]);
    // The next turn is dark as well: he pulls no cord to have it so.
    expect(laid.slice(pulls + 1).flatMap((c) => c.beats).filter((b) => b.beat === "sound" && b.sound === "goes.bell")).toEqual([]);
  });

  it("at each notch his plate says the health he will have, which is half and no less", () => {
    for (const [notch, key, left] of [["end", "endTurn:", HALF + 1], ["highball", "endTurn::hb", HALF], ["wide", "endTurn::wo", HALF]] as const) {
      const s = near(1), m = modelOf(s);
      const said = enemyPlate(plate(m), null, false, [], shownAhead(m, { on: "lever", notch, turn: 3 }, null));
      expect([said.after?.hp ?? said.hp, plate(modelOf(step(s, key).state)).hp], notch).toEqual([left, left]);
    }
  });
});

describe("the moon that comes, on his sign", () => {
  // Regression (a stranger's look, 2026-12-24): beside a plate that said he would be at half his health, his sign promised
  // the full moon, and dark it was.
  it("is the one the turn as it is laid out brings: dark where that takes him to half his health, by the lever or by the pass after it", () => {
    const NEXT = ["dark, and nothing can hurt him", "half full", "full, and he takes double"];
    for (const [over, light] of [[1, 0], [3, 0], [100, 2]] as const)
      for (const [notch, key] of [["end", "endTurn:"], ["highball", "endTurn::hb"]] as const) {
        const s = night(1, ["headbutt", "brace"], 800 + over), m = modelOf(s);
        const said = badgeOf(m.obs!.fight!.foes["devil_moon"], false, shownAhead(m, { on: "lever", notch, turn: 2 }, null))!.rules.join("\n");
        expect(said, `${over} over half, ${notch}`).toContain(`Next turn it is ${NEXT[light]}.`);
        expect(lampOf(modelOf(step(s, key).state)).light, `${over} over half, ${notch}`).toBe(light);
      }
  });
});

describe("what she keeps, on the page", () => {
  /** His fight with so many Headbutts in her hand. */
  const holding = (n: number): LtState => {
    const s = night(0);
    return { ...s, inner: edit(s.inner, (es) => {
      const { window } = es.enc.piles;
      Object.assign(es.enc.piles, { hand: window.slice(0, n).map((uid) => ({ uid, paired: false })), window: window.slice(n) });
    }, game) };
  };
  const inHand = (s: LtState): number => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.length : 0);

  // Regression (a player's look, 2026-12-24): she kept nine cards and drew one, and nothing on the page had said so.
  it("by the draw pile stands how many cards come up next turn, hot where her full hand ends the draw", () => {
    for (const [n, come, full] of [[3, 5, false], [5, 5, false], [7, 3, true], [10, 0, true]] as const) {
      const s = holding(n);
      const sign = marksOf(s).els.find((e) => e.attrs["data-next-turn"] === "draw")!;
      expect([sign.attrs["data-drawn"], "data-full" in sign.attrs, sign.attrs["aria-label"]], `${n} kept`).toEqual([String(come), full, `Next turn you draw ${come === 0 ? "no cards" : `${come} cards`}`]);
      expect(inHand(step(s, "endTurn:").state)).toBe(n + come);
    }
    expect(marksOf(holding(0)).els.some((e) => e.attrs["data-next-turn"] === "draw")).toBe(false);
  });

  it("each card in her hand is 4 on the number over his head, and its words say so", () => {
    const over = (n: number): readonly string[] => [...marksOf(holding(n)).markup.matchAll(/aria-label="[^"]*Sleep Tight: (\d+) damage[^"]*\n([^"]*)"/g)].map((m) => `${m[1]}. ${m[2]}`);
    for (const [n, hit] of [[0, 14], [4, 30], [10, 54]] as const) expect(new Set(over(n)), `${n} kept`).toEqual(new Set([`${hit}. He hits 4 harder for each card you keep.`]));
  });

  // Regression (the same look): beside a sign that says ×0 the Highball said 48 damage, which End turn dealt too, and 4 energy,
  // which were hers.
  it("in the dark a pull says no damage and none of the energy she keeps, and in the light what it deals", () => {
    const gives = (turns: number): readonly (readonly [string, string])[] => {
      const face = marksOf(night(turns, ["headbutt", "headbutt", "headbutt", "headbutt"])).markup.split('<g class="notch"').find((x) => x.startsWith(' data-notch="highball"'))!.split("</button>")[0]!;
      return [...face.matchAll(/class="gives" data-gives="([^"]*)" data-n="([^"]*)"/g)].map((m) => [m[1]!, m[2]!] as const);
    };
    expect(gives(0)).toEqual([["hit", "0"]]);
    expect([gives(1), gives(2)]).toEqual([[["hit", "24"]], [["hit", "16"]]]);
  });
});

describe("his fall", () => {
  it("he has the cord before he speaks, and the page waits for her train to be over the moon", () => {
    const { laid } = played(night(2, ["headbutt", "headbutt"], 4), "endTurn::hb");
    const [hangs] = sceneries(laid, (c) => c === "hangs");
    const falls = laid.find((c) => c.beats.some((b) => b.beat === "defeat"))!;
    expect(falls.at - hangs!.at).toBeGreaterThan(HANGS.there + 600);
    // And a second longer, for the second print in the moon and him beside the line.
    expect(falls.dur).toBeGreaterThanOrEqual(LEAPS.up + 1000);
  });

  it("a vehicle is up for as long as the moon is under it, and on the rail before and after", () => {
    const [there, past] = [900, 1200];
    const up = (now: number): number => leapOf(there, past, now).up;
    expect([0, there - LEAPS.rises, there, (there + past) / 2, past, past + LEAPS.lands, 3000].map(up)).toEqual([0, 0, 1, 1, 1, 0, 0]);
    // No jump from one frame to the next.
    const ups = Array.from({ length: 160 }, (_, i) => up(600 + 5 * i));
    expect(Math.max(...ups.slice(1).map((u, i) => Math.abs(u - ups[i]!)))).toBeLessThan(0.06);
  });
});

describe("his place", () => {
  it.each([["desk", 1728, 934], ["desk", 1440, 900], ["desk", 1280, 720], ["phone", 844, 390], ["phone", 667, 375], ["phone", 712, 300]] as const)("%s %i by %i: the moon stands over her carriages, all of it on the page, his plate and his next move clear of the train", (form, w, h) => {
    const box = boxAt({ w, h }, form);
    const m = modelOf(night(0));
    const l = (form === "phone" ? phoneTrainLayout : trainLayout)(box, layoutInputOf(m)!, aspectOf);
    const [moon, foe] = [l.moon!, l.foes[0]!];
    const cars = [...l.cars.map((c) => c.box), l.caboose!.box];
    expect(moon.x - moon.r).toBeGreaterThan(l.engine.box.x + l.engine.box.w);
    expect(moon.x + moon.r).toBeLessThan(box.size.w);
    expect(moon.y + moon.r).toBeLessThan(l.rail);
    const plate = plateRow(foe.plate);
    for (const c of cars) expect(plate.y + plate.h, "his plate").toBeLessThanOrEqual(c.y);
    if (!isPhoneLayout(l)) return expect(foe.intent.y).toBeLessThanOrEqual(moon.y);
    const next = intentPress(foe.intent);
    for (const part of [l.bar, foe.plate, ...l.cars.map((c) => c.chip)]) expect(meets(next, part), `his next move, and ${JSON.stringify(part)}`).toBe(false);
  });
});
