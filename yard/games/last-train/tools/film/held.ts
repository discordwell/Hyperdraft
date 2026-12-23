// The time a filmed page lives by. `holdTime` runs in the page before any of its own scripts and stands in for every
// clock a page can read, so that a second of the page passes only when the camera says so, whatever the machine is doing:
//
// - `performance.now`, `Date`, timers, animation frames and an event's `timeStamp`: all on one time, moved by `tick`.
// - CSS transitions and animations (and `element.animate`): their timeline is stopped by the browser (camera.ts asks for
//   a playback rate of 0), and `tick` moves each of them by the time that passes.
// - The page's sound: its audio context is one that renders to memory, moved on by the same `tick`. What starts to sound
//   is written down with its loudness, and `heard` gives the whole of it back as it would have left the speakers.
// - Chance: `Math.random` runs from a seed, begun again as a film begins.
//
// Time moves only once the page has nothing left to do: `tick` ends when what the page asked for (files, pictures decoded,
// sounds drawn, work it put off) has come. So a film never shows waiting: a picture that comes late for a player on a
// slow line is there at once in it.
//
// The page's own test clock (`__yard.clock.freeze`) is not used. It holds the replay and the stage and nothing named
// above, and a page that knows its clock is frozen draws itself otherwise: the lever, for one, does not swing.
//
// It is one function, carried into the page as its source: it may use nothing from outside itself.

/** A sound as it started: on the page's time, with how loud it leaves the page (`db`, its loudest 50 ms, 0 the most a speaker plays) and where in it that is. */
export type Started = { readonly at: number; readonly db: number; readonly loudest: number; readonly ms: number; readonly loop: boolean };
/** What the page says of itself after a tick. */
export type Status = {
  readonly now: number;
  /** CSS transitions and animations under way that will end. */
  readonly easing: number;
  /** Whether anything of the page was written since the tick before: its scenery, drawn on a canvas, writes nothing. */
  readonly stirred: boolean;
  readonly started: readonly Started[];
  /** The mouse's shape where it stands, as the page asks for it. */
  readonly cursor: string;
  /** What the page still waited for when the camera would wait no longer. */
  readonly waited: readonly string[];
};
/** What is drawn at a tick: all of the page, as a picture needs; the page without its stage, which between two pictures nobody sees; nothing. */
export type Drawing = "whole" | "page" | "none";
export type Held = {
  now(): number;
  /** Lets `ms` pass, then waits until the page has nothing left to do. */
  tick(ms: number, drawing?: Drawing): Promise<Status>;
  /** Waits until the page has nothing left to do, no time passing. */
  quiet(): Promise<readonly string[]>;
  /** Begins chance again: a film begins alike whatever was done to reach it. */
  begin(): void;
  /** What sounded from `from` for `ms`, two channels of 16 bits at 48,000 a second, as base64; null for a page that made no sound. */
  heard(from: number, ms: number): Promise<string | null>;
};

