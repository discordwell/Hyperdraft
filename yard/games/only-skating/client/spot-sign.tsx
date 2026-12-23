// The sign of a place on the page (docs/yard/only-skating/signs.md): the thing the place has with the number that counts,
// what its rule does, a mark each, what it pays, and the kinds that count for more here. It lies in the top left corner, on
// the page's margin, in every fight. The rule itself is said beside it, large, until the first press of the fight, and
// again while the sign is pointed at or held with a finger; under it then come the rule to the letter and what each picture
// on the sign means. What the numbers are is the rules' own (mechanics/line/spots*.ts `sign`).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { SpotDoes, SpotFigure, SpotMark, SpotPay, SpotTrickView } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { KIND_NAME, LINE_LOOK, spotEaten, spotLine } from "./line.tsx";
import { UNSURE, WORSE_INK, wouldCome } from "./num.tsx";
import type { GlyphName, Kind, LineView, Paid } from "./shape.tsx";
import { kindGlyph, thingGlyph } from "./shape.tsx";
import { PAY_STAMP, PayMark, payMark } from "./spot-board.tsx";
import type { Numbers } from "./would.ts";

// ---- what a rule does -------------------------------------------------------------------------------------------------------

/** Each thing a place's rule can do, by its one picture, and that picture in words. */
export const DOES: { readonly [K in SpotDoes]: { readonly glyph: GlyphName; readonly says: string } } = {
  spares: { glyph: "spares", says: "doesn't hit you" },
  strikes: { glyph: "strikes", says: "hits them" },
  costs: { glyph: "health", says: "costs you health" },
  over: { glyph: "over", says: "the fight is over" },
  nobody: { glyph: "nobody", says: "nobody else comes in" },
  comes: { glyph: "arrive", says: "one more comes in" },
  out: { glyph: "flee", says: "out of the fight" },
  takes: { glyph: "seized", says: "takes a trick of yours" },
  forbids: { glyph: "no-trick", says: "not here" },
  harder: { glyph: "hit", says: "hits you harder" },
  up: { glyph: "gets_up", says: "gets up again" },
  plate: { glyph: "plate", says: "off the Pay Wagon" },
};
/** A trick that is not to be done is shown by its kind where the rule has one. */
export const markGlyph = (m: SpotMark): GlyphName => (m.does === "forbids" && m.kind !== undefined ? `no-${m.kind}` : DOES[m.does].glyph);
/** With a 0 beside it the trick may be done, and scores nothing. */
const markSays = (m: SpotMark): string => (m.does === "forbids" && m.n === "0" ? `${m.kind === undefined ? "the trick" : `a ${KIND_NAME[m.kind].one}`} scores nothing` : m.does === "forbids" && m.kind !== undefined ? `no ${KIND_NAME[m.kind].one}` : DOES[m.does].says);

/** What a kind gives where it counts for more (mechanics/line/tuning.ts `spot`), as its picture with its number, and in words. */
const GIVES: { readonly [K in Kind]: { readonly glyph?: GlyphName; readonly n: string; readonly says: string } } = (() => {
  const t = lineTuning(game);
  return {
    spin: { n: "+\u2153", says: "Each spin adds a third to the multiplier here, in place of a quarter." },
    grind: { glyph: "guard", n: `+${t.spot.grindBlock}`, says: `Each grind gives ${t.spot.grindBlock} more Block here.` },
    hands: { glyph: "closing", n: `\u2212${t.spot.handsOff}`, says: `Each Grip you hold takes ${t.spot.handsOff} off the closing-in hit here.` },
    flip: { n: `+${t.spot.flipSaves}`, says: "Each flip keeps one more symbol on the bar here when you ride." },
  } as const;
})();

// ---- its sizes --------------------------------------------------------------------------------------------------------------

/** On a desk, and on a phone: how high the sign is, its thing, its marks and what it pays, each with its number. */
const DESK = { h: 44, thing: 34, n: 24, mark: 25, markN: 18, stamp: 28, pay: 20, payN: 16, gap: 9, near: 5, pad: 10, round: 6 } as const;
const TOUCH = { h: 32, thing: 25, n: 18, mark: 18, markN: 14, stamp: 20, pay: 14, payN: 12, gap: 6, near: 3, pad: 7, round: 5 } as const;
type Size = typeof DESK | typeof TOUCH;
/** On a phone the press reaches past the sign, up to the page's edge and under it, to a finger's 44. */
const REACH = { up: 3, down: 9 } as const;

