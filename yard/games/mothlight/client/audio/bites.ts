// What a foe strikes Pip with, heard on the frame it lands, over how hard it is (blows.ts `hurt`): a claw, a bill, teeth, a
// bell, a rope, a jelly. The voices (voices.ts) say who moves, and these say who hits. Kin share one at another speed. What
// is rung or sung is a D, an A or a G, as there.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import type { Move } from "../skin/blows.ts";
import { foeBlow } from "../skin/blows.ts";
import { bell, bubble, embers, flame, fx, glass, hz, lampglass, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";
import { creak } from "./things.ts";
import { clicks, cry, grind, iron, pipe, rap, rasp, shell, sung } from "./voices.ts";

/** Three takes of each: a turn of three alike is no one sound three times. */
const bite = (ms: number, level: number, draw: (s: Synth) => void): AudioSound => fx("effects", ms, level, 3, draw, 5);

export const BITES = {
  // Two halves of a pincer meet, and drag.
  "bite.claw": bite(300, 1, (s) => {
    clicks(s, 0, 2, 0.024, 980, 1.3);
    s.burst({ at: 0.012, dur: 0.15, type: "bandpass", freq: s.vary(2700, 0.1), to: 1050, q: 2.2, attack: 0.004, peak: 1.5 });
    s.grains({ at: 0.02, span: 0.13, count: 9, dur: [0.002, 0.006], freq: [1400, 3000], q: 3, db: [-10, -2] });
    thud(s, 0, 150, 0.1, 0.5);
  }),
  // A brass shell claps to on you.
  "bite.shell": bite(420, -1, (s) => {
    shell(s, 0);
    thud(s, 0, 128, 0.14, 0.5);
  }),
  // A bill, hard and hollow, and the wings behind it.
  "bite.bill": bite(300, 1, (s) => {
    rap(s, 0, s.vary(690, 0.06), 1);
    rap(s, 0.046, s.vary(820, 0.06), 0.5);
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 900, to: 420, q: 0.8, attack: 0.03, peak: 0.9 });
  }),
  // A gull's scream, from close by.
  "bite.scream": bite(520, -4, (s) => {
    cry(s, 0, 0.42, s.vary(1010, 0.04), 1);
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 2100, to: 1300, q: 1.6, attack: 0.004, peak: 0.8 });
    thud(s, 0, 140, 0.1, 0.4);
  }),
  // Small teeth, twice, quickly.
  "bite.teeth": bite(220, 1, (s) => {
    for (const [at, peak] of [[0, 1], [0.036, 0.75]] as const) {
      s.burst({ at, dur: 0.014, type: "bandpass", freq: s.vary(2500, 0.08), q: 1.6, attack: 0.0006, peak: 1.6 * peak });
      s.modal(at, [{ f: s.vary(1250, 0.05), decay: 0.03, amp: 0.7 * peak }, { f: 2900, decay: 0.014, amp: 0.3 * peak }]);
    }
    bubble(s, 0.07, s.between(700, 1100), 0.5);
    thud(s, 0, 165, 0.08, 0.35);
  }),
  // A wet fin, flat.
  "bite.slap": bite(460, 1, (s) => {
    s.burst({ at: 0, dur: 0.055, type: "bandpass", freq: s.vary(1150, 0.08), to: 560, q: 0.6, attack: 0.0008, peak: 2.6 });
    thud(s, 0, 112, 0.16, 0.7);
    slosh(s, 0.03, 0.34, 1300, 480, 0.8, 5);
  }),
  // Black water, all of it at once.
  "bite.wave": bite(1000, 0, (s) => {
    s.burst({ at: 0, dur: 0.7, type: "lowpass", freq: 1300, to: 240, q: 0.6, attack: 0.012, peak: 1 });
    slosh(s, 0, 0.8, 900, 260, 1.2, 9);
    thud(s, 0.01, 78, 0.34, 0.6);
  }),
  // A spade's edge, and what was on it.
  "bite.earth": bite(460, 0, (s) => {
    iron(s, 0, s.vary(880, 0.03), 0.16, 0.5);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(2300, 0.08), to: 1100, q: 0.9, attack: 0.001, peak: 1.2 });
    thud(s, 0.015, 96, 0.17, 0.75);
    s.burst({ at: 0.02, dur: 0.18, type: "lowpass", freq: 1000, to: 280, q: 0.7, attack: 0.004, peak: 1 });
    s.grains({ at: 0.06, span: 0.24, count: 18, dur: [0.004, 0.013], freq: [320, 1500], q: 1.1, db: [-15, -5] });
  }),
  // A bell struck where you stand.
  "bite.bell": bite(1300, -2, (s) =>
    room(s, 0.9, 1800, -12, (d) => {
      bell(d, 0, hz("D4"), 1.2, 1);
      thud(d, 0, 132, 0.1, 0.35);
    }),
  ),
  // The little pipes of a Blue Chime, all flung one way.
  "bite.chime": bite(620, -3, (s) => {
    for (const [i, note] of (["A5", "D6", "G5", "D5"] as const).entries()) iron(s, i * s.vary(0.022, 0.3), hz(note), 0.42, 0.6 - 0.08 * i);
    s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: 1500, to: 700, q: 0.8, attack: 0.002, peak: 0.9 });
  }),
  // A jelly's thread: it cracks where it touches, and it is wet.
  "bite.sting": bite(360, -1, (s) => {
    s.tone({ type: "sawtooth", freq: s.vary(1700, 0.08), to: 260, at: 0, dur: 0.09, attack: 0.001, peak: 0.55 });
    s.grains({ at: 0, span: 0.2, count: 22, dur: [0.002, 0.005], freq: [1700, 4200], q: 3.5, db: [-8, 1], accel: 1.4 });
    for (let i = 0; i < 3; i++) bubble(s, 0.06 + i * 0.05, s.between(420, 900), 0.45);
  }),
  // A rope let fly from its post: it groans, whips, and the post knocks.
  "bite.rope": bite(460, -1, (s) => {
    s.burst({ at: 0, dur: 0.045, type: "bandpass", freq: 700, to: 3000, q: 1.1, attack: 0.03, peak: 1.8 });
    iron(s, 0.018, s.vary(148, 0.04), 0.26, 1);
    rap(s, 0.018, 236, 0.8);
    creak(s, 0.06, 0.3, s.vary(96, 0.06), 0.9);
  }),
  // Iron let fall.
  "bite.iron": bite(760, -1, (s) => {
    iron(s, 0, s.vary(174, 0.04), 0.6, 1.2);
    iron(s, 0.05, s.vary(610, 0.06), 0.16, 0.35);
    thud(s, 0, 102, 0.2, 0.7);
  }),
  "bite.stone": bite(620, 1, (s) => {
    rap(s, 0, 168, 1.1);
    thud(s, 0, 88, 0.26, 0.8);
    grind(s, 0.02, 0.4, 330, 0.7);
    s.grains({ at: 0.04, span: 0.34, count: 14, dur: [0.004, 0.013], freq: [500, 1700], q: 1.5, db: [-12, -2] });
  }),
  // Warm wax, thrown.
  "bite.wax": bite(420, -1, (s) => {
    s.burst({ at: 0, dur: 0.12, type: "lowpass", freq: 900, to: 260, q: 1.6, attack: 0.003, peak: 1.6 });
    thud(s, 0, 118, 0.14, 0.6);
    rasp(s, 0.05, 0.2, 620, 300, 3, 21, 1.4);
    for (let i = 0; i < 3; i++) bubble(s, 0.12 + 0.07 * i, s.between(210, 330), 0.4);
  }),
  // Tallow by the bucket, hot: it slaps, and hisses in the sea.
  "bite.tallow": bite(640, -1, (s) => {
    thud(s, 0, 84, 0.24, 0.9);
    s.burst({ at: 0, dur: 0.2, type: "lowpass", freq: 620, to: 180, q: 1.2, attack: 0.004, peak: 1.5 });
    s.burst({ at: 0.06, dur: 0.5, type: "bandpass", freq: 3300, to: 1500, q: 0.8, attack: 0.05, peak: 0.24 });
    embers(s, 0.1, 0.42, 9, 0.3);
    rasp(s, 0.03, 0.22, 430, 210, 3, 17, 1.3);
    for (let i = 0; i < 4; i++) bubble(s, 0.16 + 0.08 * i, s.between(140, 240), 0.4);
  }),
  // A staff's foot on stone.
  "bite.staff": bite(420, 1, (s) =>
    room(s, 0.35, 1900, -11, (d) => {
      rap(d, 0, d.vary(238, 0.04), 1.3);
      iron(d, 0, 880, 0.12, 0.28);
      thud(d, 0, 124, 0.12, 0.45);
    }),
  ),
  "bite.glass": bite(620, -1, (s) => {
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 3300, q: 0.7, attack: 0.0006, peak: 1.8 });
    for (let i = 0; i < 8; i++) glass(s, i * i * 0.006 + s.between(0, 0.012), s.between(1300, 3400), 0.2, 0.42 - 0.035 * i);
    s.grains({ at: 0.01, span: 0.36, count: 22, dur: [0.002, 0.007], freq: [2200, 5200], q: 2.5, db: [-14, -3], accel: 1.3 });
    thud(s, 0, 140, 0.09, 0.4);
  }),
  // All the air there is in a bellows, at once.
  "bite.air": bite(420, 0, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 520, to: 1500, q: 0.8, attack: 0.008, peak: 2.2 });
    s.burst({ at: 0, dur: 0.035, type: "lowpass", freq: 700, q: 0.8, attack: 0.001, peak: 1.4 });
    thud(s, 0, 128, 0.12, 0.5);
  }),
  "bite.pipe": bite(560, -3, (s) =>
    room(s, 0.4, 1600, -12, (d) => {
      for (const [note, peak] of [["D3", 0.9], ["A3", 0.6], ["D4", 0.4]] as const) pipe(d, 0, hz(note), 0.42, peak);
      thud(d, 0, 110, 0.12, 0.5);
    }),
  ),
  // A note sung straight at you, from no further than a book is held.
  "bite.sung": bite(560, -3, (s) =>
    room(s, 0.5, 1700, -12, (d) => {
      sung(d, 0, hz("A3"), 0.42, d.vary(820, 0.06), 1.2, 0.97);
      sung(d, 0, hz("D4"), 0.4, d.vary(980, 0.06), 0.8, 0.97);
      d.burst({ at: 0, dur: 0.08, type: "bandpass", freq: 1700, to: 800, q: 0.7, attack: 0.002, peak: 1 });
      thud(d, 0, 134, 0.1, 0.4);
    }),
  ),
  // A lamp's flame, thrown out through its glass.
  "bite.flame": bite(560, -1, (s) => {
    s.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 1900, to: 520, q: 0.7, attack: 0.005, peak: 1.5 });
    flame(s, 0, 0.5, 140, 0.9);
    lampglass(s, 0, hz("A5"), 0.24, 0.4);
    embers(s, 0.05, 0.3, 10, 0.5);
    thud(s, 0, 116, 0.12, 0.4);
  }),
  // The dark closes: air drawn in, not let out.
  "bite.dark": bite(720, 0, (s) => {
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 1000, to: 170, q: 1.3, attack: 0.006, peak: 2.2 });
    s.tone({ type: "sine", freq: 210, to: 62, at: 0, dur: 0.5, attack: 0.004, peak: 0.8 });
    warmth(s, 0, hz("D3"), 0.02, 0.5, 0.35, 31);
    thud(s, 0, 92, 0.22, 0.5);
  }),
  // A star, or what is left of one.
  "bite.star": bite(560, -2, (s) => {
    s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 4200, to: 1500, q: 0.8, attack: 0.002, peak: 1.2 });
    for (const [i, note] of (["D7", "A6", "D6", "G5"] as const).entries()) lampglass(s, 0.02 * i, s.vary(hz(note), 0.01), 0.36, 0.55 - 0.08 * i);
    thud(s, 0, 138, 0.1, 0.4);
  }),
  // Ship's timber, and what flies off it.
  "bite.wood": bite(560, 1, (s) => {
    rap(s, 0, s.vary(196, 0.05), 1.3);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1600, to: 620, q: 0.7, attack: 0.0008, peak: 1.6 });
    s.grains({ at: 0.01, span: 0.22, count: 18, dur: [0.004, 0.014], freq: [600, 2200], q: 1.4, db: [-9, 0] });
    rap(s, s.between(0.1, 0.16), s.between(300, 460), 0.4);
    thud(s, 0, 104, 0.16, 0.6);
  }),
  "bite.quills": bite(320, 1, (s) => {
    s.grains({ at: 0, span: 0.16, count: 26, dur: [0.003, 0.008], freq: [1500, 3600], q: 5, db: [-6, 3], accel: 1.2 });
    thud(s, 0, 146, 0.1, 0.6);
    s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: 760, to: 420, q: 0.9, attack: 0.002, peak: 1 });
  }),
  // A heart the size of a boat's hold, felt through the floor of it.
  "bite.beat": bite(620, 0, (s) => {
    thud(s, 0, 74, 0.26, 1);
    thud(s, 0.19, 62, 0.3, 0.75);
    s.burst({ at: 0, dur: 0.18, type: "bandpass", freq: 420, to: 240, q: 0.8, attack: 0.003, peak: 1.6 });
  }),
} satisfies Record<string, AudioSound>;

