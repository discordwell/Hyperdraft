// The landing's sum, drawn (engines.md "The sum"): points times a multiplier, and what the multiplier is made of, each in
// its symbol: "1, two spins +1, a grind +0.25, the two of them +0.5". Every number is the landing's own (mechanics/line/landing.ts), so
// what stands by the line at rest, what counts up as she lands and what hits are one. With nothing on the line there is no
// sum: "Two numbers stand alone and say nothing of what they are" (the owner, 2026-12-23).
//
// - `SumParts`: the multiplier's parts in symbols; `partsSaid`: the same in words, for a hover and a screen reader.
// - `LandingCount`: a landing played back (playback.ts): beside her, the points and the multiplier climb as she does each
//   trick again, the trick's own part said over them; then the whole sum slams on, as big as the landing is, flies down
//   with her and is, on the blow's own frame, the number on whom she hit (`BlowMarks`, drawn by the shell). With motion off
//   it stands finished until the hit.

import type { CSSProperties, ReactNode } from "react";
import { Fragment, useEffect, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { KIND_WORD, numberWord } from "../mechanics/line/words.ts";
import type { Gives, LandingItem, TimesPart } from "../mechanics/types.ts";
import { look } from "./art.tsx";
import { growsBy } from "./brought.ts";
import { CardPicture } from "./card-plus.tsx";
import { Splash } from "./cost.tsx";
import type { thingGlyph } from "./place-marks.ts";
import { HourFlies } from "./hour.tsx";
import { HOUR, type Playback, type PlayedStep, forceOf, landingOn, madeOf, placeTimes, playbackOf, stepAt } from "./playback.ts";
import { wouldCome } from "./num.tsx";
import { PieceMark, TimesPlate, piecePx, timesPx } from "./piece.tsx";
import type { End, FightLayout, GlyphName, Kind, Landed, SkateObs } from "./shape.tsx";
import { FIG, KINDS, VALUE, handsOf, kindGlyph } from "./shape.tsx";
import { KIND_INK } from "./skin.tsx";
import { unit } from "./unit.ts";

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

/** What adds to the multiplier and is no symbol of the bar, by its sign. */
const PART_GLYPH = { grip: "grip", rides: "ride", crowd: "crowd", closing: "closing", plain: "plain", hour: "at-hour" } as const satisfies Partial<Record<TimesPart["what"], GlyphName | ReturnType<typeof thingGlyph>>>;
/** What cards of hers add by their own words, and nothing on the bar does: it is told by the card, and not by what it counts. */
type OfCards = "cards" | "styles" | "hand";
const ofCards = (what: TimesPart["what"]): what is OfCards => what === "cards" || what === "styles" || what === "hand";
const PART_WORD: Readonly<Record<Exclude<TimesPart["what"], OfCards | "most">, { readonly one: string; readonly many: string }>> = { tricks: { one: "trick", many: "tricks" }, spin: KIND_WORD.spin, kinds: { one: "kind", many: "kinds" }, grip: { one: "Grip", many: "Grip" }, flips: KIND_WORD.flip, rides: { one: "ride", many: "rides" }, crowd: { one: "for the crowd", many: "for the crowd" }, closing: { one: "closing in", many: "closing in" }, plain: { one: "plain card", many: "plain cards" }, hour: { one: "o'clock", many: "o'clock" } };

/** The multiplier's parts in words, what a card or a part of hers gives by its name: "1, four tricks +1, two spins +0.5, three kinds +1, Steeze +14". */
export const partsSaid = (parts: readonly TimesPart[]): string =>
  [
    "1",
    ...parts.flatMap((p) => {
      if (p.what === "most") return [`and no more than ${p.n}`];
      const from = p.from ?? [], anybody = p.adds - from.reduce((n, g) => n + g.adds, 0);
      const of = ofCards(p.what) ? "cards" : `${numberWord(p.n)} ${p.n === 1 ? PART_WORD[p.what].one : PART_WORD[p.what].many}`;
      return [...(Math.abs(anybody) > 1e-9 ? [`${of} +${figure(anybody)}`] : []), ...from.map((g) => `${g.name} +${figure(g.adds)}`)];
    }),
  ].join(", ");

/** What one kind of trick brings to the multiplier, however it brings it: how many of it lie on the bar, and what they add. One counted that lies nowhere there (a blessing's spin) is in what they add. */
export type KindPart = { readonly kind: Kind; readonly n: number; readonly adds: number };
/**
 * The multiplier's parts by what lies on the bar: each kind with all it adds, what the kinds add together, and what is no
 * symbol. They add up to what `parts` do. A reader of the parts as they are said ("four tricks +1, two spins +0.5") looked
 * for four tricks and two spins beside each other on the bar, and asked what the board's sign counts (2026-12-23).
 */
export function byKind(parts: readonly TimesPart[]): { readonly kinds: readonly KindPart[]; readonly together: number; readonly given: readonly Gives[]; readonly rest: readonly TimesPart[] } {
  const of = parts.find((p) => p.what === "tricks"), adds = (what: TimesPart["what"]): number => parts.find((p) => p.what === what)?.adds ?? 0;
  const kinds = KINDS.map((kind): KindPart => {
    const n = of?.of?.[kind] ?? 0;
    return { kind, n, adds: (of === undefined ? 0 : (n * of.adds) / of.n) + (kind === "spin" ? adds("spin") : kind === "flip" ? adds("flips") : 0) };
  });
  return { kinds: kinds.filter((k) => k.n > 0 || k.adds !== 0), together: adds("kinds"), given: givenBy(parts), rest: parts.filter((p) => p.what in PART_GLYPH || p.what === "most") };
}

/** What single cards of hers give, the most first; last, with no name, what none of them is known to have given. */
function givenBy(parts: readonly TimesPart[]): readonly Gives[] {
  const of = parts.filter((p) => ofCards(p.what)), out = new Map<string, Gives>();
  for (const g of of.flatMap((p) => p.from ?? [])) out.set(g.name, { ...g, adds: (out.get(g.name)?.adds ?? 0) + g.adds });
  const named = [...out.values()].sort((a, b) => b.adds - a.adds), left = of.reduce((n, p) => n + p.adds, 0) - named.reduce((n, g) => n + g.adds, 0);
  return Math.abs(left) > 1e-9 ? [...named, { key: "", name: "", adds: left }] : named;
}
/** The picture of a card that gives, as small as a sign. */
function Giver(props: { readonly by: Gives; readonly size: number }) {
  const art = props.by.key === "" ? null : look.cardArt(props.by.key), w = props.size * 1.6, h = props.size * 1.2;
  return art === null ? <Glyph name="deck" size={props.size} /> : <span data-gives={props.by.key} style={{ position: "relative", width: w, height: h, borderRadius: 3, overflow: "hidden", flex: "none" }}><CardPicture of={{ art, fixed: props.by.fixed === true }} w={w} h={h} /></span>;
}

/** The hit they close in with, where it is on her side for once: the number and the burst it has where riding on is priced (cost.tsx), so that they are one number. */
export const ClosingHit = (props: { readonly n: number; readonly h: number; /** How many times over it is added, said where that is more than once. */ readonly by?: number }) => (
  <span data-closing-adds={props.n} style={{ ...unit(1), display: "inline-flex", alignItems: "center" }}>
    <Splash w={props.h * (props.n > 99 ? 1.5 : 38 / 34)} h={props.h} f={props.h * (25 / 34)} star={1}>{figure(props.n)}</Splash>
    {(props.by ?? 1) > 1 && <span style={{ fontSize: props.h * 0.62, color: "var(--game-spin)", textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink)" }}>×{props.by}</span>}
  </span>
);

/** Four of a kind are an Ultimate, and as many signs are drawn; past that a sign and how many. */
const SIGNS = 4;

/**
 * What the multiplier is made of, in signs, the 1 it starts at first: each kind on the bar, a sign for each that lies
 * there, and what they add; the kinds' signs together with what they add for being so many; then the card that gives the
 * most, by its picture (2026-12-23: a multiplier of 27 before a card was played, 14 of it from one Style, and nothing said
 * which), and what the others give together; then what is no symbol.
 * (2026-12-21, the owner's wording for it: "x3.5: 1, four tricks +1, two spins +0.5, three kinds +1", which `partsSaid`
 * says under the pointer.) `was`: what it is made of now, where `parts` is what a card looked at would make it: what comes
 * with the card is in its light. `of`: what stands round a kind (the kerb's words for it).
 */
export function SumParts(props: { readonly parts: readonly TimesPart[]; readonly was?: readonly TimesPart[] | undefined; readonly glyph?: number; readonly style?: CSSProperties; readonly of?: (k: KindPart, signs: ReactNode) => ReactNode }) {
  const size = props.glyph ?? 16;
  const { kinds, together, given, rest } = byKind(props.parts), was = props.was === undefined ? null : byKind(props.was);
  const adds = (x: number, before: number | undefined): ReactNode => <span style={was !== null && before !== x ? wouldCome() : { color: "var(--game-spin)" }}>+{figure(x)}</span>;
  const signs = (k: KindPart): ReactNode => {
    // One sign at the least: a spin that a blessing counts lies nowhere on the bar.
    const drawn = (x: KindPart | undefined): number => (x === undefined ? 0 : Math.max(1, x.n)), had = drawn(was === null ? k : was.kinds.find((x) => x.kind === k.kind));
    return k.n > SIGNS ? (
      <>
        <Glyph name={kindGlyph(k.kind)} size={size} />
        <span {...(props.of !== undefined && was === null ? { "data-value-of": VALUE.bar(k.kind) } : {})} style={had === k.n ? {} : wouldCome()}>{k.n}</span>
      </>
    ) : (
      Array.from({ length: drawn(k) }, (_, i) => <Glyph key={i} name={kindGlyph(k.kind)} size={size} style={{ ...(i === 0 ? {} : { marginLeft: size * -0.12 }), ...(i < had ? {} : wouldCome()) }} />)
    );
  };
  return (
    <span data-sum={partsSaid(props.parts)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.55), lineHeight: 1, whiteSpace: "nowrap", ...props.style }}>
      <span>1</span>
      {kinds.map((k) => {
        const each = (
          <span key={k.kind} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.12) }}>
            {signs(k)}
            {k.adds !== 0 && adds(k.adds, was?.kinds.find((x) => x.kind === k.kind)?.adds)}
          </span>
        );
        return props.of === undefined ? each : <Fragment key={k.kind}>{props.of(k, each)}</Fragment>;
      })}
      {together !== 0 && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.12) }}>
          {kinds.filter((k) => k.n > 0).map((k, i) => <Glyph key={k.kind} name={kindGlyph(k.kind)} size={size} style={i === 0 ? {} : { marginLeft: size * -0.12 }} />)}
          {adds(together, was?.together)}
        </span>
      )}
      {[given.slice(0, 1), given.slice(1)].map((of, i) => {
        const sum = (x: readonly Gives[]): number => x.reduce((n, g) => n + g.adds, 0);
        const before = i === 0 ? was?.given.find((g) => g.name === of[0]?.name)?.adds : was === null ? undefined : sum(was.given.filter((g) => g.name !== given[0]?.name));
        return of.length === 0 ? null : (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2) }}>
            {i === 0 ? <Giver by={of[0]!} size={size} /> : <Glyph name="deck" size={size} />}
            {adds(sum(of), before)}
          </span>
        );
      })}
      {rest.map((p) => p.what === "most" ? (
        <span key={p.what} style={{ color: "var(--hot)" }}>{`\u2264${p.n}`}</span>
      ) : (
        <span key={p.what} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2) }}>
          <Glyph name={PART_GLYPH[p.what as keyof typeof PART_GLYPH]} size={size} />
          {p.what === "closing" ? <ClosingHit n={p.n} h={size * 1.5} {...(p.n > 0 ? { by: p.adds / p.n } : {})} /> : p.what === "hour" ? null : <span>{figure(p.n)}</span>}
          {adds(p.adds, was?.rest.find((x) => x.what === p.what)?.adds)}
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
  return at === null ? null : sinceOf(store, at);
}
/** The same at any moment, for what is not written on the page: null once its replay is over. */
export function sinceOf(store: ReturnType<typeof useStore>, at: Pick<Landed, "replay" | "at">): number | null {
  const p = store.replayer.progress();
  return p === null || p.replay !== at.replay ? null : (p.t - at.at) / (p.factor || 1);
}

