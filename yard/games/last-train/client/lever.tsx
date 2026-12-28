// The lever: the locomotive's regulator, which moves her on. One arm on one quadrant, drawn as one iron casting in the page's
// bottom right corner, the same one in the same place on every page that has it. In a fight it has three notches, End
// turn, Highball and Wide open; where she stands, one face lies over all three and goes on (`WayOn`).
//
// - A notch is a button. A press sends its end of the turn at once, and the arm goes there by itself. It stands where it
//   was pulled while the foes act, and falls home as the turn is the player's again (`pulled`).
// - The arm is pulled by its grip too: it follows the pointer, the page shows the turn of the notch it has come to, and
//   letting go there pulls that notch. Let go before the first, it falls home, so a press on the grip ends no turn. A hand
//   that goes off the lever has lost its hold: the arm falls home, and letting go out there pulls nothing (`handAt`).
// - A notch that can't be paid stands dim with its price, a steel strap bolted across the arm's way before it; its hover
//   says why, a press knocks the arm on the strap, and an arm pulled there stops at the strap, says why, and pulls nothing.
// - No press moves it while the turn plays: the buttons take no pointer then, and a press there lands on the page and
//   hurries the turn on. Once the turn is the player's it takes one, while the arm still falls; the second of two that were
//   to hurry the turn never comes to it (app/App.tsx `Presses`).
// - By finger a tap pulls and a hold only reads: the page shows the notch's turn while the finger stays on it, its words
//   in the bar's place (`onRead`, phone/band.tsx `PhoneNotch`), and lifting it pulls nothing. The tooltip of every other
//   thing held would stand over the carriages and the plates whose numbers the notch changes. The way on changes none, so
//   a hold there opens its tooltip. Regression (a player's look, 2026-12-24): KEEP ROLLING held by a finger said nothing.
// - What the player rests on is told to the page (`onRest`), which shows that notch's turn (ahead.tsx `shownAhead`). A
//   mouse left where it pressed rests on nothing until it moves.
// - The way on takes no press of a row of them that began before what it leaves could be seen (come.ts `inARow`): one who
//   presses on and on where he ended the turn hurries, and leaves nothing.
//
// - A card of the hand pointed at or held that would leave too little energy for a notch dims it as if it were played
//   already, its price with it, and no strap comes (ahead.tsx `shutBy`). It asks nothing, and nothing waits for it. One a
//   finger's tap picked up dims none: no hand is on it, and a tap on the notch pulls it (fight.tsx `lets`).
//
// What a notch says without being pointed at: what its pull gives in all, never less than nothing, in the signs a card in the
// hand has for the same (ahead.tsx `givesInAll`); what it costs; on its rim, who falls by it, in the mark that stands on the foe
// himself; and in Wide open's fire, how many carriages it lights. One that can't be paid says it too, dim. With a card held
// over a place it is said of the turn with the card let go there (ahead.tsx `leverWith`). While the turn plays none of it
// stands there: it was said of a turn that is over.
//
// It is drawn in units round its hub, the arm lying to the left at 0 degrees and lifting as they grow; layout.tsx
// `leverPlace` says where the hub stands and the px a unit takes.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import type { Lever as Notch } from "../mechanics/types.ts";
import type { Given } from "./ahead.tsx";
import { countWords } from "./ahead.tsx";
import type { LastPress } from "./come.ts";
import { GONE, MOVED, comes, hurries, inARow, mouseAt, strays, usePointerMoves } from "./come.ts";
import { glyphs } from "./glyphs.tsx";
import { Heap } from "./coal.tsx";
import type { LeverPlace } from "./layout.tsx";
import { LEVER } from "./layout.tsx";
import { CONTROL, FALLS_HOME_MS, WIDE_STOP_MS } from "./shape.tsx";
import type { Fell } from "./table.tsx";
import { LEVER_HEARD, takesNone } from "./touch.ts";
import { LEVER_GRIP } from "./words.tsx";

/** The notches, in the order the arm meets them. */
const NOTCHES: readonly Notch[] = ["end", "highball", "wide"];

/** Where the arm can be pulled to: a notch, or the one face over them all. */
export type Stop = Notch | "on";

/** What one notch shows and does. */
export type NotchFace = {
  /** The end of the turn it sends; null where it can't be pulled now. */
  readonly key: ActionKey | null;
  /** Its price in energy, and the Cinders it drops. End turn has none. */
  readonly energy: number;
  readonly cinders: number;
  /** Why it can't be pulled, as a player reads it; null where it can, or while the turn plays. */
  readonly why: string | null;
  /** The card pointed at or held would leave too little energy for it: it stands dim as one that can't be paid, and can be pulled. */
  readonly shuts: boolean;
  /** What Runaway Boiler burns Daisy for at the end this notch makes. */
  readonly burns: number;
  /** What the pull gives in all (ahead.tsx `givesInAll`): none on End turn, and while nothing is forecast. */
  readonly gives: readonly Given[];
  /** Who falls by it (table.tsx `fellsOf`). */
  readonly fells: readonly Fell[];
  /** How many carriages it sets alight. */
  readonly lights: number;
  /** Its words when it is pointed at. */
  readonly title: string;
  readonly line: string;
  readonly hotkey: string;
};

/** The way on from where she stands: the one face, its one or two words, and what of the page it leaves (page.ts `data-move-on`). */
export type WayOn = { readonly key: ActionKey | null; readonly words: readonly string[]; readonly title: string; readonly line: string; readonly leaves: string };
const FREE = { energy: 0, cinders: 0, why: null, shuts: false, burns: 0, gives: [], fells: [], lights: 0 } as const;

// ---- the shapes --------------------------------------------------------------------------------------------------------

type XY = readonly [number, number];
const rad = (a: number): number => (a * Math.PI) / 180;
const deg = (x: number): number => (x * 180) / Math.PI;
/** The point `r` from the hub at `a` degrees. */
const pt = (r: number, a: number): XY => [-r * Math.cos(rad(a)), -r * Math.sin(rad(a))];
const num = (n: number): string => String(Math.round(n * 10) / 10);
const xy = ([x, y]: XY): string => `${num(x)} ${num(y)}`;
const arc = (r: number, a: number, b: number): string => `M${xy(pt(r, a))}A${r} ${r} 0 0 1 ${xy(pt(r, b))}`;

/** Where each notch's face ends, and where the arm stands when it is pulled there. */
const ENDS = { end: 36, highball: 61.5, wide: 88 } as const;
export const STOP: Readonly<Record<Stop, number>> = { end: 36, highball: 64, wide: 94, on: 64 };
/** The casting's edge, stepped up at each notch; the faces' outer edges; and their inner one. */
const RIM = { end: 198, highball: 205.5, wide: 213 } as const;
const FACE = { end: 187, highball: 194.5, wide: 202 } as const;
const INNER = 84;

/** A ring sector with its sides `g` in from the radial lines and its corners rounded by `c`. */
function sector(r0: number, r1: number, a0: number, a1: number, g: number, c: number): string {
  const lo = (r: number): number => a0 + deg(Math.asin(g / r));
  const hi = (r: number): number => a1 - deg(Math.asin(g / r));
  const da = (r: number): number => deg(c / r);
  return [
    `M${xy(pt(r0 + c, lo(r0 + c)))}L${xy(pt(r1 - c, lo(r1 - c)))}`,
    `Q${xy(pt(r1, lo(r1)))} ${xy(pt(r1, lo(r1) + da(r1)))}`,
    `A${r1} ${r1} 0 0 1 ${xy(pt(r1, hi(r1) - da(r1)))}`,
    `Q${xy(pt(r1, hi(r1)))} ${xy(pt(r1 - c, hi(r1 - c)))}`,
    `L${xy(pt(r0 + c, hi(r0 + c)))}`,
    `Q${xy(pt(r0, hi(r0)))} ${xy(pt(r0, hi(r0) - da(r0)))}`,
    `A${r0} ${r0} 0 0 0 ${xy(pt(r0, lo(r0) + da(r0)))}`,
    `Q${xy(pt(r0, lo(r0)))} ${xy(pt(r0 + c, lo(r0 + c)))}Z`,
  ].join("");
}

