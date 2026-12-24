// The number of a blow where it is read (2026-12-23): over the head of who was hit, and for Daisy over her cab's roof.
// It was small and white on the busiest part of the picture, a dog's belly or the engine's red wheels, and on a phone it
// covered what the foe meant to do. The shell says when one lands and how much (packages/shell/src/stage/fx/numbers.ts);
// this says how large it is, where it stands, and draws it. It never covers what a foe means to do, a plate, a card or the
// train's wheels: where it would, it stands beside them.

import type { FigureId, Rect } from "../../../packages/shell/src/game.ts";
import type { NumberDrawn, NumberLook, NumberOf, NumberSaid } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { ease, placeIn } from "../../../packages/shell/src/stage/fx/fx.ts";
import type { Size } from "./blow.ts";
import { TEARS_MS, sizeOf } from "./blow.ts";
import { glyphs } from "./glyphs.tsx";
import type { TrainLayout } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { DRAW, INK } from "./skin.tsx";

/** How large a blow's number is written by the blow's size (blow.ts), px in a window `HIGH` high; 2026-12-23, as asked. */
const PX: Readonly<Record<Size, number>> = { 0: 34, 1: 44, 2: 60, 3: 84 };
const HIGH = 934;
/** No smaller than this share of that in any window, a phone's too. */
const LEAST = 0.6;
/** It is there with the contact, jumps up by `up` px in `jumps`, stands, and is gone at `gone`, ms at Normal (2026-12-23, as asked). */
export const NUMBER_MS = { jumps: 90, goes: 90, gone: 700 } as const;
const UP = 18;

/** How large a number is written in a window `high` px high. What Block takes or a rest gives is no blow: the smallest. */
export const numberPx = (of: NumberOf, n: number, high: number): number => PX[of === "hit" ? sizeOf(n) : 0] * Math.max(LEAST, Math.min(1, high / HIGH));

const signed = (of: NumberOf, n: number): string => (of === "hit" || of === "blocked" ? `-${n}` : `+${n}`);
const shielded = (of: NumberOf): boolean => of === "blocked" || of === "guard";
/** The room its signs take, as shares of its size: a digit's width, the shield before it, its edge round it, its height. */
const WIDE = { sign: 0.62, shield: 0.8, edge: 0.24, high: 0.94 } as const;
const roomOf = (of: NumberOf, n: number, px: number): { readonly w: number; readonly h: number } => ({ w: px * (WIDE.sign * signed(of, n).length + (shielded(of) ? WIDE.shield : 0) + WIDE.edge), h: px * WIDE.high });

// ---- where it stands ----------------------------------------------------------------------------------------------

const OVER = "data-over";
/** Daisy's cab on her engine: from and to, as shares of its length, and its roof, down from its top. */
const CAB = { left: 0.51, right: 0.745, roof: 0.16 } as const;

/** Every figure's body as a number stands over it: its top is its head, a cab's roof or the small card over a carriage. */
export function bodiesOf(l: Pick<TrainLayout, "engine" | "cars" | "foes" | "caboose">): readonly { readonly who: FigureId; readonly body: Rect; readonly rides: boolean }[] {
  const e = l.engine.box;
  return [
    { who: FIG.hero, body: { x: e.x + CAB.left * e.w, y: e.y + CAB.roof * e.h, w: (CAB.right - CAB.left) * e.w, h: (1 - CAB.roof) * e.h }, rides: true },
    { who: FIG.engine, body: e, rides: true },
    ...l.cars.map((c) => ({ who: FIG.car(c.flatcar), body: c.chip.y < c.box.y ? { ...c.box, y: c.chip.y, h: c.box.y + c.box.h - c.chip.y } : c.box, rides: true })),
    { who: FIG.caboose, body: l.caboose.box, rides: true },
    ...l.foes.map((f) => ({ who: f.id, body: f.box, rides: f.place.at === "aboard" })),
  ];
}

/** A mark of each figure's body, never seen: where its numbers are read. */
export function Bodies(props: { readonly l: TrainLayout }) {
  return (
    <span aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {bodiesOf(props.l).map(({ who, body, rides }) => <span key={who} {...{ [OVER]: who }} data-rides={rides ? "" : undefined} style={{ position: "absolute", left: body.x, top: body.y, width: body.w, height: body.h }} />)}
    </span>
  );
}

const [GAP, STEP] = [5, 6];
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

/**
 * The free place in `room` for a number of `size` nearest over the head of `body`: beside what is in its way sooner than
 * down on the body. Null where there is none in reach.
 */
export function overHead(size: { readonly w: number; readonly h: number }, body: Rect, room: Rect, taken: readonly Rect[]): Rect | null {
  const held = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
  const [x0, y0] = [body.x + body.w / 2 - size.w / 2, body.y - 0.85 * size.h];
  const [across, up] = [body.w / 2 + 2 * size.w + 60, 3 * size.h + 120];
  let best: Rect | null = null, least = Infinity;
  for (let dy = -up; dy <= 0.45 * body.h; dy += STEP) {
    for (let dx = -across; dx <= across; dx += STEP) {
      const far = Math.hypot(dx, dy > 0 ? 1.6 * dy : dy);
      if (far >= least) continue;
      const r = { x: held(x0 + dx, room.x, room.x + room.w - size.w), y: held(y0 + dy, room.y, room.y + room.h - size.h), ...size };
      if (!taken.some((t) => meets(r, t))) [best, least] = [r, far];
    }
  }
  return best;
}

