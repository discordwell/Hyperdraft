// A game's songs as its page hears them (src/audio/songs.ts), and every game's songs as they lie in its folder.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Asks, Songs } from "../src/audio/songs.ts";
import { RATE } from "../src/audio/songs.ts";

const GAMES = new URL("../../../games/", import.meta.url);

// A song's table and its files are made together (tools/audio/songs.ts), and another take is one file laid over the last. A site
// was built once with none of its songs, and said nothing (2027-01-02).
it("a song's pieces fill its two files to the byte, in every game", async () => {
  const tables = readdirSync(GAMES).filter((g) => existsSync(new URL(`${g}/client/songs.gen.ts`, GAMES)));
  expect(tables).not.toEqual([]);
  for (const g of tables) {
    const { SONGS } = (await import(new URL(`${g}/client/songs.gen.ts`, GAMES).href)) as { readonly SONGS: Readonly<Record<string, Songs[string]["cuts"]>> };
    for (const [song, { cuts }] of Object.entries(SONGS)) for (const kind of ["webm", "m4a"] as const) {
      const file = readFileSync(new URL(`${g}/audio/songs/${song}.${kind}`, GAMES)), name = `${g}: ${song}.${kind}`;
      expect(cuts.reduce((at, c) => (expect(c[kind][0], name).toBe(at), at + c[kind][1]), 0), name).toBe(file.length);
      // Each piece begins as a whole file does.
      for (const c of cuts) expect(file.subarray(c[kind][0], c[kind][0] + 8).toString("latin1"), name).toMatch(kind === "webm" ? /^\x1aE\xdf\xa3/ : /ftyp$/);
    }
  }
});

// ---- heard on a clock moved by hand ------------------------------------------------------------------------------------

/** Four pieces of 10 s a song, each ten bytes that name the song and the piece. */
const song = (name: string): Songs[string] => ({ files: { webm: name, m4a: name }, cuts: { from: 1, to: 4, strong: 2, cuts: [0, 1, 2, 3].map((i) => ({ samples: 10 * RATE, webm: [10 * i, 10], m4a: [10 * i, 10] })) } });
type Heard = { readonly song: string; readonly piece: number; readonly from: number; readonly out: object; to: number };

/** A page with two songs, whose files come when `comes` says. */
async function page(asks: Partial<Asks>, gives = 206) {
  vi.resetModules();
  const { songsBed } = await import("../src/audio/songs.ts");
  const heard: Heard[] = [], ctx = { currentTime: 0 } as { currentTime: number }, faded = new Map<object, number>(), lines = new Map<string, () => void>(), wholes: number[] = [], parts: number[] = [];
  const gain = () => {
    const node: { gain: unknown; into: object | null; connect(n: object): object; disconnect(): void } = {
      into: null,
      gain: { setValueAtTime: () => undefined, linearRampToValueAtTime: (v: number, at: number) => void (v === 0 && faded.set(node, at)) },
      connect: (n) => ((node.into = n), n),
      disconnect: () => undefined,
    };
    return node;
  };
  Object.assign(ctx, {
    decodeAudioData: async (b: ArrayBuffer) => new TextDecoder().decode(b),
    createGain: gain,
    createBufferSource: () => {
      let mine: Heard | null = null;
      const over = new Set<() => void>();
      const src = {
        buffer: "" as string,
        connect: (n: { connect(x: object): object; into: object | null }) => ((src.to = n), n),
        to: null as { into: object | null } | null,
        addEventListener: (_: string, fn: () => void) => void over.add(fn),
        start: (at: number) => void heard.push((mine = { song: src.buffer.slice(0, -2).trim(), piece: Number(src.buffer.slice(-1)), from: at, to: Infinity, out: src.to!.into! })),
        stop: (at: number) => void (mine!.to = at),
      };
      return src;
    },
  });
  const file = (url: string): string => [0, 1, 2, 3].map((i) => `${url.padEnd(8)} ${i}`).join("");
  vi.stubGlobal("fetch", async (url: string, { headers = {} }: { readonly headers?: { readonly range?: string } } = {}) => {
    const [, from = "0", to = ""] = /^bytes=(\d+)-(\d*)$/.exec(headers.range ?? "") ?? [];
    if (to !== "") parts.push(Number(from) / 10);
    if (to !== "") return new Response(file(url).slice(Number(from), Number(to) + 1), { status: gives });
    wholes.push(Number(from));
    return new Promise((on) => lines.set(url, () => on(new Response(file(url).slice(Number(from)), { status: from === "0" ? 200 : 206 }))));
  });
  let turn: Parameters<Asks["onTurn"]>[0] = null, wants = "line";
  const bed = songsBed({ line: song("line"), fight: song("fight") }, { begins: () => wants, next: () => null, onTurn: (t) => void (turn = t), silent: () => false, began: () => undefined, ...asks });
  const goes = async (s: number): Promise<void> => {
    for (let t = 0; t < s * 10; t++) (ctx.currentTime += 0.1), await vi.advanceTimersByTimeAsync(100);
  };
  if (!("live" in bed) || bed.live === undefined) throw new Error("no live bed");
  bed.live(ctx as unknown as BaseAudioContext, {} as AudioNode, 0);
  /** What sounds now: each song once, whatever pieces of it do. */
  const now = (): readonly string[] => [...new Set(heard.filter((h) => h.from <= ctx.currentTime && h.to > ctx.currentTime).map((h) => h.song))];
  return { goes, now, heard, wholes, parts, comes: (url: string) => lines.get(url)?.(), asks: (url: string) => lines.has(url), turns: (to: string, how = {}) => ((wants = to), turn?.(how)) };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => (vi.useRealTimers(), vi.unstubAllGlobals()));