/** What comes into the sum after the multiplier and the plain points, as the landing says it: "× 1.33 for Blood In". */
const LATER: ReadonlySet<LandingItem["what"]> = new Set(["part", "blessing", "board", "place", "mark", "sand"]);

export const INK_EDGE = "0 0 3px var(--ink), 0 2px 0 var(--ink), 2px 0 0 var(--ink), -2px 0 0 var(--ink), 0 -2px 0 var(--ink)";
export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** Slams on from `big` times its size. */
export const slam = (ms: number, big: number): number => 1 + (big - 1) * (1 - clamp01(ms / 120)) ** 2;

/** The count's numbers while it climbs, in px at a desk. */
const COUNT = 52;
/** A blow's number at `force`, in px at a desk: `least` and what the biggest landing adds, and hers on a foe never under `floor`: the smallest sum is a third larger than the count it comes out of. */
const BLOW = { least: 44, more: 116, floor: Math.ceil((COUNT * 4) / 3) } as const;
/** From this force on a landing is a big one: its number is gold, and what it was made of stands over it. */
const BIG_FROM = 0.45;
const isBig = (p: Pick<Playback, "force">): boolean => p.force > BIG_FROM;
/** A sign of the big number at its widest, in em of its size. */
const SIGN_EM = 0.62;
/** The size of a number of so many signs at `force`, no wider than `room`. */
export const blowPx = (force: number, signs: number, unit: number, room: number): number => Math.min(Math.max(BLOW.floor, BLOW.least + BLOW.more * force) * unit, room / (signs * SIGN_EM));

