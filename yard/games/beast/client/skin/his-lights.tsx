import { useLayoutEffect, useRef } from "react";
import type { StageProps, StageScene } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { DARK, laysDark } from "../all-along.ts";
import { run } from "../door.tsx";
import { ease } from "./foe-pose.ts";
import { LAYS, WIPES } from "./room-acts.ts";
import type { CagedScene } from "./theatre.tsx";

// The lamps of the block as the Grey Man has them (2026-12-23, asked for so). `lays`: out for his first blow, on with his palm on
// the Beast's face, and out once more while he is put back. `sunk`: from the start of the turn his Wipe It Clean comes in they
// go out, he stands nearer, and they come up again no further than a dusk with a little light left round him. `out`: it lands
// in the dark, and they come up as the next turn begins, once he is back in his place. The dark lies over the room and
// everybody in it, and under the signs, so what the player reads stays lit. Where he stands is table.tsx's (`hisStep`) and
// his own moves' (room-acts.ts); his coming in has its own (../lamps.tsx).
export type HisLamps = "lays" | "sunk" | "out";

/** How dark the room is: round him, and everywhere else. */
type Dark = { readonly him: number; readonly room: number };
const LIT: Dark = { him: 0, room: 0 }, OUT: Dark = { him: DARK, room: DARK }, DUSK: Dark = { him: 0.12, room: 0.66 };
const between = (a: Dark, b: Dark, k: number): Dark => ({ him: a.him + (b.him - a.him) * k, room: a.room + (b.room - a.room) * k });

/** How dark it is `ms` after the lamps went from one way of his to another, and when that is over. Pure. */
export function hisDark(from: HisLamps | null, now: HisLamps | null, ms: number): Dark {
  if (now === "lays") return between(LIT, OUT, laysDark(ms) / DARK);
  if (now === "out") return OUT;
  if (now === "sunk") return between(OUT, DUSK, ease(ms, WIPES.out, WIPES.sunk));
  if (from === "out") return between(OUT, LIT, ease(ms, WIPES.back, WIPES.back + WIPES.up));
  return from === "sunk" ? between(DUSK, LIT, ease(ms, 0, WIPES.up)) : LIT;
}
const ENDS = { lays: LAYS.ends, sunk: WIPES.sunk, out: 0, null: WIPES.back + WIPES.up } as const;

const feetOf = (scene: Pick<StageScene, "figures">) => scene.figures.find((f) => f.art.startsWith("enemy/beast_grey"));

export function HisLights(props: Pick<StageProps, "scene" | "clock" | "motion" | "replay">) {
  const { scene, clock } = props;
  const off = levelOf(props.motion()) === "off", now = (scene as CagedScene).his ?? null;
  const shade = useRef<HTMLDivElement>(null), was = useRef<HisLamps | null | undefined>(undefined);
  const him = feetOf(scene);
  // Where he stood last: he is gone from the room as the door that ends his fight shuts.
  const at = useRef({ x: scene.rect.w / 2, y: scene.rect.h / 2, h: scene.rect.h / 2 });
  if (him !== undefined) at.current = { x: him.feet.x, y: him.feet.y - 0.5 * him.height, h: him.height };
  useLayoutEffect(() => {
    const from = was.current;
    was.current = now;
    const show = (ms: number): void => {
      const { him: near, room } = hisDark(from ?? null, now, ms), { x, y, h } = at.current;
      if (shade.current === null) return;
      shade.current.style.background = room === 0 ? "none" : `radial-gradient(ellipse ${(0.62 * h).toFixed(0)}px ${(0.86 * h).toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgb(1 4 10 / ${near.toFixed(3)}) 35%, rgb(1 4 10 / ${room.toFixed(3)}))`;
    };
    // A page opened in such a turn has them as they stay, and so has one with motion off, where no blow has a dark of its own.
    if (off || from === undefined) return show(now === "lays" ? LAYS.ends : ENDS[`${now}`]);
    if (from === null && now === null) return show(0);
    const p = props.replay.progress(), pace = p === null ? 1 : Math.max(0.05, p.factor / (p.rate ?? 1));
    return run(clock, (on) => {
      show(on / pace);
      return on / pace < ENDS[`${now}`];
    });
  }, [now, off, clock]);
  return <div ref={shade} data-his-lights={now ?? ""} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