// A first visit filmed on the owner's line, 2026-12-24: the tune went as the first fight opened, whose own came 12 s later.
it("a song makes way once the next is here: no silence on a slow line and never two at once; and it goes on where it was left", async () => {
  const p = await page({ from: () => "on" });
  await p.goes(1);
  p.comes("line");
  await p.goes(14);
  expect(p.now()).toEqual(["line"]);
  p.turns("fight");
  for (let s = 0; s < 12; s++) await p.goes(1), expect(p.now(), `${s} s on`).toEqual(["line"]);
  p.comes("fight");
  const sounds: string[] = [];
  for (let t = 0; t < 40; t++) await p.goes(0.1), sounds.push(p.now().join(" and "));
  expect([...new Set(sounds)].filter((x) => x !== "")).toEqual(["line", "fight"]);
  const fight = p.heard.find((h) => h.song === "fight")!, was = p.heard.filter((h) => h.song === "line" && h.from < fight.from).at(-1)!;
  p.turns("line");
  await p.goes(4);
  expect(p.now()).toEqual(["line"]);
  expect(p.heard.find((h) => h.song === "line" && h.from > fight.from)!.piece).toBe((was.piece % 3) + 1);
});

// The same visit: for 27 s, while the pictures of the story came, there was no music. And 2 January 2027, 70 KB a second: the whole
// file began at its first byte again, and the song that was heard stopped for 12 s.
it("while pictures have the line a song sounds piece by piece, and its file comes after them from where the pieces end", async () => {
  let pictures = (): void => undefined;
  const p = await page({ rest: () => new Promise<void>((on) => (pictures = on)) });
  await p.goes(5);
  // One after another, each as it is due: the pictures have the rest of the line.
  expect([p.now(), p.asks("line"), p.parts]).toEqual([["line"], false, [0, 1]]);
  pictures();
  await p.goes(1);
  const [from] = p.wholes, here = p.heard.length;
  expect(from).toBeGreaterThanOrEqual(10 * here);
  p.comes("line");
  await p.goes(30);
  expect(p.now()).toEqual(["line"]);
  expect(p.heard.slice(0, 4).map((h) => h.piece)).toEqual([0, 1, 2, 3]);
});

// Make Them Work!'s own test, 2 January 2027: behind a server that gives no parts of a file the song waited for the last picture.
it("where no piece comes by itself the whole file is asked for at once", async () => {
  const p = await page({ rest: () => new Promise<void>(() => undefined) }, 200);
  await p.goes(1);
  p.comes("line");
  await p.goes(1);
  expect(p.now()).toEqual(["line"]);
});

// The owner, 2027-01-02: with the sound off nothing of it is to be fetched.
it("nothing of a song is fetched while nobody hears it", async () => {
  let silent = true;
  const p = await page({ silent: () => silent });
  await p.goes(5);
  expect(p.asks("line")).toBe(false);
  silent = false;
  await p.goes(1);
  expect(p.asks("line")).toBe(true);
});
