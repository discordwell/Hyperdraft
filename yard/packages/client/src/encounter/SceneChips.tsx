// The Scene's chips (rule 49; ui-v2 D1), in place of the Scene plaque's words
// (audit 5.3 C2; the owner, 2026-12-04, BRIEF 5.4: "there are way too many
// words"): what the room does this enemy turn as chips, the cold water or the
// fire and the number that lands, the drain's arrival dashed with 0 when it
// would do nothing (rule 155). They stand on the hazard, where the room acts
// (`scene.at`: the cellar's drain, Pier Nine's cold water, Tar Street's fire),
// above whoever stands there, beside an enemy's chips rather than over them
// with a tail down to the hazard; a room that acts nowhere in particular keeps them
// in the lane between Augie's reach and the enemies' row (behind him when his
// spot leaves no room there). A wave's tell stands at its way in
// (TellChip.tsx). The Scene's name and its sentence are each chip's tooltip
// and the row's accessible name. Once settled its move is the plan's
// (plan.ts): none when a staged spend closes the case first.

import type { Mark } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { standAt } from "../shared/layout/stand.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { ScreenPlan } from "./plan.ts";
import { plannedIntent, sceneActor } from "./plan.ts";

/** About a room chip row's width at u = 1 (a glyph and a number), what it keeps clear of under it. */
const ROW_W = 96;
/** The gap a room's chips keep over what stands under them, and beside an enemy's column. */
const GAP = 6;
/** About an enemy's chip row's half width at u = 1: the column a room's chips never stand in. */
const COLUMN_HALF = 48;
/** The smallest share of its width a room's row is drawn at to fit a stretch beside a column (ChipRow's own floor is 0.6). */
const FIT = 0.62;

/** Where the room's chips stand, and the hazard's spot their tail runs down to when they stand off it. */
export type RoomSlot = ChipSlot & { readonly spot: { readonly x: number; readonly y: number } };

/**
 * Where the room's chips stand for a hazard at `at`: their foot on its spot in the picture, centred over it, raised
 * above any head that stands under them, and kept under the run bar and clear of the case band. Never in an enemy's
 * chip column: screen look 2, defect 7 (2026-12-04): the cellar's third rat stands on the drain, and the drain's door,
 * rat face and 1 stood over its bite 2, so the column read as two moves of that rat. Where an enemy's chips stand over
 * the hazard, the room's step aside to the nearest clear place and their tail runs down to the hazard (SceneChips).
 */
export function roomSlot(m: EncounterModel, at: Mark): RoomSlot {
  const l = m.layout;
  const u = l.u;
  const half = (ROW_W * u) / 2;
  const spot = standAt(l.picture, at);
  const columns = l.chips.flatMap((c) => (c === undefined ? [] : [{ from: c.over - COLUMN_HALF * u, to: c.over + COLUMN_HALF * u, foot: c.foot }])).sort((a, b) => a.from - b.from);
  // The free stretches along the chips' line, between the columns and the screen's edges.
  const gaps: { from: number; to: number }[] = [];
  let edge = 4;
  for (const c of columns) {
    if (c.from - GAP * u > edge) gaps.push({ from: edge, to: c.from - GAP * u });
    edge = Math.max(edge, c.to + GAP * u);
  }
  gaps.push({ from: edge, to: l.backdrop.w - 4 });
  const near = (g: { from: number; to: number }) => Math.abs(spot.x - Math.max(g.from, Math.min(g.to, spot.x)));
  // Over the hazard when no column stands there; else the nearest stretch the row fits in (drawn smaller to fit,
  // ChipRow) within a column's reach; else, in a row too crowded for that, over the chips' line astride the two columns
  // nearest the hazard, its middle in the gap between them, so it is neither's: a stretch at the row's far end would run
  // its tail across every enemy (six rats in skin A at 1440).
  const reach = 2 * COLUMN_HALF * u + half + GAP * u;
  const gap = gaps.filter((g) => g.to - g.from >= FIT * ROW_W * u && near(g) <= reach).sort((a, b) => near(a) - near(b))[0];
  const free = gap !== undefined && near(gap) === 0 && spot.x - half >= gap.from && spot.x + half <= gap.to;
  const between = columns.slice(1).map((c, i) => (columns[i]!.to + c.from) / 2).sort((a, b) => Math.abs(a - spot.x) - Math.abs(b - spot.x))[0];
  const astride = gap === undefined && between !== undefined;
  const span = free || (gap === undefined && !astride) ? { from: Math.max(4, spot.x - 2 * half), to: Math.min(l.backdrop.w - 4, spot.x + 2 * half) } : astride ? { from: Math.max(4, between! - half), to: Math.min(l.backdrop.w - 4, between! + half) } : gap!;
  const room = Math.min(half, (span.to - span.from) / 2);
  const x = astride ? between! : Math.max(span.from + room, Math.min(span.to - room, spot.x));
  const under = (a: number, w: number) => a < x + half && a + w > x - half;
  let foot = spot.y;
  l.enemySlots.forEach((sl, i) => {
    if (!under(sl.x, sl.w)) return;
    const chips = l.chips[i];
    const inColumn = chips !== undefined && chips.over + COLUMN_HALF * u > x - half && chips.over - COLUMN_HALF * u < x + half;
    foot = Math.min(foot, l.floor - (l.enemyDrawn[i] ?? 0) - GAP * u, inColumn ? chips.foot - CHIP_H * u - GAP * u : Infinity);
  });
  // Stepped aside, they stand over the chips' line beside them too, so they never read as one more chip of that row.
  if (!free) for (const c of columns) if (c.from < x + 2 * half && c.to > x - 2 * half) foot = Math.min(foot, c.foot - CHIP_H * u - GAP * u);
  if (under(l.augie.feet.x - l.augie.height * 0.2, l.augie.height * 0.4)) foot = Math.min(foot, l.augie.feet.y - l.augie.height - GAP * u);
  // Never in the band: a hazard high in the picture (Tar Street's fire) stands under it there.
  const top = (under(l.band.x, l.band.w) ? Math.max(l.band.y + l.band.h, l.runBar.y + l.runBar.h) : l.runBar.y + l.runBar.h) + CHIP_H * u + 4;
  foot = Math.max(top, foot);
  return { x: span.from, w: span.to - span.from, foot, over: x, align: "centre", spot };
}

