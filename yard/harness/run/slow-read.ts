// What stood on a page while it loaded, and when it was whole: the reading of one visit on a slow line (slow.ts).
//
// Two witnesses. The page tells what stands on it each time that changes (`watch`): which page, what lies over it, and each
// picture of it that is still on its way. The browser tells when each file was asked for and had come. Neither is enough
// alone: a picture the page fetches by code, for a drawing or a 3D stage, stands in no markup, and a file on its way may be
// one that nobody waits for yet. So the page also tells how each picture was asked for (`Asked`).
//
// Half is: a page that says it is loading, a frame whose picture is on its way or that shows a drawing made in code, a ground
// or an edge whose picture is on its way, and a picture that code fetches for a canvas. A frame in which the picture's own
// small copy stands is not half (shell, art/small.ts; one game's lead, 2026-12-25: "seen half for 11 s", of a page whose
// every place was filled). The last is the least sure: a game fetches ahead
// by code too. It counts if a canvas is in sight, the picture was asked for by the time the page stood, and the game did not
// give it low priority. What lies under a story is not seen, and counts for nothing.

/** What stood on the page from `at` on, ms since the visit began. */
export type Seen = {
  readonly at: number;
  /** Whether a way into a run could be pressed. */
  readonly title: boolean;
  /** The title that the page was sent with stands, and the script has not taken over. */
  readonly early: boolean;
  /** packages/shell/src/page.ts `ATTR.pageKind` and `ATTR.pageOver`; null for a page that is not the shell's. */
  readonly kind: string | null;
  readonly over: string | null;
  /** The page before still stands for the one to come. */
  readonly waits: boolean;
  readonly loading: boolean;
  /** A canvas is in sight: what code fetches is drawn there or nowhere. */
  readonly canvas: boolean;
  /** A story, or anything else that hides all of the page, lies over it. */
  readonly covers: boolean;
  /** The pictures in sight that are not here, each by its address, or by its name where a stand-in has none. */
  readonly half: readonly string[];
};

/**
 * How a picture was asked for: in the page's markup; by code that waits for it, and since when; by code with low priority,
 * as an image or as a file; by a style, and whether what wears it is in sight (null: no style, or its wearer was not found).
 */
export type Asked = { readonly page: boolean; readonly now: number | null; readonly low: "image" | "file" | null; readonly worn: boolean | null };
/** `heard`: each file of sound that began to play, and when. */
export type Watched = { readonly origin: number; readonly seen: readonly Seen[]; readonly pressed: readonly number[]; readonly asked: Readonly<Record<string, Asked>>; readonly heard: readonly { readonly url: string; readonly at: number }[] };

/** One file: when it was asked for and had come (null: not yet), ms since the visit began, and what came over the line for it. */
export type Got = { readonly url: string; readonly type: string; readonly from: number; readonly to: number | null; readonly bytes: number };

