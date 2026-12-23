// The stall's own moments (2026-12-23, as asked: "by mouse, picture and sound together ... Each has a start, a contact and a
// consequence, 300 to 500 ms, shorter at Fast, and the next press hurries it"): what is heard as things change hands there,
// and when. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/stall-moves.test.tsx

import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Block, MotionLevel, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { SKIP_RATE } from "../../../../packages/shell/src/stage/timing.ts";
import { eventSound } from "../audio.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { hurried } from "../hurry.ts";
import type { DelveState } from "../shape.tsx";
import { GIVEN, WARE } from "../stall-times.ts";
import { eventAt, choiceKey } from "./event-at.ts";
import { script } from "./scripted.ts";

const trader = (gold: number): DelveState => {
  const s = script(null).frames.find((f) => f.id === "trader")!.save as DelveState;
  return { ...s, inner: { ...s.inner, run: { ...s.inner.run, gold } } } as DelveState;
};
const flat = (x: GameEvent | Block<GameEvent>): readonly GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);

/** What a step is heard as: each sound, and how long after the step it starts. */
function heard(s: DelveState, key: string, level: MotionLevel = "light"): readonly (readonly [string, number])[] {
  const r = engine.step(s, key as Parameters<typeof engine.step>[1]);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  const [before, obs, view] = [engine.observe(s), engine.observe(r.state), engine.present(r.state)];
  return (r.log as readonly (GameEvent | Block<GameEvent>)[]).flatMap(flat).flatMap((event) => {
    const own = eventSound(event);
    const beats = cues.beats({ t: "event", event, within: [], at: [] } as unknown as Parameters<typeof cues.beats>[0], { view, obs, before, level });
    return own !== null ? [[own, 0] as const] : beats.flatMap((b) => (b.beat === "sound" ? [[b.sound, (b as SoundAsk).after ?? 0] as const] : []));
  });
}

const first = (s: DelveState, t: string): string => {
  const l = engine.observe(s).legal.find((x) => x.action.t === "inner" && x.action.action.t === t);
  if (l === undefined) throw new Error(`no ${t}`);
  return l.key;
};

const LANDS = WARE.waits + WARE.goes;

describe("what is heard as things change hands", () => {
  const s = trader(999);

  it("a card given is heard as it goes into the box, and the ware as it lands in the pack", () => {
    const trade = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "tradeCard")!.key;
    expect(heard(s, trade).filter(([id]) => id !== "ore.pay")).toEqual([["stall.slot", GIVEN.goes], ["card.gain", LANDS]]);
    expect(heard(s, first(s, "buyCard")).filter(([id]) => id !== "ore.pay")).toEqual([["card.gain", LANDS]]);
    expect(heard(s, first(s, "buyRelic")).filter(([id]) => id !== "ore.pay")).toEqual([["keepsake.take", LANDS]]);
  });

  it("the box has what pays for a ware before the ware is off its shelf, all of it within half a second", () => {
    expect(GIVEN.goes).toBeGreaterThan(WARE.waits);
    expect(GIVEN.goes).toBeLessThan(LANDS);
    expect(LANDS).toBeGreaterThanOrEqual(300);
    expect(LANDS).toBeLessThanOrEqual(500);
  });

  it("all at once with motion off, and away from a stall", () => {
    expect(heard(s, first(s, "tradeCard"), "off").every(([, after]) => after === 0)).toBe(true);
    const cups = eventAt("cups", { act: 1, gold: 300, hp: 20 });
    for (const [, after] of heard(cups, choiceKey(engine.observe(cups), 0)!)) expect(after).toBe(0);
  });
});

describe("a press hurries what is under way", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("and nothing after it; a key held down is one press", async () => {
    const page = new EventTarget();
    vi.stubGlobal("window", page);
    const moves = () => {
      let end = (): void => {};
      const rates: number[] = [];
      const a = { finished: new Promise<void>((f) => (end = f)), updatePlaybackRate: (n: number) => void rates.push(n) } as unknown as Animation;
      return { a: hurried(a), rates, end: () => end() };
    };
    const [one, two] = [moves(), moves()];
    page.dispatchEvent(Object.assign(new Event("keydown"), { repeat: true }));
    expect(one.rates).toEqual([]);
    page.dispatchEvent(new Event("pointerdown"));
    expect([one.rates, two.rates]).toEqual([[SKIP_RATE], [SKIP_RATE]]);
    one.end();
    two.end();
    await Promise.resolve();
    page.dispatchEvent(new Event("pointerdown"));
    expect(one.rates).toEqual([SKIP_RATE]);
    const late = moves();
    page.dispatchEvent(new Event("keydown"));
    expect(late.rates).toEqual([SKIP_RATE]);
  });
});
