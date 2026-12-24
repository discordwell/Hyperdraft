// The Doorman at the end of every map of the run (2026-12-24, asked for so): small, before an open door, and in the door
// what he brings this time: whom he walked past, the thing on its seven chains, or the burning man (content/act3/ways.ts).
// A deck is built towards it, so it is there from the first map on, in the lower right corner of every one, and says
// nothing until it is pointed at. Its place is `placeOnLine`'s on the desk's map page and `placeOnPlan`'s everywhere else.
// Where the plan stands (the desk's map drawer) its end is at the top, and so is he.

import type { ReactNode } from "react";
import type { Game } from "../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { WAYS } from "../content/act3/ways.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import type { GateWay } from "../mechanics/types.ts";
import { BOSSES_LATER, gameAt } from "./acts.ts";
import { look } from "./art.tsx";
import { bagOf } from "./bag.tsx";
import { lastActOf, lastCaseOf } from "./behind.ts";
import { corners, underCorners } from "./corners.ts";
import { layerOf } from "./grid.tsx";
import type { PlanGeometry } from "./plan-lies.ts";
import { sheetOf } from "./plan-lies.ts";
import type { BeastObs, Model } from "./shape.tsx";
import { PALETTE } from "./skin/palette.ts";
import { stills } from "./skin/site.tsx";
import { pageObs } from "./table.tsx";
import { foePage } from "./wiki.tsx";

/** How large he is drawn: on the desk's map page, and at most in the corner of a plan. */
const DESK: Size = { w: 130, h: 110 }, CORNER: Size = { w: 118, h: 104 };
const AIR = 4;

/** On the desk's map page: his feet on the far end of the run's line, in the box of the page under the corners. */
export function placeOnLine(size: Size): Rect {
  const { route } = corners(size), page = underCorners(size);
  return { x: route.x + route.w - DESK.w - page.x, y: route.y - DESK.h - page.y, ...DESK };
}

/** In the lower right corner of the plan as `geometry` lays it (plan-lies.ts): under its last two rooms, which stand in the middle; in the upper left one, beside them, where the plan stands. */
export function placeOnPlan(map: MapFacts, geometry: PlanGeometry, g: Game): Rect | null {
  const { paper, rooms, stands } = sheetOf(map, geometry, g);
  const last = lastRooms(map).flatMap((s) => rooms.get(s.id)?.box ?? []);
  if (last.length === 0) return null;
  const under = Math.max(...last.map((r) => r.y + r.h)), beside = Math.min(...last.map((r) => r.x));
  const [x, right] = stands ? [AIR, beside - 2 * AIR] : [beside, paper.w - AIR], [y, foot] = stands ? [AIR, under] : [under + AIR, paper.h - AIR];
  const scale = Math.min(1, (right - x) / CORNER.w, (foot - y) / CORNER.h), w = Math.round(CORNER.w * scale), h = Math.round(CORNER.h * scale);
  if (stands) return { x: paper.x + x, y: paper.y + y, w, h };
  return { x: paper.x + right - w, y: paper.y + foot - h, w, h };
}

/** The last two rooms of an act's plan: each alone in its row, in the middle (the rest room and the boss's). */
export function lastRooms(map: MapFacts): readonly MapStopFacts[] {
  const top = Math.max(...map.stops.map((s) => s.row ?? 0));
  return map.stops.filter((s) => (s.row ?? 0) >= top - 1);
}

/** How the Doorman comes at this run's last fight, or null in a game where he does not. */
export function wayOf(o: BeastObs): GateWay | null {
  const g = gameAt(o), last = lastCaseOf(g, o, lastActOf(g));
  return last === undefined ? null : (caseDataOf(g, last.id).gate?.comes ?? null);
}

/** What he says of himself when pointed at. */
export function comesTip(o: BeastObs, way: GateWay): { readonly title: string; readonly line: string } {
  const bag = bagOf(o);
  return { title: "Your last fight: the Doorman", line: `${WAYS[way].says}${bag === null ? "" : ` He lets ${bag.free} cards in free, and each one over makes every hit of his 1 harder.`}` };
}

// ---- what stands in his door --------------------------------------------------------------------------------------------

/** The door's opening, in the picture's own 130 by 110. */
const DOOR = { x: 8, y: 8, w: 78, h: 98 } as const;
const eyes = (x: number, y: number, r: number, apart: number, fill: string): ReactNode => (
  <>
    <circle cx={x - apart / 2} cy={y} r={r} fill={fill} />
    <circle cx={x + apart / 2} cy={y} r={r} fill={fill} />
  </>
);

/** A chain from the frame to what it holds, link by link. */
function Chain(props: { readonly from: readonly [number, number]; readonly to: readonly [number, number] }) {
  const [[x1, y1], [x2, y2]] = [props.from, props.to];
  const line = { x1, y1, x2, y2, strokeLinecap: "round" as const };
  return (
    <>
      <line {...line} stroke={PALETTE.ink} strokeWidth={6} />
      <line {...line} stroke={PALETTE.steel} strokeWidth={3.6} strokeDasharray="4.5 4.6" />
      <line {...line} stroke={PALETTE.steel} strokeWidth={1.4} />
    </>
  );
}