/** Where a blow's number stands on a figure: at the chest, a little away from whoever struck it (`side`: 1 for one struck from the left). */
export const chestOf = (f: { readonly feet: Point; readonly height: number; readonly holds?: true }, side: 1 | -1): Point => (f.holds === true ? { x: f.feet.x, y: f.feet.y - f.height * UNDER } : { x: f.feet.x + side * Math.min(24, f.height * 0.1), y: f.feet.y - f.height * 0.62 });
/** How high that is on whoever holds numbers of his own up beside his head (hammers.ts), in his heights: a blow's stands under them, however wide it is. */
const UNDER = 0.37;
/** Foe `uid`'s in a layout, or null for one with no place in it. */
export const chestIn = (l: Pick<FightLayout, "foes">, uid: number): Point | null => {
  const f = l.foes.find((x) => x.uid === uid);
  return f === undefined ? null : chestOf(f, 1);
};
/** On a phone a number is half as large as the man it is on: so much of his height further to the side she does not come from, so that it lies on neither his face nor her. */
const ASIDE = 0.18;
const blowOn = (f: FightLayout["foes"][number], u: number): Point => { const at = chestOf(f, 1); return u < 1 && f.holds !== true ? { ...at, x: at.x + ASIDE * f.height } : at; };
/** The width a number has there, its middle on the mark, on a page `wide`. */
const roomAt = (at: Point, wide: number): number => 2 * Math.max(40, Math.min(at.x, wide - at.x) - 8);

