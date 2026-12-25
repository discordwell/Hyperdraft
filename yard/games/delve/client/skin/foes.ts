// What each kind of foe does as it strikes at Wren: a wolf springs and bites, a bear rears and falls on her, a stone
// brings both fists down. The shell's director walks it out to her and home again; here is its body meanwhile, on the
// same clock as her acts: 0 as it begins, 0.5 on the frame its first blow lands, 1 at its end.
//
// Every foe faces left. Angles are in degrees: above 0 a head goes up and back, an arm is raised, a standing thing
// tips backward; below 0 they come down at her.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { COMES_UP, DIGS_IN, DIGS_SEAM, FREEZES, GEODE_FILLS, GEODE_OPENS, GEODE_SNAPS, GEODE_THROWS, GNAWS, GOES_UNDER, KING_CALLS, KING_CRASHES, KING_DARKENS, KING_HEAVES, KING_HELD, KING_NOTCH, KING_SETS, KING_STRIKES, MASON_BREAKS, MASON_CALLS, MASON_HAULS, MASON_RINGS, MASON_SPEARS, MASON_STANDS, MASON_STEPS, ROLLS_INTO, STOPPED, TAKES_TOLL, TOR_GATHERS, TOR_HAILS, TOR_RAMS, TOR_SLAMS, TOR_SNAPS, TUNNELS, WAKES_UP, WOKEN_UP } from "../foe-looks.ts";
import type { Steps } from "../gaits.ts";
import { poseAt, type Motion } from "./motions.ts";

export type Blow = {
  /** The trunk about its hips; the whole of it off the floor, and rolled over; its legs, bent by so many cells or apart. */
  readonly tilt: number; readonly up: number; readonly spin: number; readonly low: number; readonly stride: number;
  /** The head: back from her, up, about its neck; the jaw's gape; a long neck's bend. */
  readonly reach: number; readonly rise: number; readonly nod: number; readonly jaw: number; readonly bend: number;
  /** The arms about the shoulder, from hanging (0) to over the head (170); the hand back from her, and what it holds about the hand. */
  readonly arm: number; readonly hand: number; readonly wrist: number;
};
/** One on its way on its legs (../gaits.ts): each goes by itself; without `legs`, as `stride` has them. */
export type Going = Blow & {
  readonly legs?: Steps;
  /** Where the Foreman has the block of his hammer (hauls.ts): so many cells further out before him than where it stands beside him, and so far off the ground. `much` of that, and the rest of it as his arm has it. */
  readonly sets?: { readonly ahead: number; readonly up: number; readonly much: number };
};
export const STILL: Blow = { tilt: 0, up: 0, spin: 0, low: 0, stride: 0, reach: 0, rise: 0, nod: 0, jaw: 0, bend: 0, arm: 0, hand: 0, wrist: 0 };

export const between = (a: Blow, b: Blow, u: number): Blow => Object.fromEntries((Object.keys(b) as (keyof Blow)[]).map((k) => [k, a[k]+(b[k]-a[k])*u])) as Blow;
const fall = (u: number) => u**2.6;
const out = (u: number) => 1-(1-u)**3;