export const FACES: Readonly<Record<Stop, string>> = {
  end: sector(INNER, FACE.end, 4.5, ENDS.end, 2.6, 8),
  highball: sector(INNER, FACE.highball, ENDS.end, ENDS.highball, 2.6, 8),
  wide: sector(INNER, FACE.wide, ENDS.highball, ENDS.wide, 2.6, 8),
  // Its rim goes up the casting's three steps.
  on: "M-91.5 -9.8L-178.2 -16.6Q-186.2 -17.3 -185.3 -25.2A187 187 0 0 1 -157.3 -101.2L-150.9 -122.7A194.5 194.5 0 0 1 -102 -165.6L-86.9 -182.3A202 202 0 0 1 -17.6 -201.2Q-9.6 -201.8 -9.4 -193.8L-5.8 -91.8Q-5.5 -83.8 -13.5 -82.9A84 84 0 0 0 -82.2 -17.1Q-83.5 -9.2 -91.5 -9.8Z",
};
const gloss: Readonly<Record<Stop, string>> = { on: "M-172.5 -52A180.5 180.5 0 0 1 -152.5 -96M-143.6 -120.5A187.5 187.5 0 0 1 -108 -152.5M-84 -175.5A194 194 0 0 1 -30 -191.5", end: arc(FACE.end - 6.5, 18, 30), highball: arc(FACE.highball - 7, ENDS.end + 4, ENDS.end + 11), wide: arc(FACE.wide - 7, ENDS.highball + 4, ENDS.highball + 10) };

/** The casting's edge, `i` in from its outermost line: a cam in three steps, standing on a flat foot. */
function frame(i: number): string {
  const a1 = ENDS.end + 0.4;
  const a2 = ENDS.highball + 0.4;
  const r = { end: RIM.end - i, highball: RIM.highball - i, wide: RIM.wide - i };
  const x = 24 - i;
  const y = 22 - i;
  const c = 10 - i / 2;
  const d = deg(i / 200);
  return `M${-r.end} ${y - c}L${xy(pt(r.end, 1))}A${r.end} ${r.end} 0 0 1 ${xy(pt(r.end, a1 + d))}L${xy(pt(r.highball, a1 + d + 0.5))}A${r.highball} ${r.highball} 0 0 1 ${xy(pt(r.highball, a2 + d))}L${xy(pt(r.wide, a2 + d + 0.5))}A${r.wide} ${r.wide} 0 0 1 ${xy(pt(r.wide, 90))}L${x - c} ${-r.wide}Q${x} ${-r.wide} ${x} ${-r.wide + c}L${x} ${y - c}Q${x} ${y} ${x - c} ${y}L${-r.end + c} ${y}Q${-r.end} ${y} ${-r.end} ${y - c}Z`;
}

/** The steel arc the latch rides, a cut in its outer edge where the arm stands. */
const teeth = ((): string => {
  const r0 = 58;
  const r1 = 76;
  const cut = 6.5;
  const half = 4.6;
  const cuts = [0, STOP.end, STOP.highball, STOP.wide].map((a) => `A${r1} ${r1} 0 0 1 ${xy(pt(r1, a - half))}L${xy(pt(r1 - cut, a - half * 0.7))}L${xy(pt(r1 - cut, a + half * 0.7))}L${xy(pt(r1, a + half))}`);
  return `M${xy(pt(r0, -8))}L${xy(pt(r1, -8))}${cuts.join("")}A${r1} ${r1} 0 0 1 ${xy(pt(r1, 100))}L${xy(pt(r0, 100))}A${r0} ${r0} 0 0 0 ${xy(pt(r0, -8))}Z`;
})();

/** How far the arm must have come for a notch to take it when it is let go: a little way into the notch's face, so that the word under the hand is the notch it goes to. */
const TAKES: Readonly<Record<Notch, number>> = { end: 15, highball: 43, wide: 68 };
/** The furthest a hand brings the arm: short of the last stop, which it goes over to by itself; before a strap, to the strap. */
const REACH = 86;
/** The notch an arm let go at `a` degrees goes to; null where it falls home. */
const notchAt = (a: number): Notch | null => [...NOTCHES].reverse().find((n) => a >= TAKES[n]) ?? null;

/** How far off the rim, in px, a hand still has hold of the grip. */
const LOSES = 70;
/** The furthest round the hub it does, in the arm's degrees. */
const PAST = 135;
/** The strapped notch's first line, for the arm that is stopped by it. */
const strapAt = (before: Exclude<Notch, "end">): number => ENDS[before === "highball" ? "end" : "highball"];

/**
 * What a hand has the arm do at `a` degrees round the hub and `away` px from it: where the arm stands, the notch letting go
 * there pulls, and the notch it can't come to, behind the strap; null where the hand has lost its hold.
 *
 * Regressions (a player's looks, 2026-12-22): the arm kept the hand's bearing however far off it was, so a grip carried
 * out over the fight to be let go there ended the turn, 3 energy and five cards unspent; and an arm pulled to a notch that
 * could not be paid stopped at the strap and, let go, pulled the one before it, two energy and two Cinders for a highball
 * nobody asked for. `one`: a single face lies over the notches, and any of them is it. Pure.
 */
function handAt(a: number, away: number, k: number, strapped: Exclude<Notch, "end"> | null, one = false): { readonly stands: number; readonly notch: Stop | null; readonly barred: Exclude<Notch, "end"> | null } | null {
  if (away > LEVER.press * k + LOSES || a > PAST) return null;
  const stands = Math.max(0, Math.min(strapped === null ? REACH : strapAt(strapped) - 7, a));
  const barred = strapped !== null && a >= TAKES[strapped] ? strapped : null;
  const notch = barred === null ? notchAt(stands) : null;
  return { stands, notch: one && notch !== null ? "on" : notch, barred };
}

type Tongue = readonly [angle: number, half: number, high: number];
/** Tongues of fire on the arc `r`, each hooked downwind at its tip: the train runs left, so its fire streams right. */
const fire = (r: number, tongues: readonly Tongue[], m = 1): string =>
  tongues
    .map(([th, w0, h0]) => {
      const w = w0 * (0.4 + 0.6 * m);
      const h = h0 * m;
      const p = (x: number, y: number): string => xy(pt(r + y, th + deg(x / (r + Math.max(0, y) * 0.45))));
      return `M${p(-w, -9)}C${p(-w * 1.35, h * 0.34)} ${p(-w * 0.15, h * 0.52)} ${p(w * 0.6, h)}C${p(w * 0.48, h * 0.7)} ${p(w * 1.5, h * 0.46)} ${p(w, -9)}Z`;
    })
    .join("");
/** Each fire's outline and its three inks, worked out once. */
const blazeOf = (r: number, tongues: readonly Tongue[]): readonly [line: string, lemon: string, white: string] => [fire(r, tongues), fire(r, tongues, 0.72), fire(r, tongues, 0.4)];
/** The whole rim alight, when it is pulled all the way. */
const BLAZE = [blazeOf(RIM.end - 2, [[9, 8, 17], [30, 9, 20], [19, 11, 32]]), blazeOf(RIM.highball - 2, [[40, 11, 26], [57, 14, 40], [48.5, 14, 50]]), blazeOf(RIM.wide - 2, [[63.5, 14, 40], [92, 14, 50], [71, 20, 66], [82, 22, 88]])];
/** The fire in Wide open's window, and the middle of it, where its number stands. */
const FLAME = "M-31.2 -79C-43.2 -81.6 -46.6 -92.8 -42.3 -102.2C-39.8 -98.8 -38 -97 -35.5 -96.2C-37.2 -105.7 -32.9 -114.3 -23.4 -120.3C-25.1 -111.7 -20.8 -107.4 -17.4 -100.5C-15.7 -103.1 -14.8 -106.5 -14.8 -110C-7.9 -101.4 -8.8 -85 -21.7 -79Z";
const FLAME_AT = { x: -27, y: -84 } as const;
const SPARKS: readonly (readonly [number, number, number])[] = [[-172, -160, 3], [-124, -218, 4], [-206, -104, 2.6], [-66, -268, 3.4], [-150, -196, 2.2], [6, -284, 3]];

/** Points along an arc, for a button's outline. */
const along = (r: number, a: number, b: number): readonly XY[] => Array.from({ length: 9 }, (_, i) => pt(r, a + ((b - a) * i) / 8));
/** What a press on a notch lands on: its face, each past its rim, on a phone further. The arm lies clear under End turn's. */
const ARM_TOP = 4.2;
const hitOf = (notch: Stop, phone: boolean): readonly XY[] => {
  if (notch === "on") return [...along(82, 90, ARM_TOP), ...along(LEVER.left, ARM_TOP, ENDS.end), ...along(phone ? LEVER.press : 206, ENDS.end, ENDS.highball), ...along(LEVER.press, ENDS.highball, 90), [26, -LEVER.press], [26, -78]];
  if (notch === "end") return [...along(82, ENDS.end, ARM_TOP), ...along(LEVER.left, ARM_TOP, ENDS.end)];
  if (notch === "highball") return [...along(82, ENDS.highball, ENDS.end), ...along(phone ? LEVER.press : 206, ENDS.end, ENDS.highball)];
  return [...along(82, 90, ENDS.highball), ...along(LEVER.press, ENDS.highball, 90), [26, -LEVER.press], [26, -78]];
};

