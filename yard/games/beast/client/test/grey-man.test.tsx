// What the Grey Man does in his fight that nobody else does: his field takes a card into his palm (client/palm.tsx), and his
// first blow has no walk, the lamps go out for it, and they sink for his strongest (client/his-lights.tsx).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/grey-man.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { SKIP_RATE } from "../../../../packages/shell/src/stage/timing.ts";
import { foeFight, type ThingPut } from "../../test/helpers/foe-fight.ts";
import { darkAt, laysDark } from "../all-along.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import { runInStep } from "../door.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { takenAt } from "../palm.tsx";
import type { BeastEvent, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { ZONE, thingFigure } from "../shape.tsx";
import { unstanced } from "../skin/foe-acts.ts";
import { ALL_ALONG, LAYS, LIT_AT_LEAST, PALM, ROOM_ACTS } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { sceneWith, withTaken } from "../table.tsx";

const e = client.engine;
type Told = { readonly at: number; readonly told: CageTold | null; readonly beats: readonly Beat[]; readonly event: BeastEvent | null };

/** A fight with him, each step laid out as the replay lays it, with what the page has been told by each cue. */
class Fight {
  s: BeastState;
  readonly him: number;
  constructor(him: ThingPut, hand: Parameters<typeof foeFight>[1] = []) {
    const f = foeFight([him], hand, { hp: 200 });
    this.s = f.s as GameState as BeastState;
    this.him = f.things[0]!;
  }
  legal(starts: string): string {
    const key = e.legal(e.observe(this.s)).map((l) => l.key as string).find((k) => k.startsWith(starts));
    if (key === undefined) throw new Error(`nothing legal starts with ${starts}`);
    return key;
  }
  step(starts: string, level: MotionLevel = "lively"): readonly Told[] {
    const was = this.s, before = e.observe(was);
    const r = e.step(was, e.legal(before).find((l) => l.key === this.legal(starts))!.key);
    if (!r.ok) throw new Error(r.reason);
    this.s = r.state;
    const obs = e.observe(r.state);
    const { cues: laid } = layoutReplay<Shape>(e.present(was), { shown: e.shown(r.log, before, obs), panels: [] }, { engine: e, cues, obs, before, timing: { level, reach: () => 500 } } as unknown as Parameters<typeof layoutReplay<Shape>>[2], "normal");
    let told: CageTold | null = null;
    return laid.map((c) => {
      told = toldAfter(told, c);
      return { at: c.at, told, beats: c.beats, event: c.cue.t === "event" ? c.cue.event : null };
    });
  }
}
const isField = (x: Told) => x.event?.e === "mech" && x.event.ev === "field";
const beatsIn = <K extends Beat["beat"]>(x: Told, kind: K) => x.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
const NORMAL = { settings: { speed: "normal", motion: "lively" } };
const hushed = (told: CageTold | null) => audioOf({}).hush!("fight", null, { told, obs: null, shown: null, view: null, shell: NORMAL } as unknown as Model);

const box = boxFor({ w: 1728, h: 934 });
if (!box.ok) throw new Error("no box");
const model = (s: BeastState, told: CageTold | null = null) => ({ obs: e.observe(s), shown: e.observe(s), view: e.present(s), told, legal: [], aim: null, rest: null, scene: 0, shell: NORMAL }) as unknown as Model;
const look = (s: BeastState, told: CageTold | null = null) => sceneWith(DRESS)(model(s, told), box.box)!;
const his = (scene: ReturnType<typeof look>) => scene.figures.find((f) => f.art.startsWith("enemy/beast_grey"))!;

describe("the Grey Man's field takes a card", () => {
  const second = (level: MotionLevel) => {
    const f = new Fight("grey", ["duck", "duck", "duck"]);
    f.step("play:");
    return { f, laid: f.step("play:", level) };
  };

  it("brings it from the hand to his palm, wipes it out there in the field's own word, and holds the replay till it is gone", () => {
    const { f, laid } = second("lively");
    const i = laid.findIndex((x) => beatsIn(x, "card").some((b) => b.to === ZONE.palm)), took = laid[i]!, wipe = laid[i + 1]!;
    expect(beatsIn(took, "card").map((b) => b.from)).toEqual([ZONE.hand]);
    expect(beatsIn(took, "pose")).toMatchObject([{ who: thingFigure(f.him), pose: "palms" }]);
    expect(isField(wipe)).toBe(true);
    expect(wipe.at - took.at, "his palm has it before it is wiped").toBe(PALM.wipes);
    const next = laid.find((x) => x.at > wipe.at);
    if (next !== undefined) expect(next.at - took.at).toBeGreaterThanOrEqual(PALM.gone);
    expect(beatsIn(wipe, "hold").map((b) => b.ms)).toEqual([PALM.gone - PALM.wipes]);
    // The page knows the card from the cue it leaves the hand on until the wipe is over: what is told in the wipe's own moment
    // is not after it. Regression (filmed 2026-12-23): it was gone the moment the wipe began.
    const uid = beatsIn(took, "card")[0]!.uid, during = laid.filter((x) => x.at >= took.at && x.at <= wipe.at);
    expect(during.length).toBeGreaterThan(2);
    expect(during.map((x) => x.told?.palm)).toEqual(during.map(() => uid));
    // The first event after it takes it off the page.
    const after = { cue: { t: "event", event: { e: "turnStarted" } }, at: wipe.at + 1 } as unknown as Parameters<typeof toldAfter>[1];
    expect(toldAfter(wipe.told, after)?.palm).toBeUndefined();
  });

  it("has it grey before it leaves the hand, in his palm before it is wiped, and his hand out all that time", () => {
    expect(takenAt(PALM.grey)).toEqual({ grey: 1, goes: 0, wiped: 0 });
    expect(takenAt(PALM.there)).toEqual({ grey: 1, goes: 1, wiped: 0 });
    expect(takenAt(PALM.gone)).toEqual({ grey: 1, goes: 1, wiped: 1 });
    const hand = (t: number) => ROOM_ACTS.palms.at(t).attack!;
    for (let t = PALM.there; t < PALM.gone - 60; t += 10) expect(hand(t), `${t} ms`).toBeCloseTo(hand(PALM.there), 5);
    expect([hand(0), hand(ROOM_ACTS.palms.ms)]).toEqual([0, 0]);
  });

  it("has the hum drop out for it, and nothing heard but the hum's end and the wipe", () => {
    const { laid } = second("lively");
    const i = laid.findIndex((x) => x.told?.palm !== undefined);
    expect(beatsIn(laid[i]!, "sound")).toEqual([{ beat: "sound", sound: "lamps.out", instead: true }]);
    expect([laid[i]!, laid[i + 1]!].map((x) => hushed(x.told))).toEqual([80, 80]);
    expect(hushed(laid[i - 1]?.told ?? null)).toBe(0);
    expect(hushed(null)).toBe(0);
  });

  // Regression (a player, 2026-12-24): "Nothing on the table says that the next card will cost one; I had to count."
  it("shows before each card whether it costs one of the hand: his arm half up and a card in the sign's palm, or neither", () => {
    const f = new Fight("grey", ["duck", "duck", "duck", "duck"]);
    const shows = () => ({
      asks: unstanced(his(look(f.s)).art)[1].includes("asks"),
      sign: withTaken(null, e.observe(f.s).turn, f.him, null)?.chips.map((c) => [c.glyph, c.n, c.tip]),
      held: [0, 1].map((takes) => withTaken(null, e.observe(f.s).turn, f.him, { takes })?.chips.map((c) => [c.glyph, c.tip]).flat()),
    });
    const held = [["takesNone", "This card costs you no other card."], ["takes", "This card costs you a card from your hand."]];
    const free = { asks: false, sign: [["takesNone", null, "The next card you play costs you no other card."]], held };
    const costs = { asks: true, sign: [["takes", 1, "The next card you play costs you a card from your hand."]], held };
    expect(shows()).toEqual(free);
    f.step("play:");
    expect(shows()).toEqual(costs);
    f.step("play:");
    expect(shows()).toEqual(free);
  });

  it("only empties his hand with motion off", () => {
    const { laid } = second("off");
    expect(laid.some(isField)).toBe(true);
    expect(laid.flatMap((x) => beatsIn(x, "card")).some((b) => b.to === ZONE.palm)).toBe(false);
    expect(laid.every((x) => x.told?.palm === undefined)).toBe(true);
  });
});

/** Each light that lies between two darks, how long it is on whole, in ms at Normal. */
const lights = (darkness: (ms: number) => number, ends: number): readonly number[] => {
  const out: number[] = [];
  let dark = false, on = 0;
  for (let t = 0; t <= ends; t++) {
    const d = darkness(t);
    if (d === 0) on++;
    if (d > 0.9) {
      if (dark && on > 0) out.push(on);
      [dark, on] = [true, 0];
    }
  }
  return out;
};

// The coordinator, 2026-12-23: "a light between two darks stays on at least 120 ms at Normal or does not come on at all".
it("has every light of his between two darks on for as long as it takes to see by", () => {
  const [comes, lays] = [lights(darkAt, ALL_ALONG.ends), lights(laysDark, LAYS.ends + 100)];
  expect([comes.length, lays.length]).toEqual([2, 1]);
  for (const ms of [...comes, ...lays]) expect(ms).toBeGreaterThanOrEqual(LIT_AT_LEAST);
});

it("goes on in step with the replay: a press that hurries that hurries his dark and the card in his palm as much, and no more once it is over", () => {
  let now = 0, rate: number | undefined, playing = true, frame = (): boolean => false;
  const seen: number[] = [];
  const store = { clock: { now: () => now, loop: (f: () => boolean) => void (frame = f) }, replayer: { progress: () => (playing ? { ...(rate === undefined ? {} : { rate }) } : null) } };
  runInStep(store, 0.5, (ms) => { seen.push(ms); return ms < 1000; });
  const after = (ms: number): boolean => { now += ms; return frame(); };
  after(50);
  rate = SKIP_RATE;
  after(50);
  playing = false;
  expect([after(50), after(200)]).toEqual([true, false]);
  expect(seen).toEqual([0, 100, 500, 600, 1000]);
});

describe("his first blow", () => {
  const strikes = (x: Told) => beatsIn(x, "attack").length > 0;
  const lands = (x: Told) => beatsIn(x, "hit").length > 0;

  it("is his first alone: the next one is brought to him, and so is the first with motion off", () => {
    const f = new Fight("grey");
    f.step("endTurn:");
    const poses = (laid: readonly Told[]) => laid.flatMap((x) => beatsIn(x, "pose")).map((b) => b.pose);
    const next = f.step("endTurn:");
    expect(poses(next)).not.toContain("laysHand");
    expect(beatsIn(next.find(strikes)!, "sound").map((b) => b.sound)).toEqual(["lamps.contact", "thing.lunge"]);
    const off = new Fight("grey").step("endTurn:", "off");
    expect(poses(off)).not.toContain("laysHand");
    expect(off.find(strikes)?.told?.lays).toBeUndefined();
  });
});