/** Where a foe's hand is as he holds something out to her, and how large that is, in his heights: from his feet, towards her and up. */
const HANDS = { ahead: 0.6, up: 0.6, w: 0.15, h: 0.15 } as const;

/**
 * The marks on everybody in the fight that the shell puts a blow's number on (`ATTR.blowsOn`), and how one looks there: as
 * the count's own sum does, with no minus sign; what she loses is rose.
 */
export function BlowMarks(props: { readonly layout: FightLayout; readonly wide: number; readonly unit?: number }) {
  const { layout: l, wide } = props, u = props.unit ?? 1, blows = '[data-fx="pop"]:is([data-fx-of="hit"], [data-fx-of="blocked"])';
  // From the top of each as far again under the middle of its number.
  const marks = [{ figure: FIG.hero, of: l.hero, at: chestOf(l.hero, -1) }, ...l.foes.map((f) => ({ figure: FIG.foe(f.uid), of: f, at: blowOn(f, u) }))].map((m) => ({ ...m, top: m.of.feet.y - m.of.height }));
  return (
    <>
      <style>{`${blows} { --game-pop-least: ${BLOW.least * u}px; --game-pop-more: ${BLOW.more * u}px; --game-pop-hot: var(--game-spin); --game-pop-edge: ${INK_EDGE}; color: var(--paper); }
${blows} [data-fx-sign] { display: none; }
[data-fx="pop"][data-fx-of="hit"]:not([data-fx-who="${FIG.hero}"]) { --game-pop-floor: ${BLOW.floor * u}px; }
[data-fx="pop"][data-fx-of="hit"][data-fx-who="${FIG.hero}"] { color: var(--game-rose); }`}</style>
      {marks.map(({ figure, at, top }) => {
        const w = roomAt(at, wide);
        return <span key={figure} data-blows-on={figure} aria-hidden="true" style={{ position: "absolute", left: at.x - w / 2, width: w, top, height: 2 * (at.y - top), pointerEvents: "none" }} />;
      })}
      {l.foes.map((f) => <span key={f.uid} data-zone={handsOf(f.uid)} aria-hidden="true" style={{ position: "absolute", left: f.feet.x - (HANDS.ahead + HANDS.w / 2) * f.height, top: f.feet.y - (HANDS.up + HANDS.h / 2) * f.height, width: HANDS.w * f.height, height: HANDS.h * f.height, pointerEvents: "none" }} />)}
    </>
  );
}

