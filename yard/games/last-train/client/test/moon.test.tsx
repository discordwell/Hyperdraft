// The Devil in the moon on the page: the moon behind him has the light his sign says a hit counts by, and takes its next one as
// he shows his next move, before the turn's end is over; what he throws goes to what he bites; he hangs from his cord as he
// says his last words, and her train goes over the moon engine first; and he stands over her carriages with all of it in sight.

import { describe, expect, it } from "vitest";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { aspectOf } from "../art.tsx";
import { cues } from "../beats.tsx";
import { client } from "../index.tsx";
import { plateRow, trainLayout } from "../layout.tsx";
import { intentPress, isPhoneLayout, phoneTrainLayout } from "../phone/fight.tsx";
import { meets } from "../phone/rect.tsx";
import type { LampUp } from "../rail/lamp.ts";
import { HANGS, LEAPS, leapOf } from "../rail/leaps.ts";
import { sceneOf } from "../scene.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { badgeOf, layoutInputOf } from "../table.tsx";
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
function modelOf(s: LtState): Model {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store.getSnapshot().model as Model;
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

  it("is what the shadow he throws is by, and that goes to what he bites: the back carriage in the dark, and then the engine", () => {
    const shades = [0, 1, 2].map((n) => sceneries(played(night(n), "endTurn:").laid, (c) => c.startsWith("shade:")).map((b) => [b.cue, b.n]));
    expect(shades).toEqual([[["shade:0", 2]], [["shade:1", 0]], [["shade:2", 0]]]);
  });
});

describe("his fall", () => {
  it("he has the cord before he speaks, and the page waits for her train to be over the moon", () => {
    const { laid } = played(night(2, ["headbutt", "headbutt"], 4), "endTurn::hb");
    const [hangs] = sceneries(laid, (c) => c === "hangs");
    const falls = laid.find((c) => c.beats.some((b) => b.beat === "defeat"))!;
    expect(falls.at - hangs!.at).toBeGreaterThan(HANGS.there + 600);
    expect(falls.dur).toBeGreaterThanOrEqual(LEAPS.up);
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
