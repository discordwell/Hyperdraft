// What a filled step told him (story/found.ts): once the stamp has landed on its tile, a slip of his notebook comes out
// from under the case band, in the empty strip beside it (under the band where it runs across the page), and stands there
// until the next turn's takes its place. Steps that fill at once have a slip each, side by side. They hold nothing up and
// take no press. The ones before them are their tiles' words. On a phone one that hangs under the band goes back once it can
// have been read (theme/found.ts), for there it lies where whoever comes in is told.

import type { StepKey } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sound } from "../audio/door.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { lettersIn } from "../shared/layout/encounter.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { useTextFactor, useTextPx } from "../shared/theme/text.ts";
import { STAMP } from "../shared/timeline/durations.ts";
import type { Band } from "./band.ts";
import { ease } from "./fx/fx.ts";
import { chipBox } from "./LineBubble.tsx";
import type { EncounterModel } from "./model.ts";
import { TUNE_HALF, tuneAt } from "./Tune.tsx";

export type Told = { readonly key: StepKey; readonly text: string };

/**
 * The answers of the band's tiles as they are drawn now, in the order he found them, those he found at once together;
 * `turns`, the steps in the order they filled (session.ts `filled`). A step filled before the journal kept them comes first.
 */
export function foundSoFar(band: Band, turns: readonly (readonly StepKey[])[]): readonly (readonly Told[])[] {
  const tiles = [...band.beats.flatMap((b) => b.tiles), ...(band.optional === null ? [] : [band.optional])];
  const told = tiles.flatMap((t) => (t.found === null ? [] : [{ key: t.key, text: t.found }]));
  const known = new Set(turns.flat());
  return [...told.filter((t) => !known.has(t.key)).map((t) => [t]), ...turns.map((ks) => ks.flatMap((k) => told.filter((t) => t.key === k)))].filter((g) => g.length > 0);
}

/**
 * How far right of the band's corner the strip is empty: up to the first intent that rises into it (a big head's), and
 * the band's tune over the dance floor (Tune.tsx).
 */
export function strip(m: EncounterModel): Rect {
  const l = m.layout;
  const now = (m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly tune?: unknown } | null | undefined;
  const right = Math.min(l.backdrop.x + l.backdrop.w, ...l.chips.map((c) => chipBox(c, l.u)).filter((c) => c.y < l.band.y + l.band.h).map((c) => c.x), ...(now?.tune === undefined || l.phone === true ? [] : [tuneAt(l) - TUNE_HALF * l.u]));
  return { ...l.band, w: right - 8 * l.u - l.band.x };
}

/** Its letters, its widest and the least it needs beside the band, its one line where it hangs under it, its margins and how far it reaches under the band's edge, in parts of the screen's u. */
const SLIP = { letters: 21, wide: 230, least: 170, line: 420, tall: 32, pad: 12, under: 12 } as const;
/** How much of the band's height it has beside it; how wide a letter of his hand is, in parts of its size, and how tall a row (theme/found.ts). */
const TALL = 0.84, HAND = { wide: 0.47, spare: 0.5, row: 1.12 } as const;
/** How far down the band's shadow falls on what hangs under it. */
const SHADE = 6;
/** In ms from where the stamp begins to fall: the slip before is gone as the band has taken the blow, then the new one starts out, and is whole before the stamp's time is over (durations.ts `stepFilled`). */
const GONE = STAMP + 60, OUT = GONE + 30, WHOLE = OUT + 240;

/** The left edge of what lies at the top right in a fight, what he keeps and the buttons (His.tsx, Corner.tsx), where it stands as high as the band's strip. Regression (a reader, 2026-12-24): beside the long file of the Night Exchange the slip lay on the casebook's button. */
export const keptFrom = (strip: Rect, kept: readonly Pick<DOMRect, "left" | "top" | "bottom" | "width">[]): number =>
  Math.min(strip.x + strip.w, ...kept.filter((r) => r.width > 0 && r.top < strip.y + strip.h && r.bottom > strip.y).map((r) => r.left - 8));

/** How wide a slip has to be beside a band so tall for all its words to be on it. */
export const wordsNeed = (words: string, tall: number, size: number, u: number): number =>
  (lettersIn(words, Math.max(1, Math.floor((TALL * tall) / (HAND.row * size)))) + HAND.spare) * HAND.wide * size + (SLIP.under + 2 * SLIP.pad) * u;

/**
 * Whether the slips have the room they need beside the band, up to `right`, or hang under it, and how wide each is there.
 * Regression (a phone, 2026-12-25): two at once shared the room alike, and the longer lost its first row and its last.
 */
