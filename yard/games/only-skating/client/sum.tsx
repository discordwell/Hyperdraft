// The landing's sum, drawn (engines.md "The sum"): points times a multiplier, and what the multiplier is made of, each in
// its symbol: "1, tricks 4 +1, spins 2 +0.5, kinds 3 +1". Every number is the landing's own (mechanics/line/landing.ts), so
// what stands by the line at rest, what counts up as she lands and what hits are one.
//
// - `SumParts`: the multiplier's parts in symbols; `partsSaid`: the same in words, for a hover and a screen reader.
// - `LandingCount`: a landing played back (playback.ts): beside her, the points and the multiplier climb as she does each
//   trick again, the trick's own part said over them; then the whole sum slams on, as big as the landing is, and goes with
//   the blow. With motion off it stands finished until the hit.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { KIND_WORD, numberWord } from "../mechanics/line/words.ts";
import type { LandingItem, TimesPart } from "../mechanics/types.ts";
import { type Playback, type PlayedStep, landingOn, playbackOf, stepAt } from "./playback.ts";
import type { GlyphName, Landed, SkateObs } from "./shape.tsx";

/** The names a number takes from a million on, each a thousand of the one before. */
const BIG = ["million", "billion", "trillion", "quadrillion", "quintillion"] as const;
/** Its first `digits` figures, cut and not rounded up: 999,999 is never written as a million. */
const cut = (x: number, digits: number): string => {
  const places = Math.max(0, digits - String(Math.floor(x)).length);
  return String(Math.floor(x * 10 ** places + 1e-6) / 10 ** places);
};
const power = (x: number): string => x.toExponential(1).replace("e+", "e");

/**
 * A number of the line as the screen writes it, six signs at most however big it grows: two places at most and none it
 * does not need, whole from a thousand on, and from a hundred thousand its first three figures ("123K", "19.4M", "1.63T").
 */
export function figure(x: number): string {
  const at = Math.abs(x);
  if (at < 1000) return String(Number(x.toFixed(2)));
  if (at < 100_000) return String(Math.round(x));
  if (at >= 1e15) return power(x);
  const thousands = Math.floor(Math.log10(at) / 3);
  return `${x < 0 ? "-" : ""}${cut(at / 1000 ** thousands, 3)}${"KMBT"[thousands - 1]}`;
}
/** Whether `figure` writes a number whole: only then does the screen's figure stand for the engine's (page.ts `valueOf`). */
export const wholeFigure = (x: number): boolean => figure(x) === String(x);

/** What a landing deals where there is room to say it: whole under a million, then "1.6 trillion". */
export function said(x: number): string {
  if (x < 1e6) return String(x);
  if (x >= 1e21) return power(x);
  const thousands = Math.floor(Math.log10(x) / 3);
  return `${cut(x / 1000 ** thousands, 2)} ${BIG[thousands - 2]}`;
}
/** A number with nothing left out, "1,635,346,776,602"; past what can be counted out so, as it is said. */
export const whole = (x: number): string => (x < 1e15 ? x.toLocaleString("en-US") : said(x));

const PART_GLYPH: Readonly<Record<Exclude<TimesPart["what"], "most">, GlyphName>> = { tricks: "trick", spin: "spin", kinds: "otherkind", grip: "grip", flips: "flip", rides: "ride", cards: "deck", crowd: "crowd" };
const PART_WORD: Readonly<Record<TimesPart["what"], { readonly one: string; readonly many: string }>> = { tricks: { one: "trick", many: "tricks" }, spin: KIND_WORD.spin, kinds: { one: "kind", many: "kinds" }, grip: { one: "Grip", many: "Grip" }, flips: KIND_WORD.flip, rides: { one: "ride", many: "rides" }, cards: { one: "cards", many: "cards" }, crowd: { one: "for the crowd", many: "for the crowd" }, most: { one: "at most", many: "at most" } };

/** The multiplier's parts in words: "1, four tricks +1, two spins +0.5, three kinds +1". */
export const partsSaid = (parts: readonly TimesPart[]): string => ["1", ...parts.map((p) => (p.what === "most" ? `and no more than ${p.n}` : p.what === "cards" ? `cards +${figure(p.adds)}` : `${numberWord(p.n)} ${p.n === 1 ? PART_WORD[p.what].one : PART_WORD[p.what].many} +${figure(p.adds)}`))].join(", ");

