// Her health where she stands, on every page of a run that is no fight (2026-12-23, as asked: "the same plate at the same
// place"): the fight's own plate where a fight has it, and she over it unless the page has her already.

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { Plate } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { usePixels } from "../card.tsx";
import { plateInks } from "../fight.tsx";
import { usePace } from "../lively.ts";
import { Cells, cellOf } from "../painted.tsx";
import { feltAt, swungNow } from "../dig-times.ts";
import { COSTS, type Dug, STAYS, atCups, staysAt } from "../place-times.ts";
import { moving } from "../plate-moves.tsx";
import { HERO } from "../shape.tsx";
import type { Model } from "../shape.tsx";
import { PLACE, bedsOf } from "../skin/cut.ts";
import { figure } from "../skin/cast.ts";
import { lampPost } from "../skin/land.ts";
import { GROUND } from "../skin.tsx";
import { Raster, cached, noise } from "../skin/voxels.ts";
import { useWalk } from "../walk.tsx";
import { ledge } from "./draw.ts";
import { StepsIn, StepsOut, useComing } from "./her-steps.tsx";
import { NARROW, PAST, STONE, WALL, phoneRoom } from "./room.ts";
import { fightLayout, heroSaid, pageObs } from "../table.tsx";

type Point = { readonly x: number; readonly y: number };
/** Where she stands and her plate. */
export type Hers = { readonly feet: Point; readonly height: number; readonly plate: Rect };
type Box = Pick<DesignBox, "size" | "form">;

/** Where she stands in a fight, on this page's box: her feet, how tall she is, and her plate. */
export function hersIn(box: Box): Hers {
  const f = fightLayout(box, [], 0, 4).figures[0]!;
  return { feet: f.feet, height: f.height, plate: { ...f.plate, h: box.form === "phone" ? f.plate.h : 34 } };
}

/** On such a page: a narrower plate at the height it has in a fight, she over it. */
export function narrowIn(box: Pick<DesignBox, "size">): Hers {
  const f = hersIn({ size: box.size, form: "phone" }), plate = { ...f.plate, w: NARROW };
  return { feet: { x: plate.x + NARROW / 2, y: f.feet.y }, height: Math.min(f.height, 104), plate };
}

/** On a phone's map, and how far right of the page's left the map begins: as large as in a fight where the map's stops keep a finger's size beside her. */
export function onMap(box: Pick<DesignBox, "size">): { readonly hers: Hers; readonly past: number } {
  const hers = hersIn({ size: box.size, form: "phone" }), past = hers.plate.x + hers.plate.w - 4;
  return phoneRoom(box.size, past).w >= MAP_LEAST ? { hers, past } : { hers: narrowIn(box), past: PAST };
}
/** The least a phone's map and its column are wide with seven stops in a row. */
const MAP_LEAST = 526;

/** What a page has free beside her across it: past her plate, short of the rock at the right edge and its stones. */
export function besideHer(box: Box): { readonly from: number; readonly to: number } {
  const phone = box.form === "phone", { plate } = phone ? narrowIn(box) : hersIn(box);
  return { from: plate.x + plate.w + (phone ? 6 : 20), to: box.size.w - (phone ? STONE.phone.w + 2 : WALL.desk + 10) };
}

/** Where a page has no room beside her for what it holds: her plate alone, in the page's upper left corner. */
export const inCorner = (hers: Hers, y: number): { readonly hers: Hers; readonly plateOnly: true } => ({ hers: { ...hers, plate: { ...hers.plate, y } }, plateOnly: true });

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

/** What she stands in or on: a hollow in the act's rock, open down from `top`, or a rock of the act's `deep` tall; nothing where the page has its own ground at her feet. */
type Ground = { readonly act: number; readonly top: number } | { readonly act: number; readonly deep: number };

