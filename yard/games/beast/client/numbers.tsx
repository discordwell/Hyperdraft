// The numbers of a fight over whom they fall on (2026-12-23): as large as the blow, and there long enough to be read. A
// scare of 3 and a shout of 20 were the same small figure, gone after 400 ms. The shell says when one lands and how much
// (packages/shell/src/stage/fx/numbers.ts); this says how large it is, where it stands, and draws it.

import type { FigureId, Rect } from "../../../packages/shell/src/game.ts";
import type { NumberDrawn, NumberLook, NumberOf, NumberSaid } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { placeIn } from "../../../packages/shell/src/stage/fx/fx.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { HERO } from "./shape.tsx";

/** How large a blow's number is written by what it takes, px where he stands `HIS` tall; as a share of his height anywhere else. */
const SIZES = [[1, 32], [5, 36], [10, 48], [20, 72], [30, 92], [80, 124]] as const;
const HIS = 300;
/** What Block or a rest gives is no blow: never larger than this. No number is smaller than `LEAST`, on a phone neither. */
const GAINED = 34, LEAST = 20;
/** It slams on, stands, and goes, ms at Normal: 800 of it to read (asked for so, 2026-12-23). */
const MS = { slams: 90, stands: 800, goes: 130 } as const;

/** How large the number of `n` is written where he stands `his` tall. */
export function numberPx(of: NumberOf, n: number, his: number): number {
  const i = SIZES.findIndex(([at]) => n <= at);
  const [[a, p], [b, q]] = i < 0 ? [SIZES.at(-1)!, SIZES.at(-1)!] : i === 0 ? [SIZES[0], SIZES[0]] : [SIZES[i - 1]!, SIZES[i]!];
  const px = a === b ? p : p + ((q - p) * (n - a)) / (b - a);
  return Math.max(LEAST, (of === "guard" || of === "heal" ? Math.min(GAINED, px) : px) * (his / HIS));
}

/** On a thing a blow and what comes back are its Fright, on him his health. */
const isFright = (who: FigureId, of: NumberOf): boolean => who !== HERO && (of === "hit" || of === "heal");
/**
 * As asked, 2026-12-23: what flies off a frightened thing is the Fright it got, "+5", and only he loses health with a
 * minus. A white "-5" rose over a pair that went up from 0/8. A thing that calms down has its pair go down, so it is "-4".
 */
const signed = (who: FigureId, of: NumberOf, n: number): string => (of === "blocked" || of === (isFright(who, of) ? "heal" : "hit") ? `-${n}` : `+${n}`);
const shielded = (of: NumberOf): boolean => of === "blocked" || of === "guard";
/** How wide a number is for each px it is written large: its signs as the display face sets them, Block's shield before them. */
const wideOf = (of: NumberOf, n: number): number => 0.56 * `+${n}`.length + (shielded(of) ? 0.95 : 0) + 0.1;
/** The box a number of this size stands in. */
export const boxOf = (of: NumberOf, n: number, px: number): { readonly w: number; readonly h: number } => ({ w: px * wideOf(of, n), h: px * 0.9 });

// ---- where it stands ----------------------------------------------------------------------------------------------

/** What no number covers: a plate and, on a phone, the signs over it, the cage's own, a stored cell and what it pays, a sign over a head as it is drawn (a finger's room round it is free), a card held up and the hand's. */
const KEEPS = '[data-plate-of], [data-line-chips], [data-region="cage"], [data-cell-drawn], [data-cell-left=""], [data-cell-pays], [data-intent-of] .display, [data-peek], [data-card-uid], [data-sunk]';
const GAP = 5, OVER = 3, STEP = 6;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + OVER && b.y < a.y + a.h + OVER;

/**
 * What is got back is written no wider than the plate it stands over, so those of a whole row stand in a row. Regression
 * (filmed, 2026-12-23): on a phone five plates stand 48 px apart, a "+63" was 60 wide, and the third was put up among the stamps.
 */
export const inItsRow = (of: NumberOf, n: number, px: number, plate: number | undefined): number =>
  plate === undefined || of === "hit" || of === "blocked" ? px : Math.min(px, Math.max(LEAST, (plate - GAP - 1) / wideOf(of, n)));