/** The arm as it lies home, its hub and the ground under it. */
const ARM: readonly XY[] = [[-LEVER.left, LEVER.foot], ...along(LEVER.left, 0, ARM_TOP), ...along(24, ARM_TOP, 170), [LEVER.right, LEVER.foot]];
/** The casting's own outline. */
const CASTING: readonly XY[] = [[-RIM.end, LEVER.foot], ...along(RIM.end, 0, ENDS.end), ...along(RIM.highball, ENDS.end, ENDS.highball), ...along(RIM.wide, ENDS.highball, 90), [LEVER.right, -RIM.wide], [LEVER.right, LEVER.foot]];

type Hit = { readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly clip: string };
/** A shape's box in units, and its outline as shares of it. */
function hit(ps: readonly XY[]): Hit {
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const w = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  return { box: { x, y, w, h }, clip: `polygon(${ps.map((p) => `${num((100 * (p[0] - x)) / w)}% ${num((100 * (p[1] - y)) / h)}%`).join(", ")})` };
}
const hits = (phone: boolean): Readonly<Record<Stop, Hit>> => Object.fromEntries([...NOTCHES, "on" as const].map((n) => [n, hit(hitOf(n, phone))])) as Record<Stop, Hit>;
const HIT = { desk: hits(false), phone: hits(true), arm: hit(ARM), casting: hit(CASTING) };
/** The box a notch fills on the page. */
export function notchRect(notch: Notch, { hub, k }: LeverPlace): Rect {
  const { x, y, w, h } = HIT.desk[notch].box;
  return { x: hub.x + x * k, y: hub.y + y * k, w: w * k, h: h * k };
}
/** Where a shape stands on the page. */
const over = (h: Hit, { hub, k }: LeverPlace): CSSProperties => ({ position: "absolute", left: hub.x + h.box.x * k, top: hub.y + h.box.y * k, width: h.box.w * k, height: h.box.h * k, clipPath: h.clip });

// ---- how it moves -----------------------------------------------------------------------------------------------------

type Ease = (x: number) => number;
type Move = readonly (readonly [ms: number, angle: number, ease?: Ease | undefined])[];
const out: Ease = (x) => 1 - (1 - x) ** 3;
const inn: Ease = (x) => x * x;
const both: Ease = (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2);
/** How far the arm leans toward the notch rested on; toward one that can't be paid, barely. */
const LEAN: Readonly<Record<Stop, number>> = { end: 1.6, highball: 2.6, wide: 3.4, on: 2.6 };
const LEAN_NOT = 1.2;
const GOES_OVER: Move = [[0, 0], [90, 36, inn], [185, 68.5, out], [220, 62.5, both], [250, STOP.highball, both]];
const PULL: Readonly<Record<Stop, Move>> = {
  end: [[0, 0], [150, 40, both], [200, 34.5, both], [250, STOP.end, both]],
  highball: GOES_OVER,
  on: GOES_OVER,
  // It sticks, gives at Highball, and goes over with a clang.
  wide: [[0, 0], [90, -3, out], [230, 36, inn], [300, 41, out], [420, 61.5, both], [500, 64, out], [WIDE_STOP_MS, 99, inn], [730, 91, out], [790, 95, both], [850, STOP.wide, both]],
};
/** A pull the hand has made already: the arm goes on from where it was let go, and strikes when the pull's sound does. */
const GOES_FROM: Move = [[0, 0], [90, 68.5, out], [160, 62.5, both], [220, STOP.highball, both]];
const PULLED: Readonly<Record<Stop, Move>> = {
  end: [[0, 0], [90, 40, both], [160, 34.5, both], [220, STOP.end, both]],
  highball: GOES_FROM,
  on: GOES_FROM,
  wide: [[0, 0], [200, 82, both], [500, 80, both], [WIDE_STOP_MS, 99, inn], [730, 91, out], [790, 95, both], [850, STOP.wide, both]],
};
/** A press on the grip that pulls nothing: it lifts and drops back. */
const LIFTS: Move = [[0, 0], [110, 11, out], [330, 0, inn], [390, 1.5, out], [440, 0, inn]];
/** When the fire breaks out along the rim, on the way to Wide open. */
const BREAKS_OUT = 640;
/** Home by its own weight, as shares of where it stood. */
const FALL: Move = [[0, 1], [FALLS_HOME_MS, 0, inn], [360, 0.05, out], [420, 0, inn]];
/** A press on a notch behind the strap: up against it, and back. */
const knock = (from: number, strap: number): Move => [[0, from], [90, strap, inn], [140, strap - 7, out], [180, strap - 2, inn], [320, 0, both]];

/** Where a move has the arm at `t`. */
function angleAt(move: Move, t: number): number {
  for (let i = 1; i < move.length; i++) {
    const [t1, b, ease = both] = move[i]!;
    if (t > t1) continue;
    const [t0, a] = move[i - 1]!;
    return a + (b - a) * ease((t - t0) / (t1 - t0));
  }
  return move.at(-1)![1];
}

// ---- its look ---------------------------------------------------------------------------------------------------------