const BLOWS = {
  /** Down on its haunches, a spring, and the teeth; then it worries what it has. */
  bite: { keys: [[0,STILL],[.2,{low:3,tilt:-5,reach:3,nod:12}],[.37,{low:0,up:7,tilt:16,stride:42,jaw:5,reach:-2,nod:16},out],[.5,{up:2,tilt:-8,stride:12,reach:-6,nod:-16,jaw:1},fall],[.6,{up:0,low:3,stride:-14,nod:12,jaw:0}],[.7,{nod:-12}],[.8,{nod:8,reach:-3}],[1,STILL]], backs: { nod: 18, jaw: 5, reach: 1, up: 0 } },
  /** Quick and low, with a shake of the head for every tooth. */
  nip: { keys: [[0,STILL],[.24,{low:2,reach:3}],[.4,{low:1,up:4,stride:44,jaw:3},out],[.5,{up:0,stride:0,reach:-6,nod:-10,jaw:1},fall],[.57,{nod:20}],[.64,{nod:-16}],[.71,{nod:18}],[.78,{nod:-10,reach:-4,jaw:0}],[1,STILL]], backs: { reach: 2, jaw: 3, nod: 12 } },
  /** The mouth comes open as wide as the head is high, and shuts on her. */
  gulp: { keys: [[0,STILL],[.32,{tilt:14,nod:30,jaw:10,reach:4,rise:3,low:1},out],[.5,{tilt:-12,nod:-10,jaw:1,reach:-9,rise:-3,stride:26,low:2},fall],[.66,{nod:-4,jaw:0,reach:-7}],[.8,{nod:26,rise:3,reach:-2,tilt:4,stride:0}],[1,STILL]], backs: { jaw: 9, nod: 22, reach: 1 } },
  /** The head goes down, the horns go in, and up. */
  gore: { keys: [[0,STILL],[.26,{nod:-30,low:2,reach:4,stride:-16,tilt:-4}],[.42,{nod:-34,low:1,stride:36,reach:-3}],[.5,{nod:-18,reach:-7,stride:22,tilt:-8},fall],[.62,{nod:44,rise:5,tilt:18,low:0,stride:0},out],[.76,{nod:30,tilt:10}],[1,STILL]], backs: { nod: -34, reach: 2, tilt: -4 } },
  /** Up on its hind legs, and all its weight comes down with both paws. */
  maul: { keys: [[0,STILL],[.16,{low:3,tilt:-6}],[.36,{low:0,tilt:62,stride:30,nod:-34,jaw:4},out],[.5,{tilt:10,stride:48,nod:-12,low:1,jaw:3},fall],[.58,{tilt:-7,stride:8,low:4,jaw:0}],[.76,{tilt:-4,low:3,stride:0,nod:0}],[1,STILL]], backs: { tilt: 44, stride: 34, jaw: 4, low: 0 } },
  /** In at her bag, and away with a hop. */
  snatch: { keys: [[0,STILL],[.24,{low:4,reach:4,nod:-10}],[.4,{low:0,tilt:34,stride:20,reach:0},out],[.5,{tilt:20,stride:50,reach:-8,nod:-22},fall],[.66,{tilt:-10,up:7,stride:-34,reach:3,nod:24},out],[.8,{up:0,low:3,stride:0,tilt:0}],[1,STILL]] },
  /** Both fists up over its head, and down. */
  slam: { keys: [[0,STILL],[.34,{arm:168,tilt:14,rise:1},out],[.5,{arm:62,tilt:-20,low:3,rise:-1,stride:14},fall],[.7,{arm:54,tilt:-18,low:3}],[1,STILL]], backs: { arm: 150, tilt: 6, low: 0 } },
  /** The Leaning Stone: back as far as it ever stood upright, and over the way it leans. */
  leans: { keys: [[0,STILL],[.32,{tilt:15,rise:1},out],[.5,{tilt:-21,low:2,rise:-1},fall],[.6,{tilt:-16,low:3}],[.7,{tilt:-19,low:2}],[1,STILL]], backs: { tilt: 13 } },
  /** It comes over and over, and off her back the way it came. */
  roll: { keys: [[0,STILL],[.14,{low:1,spin:14}],[.36,{up:9,spin:-210,low:0}],[.5,{up:3,spin:-360},fall],[.7,{up:8,spin:-200},out],[.88,{up:0,spin:-30}],[1,STILL]], backs: { up: 9, spin: -250 } },
  /** What it holds goes up behind its head and comes down on her. */
  chop: { keys: [[0,STILL],[.33,{arm:166,wrist:-166,tilt:14,stride:-14,rise:-5},out],[.5,{arm:62,wrist:-152,rise:-2,tilt:-20,stride:30,low:1},fall],[.66,{arm:48,wrist:-150,tilt:-23}],[1,STILL]], backs: { arm: 160, tilt: 8, wrist: -160, rise: -5 } },
  /** The same from one who stands no higher than her belt: it comes down in her middle, and not at her feet. */
  hew: { keys: [[0,STILL],[.33,{arm:166,wrist:-166,tilt:14,stride:-14,rise:-5},out],[.5,{arm:104,wrist:-172,rise:-2,tilt:-20,stride:30,low:1},fall],[.66,{arm:92,wrist:-172,tilt:-23}],[1,STILL]], backs: { arm: 160, tilt: 8, wrist: -160, rise: -5 } },
  /** What lies back over him goes further back, and all of it comes over his head and down in her middle: upright it would be out of the picture. */
  fells: { keys: [[0,STILL],[.34,{arm:162,wrist:-88,tilt:15,stride:-16,low:2},out],[.5,{arm:104,wrist:-172,tilt:-20,stride:32,low:1},fall],[.66,{arm:92,wrist:-172,tilt:-23}],[1,STILL]], backs: { arm: 158, tilt: 10, wrist: -96, low: 1 } },
  /** What is too heavy to lift goes back along the ground behind him, and round, and up into her. */
  sweeps: { keys: [[0,STILL],[.32,{arm:-66,wrist:-180,tilt:12,stride:-14,nod:4},out],[.5,{arm:84,wrist:-180,tilt:-14,stride:28,nod:0},fall],[.64,{arm:104,wrist:-180,tilt:-6}],[1,STILL]], backs: { arm: -48, wrist: -180, tilt: 9 } },
  /** His hand goes back over his shoulder for the next pick, has it, and it comes down on her. */
  draws: { keys: [[0,STILL],[.2,{arm:158,wrist:0,tilt:9,nod:6,rise:-3},out],[.27,{arm:150,wrist:-30,tilt:12}],[.36,{arm:168,wrist:-166,tilt:13,stride:-12,rise:-5},out],[.5,{arm:84,wrist:-160,rise:-2,tilt:-18,stride:28,low:1,nod:0},fall],[.66,{arm:72,wrist:-158,tilt:-21}],[1,STILL]], backs: { arm: 160, tilt: 8, wrist: -160, rise: -5 } },
  /** Drawn back level, and run in at her. */
  jab: { keys: [[0,STILL],[.32,{hand:6,wrist:-70,tilt:10,stride:-10,arm:8},out],[.5,{hand:-9,wrist:-90,tilt:-16,stride:32,arm:4},fall],[.62,{hand:-7}],[1,STILL]], backs: { hand: 5, tilt: 4 } },
  /** He straightens under what is on his back, and goes down on his stick, and it all comes over his head at her. */
  tips: { keys: [[0,STILL],[.32,{tilt:14,low:1,stride:-8,nod:6},out],[.5,{tilt:-36,low:3,stride:30,arm:38,nod:8},fall],[.64,{tilt:-31,arm:32}],[1,STILL]], backs: { tilt: 9, low: 1 } },
  /** From down behind it, up into her. */
  swing: { keys: [[0,STILL],[.32,{arm:-96,tilt:10,wrist:-20,stride:-10},out],[.5,{arm:38,tilt:-14,wrist:-8,stride:26},fall],[.68,{arm:66,tilt:-8}],[1,STILL]], backs: { arm: -70, tilt: 6 } },
  /** The King in gold rocks back on the rim of all he wears, and forward, and his fist comes out of it in a gauntlet much too large. */
  fist: { keys: [[0,STILL],[.3,{arm:58,hand:4,tilt:15,stride:-6,nod:6},out],[.38,{arm:62,hand:5,tilt:17}],[.5,{arm:88,hand:-12,tilt:-16,stride:0,nod:-4},fall],[.64,{arm:86,hand:-10,tilt:-12}],[1,STILL]], backs: { arm: 64, hand: 4, tilt: 11 } },
  /** He stands with his arms out, as at a tailor's, and has it hung on him. */
  dons: { keys: [[0,STILL],[.18,{arm:92,bend:-92,tilt:0,rise:1,nod:8},out],[.32,{tilt:5}],[.44,{tilt:-5}],[.56,{tilt:4}],[.68,{arm:98,bend:-98,tilt:-3,nod:14}],[.8,{arm:88,bend:-88,tilt:0}],[1,STILL]] },
  /** A breath, and the horn is blown in her face. */
  blare: { keys: [[0,STILL],[.34,{tilt:22,arm:86,wrist:-70,hand:2,nod:8},out],[.5,{tilt:-14,arm:112,hand:-3,wrist:-104,stride:20},fall],[.58,{tilt:-9,arm:106}],[.66,{tilt:-16,arm:114}],[.76,{tilt:-10,arm:106}],[1,STILL]], backs: { tilt: 8 } },
  /** Behind its shield, and all of it into her. */
  shove: { keys: [[0,STILL],[.3,{hand:5,tilt:12,low:2,stride:-10},out],[.5,{hand:-8,tilt:-24,stride:36,low:1},fall],[.66,{hand:-6,tilt:-20}],[1,STILL]], backs: { hand: 4, tilt: 0 } },
  /** The neck goes back like a bow, and lets go. */
  lash: { keys: [[0,STILL],[.34,{bend:52,nod:-26,jaw:1},out],[.44,{jaw:4}],[.5,{bend:-84,nod:48,jaw:2},fall],[.64,{bend:-78,nod:40,jaw:0}],[1,STILL]], backs: { bend: 24, nod: -8, jaw: 4 } },
  /** The Adder's: its head goes back on its neck, its mouth is as wide open as it goes on the way to her (adder-bites.ts), and shuts on her. */
  darts: { keys: [[0,STILL],[.34,{bend:52,nod:-26,jaw:2},out],[.4,{jaw:7}],[.48,{bend:0,nod:0,jaw:9}],[.5,{jaw:0,nod:10},fall],[.6,{nod:4}],[1,STILL]], backs: { nod: -6, jaw: 8 } },
  /** The head goes in, the shell comes up, and down. */
  drop: { keys: [[0,STILL],[.34,{reach:8,tilt:36,low:0},out],[.5,{reach:2,tilt:-8,low:1},fall],[.6,{reach:-4,tilt:-3}],[1,STILL]], backs: { tilt: 26, reach: 7 } },
  /** Its front legs go up, and both points come down. */
  stab: { keys: [[0,STILL],[.34,{tilt:34,arm:74,rise:3,stride:16},out],[.5,{tilt:-8,arm:-6,rise:-1,stride:-10,low:1},fall],[.68,{tilt:-6,low:2}],[1,STILL]], backs: { tilt: 24, arm: 60, low: 0 } },
  /** One hook lets go of the rock overhead and comes down for her; the other holds. */
  hooks: { keys: [[0,STILL],[.34,{tilt:22,arm:74,rise:2,stride:18,nod:6},out],[.5,{tilt:-16,arm:24,rise:-2,reach:-2,stride:-16,low:2},fall],[.68,{tilt:-12,arm:2,low:3,reach:-1}],[1,STILL]], backs: { tilt: 18, arm: 60, low: 0 } },

  /** The Geode rocks back, its lid wide, and falls on her with it shut; and shut it stays till it is home. */
  snap: { keys: [[0,STILL],[.34,{tilt:13,jaw:7},out],[.5,{tilt:-17,jaw:-2},fall],[.64,{tilt:-12}],[.86,{tilt:-2,jaw:-1.7}],[1,STILL]], backs: { tilt: 9, jaw: 6 } },
  /** It crouches with its lid down, and jerks up with it open: what lay under it is out. */
  spits: { keys: [[0,STILL],[.24,{low:5,tilt:7,jaw:-2},out],[.34,{low:0,up:3,tilt:-8,jaw:4},out],[.5,{up:0,tilt:-3,jaw:1.5}],[.64,{tilt:0,jaw:.5}],[1,STILL]], backs: { low: 4, tilt: 5, jaw: -1.6 } },

  /** The last ore is out from under its lid: it jumps, and falls back open with all its weight, and rocks. */
  gapes: { keys: [[0,{...STILL,jaw:-1.6}],[.16,{jaw:-1.3,tilt:-4}],[.5,{jaw:1.6,tilt:9},fall],[.66,{jaw:-.2,tilt:5},out],[.8,{jaw:.5,tilt:2}],[1,STILL]] },
  /** Its lid is down on what has grown in it, and is pushed up as far as that stands. */
  fills: { keys: [[0,{...STILL,jaw:-2}],[.3,{jaw:-2,low:2}],[.6,{jaw:.6,low:0},out],[.8,{jaw:-.3}],[1,STILL]] },

  /** What takes and does not strike: a step in, a hand out to hers; what was in it goes to the box, and he looks after it. */
  pocket: { keys: [[0,STILL],[.3,{hand:-9,tilt:-15,stride:22,nod:-4},out],[.46,{hand:-11,tilt:-19,stride:26,nod:-8}],[.74,{hand:9,tilt:5,stride:0,nod:-24},out],[.88,{hand:9,low:2,nod:-20}],[1,STILL]] },

  /** Over and over along the ground to where it is going, a knock back off what stands there, and home the way it came. */
  tumble: { keys: [[0,STILL],[.1,{low:2,spin:22}],[.5,{low:0,spin:-720},fall],[.6,{up:6,spin:-690},out],[.7,{up:0,spin:-640},fall],[1,STILL]] },

  /** Its pick goes over its shoulder, down into the seam at its feet, and is wrenched out. */
  dig: { keys: [[0,STILL],[.3,{arm:150,wrist:-160,tilt:14,low:0},out],[.5,{arm:34,wrist:-140,tilt:-36,low:4,rise:-3,stride:20},fall],[.6,{arm:42,wrist:-120,tilt:-30}],[.76,{arm:96,wrist:-150,tilt:12,low:0,stride:0},out],[1,STILL]] },

  /** At it with its mouth open; its teeth go in, it shakes its head from side to side, and what it has comes away. */
  gnaw: { keys: [[0,STILL],[.3,{low:1,nod:4,jaw:2}],[.42,{nod:16,jaw:6,up:2},out],[.5,{up:0,nod:-14,jaw:1,reach:-5,low:2,tilt:-7},fall],[.55,{nod:10}],[.6,{nod:-16}],[.65,{nod:12}],[.7,{nod:-14,reach:-5}],[.78,{nod:18,reach:3,tilt:7,low:0},out],[.88,{nod:8,jaw:2}],[1,STILL]] },

  /** Home first; then its mattock goes into the ground at its feet, and again, and it goes down after it. */
  burrow: { keys: [[0,STILL],[.4,STILL],[.5,{arm:158,wrist:-92,tilt:12}],[.58,{arm:34,wrist:-140,tilt:-30,low:3},fall],[.68,{arm:154,wrist:-92,tilt:8}],[.76,{arm:34,wrist:-140,tilt:-28},fall],[.86,{arm:140,tilt:4}],[.95,{arm:40,tilt:-24},fall],[1,STILL]] },
  /** Down with its forepaws into the ground at its feet, again and again, a little deeper each time. */
  scrape: { keys: [[0,STILL],[.14,{tilt:9,nod:6}],[.26,{tilt:-7,low:3,nod:-12},fall],[.38,{tilt:5,low:2}],[.5,{tilt:-8,low:5,nod:-14},fall],[.62,{tilt:4,low:4}],[.74,{tilt:-8,low:7,nod:-16},fall],[.88,{tilt:0,low:8,nod:-10}],[1,STILL]] },
  /** Its mattock comes out first, over its head; then it shakes the earth off, and stands. */
  erupt: { keys: [[0,STILL],[.02,{arm:172,wrist:-170,tilt:2}],[.2,{arm:168,wrist:-160}],[.31,{arm:166,wrist:-96,tilt:9}],[.38,{tilt:-9}],[.44,{tilt:7}],[.5,{arm:60,tilt:-4,wrist:-120}],[.62,STILL],[1,STILL]] },

  /** Two strokes and he is in the ground at his own place (`TUNNEL.down`); then he shakes his way up out of it somewhere else, his mouth open. */
  tunnel: { keys: [[0,STILL],[.05,{tilt:9,nod:6}],[.1,{tilt:-8,low:4,nod:-14},fall],[.15,{tilt:5,low:3}],[.2,{tilt:-9,low:7,nod:-16},fall],[.24,{tilt:4,nod:16,jaw:4}],[.4,{tilt:9,nod:20,jaw:6}],[.47,{tilt:-8,nod:12,jaw:5}],[.53,{tilt:7,nod:14,jaw:4}],[.6,{tilt:-3,nod:6,jaw:2}],[.7,STILL],[1,STILL]] },

  /** Its head comes out of its hollow first, and up it is with its mouth open; it runs in low; its feet hold it where it stands, and it shakes itself. */
  rouse: { keys: [[0,STILL],[.02,{nod:20,low:2,jaw:2}],[.25,{nod:10,up:4,low:0,jaw:7,arm:70,tilt:8},out],[.36,{up:0,nod:4,jaw:3,tilt:-10,arm:30}],[.7,{tilt:-10,nod:0}],[.77,{tilt:9,low:3,nod:14,jaw:7,arm:50},out],[.87,{tilt:-2,low:1,nod:-10,jaw:2,arm:10}],[1,STILL]] },

  /** Its head goes back as it draws breath, and down and out as it blows, from one side to the other. */
  breathe: { keys: [[0,STILL],[.34,{tilt:5,nod:13,reach:3,rise:0,jaw:1},out],[.5,{tilt:-9,nod:-16,reach:-5,rise:-1,low:1,jaw:5},fall],[.62,{nod:-24}],[.74,{nod:-10}],[.84,{nod:-20,jaw:5,tilt:-8,reach:-5}],[1,STILL]] },

  /** A standing stone goes as one is walked along by hand: up on one corner, round on it, and down on the other. */
  grind: { keys: [[0,STILL],[.1,{tilt:9,low:1}],[.28,{tilt:-8,up:2,low:0,stride:18}],[.46,{tilt:8,up:0,stride:-18}],[.64,{tilt:-8,up:2,stride:18}],[.82,{tilt:6,up:0,stride:-12}],[.92,{tilt:0,low:2,stride:0}],[1,STILL]] },
  shuffle: { keys: [[0,STILL],[.34,{tilt:-8,up:2,stride:18}],[.62,{tilt:6,up:0,stride:-12}],[.86,{tilt:0,low:2,stride:0}],[1,STILL]] },

  /** Struck, and none the worse: it is set back a hair and stands as it stood. */
  jar: { keys: [[0,STILL],[.16,{tilt:5,reach:1}],[.42,{tilt:-2,reach:0}],[1,STILL]] },

  /** The King's staff goes up in his hand, and its foot comes down on the floor once, and again: they come. */
  summon: { keys: [[0,STILL],[.12,{arm:74,wrist:-74,rise:4,tilt:7,nod:8},out],[.2,{arm:14,wrist:-14,rise:-1,tilt:-5,low:2,nod:-6},fall],[.36,{arm:80,wrist:-80,rise:5,tilt:8,low:0,nod:14},out],[.5,{arm:12,wrist:-12,rise:-1,tilt:-6,low:3,nod:-8},fall],[.6,{low:2}],[.74,{arm:118,wrist:-118,tilt:6,low:0,nod:18},out],[.88,{arm:112,wrist:-112,nod:16}],[1,STILL]] },
  /** He gathers the light in with his staff, and puts it out. */
  snuff: { keys: [[0,STILL],[.3,{arm:146,wrist:-120,tilt:12,nod:16,stride:-10},out],[.4,{arm:150,wrist:-124,tilt:14,nod:18}],[.5,{arm:24,wrist:-96,tilt:-16,nod:-18,low:3,stride:22},fall],[.7,{arm:20,wrist:-90,tilt:-13,nod:-20,low:3}],[1,STILL]] },
  /** The Great Blow: up off the floor with the staff behind his head, and all of him comes down with it. It is down before it lands on her: it goes through the floor to get there (king.ts). */
  crash: { keys: [[0,STILL],[.08,{low:5,tilt:-8,nod:-8}],[.19,{arm:168,wrist:-160,tilt:18,up:13,low:0,rise:-5,stride:-20,nod:12},out],[.23,{arm:172,up:14,tilt:20}],[.3,{arm:62,wrist:-138,tilt:-30,up:0,low:6,rise:-3,stride:34,nod:-6},fall],[.5,{arm:60,low:5,tilt:-29}],[.74,{arm:58,low:5,tilt:-28,stride:30}],[1,STILL]], backs: { arm: 158, wrist: -160, tilt: 10, up: 8, low: 0, rise: -5 }, down: .52 },

  /** The staff's foot is driven into the floor with both his hands and all his weight on it, and stays there while the blow runs. */
  drive: { keys: [[0,STILL],[.2,{arm:86,wrist:-86,rise:6,tilt:9,up:3,low:0,nod:14},out],[.4,{arm:12,wrist:-12,rise:-2,tilt:-11,up:0,low:6,nod:-14},fall],[.46,{low:5,tilt:-9}],[.74,{low:5,tilt:-10,nod:-16}],[1,STILL]] },
  /** Home first; then it comes down once more where he stands, not so hard. */
  plant: { keys: [[0,STILL],[.34,STILL],[.52,{arm:74,wrist:-74,rise:4,tilt:7,low:0,nod:10},out],[.66,{arm:12,wrist:-12,rise:-1,tilt:-6,low:3,nod:-10},fall],[.84,{low:2,nod:-12}],[1,STILL]] },

  /** The Mason hooks the course with his maul, and heaves it along (his maul stands on its head: its angle is told from there, cast.ts). */
  haul: { keys: [[0,STILL],[.24,{arm:52,wrist:34,hand:-4,tilt:-20,stride:26,low:1},out],[.34,{tilt:-24}],[.74,{arm:-36,wrist:4,hand:3,tilt:24,stride:-30,low:2,nod:8}],[1,STILL]] },
  /** From behind him along the floor, and up into her. */
  heave: { keys: [[0,STILL],[.3,{arm:-78,wrist:-16,tilt:12,stride:-14,low:2},out],[.5,{arm:44,wrist:52,tilt:-16,stride:30,low:0},fall],[.66,{arm:96,wrist:66,tilt:-4},out],[1,STILL]], backs: { arm: -60, wrist: -16, tilt: 8 } },
  /** His long bar drawn back level, and all the length of it run in. */
  thrust: { keys: [[0,STILL],[.09,{wrist:-78}],[.3,{hand:10,wrist:-86,arm:6,tilt:10,stride:-16},out],[.5,{hand:-12,wrist:-92,arm:4,tilt:-19,stride:38},fall],[.62,{hand:-10}],[1,STILL]], backs: { hand: 9, tilt: 7, wrist: -88, stride: 6 } },
  hammer: { keys: [[0,STILL],[.32,{arm:152,wrist:70,tilt:13,stride:-14},out],[.5,{arm:58,wrist:26,tilt:-20,stride:30,low:2},fall],[.68,{arm:54,wrist:28,tilt:-19}],[1,STILL]], backs: { arm: 140, wrist: 66, tilt: 8, low: 0 } },
  /** Its head held out level before him, and in at her with it, short. */
  poke: { keys: [[0,STILL],[.3,{arm:24,wrist:62,hand:8,tilt:9,stride:-12},out],[.5,{arm:34,wrist:55,hand:-9,tilt:-16,stride:32},fall],[.6,{hand:-7}],[1,STILL]], backs: { hand: 6, tilt: 5 } },
  /** Round once behind him, over his head, and down with all of him under it. */
  wheel: { keys: [[0,STILL],[.1,{arm:-42,wrist:16,tilt:9,low:3,stride:-10}],[.24,{arm:-168,wrist:-4,tilt:14,low:0,up:1}],[.36,{arm:-222,wrist:-6,tilt:16,up:4,stride:-16}],[.5,{arm:-298,wrist:26,tilt:-26,up:0,low:5,stride:36},fall],[.7,{arm:-301,tilt:-24,low:5,stride:30}],[1,{...STILL,arm:-360}]] },
  /** His maul comes down on the floor at his feet, and again: the Watch hears it up the stair. */
  knell: { keys: [[0,STILL],[.1,STILL],[.23,{arm:66,tilt:9,nod:8},out],[.34,{arm:3,tilt:-9,low:3,nod:-6},fall],[.49,{arm:80,tilt:11,low:0,nod:14},out],[.61,{arm:3,tilt:-10,low:3,nod:-6},fall],[.7,{low:2}],[.84,{low:0,tilt:4,nod:18}],[1,STILL]] },

  /** The Great Tor rears back with both fists up, and all of it falls on her. */
  topple: { keys: [[0,STILL],[.13,{low:3,tilt:-5}],[.34,{low:0,up:3,tilt:18,arm:172,stride:14},out],[.5,{tilt:-38,arm:74,up:0,low:3,rise:-3,stride:26},fall],[.7,{tilt:-34,low:4}],[1,STILL]], backs: { tilt: 10, arm: 160, up: 2, low: 0 } },
  /** It goes down with both fists in the ground and shakes, as what it calls comes to it; and it stands up with that on. */
  gather: { keys: [[0,STILL],[.16,{low:4,arm:38,tilt:-11,stride:10},out],[.24,{tilt:-7}],[.32,{tilt:-13}],[.4,{tilt:-7}],[.48,{tilt:-13}],[.56,{tilt:-8,low:4,arm:34}],[.78,{low:0,arm:132,tilt:9,rise:2},out],[.88,{arm:124,tilt:7}],[1,STILL]] },
  /** Its shoulder down, and through whatever stands there. */
  ram: { keys: [[0,STILL],[.2,{low:3,tilt:15,arm:-26,stride:-14},out],[.32,{tilt:-26,arm:-34,low:2,stride:24}],[.5,{tilt:-41,arm:-38,reach:-3,stride:40},fall],[.64,{tilt:-34,stride:-10}],[1,STILL]], backs: { tilt: 4, arm: -20, stride: -8, low: 2 } },
  /** Both fists go into the ground, and what they had hold of goes up over its head. */
  hurl: { keys: [[0,STILL],[.1,{low:5,tilt:-26,arm:34,stride:18},out],[.13,{tilt:-30}],[.22,{low:0,up:3,tilt:18,arm:176,stride:0},out],[.32,{up:0}],[.5,{tilt:11,arm:168}],[.7,{arm:148,tilt:7}],[1,STILL]], backs: { low: 5, tilt: -24, arm: 40, stride: 14 }, down: .5 },
  /** A card of hers has struck it, and its fist is there: no wind-up worth the name. */
  jerk: { keys: [[0,STILL],[.22,{tilt:11,arm:34,stride:-8},out],[.5,{tilt:-24,arm:98,reach:-6,stride:24},fall],[.64,{tilt:-14,arm:84}],[1,STILL]], backs: { arm: 40, tilt: 6 } },

  /** A man has come down on his breast: he goes over backward with him, gets a foot behind him, stands bowed for a moment, and has himself in hand again. */
  reel: { keys: [[0,STILL],[.13,{tilt:40,nod:34,arm:104,wrist:-50,reach:-3,stride:-40,low:2},out],[.3,{tilt:34,nod:22,arm:92,wrist:-40,stride:-46,low:5}],[.5,{tilt:-15,nod:-22,arm:22,wrist:-20,reach:2,stride:-18,low:6}],[.74,{tilt:-12,nod:-18,arm:16,low:4,stride:-8}],[1,STILL]] },

  /**
   * Struck (2026-12-23, as asked: "what it did stays to be seen (… the thing reels …)"): each is thrown back on the frame the
   * blow lands, gives, comes back over its feet, and stands. A beast's head goes up; a man's arm flies out; a stone rocks
   * on its foot; a long neck whips; a shell draws in.
   */
  yelp: { keys: [[0,{tilt:8,nod:22,reach:2,jaw:4,low:1}],[.14,{tilt:17,nod:40,reach:4,jaw:5,up:2,low:0,stride:-26},out],[.28,{tilt:13,nod:28,jaw:3,up:0,stride:-30,low:3}],[.56,{tilt:-5,nod:-12,reach:0,jaw:1,stride:-10,low:2}],[.78,{nod:7}],[1,STILL]] },
  stagger: { keys: [[0,{tilt:10,nod:15,arm:22}],[.14,{tilt:25,nod:30,arm:68,wrist:-30,reach:-2,stride:-30,low:1},out],[.3,{tilt:19,nod:18,arm:54,wrist:-24,stride:-34,low:3}],[.6,{tilt:-9,nod:-12,arm:8,wrist:0,reach:0,stride:-12,low:3}],[1,STILL]] },
  rock: { keys: [[0,{tilt:6}],[.14,{tilt:14,arm:18,up:1},out],[.34,{tilt:-7,up:0,low:2,arm:4}],[.54,{tilt:5,low:0}],[.74,{tilt:-2}],[1,STILL]] },
  whip: { keys: [[0,{bend:20,nod:14,jaw:2}],[.14,{bend:46,nod:26,jaw:4,reach:3},out],[.4,{bend:18,nod:-8,jaw:2}],[.62,{bend:-16,nod:10,reach:0,jaw:0}],[1,STILL]] },
  tuck: { keys: [[0,{low:2,reach:3,tilt:4}],[.14,{low:4,reach:7,tilt:11,rise:-1},out],[.44,{low:3,reach:6,tilt:-4}],[.7,{reach:3,tilt:2}],[1,STILL]] },

  /**
   * Felled (2026-12-23): the blow throws it off its feet, over, and onto the ground, in one movement, and there it lies
   * until it is gone. A beast comes down on its side of the blow with its legs from under it; a man and a stone go over
   * backward; a long neck goes up and comes down along the ground; what has many legs, or a shell, ends on its back.
   */
  sprawl: { keys: [[0,{tilt:8,nod:22,reach:2,jaw:4,low:1}],[.24,{tilt:34,nod:44,reach:4,jaw:5,up:6,low:0,stride:-44},out],[.6,{tilt:-3,nod:-16,reach:-1,jaw:3,up:0,stride:78,low:7},fall],[.72,{tilt:3,nod:2,up:1,low:6}],[.84,{tilt:0,nod:-20,reach:-2,jaw:2,up:0,low:8}],[1,{nod:-24,jaw:1,stride:84}]] },
  keels: { keys: [[0,{tilt:12,nod:15,arm:30}],[.22,{tilt:22,nod:26,arm:96,wrist:-40,spin:16,up:2,stride:30,low:0},out],[.6,{tilt:6,nod:-10,arm:150,wrist:-20,spin:88,up:-6,stride:8},fall],[.72,{spin:80,up:-5,arm:140,stride:22}],[.84,{spin:89,up:-7,arm:160,stride:4}],[1,{tilt:4,nod:-6,arm:164,stride:6}]] },
  heels: { keys: [[0,{tilt:6}],[.2,{tilt:12,spin:10,up:1,arm:24},out],[.3,{spin:14}],[.62,{tilt:4,spin:88,up:-4,arm:50},fall],[.74,{spin:81,up:-3}],[.86,{spin:88,up:-4,arm:30}],[1,{spin:88}]] },
  /** The Leaning Stone falls where it leaned (2026-12-24, as asked): the blow sets it upright, it hangs there, and it comes down over its own foot towards her. */
  topples: { keys: [[0,{tilt:7}],[.18,{tilt:13,up:1},out],[.3,{tilt:9,up:0}],[.6,{tilt:-39,low:2},fall],[.72,{tilt:-36}],[.84,{tilt:-39.5}],[1,{tilt:-39,low:2}]] },
  founders: { keys: [[0,{bend:20,nod:14,jaw:3}],[.24,{bend:50,nod:26,jaw:6,reach:2},out],[.6,{bend:-96,nod:46,jaw:4,low:2},fall],[.72,{bend:-86,nod:40,jaw:3}],[.86,{bend:-98,nod:50,jaw:2}],[1,{bend:-98,jaw:1}]] },
  upends: { keys: [[0,{low:2,reach:3,tilt:4}],[.24,{tilt:18,spin:46,up:9,low:0,reach:5,stride:40},out],[.6,{tilt:0,spin:168,up:-1,stride:-30,arm:40},fall],[.7,{spin:180,up:2,stride:26}],[.84,{spin:174,up:-1,stride:-14}],[1,{spin:176,stride:4,arm:10}]] },

  /** What strikes at no one: a call with the head thrown up, a roar on the hind legs, and a stand taken. */
  howl: { keys: [[0,STILL],[.18,{nod:-14,low:2}],[.42,{nod:58,rise:3,jaw:4,low:0,tilt:9},out],[.72,{nod:62,jaw:5}],[1,STILL]] },
  /** Out of the hole he lay in, and up on his hind legs with the last of it off him. */
  rouses: { keys: [[0,{low:9,nod:14}],[.12,{low:9,nod:14,tilt:-3}],[.4,{tilt:66,low:0,nod:-22,jaw:5,stride:44},out],[.74,{tilt:60,nod:-30,jaw:6,stride:30}],[1,STILL]] },
  roar: { keys: [[0,STILL],[.18,{low:3}],[.42,{tilt:64,low:0,nod:-22,jaw:5,stride:44},out],[.74,{tilt:60,nod:-30,jaw:6,stride:30}],[1,STILL]] },
  stand: { keys: [[0,STILL],[.25,{up:4,tilt:6,arm:24,bend:12},out],[.42,{up:0,low:3,tilt:-6,stride:16,arm:-6,bend:-10},fall],[.76,{low:3,tilt:-5,stride:16,bend:-8}],[1,STILL]] },
} as const satisfies Record<string, Motion<Blow>>;
export type BlowName = keyof typeof BLOWS;
export const BLOW: Readonly<Record<BlowName, Motion<Blow>>> = BLOWS;