/** Put in the page before its own code (`addInitScript`), so it stands alone: it names nothing of this file. */
export function watch(): void {
  type Row = { page: boolean; now: number | null; low: "image" | "file" | null; worn: boolean | null };
  const asked: Record<string, Row> = {}, seen: Seen[] = [], pressed: number[] = [], heard: { url: string; at: number }[] = [];
  Object.assign(window, { __slow: { origin: performance.timeOrigin, seen, pressed, asked, heard } });
  const isFile = (url: string): boolean => url !== "" && !/^(?:data|blob):/.test(url);
  const rowOf = (url: string): Row => (asked[new URL(url, document.baseURI).href] ??= { page: false, now: null, low: null, worn: null });

  // Whether an image is the page's own is not known as it is given its address: it is put into the page after that.
  let given: { readonly img: HTMLImageElement; readonly url: string; readonly at: number }[] = [];
  const note = (img: HTMLImageElement): void => void (isFile(img.src) && given.push({ img, url: img.src, at: performance.now() }));
  const { prototype } = HTMLImageElement, src = Object.getOwnPropertyDescriptor(prototype, "src")!, set = prototype.setAttribute;
  Object.defineProperty(prototype, "src", { ...src, set(this: HTMLImageElement, url: string) { src.set!.call(this, url); note(this); } });
  prototype.setAttribute = function (name, value) {
    set.call(this, name, value);
    if (name.toLowerCase() === "src") note(this);
  };
  const get = window.fetch;
  window.fetch = function (what, how) {
    const url = what instanceof Request ? what.url : String(what);
    if (isFile(url)) {
      const row = rowOf(url);
      if (how?.priority === "low") row.low = "file";
      else row.now ??= performance.now();
    }
    return get.call(window, what, how);
  };
  // A player of sound stands in no page, so what it tells reaches no listener of the page's.
  const { play } = HTMLMediaElement.prototype, listened = new WeakSet<HTMLMediaElement>();
  HTMLMediaElement.prototype.play = function () {
    if (!listened.has(this)) this.addEventListener("playing", () => void heard.push({ url: this.currentSrc, at: performance.now() }));
    listened.add(this);
    return play.call(this);
  };
  addEventListener("pointerdown", (e) => void (e.isTrusted && pressed.push(performance.now())), true);

  const drawn = (e: Element): boolean => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The part of a thing that lies in the window, or null. */
  const inWindow = (e: Element): DOMRect | null => {
    const r = e.getBoundingClientRect(), x = Math.max(0, r.left), y = Math.max(0, r.top), w = Math.min(innerWidth, r.right) - x, h = Math.min(innerHeight, r.bottom) - y;
    return w < 2 || h < 2 ? null : new DOMRect(x, y, w, h);
  };
  /** Whether something with a ground of its own is at each of these points: the browser finds nothing there that is inert, as a page under a story is. */
  const hidden = (r: DOMRect, steps: number): boolean => {
    for (let i = 0; i < steps * steps; i++) {
      const [x, y] = [r.x + (r.width * ((i % steps) + 0.5)) / steps, r.y + (r.height * (Math.floor(i / steps) + 0.5)) / steps];
      if (!document.elementsFromPoint(x, y).some((e) => e !== document.body && e !== document.documentElement && !/^rgba|\//.test(getComputedStyle(e).backgroundColor) && drawn(e))) return false;
    }
    return true;
  };
  const inSight = (e: Element): boolean => {
    const r = inWindow(e);
    // A game may keep a picture clear until it is here: its place is empty all the same.
    const there = e.matches("[data-art-coming]") ? e.checkVisibility({ visibilityProperty: true }) && drawn(e.parentElement ?? e) : drawn(e);
    return r !== null && there && (e.closest("[inert]") === null || !hidden(r, 3));
  };
  const HALF = '[data-art-coming], [data-art-status="coming"], [data-art-waits]';
  /** Its own very small copy stands in its place: painted, where the drawing made in code is an SVG. */
  const hasCopy = (e: Element): boolean => e.matches("img[data-art-coming]") && /url\("?data:image\/(?!svg)/.test(getComputedStyle(e).backgroundImage);
  const pictures = (): string[] => {
    const names = new Set<string>();
    for (const e of document.querySelectorAll<HTMLElement>(`img, ${HALF}`)) {
      const url = e instanceof HTMLImageElement ? e.src : "", file = isFile(url);
      if (file) rowOf(url).page = true;
      if (!(file && !(e as HTMLImageElement).complete) && !e.matches(HALF)) continue;
      if (inSight(e) && !hasCopy(e)) names.add(file ? url : (e.dataset["art"] ?? "a stand-in"));
    }
    return [...names].slice(0, 12);
  };
  const wayIn = (): HTMLElement | null => {
    // What a game opens with may lie over its title for a moment (Only Skating's black page, 2026-12-31): pressed then, the button never hears it.
    const onTop = ({ x, y, width, height }: DOMRect, e: HTMLElement): boolean => e.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    const there = (e: HTMLElement): boolean => { const at = inWindow(e); return at !== null && drawn(e) && !e.matches(":disabled, [inert] *") && onTop(at, e); };
    for (const name of ["continue", "new-regular", "new-run", "start"]) for (const e of document.querySelectorAll<HTMLElement>(`[data-control="${name}"]`)) if (there(e)) return e;
    return [...document.querySelectorAll<HTMLElement>("button, a, [role=button]")].find((e) => /^\s*(?:continue|regular|new run|begin|start|play)\b/i.test(e.textContent ?? "") && there(e)) ?? null;
  };
  Object.assign((window as unknown as { __slow: object }).__slow, {
    /** Finds who wears these pictures. Every style of the page is read for it, so only those on their way are asked after. */
    worn: (urls: readonly string[]) => {
      const left = urls.filter((url) => asked[url]?.worn !== true);
      if (left.length === 0) return;
      for (const e of document.querySelectorAll("*"))
        for (const part of ["", "::before", "::after"]) {
          const { backgroundImage, borderImageSource, maskImage } = getComputedStyle(e, part), wears = `${backgroundImage}${borderImageSource}${maskImage}`;
          if (wears.includes("url(")) for (const url of left) if (wears.includes(url)) rowOf(url).worn = rowOf(url).worn === true || inSight(e);
        }
    },
    way: () => {
      const e = wayIn();
      if (e === null) return null;
      const r = inWindow(e)!;
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, name: e.dataset["control"] ?? (e.textContent ?? "").trim().slice(0, 30) };
    },
  });

  let last = "", next = 0;
  const look = (): void => {
    requestAnimationFrame(look);
    // The page that stands before the script is a body of its own over the script's, and the story is told on it already.
    const bodies = document.querySelectorAll<HTMLElement>("html > body");
    const at = performance.now(), body = [...bodies].findLast((b) => b.checkVisibility({ visibilityProperty: true })) ?? bodies[0];
    if (body === undefined || at < next) return;
    next = at + 40;
    for (const { img, url, at: since } of given) {
      const row = rowOf(url);
      if (img.isConnected) row.page = true;
      else if (img.fetchPriority === "low") row.low ??= "image";
      else row.now ??= since;
    }
    given = [];
    const over = body.dataset["pageOver"] ?? null, waiting = document.querySelector("[data-loading-page]");
    const app = body.querySelector('[data-region="app"]'), all = over === null ? null : app === null ? new DOMRect(0, 0, innerWidth, innerHeight) : inWindow(app);
    const now: Omit<Seen, "at"> = {
      title: wayIn() !== null,
      early: document.querySelector("[data-early]") !== null,
      kind: body.dataset["pageKind"] ?? null,
      over,
      waits: document.documentElement.hasAttribute("data-waits"),
      loading: waiting !== null && inWindow(waiting) !== null && drawn(waiting),
      canvas: [...document.querySelectorAll("canvas")].some(inSight),
      covers: over?.startsWith("intro") === true || (all !== null && hidden(all, 5)),
      half: pictures(),
    };
    const said = JSON.stringify(now);
    if (said === last) return;
    last = said;
    seen.push({ at, ...now });
  };
  requestAnimationFrame(look);
}

/** A page is taken for whole once it has stood so for this long: between a page and what its code asks for lies a frame or two. */
const HOLDS_MS = 500;
/** How long after a page came what its code asks for is still taken for the page's own. */
const ASKS_MS = 500;
/** What is called "goal: none" and is no more than a frame or two on a busy machine. */
const FRAMES_MS = 100;

/** A file's name as its source has it, without the letters the build gives it. */
export const nameOf = (url: string): string => {
  const last = new URL(url, "https://x").pathname.split("/").at(-1)!;
  return last === "" ? "the page" : last.replace(/-[\w-]{8}(?=\.\w+$)/, "");
};
export const isPicture = (g: Got): boolean => g.type === "Image" || (["Fetch", "XHR", "Other"].includes(g.type) && /\.(?:png|jpe?g|webp|avif|gif|svg|glb|gltf|bin|ktx2|basis|hdr)(?:$|\?)/.test(g.url) && !/\/icon-\d+\.png/.test(g.url));

/** Whether a page of the run stands, and not the title or the page a run is chosen on. */
const inRun = (s: Seen): boolean => !s.waits && (s.kind === null ? !s.title && !s.early : !["title", "newRun"].includes(s.kind) || s.over?.startsWith("intro") === true);

/** What the buttons before the script are heard by (shell, app/early-sound.ts) is none. */
const isMusic = (g: Got): boolean => (g.type === "Media" || /\.(?:m4a|mp3|ogg|webm|wav|opus|flac)(?:$|\?)/.test(g.url)) && nameOf(g.url) !== "press.wav";
/** A file of music or of a long sound, ms from the press: asked for, here, and first heard (null: not by the end). */
export type Tune = { readonly name: string; readonly bytes: number; readonly from: number; readonly to: number | null; readonly heard: number | null };

export type Stretch = { readonly from: number; readonly to: number; readonly of: readonly string[] };
export type SlowRead = {
  /** When a way into a run could be pressed. */
  readonly title: number | null;
  readonly press: number | null;
  /** From the press: when a page of the run stood, when one stood whole. */
  readonly answered: number | null;
  readonly whole: number | null;
  /** That page: its kind, and what lies over it. */
  readonly page: string | null;
  /** The longest time a page of the run was seen half, and what of it was not here; null where none was. */
  readonly half: Stretch | null;
  /** Pictures that the game's own code asked for and not as something for later, which came after the page was taken for whole: where they are drawn, neither witness can tell. */
  readonly unplaced: readonly string[];
  /** What had come by the title, and between the press and the whole page, the heaviest first. */
  readonly forTitle: readonly Got[];
  readonly forPage: readonly Got[];
  /** The music, in the order it was asked for. */
  readonly music: readonly Tune[];
  /** How long of the way from the press to the whole page nothing was on the line: the machine's own work, or files asked for one after another. */
  readonly idle: number;
  /** Where no page was whole at the end: how long after the press that was, and what was on its way still. */
  readonly until: number;
  readonly lacks: readonly string[];
};

/** Reads a visit that was watched until `until`. */
export function readVisit(w: Watched, got: readonly Got[], until: number): SlowRead {
  const title = w.seen.find((s) => s.title)?.at ?? null, press = w.pressed[0] ?? null;
  const came = (from: number, to: number): readonly Got[] => got.filter((g) => g.to !== null && g.to > from && g.to <= to && g.bytes > 0).sort((a, b) => b.bytes - a.bytes);
  const none: SlowRead = { title, press, answered: null, whole: null, page: null, half: null, unplaced: [], forTitle: title === null ? [] : came(0, title), forPage: [], music: [], idle: 0, until: press === null ? 0 : until - press, lacks: [] };
  if (press === null) return none;

  /** The pictures that stand in no markup, each from when the page waited for it. */
  const others = got.filter(isPicture).flatMap((g) => {
    const a = w.asked[g.url];
    if (a?.page === true || (a?.worn === false && a.now === null)) return [];
    return [{ g, from: Math.max(g.from, a?.now ?? 0), worn: a?.worn === true, low: a === undefined || a.now !== null || a.worn === true ? null : a.low }];
  });
  // A model of low priority is asked for ahead of the fight it stands in, and is that fight's own once it stands.
  const waitedFor = (o: (typeof others)[number], s: Seen, at: number, came: number): boolean =>
    at >= o.from && (o.g.to === null || at < o.g.to) && (o.worn || (!s.covers && s.canvas && o.from <= came + ASKS_MS && (o.low === null || (o.low === "file" && s.kind === "fight"))));
  /** When the page that stood at a time came: another kind of page, or another thing over it, is another page. */
  const cameAt = (s: Seen): number => {
    let at = s.at;
    for (const x of w.seen.slice(0, w.seen.indexOf(s)).reverse()) {
      if (x.kind !== s.kind || x.over !== s.over || !inRun(x)) break;
      at = x.at;
    }
    return at;
  };
  const lacking = (s: Seen, at: number): readonly string[] => [
    ...(s.loading ? ["the page that says it is loading"] : []),
    ...s.half.map((h) => (/^https?:/.test(h) ? nameOf(h) : h)),
    ...others.filter((o) => waitedFor(o, s, at, cameAt(s))).map(({ g }) => nameOf(g.url)),
  ];
  const times = [...new Set([press, ...w.seen.map((s) => s.at), ...others.flatMap(({ g, from }) => [from, g.to ?? until])])].filter((t) => t >= press && t < until).sort((a, b) => a - b);
  const parts = times.map((from, i) => {
    const s = w.seen.findLast((x) => x.at <= from);
    return { from, to: times[i + 1] ?? until, s: s ?? null, of: s === undefined || !inRun(s) ? null : lacking(s, from) };
  });
  /** What stood in the same way without a break: whole, half, or no page of the run. */
  const stretches: { from: number; to: number; is: "whole" | "half" | null; of: Set<string>; s: Seen | null }[] = [];
  for (const p of parts) {
    const is = p.of === null ? null : p.of.length === 0 ? "whole" : "half", before = stretches.at(-1);
    if (before?.is === is) (before.to = p.to), p.of?.forEach((o) => before.of.add(o));
    else stretches.push({ from: p.from, to: p.to, is, of: new Set(p.of), s: p.s });
  }
  const first = stretches.find((x) => x.is !== null), whole = stretches.find((x) => x.is === "whole" && x.to - x.from >= HOLDS_MS);
  const half = stretches.filter((x) => x.is === "half" && x.to - x.from > FRAMES_MS).sort((a, b) => b.to - b.from - (a.to - a.from))[0];
  const stands = (whole ?? first)?.s ?? null, end = whole?.from ?? until;
  const seenHalf = new Set(half?.of), unplaced = whole === undefined ? [] : others.filter((o) => o.low === null && !o.worn && (o.g.to ?? until) > whole.from).map(({ g }) => nameOf(g.url));
  return {
    ...none,
    answered: first === undefined ? null : first.from - press,
    whole: whole === undefined ? null : whole.from - press,
    page: stands === null ? null : (stands.over ?? stands.kind ?? "a page of its own"),
    half: half === undefined ? null : { from: half.from - press, to: half.to - press, of: [...half.of] },
    unplaced: [...new Set(unplaced)].filter((name) => !seenHalf.has(name)),
    forPage: came(press, end),
    music: tunesOf(w, got, press),
    idle: idleIn(got, press, end),
    lacks: whole !== undefined ? [] : [...(parts.at(-1)?.of ?? []), ...(first === undefined ? got.filter((g) => g.to === null).map((g) => nameOf(g.url)) : [])],
  };
}

/** A browser may ask for one file of music in several parts. */
function tunesOf(w: Watched, got: readonly Got[], press: number): readonly Tune[] {
  const all = got.filter(isMusic).sort((a, b) => a.from - b.from);
  return [...new Set(all.map((g) => g.url))].map((url) => {
    const parts = all.filter((g) => g.url === url);
    const heard = w.heard.find((h) => h.url === url)?.at;
    return { name: nameOf(url), bytes: parts.reduce((n, g) => n + g.bytes, 0), from: parts[0]!.from - press, to: parts.some((g) => g.to === null) ? null : Math.max(...parts.map((g) => g.to!)) - press, heard: heard === undefined ? null : heard - press };
  });
}

/** How long of a time no file was on its way. */
function idleIn(got: readonly Got[], from: number, to: number): number {
  let idle = 0, at = from;
  for (const g of [...got].sort((a, b) => a.from - b.from)) {
    if (g.from >= to) break;
    if (g.from > at) idle += g.from - at;
    at = Math.max(at, g.to ?? to);
  }
  return idle + Math.max(0, to - at);
}

const secs = (ms: number): string => (ms / 1000).toFixed(1);
const kb = (bytes: number): string => `${Math.max(1, Math.round(bytes / 1000))} KB`;
const heaviest = (of: readonly Got[]): string => of.slice(0, 3).map((g) => `${nameOf(g.url)} ${kb(g.bytes)}`).join(", ");

const tuneSaid = (t: Tune): string => `${t.name} ${t.bytes === 0 ? "nothing yet" : kb(t.bytes)}, ${secs(t.from)} to ${t.to === null ? "past the end" : secs(t.to)} s${t.heard === null ? ", not heard" : `, heard from ${secs(t.heard)} s`}`;

export type Line = { readonly kb: number; readonly ms: number };
export type Goals = { readonly title: number; readonly whole: number };

/** The one line of a visit and, where a goal is missed, what it waited for: what `pnpm yard playable` says. */
export function adviceOf(r: SlowRead, line: Line, goals: Goals): readonly string[] {
  const title = r.title === null ? "no way into a run came" : `the title after ${secs(r.title)} s (goal ${goals.title})`;
  const page = r.title === null ? "" : r.press === null ? ", and nothing on it could be pressed" : r.whole === null ? `, and no whole page in the ${secs(r.until)} s after the press` : `, the first whole page ${secs(r.whole)} s after the press (goal ${goals.whole})`;
  const half = r.half === null ? "" : ` Something was seen half for ${secs(r.half.to - r.half.from)} s (goal none): ${r.half.of.slice(0, 3).join(", ")}${r.half.of.length > 3 ? ` and ${r.half.of.length - 3} more` : ""}.`;
  return [
    `On a slow line (${line.kb} KB a second, ${line.ms} ms): ${title}${page}.${half}`,
    ...(r.title !== null && r.title > 1000 * goals.title ? [`The title waited for ${heaviest(r.forTitle)}`] : []),
    ...(r.press !== null && (r.whole === null || r.whole > 1000 * goals.whole) ? [`The first whole page waited for ${heaviest(r.forPage)}${r.lacks.length === 0 ? "" : `; still on its way: ${r.lacks.slice(0, 3).join(", ")}`}`] : []),
  ];
}

/** What the numbers are made of, for the command. */
export function madeOf(r: SlowRead): readonly string[] {
  if (r.title === null || r.press === null) return [];
  const sum = (of: readonly Got[]): number => of.reduce((n, g) => n + g.bytes, 0);
  const answered = r.answered === null ? "no page of a run stood" : `a page of the run (${r.page}) stood ${secs(r.answered)} s after the press`;
  return [
    `title: ${kb(sum(r.forTitle))} in ${r.forTitle.length} files, the heaviest ${heaviest(r.forTitle)}`,
    `press ${secs(r.press - r.title)} s after the title; ${answered}${r.whole === null || r.answered === null ? "" : r.whole - r.answered < 50 ? ", whole at once" : `, whole ${secs(r.whole - r.answered)} s later`}`,
    `until then ${kb(sum(r.forPage))} in ${r.forPage.length} files, the heaviest ${heaviest(r.forPage)}; nothing was on the line for ${secs(r.idle)} s of it`,
    r.music.length === 0 ? "no music was asked for" : `music, from the press: ${kb(r.music.reduce((n, t) => n + t.bytes, 0))} in ${r.music.length} file${r.music.length === 1 ? "" : "s"}: ${r.music.map(tuneSaid).join("; ")}`,
    ...(r.half === null ? [`nothing was seen half${r.unplaced.length === 0 ? "" : ", as far as can be told"}`] : [`half for ${secs(r.half.to - r.half.from)} s, from ${secs(r.half.from)} s after the press: ${r.half.of.join(", ")}`]),
    ...(r.unplaced.length === 0 ? [] : [`the game's own code asked for ${r.unplaced.length} picture${r.unplaced.length === 1 ? "" : "s"} that came after the page was taken for whole, and does not say what for (packages/shell/src/art/coming.ts \`askFor\`): ${r.unplaced.slice(0, 4).join(", ")}${r.unplaced.length > 4 ? ` and ${r.unplaced.length - 4} more` : ""}. The pictures of --out show whether they stand on it`]),
  ];
}
