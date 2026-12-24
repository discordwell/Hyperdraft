// A sound's drawing laid over several of the page's tasks (src/audio/spread.ts): the browser is asked for the same nodes,
// in the same order, with the same numbers, as if it had been laid in one go.

import { describe, expect, it } from "vitest";
import { spread } from "../src/audio/spread.ts";
import { Synth } from "../src/audio/synth.ts";

/** A context that tells all that is done with it, each node by its number. */
function told() {
  const log: string[] = [], names = new WeakMap<object, string>();
  let nodes = 0, buffers = 0;
  const said = (x: unknown): string => (typeof x === "object" && x !== null ? (names.get(x) ?? "?") : String(x));
  function thing(name: string, params: readonly string[]): object {
    const own: Record<PropertyKey, unknown> = Object.fromEntries(params.map((p) => [p, thing(`${name}.${p}`, [])]));
    if (params.length === 0) own["value"] = 440;
    const it: object = new Proxy(own, {
      get: (_, p) => (p in own ? own[p] : (...args: readonly unknown[]) => (log.push(`${name}.${String(p)}(${args.map(said).join()})`), p === "connect" ? args[0] : it)),
      set: (_, p, v) => (log.push(`${name}.${String(p)}=${said(v)}`), (own[p] = v), true),
    });
    names.set(it, name);
    return it;
  }
  const NODES: Readonly<Record<string, readonly string[]>> = { createGain: ["gain"], createOscillator: ["frequency", "detune"], createBiquadFilter: ["frequency", "Q"], createBufferSource: ["playbackRate"], createWaveShaper: [""] };
  const ctx = { sampleRate: 100, destination: thing("out", ["none"]), createBuffer: (_: number, n: number) => { const x = new Float32Array(n), b = { getChannelData: () => x }; names.set(b, `buffer${++buffers}`); return b; } };
  for (const [make, params] of Object.entries(NODES)) Object.assign(ctx, { [make]: () => (log.push(make), thing(`${make.slice(6)}${++nodes}`, params)) });
  return { ctx: ctx as unknown as BaseAudioContext, log };
}

const paper = (ctx: BaseAudioContext) => {
  const s = new Synth(ctx, 7);
  s.grains({ at: 0, span: 0.4, count: 40, dur: [0.01, 0.03], freq: [900, 4000], q: 2, db: [-20, -6] });
  s.brushed(220, 0.1, 0.5);
  const o = s.osc("sine", 90, 0, 1), swings = s.osc("sine", 5, 0, 1), deep = ctx.createGain(), shape = ctx.createWaveShaper();
  deep.gain.value = 12;
  shape.curve = new Float32Array(3);
  swings.connect(deep).connect(o.frequency);
  s.chain(o, shape, s.env(0, 0.01, 0.3));
};

describe("a drawing laid over several tasks", () => {
  it("lays what it would have laid in one go, in the same order", async () => {
    const whole = told(), over = told();
    paper(whole.ctx);
    const parts: number[] = [];
    // One that has a turn after each call, as on a machine where every call takes long.
    const now = performance.now;
    let t = 0;
    performance.now = () => (t += 100);
    try {
      await spread(over.ctx, paper, async () => void parts.push(over.log.length));
    } finally {
      performance.now = now;
    }
    expect(over.log).toEqual(whole.log);
    expect(whole.log.length).toBeGreaterThan(400);
    // The page had a turn between any two of them.
    expect(Math.max(...parts.map((n, i) => n - (parts[i - 1] ?? 0)))).toBeLessThanOrEqual(1);
  });

  it("knows what it is asked of a node, with all before it made first", async () => {
    const { ctx, log } = told();
    let was = 0;
    await spread(ctx, (c) => {
      const g = c.createGain();
      g.gain.value = 0.5;
      was = g.gain.value;
      g.gain.value = was / 2;
      g.connect(c.destination);
    });
    expect(was).toBe(0.5);
    expect(log).toEqual(["createGain", "Gain1.gain.value=0.5", "Gain1.gain.value=0.25", "Gain1.connect(out)"]);
  });

  it("goes on with a drawing that takes several tasks of its own, and says what went wrong in one", async () => {
    const { ctx, log } = told();
    await spread(ctx, async (c) => {
      const g = c.createGain();
      await Promise.resolve();
      g.connect(c.destination);
    });
    expect(log).toEqual(["createGain", "Gain1.connect(out)"]);
    await expect(spread(ctx, () => { throw new Error("no such sound"); })).rejects.toThrow("no such sound");
  });

  // Regression (2026-12-24): a loop that holds its context lays its notes while it is rendered, and was silent from its first note on.
  it("makes at once what a drawing lays after it was laid, on nodes of before too", async () => {
    const { ctx, log } = told();
    let page = ctx, out = ctx.createGain();
    log.length = 0;
    await spread(ctx, (c) => {
      page = c;
      out = c.createGain();
      out.connect(c.destination);
    });
    const note = page.createOscillator();
    note.frequency.value = 220;
    note.connect(out);
    note.start(1);
    expect(log).toEqual(["createGain", "Gain2.connect(out)", "createOscillator", "Oscillator3.frequency.value=220", "Oscillator3.connect(Gain2)", "Oscillator3.start(1)"]);
  });
});