/** Where it lies: on the page's margin. */
export function signAt(wide: number, phone: boolean): Point {
  return phone ? { x: 8, y: 3 } : { x: Math.round(Math.max(14, Math.min(26, wide * 0.015))), y: Math.round(Math.max(14, Math.min(20, wide * 0.0116))) };
}

/** The sentence's size, and how many lines it stands in: two everywhere but in the Last Park on a narrow page, where a man stands close to her. */
export function sentenceIn(key: string, wide: number, phone: boolean): { readonly px: number; readonly lines: number } {
  if (phone) return { px: wide < 760 ? 14 : 15, lines: 2 };
  if (key === "a4-park" && wide < 1400) return { px: 22, lines: 3 };
  return { px: Math.round(Math.max(26, Math.min(32, 26 + ((wide - 1024) * 6) / 704))), lines: 2 };
}
const LEAD = 1.14;
/** What is round the sentence, over it and beside it. */
const ROUND = { desk: { y: 6, x: 14 }, phone: { y: 3, x: 8 } } as const;
/** How far down the page the sentence reaches while it stands: what is said over the stage as the fight opens comes under it. */
export const sentenceFoot = (key: string, wide: number, phone: boolean): number => {
  const { px, lines } = sentenceIn(key, wide, phone);
  return signAt(wide, phone).y + Math.ceil(px * LEAD * lines) + 2 * ROUND[phone ? "phone" : "desk"].y + 4;
};
export const signFoot = (wide: number, phone: boolean): number => signAt(wide, phone).y + (phone ? TOUCH.h : DESK.h);

/** A sentence in so many lines of about one length: the break that leaves the longest line shortest. */
export function linesOf(says: string, lines: number): readonly string[] {
  const words = says.split(" ");
  if (lines < 2 || words.length < 2) return [says];
  let best: readonly string[] = [says];
  const longest = (x: readonly string[]): number => Math.max(...x.map((l) => l.length));
  for (let i = 1; i < words.length; i++) {
    const now = [words.slice(0, i).join(" "), ...linesOf(words.slice(i).join(" "), lines - 1)];
    if (longest(now) < longest(best)) best = now;
  }
  return best;
}

// ---- the pictures -------------------------------------------------------------------------------------------------------------

type Would = NonNullable<Numbers["spot"]>["sign"] | null;
/** A number on the sign; with a card looked at, the one it would be, in its place. */
function Fig(props: { readonly now: string | undefined; readonly then: string | null | undefined; readonly px: number; readonly attrs?: Readonly<Record<string, string>> }) {
  const { now, then } = props;
  const changes = then !== undefined && then !== (now ?? null);
  const said = changes ? then : (now ?? null);
  if (said === null) return null;
  return (
    <span key={`${said}${changes}`} className="display" {...props.attrs} {...(changes ? { "data-would": said } : {})} style={{ fontSize: props.px, lineHeight: 1, whiteSpace: "nowrap", ...(changes ? wouldCome() : {}) }}>
      {said === UNSURE ? <Glyph name="unknown" size={Math.round(props.px * 0.8)} /> : said}
    </span>
  );
}

/** The thing of the place and the number that counts. */
function Thing(props: { readonly thing: string; readonly figure: SpotFigure; readonly size: Size; readonly then?: Would; readonly asks?: SpotTrickView["asks"]; readonly wouldAsk?: readonly (boolean | typeof UNSURE)[]; readonly art?: string | null }) {
  const { figure: f, size: z, asks = [] } = props;
  return (
    <>
      <Glyph name={thingGlyph(props.thing)} size={z.thing} />
      {asks.length === 0 && <Fig now={f.n} then={props.then == null ? undefined : props.then.n} px={z.n} attrs={{ "data-sign-n": "" }} />}
      {/* The kinds it asks for, in order, each lit once the line has it. */}
      {asks.map((a, i) => {
        const had = props.wouldAsk?.[i] ?? a.has;
        return <Glyph key={i} name={a.kind} size={z.mark} style={{ opacity: had === true ? 1 : 0.4, ...(had === true ? { filter: "drop-shadow(0 0 3px var(--hot))" } : {}) }} />;
      })}
      {f.kind !== undefined && <Glyph name={kindGlyph(f.kind)} size={z.mark} />}
      {props.art != null && (
        <span data-sign-card="" style={{ display: "inline-block", flex: "none", width: Math.round(z.thing * 0.76), height: z.thing - 2, overflow: "hidden", borderRadius: 3, border: "2px solid var(--game-bone)", boxSizing: "border-box" }}>
          <Art artKey={props.art} w={Math.round(z.thing * 0.76)} h={z.thing - 2} fit="cover" />
        </span>
      )}
    </>
  );
}