export function besideBand(from: number, right: number, needs: readonly number[], u: number): { readonly down: boolean; readonly w: readonly number[] } {
  const least = needs.map((n) => Math.max(n, SLIP.least * u));
  const spare = (right - from - least.reduce((a, b) => a + b, 0)) / needs.length;
  return { down: spare < 0, w: least.map((w) => w + Math.max(0, Math.min(spare, SLIP.wide * u - w))) };
}

/**
 * Where a slip that hangs under the band begins: right of the sign of the fight's rule where that hangs there, and of his health, which hangs there on a phone.
 * Regression (somebody new to the Other Mr. Sloane, 2026-12-24): "He signed it" lay under his health for the rest of the fight.
 */
export const hangsFrom = (corner: number, sign: number, health: Rect | undefined, u: number): number =>
  Math.max(corner, sign, health === undefined ? 0 : health.x + health.w) + SLIP.pad * u;

/**
 * A slip that hangs under the band at `at`, its first `head` blank: in one row, or in as few as end before the signs over the foes.
 * On a phone with four on the stage its end lay under the first one's sign (2026-12-25).
 */
export function hung(words: string, at: { readonly x: number; readonly y: number; readonly head: number }, signs: readonly Rect[], size: number, u: number, larger: number): Rect & { readonly rows: number } {
  const box = (rows: number) => ({ rows, x: at.x, y: at.y, w: (lettersIn(words, rows) + HAND.spare) * HAND.wide * size + 2 * SLIP.pad * u, h: SLIP.tall * larger * u + at.head + (rows - 1) * HAND.row * size });
  const clear = (b: Rect): boolean => signs.every((s) => s.x + s.w < b.x || s.x > b.x + b.w || s.y > b.y + b.h || s.y + s.h < b.y);
  const all = [1, 2, 3, 4].map(box);
  return all.find(clear) ?? all[0]!;
}