/**
 * The multiplier's parts in symbols, the 1 it starts at first: how many of each, and what they add. (2026-12-21, the
 * owner's wording for it: "x3.5: 1, four tricks +1, two spins +0.5, three kinds +1", in symbols where symbols exist.)
 */
export function SumParts(props: { readonly parts: readonly TimesPart[]; readonly glyph?: number; readonly style?: CSSProperties }) {
  const size = props.glyph ?? 16;
  return (
    <span data-sum={partsSaid(props.parts)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.55), lineHeight: 1, whiteSpace: "nowrap", ...props.style }}>
      <span>1</span>
      {props.parts.map((p) => p.what === "most" ? (
        <span key={p.what} style={{ color: "var(--hot)" }}>{`\u2264${p.n}`}</span>
      ) : (
        <span key={p.what} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2) }}>
          <Glyph name={PART_GLYPH[p.what]} size={size} />
          {p.what !== "cards" && <span>{figure(p.n)}</span>}
          <span style={{ color: "var(--game-spin)" }}>+{figure(p.adds)}</span>
        </span>
      ))}
    </span>
  );
}

/** The time into a replay's moment, ms at Normal, read every frame while `at` is given; null once that replay is over. */
export function useSince(at: Pick<Landed, "replay" | "at"> | null): number | null {
  const store = useStore();
  const [, frame] = useState(0);
  const on = at !== null;
  useEffect(() => {
    if (!on) return;
    let watching = true;
    store.clock.loop(() => {
      if (watching) frame((n) => n + 1);
      return watching;
    });
    return () => {
      watching = false;
    };
  }, [store, on]);
  const p = store.replayer.progress();
  return at === null || p === null || p.replay !== at.replay ? null : (p.t - at.at) / (p.factor || 1);
}

/** What comes into the sum after the multiplier and the plain points, as the landing says it: "× 1.33 for Blood In". */
const LATER: ReadonlySet<LandingItem["what"]> = new Set(["part", "blessing", "board", "mark", "sand"]);

export const INK_EDGE = "0 0 3px var(--ink), 0 2px 0 var(--ink), 2px 0 0 var(--ink), -2px 0 0 var(--ink), 0 -2px 0 var(--ink)";
export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** Slams on from `big` times its size. */
export const slam = (ms: number, big: number): number => 1 + (big - 1) * (1 - clamp01(ms / 120)) ** 2;

/**
 * The count beside her at `at` (its left, and the middle of its number), `unit` its size against a desk's. Nothing of it
 * takes a press: a press anywhere skips to the blow.
 */
export function LandingCount(props: { readonly landed: Landed | null; readonly obs: SkateObs; readonly at: { readonly x: number; readonly y: number }; readonly unit?: number; /** The room right of `at`, in px: the longest number stays on the stage. */ readonly room: number }) {
  const level = levelOf(useSnap().shell.settings.motion);
  const t = useSince(props.landed);
  if (props.landed === null || t === null) return null;
  const landing = props.landed.own ?? landingOn(props.obs, props.landed.foe);
  if (landing === null || landing.tally.length === 0) return null;
  const p = playbackOf(landing, level);
  const gone = level === "off" ? 0 : clamp01((t - p.hit) / 160);
  if (t < 0 || t >= p.hit + (level === "off" ? 0 : 160)) return null;
  const u = props.unit ?? 1;
  const i = stepAt(p, t);
  return (
    <div data-landing-count="" aria-hidden="true" style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", pointerEvents: "none", color: "var(--paper)", textShadow: INK_EDGE, whiteSpace: "nowrap", opacity: 1 - gone, transform: gone > 0 ? `translateX(${Math.round(60 * gone * u)}px)` : undefined }}>
      {i === null ? <Whole p={p} t={t} u={u} room={props.room} still={level === "off"} /> : <Climb p={p} i={i} t={t} u={u} name={nameOf(props.obs, p.steps[i]!)} />}
    </div>
  );
}

/** A trick's name as her deck has it. */
const nameOf = (o: SkateObs, s: PlayedStep): string => o.run.deck.find((c) => (c.uid as number) === s.uid)?.name ?? "";

type SumSoFar = { readonly points: number; readonly times: number; readonly plain: number };
/** A sum with one number in it is that number: an ollie on its own is "6", with nothing to work out. */
const oneNumber = (s: SumSoFar): boolean => s.times === 1 && (s.points === 0 || s.plain === 0);