/** What the rule does, a mark each with its number. */
function Marks(props: { readonly marks: readonly SpotMark[]; readonly size: Size; readonly then?: Would }) {
  return props.marks.map((m) => (
    <span key={m.does} data-mark={m.does} style={{ display: "inline-flex", alignItems: "center", gap: props.size.near - 1 }}>
      <Glyph name={markGlyph(m)} size={props.size.mark} />
      <Fig now={m.n} then={props.then == null ? undefined : (props.then.marks[m.does] ?? undefined)} px={props.size.markN} />
    </span>
  ));
}

/** What it pays, on its paper; `had`: those of it she has had. More than two are their pictures alone, each after its kind. */
function Stamp(props: { readonly pays: readonly SpotPay[]; readonly either: boolean; readonly size: Size; readonly had?: (p: SpotPay) => boolean }) {
  const pays = props.pays.filter((p) => payMark(p).glyphs.length > 0), z = props.size;
  if (pays.length === 0) return null;
  const many = pays.length > 2;
  return (
    <span data-sign-pays="" className="display" style={{ ...PAY_STAMP, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: z.gap - 2, height: z.stamp, padding: `0 ${z.gap}px`, border: "none", fontSize: z.payN, flex: "none" }}>
      {pays.map((p, i) => (
        <span key={i} data-spot-pays={p.pays} style={{ display: "inline-flex", alignItems: "center", gap: z.gap - 3, opacity: props.had?.(p) === true ? 0.3 : 1 }}>
          {props.either && i > 0 && <Or h={z.stamp - 8} />}
          <PayMark pay={p} size={many ? z.pay - 4 : z.pay} />
        </span>
      ))}
    </span>
  );
}
/** Between two things of which she gets one. */
export const Or = (props: { readonly h: number }) => <span aria-hidden="true" data-or="" style={{ width: 0, height: props.h, borderLeft: "2px solid currentColor", opacity: 0.35, transform: "rotate(16deg)", flex: "none" }} />;

const Stroke = (props: { readonly size: Size }) => <span aria-hidden="true" style={{ width: 1.5, height: Math.round(props.size.h * 0.55), background: "currentColor", opacity: 0.28, flex: "none" }} />;

/** A kind that counts for more here, with what it gives. */
function Favours(props: { readonly line: LineView; readonly kind: Kind; readonly size: Size; readonly struck: boolean }) {
  const { kind: k, size: z, line } = props, gives = GIVES[k];
  // Where the bonus is not the place's, a card or a part of hers reads the kind all the same.
  const bonus = line.spot.bonus;
  const tip = useTip({ title: KIND_NAME[k].title, line: props.struck ? "It counted for more here. That has been eaten for this fight." : bonus ? gives.says : `This place is for ${KIND_NAME[k].many}, which something of yours looks for.` }, { focusable: false, acts: false });
  return (
    <span {...tip} data-favours={k} role="img" aria-label={`${KIND_NAME[k].title} here`} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: z.near - 2, opacity: props.struck ? 0.45 : 1 }}>
      <Glyph name={kindGlyph(k)} size={z.mark - 2} />
      {bonus && gives.glyph !== undefined && <Glyph name={gives.glyph} size={z.mark - 6} />}
      {bonus && <span className="display" style={{ fontSize: z.markN, lineHeight: 1 }}>{gives.n}</span>}
      {props.struck && <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "2px solid currentColor", transform: "rotate(-24deg)" }} />}
    </span>
  );
}

/** The sign of a place before anybody is in its fight: on the map. */
export function PlaceFace(props: { readonly thing: string; readonly figure: SpotFigure; readonly pays: readonly SpotPay[]; readonly either: boolean; readonly phone: boolean }) {
  const z = props.phone ? TOUCH : DESK, tail = props.figure.marks.length > 0 || props.pays.some((p) => payMark(p).glyphs.length > 0);
  return (
    <span data-place-face={props.thing} style={{ display: "inline-flex", alignItems: "center", gap: z.gap, height: z.h, whiteSpace: "nowrap" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: z.near }}>
        <Thing thing={props.thing} figure={props.figure} size={z} />
      </span>
      {tail && <Stroke size={z} />}
      <Marks marks={props.figure.marks} size={z} />
      <Stamp pays={props.pays} either={props.either} size={z} />
    </span>
  );
}

