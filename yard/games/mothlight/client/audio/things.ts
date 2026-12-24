// The small things: cards, buttons, a page turned, what is found, and a fight beginning.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, embers, flame, fx, glass, hz, paper, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";

/** One button on another: horn, so a dry click with a short hollow note under it, and no ring. */
function button(s: Synth, at: number, f: number, peak: number): void {
  s.modal(at, [
    { f: s.vary(f, 0.05), decay: 0.034, amp: 0.7 * peak },
    { f: f * 2.17, decay: 0.018, amp: 0.34 * peak },
    { f: f * 3.4, decay: 0.009, amp: 0.16 * peak },
  ]);
  s.burst({ at, dur: 0.006, type: "bandpass", freq: 2300, q: 0.9, attack: 0.0006, peak: 0.4 * peak });
}

/** A rope taking the strain: a slow creak that sticks and slips. */
export function creak(s: Synth, at: number, dur: number, f: number, peak: number): void {
  const o = s.osc("sawtooth", f, at, dur, f * 1.35);
  const wobble = s.ctx.createGain();
  wobble.gain.value = f * 0.12;
  s.osc("triangle", s.vary(6.5, 0.2), at, dur).connect(wobble).connect(o.frequency);
  s.chain(o, s.filter("bandpass", f * 7, 3.5, { to: f * 9, at, until: at + dur }), s.filter("lowpass", 1500), s.swell(at, dur * 0.3, dur * 0.2, dur * 0.45, peak));
}

/** A light comes in at a card: a drop of glass, struck lightly. */
const risen = (note: string, over: string) =>
  fx("ui", 260, -5, 2, (s) => {
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 3000, q: 0.9, attack: 0.0008, peak: 0.35 });
    glass(s, 0.002, hz(note), 0.2, 0.7);
    glass(s, 0.004, hz(over), 0.12, 0.2);
  });

/** A card put down on a pile in a wooden boat. */
function stowed(s: Synth): void {
  paper(s, 0, 0.09, 1900, 800, 0.6);
  s.burst({ at: 0.03, dur: 0.05, type: "lowpass", freq: s.vary(460, 0.06), q: 0.8, attack: 0.002, peak: 0.9 });
  s.modal(0.03, [{ f: s.vary(236, 0.04), decay: 0.05, amp: 0.5 }, { f: 610, decay: 0.03, amp: 0.2 }]);
}