/** Each foe's blow, and what it does when it strikes at no one. A foe with no row takes its family's (cast.ts). */
export const FOE_BLOWS: Readonly<Record<string, readonly [strikes: BlowName, else_: BlowName]>> = {
  wolf: ["bite", "howl"], dam: ["bite", "howl"], gnawer: ["nip", "howl"], hungry: ["gulp", "howl"], hound: ["gore", "howl"], thief: ["snatch", "howl"],
  bear: ["maul", "roar"], badger: ["maul", "roar"], thaw: ["gore", "roar"],
  stone: ["slam", "stand"], ringstone: ["leans", "stand"], tor: ["slam", "stand"], geode: ["snap", "stand"], pebble: ["roll", "stand"],
  noonman: ["hew", "stand"], delver: ["fells", "stand"], delver2: ["fells", "stand"], hallminer: ["chop", "stand"], watch: ["jab", "stand"], maren: ["chop", "stand"], foreman: ["sweeps", "stand"],
  hod: ["tips", "stand"], tender: ["jab", "stand"], tender2: ["jab", "stand"], stowe: ["jab", "stand"], kinggold: ["fist", "dons"], kinghouse: ["drop", "stand"],
  household: ["draws", "stand"], toll: ["swing", "stand"], hornblower: ["blare", "stand"], bearer: ["shove", "stand"],
  eel: ["lash", "stand"], serpent: ["lash", "stand"], adder: ["darts", "stand"],
  shell: ["drop", "stand"], crawler: ["stab", "stand"], climber: ["hooks", "stand"], toad: ["gulp", "stand"],
};