/** Each picture of a sign with what it means, under the rule. */
export function signMeans(figure: SpotFigure, pays: readonly SpotPay[], either: boolean): { readonly key: string; readonly node: ReactNode; readonly wide: number } | undefined {
  const paid = pays.map((p) => ({ mark: payMark(p), words: payOf(p).short ?? payOf(p).words }));
  if (figure.marks.length + paid.length === 0) return undefined;
  const row: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" };
  return {
    key: JSON.stringify([figure.marks, paid]),
    wide: 420,
    node: (
      <span data-sign-means="" style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 6 }}>
        {figure.marks.map((m) => (
          <span key={m.does} style={row}>
            <Glyph name={markGlyph(m)} size={18} />
            {m.n !== undefined && m.n !== "0" ? `${m.n} ` : ""}
            {markSays(m)}
          </span>
        ))}
        {paid.map((p, i) => (
          <span key={`p${i}`} style={row}>
            {either && i > 0 && <Or h={14} />}
            {pays[i]!.for !== undefined && <Glyph name={pays[i]!.for} size={18} />}
            {p.mark.glyphs.map((g) => (
              <Glyph key={g} name={g} size={18} />
            ))}
            {`It pays ${p.words}`}
          </span>
        ))}
      </span>
    ),
  };
}

// ---- the sign, and what it says ------------------------------------------------------------------------------------------------

/** Worn by whatever brings the sentence back while it is pointed at: the sign, and the ring on the place's thing. */
export const SAYS_PLACE = "data-says-place";
const placeAsked = (): boolean => tips.get()?.el.closest(`[${SAYS_PLACE}]`) != null;

/** A press that is not one of the fight's: it closes what lies over it. */
const OVER_THE_FIGHT = `[data-region="crowd"], [data-region="lesson"], [data-region^="drawer-"], [role="dialog"]`;
const ALONE: ReadonlySet<string> = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

/**
 * Whether the sentence stands: from the start of a fight in which nothing has been done yet to the first press, which is
 * heard and not caught. No clock takes it away, and nothing but the pointer brings it back.
 */
function useFirstPress(fresh: boolean): boolean {
  const [stands, setStands] = useState(fresh);
  useEffect(() => {
    if (!stands) return;
    const pressed = (e: Event): void => {
      const over = e.type === "keydown" ? document.querySelector(OVER_THE_FIGHT) : (e.target as Element | null)?.closest?.(OVER_THE_FIGHT);
      if (over == null && !(e instanceof KeyboardEvent && ALONE.has(e.key))) setStands(false);
    };
    window.addEventListener("pointerdown", pressed, true);
    window.addEventListener("keydown", pressed, true);
    return () => {
      window.removeEventListener("pointerdown", pressed, true);
      window.removeEventListener("keydown", pressed, true);
    };
  }, [stands]);
  return stands && fresh;
}

/** How long the sentence takes to run in to its sign, ms. */
const FOLD_MS = 160;

/**
 * The sign, with the rule beside it as long as nothing has been done. `lit`: the line as it stands would do it. `then`: how
 * it would stand with the card looked at. `fresh`: nothing has been done in this fight. `art`: the picture of a card of hers.
 */
