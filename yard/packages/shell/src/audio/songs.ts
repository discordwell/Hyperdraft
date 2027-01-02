// Songs as a game's page plays them, one after another: piece after piece out of a song's one file, each to the sample
// after the last, to its end, or round again without a hole where no other song follows. Which song is heard where is the
// game's to say (its client/tune.ts); tools/audio/songs.ts makes the files and the table of their pieces.
//
// What is held is a few files as they came, two megabytes each, and the two pieces that are heard and come next: a
// browser's own loop of a file leaves a hole, and the whole of a song decoded takes 65 MB, of a phone's memory too
// (2027-01-02).

import { quiet } from "../art/coming.ts";
import type { AudioBed } from "../game.ts";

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
export type Songs = Readonly<Record<string, { readonly files: SongFiles; readonly cuts: SongCuts }>>;

/** Half of what one piece takes to go over into the next, s: they are the same there but for the place where it goes round. */
const OVER = 0.012;
/** How fast it comes in where nothing was before it, s. */
const IN = 0.03;
/** The next piece is made ready so long before it is heard, s; and how often the page looks, ms. */
const AHEAD = 2, LOOKS_MS = 400;
/** In what bits a piece comes that is not wanted yet, bytes. */
const BIT = 50_000;
/** How long after a file that broke off it is asked for again, ms. */
const AGAIN_MS = [1000, 4000, 15_000] as const;

const wait = (ms: number): Promise<void> => new Promise((on) => setTimeout(on, ms));

// ---- the files --------------------------------------------------------------------------------------------------------

/** One part of a file by itself; null where it does not come, or the server gives no parts. */
async function alone(url: string, [at, long]: Part, signal: AbortSignal): Promise<ArrayBuffer | null> {
  try {
    // It is small, and heard in a moment: not behind the pictures, as the whole is.
    const r = await fetch(url, { signal, headers: { range: `bytes=${at}-${at + long - 1}` } });
    if (r.status === 206) return await r.arrayBuffer();
    void r.body?.cancel();
  } catch {
    // It comes with the whole.
  }
  return null;
}

/** The same bit by bit, the last of them within so many ms, so that the pictures have the rest of the line; `hurry`: it is wanted now. On a line that has no time to spare the bits follow each other at once. */
async function trickles(url: string, [at, long]: Part, ms: number, hurry: Promise<void>, signal: AbortSignal): Promise<ArrayBuffer | null> {
  const all = new Uint8Array(long), end = performance.now() + ms;
  for (let from = 0; from < long; from += BIT) {
    const since = performance.now(), x = await alone(url, [at + from, Math.min(BIT, long - from)], signal);
    if (x === null) return null;
    all.set(new Uint8Array(x), from);
    const now = performance.now(), left = Math.ceil((long - from) / BIT) - 1, spare = left === 0 ? 0 : (end - now) / left - (now - since);
    if (spare > 0) await Promise.race([wait(spare), hurry]);
  }
  return all.buffer;
}

/** A part that lies so much further on in its file than what is here comes by itself, though the whole is on its way, bytes. */
const FAR = 150_000;

/**
 * A file on its way: any part of it as soon as that is here (`then`: one that is wanted in so many s), and when all of it is, or
 * it has not come for good. All of it is asked for once `after` is over, what has the line before it, and from where the
 * parts end that came by themselves till then. Regressions: for 27 s, while the pictures came, there was no music (a first
 * visit filmed on the owner's line, 2026-12-24); and the whole began at its first byte again, so that a song that was heard
 * waited 12 s for its next part (70 KB a second, 2027-01-02).
 */