export const THINGS = {
  "card.draw": fx("ui", 130, -3, 4, (s) => {
    paper(s, 0, 0.1, 1500, 2500);
    s.burst({ at: 0.055, dur: 0.014, type: "bandpass", freq: s.vary(1250, 0.1), q: 1, attack: 0.001, peak: 0.45 });
  }),
  "card.lay": fx("ui", 190, -2, 3, (s) => {
    paper(s, 0, 0.12, 1700, 700);
    s.burst({ at: 0.06, dur: 0.05, type: "lowpass", freq: 520, q: 0.7, attack: 0.002, peak: 0.7 });
  }),
  // The player's own hand: a card stirred, a card taken up, a latch pressed, and one that does not give.
  "touch.card": fx("ui", 90, -9, 6, (s) => {
    paper(s, 0, 0.045, 1700, 2500, 0.5);
    s.modal(0.004, [{ f: s.vary(1180, 0.05), decay: 0.024, amp: 0.4 }, { f: s.vary(2650, 0.05), decay: 0.012, amp: 0.2 }]);
    s.burst({ at: 0.004, dur: 0.008, type: "bandpass", freq: s.vary(3100, 0.08), q: 0.9, attack: 0.0008, peak: 0.35 });
  }),
  "touch.over": fx("ui", 60, -15, 3, (s) => s.modal(0, [{ f: s.vary(1480, 0.02), decay: 0.03, amp: 0.4 }, { f: 2950, decay: 0.015, amp: 0.15 }])),
  "touch.press": fx("ui", 130, -8, 3, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 1900, q: 0.9, attack: 0.0008, peak: 0.5 });
    s.modal(0.006, [{ f: s.vary(620, 0.02), decay: 0.045, amp: 0.55 }, { f: 1480, decay: 0.025, amp: 0.25 }]);
  }),
  // Under the hand: a board that gives and the rope that holds it, and a card pressed with the thumb. `touch.press` is that
  // board coming up again, for what makes no sound of its own.
  "press.down": fx("ui", 170, -5, 5, (s) => {
    const f = s.vary(208, 0.07);
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 900, q: 0.7, attack: 0.001, peak: 0.6 });
    s.modal(0.002, [{ f, decay: 0.06, amp: 0.75 }, { f: f * 2.32, decay: 0.036, amp: 0.4 }, { f: f * 4.1, decay: 0.016, amp: 0.2 }]);
    creak(s, 0.02, 0.1, s.vary(104, 0.12), 0.16);
  }),
  "press.card": fx("ui", 130, -8, 4, (s) => {
    paper(s, 0, 0.07, 1100, 600, 0.7);
    s.burst({ at: 0.004, dur: 0.045, type: "lowpass", freq: s.vary(480, 0.1), q: 0.8, attack: 0.002, peak: 0.8 });
  }),
  "touch.lift": fx("ui", 110, -8, 3, (s) => {
    paper(s, 0, 0.09, 1300, 2700);
    s.burst({ at: 0.01, dur: 0.012, type: "bandpass", freq: s.vary(1700, 0.1), q: 1, attack: 0.001, peak: 0.3 });
  }),
  // What takes no press goes under and comes up: a small gulp of water, down and back.
  "touch.no": fx("ui", 340, -7, 2, (s) => {
    const f = s.vary(262, 0.03);
    s.burst({ at: 0, dur: 0.03, type: "lowpass", freq: 620, q: 0.7, attack: 0.002, peak: 0.45 });
    s.tone({ type: "sine", freq: f, to: f * 0.52, at: 0, dur: 0.12, attack: 0.004, peak: 0.7 });
    s.tone({ type: "sine", freq: f * 0.6, to: f * 0.95, at: 0.2, dur: 0.07, attack: 0.008, peak: 0.28 });
  }),
  // A card swallowed: the sea draws it down, and shuts over it.
  "card.gulp": fx("effects", 420, -4, 2, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 420, to: 1500, q: 1.1, attack: 0.14, peak: 0.5 });
    s.tone({ type: "sine", freq: 250, to: 92, at: 0.17, dur: 0.17, attack: 0.006, peak: 0.8 });
    thud(s, 0.2, 74, 0.16, 0.55);
  }),
  // The Sexton's spade goes in, and the earth comes down on it in two loads, the second softer.
  "card.buried": fx("effects", 760, -3, 3, (s) => {
    s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 1900, to: 900, q: 1, attack: 0.004, peak: 0.6 });
    s.grains({ at: 0, span: 0.13, count: 14, dur: [0.002, 0.007], freq: [1500, 3600], q: 1.4, db: [-14, -5] });
    for (const [at, peak] of [[0.24, 1], [0.44, 0.7]] as const) {
      thud(s, at, s.vary(92, 0.08), 0.15, 0.75 * peak);
      s.burst({ at, dur: 0.16, type: "lowpass", freq: 900, to: 260, q: 0.7, attack: 0.004, peak: 1.1 * peak });
      s.grains({ at: at + 0.02, span: 0.2, count: 16, dur: [0.004, 0.014], freq: [300, 1300], q: 1.1, db: [-18, -7] });
    }
  }),
  // The Verger's locks on two cards of the hand: two clacks as they shut, and a spring let go as they open.
  "lock.shut": fx("effects", 420, -3, 2, (s) => {
    for (const [at, f, peak] of [[0, 310, 0.8], [0.13, 262, 1]] as const) {
      s.modal(at, [{ f: s.vary(f, 0.02), decay: 0.07, amp: 0.8 * peak }, { f: f * 2.7, decay: 0.045, amp: 0.45 * peak }, { f: f * 5.2, decay: 0.02, amp: 0.25 * peak }]);
      s.burst({ at, dur: 0.012, type: "bandpass", freq: 2100, q: 0.8, attack: 0.0008, peak: 0.6 * peak });
    }
    thud(s, 0.13, 110, 0.14, 0.4);
  }),
  "lock.open": fx("effects", 620, -4, 2, (s) => {
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2600, q: 0.8, attack: 0.0006, peak: 0.8 });
    s.modal(0, [{ f: s.vary(420, 0.02), decay: 0.05, amp: 0.7 }, { f: 1130, decay: 0.03, amp: 0.4 }]);
    s.modal(0.07, [{ f: hz("A5"), decay: 0.34, amp: 0.42 }, { f: hz("A5") * 2.76, decay: 0.12, amp: 0.2 }, { f: hz("D6"), decay: 0.4, amp: 0.3 }]);
    s.burst({ at: 0.07, dur: 0.008, type: "bandpass", freq: 3300, q: 0.9, attack: 0.0006, peak: 0.4 });
  }),
  // A light comes in at a card the play has helped: a drop of glass, higher for each card of the turn.
  "card.rise": risen("G5", "D6"),
  "card.rises": risen("G6", "D7"),
  // A card on its way back to the hand, and laid there: it is home in 180 ms.
  "card.drop": fx("ui", 260, -6, 4, (s) => {
    paper(s, 0, 0.16, 2100, 1100, 0.6);
    s.burst({ at: 0.165, dur: 0.035, type: "lowpass", freq: s.vary(560, 0.08), q: 0.8, attack: 0.002, peak: 0.8 });
    s.modal(0.168, [{ f: s.vary(720, 0.05), decay: 0.02, amp: 0.25 }]);
  }),
  // Burned: the edge takes, and it is ash before it lands.
  "card.burn": fx("effects", 760, -9, 3, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 500, to: 1700, q: 0.7, attack: 0.07, peak: 0.9 });
    embers(s, 0.02, 0.62, 30, 0.8);
    s.tone({ type: "sine", freq: 150, to: 90, at: 0, dur: 0.2, attack: 0.02, peak: 0.16 });
  }),
  // The turn handed over: the tiller let go against its rest, and the water taking the boat.
  "turn.over": fx("ui", 520, 0, 2, (s) => {
    s.modal(0, [{ f: s.vary(392, 0.03), decay: 0.07, amp: 0.5 }, { f: 1010, decay: 0.035, amp: 0.26 }, { f: 1730, decay: 0.02, amp: 0.14 }]);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 1500, q: 0.8, attack: 0.0008, peak: 0.6 });
    s.burst({ at: 0.03, dur: 0.42, type: "bandpass", freq: 1100, to: 420, q: 0.8, attack: 0.07, peak: 0.42 });
  }),
  "card.shuffle": fx("ui", 520, -4, 2, (s) => {
    s.grains({ at: 0, span: 0.36, count: 22, dur: [0.01, 0.024], freq: [1100, 2400], q: 1.1, db: [-6, 0], accel: 0.8 });
    paper(s, 0.32, 0.14, 900, 1500, 0.7);
  }),
  // A card that only gets in the way.
  "card.shadow": fx("effects", 620, -10, 2, (s) => {
    s.burst({ at: 0, dur: 0.45, type: "bandpass", freq: 760, to: 300, q: 0.7, attack: 0.05, peak: 1.6 });
    warmth(s, 0, hz("Ab2"), 0.05, 0.5, 0.25);
    warmth(s, 0, hz("Ab3"), 0.05, 0.5, 0.35);
  }),
  // A card laid on the others in the boat; one that is new to them shines as it lies there.
  "card.stow": fx("effects", 240, -9, 3, (s) => stowed(s)),
  "card.gain": fx("effects", 900, -8, 2, (s) => {
    stowed(s);
    glass(s, 0.05, hz("A4"), 0.6, 0.5);
    glass(s, 0.13, hz("E5"), 0.65, 0.45);
  }),
  "card.better": fx("effects", 2100, -7, 1, (s) =>
    room(s, 1.2, 2600, -9, (d) => {
      flame(d, 0.05, 0.5, 120, 0.4);
      // The thread is pulled through before each note (sewn.ts `NOTES`).
      for (const at of [0.14, 0.34, 0.54]) d.burst({ at, dur: 0.09, type: "bandpass", freq: 2300, to: 4300, q: 2.2, attack: 0.03, peak: 0.34 });
      [["D5", 0.2], ["E5", 0.4], ["A5", 0.6]].forEach(([n, at], i) => glass(d, at as number, hz(n as string), 0.9, 0.46 - i * 0.05));
      // Pulled tight, and the plus struck in (sewn.ts `TIGHT`): the thread's twang, the blow on the board, and the chord's top.
      d.burst({ at: 0.76, dur: 0.07, type: "bandpass", freq: 1500, to: 5200, q: 1.6, attack: 0.05, peak: 0.4 });
      d.modal(0.83, [{ f: 196, decay: 0.09, amp: 0.7 }, { f: 311, decay: 0.05, amp: 0.4 }]);
      glass(d, 0.83, hz("D6"), 1.2, 0.5);
      glass(d, 0.85, hz("A5"), 1.1, 0.28);
    }),
  ),
  "card.gone": fx("effects", 1300, -7, 1, (s) => {
    s.burst({ at: 0, dur: 0.95, type: "bandpass", freq: 380, to: 1500, q: 0.7, attack: 0.12, peak: 1.1 });
    embers(s, 0.03, 1.1, 46, 0.75);
    warmth(s, 0.1, hz("D4"), 0.1, 1.0, 0.25);
  }),

  // Something lifted off its place: its small weight, and the air under it.
  "take.up": fx("ui", 260, -7, 3, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 620, to: 1700, q: 0.8, attack: 0.09, peak: 0.55 });
    s.modal(0.004, [{ f: s.vary(890, 0.04), decay: 0.045, amp: 0.4 }, { f: 2180, decay: 0.028, amp: 0.2 }]);
  }),
  // One button into the purse, on those that lie there.
  "gold.one": fx("effects", 130, -10, 5, (s) => {
    const f = s.vary(850, 0.06);
    button(s, 0, f, 1);
    button(s, s.vary(0.034, 0.25), f * 0.82, 0.4);
  }),
  // One falls on the water: a small round drop, and the button knocks as it turns over.
  "gold.lands": fx("effects", 260, -12, 4, (s) => {
    const f = s.vary(410, 0.1);
    s.tone({ type: "sine", freq: f, to: f * 2.1, at: 0.012, dur: 0.075, attack: 0.004, peak: 0.8 });
    s.burst({ at: 0, dur: 0.12, type: "bandpass", freq: 1500, to: 620, q: 0.8, attack: 0.002, peak: 0.4 });
    button(s, 0.004, s.vary(700, 0.06), 0.35);
  }),
  // A little of Pip's health back where it is kept: warm, and hardly struck.
  "heart.one": fx("effects", 260, -13, 3, (s) => {
    s.tone({ type: "sine", freq: s.vary(294, 0.02), to: 330, at: 0, dur: 0.2, attack: 0.012, peak: 0.7 });
    s.tone({ type: "triangle", freq: 588, at: 0.01, dur: 0.12, attack: 0.01, peak: 0.16 });
  }),
  "gold.in": fx("effects", 520, -11, 3, (s) => {
    const n = 4 + Math.floor(s.rng() * 2);
    for (let i = 0; i < n; i++) button(s, i * s.vary(0.066, 0.25), s.rng() < 0.5 ? 760 : 940, 1 - i * 0.1);
  }),
  "gold.out": fx("effects", 420, -12, 2, (s) => {
    for (let i = 0; i < 3; i++) button(s, i * s.vary(0.075, 0.15), 780 - i * 90, 0.95);
    s.burst({ at: 0.2, dur: 0.08, type: "lowpass", freq: 420, q: 0.7, attack: 0.003, peak: 0.5 });
  }),
  // Something found is hung on the string of lights: its hook over the rope, the rope taking it, and it is lit.
  relic: fx("effects", 2300, -5, 2, (s) =>
    room(s, 1.8, 2600, -7, (d) => {
      d.modal(0, [{ f: 1240, decay: 0.05, amp: 0.55 }, { f: 2910, decay: 0.03, amp: 0.3 }, { f: 4350, decay: 0.014, amp: 0.18 }]);
      d.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2600, q: 0.8, attack: 0.0006, peak: 0.5 });
      creak(d, 0.03, 0.2, 128, 0.22);
      [["D5", 0.05, 0.5], ["A5", 0.2, 0.42], ["E5", 0.37, 0.34]].forEach(([n, at, peak]) => glass(d, at as number, hz(n as string), 1.5, peak as number));
      bell(d, 0.05, hz("D4"), 1.8, 0.2, 4);
      warmth(d, 0.03, hz("D3"), 0.2, 1.7, 0.4);
    }),
  ),
  // A plan that stays for the fight: a lamp set down that hums.
  habit: fx("effects", 1400, -8, 2, (s) =>
    room(s, 1.2, 1800, -8, (d) => {
      thud(d, 0, 130, 0.12, 0.4);
      warmth(d, 0.02, hz("A3"), 0.12, 1.2, 0.5, 5);
      warmth(d, 0.06, hz("E4"), 0.2, 1.1, 0.3, 4.3);
      glass(d, 0.06, hz("A5"), 0.6, 0.16);
    }),
  ),

  page: fx("ui", 460, 0, 3, (s) => {
    paper(s, 0, 0.3, 700, 1500, 0.9);
    paper(s, 0.12, 0.2, 1500, 800, 0.6);
    s.burst({ at: 0.27, dur: 0.05, type: "lowpass", freq: 420, q: 0.7, attack: 0.003, peak: 0.55 });
  }),
  // Up to the chart: two strokes of his wings, and the wind over the sea grows wide.
  lift: fx("ui", 900, -3, 3, (s) => {
    for (let i = 0; i < 2; i++) { const at = i * s.between(0.13, 0.16); s.burst({ at, dur: 0.12, type: "lowpass", freq: 330 + 60 * i, to: 150, q: 0.7, attack: 0.02, peak: 0.95 - 0.2 * i }); paper(s, at + 0.02, 0.09, 900, 500, 0.3); }
    s.burst({ at: 0.08, dur: 0.78, type: "bandpass", freq: 360, to: 1250, q: 0.6, attack: 0.3, peak: 0.5 });
  }),
  // A new day on the chart: an oar put in.
  oar: fx("effects", 900, -10, 2, (s) => {
    creak(s, 0, 0.32, 92, 0.35);
    slosh(s, 0.2, 0.6, 900, 340, 0.7, 5);
  }),
  // Pip sets out for the next stop: the oar bites, the boat runs on; and gets there: her side against a post, and the small bell on it.
  "sail.out": fx("effects", 780, -7, 3, (s) => {
    creak(s, 0, 0.18, s.vary(112, 0.06), 0.3);
    slosh(s, 0.05, 0.3, 520, 1050, 0.8, 3);
    s.burst({ at: 0.16, dur: 0.56, type: "bandpass", freq: 760, to: 430, q: 0.7, attack: 0.16, peak: 0.6 });
    for (let i = 0; i < 4; i++) bubble(s, 0.24 + i * s.between(0.07, 0.12), s.between(420, 900), 0.1);
  }),
  "sail.there": fx("effects", 1100, -7, 3, (s) =>
    room(s, 0.9, 2200, -11, (d) => {
      thud(d, 0, 104, 0.12, 0.5);
      d.modal(0, [{ f: d.vary(248, 0.03), decay: 0.07, amp: 0.6 }, { f: 590, decay: 0.04, amp: 0.3 }]);
      slosh(d, 0.02, 0.3, 900, 380, 0.35, 2);
      bell(d, 0.045, hz("A5"), 0.75, 0.24, 2);
    }),
  ),

  // A fight: the water parts. A hard one, and a keeper, from further down.
  "fight.hard": fx("effects", 2400, -4, 1, (s) =>
    room(s, 1.8, 1000, -7, (d) => {
      thud(d, 0, 78, 0.8, 0.8);
      slosh(d, 0, 1.3, 420, 1000, 1.3, 9);
      warmth(d, 0.05, hz("D2"), 0.3, 2.1, 0.5);
      warmth(d, 0.05, hz("D3"), 0.3, 2.0, 0.4);
      warmth(d, 0.4, hz("Eb3"), 0.4, 1.6, 0.3);
      warmth(d, 0.4, hz("A4"), 0.4, 1.5, 0.22);
    }),
  ),
  // The end of an act and the way on: a horn over open water.
  act: fx("effects", 3600, -3, 1, (s) =>
    room(s, 2.8, 1800, -5, (d) => {
      const horn = (f: number, at: number, dur: number, peak: number) => {
        const lp = d.filter("lowpass", 560, 0.8);
        for (const cents of [-7, 6]) d.osc("sawtooth", f * 2 ** (cents / 1200), at, dur).connect(lp);
        d.chain(lp, d.swell(at, 0.16, dur * 0.5, dur * 0.38, peak));
      };
      horn(hz("A2"), 0, 1.0, 0.4);
      horn(hz("D3"), 1.05, 2.0, 0.45);
      slosh(d, 0.4, 2.2, 800, 260, 0.2, 6);
    }),
  ),
} satisfies Record<string, AudioSound>;