/** How each takes a blow of hers, by how it strikes: what bites is a beast, what lashes has a neck to whip. */
const TAKES: Readonly<Partial<Record<BlowName, BlowName>>> = { bite: "yelp", nip: "yelp", gulp: "yelp", gore: "yelp", snatch: "yelp", maul: "yelp", slam: "rock", leans: "rock", snap: "rock", roll: "rock", lash: "whip", darts: "whip", drop: "tuck", stab: "tuck" };
/** The motion of a foe struck for `amount` (none of it where its Guard or a wall takes all), how far it goes (0 to 1) and for how long, ms. */
export function takesBlow(strikes: BlowName, amount: number, blocked: boolean): { readonly blow: BlowName; readonly much: number; readonly ms: number } {
  if (blocked || amount <= 0) return { blow: "jar", much: 1, ms: 260 };
  const much = .4+.6*Math.min(1, amount/18);
  return { blow: TAKES[strikes] ?? "stagger", much, ms: 360+180*much };
}

/** How each goes down, by how it takes a blow. */
const DOWN: Readonly<Partial<Record<BlowName, BlowName>>> = { yelp: "sprawl", rock: "heels", whip: "founders", tuck: "upends" };
/** Who goes down in a way of its own, by how it strikes. */
const OWN_DOWN: Readonly<Partial<Record<BlowName, BlowName>>> = { leans: "topples" };
/** From the blow that fells it to where it lies still, and how much of that is over as it meets the ground; and how far back it is thrown, of its height; one that will lie there for a Mender, to where its picture lies (cast.ts `standIn`). */
export const FALLS = { ms: 470, down: .6, back: .1, lies: .05 } as const;
export const fallsBy = (strikes: BlowName): BlowName => OWN_DOWN[strikes] ?? DOWN[TAKES[strikes] ?? "stagger"] ?? "keels";

