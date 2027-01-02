// Songs as the page plays them, one after another (tune.ts says which; audio/songs.ts makes their files): piece after piece out of a
// song's one file, each to the sample after the last, to its end, or round again without a hole where no other song follows. What is held
// is the file as it came, two megabytes of it, and the two pieces that are heard and come next: a browser's own loop of a file leaves a
// hole, and the whole of a song decoded takes 65 MB, of a phone's memory too (2027-01-02).

import type { AudioBed } from "../../../packages/shell/src/game.ts";

/** Samples a second the pieces are cut at. */
export const RATE = 48_000;
/** So many samples of what is round a piece are in it on both sides. */
export const PAD = 2400;

type Part = readonly [at: number, size: number];
/** A piece: how long it is, samples, and where it lies in each of the two files, bytes. */
export type SongCut = { readonly samples: number; readonly webm: Part; readonly m4a: Part };
/** A song: its pieces, the one it is at its strongest from, and for one that goes round, the one before which it leaves off and the one it goes on from. */
export type SongCuts = { readonly from: number; readonly to: number; readonly strong: number; readonly cuts: readonly SongCut[] };
type Kind = "webm" | "m4a";
export type SongFiles = Readonly<Record<Kind, string>>;

/** Half of what one piece takes to go over into the next, s: they are the same there but for the place where it goes round. */
const OVER = 0.012;
/** How fast it comes in where nothing was before it, s. */
const IN = 0.03;
/** The next piece is asked for so long before it is heard, s; and how often the page looks, ms. */
const AHEAD = 7, LOOKS_MS = 400;
/** How long after a file that broke off it is asked for again, ms. */
const AGAIN_MS = [1000, 4000, 15_000] as const;

const wait = (ms: number): Promise<void> => new Promise((on) => setTimeout(on, ms));

/** A file on its way: any part of it as soon as that is here. */
type Coming = { readonly url: string; part(p: Part): Promise<ArrayBuffer> };
function comes(url: string): Coming {
  let have = new Uint8Array(0), size = 0, over: unknown = null;
  const told = new Set<() => void>(), tell = (): void => [...told].forEach((on) => on());
  const fetches = async (): Promise<void> => {
    // Behind what the page draws.
    const r = await fetch(url, { priority: "low" } as RequestInit);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    have = new Uint8Array(Number(r.headers.get("content-length")) || 1 << 21);
    size = 0;
    const take = (x: Uint8Array): void => {
      if (size + x.length > have.length) {
        const more = new Uint8Array(Math.max(2 * have.length, size + x.length));
        more.set(have.subarray(0, size));
        have = more;
      }
      have.set(x, size);
      size += x.length;
      tell();
    };
    const from = r.body?.getReader();
    if (from === undefined) return take(new Uint8Array(await r.arrayBuffer()));
    for (let got = await from.read(); !got.done; got = await from.read()) take(got.value);
  };
  void (async () => {
    for (const ms of [...AGAIN_MS, null])
      try {
        await fetches();
        over = new Error(`${url} is shorter than its table says`);
        break;
      } catch (e) {
        if (ms === null) over = e;
        else await wait(ms);
      }
    tell();
  })();
  return {
    url,
    part: ([at, long]) =>
      new Promise((on, off) => {
        const look = (): void => {
          if (size < at + long && over === null) return;
          told.delete(look);
          if (size >= at + long) on(have.slice(at, at + long).buffer);
          else off(over);
        };
        told.add(look);
        look();
      }),
  };
}

/** So many songs are kept as they came: the one that is heard, and the one before it or the next. */
const KEPT = 2;
let kept: readonly Coming[] = [];
function fileOf(url: string): Coming {
  const it = kept.find((x) => x.url === url) ?? comes(url);
  kept = [it, ...kept.filter((x) => x !== it)].slice(0, KEPT);
  return it;
}
/** Has the next song come beside the one that is heard. */
export function fetchSong(files: SongFiles): void {
  const kind = kindsHere()[0];
  if (kind !== undefined) fileOf(files[kind]);
}

const TYPE = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"' } as const;
/** The formats this browser says it plays, the better first; one it cannot take apart after all is given up. */
let kinds: readonly Kind[] | null = null;
const kindsHere = (): readonly Kind[] => (kinds ??= (["webm", "m4a"] as const).filter((k) => typeof Audio === "undefined" || new Audio().canPlayType(TYPE[k]) !== ""));