type Coming = { readonly url: string; readonly whole: Promise<void>; state(): "comes" | "whole" | "failed"; part(p: Part): Promise<ArrayBuffer>; then(p: Part, s: number): void; stop(): void };
function comes(url: string, after?: () => Promise<unknown>): Coming {
  let have = new Uint8Array(0), size = 0, over: unknown = null, state: ReturnType<Coming["state"]> = "comes", begun = after === undefined;
  const told = new Set<() => void>(), tell = (): void => [...told].forEach((on) => on()), no = new AbortController(), parts = new Map<number, { readonly comes: Promise<ArrayBuffer | null>; readonly hurry: () => void }>();
  const room = (long: number): void => {
    if (long <= have.length) return;
    const more = new Uint8Array(long);
    more.set(have.subarray(0, size));
    have = more;
  };
  const take = (x: Uint8Array): void => {
    if (size + x.length > have.length) room(Math.max(2 * have.length, size + x.length));
    have.set(x, size);
    size += x.length;
    tell();
  };
  const fetches = async (): Promise<void> => {
    // Behind what the page draws.
    const r = await fetch(url, { priority: "low", signal: no.signal, ...(size > 0 ? { headers: { range: `bytes=${size}-` } } : {}) } as RequestInit);
    // Nothing lies after what is here.
    if (r.status === 416) return;
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    if (r.status !== 206) size = 0;
    room(size + (Number(r.headers.get("content-length")) || 1 << 21));
    const from = r.body?.getReader();
    if (from === undefined) return take(new Uint8Array(await r.arrayBuffer()));
    for (let got = await from.read(); !got.done; got = await from.read()) take(got.value);
  };
  /** A part did not come by itself: nothing has the line before the whole any more. */
  let refused = (): void => undefined;
  const whole = (async () => {
    if (after !== undefined) await Promise.race([after(), new Promise<void>((on) => (refused = on))]);
    // One that is on its way by itself is not asked for twice.
    await Promise.all([...parts.values()].map((x) => (x.hurry(), x.comes)));
    begun = true;
    if (no.signal.aborted) return;
    for (const ms of [...AGAIN_MS, null])
      try {
        await fetches();
        state = "whole";
        over = new Error(`${url} is shorter than its table says`);
        break;
      } catch (e) {
        // Nobody waits for it any more.
        if (no.signal.aborted) return;
        if (ms === null) [state, over] = ["failed", e];
        else await wait(ms);
      }
    tell();
  })();
  const isHere = ([at, long]: Part): boolean => size >= at + long;
  /** A part on its way by itself, asked for once; `s`: it is wanted in so many, absent: now. One that lies on from what is here is kept with that. */
  const itself = (p: Part, s?: number): Promise<ArrayBuffer | null> => {
    const had = parts.get(p[0]);
    if (had !== undefined) {
      if (s === undefined) had.hurry();
      return had.comes;
    }
    let hurry = (): void => undefined;
    const wanted = new Promise<void>((on) => (hurry = on));
    const comes = (s === undefined ? alone(url, p, no.signal) : trickles(url, p, 1000 * s, wanted, no.signal)).then((x) => {
      if (x !== null && !begun && p[0] === size) {
        take(new Uint8Array(x));
        parts.delete(p[0]);
      }
      if (x === null) refused();
      return x;
    });
    parts.set(p[0], { comes, hurry });
    return comes;
  };
  return {
    url,
    whole,
    state: () => state,
    stop: () => no.abort(),
    then: (p, s) => void (isHere(p) || (begun && p[0] <= size + FAR) || itself(p, s)),
    async part(p) {
      const [at, long] = p;
      if (!isHere(p) && (!begun || parts.has(at) || at > size + FAR)) {
        const x = await itself(p);
        // Who plays it takes it apart: it is given away once.
        parts.delete(at);
        if (x !== null) return x;
      }
      return new Promise((on, off) => {
        const look = (): void => {
          if (!isHere(p) && over === null) return;
          told.delete(look);
          if (isHere(p)) on(have.slice(at, at + long).buffer);
          else off(over);
        };
        told.add(look);
        look();
      });
    },
  };
}

/** How many songs' files are kept: one that was heard is here again at once. */
const KEPT = 4;
/** They, the one asked for last at the end; of those on their way, the one that is heard, and one that is to come. */
const here = new Map<string, Coming>();
let heard: Coming | null = null, ahead: Coming | null = null;

function asked(url: string, after?: () => Promise<unknown>): Coming {
  const had = here.get(url), it = had === undefined || had.state() === "failed" ? comes(url, after) : had;
  here.delete(url);
  here.set(url, it);
  return it;
}
/** The line is for one song at a time, and one nobody waits for any more goes. */
function lets(): void {
  for (const [url, it] of here) {
    if (it === heard || it === ahead || (it.state() === "whole" && here.size <= KEPT)) continue;
    it.stop();
    here.delete(url);
  }
}
function fileHeard(url: string, after?: () => Promise<unknown>): Coming {
  heard = asked(url, after);
  if (ahead === heard || heard.state() === "comes") ahead = null;
  lets();
  return heard;
}
/** Has a song come before it is wanted, in place of the one that was to come till now. */
function fetchAhead(files: SongFiles): void {
  const kind = kindsHere()[0];
  if (kind === undefined || files[kind] === heard?.url) return;
  ahead = asked(files[kind]);
  lets();
}