/** The bosses' own turns: what each does with his blows in it, and with none (The King's rows have come by themselves, or what she wears keeps his dark off her). */
export const BOSS_BLOWS: Readonly<Record<string, readonly [strikes: BlowName, else_: BlowName]>> = {
  [KING_CALLS]: ["swing", "summon"], [KING_DARKENS]: ["snuff", "snuff"], [KING_STRIKES]: ["chop", "stand"], [KING_CRASHES]: ["crash", "stand"],
  [MASON_STEPS]: ["heave", "stand"], [MASON_SPEARS]: ["thrust", "stand"], [MASON_CALLS]: ["hammer", "stand"], [MASON_STANDS]: ["poke", "stand"], [MASON_BREAKS]: ["wheel", "wheel"],
  [TOR_SLAMS]: ["topple", "stand"], [TOR_GATHERS]: ["gather", "gather"], [TOR_RAMS]: ["ram", "stand"], [TOR_HAILS]: ["hurl", "stand"], [TOR_SNAPS]: ["jerk", "jerk"],
  [GEODE_THROWS]: ["spits", "stand"], [GEODE_SNAPS]: ["snap", "stand"],
};

/** The King under a Miner that has come down on him (2026-12-22, the coordinator: "it is plain that this hurt HIM"), and for how long (ms). */
export const REELS = { blow: "reel", ms: 760 } as const satisfies { readonly blow: BlowName; readonly ms: number };

