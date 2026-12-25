// What the Grey Man does in his fight that nobody else does: his field takes a card into his palm (client/palm.tsx), and his
// first blow has no walk, the lamps go out for it, and they sink for his strongest (client/his-lights.tsx).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/grey-man.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { foeFight, type ThingPut } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { BeastEvent, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";
import { unstanced } from "../skin/foe-acts.ts";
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