/**
 * Has one song come before it is wanted, each time this is called: once all of the one that is heard is here, and what
 * the game has come `first`, and the page waits for nothing. Only then is it asked `which`; null for none.
 */
export function songAhead(which: () => SongFiles | null, first: () => Promise<unknown> = () => Promise.resolve()): () => Promise<void> {
  let looks: Promise<void> | null = null;
  return () =>
    (looks ??= (async () => {
      // The page may have turned to another song meanwhile, which has the line first.
      do {
        await heard?.whole;
        await first();
        await quiet();
      } while (heard?.state() === "comes");
      looks = null;
      const files = which();
      if (files !== null) fetchAhead(files);
    })());
}

const TYPE = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"' } as const;
/** The formats this browser says it plays, the better first; one it cannot take apart after all is given up. */
let kinds: readonly Kind[] | null = null;
const kindsHere = (): readonly Kind[] => (kinds ??= (["webm", "m4a"] as const).filter((k) => typeof Audio === "undefined" || new Audio().canPlayType(TYPE[k]) !== ""));

/** A song that is heard now: its pieces, each as it can be played; `then`: one that is wanted in so many s. `after`: what has the line before all of it. */
function reads(files: SongFiles, after?: () => Promise<unknown>): { piece(ctx: BaseAudioContext, cut: SongCut): Promise<AudioBuffer>; then(cut: SongCut, s: number): void } {
  let now: { readonly kind: Kind; readonly file: Coming } | null = null;
  const file = (): NonNullable<typeof now> => {
    const kind = kindsHere()[0];
    if (kind === undefined) throw new Error("the browser plays neither of its files");
    return now?.kind === kind ? now : (now = { kind, file: fileHeard(files[kind], after) });
  };
  return {
    then: (cut, s) => ((f) => f.file.then(cut[f.kind], s))(file()),
    async piece(ctx, cut) {
      for (;;) {
        const f = file(), part = await f.file.part(cut[f.kind]);
        try {
          return await ctx.decodeAudioData(part);
        } catch (e) {
          if (kindsHere().length < 2) throw e;
          kinds = kindsHere().filter((k) => k !== f.kind);
        }
      }
    },
  };
}

// ---- the bed ----------------------------------------------------------------------------------------------------------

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

/** A breath between one song and the next, s; and how long one takes to go that makes way for another, s. */
const BREATH = 0.5, GOES = 1.6;

/** Where in itself a song comes in: at its start, with its strongest bars, or with the piece after the one it was left in. */
export type From = "start" | "strong" | "on";
/** How the song that is heard makes way: within so many seconds, and the next comes in so many after the turn was told, where that is later. */
export type Turn = { readonly goes?: number; readonly after?: number };

/**
 * What a bed of songs asks of its game. `begins`: the song that is to come now, `through` the one that was just heard to its end, null where none was; `from`: where it comes in (absent: at its
 * start); `next`: the one after the one that is heard, null where that goes round; `onTurn`: who is told when the song
 * that is heard is to make way for the one `begins` says then; `rest`: what has the line
 * before the whole of a song, whose pieces come by themselves till then (absent: nothing); `silent`: nobody
 * hears the music, and nothing of it is fetched; `began`: a song is heard now.
 */
export type Asks = { readonly begins: (through: string | null) => string; readonly from?: (song: string) => From; readonly next: () => string | null; readonly onTurn: (told: ((how?: Turn) => void) | null) => void; readonly rest?: () => Promise<unknown>; readonly silent: () => boolean; readonly began: () => void };

/** One song as it is heard: its way out, its pieces on the clock, which of them begins when, and whether it goes on. */
type Voice = { readonly song: string; readonly out: GainNode; readonly laid: Set<AudioBufferSourceNode>; readonly begins: (readonly [when: number, piece: number])[]; on: boolean };