/** How long (ms) he is about setting his staff, how far through that and through his blow from under the floor its foot is down, and how far through the blow's beat it is up through the block. */
export const STAFF = { sets: 900, down: .66, drives: .56, up: .8 } as const;

/** How much of the Badger's way under the ground is over as he is down at his own place, and as he is up through her block. */
export const TUNNEL = { down: .22, up: .5 } as const;

/** Who the noise woke (heard.ts `WAKE`): so much of what he does he climbs out of his hollow, by `home` he is in his place, and by `held` the replay goes on. */
export const WOKEN = { stays: .25, home: .75, held: .77 } as const;

/** What a foe's own move that strikes nobody looks like, by the move's name (foe-looks.ts), how much of it is done as its beat ends (the rest goes on under what comes of it), how far short of its block it stops, of its height, how much of it is over as it turns for home, where that is later than its beat's end, whether it is there from the start, with no way to go, and whether it stays at home and only what it does goes to the block. */
export const OWN_MOVES: Readonly<Record<string, { readonly blow: BlowName; readonly held: number; readonly short?: number; readonly stays?: number; readonly there?: true; /** It is there only once so much of it is over, and at its own place until then. */ readonly after?: number; readonly home?: true; /** So long (ms) however long its beat is: the replay does not wait for it. */ readonly ms?: number }>> = {
  [MASON_HAULS]: { blow: "haul", held: .55 },
  [KING_HEAVES]: { blow: "drive", held: .7, home: true },
  [KING_HELD]: { blow: "drive", held: .7, home: true },
  [KING_SETS]: { blow: "plant", held: 1, home: true, ms: STAFF.sets },
  [KING_NOTCH]: { blow: "stand", held: 1, home: true, ms: 760 },
  [MASON_RINGS]: { blow: "knell", held: 1, ms: 1000 },
  [TAKES_TOLL]: { blow: "pocket", held: 1 },
  [STOPPED]: { blow: "jar", held: 1 },
  [ROLLS_INTO]: { blow: "tumble", held: .5 },
  [GNAWS]: { blow: "gnaw", held: .64, short: 1.2, stays: .84 },
  [GOES_UNDER]: { blow: "burrow", held: 1 },
  [COMES_UP]: { blow: "erupt", held: .5, there: true, stays: .96 },
  [TUNNELS]: { blow: "tunnel", held: .6, there: true, stays: .96, after: TUNNEL.down },
  [WAKES_UP]: { blow: "rouse", held: WOKEN.held },
  [DIGS_IN]: { blow: "scrape", held: 1 },
  [GEODE_OPENS]: { blow: "gapes", held: .5 },
  [GEODE_FILLS]: { blow: "fills", held: 1, ms: 420 },
  [WOKEN_UP]: { blow: "rouses", held: 1, ms: 520 },
  [FREEZES]: { blow: "breathe", held: .8 },
  [DIGS_SEAM]: { blow: "dig", held: .66, short: .55 },
};

