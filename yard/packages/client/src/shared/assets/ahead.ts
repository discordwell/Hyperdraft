// What the page fetches before it is asked for (what comes next is next.ts's to say): a few files at a time, at the
// lowest priority, nearest first, and none while anything the page itself shows is still on its way. On a slow line the
// first scene stood empty for 15 seconds behind 136 sounds and forty paintings nobody was looking at.
//
// A picture is held once it has come, so the browser keeps it and the screen that wants it draws it at once.

/** One thing to fetch: a name it is asked for once by, and how. `alone`: it has the whole line until it has come. */
export type Errand = { readonly name: string; readonly go: () => Promise<unknown>; readonly alone?: boolean };

/** How many are fetched at a time. */
export const AT_ONCE = 3;
/** The page's own pictures are looked at again this often while they hold the line (ms). */
const LOOK_MS = 120;
/** Longest a bed of music waits for the scene it plays under (ms). */
const PATIENCE_MS = 30_000;

export class Ahead {
  private near: readonly Errand[] = [];
  private soon: readonly Errand[] = [];
  private far: readonly Errand[] = [];
  private sounds: readonly Errand[] = [];
  private moreSounds: readonly Errand[] = [];
  private readonly asked = new Set<string>();
  /** Whether it has been told what comes next: until then no sound goes, and no music. */
  private told = false;
  private running = 0;
  private alone = false;
  private nearRunning = 0;
  private own = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private waiting: (() => void)[] = [];
  private readonly shows: () => boolean;

  /** `shows`: whether the page still waits for a picture on screen. */
  constructor(shows: () => boolean) {
    this.shows = shows;
  }

  /** What is wanted next, in place of what was: `near` before any sound or music, `soon` before any more sounds, `far` between the first sounds and the rest. */
  want(near: readonly Errand[], far: readonly Errand[], soon: readonly Errand[] = []): void {
    this.told = true;
    this.near = near;
    this.soon = soon;
    this.far = far;
    this.pump();
  }

  /** The sounds to have ready: one take of each, then the others. */
  wantSounds(first: readonly Errand[], rest: readonly Errand[]): void {
    this.sounds = first;
    this.moreSounds = rest;
    this.pump();
  }

  /** Whether an errand of this name has been sent: its file is here, or on its way. */
  has(name: string): boolean {
    return this.asked.has(name);
  }

  /** A load the page itself asks for (the stage's): nothing new is fetched ahead until it ends. */
  hold<T>(p: Promise<T>): Promise<T> {
    this.own++;
    const done = () => {
      this.own--;
      this.pump();
    };
    p.then(done, done);
    return p;
  }

  /** Resolves once the page's own pictures and the near ones have come, or after half a minute: what music waits for. */
  settled(): Promise<void> {
    this.pump();
    if (this.quiet()) return Promise.resolve();
    return new Promise((r) => {
      this.waiting.push(r);
      setTimeout(r, PATIENCE_MS);
    });
  }

  private busy(): boolean {
    return !this.told || this.own > 0 || this.shows();
  }

  private quiet(): boolean {
    return !this.busy() && this.nearRunning === 0 && this.near.every((e) => this.asked.has(e.name));
  }

  private next(): { readonly errand: Errand; readonly near: boolean } | null {
    for (const list of [this.near, this.soon, this.sounds, this.far, this.moreSounds]) for (const e of list) if (!this.asked.has(e.name)) return { errand: e, near: list === this.near };
    return null;
  }

  private pump(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    const busy = this.busy();
    while (!busy && !this.alone && this.running < AT_ONCE) {
      const n = this.next();
      if (n === null || (n.errand.alone === true && this.running > 0)) break;
      this.alone = n.errand.alone === true;
      this.asked.add(n.errand.name);
      this.running++;
      if (n.near) this.nearRunning++;
      const done = () => {
        this.running--;
        if (n.errand.alone === true) this.alone = false;
        if (n.near) this.nearRunning--;
        this.pump();
      };
      n.errand.go().then(done, done);
    }
    if (this.waiting.length > 0 && this.quiet()) for (const r of this.waiting.splice(0)) r();
    if (busy && (this.waiting.length > 0 || this.next() !== null)) this.timer = setTimeout(() => this.pump(), LOOK_MS);
  }
}

/** Whether a picture on the page is still on its way. */
const onScreen = (): boolean => typeof document !== "undefined" && [...document.images].some((i) => !i.complete);

/** The page's one line of errands. */
export const ahead = new Ahead(onScreen);

const held = new Map<string, HTMLImageElement>();

/** A picture (or a body's mesh, which the browser keeps) to fetch ahead, held once it has come. */
export function pictureErrand(url: string): Errand {
  if (url.endsWith(".bin")) return { name: url, go: () => fetch(url, { priority: "low" }).then((r) => r.arrayBuffer()) };
  return {
    name: url,
    go: () =>
      new Promise<void>((done) => {
        const img = new Image();
        held.set(url, img);
        img.fetchPriority = "low";
        // The stage's 3D library asks for its pictures this way: asked for otherwise, the browser reads and unpacks them again.
        if (/\/(?:bodies|relief)\//.test(url)) img.crossOrigin = "anonymous";
        img.onload = () => done();
        img.onerror = () => {
          held.delete(url);
          done();
        };
        img.src = url;
      }),
  };
}
