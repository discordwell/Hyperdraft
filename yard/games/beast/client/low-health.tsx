// His health running out (2026-12-23), seen and heard, and quietly. Under a third the room loses its colour, further the less
// he has left, and his bar turns with it. Under a quarter he is afraid: his body shows it (skin/hero.ts), one lamp fails and
// hums, he breathes fast, and every few seconds he trembles and his bars rattle with him. None of it is a number, and none
// of it is any other game's sign: no heart is heard and no edge goes red (asked for so, 2026-12-23).

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import type { AudioBed } from "../../../packages/shell/src/game.ts";
import type { Rect } from "../../../packages/shell/src/layout/screens.ts";
import { PALETTE } from "./skin.tsx";
import { SHIVER, fears, shakes, shiverAt } from "./skin/fear.ts";
import { run, useMoves } from "./door.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";

/** How low he is: 0 at a third of his health and above, 1 with his last. */
export const lowness = (hp: number, max: number): number => (hp <= 0 || 3 * hp >= max ? 0 : 1 - (3 * hp) / max);

/** Under a quarter he is afraid as well: his body shows it (skin/hero.ts), and the lamp over him fails (asked for so, 2026-12-23). */
export const isAfraid = (hp: number, max: number): boolean => hp > 0 && 4 * hp < max;

/** Its red: his own pink gone dark, so it is no other sign's colour. */
const RED = `color-mix(in srgb, ${PALETTE.pink} 62%, #300008)`;

/** The room as he stands, its colour going: over the picture and under everything that is read. `bars`: how many are up. */
export function LowRoom(props: { readonly rect: Rect; readonly hp: number; readonly max: number; readonly bars: number }) {
  const { rect: r } = props;
  const low = lowness(props.hp, props.max);
  const afraid = isAfraid(props.hp, props.max);
  const store = useStore();
  const moves = useMoves();
  const bars = useRef(props.bars);
  bars.current = props.bars;
  useEffect(() => {
    fears(afraid);
    return () => fears(false);
  }, [afraid]);
  useEffect(() => {
    if (!afraid || !moves) return;
    // Since when nothing has been played, and which shiver of that quiet is on: a blow stops one where it is.
    let quiet = store.clock.now(), heard = 0;
    const stop = run(store.clock, () => {
      const now = store.clock.now();
      if (store.replayer.progress() !== null) [quiet, heard] = [now, 0];
      const n = Math.floor((now - quiet) / SHIVER.every);
      if (n > heard) {
        heard = n;
        store.send({ kind: "local", msg: { t: "heard", what: "shivers" } });
      }
      shakes(n === 0 ? 0 : shiverAt((now - quiet) % SHIVER.every), bars.current > 0);
      return true;
    });
    return () => {
      stop();
      shakes(0, true);
    };
  }, [store, afraid, moves]);
  return (
    <div
      data-low={low > 0 ? "" : undefined}
      aria-hidden="true"
      style={{
        position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none",
        backdropFilter: low === 0 ? undefined : `saturate(${(0.7 - 0.35 * low).toFixed(2)})`,
      }}
    />
  );
}

/** His plate's bar in the same red. */
export const lowPlate = (hp: number, max: number): CSSProperties => (lowness(hp, max) > 0 ? ({ "--hp-hero": RED } as CSSProperties) : {});

/** The bed of his fear, over the room's own. */
export const FEAR = "fear";

/** His breath, in and out fifteen times in ten seconds, as quick as he is seen to breathe; and the hum of the lamp that fails, which has a whole number of waves in the loop. */
function breathIn(ctx: BaseAudioContext): void {
  const air = ctx.createBuffer(1, ctx.sampleRate * 10, ctx.sampleRate), wave = air.getChannelData(0);
  for (let i = 0, seed = 7; i < wave.length; i++) wave[i] = (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  const [hiss, mouth, level] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain()];
  hiss.buffer = air;
  mouth.type = "bandpass";
  mouth.Q.value = 1.4;
  level.gain.setValueAtTime(0, 0);
  for (let i = 0; i < 15; i++) {
    const at = (i * 10) / 15;
    for (const [from, dur, pitch, loud] of [[0.02, 0.24, 1500, 0.05], [0.32, 0.3, 850, 0.07]] as const) {
      mouth.frequency.setValueAtTime(pitch, at + from);
      level.gain.setValueAtTime(0, at + from);
      level.gain.linearRampToValueAtTime(loud, at + from + dur * 0.4);
      level.gain.linearRampToValueAtTime(0, at + from + dur);
    }
  }
  hiss.connect(mouth).connect(level).connect(ctx.destination);
  hiss.start(0);
  for (const [f, loud] of [[100, 0.012], [200, 0.016], [400, 0.006], [700, 0.003]] as const) {
    const [hum, soft] = [ctx.createOscillator(), ctx.createGain()];
    hum.type = "triangle";
    hum.frequency.value = f;
    soft.gain.value = loud;
    hum.connect(soft).connect(ctx.destination);
    hum.start(0);
  }
}

/** Drawn in the page. */
export const FEAR_BED: AudioBed = { seconds: 10, rate: 24_000, draw: breathIn };