/**
 * The ring of Standing Stones as it turns, from the blow that sends one to its back: what the struck one does and what
 * each that comes up a place does, and for how long. The next has come up before a second blow of the same card lands
 * (packages/shell/src/stage/timing.ts `hit`); the struck one is still on its way behind them.
 */
export const RING = { after: 30, struck: { blow: "grind", ms: 430 }, next: { blow: "shuffle", ms: 190 } } as const satisfies { readonly after: number } & Record<"struck" | "next", { readonly blow: BlowName; readonly ms: number }>;

/** From its last blow to its end, and a call from its beginning. */
const AFTER = 360, CALL = 680;

type Striking = { readonly blow: BlowName; readonly began: number; readonly of: number; readonly contacts: number[]; landed: number; /** When it is over, where that is not told by its last blow. */ readonly over?: number; /** How much of its motion it makes, 0 to 1; absent: all of it. */ readonly much?: number; /** Felled: how far back it is thrown, and how far down the stage. It lies there until it is gone. */ readonly thrown?: Thrown; /** Where halfway through it is, from its own place, where it goes somewhere by itself. */ readonly way?: Way; /** What it was about as this began, where it was off its own place. */ readonly from?: { readonly way: Way; readonly body: Blow } };
export type Thrown = { readonly x: number; readonly y: number; /** It is thrown up out of the ground, so far from its own place and so high. */ readonly out?: { readonly from: number; readonly up: number } };
/** How far across and down from its own place, and how much of the act is over as it turns for home. */
type Way = { readonly x: number; readonly y: number; readonly stays: number; /** It is there from the start, or from so much of the act on (`after`): it comes up out of the ground. */ readonly there?: true; readonly after?: number; /** It comes in from there, facing the way it goes: with so much of the act over it is home, up on the stage's floor well before. */ readonly home?: number };
const NOWHERE = { x: 0, y: 0 } as const;
/** A foe that was off its own place goes on from there over this long. */
const ONWARD = 240, BLEND = 90;

/** The foes that strike, each from its attack's beat until it is home again. */
export class Foes {
  private readonly acts = new Map<FigureId, Striking>();
  private last: FigureId | null = null;

  clear() { this.acts.clear(); this.last = null; }

  /** A foe's attack begins at `t`, and each of its blows lands as its number shows (`lands`; 2026-12-22: the second swing of two was over before its number). With none it calls, or takes its stand. */
  begin(who: FigureId, blows: readonly [BlowName, BlowName], lands: readonly number[], t: number) {
    const hits = lands.length;
    const off = this.off(who, t), body = this.acts.get(who)?.over === undefined ? null : this.body(who, t, 0);
    this.acts.set(who, { blow: blows[hits > 0 ? 0 : 1], began: t, ...(body === null ? {} : { from: { way: { ...off, stays: 0 }, body } }), of: hits, contacts: hits > 0 ? lands.map((at) => Math.max(at, t+1)) : [t+CALL/2], landed: hits > 0 ? 0 : 1 });
    this.last = who;
  }

