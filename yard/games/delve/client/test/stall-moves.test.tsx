// The stall's own moments (2026-12-23, as asked: "by mouse, picture and sound together ... Each has a start, a contact and a
// consequence, 300 to 500 ms, shorter at Fast, and the next press hurries it"): what is heard as things change hands there,
// and when. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/stall-moves.test.tsx

import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Block, MotionLevel, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { SKIP_RATE } from "../../../../packages/shell/src/stage/timing.ts";
import { EVENTS } from "../../content/events.ts";
import { eventSound } from "../audio.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { hurried } from "../hurry.ts";
import type { DelveState } from "../shape.tsx";
import { CRUSHER, TURN, crusher, crusherTurns } from "../skin/stall.ts";
import { COINS, CRUSHED, GIVEN, WARE, coinsFor, coinsIn, handedBeats } from "../stall-times.ts";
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
    const cards = (key: string) => heard(s, key).filter(([id]) => id !== "stall.coin" && id !== "gold.lands");
    expect(cards(trade)).toEqual([["card.take", 0], ["stall.slot", GIVEN.goes], ["card.gain", LANDS]]);
    expect(cards(first(s, "buyCard"))).toEqual([["card.gain", LANDS]]);
    expect(cards(first(s, "buyRelic"))).toEqual([["keepsake.take", LANDS]]);
  });

  it("gold is heard as coins falling into the box one after another, each as it is seen to, the last as the bar's gold is run down", () => {
    const o = engine.observe(s);
    for (const l of o.legal) {
      if (l.action.t !== "inner" || !["buyCard", "buyRelic", "removeCard"].includes(l.action.action.t)) continue;
      const r = engine.step(s, l.key);
      if (!r.ok) throw new Error(l.key);
      const gold = o.inner.run.gold - engine.observe(r.state).inner.run.gold;
      const coins = heard(s, l.key).filter(([id]) => id === "stall.coin").map(([, after]) => after);
      expect(coins, l.key).toEqual(Array.from({ length: coinsFor(gold) }, (_, i) => COINS.goes + i * COINS.apart));
      expect(coins.at(-1), l.key).toBe(coinsIn(gold));
      expect(coinsIn(gold), l.key).toBeLessThanOrEqual(500);
    }
    expect([0, 1, 40, 75, 100, 400].map(coinsFor)).toEqual([0, 2, 2, 3, 4, 5]);
    // Gold that comes in, anywhere, is heard as it was.
    const won = { e: "gold", delta: 15, after: 90 } as GameEvent;
    expect(handedBeats(won as Parameters<typeof handedBeats>[0], { obs: o, before: o })).toEqual([{ beat: "sound", sound: "ore.pay" }]);
  });

  // Regression (played by mouse, 2026-12-24): nothing answered the press for a quarter of a second.
  it("what is paid is heard to leave her as she lets go of it, whatever it is", () => {
    for (const l of engine.observe(s).legal) {
      if (l.action.t !== "inner" || !["buyCard", "buyRelic", "removeCard", "tradeCard"].includes(l.action.action.t)) continue;
      expect(heard(s, l.key).filter(([, after]) => after === 0).length, l.key).toBeGreaterThan(0);
    }
  });

  it("the box has what pays for a ware before the ware is off its shelf, all of it within half a second", () => {
    expect(GIVEN.goes).toBeGreaterThan(WARE.waits);
    expect(GIVEN.goes).toBeLessThan(LANDS);
    expect(LANDS).toBeGreaterThanOrEqual(300);
    expect(LANDS).toBeLessThanOrEqual(500);
  });

  it("the crusher's stones are heard as the card comes to them, and the card as they tear it", () => {
    const key = first(s, "removeCard");
    expect(heard(s, key).filter(([id]) => id !== "stall.coin" && id !== "gold.lands")).toEqual([["card.take", 0], ["stall.mill", CRUSHED.goes], ["card.remove", CRUSHED.goes + CRUSHED.turn / 2]]);
    expect(CRUSHED.goes + CRUSHED.turns * CRUSHED.turn).toBeLessThanOrEqual(500);
  });

  it("all at once with motion off, and nothing of a stall anywhere else", () => {
    expect(heard(s, first(s, "tradeCard"), "off").every(([, after]) => after === 0)).toBe(true);
    // The pan carried up from the old camp brings gold, and nobody there is paid.
    const camp = eventAt("camp", { act: EVENTS.find((e) => e.id === "camp")!.acts[0]!, gold: 300, hp: 20 }), all = heard(camp, choiceKey(engine.observe(camp), 1)!);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(([id]) => id.startsWith("stall."))).toEqual([]);
  });
});

// "turns twice": one turn is painted, and gone through twice.
describe("the crusher's stones", () => {
  it("go round in one turn's pictures, no two alike and none with a card in it, and end as they stand at rest", () => {
    const strip = crusherTurns();
    expect([strip.w, strip.h]).toEqual([CRUSHER.w * TURN, CRUSHER.h]);
    const picture = (k: number) => Array.from({ length: CRUSHER.h }, (_, y) => strip.pixels.slice(y * strip.w + k * CRUSHER.w, y * strip.w + (k + 1) * CRUSHER.w).join()).join();
    expect(new Set(Array.from({ length: TURN }, (_, k) => picture(k))).size).toBe(TURN);
    // The first is the crusher at rest but for its heap, which stands higher once it has had its card.
    const rest = crusher(false), above = (px: readonly unknown[]) => px.slice(0, (CRUSHER.h - 18) * CRUSHER.w);
    expect(above(Array.from({ length: CRUSHER.h }, (_, y) => [...strip.pixels.slice(y * strip.w, y * strip.w + CRUSHER.w)]).flat())).toEqual(above([...rest.pixels]));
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