export function holdTime(o: { readonly epoch: number; readonly soundSeconds: number }): void {
  const w = window as unknown as Record<string, unknown> & typeof globalThis;
  const real = { raf: w.requestAnimationFrame.bind(w), setTimeout: w.setTimeout.bind(w) as (f: () => void, ms: number) => number, now: performance.now.bind(performance) };
  let now = 0;

  // ---- the clock, timers and animation frames
  Object.defineProperty(performance, "now", { value: () => now, configurable: true });
  const RealDate = Date;
  w.Date = new Proxy(RealDate, {
    construct: (D, args: unknown[], to) => Reflect.construct(D, args.length === 0 ? [o.epoch + now] : args, to) as object,
    apply: () => new RealDate(o.epoch + now).toString(),
    get: (D, k, r) => (k === "now" ? () => Math.floor(o.epoch + now) : Reflect.get(D, k, r)),
  });
  type Timer = { at: number; readonly seq: number; readonly run: () => void; readonly every: number | null };
  const timers = new Map<number, Timer>();
  let frames = new Map<number, (t: number) => void>();
  let ids = 1;
  const later = (every: boolean) => (f: unknown, ms?: number, ...args: unknown[]): number => {
    const id = ids++;
    const wait = Math.max(every ? 4 : 0, Number(ms) || 0);
    timers.set(id, { at: now + wait, seq: id, run: () => (typeof f === "function" ? (f as (...a: unknown[]) => void)(...args) : undefined), every: every ? wait : null });
    return id;
  };
  const drop = (id?: number): void => void timers.delete(id as number);
  Object.assign(w, {
    setTimeout: later(false),
    setInterval: later(true),
    clearTimeout: drop,
    clearInterval: drop,
    requestAnimationFrame: (f: (t: number) => void) => (frames.set(ids, f), ids++),
    cancelAnimationFrame: (id: number) => void frames.delete(id),
    requestIdleCallback: (f: (d: unknown) => void) => later(false)(() => f({ didTimeout: false, timeRemaining: () => 50 }), 1),
    cancelIdleCallback: drop,
  });
  const guarded = (f: () => void): void => {
    try {
      f();
    } catch (e) {
      reportError(e);
    }
  };

  // An event happens when it is handled: the browser's own stamp is on the machine's time.
  const stamps = new WeakMap<Event, number>();
  Object.defineProperty(Event.prototype, "timeStamp", {
    configurable: true,
    get(this: Event) {
      if (!stamps.has(this)) stamps.set(this, now);
      return stamps.get(this);
    },
  });
  let events = 0;
  for (const t of ["pointerover", "mouseover", "pointerdown", "pointermove", "pointerup", "pointercancel", "mousedown", "mousemove", "mouseup", "click", "touchstart", "touchmove", "touchend", "keydown", "keyup", "wheel"]) addEventListener(t, (e) => void [events++, e.timeStamp], { capture: true, passive: true });
  Object.defineProperty(AnimationTimeline.prototype, "currentTime", { configurable: true, get: () => now });

  // ---- chance
  let dice = 1;
  const seedChance = (): void => void (dice = 0x2f6e2b1);
  seedChance();
  Math.random = () => {
    dice = (dice + 0x6d2b79f5) | 0;
    let t = Math.imul(dice ^ (dice >>> 15), 1 | dice);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---- what the page waits for
  const Offline = OfflineAudioContext;
  const startRendering = Offline.prototype.startRendering;
  const waiting = new Map<number, string>();
  let asked = 0;
  const wait = <T,>(what: string, p: Promise<T>): Promise<T> => {
    const id = asked++;
    waiting.set(id, what);
    const done = (): void => void waiting.delete(id);
    p.then(done, done);
    return p;
  };
  const watched = (on: object, name: string, what: (args: unknown[]) => string): void => {
    const f = (on as Record<string, unknown>)[name] as ((...a: unknown[]) => Promise<unknown>) | undefined;
    if (f === undefined) return;
    (on as Record<string, unknown>)[name] = function (this: unknown, ...args: unknown[]) {
      return wait(what(args), f.apply(this, args));
    };
  };
  watched(w, "fetch", ([x]) => `fetch ${String((x as Request).url ?? x)}`);
  for (const k of ["arrayBuffer", "blob", "json", "text"]) watched(Response.prototype, k, () => `a file's ${k}`);
  watched(w, "createImageBitmap", () => "a picture made ready");
  watched(HTMLImageElement.prototype, "decode", () => "a picture decoded");
  watched(OfflineAudioContext.prototype, "startRendering", () => "a sound drawn");
  watched(BaseAudioContext.prototype, "decodeAudioData", () => "a sound decoded");
  // A picture no page holds yet (one asked for ahead, one the stage draws) says it has come by an event of its own.
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    ...src,
    set(this: HTMLImageElement, to: string) {
      src.set!.call(this, to);
      if (to !== "" && !this.complete)
        void wait(
          "a picture",
          new Promise<void>((r) => {
            for (const e of ["load", "error"]) this.addEventListener(e, () => r(), { once: true });
            // One given up is waited for no more.
            const given = this.src;
            const look = (): void => (this.src === given ? void real.setTimeout(look, 50) : r());
            look();
          }),
        );
    },
  });
  // A worker answers every message it is sent (the stage's picture loader): one is out until it has.
  const post = Worker.prototype.postMessage;
  const answers = new WeakMap<Worker, (() => void)[]>();
  Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
    let owed = answers.get(this);
    if (owed === undefined) {
      const mine: (() => void)[] = (owed = []);
      answers.set(this, mine);
      this.addEventListener("message", () => mine.shift()?.());
    }
    void wait("a worker's answer", new Promise<void>((r) => void owed.push(r)));
    return (post as (...a: unknown[]) => void).apply(this, args);
  } as typeof post;
  const pictures = (): number => [...document.images].filter((im) => !im.complete && im.loading !== "lazy").length;
  const left = (): string[] => [...waiting.values(), ...(pictures() > 0 ? [`${pictures()} pictures`] : []), ...(document.fonts.status === "loading" ? ["a face"] : [])];
  const channel = new MessageChannel();
  const turns: (() => void)[] = [];
  channel.port1.onmessage = () => turns.shift()?.();
  /** The page's other work, put off until after this, has its turn. */
  const turn = (): Promise<void> => new Promise((r) => (turns.push(r), channel.port2.postMessage(0)));
  const drawn = (): Promise<void> => new Promise((r) => void real.raf(() => r()));
  // The browser tells of a changed size, or of a thing come into view, as it draws, and it draws when it likes: the page
  // hears of it once `quiet` has had it draw, and not between.
  const told: { readonly by: object; readonly say: () => void }[] = [];
  const observing = <T extends { new (say: never, ...more: never[]): { disconnect(): void } }>(Real: T): T => {
    const Base = Real as unknown as new (...a: unknown[]) => { disconnect(): void };
    return class extends Base {
      constructor(say: (...a: unknown[]) => void, ...more: unknown[]) {
        super((...a: unknown[]) => void told.push({ by: this, say: () => say.apply(this, a) }), ...more);
      }
      override disconnect(): void {
        for (let i = told.length - 1; i >= 0; i--) if (told[i]!.by === this) told.splice(i, 1);
        super.disconnect();
      }
    } as unknown as T;
  };
  w.ResizeObserver = observing(ResizeObserver);
  w.IntersectionObserver = observing(IntersectionObserver);
  const PATIENCE = 20_000;
  /** Waits until nothing is out and the browser has drawn the page `enough` times with nothing new to tell it; 0: until nothing is out. */
  const quiet = async (enough: number): Promise<readonly string[]> => {
    const from = real.now();
    for (let calm = 0; ; ) {
      await turn();
      if (left().length === 0 && calm >= enough) return [];
      const met = events;
      await drawn();
      await turn();
      const news = told.splice(0);
      for (const n of news) guarded(n.say);
      if (news.length > 0) await turn();
      const out = left();
      // A thing that comes to lie under a mouse that stands still is told of it a frame after it is drawn there.
      calm = out.length === 0 && news.length === 0 && events === met ? calm + 1 : 0;
      if (out.length > 0 && real.now() - from > PATIENCE) return out;
    }
  };

  // ---- sound
  const RATE = 48_000;
  type Player = { readonly ctx: OfflineAudioContext; readonly from: number; readonly go: () => Promise<void>; /** Plays what is left of it and gives the whole. */ readonly end: () => Promise<AudioBuffer> };
  let player: Player | null = null;
  const started: Started[] = [];
  const wires = new WeakMap<AudioNode, AudioNode[]>();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode | AudioParam, ...more: number[]) {
    if (to instanceof AudioNode) wires.set(this, [...(wires.get(this) ?? []), to]);
    return (connect as (...a: unknown[]) => AudioNode).call(this, to, ...more);
  } as typeof connect;
  /** How much of a node's sound reaches the speakers now: the gains on its way. */
  const reaches = (n: AudioNode): number => {
    let g = n instanceof GainNode ? n.gain.value : 1;
    for (let at: AudioNode | undefined = wires.get(n)?.[0]; at !== undefined; at = wires.get(at)?.[0]) if (at instanceof GainNode) g *= at.gain.value;
    return g;
  };
  const levels = new WeakMap<AudioBuffer, { readonly rms: number; readonly at: number }>();
  const levelOf = (b: AudioBuffer): { readonly rms: number; readonly at: number } => {
    const had = levels.get(b);
    if (had !== undefined) return had;
    const x = b.getChannelData(0);
    const win = Math.max(1, Math.round(b.sampleRate * 0.05));
    let [sum, most, at] = [0, 0, 0];
    for (let i = 0; i < x.length; i++) {
      sum += x[i]! ** 2 - (i >= win ? x[i - win]! ** 2 : 0);
      if (sum > most) [most, at] = [sum, Math.max(0, i - win / 2)];
    }
    const l = { rms: Math.sqrt(most / win), at: (at / b.sampleRate) * 1000 };
    levels.set(b, l);
    return l;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, when = 0, ...more: number[]) {
    if (player !== null && this.context === player.ctx && this.buffer !== null) {
      const l = levelOf(this.buffer);
      const rate = this.playbackRate.value;
      const gain = l.rms * reaches(this);
      started.push({ at: player.from + Math.max(when, player.ctx.currentTime) * 1000, db: gain > 0 ? 20 * Math.log10(gain) : -120, loudest: l.at / rate, ms: (this.buffer.duration * 1000) / rate, loop: this.loop });
    }
    return start.call(this, when, ...more);
  };
  const HeldContext = function () {
    const ctx = new Offline(2, RATE * o.soundSeconds, RATE);
    const begun = now;
    const suspend = ctx.suspend.bind(ctx);
    const resume = ctx.resume.bind(ctx);
    let stands = suspend(0);
    const whole = startRendering.call(ctx);
    let on = 0;
    /** Lets the context play on to the page's time. */
    const go = async (): Promise<void> => {
      await stands;
      const to = Math.min((now - begun) / 1000, o.soundSeconds - 1);
      if (to - on < 0.003) return;
      on = to;
      stands = suspend(to);
      void resume();
      await stands;
    };
    Object.defineProperties(ctx, {
      state: { get: () => "running" },
      currentTime: { get: () => (now - begun) / 1000 },
      resume: { value: () => Promise.resolve() },
      suspend: { value: () => Promise.resolve() },
      close: { value: () => Promise.resolve() },
      // A track played by a media element plays from its file instead, laid on the same time.
      createMediaElementSource: {
        value: (el: HTMLMediaElement) => {
          const out = ctx.createGain();
          let playing: AudioBufferSourceNode | null = null;
          let file: Promise<AudioBuffer> | null = null;
          Object.defineProperties(el, {
            paused: { get: () => playing === null },
            currentTime: { get: () => 0, set: () => undefined },
            load: { value: () => undefined },
            pause: { value: () => (playing?.stop(), (playing = null)) },
            play: {
              value: async () => {
                file ??= fetch(el.src).then((r) => r.arrayBuffer()).then((b) => new Offline(2, 1, RATE).decodeAudioData(b));
                const buffer = await file;
                if (playing !== null) return;
                playing = ctx.createBufferSource();
                playing.buffer = buffer;
                playing.loop = el.loop;
                playing.connect(out);
                playing.start(ctx.currentTime);
              },
            },
          });
          return out;
        },
      },
    });
    player = { ctx, from: begun, go, end: () => (void resume(), whole) };
    return ctx;
  };
  w.AudioContext = HeldContext as unknown as typeof AudioContext;

  // ---- what the page writes
  let stirred = false;
  const read = (all: readonly MutationRecord[]): void => void (stirred ||= all.some((r) => document.body?.contains(r.target)));
  const written = new MutationObserver(read);
  written.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });

  // ---- the stage's drawing
  // Between two pictures the stage's drawing on the page's canvas is left out: nobody sees it, and a machine with no
  // graphics card spends most of a film on it. Only while the stage draws at every picture: what it draws once is drawn.
  let unseen = false;
  let drew = 0;
  const onto = new WeakMap<object, unknown>();
  for (const GL of [WebGLRenderingContext, WebGL2RenderingContext]) {
    const p = GL.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    const bind = p["bindFramebuffer"]!;
    p["bindFramebuffer"] = function (this: object, target: unknown, buffer: unknown) {
      if (target !== 0x8ca8) onto.set(this, buffer); // READ_FRAMEBUFFER
      return bind.call(this, target, buffer);
    };
    for (const name of ["clear", "drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) {
      const draw = p[name];
      if (draw === undefined) continue;
      p[name] = function (this: object, ...a: unknown[]) {
        if ((onto.get(this) ?? null) === null) {
          if (unseen) return;
          drew++;
        }
        return draw.apply(this, a);
      };
    }
  }

  // ---- the page's time, moved
  /** Ends in a set time: what turns for ever is no reason to wait. */
  const ends = (a: Animation): boolean => Number.isFinite(Number(a.effect?.getComputedTiming().endTime ?? 0));
  const running = (): Animation[] => document.getAnimations().filter((a) => a.playState === "running" && a.timeline === document.timeline);
  let mouse: { readonly x: number; readonly y: number } | null = null;
  addEventListener("pointermove", (e) => void (mouse = { x: e.clientX, y: e.clientY }), { capture: true, passive: true });

  const held: Held = {
    now: () => now,
    quiet: () => quiet(0),
    begin: seedChance,
    tick: async (ms, drawing = "whole") => {
      const to = now + ms;
      const moving = running();
      for (;;) {
        let next: [number, Timer] | null = null;
        for (const e of timers) if (e[1].at <= to && (next === null || e[1].at < next[1].at || (e[1].at === next[1].at && e[1].seq < next[1].seq))) next = e;
        if (next === null) break;
        const [id, t] = next;
        now = Math.max(now, t.at);
        if (t.every === null) timers.delete(id);
        else t.at = now + t.every;
        guarded(t.run);
        await turn();
        if (left().length > 0) await quiet(0);
      }
      now = to;
      for (const a of moving) {
        try {
          a.currentTime = Number(a.currentTime ?? 0) + ms * a.playbackRate;
        } catch {
          // Taken down by a timer just now.
        }
      }
      await player?.go();
      const due = frames;
      frames = new Map();
      unseen = drawing !== "whole" && drew > 0;
      if (drawing === "whole") drew = 0;
      for (const f of due.values()) guarded(() => f(now));
      // The stage draws at the end of the frame, behind what the page writes in it.
      await turn();
      unseen = false;
      const waited = await quiet(drawing === "none" ? 0 : 2);
      read(written.takeRecords());
      const wrote = stirred;
      stirred = false;
      const at = mouse === null ? null : document.elementFromPoint(mouse.x, mouse.y);
      return { now, easing: running().filter(ends).length, stirred: wrote, started: started.splice(0), cursor: at === null ? "auto" : getComputedStyle(at).cursor, waited };
    },
    heard: async (from, ms) => {
      if (player === null) return null;
      const all = await player.end();
      const n = Math.round((ms / 1000) * RATE);
      const at = Math.round(((from - player.from) / 1000) * RATE);
      const out = new Int16Array(n * 2);
      for (const c of [0, 1]) {
        const x = all.getChannelData(c);
        for (let i = Math.max(0, -at); i < n; i++) out[i * 2 + c] = Math.max(-1, Math.min(1, x[at + i] ?? 0)) * 32767;
      }
      const bytes = new Uint8Array(out.buffer);
      let s = "";
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(s);
    },
  };
  w["__film"] = held;
}
