// The songs made ready for the page (tools/audio/songs.ts), from yard/: `node games/make-them-work/audio/songs.ts <folder of wavs> [<song> ...]`.

import { join } from "node:path";
import { makeSongs } from "../../../tools/audio/songs.ts";
import { ACTS, BOSS, type Song } from "./where.ts";

/**
 * Each is alone in its act and goes round for as long as he is there: from the beginning of a bar to that of another, a multiple of four bars
 * apart, where rhythm and chords are most alike (found by their beats and chords, 2 January 2027). What comes after that is never heard, and is
 * not in its file: of the boss's the last bars are uneven besides, from 2:38 on.
 */
const ROUND: Readonly<Record<Song, readonly [from: number, to: number]>> = { "a-small-town": [12.219, 88.998], "the-city": [17.385, 124.543], "the-big-city": [21.782, 148.488], "the-campus": [49.53, 130.951], "the-boss": [27.394, 139.94] };
await makeSongs(join(import.meta.dirname, ".."), [...ACTS, BOSS], Object.fromEntries(Object.entries(ROUND).map(([song, round]) => [song, { round, keeps: round[1] + 1 }])));