/** "12 × 2.75 + 6": the sum so far. `pop` scales the numbers that just changed. */
function Sum(props: { readonly s: SumSoFar; readonly px: number; readonly pop?: number }) {
  const { s, px } = props;
  return (
    <div className="display" style={{ display: "flex", alignItems: "baseline", gap: px * 0.22, fontSize: px, lineHeight: 1, transform: `scale(${props.pop ?? 1})`, transformOrigin: "0 60%" }}>
      {(s.points > 0 || s.plain === 0) && <span>{figure(s.points)}</span>}
      {s.times !== 1 && s.points > 0 && <span style={{ color: "var(--game-spin)" }}>×{figure(s.times)}</span>}
      {s.plain > 0 && <span>{s.points > 0 ? `+${figure(s.plain)}` : figure(s.plain)}</span>}
    </div>
  );
}

/** The count at one trick: its name and what it puts in, the sum so far, and what the multiplier is made of so far. */
function Climb(props: { readonly p: Playback; readonly i: number; readonly t: number; readonly u: number; readonly name: string }) {
  const { p, i, u } = props;
  const s = p.steps[i]!;
  const from = i > 0 ? p.steps[i - 1]! : p.landing.tally.length > p.steps.length ? p.landing.tally[p.landing.tally.length - p.steps.length - 1]! : { points: 0, times: 1, plain: 0 };
  const put = s.points - from.points + s.plain - from.plain;
  const more = s.times - from.times;
  return (
    <>
      <div className="display" style={{ position: "absolute", left: 0, bottom: 34 * u, display: "flex", gap: 10 * u, alignItems: "baseline", fontSize: 20 * u, lineHeight: 1 }}>
        <span style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}>{props.name}</span>
        {put > 0 && <span>+{figure(put)}</span>}
        {more > 0.001 && <span style={{ color: "var(--game-spin)" }}>+{figure(more)}</span>}
      </div>
      <div style={{ position: "absolute", left: 0, top: -28 * u }}>
        <Sum s={s} px={52 * u} pop={slam(props.t - s.at, 1.28)} />
        {s.parts.length > 0 && <SumParts parts={s.parts} glyph={18 * u} style={{ marginTop: 8 * u, fontSize: 18 * u }} />}
      </div>
    </>
  );
}

/** A sign of the big number at its widest, in em of its size. */
const SIGN_EM = 0.62;

/**
 * The whole sum: the number she lands, the bigger the landing the bigger, and what it was made of over it; under it on a
 * phone, where the line stands over her and leaves the number less room to grow.
 */
function Whole(props: { readonly p: Playback; readonly t: number; readonly u: number; readonly room: number; readonly still: boolean }) {
  const { p, u, still } = props;
  const l = p.landing;
  const last = l.tally.at(-1)!;
  const phone = u < 1;
  const number = whole(l.deals);
  const px = Math.min((60 + (phone ? 20 : 100) * p.force) * u, props.room / (number.length * SIGN_EM));
  const later = l.items.filter((x) => LATER.has(x.what));
  const grow = still ? 1 : slam(props.t - p.sum, 1.5 + 0.5 * p.force) * (1 + 0.08 * p.force * clamp01((props.t - p.sum) / Math.max(1, p.hit - p.sum)));
  const top = phone ? -34 * u : -px * 0.5;
  const made = (
    <>
      {later.length > 0 && <span style={{ fontSize: 16 * u, lineHeight: 1 }}>{later.map((x) => x.words).join("  ")}</span>}
      {!phone && last.parts.length > 0 && <SumParts parts={last.parts} glyph={18 * u} style={{ fontSize: 18 * u }} />}
      {(later.length > 0 || !oneNumber(last)) && <Sum s={last} px={28 * u} />}
    </>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 0, ...(phone ? { top: top + px } : { bottom: px * 0.52 }), display: "flex", flexDirection: phone ? "row" : "column", gap: (phone ? 14 : 6) * u, alignItems: phone ? "center" : undefined }}>{made}</div>
      <div data-landing-sum={l.deals} className="display" style={{ position: "absolute", left: 0, top, fontSize: px, lineHeight: 1, transform: `scale(${grow})`, transformOrigin: "0 50%", color: p.force > 0.45 ? "var(--game-spin)" : "var(--paper)" }}>
        {number}
      </div>
    </>
  );
}