const BEHIND: Readonly<Record<GateWay, { readonly light: string; readonly drawn: ReactNode }>> = {
  // Whom he walked past, dark against the light they come out of: a tall one, a wide one, one with ears.
  queue: {
    light: PALETTE.lemon,
    drawn: (
      <g fill={PALETTE.ink}>
        <path d="M14 108V58Q14 32 25 32Q36 32 36 58V108Z" />
        <path d="M30 108V78Q30 58 48 58Q66 58 66 78V108Z" />
        <path d="M58 108V62L61 44L68 54H76L82 44L86 62V108Z" />
        {eyes(25, 46, 2.4, 9, PALETTE.paper)}
        {eyes(48, 72, 2.8, 13, PALETTE.paper)}
        {eyes(71, 64, 2.4, 9, PALETTE.paper)}
      </g>
    ),
  },
  chains: {
    light: PALETTE.dusk,
    drawn: (
      <>
        <path d="M8 108V72Q14 34 47 32Q80 34 86 72V108Z" fill={PALETTE.night} stroke={PALETTE.ink} strokeWidth={2} />
        {eyes(47, 62, 6.5, 26, PALETTE.lemon)}
        {eyes(47, 62, 2.6, 26, PALETTE.ink)}
        {([[8, 20, 30, 44], [30, 8, 38, 40], [47, 8, 47, 36], [64, 8, 56, 40], [86, 20, 64, 44], [8, 62, 26, 80], [86, 62, 68, 80]] as const).map(([a, b, c, d]) => (
          <Chain key={`${a} ${b}`} from={[a, b]} to={[c, d]} />
        ))}
      </>
    ),
  },
  fire: {
    light: PALETTE.greaseRed,
    drawn: (
      <>
        <path d="M8 108V66Q16 72 18 52Q26 60 28 36Q38 46 44 18Q54 40 60 32Q64 54 72 46Q74 66 86 60V108Z" fill="#F58A2E" />
        <path d="M18 108V84Q26 86 28 68Q36 72 42 46Q52 62 56 56Q60 74 68 70Q70 86 78 84V108Z" fill={PALETTE.lemon} />
        <path d="M36 108V92L28 74L33 72L40 82V68A7.5 7.5 0 1 1 53 68V82L61 70L66 73L57 92V108H50V96H44V108Z" fill={PALETTE.ink} />
      </>
    ),
  },
};

/** The picture itself, at any size: the door and what is in it, and he before it, as the last fight draws him. */
export function DoormanComes(props: { readonly way: GateWay; readonly w: number; readonly h: number }) {
  const still = useStill(stills, look.figureArt(BOSSES_LATER.enemies.doorman));
  const { light, drawn } = BEHIND[props.way], d = DOOR, id = `comes-${props.way}`;
  return (
    <span aria-hidden="true" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <svg width={props.w} height={props.h} viewBox="0 0 130 110" style={{ position: "absolute", inset: 0 }}>
        <clipPath id={id}>
          <rect x={d.x} y={d.y} width={d.w} height={d.h} />
        </clipPath>
        <rect x={d.x} y={d.y} width={d.w} height={d.h} fill={light} />
        <g clipPath={`url(#${id})`}>{drawn}</g>
        <path d={`M${d.x} ${d.y + d.h}V${d.y}H${d.x + d.w}V${d.y + d.h}`} fill="none" stroke={PALETTE.ink} strokeWidth={9} />
        <path d={`M${d.x} ${d.y + d.h}V${d.y}H${d.x + d.w}V${d.y + d.h}`} fill="none" stroke={PALETTE.steel} strokeWidth={5} />
      </svg>
      {typeof still === "object" && <img alt="" draggable={false} src={still.url} style={{ position: "absolute", right: 0, bottom: 0, width: "50%", height: "94%", objectFit: "contain", objectPosition: "50% 100%", filter: `drop-shadow(0 0 1px ${PALETTE.paper}) drop-shadow(0 0 1px ${PALETTE.paper})` }} />}
    </span>
  );
}

/** Him on a map, at `at`; nothing in a game where he does not stand at the end. */
export function HowHeComes(props: { readonly o: BeastObs; readonly at: Rect | null }) {
  const way = wayOf(props.o);
  const tip = useTip(way === null ? { title: "", line: "" } : comesTip(props.o, way), { focusable: false, page: foePage(BOSSES_LATER.enemies.doorman) });
  if (way === null || props.at === null) return null;
  const { x, y, w, h } = props.at;
  return (
    <div {...tip} role="img" aria-label={`${comesTip(props.o, way).title}. ${WAYS[way].says}`} data-region="how-he-comes" data-comes={way} style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <DoormanComes way={way} w={w} h={h} />
    </div>
  );
}

/** Him over the run's plan, where `at` puts him, on a page that has the model (the desk's run page and its map). */
export function AtTheEnd(props: { readonly model: Model; readonly at: (map: MapFacts, o: BeastObs) => Rect | null }) {
  const { map } = layerOf(props.model), o = pageObs(props.model);
  return map === undefined || o === null ? null : <HowHeComes o={o} at={props.at(map, o)} />;
}