/** The room's chips' tail: from their foot down to the hazard's spot, ending in a ring there, when they stand off it. */
function RoomTail(props: { readonly slot: RoomSlot; readonly u: number }) {
  const { slot, u } = props;
  const from = { x: slot.over, y: slot.foot };
  const to = slot.spot;
  if (Math.hypot(to.x - from.x, to.y - from.y) < 12 * u) return null;
  const line = `M${from.x} ${from.y} L${to.x} ${to.y}`;
  return (
    <svg data-room-tail={`${Math.round(to.x)},${Math.round(to.y)}`} aria-hidden="true" width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", zIndex: 1 }}>
      <path d={line} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 6 * u, strokeLinecap: "round", opacity: 0.7 }} />
      <path d={line} style={{ fill: "none", stroke: "var(--chip-board-rim)", strokeWidth: 2.4 * u, strokeLinecap: "round", strokeDasharray: `${6 * u} ${4 * u}` }} />
      <ellipse cx={to.x} cy={to.y} rx={10 * u} ry={4 * u} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 5 * u, opacity: 0.7 }} />
      <ellipse cx={to.x} cy={to.y} rx={10 * u} ry={4 * u} style={{ fill: "none", stroke: "var(--chip-board-rim)", strokeWidth: 2.4 * u }} />
    </svg>
  );
}

export function SceneChips(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, plan } = props;
  const { enc, layout } = m;
  const intent = plan !== null ? plannedIntent(plan, sceneActor(plan.plan)) : snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  const steps = stepsOf(enc.beats);
  const chips: Chip[] = intent === null ? [] : intentChips(intent, { actor: null, you: m.pv.statuses, meter: enc.meter, stepName: (key) => steps.find((s) => s.key === key)?.name ?? key });
  const said = intent === null ? "" : `${enc.scene.name}: ${intent.text}`;
  const r = layout.scene;
  const room = enc.scene.at !== null ? roomSlot(m, enc.scene.at) : null;
  return (
    <>
      {/* The Scene's room in the lane: no drawing of its own. */}
      <div data-region="scene" aria-hidden="true" style={at(r, { pointerEvents: "none" })} />
      {chips.length > 0 && room !== null && <RoomTail slot={room} u={layout.u} />}
      {chips.length > 0 && (
        <ChipRow
          m={m}
          chips={chips}
          slot={room ?? { x: r.x, w: r.w, foot: r.y + r.h, over: r.x + r.w / 2, align: "centre" }}
          reduced={props.reduced}
          row={{ "aria-label": said, "data-scene-chips": "true", "data-scene-at": enc.scene.at === null ? undefined : "hazard", "data-nothing": intent?.nothing ?? undefined }}
        />
      )}
    </>
  );
}