/**
 * A game's songs as one of the page's beds. At a turn the song that is heard goes on until the first piece of the next is
 * here, and then makes way: never two at once, and on a slow line no silence. Regression (a first visit filmed on the
 * owner's line, 2026-12-24): in one game the tune went as the first fight opened, whose own came 12 s later.
 */
export function songsBed(songs: Songs, o: Asks): AudioBed {
  const long = (c: SongCut): number => c.samples / RATE;
  /** The piece each song goes on with. */
  const left = new Map<string, number>();
  return {
    seconds: 150,
    live(ctx, to, at) {
      const voices = new Set<Voice>();
      let over = false, turns = 0;
      const keeps = (v: Voice): void => {
        const { to: end, from, cuts } = songs[v.song]!.cuts, now = v.begins.findLast(([when]) => when <= ctx.currentTime);
        const next = now === undefined ? v.begins[0]?.[1] : now[1] + 1;
        left.set(v.song, next === undefined || next === end ? from : next % cuts.length);
      };
      /** All that is heard goes, and when it is gone. */
      const leave = (goes: number): number => {
        const now = ctx.currentTime;
        let gone = now;
        for (const v of voices) {
          voices.delete(v);
          keeps(v);
          v.on = false;
          if (v.laid.size === 0) continue;
          v.out.gain.setValueAtTime(1, now);
          v.out.gain.linearRampToValueAtTime(0, now + goes);
          for (const it of v.laid) it.stop(now + goes);
          gone = now + goes;
        }
        return gone;
      };
      const begin = async (soonest: number, turn: Turn | null, through: string | null = null): Promise<void> => {
        const me = ++turns, mine = (): boolean => !over && me === turns, goes = turn?.goes ?? GOES, after = turn?.after ?? 0;
        let when = Math.max(soonest, ctx.currentTime + after);
        // A silence that is meant begins at once.
        if (turn !== null && after > goes) leave(goes);
        const song = o.begins(through), { files, cuts: { cuts, ...s } } = songs[song]!;
        while (mine() && o.silent()) await wait(LOOKS_MS);
        if (!mine()) return;
        const file = reads(files, o.rest), from = o.from?.(song) ?? "start";
        let i = from === "strong" ? s.strong : from === "on" ? (left.get(song) ?? 0) : 0, piece = await file.piece(ctx, cuts[i]!);
        if (!mine()) return;
        if (turn !== null) when = Math.max(when, leave(goes));
        const v: Voice = { song, out: ctx.createGain(), laid: new Set(), begins: [], on: true };
        v.out.connect(to);
        voices.add(v);
        for (let first = true; ; first = false) {
          // On a line that did not bring it in time it goes on as soon as it is here.
          const now = ctx.currentTime + 0.05, late = now > when;
          if (late) when = now;
          const it = lay(ctx, v.out, piece, when, long(cuts[i]!), first || late);
          v.laid.add(it);
          it.addEventListener("ended", () => v.laid.delete(it));
          v.begins.push([when, i]);
          when += long(cuts[i]!);
          if (first) o.began();
          if (++i === s.to && o.next() === null) i = s.from;
          if (i < cuts.length && !o.silent()) file.then(cuts[i]!, when - AHEAD - ctx.currentTime);
          while (!over && v.on && (ctx.currentTime < when - AHEAD || o.silent())) await wait(LOOKS_MS);
          if (over || !v.on) return;
          // The next song, unless the page turns to one meanwhile.
          if (i === cuts.length) return mine() ? begin(when + BREATH, null, song) : undefined;
          piece = await file.piece(ctx, cuts[i]!);
          if (over || !v.on) return;
        }
      };
      const go = (soonest: number, turn: Turn | null): void => void begin(soonest, turn).catch((e: unknown) => console.warn("A song did not come", e));
      o.onTurn((how = {}) => {
        if (!over) go(0, how);
      });
      go(at, null);
      return (until) => {
        over = true;
        o.onTurn(null);
        for (const v of voices) {
          keeps(v);
          for (const it of v.laid) it.stop(until + 0.05);
        }
      };
    },
    async draw(ctx) {
      const { files, cuts: { cuts } } = Object.values(songs)[0]!, file = reads(files);
      let at = 0;
      for (const c of cuts) {
        lay(ctx, ctx.destination, await file.piece(ctx, c), at, long(c), at === 0);
        at += long(c);
      }
    },
  };
}
