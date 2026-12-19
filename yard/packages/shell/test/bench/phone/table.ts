// The bench's fight on the phone form (layout/screens.ts `FORMS.phone`: a box from 712x300 to 932x430, at scale 1 on
// a phone held landscape), laid out for it rather than shrunk: the run bar at PHONE.bar, the stage under it with each
// plate at its figure's feet, and the band at the foot, one card high: the bench's wells, the hand, UNDO and FIRE. A
// game's phone table is its own; this one is the example: every size is read from the box and PHONE (theme/css.ts),
// and the stage and the table read the one layout, so a plate stands under its figure.

import type { DesignBox, Rect, StageScene } from "../../../src/game.ts";
import { PHONE } from "../../../src/theme/css.ts";
import { LIFTS } from "../../../../../harness/scaffold/client/art.tsx";
import type { Model as TModel } from "../../../../../harness/scaffold/client/engine.tsx";
import type { Placed } from "../../../../../harness/scaffold/client/table.tsx";
import { HERO, encounterOf, enemyId, weightOf } from "../../../../../harness/scaffold/client/table.tsx";

/** The plates' unit on the phone (PHONE.u): their text is held to 11 px and their chips' press area to 44 at it. */
export const PLATE_U = PHONE.u;
/** A plate's least height at PLATE_U: its health row; a row of statuses makes it taller, downwards over the band's top. */
const PLATE_H = 34;
/** The room over a figure's head for its intent's chips. */
const INTENT = 30;
const PLATE_W = 180;
/** A hand card's least and most height: 100 at the shortest box (a 73 wide card, rules text still 12 px), 134 at most. */
const CARD_H = { least: 100, most: 134 } as const;
const CARD_RATIO = 96 / 134;
/** The band's right column: UNDO over FIRE. */
export const END_W = 104;

export type PhoneTable = {
  readonly bar: Rect;
  readonly stage: Rect;
  readonly bandTop: number;
  /** A hand card's size, and a well's. */
  readonly card: { readonly w: number; readonly h: number };
  /** Slot `i`'s well in the band; a wide card's (`w` 2) spans its two slots and the gap between. */
  well(i: number, w?: number): Rect;
  /** The hand's room in the band. */
  readonly hand: Rect;
  readonly figures: readonly Placed[];
};

export function phoneTable(box: DesignBox, enemies: readonly number[], slots: number): PhoneTable {
  const { w: W, h: H } = box.size;
  const bar: Rect = { x: 0, y: 0, w: W, h: PHONE.bar };
  const ch = Math.round(Math.min(CARD_H.most, Math.max(CARD_H.least, H * 0.34)));
  const card = { w: Math.round(ch * CARD_RATIO), h: ch };
  const bandTop = H - (card.h + 2 * PHONE.gap);
  const stage: Rect = { x: 0, y: bar.h, w: W, h: bandTop - bar.h };
  const ground = bandTop - PLATE_H - 4;
  const height = Math.max(48, Math.min(170, ground - stage.y - INTENT));
  const well = (i: number, w = 1): Rect => ({ x: PHONE.edge + i * (card.w + 6), y: PHONE.gap, w: w * card.w + (w - 1) * 6, h: card.h });
  const handX = well(slots).x + 6;
  const place = (id: Placed["id"], x: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: ground + 4, w: Math.round(plateW), h: PLATE_H },
    intent: { x, y: ground - height - 4 },
  });
  // The enemies share the stage's right part, side by side, each plate narrowed to fit, whole inside the box.
  const n = Math.max(1, enemies.length);
  const from = W * 0.42;
  const to = W - PHONE.edge;
  const plateW = Math.min(PLATE_W, (to - from - PHONE.gap * (n - 1)) / n);
  const first = from + (to - from - (n * plateW + (n - 1) * PHONE.gap)) / 2 + plateW / 2;
  return {
    bar,
    stage,
    bandTop,
    card,
    well,
    hand: { x: handX, y: PHONE.gap, w: W - handX - END_W - PHONE.edge, h: card.h },
    figures: [place(HERO, Math.max(PLATE_W / 2 + PHONE.edge, W * 0.18), PLATE_W), ...enemies.map((uid, i) => place(enemyId(uid), first + i * (plateW + PHONE.gap), plateW))],
  };
}

/** The stage's scene on the phone: the template's (views.tsx `scene`), stood where the phone table puts each figure. */
export function phoneScene(m: TModel, box: DesignBox, slots: number): StageScene | null {
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const t = phoneTable(box, enemies.map((e) => e.uid), slots);
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - t.stage.x, y: p.y - t.stage.y });
  return {
    rect: t.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: t.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      const art = e === undefined ? "hero" : `enemy/${e.enemy}`;
      return { id: f.id, art, faces: e === undefined ? "right" : "left", feet: local(f.feet), height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, ...(LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] }) };
    }),
    acting: null,
    bandTop: t.bandTop,
  };
}
