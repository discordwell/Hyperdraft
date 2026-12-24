// A drawing laid over several of the page's tasks. A sound's `draw`, and a loop's (game.ts `AudioSound`, `AudioBed`), lays
// up to thousands of nodes in one go, and the page stands still for as long as the browser takes to make them. Here it
// draws on a stand-in for the context, which writes each call down; they are made afterwards in the order they were
// written, a few ms of them at a time, so what is heard is the same to the sample.
//
// Regression (2026-12-23): a single take held a fight's picture for 50 to 340 ms on a busy machine.

/** So long (ms) are calls made in one task. */
const PART = 5;

/** What of a node or a parameter does something and tells nothing, */
const CALLS: ReadonlySet<PropertyKey> = new Set(["connect", "start", "stop", "setValueAtTime", "linearRampToValueAtTime", "exponentialRampToValueAtTime", "setTargetAtTime", "setValueCurveAtTime", "cancelScheduledValues", "setPeriodicWave"]);
/** and what of a node is a parameter of it. Whatever else is asked of one is read off the real one, with all that was written down made first. */
const PARAMS: ReadonlySet<PropertyKey> = new Set(["gain", "frequency", "detune", "Q", "pan", "delayTime", "playbackRate", "offset", "threshold", "knee", "ratio", "attack", "release"]);

type Real = Record<PropertyKey, unknown>;
type Fn = (...args: readonly unknown[]) => unknown;

/** Has `draw` draw on `ctx`, and gives the page a turn between two parts of what it lays (`turn`). */
export async function spread(ctx: BaseAudioContext, draw: (ctx: BaseAudioContext) => void | Promise<void>, turn: () => Promise<void> = () => new Promise((go) => setTimeout(go))): Promise<void> {
  const calls: (() => void)[] = [], stands = new WeakMap<object, () => Real>();
  let made = 0, through = false;
  /** Written down until all is made; what is laid later (a loop that holds its context and goes on from there) is made at once. */
  const lay = (call: () => void) => void (through ? call() : calls.push(call));
  const makeAll = () => {
    while (made < calls.length) calls[made++]!();
  };
  /** A stand-in, or anything else, as the browser takes it. */
  const real = (x: unknown): unknown => (typeof x === "object" && x !== null ? (stands.get(x)?.() ?? x) : x);
  const own = (of: Real, name: PropertyKey): unknown => {
    const it = of[name];
    return typeof it === "function" ? it.bind(of) : it;
  };
  function standIn(of: () => Real): object {
    const params = new Map<PropertyKey, object>();
    const it: object = new Proxy({}, {
      get: (_, name) => {
        if (CALLS.has(name)) return (...args: readonly unknown[]) => {
          lay(() => void (own(of(), name) as Fn)(...args.map(real)));
          return name === "connect" ? args[0] : it;
        };
        if (PARAMS.has(name)) {
          const param = params.get(name) ?? standIn(() => of()[name] as Real);
          params.set(name, param);
          return param;
        }
        makeAll();
        return own(of(), name);
      },
      set: (_, name, value) => {
        lay(() => void (of()[name] = real(value)));
        return true;
      },
    });
    stands.set(it, of);
    return it;
  }
  const page = new Proxy(ctx, {
    get: (_, name) => {
      const what = own(ctx as unknown as Real, name);
      // A buffer and a wave are no nodes: they are filled and handed on, at once.
      if (typeof name !== "string" || !name.startsWith("create") || name === "createBuffer" || name === "createPeriodicWave") return what;
      return (...args: readonly unknown[]) => {
        let node: Real | null = null;
        lay(() => void (node = (what as Fn)(...args.map(real)) as Real));
        return standIn(() => node!);
      };
    },
  });
  await draw(page);
  for (let end = performance.now() + PART; made < calls.length; ) {
    calls[made++]!();
    if (performance.now() < end || made === calls.length) continue;
    await turn();
    end = performance.now() + PART;
  }
  through = true;
}
