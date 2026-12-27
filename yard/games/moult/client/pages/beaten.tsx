// The last page of a run that was won: she stands on the ground of the last fight, and behind her on the same ground is Loy, as
// that fight left him: on his back where she struck him down, or on his way out to the right, as he went in the fight and goes
// in the scene after it, with her looking after him.

import type { CSSProperties } from "react";
import type { At } from "./acts.ts";
import type { Room, Stands } from "./figures.tsx";

/** He is painted walking (stage/leaves.ts `foe/loy/walks`), this large. Turned on his back his front leg would stand in the air: it is a piece of its own under the rest of him, laid down beside the other. */
const W = 220, H = 477, HIP: At = [118, 268], LEG_TURNS = -40, TURNS = 102;
const LEG: readonly At[] = [[0, 477], [0, 440], [40, 360], [60, 322], [73.5, 306], [75, 292], [80, 278], [83, 262], [133, 262], [133, 278], [116, 311], [112, 330], [112, 400], [75, 477]];
const REST: readonly At[] = [[0, 0], [220, 0], [220, 477], [150, 477], [120, 400], [112, 330], [116, 311], [133, 277.5], [125, 277.5], [110, 276.5], [96, 275], [86, 276], [81, 277], [75, 292], [73.5, 306], [0, 325]];
/** Lying, how far he goes from the middle of his picture to the left, to the right and down, of his height. */
const LIES = { left: 0.551, right: 0.497, down: 0.169 } as const;
/** How far he lies under her, and how far behind her, of her height. */
const UNDER = 0.08, BEHIND = 0.02;

const cut = (of: readonly At[]): string => `polygon(${of.map(([x, y]) => `${(100 * x) / W}% ${(100 * y) / H}%`).join()})`;
const PIECES: readonly CSSProperties[] = [
  { clipPath: cut(LEG), transformOrigin: `${(100 * HIP[0]) / W}% ${(100 * HIP[1]) / H}%`, transform: `rotate(${LEG_TURNS}deg)` },
  { clipPath: cut(REST) },
];

export function Beaten(props: { readonly her: Stands | undefined; readonly loy: Stands | undefined; /** She struck him down; else he goes. */ readonly lies: boolean; readonly room: Room }) {
  const { her, loy, lies, room } = props, tall = loy?.tall ?? 0, wide = her === undefined ? 0 : her.tall * her.wide;
  // She is as large on either page: as he takes the room beside her where he lies.
  const one = Math.min(room.h / Math.max(her?.tall ?? 0, tall), room.w / (wide + (LIES.left + LIES.right) * tall - (loy === undefined ? 0 : UNDER))), high = tall * one;
  const his: CSSProperties = { position: "absolute", height: high, width: (high * W) / H, bottom: BEHIND * one };
  return (
    <div className="m-standing" aria-hidden="true" style={{ width: room.w, height: room.h }}>
      <div style={{ position: "relative", width: room.w, height: room.h }}>
        {loy !== undefined && (lies ? (
          <span className="m-figure" data-of="loy-lies" style={{ ...his, left: LIES.left * high - (high * W) / H / 2, bottom: BEHIND * one + LIES.down * high - high / 2, transform: `rotate(${TURNS}deg)` }}>
            {PIECES.map((piece, i) => <img key={i} src={loy.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, ...piece }} />)}
          </span>
        ) : <span className="m-figure" data-of="loy-goes" style={{ ...his, right: 0, transform: "scaleX(-1)" }}><img src={loy.url} alt="" draggable={false} /></span>)}
        {her !== undefined && <span className="m-figure" data-of="her" style={{ position: "absolute", height: her.tall * one, bottom: 0, ...(loy === undefined || lies ? { right: 0 } : { left: 0 }) }}><img src={her.url} alt="" draggable={false} /></span>}
      </div>
    </div>
  );
}
