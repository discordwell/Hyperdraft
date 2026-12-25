// The lamps of the block as the Grey Man has them (2026-12-23, asked for so). `lays`: out for his first blow, on with his palm on
// the Beast's face, and out once more while he is put back. `sunk`: from the start of the turn his Wipe It Clean comes in they
// go out, he stands nearer, and they come up again no further than a dusk with a little light left round him. `out`: it lands
// in the dark, where only his pale hand and the face it is laid on are seen (2026-12-24, asked for so), and they come up as the
// next turn begins, once he is back in his place. The dark lies over the room, the cage
// and everybody there, and under the plates and the signs, so what the player reads stays lit. Where he stands is table.tsx's
// (`hisStep`) and his own moves' (skin/room-acts.ts); his coming in has its own (lamps.tsx). `snaps`, `blinks`: they blink for SCP-173.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { DARK, GREY_MAN, laysDark, snapsDark } from "./all-along.ts";
import { runInStep, useMoves } from "./door.tsx";
import { HERO, type Model, thingFigure } from "./shape.tsx";
import { ease, swell } from "./skin/foe-pose.ts";
import { LAYS, SNAPS, WIPES, wipesOff } from "./skin/room-acts.ts";
import { type FightLayout, type HisLamps, hisLamps, hisStep, overCage, stood } from "./table.tsx";

/** How dark the room is: round him, and everywhere else. */
type Dark = { readonly him: number; readonly room: number };
const LIT: Dark = { him: 0, room: 0 }, OUT: Dark = { him: DARK, room: DARK }, DUSK: Dark = { him: 0.12, room: 0.6 };
const between = (a: Dark, b: Dark, k: number): Dark => ({ him: a.him + (b.him - a.him) * k, room: a.room + (b.room - a.room) * k });

/** How dark it is `ms` after the lamps went from one way of his to another. Pure. */
export function hisDark(from: HisLamps | null, now: HisLamps | null, ms: number): Dark {
  if (now === "lays") return between(LIT, OUT, laysDark(ms) / DARK);
  if (now === "snaps") return between(LIT, OUT, snapsDark(ms) / DARK);
  if (now === "blinks") return ms < SNAPS.blink ? OUT : LIT;
  if (now === "out") return OUT;
  if (now === "sunk") return between(OUT, DUSK, ease(ms, WIPES.out, WIPES.sunk));
  if (from === "out") return between(OUT, LIT, ease(ms, WIPES.back, WIPES.back + WIPES.up));
  return from === "sunk" ? between(DUSK, LIT, ease(ms, 0, WIPES.up)) : LIT;
}
/** How much of the dark is off his hand and the Beast's face `ms` into Wipe It Clean, 0 to 1: a little as it comes, most as it lands, and none again before the lamps are back. Pure. */
export const handLit = (ms: number): number => 0.62 * ease(ms, WIPES.hand, WIPES.on) * (1 - ease(ms, WIPES.off, WIPES.gone)) + 0.3 * swell(ms, WIPES.hit - 60, WIPES.hit, WIPES.off);
/** Where that is: from the Beast's feet toward him, up from them, how far it reaches, and how far it goes off with his face as that is hit, in the Beast's heights. */
const FACE = { right: 0.03, up: 0.72, wide: 0.37, tall: 0.36, after: 0.14 } as const;
/** When each has come to stay as it is, in ms at Normal. */
const ENDS = { lays: LAYS.ends, snaps: SNAPS.ends, blinks: SNAPS.blink, sunk: WIPES.sunk, out: WIPES.gone, null: WIPES.back + WIPES.up } as const;

export function HisLights(props: { readonly m: Pick<Model, "obs" | "shown" | "view" | "told">; readonly l: Pick<FightLayout, "stage" | "stands"> }) {
  const { m, l } = props, { stage } = l;
  const store = useStore(), moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const now = hisLamps(m), uid = stood(m, GREY_MAN);
  const his = uid === null ? undefined : l.stands.get(thingFigure(uid)), hero = l.stands.get(HERO);
  const shade = useRef<HTMLDivElement>(null), was = useRef<HisLamps | null | undefined>(undefined);
  // Where he stood last: he is gone from the room as the door that ends his fight shuts.
  const at = useRef({ x: stage.w / 2, y: stage.h / 2, h: stage.h / 2 });
  if (his !== undefined) at.current = { x: his.feet.x - stage.x - hisStep(m) * his.height, y: his.feet.y - stage.y - 0.5 * his.height, h: his.height };
  useLayoutEffect(() => {
    const from = was.current;
    was.current = now;
    const show = (ms: number): void => {
      const { him, room } = hisDark(from ?? null, now, ms), { x, y, h } = at.current;
      if (shade.current === null) return;
      if (now === "out" && hero !== undefined) {
        const hx = hero.feet.x - stage.x + (FACE.right - FACE.after * wipesOff(ms)) * hero.height, hy = hero.feet.y - stage.y - FACE.up * hero.height;
        const dark = (k: number): string => `rgb(1 4 10 / ${(room * (1 - k * handLit(ms))).toFixed(3)})`;
        shade.current.style.background = `radial-gradient(ellipse ${(FACE.wide * hero.height).toFixed(0)}px ${(FACE.tall * hero.height).toFixed(0)}px at ${hx.toFixed(0)}px ${hy.toFixed(0)}px, ${dark(1)} 30%, ${dark(0.45)} 68%, ${dark(0)})`;
        return;
      }
      shade.current.style.background = room === 0 ? "none" : `radial-gradient(ellipse ${(0.62 * h).toFixed(0)}px ${(0.86 * h).toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgb(1 4 10 / ${him.toFixed(3)}) 35%, rgb(1 4 10 / ${room.toFixed(3)}))`;
    };
    // A page opened in such a turn has them as they stay, and so has one with motion off, where no blow has a dark of its own.
    if (!moves || from === undefined) return show(ENDS[`${now}`]);
    if (from === null && now === null) return show(0);
    return runInStep(store, pace, (ms) => {
      show(ms);
      return ms < ENDS[`${now}`];
    });
  }, [store, moves, now]);
  return <div ref={shade} data-his-lights={now ?? ""} aria-hidden="true" style={{ position: "absolute", left: stage.x, top: stage.y, width: stage.w, height: stage.h, zIndex: overCage(now).dark, pointerEvents: "none" }} />;
}