/** The free place for a number nearest to `at`, its middle, above it sooner than under it; over the wound itself with none in reach. */
export function freeAt(size: { readonly w: number; readonly h: number }, at: { readonly x: number; readonly y: number }, room: Rect, taken: readonly Rect[]): Rect {
  const put = (dx: number, dy: number): Rect => ({ x: Math.max(room.x, Math.min(room.x + room.w - size.w, at.x - size.w / 2 + dx)), y: Math.max(room.y, Math.min(room.y + room.h - size.h, at.y - size.h / 2 + dy)), ...size });
  const reach = Math.max(120, 1.6 * size.w);
  let best: Rect | null = null, least = Infinity;
  const out = Math.ceil(reach / STEP);
  for (let j = -2 * out; j <= out / 2; j++)
    for (let i = -out; i <= out; i++) {
      const [dx, dy] = [i * STEP, j * STEP];
      const far = Math.hypot(1.3 * dx, dy > 0 ? 2 * dy : dy);
      if (far >= least) continue;
      const r = put(dx, dy);
      if (!taken.some((t) => meets(r, t))) [best, least] = [r, far];
    }
  return best ?? put(0, 0);
}

const seen = (what: string): readonly Rect[] => [...document.querySelectorAll(what)].flatMap((el) => placeIn(el) ?? []).filter((r) => r.w > 0 && r.h > 0);

/**
 * Where a figure's numbers are born: over its chest, or its plate's edge for one in the cage. `said.at` is where the shell
 * puts its stamp (fight.tsx `NumbersOf`), which stands clear of the number. Regression (filmed, 2026-12-23): Cornered came
 * down on the "+63" of its own burst, and neither was read.
 */
const landsOn = (who: string): Rect | undefined => seen(`[data-lands-on="${who}"]`)[0] ?? seen(`[data-plate-of="${who}"]`)[0];

function place(said: NumberSaid, taken: readonly Rect[]): Rect | null {
  if (said.n <= 0) return null;
  const on = landsOn(said.who), plate = seen(`[data-plate-of="${said.who}"]`)[0], at = on === undefined ? said.at : { x: on.x + on.w / 2, y: on.y };
  const his = seen(`[data-figure-tip="${HERO}"]`)[0]?.h ?? HIS;
  const px = inItsRow(said.of, said.n, numberPx(said.of, said.n, his), plate?.w);
  const page = seen('[data-region="app"]')[0] ?? { x: 0, y: 0, w: 1440, h: 900 };
  return freeAt(boxOf(said.of, said.n, px), { x: at.x, y: at.y - 0.35 * px }, { x: 6, y: 6, w: page.w - 12, h: page.h - 12 }, [...seen(KEEPS), ...taken]);
}

// ---- its picture --------------------------------------------------------------------------------------------------

/** White in the one ink line as everything of his show is written; a thing's Fright is its strip's pink; what Block took stands behind its shield in the pool's blue, and what comes back is green. */
function Draw(props: NumberDrawn) {
  const px = props.h / 0.9;
  const on = Math.min(1, props.age / MS.slams), out = Math.min(1, Math.max(0, props.left / MS.goes));
  const line = Math.max(2, px * 0.09);
  const ink = isFright(props.who, props.of) ? "var(--hp-fright)" : props.of === "hit" ? "var(--paper, #FAFAF2)" : props.of === "heal" ? "#BFF0CF" : "#C9F4FB";
  return (
    <span
      className="display"
      style={{
        // Over a card on its way to a pile, which on a phone goes up past the plates (2026-12-23).
        position: "absolute", inset: 0, zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: px * 0.08, fontSize: px, lineHeight: 0.9, fontWeight: 700, whiteSpace: "nowrap", color: ink,
        WebkitTextStroke: `${line}px var(--ink)`, paintOrder: "stroke fill", filter: `drop-shadow(0 ${px * 0.05}px 0 var(--ink))`,
        ...(props.still ? {} : { opacity: out, transform: `translateY(${-(1 - out) * px * 0.3}px) scale(${1 + 0.8 * (1 - on) * (1 - on)})` }),
      }}
    >
      {shielded(props.of) && <Glyph name="block" size={Math.round(px * 0.8)} />}
      {signed(props.who, props.of, props.n)}
    </span>
  );
}

export const numbers: NumberLook = { stands: MS.slams + MS.stands + MS.goes, place, Draw };