/** Whether she is out at the flattened cottage's heap or in the old camp, which draws her there until she goes (place-moves.tsx `Digging`). `past`: the page after stands. Regression (filmed, 2026-12-24): she stood on her rock and dug beside it, two of her at once. */
function useOut(dug: Dug | null, past: boolean): boolean {
  const pace = usePace(), [back, setBack] = useState(past);
  useEffect(() => {
    const id = setTimeout(() => setBack(past), past && dug !== null ? staysAt(dug) * pace : 0);
    return () => clearTimeout(id);
  }, [past]);
  return dug !== null && !atCups(dug) && pace > 0 && !back;
}

/** Her health as she feels it, `after` ms of the page that says so: what the digging costs her goes with the wound over her out there (place-times.ts `COSTS`), and a swing's stones as they strike her (dig-times.ts `feltAt`). */
function useFelt(hp: number, after: number): number {
  const [felt, setFelt] = useState(hp);
  useEffect(() => {
    const id = setTimeout(() => setFelt(hp), after);
    return () => clearTimeout(id);
  }, [hp]);
  return after > 0 ? felt : hp;
}

export function Herself(props: { readonly model: Model; readonly hers: Hers; readonly phone: boolean; readonly place?: Ground | undefined; /** The page draws her, or has nobody stand there. */ readonly plateOnly?: boolean; /** How her figure is drawn there, where the page takes her from her place for a while. */ readonly figure?: CSSProperties }) {
  const { model, phone, place, plateOnly = false } = props, { feet, plate, height } = props.hers, o = pageObs(model), px = usePixels();
  const she = useMemo(() => figure("hero", "idle"), []);
  const dug = model.dug ?? null, swung = swungNow(model), pace = usePace(), out = useOut(dug, o?.event?.chose != null);
  const hp = useFelt(model.view?.inner.hp ?? o?.inner.run.hp ?? 0, (swung !== null ? feltAt(swung) : dug !== null ? COSTS[dug] : 0) * pace), max = o?.inner.run.maxHp ?? 0;
  const [coming, isHere] = useComing(!plateOnly), walks = useWalk(model.walk) !== null;
  if (o === null) return null;
  // Off the map she goes into the rock, and her small one goes on from there with her lamp (hillmap.tsx).
  const goes = walks && place !== undefined && "top" in place;
  const cell = cellOf(height, px, she.h), c = 3 / px;
  const wide = phone ? 150 : 268, high = place === undefined || !("top" in place) ? 0 : Math.min(height * 1.22, feet.y + 14 - place.top);
  const ground: Rect = place === undefined || "top" in place ? { x: feet.x - wide / 2, y: feet.y + 14 - high, w: wide, h: high } : { x: plate.x - 6, y: feet.y - 6, w: plate.w + 12, h: place.deep };
  return (
    <div data-region="herself" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
      {place !== undefined && (
        <span aria-hidden="true" style={at(ground)}>
          <Cells of={("top" in place ? hollow : ledge)(`${Math.round(ground.w / c)}:${Math.round(ground.h / c)}:${place.act}`)} cell={c} />
        </span>
      )}
      {!plateOnly && coming && <StepsIn feet={feet} tall={height} cell={cell} up={place !== undefined && "deep" in place} style={props.figure} over={isHere} />}
      {!plateOnly && !coming && goes && <StepsOut feet={feet} cell={cell} hollow={ground} />}
      {!plateOnly && !coming && !goes && (
        <span aria-hidden="true" data-wren={out ? "out" : ""} style={{ ...at({ x: feet.x - (she.w * cell) / 2, y: feet.y - she.h * cell, w: she.w * cell, h: she.h * cell }), opacity: out ? 0 : 1, transition: `opacity ${(STAYS.goes / 2) * pace}ms ease-out`, ...props.figure }}>
          <Cells of={she} cell={cell} />
        </span>
      )}
      <Plate plate={moving({ figure: HERO, hp, maxHp: max, block: 0, owner: "hero", statuses: [], intent: null, tip: heroSaid(hp, max).line }, phone ? PHONE.u : 1)} name="Wren" rect={plate} clear tall style={{ ...plateInks(phone), pointerEvents: "auto" }} {...(phone ? { u: PHONE.u } : {})} />
    </div>
  );
}