export function PlaceSign(props: { readonly line: LineView; readonly place: string; readonly lit: boolean; readonly then?: Numbers["spot"] | undefined; readonly paid: Paid | null; readonly wide: number; readonly fresh: boolean; readonly phone?: boolean; readonly art: (uid: number) => string | null }) {
  const { line, paid } = props, spot = line.spot, trick = spot.trick;
  const p = props.phone === true, z = p ? TOUCH : DESK, round = ROUND[p ? "phone" : "desk"];
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const row = trick === null ? null : rowOf(trick.key);
  const gone = trick !== null && trick.state !== "open" && !(trick.state === "done" && row?.again === true);
  const goes = paid !== null && paid.to === null && row?.again !== true;
  /** What of the place still counts: all of it, what outlives its trick, or nothing. */
  const says = trick === null || (gone && !trick.still) ? null : trick;
  const kinds = spot.counts || spotEaten(spot) ? spot.kinds.slice(0, 4) : [];
  const then = props.then ?? null;
  const first = useFirstPress(props.fresh && trick !== null);
  const asked = useSyncExternalStore(tips.subscribe, placeAsked, placeAsked);
  const whole = useRef<HTMLSpanElement>(null);
  const pays = says === null || gone ? [] : says.pays;
  const means = says === null ? undefined : signMeans(says.sign, pays, row?.either === true);
  const tip = useTip(
    says === null ? { title: props.place, line: spotLine(spot) } : { title: props.place, line: `${says.rule}${says.note === null ? "" : ` Now: ${says.note}.`}`, extra: means },
    // While the sentence stands a tap only folds it.
    { anchor: () => whole.current, acts: first },
  );
  if (says === null && kinds.length === 0) return null;
  const spoilt = says !== null && !gone && then?.state === "gone";
  const lit = says !== null && !gone && !spoilt && (then === null ? props.lit || says.sign.awake === true : then.does === true || then.state === "done" || says.sign.awake === true);
  const bad = then === null || then.sign === null ? says?.sign.bad === true : then.sign.bad === true;
  const ink = bad ? WORSE_INK : lit ? "var(--hot)" : undefined;
  const at = signAt(props.wide, p), open = (first || asked) && says !== null;
  const text = says === null ? null : sentenceIn(says.key, props.wide, p);
  const tail = says !== null && (says.sign.marks.length > 0 || pays.some((x) => payMark(x).glyphs.length > 0));
  /** Whether a kind's own pay has been had in this fight. */
  const had = (x: SpotPay): boolean => x.for !== undefined && says !== null && says.on.includes(KINDS.indexOf(x.for));
  return (
    <div data-region="place-sign" {...{ [SAYS_PLACE]: "" }} {...(trick === null ? {} : { "data-spot-trick": trick.key, "data-trick-state": trick.state })} {...(props.lit && !gone ? { "data-lit": "true" } : {})} {...(then !== null && lit !== props.lit ? { "data-would-light": String(lit) } : {})} style={{ position: "absolute", left: at.x, top: at.y, zIndex: "var(--z-live)", pointerEvents: "none", opacity: goes ? 0 : spoilt || says?.sign.rests === true ? 0.5 : 1, transition: goes ? "opacity 300ms ease-in 260ms" : "opacity var(--would-ms, 0ms)" }}>
      <div {...tip} role="note" aria-label={says === null ? `${props.place}. ${spotLine(spot)}` : `${props.place}. ${says.says}`} style={{ position: "relative", display: "inline-flex", pointerEvents: "auto", ...(p ? { margin: `-${REACH.up}px 0 0 -${at.x}px`, padding: `${REACH.up}px 0 ${REACH.down}px ${at.x}px` } : {}) }}>
        <span data-sign="" style={{ ...LINE_LOOK, position: "relative", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: z.gap, height: z.h, padding: `0 ${z.pad}px`, borderRadius: z.round, borderColor: lit ? "var(--hot)" : "var(--game-iron-edge)", boxShadow: lit ? "0 0 14px var(--hot)" : undefined, transition: "box-shadow 200ms", whiteSpace: "nowrap" }}>
          {says !== null && (
            <span data-sign-thing={row!.thing} style={{ display: "inline-flex", alignItems: "center", gap: z.near, color: ink }}>
              <Thing thing={row!.thing} figure={says.sign} size={z} then={then?.sign ?? null} asks={says.asks} {...(then === null ? {} : { wouldAsk: then.asks })} art={says.sign.card === undefined ? null : props.art(says.sign.card)} />
            </span>
          )}
          {says !== null && (
            <span style={{ position: "relative", alignSelf: "stretch", width: 0, marginRight: -z.gap }}>
              <span ref={whole} data-sentence={open ? "stands" : "folded"} aria-hidden={!open} className="display" style={{ ...LINE_LOOK, position: "absolute", left: 0, top: "calc(-1 * var(--stroke))", boxSizing: "border-box", padding: `${round.y}px ${round.x}px`, borderRadius: z.round, fontSize: text!.px, lineHeight: LEAD, letterSpacing: "0.02em", textTransform: "uppercase", pointerEvents: open ? "auto" : "none", zIndex: 1, clipPath: open ? "inset(-2px -2px -2px -2px)" : "inset(-2px 100% -2px -2px)", visibility: open ? "visible" : "hidden", transition: still ? undefined : `clip-path ${FOLD_MS}ms ease-in, visibility 0s linear ${open ? 0 : FOLD_MS}ms` }}>
                {linesOf(says.says, text!.lines).map((l, i) => (
                  <span key={i} data-words="line" style={{ display: "block", whiteSpace: "nowrap" }}>
                    {l}
                  </span>
                ))}
              </span>
            </span>
          )}
          {tail && <Stroke size={z} />}
          {says !== null && <Marks marks={says.sign.marks} size={z} then={then?.sign ?? null} />}
          <Stamp pays={pays} either={row?.either === true} size={z} had={had} />
          {says !== null && kinds.length > 0 && <Stroke size={z} />}
          {kinds.map((k) => (
            <Favours key={k} line={line} kind={k} size={z} struck={spotEaten(spot)} />
          ))}
        </span>
      </div>
    </div>
  );
}