/** A number that lies on one of them while a landing is pointed at: `n`, as it is written, its middle, its size and the room it takes. */
type OnHim = { readonly uid: number; readonly n: number; readonly says: string; readonly at: Point; readonly px: number; readonly rect: Rect };
/** Between two of them, px at a desk. */
const BETWEEN = 10;
/**
 * While she points at a landing its number lies faintly on whoever it falls on, where the blow's own stands a moment later, and
 * what he leaves of it on the next it runs on to: what new players asked most was whether the number on LAND, which is what
 * it costs her, is what they do to him. Each is as large as that blow's own, or as he has room for: it lies on nobody else.
 */
export function willHit(l: Pick<FightLayout, "foes">, wide: number, u: number, end: Pick<End, "over"> | undefined): readonly OnHim[] {
  return (end?.over ?? []).flatMap(({ uid, n }): OnHim[] => {
    const f = l.foes.find((x) => x.uid === uid);
    if (f === undefined || n <= 0) return [];
    const at = blowOn(f, u), says = figure(n), next = Math.min(...l.foes.filter((x) => x !== f).map((x) => Math.abs(blowOn(x, u).x - at.x)));
    const px = blowPx(forceOf(n), says.length, u, Math.min(roomAt(at, wide), next - BETWEEN * u)), w = says.length * SIGN_EM * px;
    return [{ uid, n, says, at, px, rect: { x: at.x - w / 2, y: at.y - px / 2, w, h: px } }];
  });
}
/**
 * All of them at once. Regression (2026-12-25, a picture of the Two Brothers read by somebody new): they came one after
 * another, and so did the marks on the bars; for the third of a second before the next one came a landing that felled three
 * showed one of them down, and she chose by that.
 */
export function WillHit(props: { readonly hits: readonly OnHim[] }) {
  return props.hits.map(({ uid, n, says, at, px }) => (
    <span key={uid} className="display" aria-hidden="true" data-tip-clear="" data-will-hit={n} data-will-hit-who={uid} style={{ position: "absolute", left: at.x, top: at.y, transform: "translate(-50%, -50%)", fontSize: px, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: INK_EDGE, opacity: 0.72, pointerEvents: "none" }}>{says}</span>
  ));
}

/** A landing counted: `at` is beside her (the count's left, and the middle of its number), `unit` its size against a desk's, `on` whom she lands on, by uid: where its number stands on him, and `wide` the page. `thing`: where the place's own thing is, for a landing on that. */
type Counted = { readonly landed: Landed | null; readonly obs: SkateObs; readonly at: Point; /** The Town Clock's dial, where it stands. */ readonly dial?: Point | null; readonly unit?: number; readonly on: (uid: number) => Point | null; readonly thing?: Point | null; readonly wide: number; /** Where the first of them stands: what the multiplier is made of goes on in a second row before him. */ readonly until: number };

/** The landing being counted, how it is played back and how far that is; null with none. */
function useCount(props: Pick<Counted, "landed" | "obs">): { readonly p: Playback; readonly t: number; readonly level: Parameters<typeof playbackOf>[1] } | null {
  const level = levelOf(useSnap().shell.settings.motion);
  const t = useSince(props.landed);
  if (props.landed === null || t === null) return null;
  const landing = props.landed.own ?? landingOn(props.obs, props.landed.foe);
  return landing === null || landing.tally.length === 0 ? null : { p: playbackOf(landing, level), t, level };
}

