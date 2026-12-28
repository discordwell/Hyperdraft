// A painted cut-out that moves in its joints (the tables: lives.ts, answered.ts): a limb is cut out of the picture along
// `cut` and turns about its pin. While she reads, some of them stir (`lives`), each in its own time; and what she did is
// done to them (`does`), and they stay as that left them. Until the picture is whole there is one sheet of it, and at rest every
// limb lies as it is painted.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePainting } from "../book/Painting.tsx";
import type { At } from "./acts.ts";
import { cutTo, hair, left, pinned } from "./acted.tsx";
import { EDGES } from "./cuts.ts";
import { usePace } from "./goes.tsx";
import { SHAPES } from "./pictures.ts";

/** From one to the next, in `ms`; a length in it is in `u`, the picture's own measure, or in hundredths of it. `over`: there and back for as long as the page is up. */
export type Move = { readonly after?: number; readonly ms: number; readonly ease?: string; readonly over?: true; readonly frames: readonly (string | readonly [at: number, how: string])[] };
/** What is painted so far to the right of here, and so far down; `within`: and it is laid no further than this. */
export type Lent = { readonly from: At; readonly within?: readonly At[] };
export type Limb = {
  /** Along the line where it is joined, and round the rest of it anywhere on clear ground: its own edge is followed by tools/limbs.mjs. */
  readonly cut: readonly At[];
  readonly pin: At;
  /** What is seen where it was, while it is away, where more than the leaf is behind it: a colour, or what is painted elsewhere in the picture. */
  readonly ink?: string | readonly Lent[];
  /** So much of what is painted round it is cut out with it, in pixels of the picture: for one that lies on painted ground and leaves it. */
  readonly margin?: number;
  readonly lives?: Move;
};
export type Limbs = Readonly<Record<string, Limb>>;
export type Moves = Readonly<Partial<Record<string, Move>>>;

const W = 2000;
/** Plays `move` on `el` as if it had begun `since` ms ago; `u`: a unit of the picture in px. */
export function plays(el: HTMLElement | null, move: Move | undefined, u: number, pace: number, since = 0): Animation | null {
  if (el === null || move === undefined || pace === 0) return null;
  const px = (how: string): string => how.replace(/(-?[\d.]+)u\b/g, (_, n: string) => `${Number(n) * u}px`);
  const a = el.animate(move.frames.map((f) => (typeof f === "string" ? { transform: px(f) } : { offset: f[0], transform: px(f[1]) })), {
    delay: (move.after ?? 0) * pace, duration: move.ms * pace, easing: move.ease ?? "ease-in-out", fill: "both", ...(move.over === undefined ? {} : { iterations: Infinity, direction: "alternate" as const }),
  });
  if (since > 0) a.currentTime = since;
  return a;
}
/** The element a move is played on, for as long as it is this move. */
export function useMoved<T extends HTMLElement>(move: Move | undefined, u: number, since = 0): React.RefObject<T | null> {
  const el = useRef<T>(null), pace = usePace();
  useLayoutEffect(() => {
    const a = plays(el.current, move, u, pace, since);
    return () => a?.cancel();
  }, [move, u, pace]);
  return el;
}

/** Where a limb is cut out of `of`. */
const edgeOf = (of: string, id: string, limb: Limb): readonly At[] => {
  const n = EDGES[`${of} ${id}`]?.split(" ").map(Number);
  return n === undefined ? limb.cut : Array.from({ length: n.length / 2 }, (_, i): At => [n[2 * i]!, n[2 * i + 1]!]);
};

function Jointed(props: { readonly url: string; readonly h: number; readonly u: number; readonly limb: Limb; readonly does: Move | undefined; readonly since: number }): ReactNode {
  const { url, h, limb } = props, does = useMoved<HTMLDivElement>(props.does, props.u, props.since), lives = useMoved<HTMLDivElement>(limb.lives, props.u), at = pinned(limb.pin, h);
  return <div ref={does} style={at}><div ref={lives} style={at}><div style={{ clipPath: cutTo(h, limb.cut) }}><img src={url} alt="" draggable={false} decoding="sync" /></div></div></div>;
}

/** The picture `of` at `url`, `w` px wide where its frame is laid by `style`. `since`: how long ago she did it, ms. */
export function Lively(props: { readonly of: string; /** How wide it is for its height, where the painter's table has it not. */ readonly shape?: number; readonly url: string; readonly w: number; readonly limbs: Limbs; readonly does?: Moves | undefined; /** What all of it does. */ readonly whole?: Move | undefined; readonly since?: number; readonly className?: string; readonly style?: CSSProperties }): ReactNode {
  const { of, url, w, limbs } = props, pace = usePace(), h = W / (props.shape ?? SHAPES[of]!), here = usePainting(url, { fit: "fill" }), [come, setCome] = useState(false), all = useMemo(() => Object.entries(limbs).map(([id, l]) => [id, { ...l, cut: edgeOf(of, id, l) }] as const), [of, limbs]), on = useMoved<HTMLDivElement>(props.whole, w / W, props.since);
  const holeOf = (l: Limb): readonly At[] => (l.ink === undefined ? hair(l.cut, w / W) : l.cut);
  useEffect(() => {
    let gone = false;
    const img = new Image();
    img.src = url;
    void img.decode().then(() => { if (!gone) setCome(true); }, () => undefined);
    return () => { gone = true; };
  }, [url]);
  return (
    <div ref={on} className={`m-lively ${props.className ?? ""}`} data-of={of} style={props.style}>
      {!come || pace === 0 || all.length === 0 ? <img ref={here.ref} src={here.src} alt="" draggable={false} onLoad={here.onLoad} onError={here.onError} style={here.style} /> : (
        <>
          {all.map(([id, l]) => l.ink !== undefined && (
            <div key={`ink ${id}`} style={{ clipPath: cutTo(h, hair(l.cut, w / W, true)), ...(typeof l.ink === "string" ? { background: l.ink } : {}) }}>
              {typeof l.ink !== "string" && l.ink.map(({ from: [x, y], within }, i) => <div key={i} style={within === undefined ? {} : { clipPath: cutTo(h, within) }}><img src={url} alt="" draggable={false} style={{ transform: `translate(${(-100 * x) / W}%, ${(-100 * y) / h}%)` }} /></div>)}
            </div>
          ))}
          {/* One cut with a margin has a sheet of its own to be cut out of: where two in one sheet lie over each other by a hair, what lies there is left (the lid under a waiter's hand, 2026-12-24). */}
          {all.reduce<ReactNode>((sheet, [id, l]) => (l.margin === undefined ? sheet : <div key={id} style={{ clipPath: left([holeOf(l)], h) }}>{sheet}</div>), <div style={{ clipPath: left(all.flatMap(([, l]) => (l.margin === undefined ? [holeOf(l)] : [])), h) }}><img src={url} alt="" draggable={false} decoding="sync" /></div>)}
          {all.map(([id, l]) => <Jointed key={id} url={url} h={h} u={w / W} limb={l} does={props.does?.[id]} since={props.since ?? 0} />)}
        </>
      )}
    </div>
  );
}

/* A figure that moves as a whole is what its limbs are laid out in. */
export const LIVELY_CSS = ":where(.m-lively) { position: absolute; width: 100%; height: 100%; } .m-lively div, .m-lively img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; }";
