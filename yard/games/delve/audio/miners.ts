// The King's miners under a fight (2026-12-23, as asked: "Under a fight the King's miners hammer, far and soft, few
// strokes; nearer in a hard fight. After the last blow they stop"). A loop of its own beside the act's music, drawn in
// the page, so that it goes with whatever ends the fight's music (client/skin/quiet.ts). A boss has none: his own track is drums.

import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";

export type MinersId = "miners.far" | "miners.near";
/** The loop, seconds: no part of it falls in step with a track of the acts' (55.03, 52.78, 173.72). What rings past its end lies over its beginning for `tail`. */
export const MINERS = { seconds: 41, tail: 2, rate: 24000 } as const;

/** One man's turn at the rock: when his first stroke falls, how many, how far apart (s), what the rock gives under him (Hz), and where he is, left to right. */
type Turn = { readonly at: number; readonly strokes: number; readonly apart: number; readonly rock: number; readonly side: number };
const LEFT = { rock: 610, side: -0.45, apart: 0.86 }, RIGHT = { rock: 740, side: 0.4, apart: 0.74 };
/** What each distance lets through: how loud, how bright (Hz), how much of it is the rock's answer, and whose turns are heard. */
const HOW: Readonly<Record<MinersId, { readonly peak: number; readonly cut: number; readonly echo: number; readonly turns: readonly Turn[] }>> = {
  "miners.far": { peak: 0.3, cut: 1700, echo: 0.5, turns: [{ ...LEFT, at: 3, strokes: 3 }, { ...RIGHT, at: 16.5, strokes: 2 }, { ...LEFT, at: 27, strokes: 4 }] },
  "miners.near": { peak: 0.48, cut: 3000, echo: 0.36, turns: [{ ...LEFT, at: 2, strokes: 4 }, { ...RIGHT, at: 10.4, strokes: 3 }, { ...LEFT, at: 19, strokes: 3 }, { ...RIGHT, at: 21.9, strokes: 2 }, { ...LEFT, at: 31.5, strokes: 5 }] },
};
/** The galleries give a stroke back: after so long (s), each time softer and duller. */
const ANSWERS = [0.13, 0.27, 0.46] as const;

/** When every stroke of the loop falls, s. */
export const strokesOf = (id: MinersId): readonly number[] => HOW[id].turns.flatMap((t) => Array.from({ length: t.strokes }, (_, n) => t.at + n * t.apart));

/** One stroke of iron on stone at `at`, through so much rock that `cut` Hz is the most of it that comes, and what the galleries give back of it. */
export function strike(s: Synth, at: number, o: { readonly rock: number; readonly side: number; readonly loud: number; readonly cut: number; readonly echo: number }): void {
  const blow = (when: number, side: number, loud: number, bright: number) => {
    const wall = s.filter("lowpass", bright, 0.6), more = s.filter("lowpass", bright * 1.4, 0.6), from = s.ctx.createStereoPanner();
    from.pan.value = side;
    wall.connect(more).connect(from).connect(s.out);
    for (const [times, decay, amp] of [[1, 0.17, 0.9], [2.31, 0.1, 0.5], [3.9, 0.3, 0.16]] as const) s.osc("sine", o.rock * times, when, decay).connect(s.env(when, 0.0015, decay, amp * loud)).connect(wall);
    s.noise(when, 0.05).connect(s.env(when, 0.001, 0.03, 0.7 * loud)).connect(wall);
  };
  blow(at, o.side, o.loud, o.cut);
  ANSWERS.forEach((late, i) => blow(at + s.vary(late, 0.08), -o.side * (i + 1) * 0.5, o.loud * o.echo ** (i + 1), o.cut * 0.7 ** (i + 1)));
}

export function drawMiners(ctx: BaseAudioContext, id: MinersId): void {
  const s = new Synth(ctx, hashString(id)), { peak, cut, echo, turns } = HOW[id];
  for (const t of turns)
    for (let n = 0; n < t.strokes; n++) strike(s, t.at + n * t.apart + s.between(-0.035, 0.035), { rock: s.vary(t.rock, 0.03), side: t.side, loud: peak * s.between(0.8, 1), cut, echo });
}