/** What a phone keeps where the count climbs: it is gone from her first trick until the blow, or until the sum is gone from the thing it has landed on. */
export function MakesRoom(props: Pick<Counted, "landed" | "obs"> & { readonly children: ReactNode }) {
  const c = useCount(props), away = c !== null && c.t >= 0 && c.t < c.p.hit + (props.landed!.thing === true ? ON_THING + GOES_OFF : 0);
  return <div data-makes-room={away ? "gone" : ""} style={{ transition: "opacity 120ms linear", ...(away ? { opacity: 0 } : {}) }}>{props.children}</div>;
}

/** How long the whole sum stands on a thing of the place it has landed on, ms at Normal: read, and gone before the first of what comes out of that; and how long it takes to go. */
const ON_THING = 340, GOES_OFF = 160;

/**
 * The count beside her. Nothing of it takes a press: a press anywhere skips to the blow.
 */
export function LandingCount(props: Counted) {
  const c = useCount(props);
  if (props.landed === null || c === null) return null;
  const { p, t, level } = c;
  // On whom she hits, the shell draws it from the blow's own frame on. On a thing of the place it stands there a moment, all
  // she made, before that gives what it has; and one a card lands on them all goes off.
  const thing = props.landed.thing === true ? (props.thing ?? null) : null, on = level === "off" ? null : props.landed.foe === null ? thing : props.on(props.landed.foe);
  const stays = on !== null && on === thing ? ON_THING : 0, goes = level === "off" || (on !== null && on !== thing) ? 0 : GOES_OFF, gone = goes === 0 ? 0 : clamp01((t - p.hit - stays) / goes);
  if (t < 0 || t >= p.hit + stays + goes) return null;
  const u = props.unit ?? 1;
  const i = stepAt(p, t);
  const hour = p.steps.find((s) => s.hour !== undefined), far = hour === undefined ? 0 : (t - hour.at) / HOUR.flies + 1;
  return (
    <div data-landing-count="" aria-hidden="true" style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", pointerEvents: "none", color: "var(--paper)", textShadow: INK_EDGE, whiteSpace: "nowrap", opacity: 1 - gone, transform: gone === 0 ? undefined : on === null ? `translateX(${Math.round(60 * gone * u)}px)` : `translateY(${Math.round(-30 * gone * u)}px)` }}>
      {i === null ? <Whole p={p} t={t} u={u} room={props.until - props.at.x} wide={props.wide} at={props.at} on={on} still={level === "off"} /> : <Climb p={p} i={i} t={t} u={u} name={nameOf(props.obs, p.steps[i]!)} />}
      {hour !== undefined && props.dial != null && far > 0 && far < 1 && <HourFlies says={`${hour.hour}`} from={{ x: props.dial.x - props.at.x, y: props.dial.y - props.at.y }} to={{ x: 90 * u, y: 40 * u }} far={far} size={84 * u} ink="var(--game-spin)" />}
    </div>
  );
}

/** How far apart the four of an Ultimate light up, how long they stay after the last has with the blow, and how long they take to go, ms at Normal; how large each is and how far from the next, px at a desk. */
export const FOUR = { apart: 70, stays: 250, goes: 160, size: 46, gap: 8 } as const;

/**
 * An Ultimate, on the way down into it: the four of its kind come alight under the sum she flies in with, over it on a
 * phone, one after another, the last with the blow, and go up out of it as she rides on. With motion off they are there
 * until the blow has been read.
 */
