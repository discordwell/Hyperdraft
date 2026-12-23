// Her health where she stands, on a page that has no stage (asked.ts): the fight's own plate at her feet, as large as in a
// fight, and she over it where the page does not draw her. On the map both stand where they stand in a fight.

import { useMemo } from "react";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { Plate } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { usePixels } from "../card.tsx";
import { onRestPage, restedWords } from "../bar.tsx";
import { PLATE_INKS } from "../fight.tsx";
import { Cells, cellOf } from "../painted.tsx";
import { moving } from "../plate-moves.tsx";
import { HERO } from "../shape.tsx";
import type { Model } from "../shape.tsx";
import { PLACE, bedsOf } from "../skin/cut.ts";
import { figure } from "../skin/cast.ts";
import { lampPost } from "../skin/land.ts";
import { GROUND, INK } from "../skin.tsx";
import { Raster, cached, noise } from "../skin/voxels.ts";
import { ledge } from "./draw.ts";
import { fightLayout, heroSaid, pageObs } from "../table.tsx";

/** Where she stands in a fight, on this page's box: her feet, how tall she is, and her plate. */
export function hersIn(box: Pick<DesignBox, "size" | "form">): { readonly feet: { readonly x: number; readonly y: number }; readonly height: number; readonly plate: Rect } {
  const f = fightLayout(box, [], 0, 4).figures[0]!;
  return { feet: f.feet, height: f.height, plate: { ...f.plate, h: box.form === "phone" ? f.plate.h : 34 } };
}

/** On a phone's page with a shelf or cards across it: a narrower plate at the height it has in a fight, she over it. */
export function narrowIn(box: Pick<DesignBox, "size">): ReturnType<typeof hersIn> {
  const f = hersIn({ size: box.size, form: "phone" }), plate = { ...f.plate, w: NARROW };
  return { feet: { x: plate.x + NARROW / 2, y: f.feet.y }, height: Math.min(f.height, 104), plate };
}
/** How wide she and her plate are there: the crusher's own width at the stall (phone/pages.tsx `TAKE_OUT_W`). */
export const NARROW = 90;

/** The hollow she stands in on the map, in cells, as a room she has dug: `key` its width and height and the act. */
const hollow = cached(3, (key): Raster => {
  const [w, h, act] = key.split(":").map(Number) as [number, number, number];
  const r = new Raster(w, h), beds = bedsOf(act - 1), floor = 7, g = GROUND[PLACE[act - 1]!];
  const B = 6;
  for (let y = 0; y < h; y += B)
    for (let x = 0; x < w; x += B) {
      const edge = Math.min(x, w - x - B, h - y - B) / B;
      if (edge < 1 && noise(x, y, 17) % 5 < (edge < 0 ? 5 : 3)) continue;
      r.box(x, y, 12, B, B, 1, y > h * 0.62 ? beds[0]! : g.course, "rock", edge < 2 ? -5 : -3, noise(x, y, 3) % 4);
    }
  r.layer();
  for (let x = 0, k = 0; x < w; x += 10, k++) r.box(x, 0, 0, 10, floor - (noise(k, act, 2) % 2), 14, g.course, "rock", 0, k);
  lampPost(r, 8, floor, 8, 1);
  return r;
});

export function Herself(props: { readonly model: Model; readonly feet: { readonly x: number; readonly y: number }; readonly plate: Rect; /** How tall she is drawn, or null where the page has her. */ readonly h: number | null; /** What she stands in or on: a hollow in the act's rock, open over `top`; a rock as deep as `deep`. */ readonly place?: { readonly act: number; readonly top: number } | { readonly act: number; readonly deep: number }; readonly phone: boolean }) {
  const { model, phone, feet, plate, place } = props, o = pageObs(model), px = usePixels();
  const she = useMemo(() => figure("hero", "idle"), []);
  const hp = model.view?.inner.hp ?? o?.inner.run.hp ?? 0, max = o?.inner.run.maxHp ?? 0;
  const tip = useTip(heroSaid(hp, max)), rest = useTip({ title: "Rest", line: restedWords(model.rested) });
  if (o === null) return null;
  const cell = props.h === null ? 1 : cellOf(props.h, px, she.h), c = 3 / px;
  const wide = phone ? 150 : 268, high = place === undefined || !("top" in place) ? 0 : Math.min((props.h ?? 0) * 1.22, feet.y + 14 - place.top);
  const ground: Rect = place === undefined || "top" in place ? { x: feet.x - wide / 2, y: feet.y + 14 - high, w: wide, h: high } : { x: plate.x - 6, y: feet.y - 6, w: plate.w + 12, h: place.deep };
  return (
    <div data-region="herself" style={{ position: "absolute", inset: 0, pointerEvents: "none", ...(place !== undefined && "deep" in place ? {} : { zIndex: 1 }) }}>
      {place !== undefined && (
        <span aria-hidden="true" style={at(ground)}>
          <Cells of={("top" in place ? hollow : ledge)(`${Math.round(ground.w / c)}:${Math.round(ground.h / c)}:${place.act}`)} cell={c} />
        </span>
      )}
      {props.h !== null && (
        <span aria-hidden="true" style={at({ x: feet.x - (she.w * cell) / 2, y: feet.y - she.h * cell, w: she.w * cell, h: she.h * cell })}>
          <Cells of={she} cell={cell} />
        </span>
      )}
      <span {...tip} role="img" aria-label={`Health ${hp} of ${max}`} style={{ ...at(plate), pointerEvents: "auto" }} />
      <Plate plate={moving({ figure: HERO, hp, maxHp: max, block: 0, owner: "hero", statuses: [], intent: null, tip: heroSaid(hp, max).line }, phone ? PHONE.u : 1)} name="Wren" rect={plate} clear emptyRow={false} style={PLATE_INKS} {...(phone ? { u: PHONE.u } : {})} />
      {model.rested > 0 && !onRestPage(model) && (
        <span {...rest} data-rested={String(model.rested)} role="img" aria-label={restedWords(model.rested)} className="display" style={{ position: "absolute", left: plate.x + plate.w + 6, top: plate.y + 6, display: "inline-flex", alignItems: "center", gap: 3, padding: "3px 8px", background: INK.panel, color: INK.health, fontSize: 20, pointerEvents: "auto" }}>
          <Glyph name="health" size={18} />{`+${model.rested}`}
        </span>
      )}
    </div>
  );
}