/** Where there is no room for a number at its size it is written smaller, by these shares, before it stands over anything. */
const SMALLER = [1, 0.82, 0.66] as const;

/**
 * Where the number of `n` stands over `body` in a window `high` px high: clear of what it must never cover (`keeps`) and of
 * the numbers there (`taken`), and of the `train` for one beside it, on a small phone sooner over the train than that.
 */
export function standsAt(said: { readonly of: NumberOf; readonly n: number; readonly high: number }, body: Rect, room: Rect, keeps: readonly Rect[], train: readonly Rect[], taken: readonly Rect[]): Rect {
  const px = numberPx(said.of, said.n, said.high);
  for (const over of [train, []])
    for (const share of SMALLER) {
      const at = overHead(roomOf(said.of, said.n, share * px), body, room, [...keeps, ...over, ...taken]);
      if (at !== null) return at;
    }
  const size = roomOf(said.of, said.n, SMALLER[2] * px);
  return overHead(size, body, room, taken) ?? { x: body.x + body.w / 2 - size.w / 2, y: body.y, ...size };
}

/** What no number covers: what a foe means to do, a plate and what hangs under it, a card, the sight, and what is being said. */
const KEEPS = '[data-intent-of], [data-plate-of], [data-status-row], [data-card-uid], [data-sight], [data-peek], [data-region="captions"] > *, [data-region="band"]';
const seen = (what: string): readonly Rect[] => [...document.querySelectorAll(what)].flatMap((el) => placeIn(el) ?? []).filter((r) => r.w > 0 && r.h > 0);

function place(said: NumberSaid, taken: readonly Rect[]): Rect | null {
  if (said.n <= 0) return null;
  const page = seen('[data-region="app"]')[0] ?? { x: 0, y: 0, w: 1728, h: HIGH }, bar = seen('[data-region="run-bar"]')[0]?.h ?? 0;
  const mark = document.querySelector(`[${OVER}="${CSS.escape(said.who)}"]`);
  const body = (mark === null ? null : placeIn(mark)) ?? { x: said.at.x, y: said.at.y, w: 0, h: 0 };
  // One on the ground beside the train has its number under the rail, never on the wheels.
  const train = mark === null || mark.hasAttribute("data-rides") ? [] : seen(`[${OVER}][data-rides]`);
  const room = { x: 6, y: bar + 4, w: page.w - 12, h: page.h - bar - 8 };
  return standsAt({ of: said.of, n: said.n, high: page.h }, body, room, seen(KEEPS), train, taken);
}

// ---- its picture --------------------------------------------------------------------------------------------------

/** The dark edge round its signs, px at a scratch's size and up. */
const EDGE = 4;
/** The face of a number and the side under it: a blow's is white fire over lamplight, what Block holds is the plates' steel, what heals her cream. */
const FACE: Readonly<Record<NumberOf, readonly [face: string, side: string]>> = { hit: [DRAW.white, DRAW.lamp], blocked: [DRAW.white, DRAW.steel], guard: [DRAW.white, DRAW.steel], heal: [DRAW.white, INK.lime] };

function Draw(props: NumberDrawn) {
  const { of, n, w, h, age, left, still } = props;
  const px = h / WIDE.high, [face, side] = FACE[of];
  const out = still ? 1 : Math.min(1, Math.max(0, left / NUMBER_MS.goes));
  const up = still ? 0 : UP * (px / PX[0] > 1 ? 1 : px / PX[0]) * (1 - ease(age / NUMBER_MS.jumps));
  const signs = { x: (w + (shielded(of) ? WIDE.shield * px : 0)) / 2, y: 0.79 * px, textAnchor: "middle", fontSize: px, fontFamily: "var(--font-display)", fontWeight: 800, fontStyle: "italic" } as const;
  const under = 0.06 * px, edge = { stroke: DRAW.line, strokeWidth: 2 * EDGE, strokeLinejoin: "round" } as const;
  const shield = shielded(of) ? <g transform={`translate(${0.1 * px} ${0.13 * px}) scale(${(0.72 * px) / 24})`} dangerouslySetInnerHTML={{ __html: glyphs["guard"]!.svg }} /> : null;
  return (
    <svg width={w} height={h} overflow="visible" style={{ display: "block", opacity: out, transform: `translateY(${up}px) scale(${0.7 + 0.3 * out})` }}>
      <g {...edge} fill={DRAW.line}>
        <text {...signs}>{signed(of, n)}</text>
        <text {...signs} y={signs.y + under}>{signed(of, n)}</text>
      </g>
      {shield !== null && <g fill={DRAW.line} color={DRAW.line} stroke={DRAW.line} strokeWidth={(2 * EDGE * 24) / (0.72 * px)} strokeLinejoin="round">{shield}</g>}
      <text {...signs} y={signs.y + under} fill={side}>{signed(of, n)}</text>
      <text {...signs} fill={face}>{signed(of, n)}</text>
      {shield !== null && <g fill={side} color={side}>{shield}</g>}
    </svg>
  );
}

export const numbers: NumberLook = { stands: NUMBER_MS.gone, then: TEARS_MS, place, Draw };