const ink = (name: string): string => `var(--game-ink-${name})`;
const CSS = `
.lever svg{position:absolute;overflow:visible;pointer-events:none}
.lever text{font-family:var(--font-display);font-weight:700;text-anchor:middle;fill:${ink("plum")}}
.lever .rim{fill:${ink("steel")};stroke:${ink("plum")};stroke-width:3;stroke-linejoin:round}
.lever .iron{fill:${ink("slate")};stroke:${ink("plum")};stroke-width:2;stroke-linejoin:round}
.lever .hollow{fill:none;stroke-linecap:round;stroke:${ink("slate-deep")};stroke-width:12}
.lever .hollow-line{fill:none;stroke-linecap:round;stroke:${ink("plum")};stroke-width:17}
.lever .rivet{fill:${ink("steel")};stroke:${ink("plum")};stroke-width:2.2}
.lever .steel{fill:${ink("steel")};stroke:${ink("plum")};stroke-width:2.6;stroke-linejoin:round}
.lever .shine{fill:none;stroke:${ink("white")};stroke-width:2.6;stroke-linecap:round;opacity:.8}
.lever .shine-dot{fill:${ink("white")}}
.lever .groove{fill:none;stroke:${ink("slate")};stroke-width:3.4;stroke-linecap:round;opacity:.65}
.lever .boss{fill:${ink("slate")};stroke:${ink("plum")};stroke-width:2.6}
.lever .slot{stroke:${ink("steel")};stroke-width:2.4;stroke-linecap:round}
.lever .way{fill:none;stroke:${ink("lemon")};stroke-width:6;stroke-linecap:round}
.lever .grip{fill:${ink("raspberry")};stroke:${ink("plum")};stroke-width:3;stroke-linejoin:round}
.lever .grip-shade{fill:${ink("plum")};opacity:.28}
.lever .grip-shine{fill:none;stroke:${ink("white")};stroke-width:4.2;stroke-linecap:round;opacity:.75}
.lever .latch{transition:transform .1s ease-out;transform-origin:-98px -6px}
.lever[data-lit] .latch,.lever[data-pulled] .latch{transform:rotate(-6deg)}
.lever .strap rect{fill:${ink("steel")};stroke:${ink("plum")};stroke-width:2.6}
.lever .strap .bolt{fill:${ink("slate")};stroke:${ink("plum")};stroke-width:2}
.lever .f-line{fill:${ink("brim")};stroke:${ink("plum")};stroke-width:5;stroke-linejoin:round;paint-order:stroke}
.lever .f-lemon{fill:${ink("lemon")}}
.lever .f-white{fill:${ink("white")}}
.lever .blaze{display:none}
.lever[data-burning] .blaze{display:block}
.lever .blaze>g{animation:lever-lick .42s steps(3) infinite alternate}
.lever .blaze>g:nth-child(2){animation-duration:.33s}
.lever .blaze>g:nth-child(3){animation-duration:.5s}
.lever .sparks circle{fill:${ink("lemon")};stroke:${ink("plum")};stroke-width:1.6}
@keyframes lever-lick{from{transform:none}to{transform:rotate(.9deg) scale(1.018)}}
.lever-notch.lever-notch.lever-notch,.lever-notch.lever-notch.lever-notch:hover{position:absolute;min-width:0;min-height:0;padding:0;margin:0;border:none;border-radius:0;background:transparent;box-shadow:none;outline:none;opacity:1;text-transform:none;cursor:pointer}
.lever-notch.lever-notch.lever-notch:disabled{cursor:not-allowed;opacity:1}
.lever .notch{transition:transform .09s ease-out}
.lever .notch .face{fill:${ink("bone")};stroke:${ink("plum")};stroke-width:2.6;transition:fill .12s}
.lever .notch .edge{fill:none;stroke:${ink("plum")};stroke-width:2.6}
.lever .notch .gloss{fill:none;stroke:${ink("white")};stroke-width:5;stroke-linecap:round;opacity:.95}
.lever .notch[data-shuts] .gloss{opacity:0}
.lever :is(.notch :is(text,.gives,.price,.gloss,.hearth path),.fells,.fells rect){transition:fill .12s,color .12s,stroke .12s,opacity .12s}
.lever .notch .price{color:${ink("plum")}}
.lever .gives{color:${ink("plum")}}
.lever .gives[data-n="0"]{opacity:.5}
.lever .notch:is([data-poor],[data-shuts]) .gives{color:${ink("steel")}}
.lever .hearth path{fill:${ink("lemon")};stroke:${ink("plum")};stroke-width:2.4;stroke-linejoin:round}
.lever .notch[data-lit] .hearth path{fill:${ink("white")}}
.lever .notch:is([data-poor],[data-shuts]) .hearth path{fill:${ink("slate")}}
.lever .fells{color:${ink("lemon")}}
.lever .fells rect{fill:${ink("plum-deep")};stroke:currentColor;stroke-width:1.8}
.lever .fells text{fill:currentColor}
.lever .fells[data-poor]{color:${ink("steel")}}
/* At rest: nothing can be pulled yet. */
.lever .notch[data-rests] .face{fill:${ink("slate")}}
.lever .notch[data-rests] text{fill:${ink("steel")}}
.lever .notch[data-rests] .gloss{display:none}
.lever .notch[data-notch=wide] .face{fill:${ink("brim")}}
.lever .tag rect{fill:${ink("plum-deep")};stroke:${ink("bone")};stroke-width:1.6}
.lever .tag{color:${ink("bone")}}
.lever .tag text{fill:currentColor}
.lever .notch[data-lit]{transform:var(--out)}
.lever .notch[data-lit] .face{fill:${ink("white")};stroke:${ink("lemon")};stroke-width:5;paint-order:stroke}
.lever .notch[data-lit][data-notch=wide] .face{fill:${ink("lemon")}}
.lever .notch[data-lit][data-notch=wide] .edge{stroke:none}
.lever .notch:is([data-poor],[data-shuts]) .face{fill:${ink("slate-deep")};stroke:${ink("plum")}}
.lever .notch:is([data-poor],[data-shuts]) text{fill:${ink("steel")}}
.lever .notch:is([data-poor],[data-shuts]) .price{color:${ink("bone")}}
.lever .notch:is([data-poor],[data-shuts]) .price text{fill:${ink("bone")}}
.lever[data-past~=end] .notch[data-notch=end] .face,.lever[data-past~=highball] .notch[data-notch=highball] .face,.lever[data-past~=wide] .notch[data-notch=wide] .face,.lever[data-past~=on] .notch[data-notch=on] .face{fill:${ink("lemon")}}
.lever[data-rest] .notch[data-notch] .face{fill:${ink("slate")};stroke:${ink("plum")}}
.lever[data-rest] :is(.gloss,.gives,.hearth,.fells){display:none}
.lever[data-rest] .notch text,.lever[data-rest] .notch .price text{fill:${ink("steel")}}
.lever[data-rest] .price,.lever[data-rest] .tag{color:${ink("steel")}}
.lever .hurry path{fill:${ink("plum")};stroke:${ink("plum")};stroke-width:5;stroke-linejoin:round;animation:lever-hurry .8s infinite}
.lever .hurry path:nth-child(2){animation-delay:.16s}
.lever[data-rest] .hurry path{fill:${ink("bone")};stroke:${ink("bone")}}
@keyframes lever-hurry{0%,70%,100%{opacity:.35}20%,45%{opacity:1}}
@media (prefers-reduced-motion:reduce){.lever .blaze>g{animation:none}.lever .hurry path{animation:none}}
`;

/** The way the lit notch stands out along its own line. */
const OUT: Readonly<Record<Stop, string>> = { on: "translate(-2.4px,-2.4px)", end: "translate(-3px,-1px)", highball: "translate(-2.4px,-2.4px)", wide: "translate(-1px,-3px)" };
const CONTROLS: Readonly<Record<Notch, string>> = { end: CONTROL.endTurn, highball: CONTROL.highball, wide: CONTROL.wideOpen };

/** One of the game's glyphs, `size` units square, its top left corner at `x`, `y`. */
const Mark = (props: { readonly name: string; readonly x: number; readonly y: number; readonly size: number }) => <g transform={`translate(${num(props.x)} ${num(props.y)}) scale(${(props.size / 24).toFixed(3)})`} dangerouslySetInnerHTML={{ __html: glyphs[props.name as keyof typeof glyphs]!.svg }} />;

/** A notch's name, squeezed or stretched to its place whatever face the page has. */
const Name = (props: { readonly x: number; readonly y: number; readonly size: number; readonly w: number; readonly children: string }) => (
  <text x={props.x} y={props.y} fontSize={props.size} textLength={props.w} lengthAdjust="spacingAndGlyphs">
    {props.children}
  </text>
);

/** How wide a digit stands, for each unit of its height. */
const DIGIT = 0.53;
/**
 * What a pull gives, about `x` with its digits' foot at `y`: a sign and its number, or two. One alone stands larger. Where
 * two are too long for the room between `from` and `to` the signs give way first, then the digits. Regression (a player's
 * look, 2026-12-24): signs and digits shrank alike, and two numbers of two digits on Wide open stood 13.6 px wide of type on
 * a desk, 9 on a phone.
 */
function Gives(props: { readonly gives: readonly Given[]; readonly x: number; readonly y: number; readonly from: number; readonly to: number }) {
  const { gives } = props, room = props.to - props.from;
  const size = gives.length === 1 ? 26 : 21;
  const says = gives.map((g) => countWords(g.n, g.sure));
  const digits = says.join("").length;
  const wide = (sign: number, digit: number, off: number, apart: number): number => gives.length * (sign + off) + digits * digit + apart * (gives.length - 1);
  let [sign, digit, off, apart] = [size * 0.92, size * DIGIT, 1.5, size * 0.34];
  if (wide(sign, digit, off, apart) > room) {
    [off, apart] = [1, 4];
    sign = Math.max(size * 0.45, Math.min(sign, (room - wide(0, digit, off, apart)) / gives.length));
    digit = Math.min(digit, (room - wide(sign, 0, off, apart)) / digits);
  }
  const tall = digit < size * DIGIT ? size * 0.9 : size;
  // A sign squeezed is as tall as its number still.
  const high = Math.min(size * 0.92, sign * 1.5);
  const all = wide(sign, digit, off, apart);
  let at = Math.max(props.from, Math.min(props.to - all, props.x - all / 2));
  return gives.map((g, i) => {
    const from = at;
    const long = says[i]!.length * digit;
    at += sign + off + long + apart;
    return (
      <g key={g.glyph} className="gives" data-gives={g.glyph} data-n={g.sure ? g.n : says[i]}>
        <g transform={`translate(${num(from)} ${num(props.y - tall * 0.36 - high / 2)}) scale(1 ${(high / sign).toFixed(3)})`}>
          <Mark name={g.glyph} x={0} y={0} size={sign} />
        </g>
        <text x={num(from + sign + off)} y={props.y} fontSize={num(tall)} textLength={num(long)} lengthAdjust="spacingAndGlyphs" style={{ textAnchor: "start" }}>
          {says[i]}
        </text>
      </g>
    );
  });
}

