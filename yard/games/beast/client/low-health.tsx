// His health under a third (2026-12-23): seen and heard, and both quietly. The room goes dark red in from its edges, further
// the less he has left, his bar turns with it, and a heart beats under the floor's bed (`HEART_BED`). None of it moves by
// itself, none of it is a number, and none of it is there above a third.

import type { CSSProperties } from "react";
import type { AudioBed } from "../../../packages/shell/src/game.ts";
import type { Rect } from "../../../packages/shell/src/layout/screens.ts";
import { PALETTE } from "./skin.tsx";

/** How low he is: 0 at a third of his health and above, 1 with his last. */
export const lowness = (hp: number, max: number): number => (hp <= 0 || 3 * hp >= max ? 0 : 1 - (3 * hp) / max);

/** Its red: his own pink gone dark, so it is no other sign's colour. */
const RED = `color-mix(in srgb, ${PALETTE.pink} 62%, #300008)`;

/** The room's edges as he stands, over the picture and under everything that is read. Always there, so that it comes and goes and never jumps. */
export function LowRoom(props: { readonly rect: Rect; readonly hp: number; readonly max: number }) {
  const { rect: r } = props;
  const low = lowness(props.hp, props.max);
  const deep = r.h * 0.42;
  return (
    <div
      data-low={low > 0 ? "" : undefined}
      aria-hidden="true"
      style={{
        position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none", overflow: "hidden",
        boxShadow: `inset 0 0 ${Math.round(deep)}px ${Math.round(deep / 6)}px ${RED}`,
        opacity: low === 0 ? 0 : 0.5 + 0.4 * low, transition: "opacity 600ms ease-out",
      }}
    />
  );
}

/** His plate's bar in the same red. */
export const lowPlate = (hp: number, max: number): CSSProperties => (lowness(hp, max) > 0 ? ({ "--hp-hero": RED } as CSSProperties) : {});

/** The bed of his heart. */
export const HEART = "heart";
/** Ten beats in ten seconds, lub and dub, low and close, with a knock over each that a small speaker plays. Drawn in the page. */
export const HEART_BED: AudioBed = {
  seconds: 10,
  rate: 24_000,
  draw: (ctx) => {
    const beat = (at: number, from: number, to: number, peak: number, type: OscillatorType, dur: number) => {
      const [tone, level] = [ctx.createOscillator(), ctx.createGain()];
      tone.type = type;
      tone.frequency.setValueAtTime(from, at);
      tone.frequency.exponentialRampToValueAtTime(to, at + dur);
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(peak, at + 0.008);
      level.gain.exponentialRampToValueAtTime(0.0005, at + dur);
      tone.connect(level).connect(ctx.destination);
      tone.start(at);
      tone.stop(at + dur + 0.01);
    };
    for (let i = 0; i < 10; i++) {
      for (const [after, loud] of [[0.02, 1], [0.24, 0.7]] as const) {
        beat(i + after, 66, 42, 0.3 * loud, "sine", 0.17);
        beat(i + after, 158, 96, 0.12 * loud, "triangle", 0.1);
      }
    }
  },
};
