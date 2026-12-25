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
import { DARK, WIPE_IT_CLEAN, darkAt, laysDark } from "../all-along.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import { runInStep } from "../door.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { takenAt } from "../palm.tsx";
import type { BeastEvent, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { ZONE, thingFigure } from "../shape.tsx";
import { unstanced } from "../skin/foe-acts.ts";
import { ALL_ALONG, LAYS, LIT_AT_LEAST, PALM, ROOM_ACTS, WIPES } from "../skin/room-acts.ts";
import { handLit, hisDark } from "../his-lights.tsx";
import { toldAfter } from "../slice.tsx";
import { hisLamps, sceneWith, withTaken } from "../table.tsx";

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

  it("has no walk: the lamps go out, come back at one contact with his palm on the Beast, and then it lands, for as much as was shown", () => {
    const f = new Fight("grey");
    const shown = e.observe(f.s).screen as Extract<ReturnType<typeof e.observe>["screen"], { view: "encounter" }>;
    const laid = f.step("endTurn:");
    const goes = laid.find(strikes)!, hit = laid.find(lands)!;
    expect(beatsIn(goes, "pose")).toMatchObject([{ pose: "laysHand", at: ["hero"] }]);
    expect(beatsIn(goes, "sound").map((b) => [b.sound, b.after ?? 0])).toEqual([["lamps.out", 0], ["lamps.contact", LAYS.on]]);
    expect(hit.at - goes.at).toBe(LAYS.hit);
    expect(beatsIn(hit, "sound").map((b) => b.sound)).toContain("hit.beast");
    expect(beatsIn(hit, "hit").map((b) => b.amount)).toEqual([shown.enemies[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit * p.hits] : []))[0]]);
    expect(goes.told).toMatchObject({ lays: true, strikes: thingFigure(f.him) });
    // The hum stops with the lamps, and is back as it lands.
    expect([hushed(goes.told), hushed(hit.told)]).toEqual([80, 0]);
  });

  it("moves him only in the dark, and has him home in it", () => {
    const at = (t: number) => ROOM_ACTS.laysHand.at(t, { across: -3, up: 0, tall: 0.8 });
    for (let t = 1; t <= ROOM_ACTS.laysHand.ms; t++) if (at(t).across !== at(t - 1).across) expect(laysDark(t), `moved at ${t} ms`).toBeGreaterThan(0.9);
    for (const t of [LAYS.on, LAYS.hit, LAYS.off - 1]) expect(at(t), `${t} ms`).toMatchObject({ attack: 1 });
    expect(at(LAYS.ends)).toEqual({});
  });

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

describe("Wipe It Clean", () => {
  const hush = (s: BeastState, told: CageTold | null = null) => audioOf({}).hush!("fight", null, model(s, told));

  it("has the lamps down, the hum gone and him nearer from the start of the turn it comes in, and only while he is loose", () => {
    const [comes, other, caught] = [{ key: "grey", move: WIPE_IT_CLEAN }, "grey", { key: "grey", move: WIPE_IT_CLEAN, in: true } as const].map((him) => new Fight(him));
    expect([comes, other, caught].map((f) => hisLamps(model(f!.s)))).toEqual(["sunk", null, null]);
    expect([comes, other, caught].map((f) => hush(f!.s))).toEqual([80, 0, 0]);
    expect(his(look(other!.s)).feet.x - his(look(comes!.s)).feet.x).toBeGreaterThan(0.2 * his(look(comes!.s)).height);
    // He runs into the cage: they come up as he does.
    expect(hisLamps(model(comes!.s, { ran: [comes!.him], burst: false }))).toBeNull();
  });

  it("lands in the dark for as much as was shown, unheard till then, and the lamps come up as the next turn begins", () => {
    const f = new Fight({ key: "grey", move: WIPE_IT_CLEAN }), was = f.s;
    const { intent } = (e.observe(was).screen as Extract<ReturnType<typeof e.observe>["screen"], { view: "encounter" }>).enemies[0]!;
    const laid = f.step("endTurn:");
    const goes = laid.find((x) => beatsIn(x, "attack").length > 0)!, hit = laid.find((x) => beatsIn(x, "hit").length > 0)!;
    expect(beatsIn(goes, "pose").map((b) => b.pose)).toEqual(["wipesClean"]);
    expect(beatsIn(goes, "sound").map((b) => b.sound)).toEqual(["lamps.out"]);
    expect(hit.at - goes.at).toBe(WIPES.hit);
    expect(beatsIn(hit, "hit").map((b) => b.amount)).toEqual(intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit * p.hits] : [])));
    expect([goes, hit].map((x) => hisLamps(model(was, x.told)))).toEqual(["out", "out"]);
    expect([goes, hit].map((x) => hush(was, x.told))).toEqual([80, 80]);
    const next = laid.find((x) => x.event?.e === "turnStarted")!;
    expect(next.at - goes.at, "he is back in his place by then").toBeGreaterThanOrEqual(WIPES.home);
    expect(hisLamps(model(was, next.told))).toBeNull();
    expect(his(look(was, next.told)).feet.x).toBe(his(look(f.s)).feet.x);
  });

  it("moves him only where it is dark: nearer as they go out, onto the Beast and home, and back before they come up", () => {
    // How long the stage has a figure walk so short a way (stage/director.ts `walkMs`).
    const walk = 320;
    expect([hisDark(null, "sunk", 0), hisDark(null, "sunk", walk)].map((d) => d.him)).toEqual([DARK, DARK]);
    expect([hisDark("out", null, 0), hisDark("out", null, walk)].map((d) => d.him)).toEqual([DARK, DARK]);
    expect(hisDark(null, "sunk", WIPES.sunk).him, "and he is seen where he stands then").toBeLessThan(0.3);
    expect(hisDark("out", null, WIPES.back + WIPES.up)).toEqual({ him: 0, room: 0 });
    expect(hisDark("sunk", "out", 0)).toEqual({ him: DARK, room: DARK });
  });

  // Regression (filmed, 2026-12-24): his hardest blow was 1.4 s of black with a number in it.
  it("shows in that dark his hand laid on the Beast and the blow, and nothing of him on his way there or back", () => {
    const him = { across: -2, up: 0, tall: 1 }, at = (t: number) => ROOM_ACTS.wipesClean.at(t, him);
    expect([0, 200, WIPES.hand, WIPES.gone, WIPES.home].map(handLit)).toEqual([0, 0, 0, 0, 0]);
    expect(handLit(WIPES.hit)).toBeGreaterThan(0.85);
    expect([at(WIPES.hand).attack! < 0.5, at(WIPES.on).attack, at(WIPES.gone).attack]).toEqual([true, 1, 1]);
    expect([at(199), at(WIPES.home)]).toEqual([{}, {}]);
    expect(Math.abs(at(WIPES.hit).across!), "pressed further onto him as it lands").toBeLessThan(Math.abs(him.across));
    expect(Math.abs(at(WIPES.hit).across!)).toBeGreaterThan(Math.abs(at(WIPES.on).across!));
    // Regression (filmed, 2026-12-25): the blow throws his face off to the left, and the hand stayed in the air where that had been.
    expect(at(WIPES.on).across! - at(WIPES.hit + 50).across!, "and goes after his face").toBeGreaterThan(0.15);
    expect(at(WIPES.off).across, "and is back before it goes").toBeCloseTo(at(WIPES.on).across!);
  });
});