export type Bite = keyof typeof BITES;
export type Bitten = { readonly sound: Bite; readonly rate: number };
const as = (kind: string, rate = 1): Bitten => ({ sound: `bite.${kind}` as Bite, rate });

/** What each foe strikes with, by its id: its own body. */
const BY_FOE: Readonly<Record<string, Bitten>> = {
  moth_1_crab: as("claw", 1.2), moth_1_jelly: as("bell", 1.5), moth_1_gull: as("bill"), moth_1_post: as("rope"), moth_1_clam: as("shell"), moth_1_sprat: as("teeth"), moth_1_puff: as("air"), moth_1_seal: as("slap"),
  moth_1_ray: as("slap", 0.8), moth_1_port: as("flame", 0.84), moth_1_star: as("flame", 1.19), moth_1_snuff: as("iron", 1.4), moth_1_wright: as("wood"), moth_1_boss: as("bell", 0.75), moth_1_master: as("slap", 1.12), moth_1_catfish: as("slap", 0.72),
  moth_1_horse: as("wave", 1.1), moth_1_nest: as("bill", 0.72), moth_1_egg: as("shell", 1.4),
  moth_2_crab: as("claw", 0.95), moth_2_jelly: as("chime"), moth_2_gull: as("bill", 0.86), moth_2_wax: as("wax"), moth_2_leech: as("teeth", 0.75), moth_2_beadle: as("staff"), moth_2_stone: as("stone"), moth_2_effigy: as("stone", 0.8),
  moth_2_chorister: as("sung"), moth_2_ray: as("pipe", 0.75), moth_2_pane: as("glass", 1.2), moth_2_window: as("glass", 0.85), moth_2_cantor: as("staff", 1.3), moth_2_verger: as("iron", 1.2), moth_2_boss: as("bell"), moth_2_bell: as("bell", 0.75),
  moth_2_organist: as("pipe"), moth_2_organ: as("pipe", 0.75), moth_2_pipe: as("pipe", 1.5), moth_2_ebb: as("sung", 0.75), moth_2_flow: as("sung", 1.12), moth_2_abbot: as("staff", 0.8),
  moth_2_candle: as("tallow"),
  moth_2_sexton: as("earth"),
  moth_3_drop: as("slap", 1.5), moth_3_crab: as("claw", 0.75), moth_3_gull: as("bill", 0.72), moth_3_angler: as("teeth", 0.66), moth_3_gloam: as("dark", 1.2), moth_3_urchin: as("quills"), moth_3_weight: as("iron", 0.75), moth_3_lamprey: as("teeth", 0.85),
  moth_3_ray: as("slap", 0.66), moth_3_dial: as("iron", 1.5), moth_3_mourner: as("sung", 0.67), moth_3_nautilus: as("shell", 0.72), moth_3_fallen: as("stone", 0.62), moth_3_jelly: as("star"), moth_3_last: as("dark", 0.8), moth_3_boss: as("dark", 0.9), moth_3_ring: as("star", 0.84),
  moth_3_total: as("dark", 0.72), moth_3_lit: as("flame", 0.72), moth_3_light: as("stone", 0.72), moth_3_keeper: as("claw", 0.67), moth_3_rib: as("wood", 1.15), moth_3_heart: as("beat"), moth_3_whale: as("slap", 0.6), moth_3_albatross: as("bill", 0.6),
};
/** The moves that strike with something else than the body they are of. */
const BY_MOVE: Readonly<Partial<Record<Move, Bitten>>> = {
  wave: as("wave"), jet: as("wave", 1.2), launch: as("wave", 0.9), roll: as("wave", 0.8), wreck: as("wood", 0.8), topple: as("wood", 0.62), tacks: as("quills", 1.25), lash: as("sting"), barb: as("sting", 0.8), stars: as("star"), burn: as("flame", 1.2),
  maw: as("dark"), dark: as("dark", 0.8), doors: as("wood", 0.7), snuff: as("air", 0.8), breath: as("air", 0.75), beak: as("bill", 0.6), beads: as("staff", 1.6), kneel: as("stone", 0.8), penance: as("bell", 0.75), moths: as("bill", 1.4),
  hooves: as("iron", 0.9), ebb: as("wave", 0.9), glide: as("slap", 0.8), gust: as("air", 0.84), illwind: as("air", 0.66),
  gutter: as("air", 0.62), flare: as("flame", 0.66), fills: as("earth", 0.8), knell: as("bell", 0.84), springs: as("wave", 0.72), coldface: as("glass", 0.55), sickle: as("glass", 1.12), farside: as("stone", 0.7),
};
const SCREAMS: Readonly<Record<string, Bitten>> = { moth_1_nest: as("scream", 0.76), moth_1_gull: as("scream"), moth_2_gull: as("scream", 0.84), moth_3_gull: as("scream", 0.72) };

/** What foe `def` strikes with in its move `action`; null for one nobody gave anything to, which test/audio.test.tsx does not let by. */
export function biteOf(def: string, action: string | null): Bitten | null {
  const move = action === null ? undefined : foeBlow(action)?.move;
  return (move === "ring" ? SCREAMS[def] : move === undefined ? undefined : BY_MOVE[move]) ?? BY_FOE[def] ?? null;
}