export function FoundSlip(props: { readonly told: readonly (readonly Told[])[]; /** fx.ts `sinceStamp`. */ readonly since: (step: StepKey) => number | null; readonly panel: RefObject<HTMLDivElement | null>; /** The band's corner, and how far right the strip is empty. */ readonly room: Rect; /** Where his health hangs under the band. */ readonly health: Rect | undefined; /** The signs over the foes. */ readonly signs: readonly Rect[]; readonly fit: number; readonly u: number; readonly phone: boolean; readonly reduced: boolean }) {
  const { told, since, panel, room, fit, u } = props;
  const his = useTextPx(), larger = useTextFactor();
  // The right edge and height of what it comes out from under: the band, or what stands beside it, the sign of the fight's
  // rule and the list of what the case pays (Says.tsx). Measured again after the paint, for the list finds its place after its first drawing.
  const [edge, setEdge] = useState<{ readonly x: number; readonly h: number; readonly full: number; readonly ruled: boolean; readonly right: number; readonly hangs: number; readonly head: number } | null>(null);
  const last = told.at(-1);
  const measure = () => {
    const el = panel.current;
    if (el === null) return;
    // What stands beside it, one after another: the sign of the fight's rule, and the list.
    const beside = [...el.querySelectorAll<HTMLElement>("[data-region=rule-sign], [data-region=pays]")].filter((e) => e.offsetLeft >= el.offsetWidth - 1);
    const x = room.x + Math.max(el.offsetWidth * fit, ...beside.map((e) => e.offsetLeft * fit + e.getBoundingClientRect().width));
    const h = Math.min(el.offsetHeight, ...beside.map((e) => (e.dataset["region"] === "pays" ? e.offsetHeight : el.offsetHeight))) * fit;
    // The yellow slip with the fight's rule (Says.tsx), while it is out: this one keeps clear of it, under it or under the band.
    const rule = el.querySelector<HTMLElement>("[data-region=says][data-out]");
    const ruled = rule?.dataset["beside"] === "true";
    const full = el.offsetHeight * fit + (rule === null || ruled ? 0 : rule.offsetHeight);
    // On a phone the rule's sign hangs under the file by itself: the slip starts right of it there.
    const sign = el.querySelector<HTMLElement>("[data-region=rule-sign][data-apart]");
    // And right of the list of what the case pays, where that hangs under the band too.
    const list = [...el.querySelectorAll<HTMLElement>("[data-region=pays]")].filter((e) => e.offsetLeft < el.offsetWidth - 1);
    const right = keptFrom(room, [...document.querySelectorAll(".fight-kept, [data-region=corner]")].map((e) => e.getBoundingClientRect()));
    // Under the band itself lie its shadow and the tags of what its steps do, on the slip's blank head. Regression (a first player on a
    // phone, 2026-12-24): "Envelopes from Crown Hill" was read through a tag, and the wine's year had its upper edge under the file.
    const foot = el.getBoundingClientRect().bottom;
    const head = Math.max(SHADE * u, ...(full > el.offsetHeight * fit ? [] : [...el.querySelectorAll(".enc-tab")].map((e) => e.getBoundingClientRect().bottom - foot + 2)));
    // And right of the Habits in play, where the first of them stands as high as it hangs. Regression (somebody who had won,
    // 2026-12-25, the Quiet House): "Everyone came for a week" lay half under his Bad Temper.
    const low = foot + (last?.length ?? 1) * (SLIP.tall * larger * u + head);
    const habits = [...document.querySelectorAll<HTMLElement>("[data-region=in-play]")].filter((e) => e.offsetWidth > 0 && e.getBoundingClientRect().top < low);
    const hangs = Math.max(0, ...[...(sign === null ? [] : [sign]), ...list, ...habits].map((e) => e.getBoundingClientRect().right));
    if (edge === null || Math.abs(edge.head - head) > 0.5 || Math.abs(edge.x - x) > 0.5 || Math.abs(edge.h - h) > 0.5 || Math.abs(edge.full - full) > 0.5 || edge.ruled !== ruled || Math.abs(edge.right - right) > 0.5 || Math.abs(edge.hangs - hangs) > 0.5) setEdge({ x, h, full, ruled, right, hangs, head });
  };
  useLayoutEffect(measure);
  useEffect(measure);
  const stamping = last === undefined ? null : since(last[0]!.key);
  const starts = last === undefined ? 0 : last.filter((t) => (since(t.key) ?? 0) >= OUT).length;
  const had = useRef(0);
  useEffect(() => {
    if (starts > had.current) sound("fly");
    had.current = starts;
  }, [starts]);
  if (last === undefined || edge === null) return null;
  const out = (k: StepKey): number => {
    const ms = since(k);
    return ms === null ? 1 : ease((ms - OUT) / (WHOLE - OUT));
  };
  const before = told.at(-2);
  const leaving = stamping !== null && stamping < GONE && before !== undefined;
  const slips = leaving ? before : last;
  const from = edge.x - SLIP.under * u;
  const size = Math.max(his(SLIP.letters) * u, props.phone ? his(PHONE.text) : 0);
  const { down: tight, w: beside } = besideBand(from, edge.right, slips.map((s) => wordsNeed(s.text, edge.h, size, u)), u * larger);
  const down = edge.ruled || tight;
  let next = room.y + edge.full - 2;
  const under = (text: string) => {
    const b = hung(text, { x: hangsFrom(room.x, edge.hangs, props.health, u), y: next, head: edge.head }, props.signs, size, u, larger);
    next += b.h;
    // In one row it is as wide as its words are, whatever they were reckoned at.
    return b.rows === 1 ? { left: b.x, top: b.y, width: Math.max(SLIP.line * larger * u, b.w), height: b.h, whiteSpace: "nowrap" as const } : { left: b.x, top: b.y, width: b.w, height: b.h };
  };
  const paper = down ? { top: 0, height: "100%", padding: `${edge.head}px ${SLIP.pad * u}px 0` } : { top: `${50 * (1 - TALL)}%`, height: `${100 * TALL}%`, padding: `0 ${SLIP.pad * u}px 0 ${(SLIP.under + SLIP.pad) * u}px` };
  return (
    <>
      {slips.map((slip, i) => {
        const shown = leaving ? Math.min(out(slip.key), 1 - (stamping / GONE) ** 2) : out(slip.key);
        const box = down
          ? under(slip.text)
          : { left: from + beside.slice(0, i).reduce((a, b) => a + b, 0), top: room.y, width: beside[i]!, height: edge.h };
        return (
          // The pay list may come up beside the band while he reads: the slip is pushed along by it, and does not jump.
          <div key={slip.key} data-back={props.phone && down ? "true" : undefined} style={{ position: "absolute", ...box, transition: props.reduced || down ? undefined : "left 0.18s ease-out", overflow: "hidden", pointerEvents: "none", zIndex: "var(--z-live)", filter: "drop-shadow(3px 3px 0 var(--shadow))" }}>
            {shown > 0 && (
              <div className="enc-found" data-found-step={slip.key} role="status" style={{ left: 0, maxWidth: "100%", ...paper, fontSize: size, transform: `${down ? `translateY(${(shown - 1) * 102}%)` : `translateX(${(shown - 1) * 102}%)`} rotate(${down ? 0 : 0.7}deg)` }}>
                {slip.text}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