  /** A foe does a thing of its own from `t`, for `ms`, and strikes nobody; `way` is where that takes it. */
  takes(who: FigureId, blow: BlowName, t: number, ms: number, way?: Way, much?: number) {
    this.acts.set(who, { blow, began: t, of: 0, contacts: [t+ms*.5], landed: 1, over: t+ms, ...(way === undefined ? {} : { way }), ...(much === undefined ? {} : { much }) });
  }

  /** How far from its own place a thing it does by itself has `who` at `t`, across and down. */
  off(who: FigureId, t: number): { readonly x: number; readonly y: number } {
    const a = this.acts.get(who);
    if (a?.thrown !== undefined) {
      const u = Math.min(1, Math.max(0, (t-a.began)/(a.over!-a.began))/FALLS.down);
      const { x, y, out: hole } = a.thrown;
      return hole === undefined ? { x: x*out(u), y: y*u } : { x: hole.from+(x-hole.from)*u, y: y*u-Math.sin(Math.PI*u)*hole.up };
    }
    if (a?.from !== undefined) {
      const left = 1-Math.min(1, Math.max(0, (t-a.began)/ONWARD));
      return { x: a.from.way.x*left, y: a.from.way.y*left };
    }
    if (a?.way === undefined || a.over === undefined) return NOWHERE;
    const { stays, there, home, after = 0 } = a.way, at = Math.min(1, Math.max(0, (t-a.began)/(a.over-a.began)));
    if (at < after) return NOWHERE;
    const u = at < .5 && there !== true ? (at/.5)**1.8 : 1-Math.min(1, Math.max(0, (at-stays)/((home ?? 1)-stays)))**1.3;
    return { x: a.way.x*u, y: a.way.y*(home === undefined ? u : u**3) };
  }
  /** Which way `who` runs at `t`, on its way in from its hollow: 1 to the right, away from her. Null for one who stands in its place. */
  comes(who: FigureId, t: number): 1 | -1 | null {
    const a = this.acts.get(who);
    return a?.way?.home === undefined || a.over === undefined || (t-a.began)/(a.over-a.began) >= a.way.home ? null : a.way.x < 0 ? 1 : -1;
  }

  /** A blow on somebody of hers landed at `t`: the last one's, but not an attack's that has only begun with it (The Geode goes to her as the last of its ore lands). */
  landed(t: number) {
    const a = this.last === null ? undefined : this.acts.get(this.last);
    if (a === undefined || a.landed >= a.of || (a.began === t && a.contacts[0]! > t+1)) return;
    a.contacts[a.landed++] = t;
  }

  /** The blow that lands at `t` fells it: `ms` until it lies still, `thrown` so far by it. */
  falls(who: FigureId, blow: BlowName, t: number, ms: number, thrown: Thrown) {
    this.acts.set(who, { blow, began: t, of: 0, contacts: [t+ms*.5], landed: 1, over: t+ms, thrown });
  }
  /** How far one that is felled has come to the ground at `t`, 0 to 1, where it then lies; null for any other. */
  fell(who: FigureId, t: number): number | null {
    const a = this.acts.get(who);
    return a?.thrown === undefined ? null : Math.min(1, Math.max(0, (t-a.began)/(a.over!-a.began))/FALLS.down);
  }
  /** Those felled that are no longer on the stage are no longer minded. */
  prune(there: (who: FigureId) => boolean) { for (const [who, a] of this.acts) if (a.thrown !== undefined && !there(who)) this.acts.delete(who); }

  /** It is struck itself: what it was about is over, but for its way home, and it takes the blow. */
  struck(who: FigureId, t: number, how: ReturnType<typeof takesBlow> | null) {
    const a = this.acts.get(who);
    if (a?.way !== undefined || a?.thrown !== undefined) return;
    if (how === null) this.acts.delete(who);
    else this.takes(who, how.blow, t, how.ms, undefined, how.much);
  }

  /**
   * The body of `who` at `t`, `gone` cells from its own place, or null while it stands idle. On the way there and back
   * its legs go with the ground they cover.
   */
  body(who: FigureId, t: number, gone: number): Blow | null {
    const a = this.acts.get(who);
    if (a === undefined) return null;
    const first = a.contacts[0]!, late = a.contacts[a.landed-1] ?? first;
    let at: number, next = 0;
    if (t < first || a.landed === 0) at = .5*Math.min(1, Math.max(0, (t-a.began)/(first-a.began)));
    else if (a.landed < a.of) {
      at = .5;
      next = Math.min(1, Math.max(0, (t-late)/Math.max(1, a.contacts[a.landed]!-late)));
    } else if (a.over !== undefined) at = Math.min(1, (t-a.began)/(a.over-a.began));
    else at = Math.min(1, .5+.5*(t-late)/(a.of === 0 ? CALL/2 : AFTER));
    if (a.thrown !== undefined) return poseAt(BLOW[a.blow], at, next, STILL);
    if (at >= 1 && gone < 1) {
      this.acts.delete(who);
      return null;
    }
    const whole = poseAt(BLOW[a.blow], at, next, STILL), own = a.much === undefined ? whole : between(STILL, whole, a.much), u = a.from === undefined ? 1 : Math.min(1, (t-a.began)/BLEND);
    const body = u === 1 ? own : between(a.from!.body, own, u), walks = Math.min(1, Math.max(0, at < .5 && a.way?.there !== true ? (.36-at)/.1 : a.way === undefined ? (at-.6)/.12 : (at-a.way.stays)/.04));
    return gone < 1 || walks === 0 ? body : { ...body, stride: body.stride+walks*30*Math.sin(gone*Math.PI/7) };
  }

  /** Whether any foe is still about its blow. */
  moving(): boolean { return this.acts.size > 0; }
}

/** How far a foe that goes by another steps toward the viewer, of its height: their feet stay over the plates; and how far away from the viewer one goes that goes round behind the others. */
export const NEARER = .1, BEHIND = .26;

/**
 * Which foes go by one another now: how far each that is on its way steps nearer the viewer (0 to 1), and how far each
 * that it goes by is behind it. Of two on their way the one further from its own place steps. Regression (2026-12-22,
 * seen as the Toll-taker went by the Miner): both stood on one line, and the two bodies ran into one.
 */
export function passes(foes: readonly { readonly who: string; readonly x: number; readonly home: number; readonly wide: number }[]): { readonly steps: ReadonlyMap<string, number>; readonly passed: ReadonlyMap<string, number> } {
  const steps = new Map<string, number>(), passed = new Map<string, number>();
  for (const f of foes) {
    const away = Math.abs(f.x-f.home);
    if (away < 1) continue;
    for (const o of foes) {
      const lap = 1-Math.abs(f.x-o.x)/((f.wide+o.wide)*.5);
      if (o === f || lap <= 0 || Math.abs(o.x-o.home) >= away) continue;
      // It steps out as it leaves its place, and is out for the most of the way by.
      const step = Math.min(1, lap*2)*Math.min(1, away/(f.wide*.25));
      steps.set(f.who, Math.max(steps.get(f.who) ?? 0, step));
      passed.set(o.who, Math.max(passed.get(o.who) ?? 0, step));
    }
  }
  return { steps, passed };
}