/** What a pull costs: its energy from `x` on, and the Cinders it drops as the lumps themselves (coal.tsx), in a heap of its own. */
function Price(props: { readonly x: number; readonly y: number; readonly size: number; readonly energy: number; readonly cinders: number; readonly heap: { readonly x: number; readonly foot: number; readonly size: number } }) {
  const { x, y, size, cinders } = props;
  const g = size * 1.12;
  return (
    <g className="price" data-energy={props.energy} data-cinders={cinders}>
      <Mark name="energy" x={x} y={y - size * 0.92} size={g} />
      <text x={num(x + g + 1.5)} y={y} fontSize={size} style={{ textAnchor: "start" }}>
        {props.energy}
      </text>
      <Heap n={cinders} {...props.heap} />
    </g>
  );
}

/**
 * What the Boiler burns Daisy for, hung on the inner end of the notch whose end burns it: a heart and what it loses. The notch's own words say it whole.
 * Each clear of the others and of END TURN's words with three digits in it (a player by hand, 28 December: two lay on one another, and the third on the N).
 */
function Burns(props: { readonly notch: Notch; readonly n: number }) {
  const [x, y] = { end: [-60, -35], highball: [-67, -61], wide: [-6, -72] }[props.notch] as [number, number];
  const size = 16;
  const loses = `\u2212${props.n}`;
  const [heart, long] = [size * 0.95, loses.length * size * 0.5];
  const [w, h] = [heart + 2 + long + 10, size * 1.4];
  return (
    <g className="tag" data-burns={props.n}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} />
      <Mark name="health" x={x - w / 2 + 5} y={y - heart / 2} size={heart} />
      <text x={x + heart / 2 + 1} y={y + size * 0.35} fontSize={size} textLength={long} lengthAdjust="spacingAndGlyphs">
        {loses}
      </text>
    </g>
  );
}

/** Where the middle of a notch's marks stands on its rim, in degrees: Highball's clear of UNDO, whose corner is at 42. */
const FELLS_AT = { end: 25, highball: 53, wide: 76 } as const;
/** How many stand side by side before they are counted. Two over a phone's WIDE OPEN lay on its W (a player, 2026-12-27). */
const FELLS_MOST = { desk: 3, phone: 1 } as const;
/** Who falls by a pull, stamped on the notch's rim: the mark that stands on the foe himself, one for each, and its own for one who fights on and for one with the next in its place; where they are more than there is room for, one of a kind and how many. */
function Fells(props: { readonly notch: Notch; readonly fells: readonly Fell[]; readonly poor: boolean; readonly phone: boolean }) {
  const { notch, phone } = props;
  const fells = props.fells.map((how) => (how === "then" ? "then" : how === "next" ? "behind" : "falls"));
  const half = phone ? 15 : 11.5;
  // On a phone nothing of it reaches past the lever's press room.
  const r = phone ? LEVER.press - half : RIM[notch] + 6 - half;
  const each = fells.length <= FELLS_MOST[phone ? "phone" : "desk"] ? fells.map((glyph) => ({ glyph, n: 1 })) : [...new Set(fells)].map((glyph) => ({ glyph, n: fells.filter((x) => x === glyph).length }));
  const wide = each.map(({ n }) => 2 * half + (n === 1 ? 0 : half * 0.95));
  const apart = 1.5;
  const all = wide.reduce((sum, w) => sum + w + apart, -apart);
  return each.map(({ glyph, n }, i) => {
    const w = wide[i]!;
    const along = wide.slice(0, i).reduce((sum, b) => sum + b + apart, w / 2 - all / 2);
    const [x, y] = pt(r, FELLS_AT[notch] + deg(along / r));
    const size = half * 1.42;
    const from = n === 1 ? -size / 2 : 3.5 - w / 2;
    return (
      <g key={i} className="fells" data-fells={glyph} data-n={n} data-by={notch} data-poor={props.poor ? "" : undefined} transform={`translate(${num(x)} ${num(y)})`}>
        <rect x={-w / 2} y={-half} width={w} height={2 * half} rx={half} />
        <Mark name={glyph} x={from} y={-size / 2} size={size} />
        {n > 1 && (
          <text x={num(from + size + 1)} y={num(half * 0.46)} fontSize={num(half * 1.36)} style={{ textAnchor: "start" }}>
            {n}
          </text>
        )}
      </g>
    );
  });
}

/** Two arrows on End turn's face, one lit after the other: on, and faster. */
const Hurry = () => (
  <g className="hurry" data-hurry="">
    <path d="M-170 -60L-138 -38L-170 -16Z" />
    <path d="M-136 -60L-104 -38L-136 -16Z" />
  </g>
);

/** What is written on the one face, in units: two words 34 tall, one 52, each squeezed or stretched to its place. */
const WayWords = (props: { readonly words: readonly string[] }) =>
  props.words.map((word, i, { length }) => (
    <Name key={word} x={length === 1 ? -88 : [-80, -91][i]!} y={length === 1 ? -92 : [-117, -84][i]!} size={length === 1 ? 52 : 34} w={word.length * (length === 1 ? 52 : 34) * 0.47}>
      {word}
    </Name>
  ));

/** How much larger a notch's name and its price may be drawn, as the player has the words: its face has the room for no more. */
const NOTCH_MOST = 1.13;
/** The same for WIDE OPEN, whose face is the narrowest at its name. */
const WIDE_MOST = 1.06;
/** Cinders past this many lie up to the price as it is drawn, and it grows no more. */
const HEAP_LOW = 3;
/** The least a notch's name and price stand at on the page, px. */
const NOTCH_LEAST = 11;
/**
 * What is written on a notch, in units of `k` px, its name and its price `by` as large as drawn. The strap of the first that
 * can't be paid lies over the foot of its left side and a little of the right side before it, so nothing stands there.
 * Regression (a stranger's look by finger, 2026-12-24): of the sword before Wide open's damage the strap left its tip alone,
 * and the last letter of HIGHBALL, 10.5 px tall, ran into it.
 */
function Words(props: { readonly notch: Notch; readonly face: NotchFace; readonly phone: boolean; readonly hurry: boolean; readonly by: number; readonly k: number }) {
  const { face: f, phone, by } = props, least = NOTCH_LEAST / props.k;
  if (props.notch === "end" && props.hurry) return <Hurry />;
  const { energy, cinders } = f;
  const price = cinders > HEAP_LOW ? (phone ? 17 : 16) : Math.max(least, (phone ? 17 : 16) * by);
  // The larger they are the lower the name and the numbers under it: the face narrows over the one, and has room over the price.
  const down = (by - 1) / (NOTCH_MOST - 1);
  switch (props.notch) {
    // It shows no price: it is pressed every turn and costs nothing.
    case "end":
      return (
        <>
          <Name x={-139} y={-56} size={29} w={48}>END</Name>
          <Name x={-130} y={-29} size={29} w={74}>TURN</Name>
        </>
      );
    case "highball": {
      const size = Math.max(least, (phone ? 15 : 14) * by);
      return (
        <>
          <Name x={-106} y={-129 + Math.max(3.5 * down, 0.5 * (size - 15.7))} size={size} w={49 + 3 * down}>HIGHBALL</Name>
          <Gives gives={f.gives} x={-106} y={-105.5 + 2.5 * down} from={-134} to={-71.5} />
          <Price x={phone ? -110 : -108} y={-82} size={price} energy={energy} cinders={cinders} heap={{ x: -64, foot: -80, size: 9.8 }} />
        </>
      );
    }
    case "wide":
      return (
        <>
          <Name x={-43 - down} y={-170.5 + 2 * down} size={Math.max(least, (phone ? 16 : 15) * Math.min(by, WIDE_MOST))} w={62 * Math.min(by, WIDE_MOST)}>WIDE OPEN</Name>
          <Gives gives={f.gives} x={-42.5} y={-149.5 + 2.5 * down} from={-69.5} to={-10.5} />
          <Price x={phone ? -63 : -59.5} y={-124} size={price} energy={energy} cinders={cinders} heap={{ x: -21, foot: -122, size: 7.9 }} />
        </>
      );
  }
}

/** The strap across the arm's way, bolted on the line where the first notch that can't be paid begins. */
function Strap(props: { readonly before: Exclude<Notch, "end"> }) {
  const [a, r, dy] = props.before === "highball" ? [ENDS.end, RIM.end, 1] : [ENDS.highball, RIM.highball, -2];
  return (
    <g className="strap" data-strap={props.before} transform={`rotate(${a}) translate(0 ${dy})`}>
      <rect x={-r - 6} y={-5.5} width={r - 100} height={11} rx={4} />
      <path className="shine" d={`M${-r + 13} -2.4H-128`} />
      <circle className="bolt" cx={-r + 3} cy={0} r={3.4} />
      <circle className="bolt" cx={-115} cy={0} r={3.4} />
    </g>
  );
}

