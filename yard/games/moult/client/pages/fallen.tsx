// The last page of a run that was lost: she lies along the foot of the picture, in front, and whoever struck her down
// stands behind and over her, whole and the largest there, with those who fought beside it behind it again. One whose own last
// blow it was lies there behind her feet.

import type { Room, Stands } from "./figures.tsx";
import { sheetsOf } from "./figures.tsx";
import type { Drawn } from "./run.tsx";

/** How much of the width she takes, lying; how high up her the feet of whoever stands behind her are, and whoever lies there. */
const LIES = { wide: 0.97, over: 0.74, dead: 0.04 } as const;
/** How large one that lies there is, of the picture's height: that of the row it would lie in (run.tsx `lying`). */
const DEAD = 0.72;

type Put = { readonly of: Stands; /** Its middle, px from the left, and its feet, from the foot of the picture. */ readonly x: number; readonly bottom: number; readonly high: number };
/** Where each of them stands, from the back: `first` at the right, before all the others, its feet at `line`; they further up behind it, their heads to the left clear of one another. */
export function putBehind(room: Room, line: number, [first, ...rest]: readonly Stands[]): readonly Put[] {
  if (first === undefined) return [];
  const h = room.h - line, broad = rest.length === 0 ? 1 : first.wide >= 1 ? 0.76 : 0.52;
  const high = Math.min(rest.length === 0 ? h : 0.8 * h, (broad * room.w) / first.wide), bottom = line + (first.wide >= 1 ? 0.66 : 0.12) * high;
  // One that is narrow leaves them the room beside it.
  const span = first.wide >= 1 ? room.w : room.w - 0.85 * high * first.wide;
  // As large as they are beside it, and none of them as large as it is.
  const others = rest.map((of) => ({ of, high: Math.min((of.tall / first.tall) * high, high * Math.sqrt((0.55 * first.wide) / of.wide), room.h - bottom, (0.6 * room.w) / of.wide) }));
  return [
    ...others.map((o, i): Put => { const half = (o.high * o.of.wide) / 2; return { ...o, bottom, x: half + (rest.length === 1 ? 0 : i / (rest.length - 1)) * (span - 2 * half) }; }),
    { of: first, x: rest.length === 0 ? room.w / 2 : room.w - (high * first.wide) / 2, bottom: line, high },
  ];
}

export function Fallen(props: { readonly her: Stands | undefined; readonly foes: readonly Stands[]; /** Whoever fell with her, as it lies in a row so high. */ readonly dead?: ((row: number) => Drawn) | undefined; readonly room: Room }) {
  const { her, foes, room } = props, dead = props.dead?.(DEAD * room.h), lies = her === undefined ? 0 : Math.min((LIES.wide * room.w) / her.wide, 0.4 * room.h);
  const put = (p: Put, key: string) => <span key={key} className="m-figure" data-of={key === "her" ? key : undefined} style={{ position: "absolute", left: p.x, bottom: p.bottom, height: p.high, translate: "-50% 0" }}>{sheetsOf(p.of).map((url, i) => <img key={url} src={url} alt="" draggable={false} style={i === 0 ? undefined : { position: "absolute", inset: 0 }} />)}</span>;
  return (
    <div className="m-standing m-fallen" aria-hidden="true" style={{ width: room.w, height: room.h }}>
      {putBehind(room, LIES.over * lies, foes).map((p, i) => put(p, `${i}`))}
      {dead?.sheets.map((url) => <img key={url} src={url} alt="" draggable={false} style={{ position: "absolute", width: dead.w, height: dead.h, maxWidth: "none", left: room.w - (dead.wide + dead.w) / 2, bottom: LIES.dead * lies + (dead.high - dead.h) / 2, transform: dead.bend }} />)}
      {her !== undefined && put({ of: her, x: room.w / 2, bottom: 0, high: lies }, "her")}
    </div>
  );
}
