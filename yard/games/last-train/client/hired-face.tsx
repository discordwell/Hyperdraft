// Who a hired foe is on the page (hired.ts): its own face in the railway's cap, on the small card of its carriage, and the
// room it takes there, that it says who it is when it is pointed at.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { HIRED } from "../content/keys.ts";
import { ART } from "./shape.tsx";
import type { TrainLayout } from "./shape.tsx";
import { aspectOf, figureSheet, figureUrl, paintedId } from "./art.tsx";
import { CAP_URL, DRAWN, capOf, hiredOn } from "./hired.ts";

/** Its picture at rest: the sheet, what is drawn on it, and where its feet are across it; null for one with no picture. */
function restOf(foe: string) {
  const art = ART.foe(foe);
  const [url, sheet, cap] = [figureUrl(art, "idle"), figureSheet(paintedId(art) ?? "", "idle"), capOf(foe)];
  if (url === null || sheet === null || cap === undefined) return null;
  const [l, t, r, b] = sheet.box;
  return { url, sheet, cap, l, r, b, tall: b - t, feet: cap.feet * sheet.w };
}

/** Where a hired foe stands on the page, on its carriage. */
export function hiredBox(flatcar: number, foe: string, l: TrainLayout, form: "desk" | "phone"): Rect | null {
  const stands = hiredOn([{ flatcar, foe }], l, aspectOf, form)[0];
  if (stands === undefined) return null;
  const rest = restOf(foe);
  const w = stands.height * aspectOf(ART.foe(foe));
  const left = rest === null ? w / 2 : ((rest.feet - rest.l) / rest.tall) * stands.height;
  return { x: stands.feet.x - left, y: stands.feet.y - stands.height, w, h: stands.height };
}

/** What of it the small card shows, in widths of its cap's band: over that band's lower edge, and under it; and how far toward where it looks its middle is, of the card's width. */
const SHOWS = { over: 0.74, under: 1.05, ahead: 0.06 } as const;

/**
 * A hired foe's face, cap on, as the picture of its carriage's small card. Regression (a stranger's look, 2026-12-24): it bore
 * the picture of You're Hired, as the carriage of that card does, and the two could not be told apart. A foe that is not
 * painted has that picture still.
 */
export function HiredFace(props: { readonly foe: string; readonly w: number; readonly h: number; readonly alt: string }) {
  const rest = restOf(props.foe);
  if (rest === null) return <Art artKey={`card/${HIRED}`} w={props.w} h={props.h} fit="cover" alt={props.alt} />;
  const { url, sheet, cap, b, tall, feet } = rest;
  const [middle, edge, band] = [feet + cap.x * tall, b - cap.up * tall, cap.wide * tall];
  const h = (SHOWS.over + SHOWS.under) * band;
  const w = (h * props.w) / props.h;
  const [k, way] = [band / DRAWN.band, cap.right === true ? -1 : 1];
  return (
    <svg role="img" aria-label={props.alt} data-hired-face={props.foe} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox={`${middle - (0.5 + way * SHOWS.ahead) * w} ${edge - SHOWS.over * band} ${w} ${h}`} style={{ display: "block", background: "var(--game-ink-bone)" }}>
      <image href={url} width={sheet.w} height={sheet.h} />
      <image href={CAP_URL} width={DRAWN.long} height={DRAWN.tall} transform={`translate(${middle} ${edge}) scale(${way * k} ${k}) translate(${-DRAWN.at} ${DRAWN.up - DRAWN.tall})`} />
    </svg>
  );
}