const Flames = (props: { readonly paths: readonly [string, string, string] }) => (
  <>
    <path className="f-line" d={props.paths[0]} />
    <path className="f-lemon" d={props.paths[1]} />
    <path className="f-white" d={props.paths[2]} />
  </>
);

/** The arm: its grip, its latch and its boss on the hub. */
const Arm = () => (
  <>
    <g className="latch">
      <path className="steel" d="M-90 -5L-99 -15Q-112 -21.5 -132 -21.5L-166 -22.5Q-171.5 -22.5 -171.5 -18.5Q-171.5 -15.2 -166 -15.2L-134 -14.5Q-116 -13.5 -106 -3Z" />
    </g>
    <path className="steel" d="M0 -18Q-28 -14.5 -50 -7.5Q-84 -4 -114 -5L-114 13Q-84 13 -50 10.5Q-28 15 0 18Z" />
    <path className="groove" d="M-34 1Q-66 3 -98 4" />
    <path className="shine" d="M-26 -10.2Q-56 -3.6 -96 -1.4" />
    <circle className="steel" cx={-191} cy={4} r={9} />
    <circle className="shine-dot" cx={-193.5} cy={1} r={2.6} />
    <path className="grip" d="M-108 -7Q-124 -8 -142 -10.5Q-170 -14 -182 -9Q-187 4 -182 17Q-170 22 -142 18.5Q-124 16 -108 15Z" />
    <path className="grip-shade" d="M-109 13.6Q-124 14.6 -142 17Q-169 20.3 -181 15.7Q-184 9 -184.3 5Q-146 13 -109 8.5Z" />
    <path className="grip-shine" d="M-173 -5.2Q-148 -6.2 -124 -2.8" />
    <rect className="steel" x={-116} y={-9.5} width={11} height={27} rx={4} />
    <circle className="steel" cx={0} cy={0} r={20.5} />
    <path className="shine" d="M-13.5 -5A14.4 14.4 0 0 1 4 -13.8" />
    <circle className="boss" cx={0} cy={0} r={9.5} />
    <path className="slot" d="M-4 0H4" />
  </>
);

/** A browser gives a finger's press to the nearest thing that hears a click, though the finger lies on something else: the grip hears one, and does nothing with it, so that End turn is not given the press. */
const GRIPS = (): void => {};

/** How long the page says why the arm stopped once it is let go, and the most room the words take. */
const STOPPED_MS = 2400;
const STOPPED_W = 280;

/** How far over the arm stands, in degrees, before its fall home is heard. */
const HEARD_FROM = 6;

export type LeverProps = {
  readonly at: LeverPlace;
  readonly phone: boolean;
  /** What each notch shows and does, or the one way on that lies over them. */
  readonly notches: Readonly<Record<Notch, NotchFace>> | WayOn;
  /** Where it was pulled to, while that end of the turn plays; null when the turn is the player's. */
  readonly pulled: Notch | null;
  /** The notch the page shows the turn of. */
  readonly lit: Stop | null;
  readonly onRest: (notch: Stop, on: boolean) => void;
  /** The notch a finger is held on, for its words; null as it lifts or slides off. */
  readonly onRead?: (notch: Stop | null) => void;
  /** It shows that a press hurries the turn on (taught.tsx `useHurry`): where the player last pressed, in its first words' place. */
  readonly hurry?: boolean;
  /** The turn just ended is offered again: a mouse that has stood still since it pulled is hurrying that turn on, and pulls nothing. */
  readonly offered?: boolean;
  /** Such a press, lost: the offer answers it (lesson.tsx `knocks`). */
  readonly onLost?: () => void;
  /** A card of the hand is held: the lever stands over the places marked for it, which reach under its rim. */
  readonly over?: boolean;
  /** How the whole of it comes and goes on a page of its own (way.tsx). */
  readonly style?: CSSProperties;
  /** The turn is not hers: nothing is asked of the lever, so no notch of it is lit. */
  readonly rest?: boolean;
};

/** How long after a pull its notch stays lemon before the lever goes to rest, in ms: the pull is seen first. */
const PULL_SEEN = 520;
/** How far over the arm of the last lever drawn stands, and how many levers are on the page: the page that comes has the same one. */
let stood = 0, drawn = 0;

/** How long a notch a card dimmed stays dim once the pointer is off the card, in ms: it does not flicker as the pointer goes along the hand. */
const COMES_BACK = 140;
/** `now`, and for a moment after it is empty what it was last. */
function useLingers(now: string): string {
  const [last, setLast] = useState(now);
  useEffect(() => {
    if (now !== "") return setLast(now);
    const timer = setTimeout(() => setLast(""), COMES_BACK);
    return () => clearTimeout(timer);
  }, [now]);
  return now === "" ? last : now;
}

/** Whether a lever stands on the page: the one a page that comes now has is then the same. */
export const leverStands = (): boolean => drawn > 0;

