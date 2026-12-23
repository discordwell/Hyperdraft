// The first picture of the title breathes (the coordinator, 2026-12-23: "On a slow line the first picture is a still of him
// for 8 s before he breathes"). It stands in the page before the script, so it is CSS on what the page brings: the same
// picture once more over itself, cut out about him with a soft edge, grows from his feet and goes back. The 3D that comes
// over it has him as large as he then is (the shell's cinema/scene.tsx), so nothing jumps.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ART } from "./shape.tsx";

/** How much he grows with a breath, and how long one is, in ms. */
export const BREATH = { by: 0.011, ms: 3600 } as const;
/** Whence he grows, in the picture's heights: under the middle of him, which is so far right of its own (skin/theatre.tsx `TITLE_ACROSS`), at his feet. */
const FEET = { across: 0.389, down: 0.805 } as const;
/** About him, a little outside his edge, on a picture of 2000 by 833 (art/title-hall.ts takes it; seen by eye). */
const ROUND_HIM =
  "M962 300L973 279 995 277 1010 261 1036 261 1050 269 1071 264 1087 284 1097 249 1118 235 1150 262 1175 236 1190 225 1230 211 1266 216 1322 220 1367 245 1397 285 1405 330 1403 370 1392 398 1428 396 1446 420 1480 418 1522 398 1527 350 1552 343 1567 350 1580 334 1604 338 1614 360 1637 360 1642 386 1657 405 1652 432 1602 458 1560 478 1530 494 1502 524 1480 530 1445 518 1398 522 1393 590 1386 614 1408 640 1404 668 1350 682 1270 676 1200 682 1128 668 1113 640 1134 612 1136 560 1132 520 1100 518 1058 518 1018 498 1000 482 1003 440 1008 410 996 385 998 350 974 330Z";
const CUT = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 833"><filter id="f" x="-9%" y="-9%" width="118%" height="118%"><feGaussianBlur stdDeviation="4"/></filter><path filter="url(#f)" d="${ROUND_HIM}"/></svg>`)}")`;
/** Its cut goes by the older name, which every browser knows: one that knew neither would move the whole hall. In a sheet of its own, so that the page before the script, which holds the title once for each state it may be in, has it once. Still for one who asked for less motion, by his system's word or the game's (`moves`; before the script, the shell's node/early.ts). */
export const BREATH_CSS = `@keyframes beast-title-breath { 0%, 8%, 100% { transform: scale(1); } 46%, 54% { transform: scale(${1 + BREATH.by}); } }
.beast-breathes { position: absolute; inset: 0; animation: beast-title-breath ${BREATH.ms}ms ease-in-out infinite; -webkit-mask: ${CUT} 50% 0 / auto 100% no-repeat; }
@media (prefers-reduced-motion: reduce) { .beast-breathes { animation: none; } }`;

/** Lays its sheet in the page, once. */
export function wearBreath(doc: Document): void {
  if (doc.getElementById("beast-breath") !== null) return;
  const el = doc.createElement("style");
  el.id = "beast-breath";
  el.textContent = BREATH_CSS;
  doc.head.appendChild(el);
}

/** Him, breathing, over the title's picture as it lies in a box `w` by `h`. */
export function Breathes(props: { readonly w: number; readonly h: number; readonly moves: boolean }) {
  const { w, h, moves } = props;
  if (!moves) return null;
  return (
    <div data-breathes="" className="beast-breathes" style={{ transformOrigin: `calc(50% + ${Math.round(FEET.across * h)}px) ${FEET.down * 100}%` }}>
      <Art artKey={ART.title} w={w} h={h} fit="cover" />
    </div>
  );
}