async function pieceOf(ctx: BaseAudioContext, files: SongFiles, cut: SongCut): Promise<AudioBuffer> {
  for (;;) {
    const kind = kindsHere()[0];
    if (kind === undefined) throw new Error("the browser plays neither of its files");
    const part = await fileOf(files[kind]).part(cut[kind]);
    try {
      return await ctx.decodeAudioData(part);
    } catch (e) {
      if (kindsHere().length < 2) throw e;
      kinds = kindsHere().filter((k) => k !== kind);
    }
  }
}

/** A piece on the audio clock from `at` on. `fresh`: nothing of the song was heard before it. */
function lay(ctx: BaseAudioContext, to: AudioNode, piece: AudioBuffer, at: number, long: number, fresh: boolean): AudioBufferSourceNode {
  const it = ctx.createBufferSource(), gain = ctx.createGain(), end = at + long, before = fresh ? 0 : OVER;
  it.buffer = piece;
  it.connect(gain).connect(to);
  gain.gain.setValueAtTime(0, at - before);
  gain.gain.linearRampToValueAtTime(1, at + (fresh ? IN : OVER));
  gain.gain.setValueAtTime(1, end - OVER);
  gain.gain.linearRampToValueAtTime(0, end + OVER);
  it.start(at - before, PAD / RATE - before);
  it.stop(end + OVER);
  it.onended = () => gain.disconnect();
  return it;
}

/** A breath between one song and the next, s; and how long one takes to go that makes way for the next, s. */
const BREATH = 0.5, GOES = 1.6;

export type Songs = Readonly<Record<string, { readonly files: SongFiles; readonly cuts: SongCuts }>>;
/** What a bed of songs asks: see tune.ts `lists`. `strong`: the first of them comes in with its strongest bars; `waits`: what has the line before them; `silent`: nobody hears the music, and nothing of it is fetched. */
export type Asks = { readonly begins: () => string; readonly next: () => string | null; readonly onTurn: (told: (() => void) | null) => void; readonly strong: () => boolean; readonly waits: () => Promise<unknown>; readonly silent: () => boolean; readonly idle: () => Promise<unknown> };

/** Somebody's songs as one of the page's beds. */
export function songsBed(songs: Songs, o: Asks): AudioBed {
  const long = (c: SongCut): number => c.samples / RATE;
  return {
    seconds: 150,
    live(ctx, to, at) {
      const laid = new Set<AudioBufferSourceNode>();
      let over = false, when = at, turned = false, now: GainNode | null = null;
      const on = (): boolean => !over && !turned;
      const plays = async (song: string, from: "start" | "strong"): Promise<void> => {
        const { files, cuts: { cuts, ...s } } = songs[song]!, mine = ctx.createGain();
        [now, turned] = [mine, false];
        mine.connect(to);
        for (let i = from === "strong" ? s.strong : 0, first = true; i < cuts.length; first = false) {
          while (on() && o.silent()) await wait(LOOKS_MS);
          if (!on()) return;
          const piece = await pieceOf(ctx, files, cuts[i]!);
          if (!on()) return;
          // On a line that did not bring it in time it goes on as soon as it is here.
          const soonest = ctx.currentTime + 0.05, late = soonest > when, it = lay(ctx, mine, piece, late ? soonest : when, long(cuts[i]!), first || late);
          laid.add(it);
          it.addEventListener("ended", () => laid.delete(it));
          when = (late ? soonest : when) + long(cuts[i]!);
          // The next song comes behind this one, on a line that is idle.
          if (i === 2) void o.idle().then(() => { const next = on() && !o.silent() ? o.next() : null; if (next !== null) fetchSong(songs[next]!.files); });
          if (++i === s.to && o.next() === null) i = s.from;
          while (on() && ctx.currentTime < when - AHEAD) await wait(LOOKS_MS);
        }
      };
      o.onTurn(() => {
        if (now === null || over) return;
        turned = true;
        now.gain.setValueAtTime(1, ctx.currentTime);
        now.gain.linearRampToValueAtTime(0, ctx.currentTime + GOES);
        for (const it of laid) it.stop(ctx.currentTime + GOES);
        when = ctx.currentTime + GOES;
      });
      void (async () => {
        await o.waits();
        for (let first = true; !over; first = false) {
          await plays(o.begins(), first && o.strong() ? "strong" : "start");
          if (!turned) when += BREATH;
        }
      })().catch((e: unknown) => console.warn("A song did not come", e));
      return (until) => {
        over = true;
        o.onTurn(null);
        for (const it of laid) it.stop(until + 0.05);
      };
    },
    async draw(ctx) {
      const { files, cuts: { cuts } } = Object.values(songs)[0]!;
      let at = 0;
      for (const c of cuts) {
        lay(ctx, ctx.destination, await pieceOf(ctx, files, c), at, long(c), at === 0);
        at += long(c);
      }
    },
  };
}