export function Lever(props: LeverProps) {
  const { at: place, phone, pulled } = props;
  const way = "words" in props.notches ? props.notches : null;
  const one = way !== null;
  const notches = (way === null ? props.notches : { on: { ...FREE, key: way.key, title: way.title, line: way.line, hotkey: "Enter" } }) as Readonly<Record<Stop, NotchFace>>;
  const stops: readonly Stop[] = one ? ["on"] : NOTCHES;
  const dims = useLingers(stops.filter((n) => notches[n].shuts).join(" ")).split(" ");
  const { k, hub } = place;
  const store = useStore();
  const snap = useSnap();
  const still = levelOf(snap.shell.settings.motion) === "off" || store.clock.frozen();
  const root = useRef<HTMLDivElement>(null);
  const arm = useRef<SVGGElement>(null);
  const [left] = useState(() => (pulled === null && !still && drawn > 0 ? stood : 0));
  const angle = useRef(pulled === null ? left : STOP[pulled]);
  const run = useRef(0);
  const [rests, setRests] = useState(props.rest === true);
  useEffect(() => {
    if (props.rest !== true) return setRests(false);
    const timer = setTimeout(() => setRests(true), PULL_SEEN);
    return () => clearTimeout(timer);
  }, [props.rest]);
  const press = useRef<LastPress>({ at: null });
  /** Where the pointer last pressed the lever, until it has gone from there for something else; and whether that press is lost. */
  const pressed = useRef<LastPress & { lost: boolean }>({ at: null, lost: false });
  usePointerMoves((p) => (strays(press.current, p), strays(pressed.current, p, GONE)));
  // The way on comes under a mouse that pressed what stood there before it, a turn's end or the opening's CONTINUE, which
  // Buck's page lies under until it is left. Regressions: all a won fight held out went grey as it came, as if it were being
  // left (films, 2026-12-23); and so did Buck's three cards on every first visit (2026-12-24).
  const under = one && snap.shell.intro;
  useLayoutEffect(() => {
    if (one && !under) press.current.at = mouseAt();
  }, [under]);
  /**
   * Regression (played by mouse, 2026-12-23): clicks on END TURN to hurry the turn on, the mouse still, ran on into the
   * lesson's offer of that turn, and the next of them ended the turn after it: the offer was gone unread.
   */
  const presses = (e: PointerEvent): void => {
    const lost = props.offered === true && hurries(pressed.current, e.pointerType);
    const at = { x: e.clientX, y: e.clientY };
    press.current.at = at;
    pressed.current = { at, lost };
    if (!lost) return;
    e.stopPropagation();
    props.onLost?.();
  };
  /** The hand on the grip: the bearing it took it at, the notch the arm has come to, whether it has lost its hold, and whether the arm lies against the strap. */
  const hand = useRef<{ readonly id: number; readonly from: number; readonly x: number; readonly y: number; notch: Stop | null; lost: boolean; barred: boolean } | null>(null);
  /** Why the arm stops at the strap, said while the hand holds it there and a moment after. */
  const [stopped, setStopped] = useState<{ readonly why: string; readonly held: boolean } | null>(null);
  useEffect(() => {
    if (stopped === null || stopped.held) return;
    const timer = setTimeout(() => setStopped(null), STOPPED_MS);
    return () => clearTimeout(timer);
  }, [stopped]);
  // The strap stands before the first notch that can't be paid.
  const strapped = one ? null : (NOTCHES.find((n): n is Exclude<Notch, "end"> => n !== "end" && notches[n].why !== null) ?? null);
  const live = pulled === null;
  const lit = live && props.lit !== null && notches[props.lit].key !== null ? props.lit : null;
  // The notch rested on is the one weighed now, whatever card is up. Regression (a player's look, 2026-12-24): it lit lemon with the pale ink of a dim one.
  const shut = dims.filter((n) => n !== lit);

  /** The arm stands at `a`; what it has passed on the way of a pull lies lemon behind it. */
  const stand = (a: number, to: Stop | null, t: number): void => {
    angle.current = a;
    stood = a;
    arm.current?.setAttribute("transform", `rotate(${a.toFixed(2)})`);
    const el = root.current;
    if (el === null) return;
    const past = to === null ? "" : stops.filter((n) => stops.indexOf(n) <= stops.indexOf(to) && a > STOP[n] - 8).join(" ");
    if (past === "") delete el.dataset["past"];
    else el.dataset["past"] = past;
    if (to === "wide" && t >= BREAKS_OUT) el.dataset["burning"] = "";
    else delete el.dataset["burning"];
  };
  /** Plays a move of the arm from where it is, or goes to its end where nothing moves. */
  const play = (move: Move, to: Stop | null, then?: () => void): void => {
    cancelAnimationFrame(run.current);
    const last = move.at(-1)![0];
    if (still) {
      stand(angleAt(move, last), to, last);
      then?.();
      return;
    }
    const from = performance.now();
    const step = (now: number): void => {
      const t = Math.max(0, now - from);
      stand(angleAt(move, t), to, t);
      if (t < last) run.current = requestAnimationFrame(step);
      else then?.();
    };
    run.current = requestAnimationFrame(step);
  };

  // Pulled, it goes over to its notch and stands there; the turn over, it falls home.
  const was = useRef(pulled);
  useLayoutEffect(() => {
    if (was.current === pulled) return;
    was.current = pulled;
    if (pulled !== null) {
      const a = angle.current;
      play((a >= TAKES.end - 1 ? PULLED : PULL)[pulled].map(([t, to, ease], i) => (i === 0 ? [t, a] : [t, to, ease])), pulled);
      return;
    }
    fallsHome();
  }, [pulled]);
  useLayoutEffect(() => {
    drawn++;
    stood = angle.current;
    return () => void drawn--;
  }, []);
  useEffect(() => {
    // The page came while the arm still stood where the last one's turn had it.
    if (left > 0) fallsHome();
    return () => cancelAnimationFrame(run.current);
  }, []);
  // It leans toward the notch rested on. Not each time it may be pulled again: it is falling home then.
  const toward = live && props.lit !== null ? (notches[props.lit].key === null ? LEAN_NOT : LEAN[props.lit]) : 0;
  useEffect(() => {
    if (live && hand.current === null) play([[0, angle.current], [110, toward, out]], null);
  }, [toward]);

  // Its words give way to the page's numbers while it is pulled.
  const [held, setHeld] = useState(false);
  /** The pointer's bearing from the hub, in the arm's degrees, and how far from it it is, in px. */
  const bearing = (e: PointerEvent): { readonly a: number; readonly away: number } => {
    const hubNow = arm.current!.querySelector(".boss")!.getBoundingClientRect();
    const [x, y] = [hubNow.left + hubNow.width / 2 - e.clientX, hubNow.top + hubNow.height / 2 - e.clientY];
    const a = deg(Math.atan2(y, x));
    return { a: a < -90 ? a + 360 : a, away: Math.hypot(x, y) };
  };
  const fallsHome = (): void => {
    const a = angle.current;
    play(FALL.map(([t, share, ease]) => [t, a * share, ease]), null);
  };
  const fall = (): void => {
    if (angle.current > HEARD_FROM) sayTouch("back", { kind: "control", id: LEVER_HEARD.falls });
    fallsHome();
  };
  const take = (e: PointerEvent<HTMLElement>): void => {
    if (!live || e.button !== 0 || hand.current !== null) return;
    cancelAnimationFrame(run.current);
    tip.onPointerLeave(e); // the grip's words go as it is taken, and one about to open stays shut
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { id: e.pointerId, from: bearing(e).a - angle.current, x: e.clientX, y: e.clientY, notch: null, lost: false, barred: false };
    setHeld(true);
    sayTouch("lift", { kind: "control", id: LEVER_HEARD.grip });
  };
  const drag = (e: PointerEvent): void => {
    const by = hand.current;
    if (by === null || by.id !== e.pointerId) return;
    const { a, away } = bearing(e);
    const at = handAt(a - by.from, away, k, strapped, one);
    if (at !== null) {
      cancelAnimationFrame(run.current);
      stand(at.stands, null, 0);
    } else if (!by.lost) fall();
    by.lost = at === null;
    const why = at === null || at.barred === null ? null : notches[at.barred].why;
    if (why !== null && !by.barred) takesNone();
    by.barred = why !== null;
    setStopped((was) => (why === null ? null : was?.why === why && was.held ? was : { why, held: true }));
    const n = at?.notch ?? null;
    if (n === by.notch) return;
    if (by.notch !== null) props.onRest(by.notch, false);
    by.notch = n;
    if (n === null) return;
    props.onRest(n, true);
    if (!by.barred) sayTouch("lift", { kind: "control", id: LEVER_HEARD.tooth });
  };
  /** The way on is pulled: the arm goes over, and falls home on the page that comes (going.ts `leave` for the one that goes). Till then it stays the one rested on, though it takes no pointer and hears the mouse leave: what she leaves stays dim. */
  const goes = useRef(false);
  const restsOn = (n: Stop, on: boolean): void => void (goes.current || props.onRest(n, on));
  const goesOver = (): void => {
    const a = angle.current;
    goes.current = true;
    play((a >= TAKES.end - 1 ? PULLED : PULL).on.map(([t, to, ease], i) => (i === 0 ? [t, a] : [t, to, ease])), "on", () => {
      goes.current = false;
      props.onRest("on", false);
      fallsHome();
    });
  };
  /** The hand lets go: `pulls` false where the pointer was taken from it, which pulls nothing. */
  const letGo = (e: PointerEvent, pulls: boolean): void => {
    const by = hand.current;
    if (by === null || by.id !== e.pointerId) return;
    hand.current = null;
    setHeld(false);
    setStopped((was) => (was === null ? null : { ...was, held: false }));
    // The notch under the hand is not one it has come to rest on.
    press.current.at = pressed.current.at = { x: e.clientX, y: e.clientY };
    const key = pulls && by.notch !== null ? notches[by.notch].key : null;
    if (by.notch !== null && !(one && key !== null)) props.onRest(by.notch, false);
    if (key !== null) {
      if (one) goesOver();
      store.send({ kind: "act", key });
      return;
    }
    if (by.lost) return;
    if (Math.hypot(e.clientX - by.x, e.clientY - by.y) > MOVED) fall();
    else play(LIFTS, null);
  };
  /**
   * Whether the pointer rests on a notch it has come to. Regression (played by mouse, 2026-12-23): after a pull by a press,
   * the lever takes no pointer while the turn plays, so it never heard the mouse leave, and a mouse that came back to
   * where it had pressed had HIGHBALL's words beside END TURN's numbers.
   */
  const moved = (e: PointerEvent): boolean => comes(press.current, { x: e.clientX, y: e.clientY }, e.pointerType);
  // It acts (`acts`): the click a pull ends in opens no page.
  const tip = useTip({ title: "The lever", line: LEVER_GRIP[useInputKind()] }, { focusable: false, acts: true });
  // Its words, where it says any. The hand that takes the arm and the tip both hear the pointer. Regression (gfx:input
  // tip-open, 2026-12-23): the hand alone heard it move, so on a page that came under a mouse that stood still the lever
  // said nothing, however the mouse moved on it.
  const says = phone || one ? null : tip;

  const h = HIT[phone ? "phone" : "desk"];
  const svg = (children: ReactNode, style?: CSSProperties) => (
    <svg aria-hidden="true" width={1} height={1} viewBox={`0 0 ${1 / k} ${1 / k}`} style={{ left: hub.x, top: hub.y, ...style }}>
      {children}
    </svg>
  );
  return (
    <div ref={root} className="lever" data-table="" data-region="lever" data-lit={lit ?? undefined} data-pulled={pulled ?? undefined} data-rest={rests && props.rest === true ? "" : undefined} role="group" aria-label="The lever" onPointerDownCapture={presses} onClickCapture={(e) => e.detail !== 0 && pressed.current.lost && e.stopPropagation()} style={{ position: "absolute", left: 0, top: 0, zIndex: `calc(var(--z-live) ${props.over === true || stopped !== null ? "+ 2" : "- 1"})`, ...props.style }}>
      <style>{CSS}</style>
      {svg(
        <>
          <g className="blaze">
            {BLAZE.map((b, i) => (
              <g key={i}>
                <Flames paths={b} />
              </g>
            ))}
            <g className="sparks">{SPARKS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
          </g>
          <path className="rim" d={frame(0)} />
          <path className="iron" d={frame(5.5)} />
          <path className="hollow-line" d={arc(40, 24, 76)} />
          <path className="hollow" d={arc(40, 24, 76)} />
          <circle className="rivet" cx={10} cy={-196} r={4} />
          <circle className="rivet" cx={10} cy={-92} r={4} />
        </>,
      )}
      <span aria-hidden="true" data-tip-clear="" style={{ position: "absolute", pointerEvents: "none", left: hub.x - LEVER.left * k, top: hub.y - LEVER.top * k, width: (LEVER.left + LEVER.right) * k, height: (LEVER.top + LEVER.foot) * k }} />
      {/* The casting takes a press that no notch takes. While the turn plays it goes by the key the lever was pulled with, so
          the shell knows a tap for the same step pressed again (App.tsx `replayTap`): it ends the turn, and pulls nothing. Its
          own outline, no box round it: UNDO stands in the corner over its shoulder. */}
      <span aria-hidden="true" data-lever-takes="" data-action-key={pulled === null ? undefined : store.lastStep()?.key} style={over(HIT.casting, place)} />
      <span aria-hidden="true" data-lever-takes="" data-lever-grip="" {...(held ? {} : says)} onPointerDown={(e) => (says?.onPointerDown(e), take(e))} onPointerMove={(e) => (held ? undefined : says?.onPointerMove(e), drag(e))} onPointerUp={(e) => (says?.onPointerUp(e), letGo(e, true))} onPointerCancel={(e) => (says?.onPointerCancel(e), letGo(e, false))} onLostPointerCapture={(e) => letGo(e, false)} onClick={GRIPS} style={{ ...over(HIT.arm, place), touchAction: "none", cursor: held ? "grabbing" : live ? "grab" : undefined, pointerEvents: live ? "auto" : "none" }} />
      {stops.map((n) => (
        <NotchButton key={n} notch={n} way={way} hurry={props.hurry === true} face={notches[n]} shut={shut.includes(n)} phone={phone} place={place} hit={h[n]} lit={lit === n} live={live} moved={moved} onRest={restsOn} onRead={props.onRead} onKnock={() => play(knock(angle.current, strapAt(strapped ?? "wide") - 9), null)} onLift={() => play(LIFTS, null)} onPulled={goesOver} />
      ))}
      {svg(
        <>
          <path className="steel" d={teeth} />
          {lit !== null && <path className="way" d={arc(63.5, 2, STOP[lit] - 3)} />}
          {way === null && NOTCHES.map((n) => <Fells key={n} notch={n} fells={notches[n].fells} poor={notches[n].why !== null || shut.includes(n)} phone={phone} />)}
          {way === null && NOTCHES.map((n) => notches[n].burns > 0 && <Burns key={n} notch={n} n={notches[n].burns} />)}
          {pulled === null && strapped !== null && <Strap before={strapped} />}
          <g ref={arm} data-arm="" transform={`rotate(${angle.current.toFixed(2)})`}>
            <Arm />
          </g>
        </>,
      )}
      {stopped !== null && (
        <div role="status" data-stopped="" style={{ position: "absolute", left: hub.x + LEVER.right * k - STOPPED_W, top: hub.y - LEVER.press * k - 10, width: STOPPED_W, transform: "translateY(-100%)", display: "flex", justifyContent: "flex-end", pointerEvents: "none" }}>
          <span style={{ padding: "4px 11px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", borderRadius: "var(--radius)", fontSize: asText(16), lineHeight: 1.375, textAlign: "center", textWrap: "balance" }}>{stopped.why}</span>
        </div>
      )}
    </div>
  );
}
/** How long a finger rests on a notch before its words come, and from when its lifting pulls nothing (ui/Tip.tsx: a hold). */
const READS = 220;
const HELD = 400;

/** One notch: its face, its words and its button. */
function NotchButton(props: { readonly notch: Stop; readonly way: WayOn | null; readonly face: NotchFace; readonly shut: boolean; readonly phone: boolean; readonly place: LeverPlace; readonly hit: Hit; readonly lit: boolean; readonly live: boolean; readonly hurry: boolean; readonly moved: (e: PointerEvent) => boolean; readonly onRest: (notch: Stop, on: boolean) => void; readonly onRead?: ((notch: Stop | null) => void) | undefined; readonly onKnock: () => void; readonly onLift: () => void; readonly onPulled: () => void }) {
  const { notch, way, face: f, phone, live } = props;
  const { k } = props.place;
  const { box } = props.hit;
  const tx = useTextPx();
  const poor = f.why !== null;
  const kind = useInputKind();
  const tip = useTip({ title: f.title, line: f.why === null ? f.line : `${f.why} ${f.line}`.trim(), key: f.hotkey });
  const rest = (on: boolean) => (e: PointerEvent) => {
    const moved = props.moved(e);
    props.onRest(notch, on && live && moved);
  };
  const down = useRef(0);
  const reads = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hold = (e: PointerEvent): void => {
    down.current = e.pointerType === "mouse" ? Infinity : e.timeStamp;
    if (phone && live && !poor && e.pointerType !== "mouse") reads.current = setTimeout(() => props.onRead?.(notch), READS);
  };
  const lift = (): void => {
    clearTimeout(reads.current);
    if (phone) props.onRead?.(null);
  };
  useEffect(() => lift, []);
  const id = `lever-window-${phone ? "phone" : "desk"}`;
  return (
    <span
      style={{ display: "contents" }}
      onPointerEnter={rest(true)}
      onPointerMove={rest(true)}
      onPointerLeave={(e) => (rest(false)(e), lift())}
      onPointerUp={lift}
      onPointerCancel={lift}
      onClickCapture={(e) => {
        if (phone && e.timeStamp - down.current >= HELD) e.stopPropagation();
        else if (way !== null && inARow()) {
          e.stopPropagation();
          props.onLift();
        }
      }}
      onFocus={(e) => e.target.matches(":focus-visible") && props.onRest(notch, live)}
      onBlur={() => props.onRest(notch, false)}
      onPointerDown={(e) => {
        hold(e);
        if (poor && live) props.onKnock();
      }}
    >
      <ActionButton
        actionKey={f.key}
        tip={phone && way === null ? { ...tip, onPointerDown: (e) => (e.pointerType === "mouse" ? tip.onPointerDown(e) : undefined) } : tip}
        {...(poor && kind === "touch" ? { reason: f.why! } : {})}
        {...(notch === "on" ? { label: `${f.title}: ${f.line}`, onPressed: props.onPulled } : { control: CONTROLS[notch] })}
        {...(notch === "end" ? { moveOn: "end-turn" } : way !== null ? { moveOn: way.leaves } : {})}
        className="lever-notch"
        attrs={poor ? { "data-poor": "" } : undefined}
        style={{ ...over(props.hit, props.place), pointerEvents: live ? "auto" : "none" }}
      >
        <svg aria-hidden="true" width={1} height={1} viewBox={`0 0 ${1 / k} ${1 / k}`} style={{ left: -box.x * k, top: -box.y * k }}>
          <g className="notch" data-notch={notch} data-lit={props.lit ? "" : undefined} data-poor={poor ? "" : undefined} data-shuts={props.shut && !poor ? "" : undefined} data-rests={way !== null && way.key === null ? "" : undefined} style={{ ["--out" as string]: OUT[notch] }}>
            <path className="face" d={FACES[notch]} />
            {notch === "wide" && !(poor && f.lights === 0) && (
              <>
                <clipPath id={id}>
                  <path d={FACES.wide} />
                </clipPath>
                <g className="hearth" data-lights={f.lights}>
                  <path d={FLAME} clipPath={`url(#${id})`} />
                  {f.gives.length > 0 && (
                    <text x={FLAME_AT.x} y={FLAME_AT.y} fontSize={phone ? 21 : 19}>
                      {f.lights}
                    </text>
                  )}
                </g>
                <path className="edge" d={FACES.wide} />
              </>
            )}
            {!poor && <path className="gloss" d={gloss[notch]} />}
            {notch === "on" ? way !== null && <WayWords words={way.words} /> : <Words notch={notch} face={f} phone={phone} hurry={props.hurry} by={Math.min(NOTCH_MOST, tx(14 * k) / (14 * k))} k={k} />}
          </g>
        </svg>
      </ActionButton>
    </span>
  );
}