export function FourLit(props: Counted) {
  const { landed, unit: u = 1 } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(landed);
  if (landed === null || landed.foe === null || t === null) return null;
  const kinds = props.obs.turn?.ends.find((e) => e.foe === landed.foe)?.ultimates ?? [];
  const landing = landed.own ?? landingOn(props.obs, landed.foe);
  if (kinds.length === 0 || landing === null || landing.tally.length === 0) return null;
  const p = playbackOf(landing, still ? "off" : "light"), size = FOUR.size * u, gap = FOUR.gap * u;
  const gone = still ? (t > p.hit + FOUR.stays ? 1 : 0) : clamp01((t - p.hit - FOUR.stays) / FOUR.goes);
  const sum = sumAt(p, Math.min(t, p.hit), { u, wide: props.wide, at: props.at, on: still ? null : props.on(landed.foe) });
  if (gone >= 1) return null;
  return (
    <div aria-hidden="true" data-four-lit="" style={{ position: "absolute", left: props.at.x + sum.left, top: props.at.y + (u < 1 ? sum.top - gap : sum.top + sum.px + gap), transform: `translate(${-50 * sum.way}%, ${u < 1 ? -100 : 0}%)`, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {kinds.map((k) => (
        <div key={k} style={{ display: "flex", gap, height: size + gap, translate: `0 ${-60 * u * gone * gone}px`, opacity: 1 - gone }}>
          {[0, 1, 2, 3].map((i) => {
            const since = still ? 120 : t - (p.hit - (3 - i) * FOUR.apart);
            return (
              <span key={i} style={{ width: size, visibility: since < 0 ? "hidden" : undefined, transform: `scale(${1 + 0.6 * (1 - clamp01(since / 120)) ** 2})`, filter: `drop-shadow(0 0 ${10 * u}px ${KIND_INK[k]}) drop-shadow(0 0 2px var(--ink))`, lineHeight: 0 }}>
                <Glyph name={kindGlyph(k)} size={size} />
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** A trick's name as her deck has it, or the step of the place she comes up by. */
function nameOf(o: SkateObs, s: PlayedStep): string {
  if (s.mark !== undefined) return `Step ${s.mark.on}`;
  if (s.hour !== undefined) return `${numberWord(s.hour)} o'clock`;
  const card = o.run.deck.find((c) => (c.uid as number) === s.uid);
  return card === undefined ? "" : cardLabel(card);
}

type SumSoFar = { readonly points: number; readonly times: number; readonly plain: number };
/** What the multiplier takes is in its gold, and what goes on after it in bone, as on the card and on the kerb. */
const MULTIPLIED: CSSProperties = { color: "var(--game-spin)" }, AFTER: CSSProperties = { color: "var(--game-bone)" };
/** A sum with one number in it is that number: an ollie on its own is "+6", with nothing to work out. */
const oneNumber = (s: SumSoFar): boolean => s.times === 1 && (s.points === 0 || s.plain === 0);

/** How large the multiplier is beside the points, as a share of them: from ×8 on it is the larger of the two. */
const beside = (times: number): number => timesPx(times) / 49;

/** "12 × 2.75 + 6": the sum so far. `pop` scales the numbers that just changed, `hit` the multiplier by itself. */
function Sum(props: { readonly s: SumSoFar; readonly px: number; readonly pop?: number; readonly hit?: number }) {
  const { s, px } = props;
  return (
    <div className="display" style={{ display: "flex", alignItems: "center", gap: px * 0.18, fontSize: px, lineHeight: 1, transform: `scale(${props.pop ?? 1})`, transformOrigin: "0 60%" }}>
      {(s.points > 0 || s.plain === 0) && <span style={MULTIPLIED}>{figure(s.points)}</span>}
      {s.times !== 1 && s.points > 0 && <TimesPlate says={`×${figure(s.times)}`} px={`${beside(s.times)}em`} style={{ transform: `scale(${props.hit ?? 1})`, transformOrigin: "0 50%" }} />}
      {s.plain > 0 && <span style={AFTER}>+{figure(s.plain)}</span>}
    </div>
  );
}

/** How hard the multiplier strikes with a piece that large: twice its size for the fourth spin. */
const strikes = (adds: number): number => 1.12 + Math.min(1, 0.36 * Math.max(0, adds));

/** The count at one trick: its name, what it puts in and what it brings to the multiplier, over the sum so far. */
function Climb(props: { readonly p: Playback; readonly i: number; readonly t: number; readonly u: number; readonly name: string }) {
  const { p, i, u } = props;
  const s = p.steps[i]!;
  const from = i > 0 ? p.steps[i - 1]! : p.landing.tally.length > p.steps.length ? p.landing.tally[p.landing.tally.length - p.steps.length - 1]! : { points: 0, times: p.landing.from ?? 1, plain: 0 };
  const put = s.mark?.adds ?? s.points - from.points, after = s.plain - from.plain, brings = growsBy(from.times, s.times);
  return (
    <>
      {/* All of it over the sum, as over the whole one: under it lie the ring and the number of the place's own thing. */}
      <div className="display" style={{ position: "absolute", left: 0, bottom: 34 * u, display: "flex", gap: 10 * u, alignItems: "flex-end", fontSize: 20 * u, lineHeight: 1.1 }}>
        <span style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}>{props.name}</span>
        {put > 0 && <span style={MULTIPLIED}>+{figure(put)}</span>}
        {after > 0 && <span style={AFTER}>+{figure(after)}</span>}
        {brings !== 0 && <PieceMark adds={brings} px={`${piecePx(brings) * u}px`} />}
      </div>
      <div style={{ position: "absolute", left: 0, top: -28 * u }}>
        {/* Up the steps of a place it is one number, the same again with each and larger with each. */}
        <Sum s={s.mark === undefined ? s : { points: s.mark.sum, times: 1, plain: 0 }} px={COUNT * u * (s.mark === undefined ? 1 : Math.min(2, 1 + 0.2 * (s.mark.sum / madeOf(props.p.landing)) * placeTimes(props.p.landing)))} pop={slam(props.t - s.at, s.mark === undefined ? 1.28 : 1.5)} hit={slam(props.t - s.at, strikes(brings))} />
      </div>
    </>
  );
}

/** A small landing's number stands so far on its way to whom she hits, as a share of it: before her, in the way she flies. */
const BEFORE_HER = 0.2;

/** Where the whole sum's number stands `t` ms in, from `at`: its left edge and top, `px` its size, `grow` how much of it is drawn, and how far it is on its `way` to the middle of whom she hits. */
function sumAt(p: Playback, t: number, o: { readonly u: number; readonly wide: number; readonly at: Point; readonly on: Point | null }): { readonly px: number; readonly left: number; readonly top: number; readonly grow: number; readonly way: number } {
  const { u, at, on } = o, signs = whole(madeOf(p.landing)).length;
  const px = blowPx(p.force, signs, u, o.wide - at.x - 12), lands = on === null ? px : blowPx(p.force, signs, u, roomAt(on, o.wide));
  // Down with her, faster and faster; a small one is off as she is and there before her.
  const flies = clamp01((t - p.leaves) / Math.max(1, p.hit - p.leaves));
  const way = on === null ? 0 : isBig(p) ? flies ** 2.4 : 1 - (1 - BEFORE_HER) * (1 - flies) ** 2.4;
  const top = -px * 0.5;
  return { px, way, grow: 1 + (lands / px - 1) * way, left: on === null ? 0 : (on.x - at.x) * way, top: on === null ? top : top + (on.y - at.y - px / 2 - top) * way };
}

/**
 * The whole sum: the number she lands, the bigger the landing the bigger. Over a big one stands what it was made of. A small one is the number alone,
 * before her in the way she flies, and stays ahead of her. It ends on whom she hits.
 */
function Whole(props: { readonly p: Playback; readonly t: number; readonly u: number; readonly wide: number; readonly room: number; readonly at: Point; readonly on: Point | null; readonly still: boolean }) {
  const { p, u, still } = props;
  const l = p.landing, made = madeOf(l);
  const last = l.tally.at(-1)!;
  const phone = u < 1, big = isBig(p);
  const { px, way, left, top, grow } = sumAt(p, props.t, props);
  const later = l.items.filter((x) => LATER.has(x.what)), sum = (later.length > 0 || !oneNumber(last)) && <Sum s={last} px={28 * u} />;
  const goes = { opacity: 1 - clamp01(way * 4) };
  return (
    <>
      {/* A phone has the sum alone, over the number's end: words there would be too small to read. Under it hangs the comma of a thousand, and her coin lies there. */}
      {!phone && (big || still) && (
        <div style={{ position: "absolute", left: 0, bottom: px * 0.52, ...goes, display: "flex", flexDirection: "column", gap: 6 * u }}>
          {later.length > 0 && <span style={{ fontSize: 16 * u, lineHeight: 1 }}>{later.map((x) => x.words).join("  ")}</span>}
          {last.parts.length > 0 && <SumParts parts={last.parts} glyph={18 * u} style={{ fontSize: 18 * u, flexWrap: "wrap", width: "max-content", maxWidth: props.room }} />}
          {sum}
        </div>
      )}
      <div data-landing-sum={made} className="display" style={{ position: "absolute", left, top, fontSize: px, lineHeight: 1, transform: `translateX(${-50 * way}%) scale(${still ? 1 : slam(props.t - p.sum, 1.5) * grow})`, transformOrigin: `${50 * way}% 50%`, color: big ? "var(--game-spin)" : "var(--paper)" }}>
        {whole(made)}
        {phone && (big || still) && sum !== false && <div style={{ position: "absolute", right: 0, bottom: "99%", ...goes }}>{sum}</div>}
      </div>
    </>
  );
}
