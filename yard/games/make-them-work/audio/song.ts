// The songs as the page hears them: one for each act, which goes on from page to page, and one that comes in with whoever waits at its end
// (where.ts). They are one bed, over the page's own (game.ts); how its pieces follow each other is the shell's (packages/shell/src/audio/songs.ts).
//
// A fight is about a noise, and the noise comes first. Measured on 2 January 2027, as loud as the page plays them: at no level are a noise
// and a song both clear, for a song 3 dB under a noise still takes two fifths of it away. So the noise is alone as a fight begins. While the
// fight goes well his song is under it; once it goes badly the song is gone, and it never stays half there. When the noise stops there is
// nothing, then a bird, and then the song. In a boss's fight it is the boss's song, and that one stays.

import type { AudioBed } from "../../../packages/shell/src/game.ts";
import { ahead, sparing } from "../../../packages/shell/src/art/ahead.ts";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import { type Songs, type Turn, songAhead, songsBed } from "../../../packages/shell/src/audio/songs.ts";
import { hears, now } from "./now.ts";
import { gain } from "./tape.ts";
import { ACTS, BOSS, type Song, TUNES, songOf } from "./where.ts";

type Live = Extract<AudioBed, { readonly seconds: number }> & { live(ctx: BaseAudioContext, to: AudioNode, at: number): (until: number) => void };
/** Where he stands: on a page of the act, where he wakes, in a fight; and where no song is heard, on the bus to the next act or anywhere else. `act`: null before a run. */
export type Stands = { readonly at: "open" | "wakes" | "fight" | "bus" | "none"; readonly act: number | null; readonly boss: boolean };
export type SongOfPage = { readonly bed: AudioBed; /** He stands there now. */ stand(is: Stands): void; /** The sound or the music is off: nothing of a song is fetched. */ mutes(is: boolean): void; /** The page is heard: the song of the place he comes to next may come. */ looks(): void };

/**
 * How loud, dB on a song as its file has it (-18 LUFS) before the game's own 14: on a page of its own -21 LUFS, under a fight that goes
 * well -31, 3 under its noise, which is -28 then; a boss's as it comes in -23, and as it stays -26.
 */
const LEVEL = { open: -17, under: -27, comes: -19, boss: -22 } as const;
/** From how well a fight goes the song is there, and from how badly on it is gone (now.ts `badly`). */
const WELL = { from: 0.3, till: 0.42 } as const;
/** For how long he hears a noise alone as he wakes, as a fight begins, and as a boss's does, s; and the first bird, with whoever answers it. */
const ALONE = { wakes: 6, fight: 5, boss: 2.6, bird: 4.5 } as const;
/** From where a noise stops to its first bird at the latest, s, until somebody says when it sings. */
const TILL_BIRD = 3.6;
/** How fast it comes, goes, and makes way for a noise (time constants, s); how long a boss's stays as it came, s. */
const PACE = { comes: 1.3, goes: 0.45, clears: 0.1 } as const, COMES_S = 9;

/** Whether the song is there in a fight that goes so badly; `was`: whether it is by now. */
const there = (badly: number, was: boolean): boolean => badly < (was ? WELL.till : WELL.from);

export function songOfPage(songs: Songs): SongOfPage {
  let stood: Stands = { at: "none", act: null, boss: false }, silent = false, plays: Song | null = null, heard: Song | null = null;
  /** The fight he is in is won; and the act whose boss is beaten. */
  let won = false, beaten: number | null = null;
  let turns: ((how?: Turn) => void) | null = null, comes: (() => void) | null = null, stops: (() => void) | null = null;
  const sung = (): boolean => stood.at !== "none" && stood.at !== "bus";
  const songHere = (): Song => (stood.boss && !won ? BOSS : songOf(stood.act ?? 1));
  /** What he hears next: before a run its first act's, in an act its boss's, and from that boss on the next act's. */
  const next = (): Song | null => (stood.act !== null && (beaten === stood.act || stood.boss || stood.at === "bus") ? (ACTS[stood.act] ?? null) : stood.at === "none" ? songOf(1) : BOSS);
  // The song of where he has just come has the line first, and asks for the next itself once it is heard.
  const looks = songAhead(() => { const song = silent || sparing() || (sung() && heard !== songHere()) ? null : next(); return song === null ? null : songs[song]!.files; }, () => ahead.done());
  const all = songsBed(songs, {
    begins: () => (plays = songHere()), from: (song) => (song === BOSS ? "strong" : "on"), next: () => null, onTurn: (told) => void (turns = told),
    // Heard at once, piece by piece; the whole of its file comes after the pictures, one of which may never come.
    rest: () => Promise.race([ahead.done().then(() => quiet()), new Promise((on) => setTimeout(on, 120_000))]), silent: () => silent, began: () => { heard = plays; void looks(); },
  }) as Live;

  const live: Live["live"] = (ctx, to, at) => {
    const g = ctx.createGain(), p = g.gain;
    g.connect(to);
    p.value = 0;
    /** Before this nothing of a song is heard, on the audio clock; and whether it is there in this fight. */
    let free = at, on = false;
    const level = (): number => {
      if (stood.at !== "fight" || won) return gain(LEVEL.open);
      if (stood.boss) return gain(LEVEL.boss);
      on = !TUNES.has(now.noise) && there(now.badly, on && ctx.currentTime >= free);
      return on ? gain(LEVEL.under) : 0;
    };
    const lays = (): void => {
      const t = ctx.currentTime, from = Math.max(t, free), goal = level(), up = from > t || goal > p.value;
      p.cancelScheduledValues(t);
      if (from > t) p.setTargetAtTime(0, t, PACE.clears);
      if (stood.at !== "fight" || won || !stood.boss) return void p.setTargetAtTime(goal, from, up ? PACE.comes : PACE.goes);
      p.setValueAtTime(gain(LEVEL.comes), from);
      p.setTargetAtTime(goal, from + COMES_S, 2);
    };
    /** Something else is heard alone for so long, s; another song comes in after it. */
    const alone = (long: number, since = Math.max(at, ctx.currentTime)): void => {
      free = since + long;
      if (songHere() !== plays) turns?.({ goes: 0.4, after: free - ctx.currentTime });
      lays();
    };
    comes = () => {
      if (stood.at === "fight") return alone(stood.boss ? ALONE.boss : ALONE.fight);
      if (stood.at === "wakes") return alone(ALONE.wakes);
      if (songHere() !== plays) turns?.();
      lays();
    };
    const un = hears({ goes: () => { if (stood.at === "fight" && !stood.boss && !won) lays(); }, sings: (bird) => alone(ALONE.bird, bird) });
    stops = () => alone(TILL_BIRD + ALONE.bird);
    comes();
    const ends = all.live(ctx, g, free);
    return (until) => { un(); comes = stops = null; ends(until); };
  };
  // A fight is told to be won once more as its page goes.
  hears({ wins: () => { if (won) return; won = true; if (stood.boss) beaten = stood.act; if (sung()) stops?.(); } });
  return {
    bed: { ...all, live }, looks: () => void looks(), mutes: (is) => void (silent = is),
    stand(is) {
      const was = stood;
      if (is.at === was.at && is.act === was.act && is.boss === was.boss) return;
      stood = is;
      if (is.at === "fight" || is.at === "wakes") won = false;
      if (is.at === "wakes" || is.act === null) beaten = null;
      if (sung()) comes?.();
    },
  };
}
