// The sign of a place on the page (docs/yard/only-skating/signs.md): the thing the place has with the number that counts,
// what its rule does, a mark each, what it pays, and the kinds that count for more here. It lies in the top left corner, on
// the page's margin, in every fight. The rule itself is said in it, large, until the first press of the fight, and
// again while the sign is pointed at or held with a finger; under it then come the rule to the letter and what each picture
// on the sign means. What the numbers are is the rules' own (mechanics/line/spots*.ts `sign`).

import type { ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { SpotFigure, SpotMark, SpotPay } from "../mechanics/types.ts";
import { Or } from "./asks.tsx";
import { CardPicture, type SmallCard } from "./card-plus.tsx";
import { KIND_NAME, LINE_LOOK, spotEaten, spotLine } from "./line.tsx";
import { SIGN_H, TOP_LINE, marginOf } from "./margins.ts";
import { UNSURE, WORSE_INK, wouldCome } from "./num.tsx";
import { markGlyph, payMark, signRows, thingGlyph } from "./place-marks.ts";
import type { FightLayout, GlyphName, Kind, LineView, Paid } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";
import { PAY_STAMP, PayMark } from "./spot-board.tsx";
import type { Numbers } from "./would.ts";

// ---- what a rule does -------------------------------------------------------------------------------------------------------

/** What a kind gives where it counts for more (mechanics/line/tuning.ts `spot`), as its picture with its number, and in words. */
const GIVES: { readonly [K in Kind]: { readonly glyph?: GlyphName; readonly n: string; readonly says: string } } = (() => {
  const t = lineTuning(game);
  return {
    spin: { n: "+1/3", says: "Each spin adds a third to the multiplier here, in place of a quarter." },
    grind: { glyph: "guard", n: `+${t.spot.grindBlock}`, says: `Each grind gives ${t.spot.grindBlock} more Block here.` },
    hands: { glyph: "closing", n: `\u2212${t.spot.handsOff}`, says: `Each Grip you hold takes ${t.spot.handsOff} off the closing-in hit here.` },
    flip: { n: `+${t.spot.flipSaves}`, says: "Each flip keeps one more symbol on the bar here when you ride." },
  } as const;
})();

// ---- its sizes --------------------------------------------------------------------------------------------------------------

/** On a desk, and on a phone: how high the sign is, its thing, its marks and what it pays, each with its number. */
const DESK = { h: SIGN_H, thing: 34, n: 24, mark: 25, markN: 18, stamp: 28, pay: 20, payN: 16, gap: 9, near: 5, pad: 10, round: 6 } as const;
const TOUCH = { h: 32, thing: 25, n: 18, mark: 18, markN: 14, stamp: 20, pay: 14, payN: 12, gap: 6, near: 3, pad: 7, round: 5 } as const;
type Size = typeof DESK | typeof TOUCH;
/** On a phone the press reaches past the sign, up to the page's edge and under it, to a finger's 44. */
const REACH = { up: 3, down: 9 } as const;

/** Where it lies: on the page's margin. */
export function signAt(wide: number, phone: boolean): Point {
  return { x: marginOf(wide, phone), y: phone ? 3 : TOP_LINE };
}

/** The sentence's size, and how many lines it stands in: two everywhere but on a desk in the Last Park, where Velvet stands close to her: her signs stood behind the end of two. Three of the largest would reach down to Scuff's head with what is said under them. */
export function sentenceIn(key: string, wide: number, phone: boolean): { readonly px: number; readonly lines: number } {
  if (phone) return { px: wide < 760 ? 14 : 15, lines: 2 };
  const px = Math.round(Math.max(22, Math.min(32, 22 + ((wide - 1024) * 10) / 704)));
  return key === "a4-park" ? { px: wide < 1400 ? 22 : Math.min(px, 28), lines: 3 } : { px, lines: 2 };
}
const LEAD = 1.14;
/** What is round the sentence, over it and beside it. */
const ROUND = { desk: { y: 6, x: 14 }, phone: { y: 3, x: 8 } } as const;
/** How high the sign's box is round the sentence, its edges with it. */
const sentenceTall = (s: { readonly px: number; readonly lines: number }, phone: boolean): number => Math.ceil(s.px * LEAD * s.lines) + 2 * ROUND[phone ? "phone" : "desk"].y + 4;
/** How far down the page the sentence reaches while it stands: what is said over the stage as the fight opens comes under it. */
export const sentenceFoot = (key: string, wide: number, phone: boolean): number => {
  return signAt(wide, phone).y + sentenceTall(sentenceIn(key, wide, phone), phone);
};
/** How far right it reaches there: the thing before it, and its longest line, a letter of which is at most .46 of its size. */
export const sentenceEnd = (key: string, says: string, wide: number, phone: boolean): number => {
  const { px, lines } = sentenceIn(key, wide, phone);
  return signAt(wide, phone).x + (phone ? 50 : 90) + Math.ceil(Math.max(...linesOf(says, lines).map((x) => x.length)) * px * 0.46);
};
/** How wide a letter of it is, of its size, with the space after it. */
const LETTER = 0.4;
/** How far her hair reaches over the height a page gives her, and how far to the side of her feet the sentence keeps off, its margin more: her face, which she holds out before her, ends at .36. As shares of that height. */
const HEAD = { over: 0.05, side: 0.32 } as const;
/** How high a foe's row of signs is on a phone, and how far it reaches to a side where it holds two. */
const FOE_SIGNS = { h: 21, half: 42 } as const;
/**
 * On a phone she may stand as high as the sentence reaches, and it lay over her face (2026-12-23, The First Boots at 844 by
 * 390). There it lies in a box of its own, right of her head and short of the first foe's signs. Null where the sign's own
 * box is clear of her.
 */
export function saidBeside(key: string, says: string, wide: number, l: Pick<FightLayout, "hero" | "foes">): { readonly x: number; readonly px: number } | null {
  const { hero, foes } = l, foot = sentenceFoot(key, wide, true), { px, lines } = sentenceIn(key, wide, true);
  if (hero.feet.y - hero.height * (1 + HEAD.over) >= foot - 4) return null;
  const x = Math.round(hero.feet.x + hero.height * HEAD.side + ROUND.phone.x);
  const end = Math.min(wide, ...foes.filter((f) => f.intent.y - FOE_SIGNS.h < foot).map((f) => f.intent.x - FOE_SIGNS.half));
  const letters = Math.max(...linesOf(says, lines).map((w) => w.length));
  return { x, px: Math.min(px, Math.floor((end - x - 2 * ROUND.phone.x - 4) / (letters * LETTER))) };
}
/** How wide that box is. */
export const besideWide = (key: string, says: string, wide: number, px: number): number => Math.ceil(Math.max(...linesOf(says, sentenceIn(key, wide, true).lines).map((w) => w.length)) * px * LETTER) + 2 * ROUND.phone.x + 4;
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
function Thing(props: { readonly thing: string; readonly figure: SpotFigure; readonly size: Size; readonly then?: Would; readonly card?: SmallCard | null; /** It stands on the page already, in the sign. */ readonly again?: boolean }) {
  const { figure: f, size: z } = props;
  return (
    <>
      <Glyph name={thingGlyph(props.thing)} size={z.thing} />
      <Fig now={f.n} then={props.then == null ? undefined : props.then.n} px={z.n} {...(props.again === true ? {} : { attrs: { "data-sign-n": "" } })} />
      {f.kind !== undefined && <Glyph name={kindGlyph(f.kind)} size={z.mark} />}
      {props.card != null && (
        <span data-sign-card="" style={{ position: "relative", display: "inline-block", flex: "none", width: Math.round(z.thing * 0.76), height: z.thing - 2, overflow: "hidden", borderRadius: 3, border: "2px solid var(--game-bone)", boxSizing: "border-box" }}>
          <CardPicture of={props.card} w={Math.round(z.thing * 0.76)} h={z.thing - 2} />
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

/** What it pays, on its paper. */
function Stamp(props: { readonly pays: readonly SpotPay[]; readonly either: boolean; readonly size: Size; /** What it paid is on its way (spot-board.tsx `Flight`), from where this stood. */ readonly off?: boolean }) {
  const pays = props.pays.filter((p) => payMark(p).glyphs.length > 0), z = props.size;
  if (pays.length === 0) return null;
  return (
    <span data-sign-pays="" className="display" style={{ ...PAY_STAMP, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: z.gap - 2, height: z.stamp, padding: `0 ${z.gap}px`, border: "none", fontSize: z.payN, flex: "none", opacity: props.off === true ? 0 : undefined }}>
      {pays.map((p, i) => (
        <span key={i} data-spot-pays={p.pays} style={{ display: "inline-flex", alignItems: "center", gap: z.gap - 3 }}>
          {props.either && i > 0 && <Or h={z.stamp - 8} />}
          <PayMark pay={p} size={z.pay} />
        </span>
      ))}
    </span>
  );
}
/** A line through what counts no more. */
const StruckOut = () => <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "2px solid currentColor", transform: "rotate(-24deg)" }} />;
const Stroke = (props: { readonly size: Size }) => <span aria-hidden="true" style={{ width: 1.5, height: Math.round(props.size.h * 0.55), background: "currentColor", opacity: 0.28, flex: "none" }} />;

/** A kind that counts for more here, with what it gives. */
function Favours(props: { readonly line: LineView; readonly kind: Kind; readonly size: Size; readonly struck: boolean }) {
  const { kind: k, size: z, line } = props, gives = GIVES[k];
  // Where the bonus is not the place's, a card or a part of hers reads the kind all the same.
  const bonus = line.spot.bonus;
  const tip = useTip({ title: KIND_NAME[k].title, line: props.struck ? "It counted for more here. That has been eaten for this fight." : `${bonus ? gives.says : `This place is for ${KIND_NAME[k].many}, which something of yours looks for.`} The sign is no trick of yours, so it pays no debt.` }, { focusable: false, acts: false });
  return (
    <span {...tip} data-favours={k} role="img" aria-label={`${KIND_NAME[k].title} here`} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: z.near - 2, opacity: props.struck ? 0.45 : 1 }}>
      <Glyph name={kindGlyph(k)} size={z.mark - 2} />
      {bonus && gives.glyph !== undefined && <Glyph name={gives.glyph} size={z.mark - 6} />}
      {bonus && <span className="display" style={{ fontSize: z.markN, lineHeight: 1 }}>{gives.n}</span>}
      {props.struck && <StruckOut />}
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
  const rows = signRows(figure, pays);
  if (rows.length === 0) return undefined;
  return {
    key: JSON.stringify(rows),
    wide: 420,
    node: (
      <span data-sign-means="" style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 6 }}>
        {rows.map((r, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
            {either && r.pays && rows[i - 1]?.pays === true && <Or h={14} />}
            {r.glyphs.map((g) => (
              <Glyph key={g} name={g} size={18} />
            ))}
            {`${r.n} ${r.says}`.trim()}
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

/** How long the box of the sentence takes to close to the sign, ms. */
const FOLD_MS = 160;

/**
 * The sign, with the rule in it as long as nothing has been done. `lit`: the line as it stands would do it. `then`: how
 * it would stand with the card looked at. `fresh`: nothing has been done in this fight. `card`: the picture of a card of hers.
 */
export function PlaceSign(props: { readonly line: LineView; readonly place: string; readonly lit: boolean; readonly then?: Numbers["spot"] | undefined; readonly paid: Paid | null; readonly wide: number; readonly fresh: boolean; readonly phone?: boolean; /** Where the sentence lies in a box of its own (`saidBeside`). */ readonly beside?: { readonly x: number; readonly px: number } | null; readonly card: (uid: number) => SmallCard | null }) {
  const { line, paid } = props, spot = line.spot, trick = spot.trick;
  const p = props.phone === true, z = p ? TOUCH : DESK, round = ROUND[p ? "phone" : "desk"];
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const row = trick === null ? null : rowOf(trick.key);
  const gone = trick !== null && trick.state !== "open" && !(trick.state === "done" && row?.again === true);
  const goes = paid !== null && paid.to === null && row?.again !== true;
  /**
   * Its trick is over for this fight, and how. Regression (2026-12-23, a stranger's first runs): the sign was the same with
   * "exactly one trick" done and with it lost, and nothing said which.
   */
  const over = trick === null || !gone || trick.still ? null : trick.state === "done" ? "done" : "lost";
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
    says === null ? { title: props.place, line: over === null ? spotLine(spot) : `${trick!.says} ${over === "done" ? "You did it." : "It can't be done any more."}` } : { title: props.place, line: `${says.rule}${says.note === null ? "" : ` Now: ${says.note}.`}`, extra: means },
    // While the sentence stands a tap only folds it.
    { anchor: () => whole.current, acts: first },
  );
  if (says === null && over === null && kinds.length === 0) return null;
  const spoilt = says !== null && !gone && then?.state === "gone";
  const lit = says !== null && !gone && !spoilt && (then === null ? props.lit || says.sign.awake === true : then.does === true || then.state === "done" || says.sign.awake === true);
  const bad = then === null || then.sign === null ? says?.sign.bad === true : then.sign.bad === true;
  const ink = bad ? WORSE_INK : lit || goes ? "var(--hot)" : undefined;
  const at = signAt(props.wide, p), open = (first || asked) && says !== null;
  const beside = props.beside ?? null;
  const text = says === null ? null : { ...sentenceIn(says.key, props.wide, p), ...(beside === null ? {} : { px: beside.px }) };
  /** The sentence stands over what the sign says after its thing: that waits until it has folded. */
  const short = open && beside !== null;
  const frame = { borderColor: lit ? "var(--hot)" : "var(--game-iron-edge)", boxShadow: lit ? "0 0 14px var(--hot)" : undefined } as const;
  const tall = text === null ? z.h : sentenceTall(text, p), card = says?.sign.card === undefined ? null : props.card(says.sign.card);
  const tail = says !== null && (says.sign.marks.length > 0 || pays.some((x) => payMark(x).glyphs.length > 0));
  return (
    <div data-region="place-sign" {...{ [SAYS_PLACE]: "" }} {...(trick === null ? {} : { "data-spot-trick": trick.key, "data-trick-state": trick.state })} {...(props.lit && !gone ? { "data-lit": "true" } : {})} {...(then !== null && lit !== props.lit ? { "data-would-light": String(lit) } : {})} style={{ position: "absolute", left: at.x, top: at.y, zIndex: "var(--z-live)", pointerEvents: "none", opacity: spoilt || says?.sign.rests === true ? 0.5 : 1, transition: "opacity var(--would-ms, 0ms)" }}>
      <div {...tip} role="note" aria-label={says === null ? `${props.place}. ${spotLine(spot)}` : `${props.place}. ${says.says}`} style={{ position: "relative", display: "inline-flex", pointerEvents: "auto", ...(p ? { margin: `-${REACH.up}px 0 0 -${at.x}px`, padding: `${REACH.up}px 0 ${REACH.down}px ${at.x}px` } : {}) }}>
        <span data-sign="" style={{ ...LINE_LOOK, position: "relative", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: z.gap, height: z.h, padding: `0 ${z.pad}px`, borderRadius: z.round, ...frame, ...(open ? { boxShadow: undefined } : {}), transition: "box-shadow 200ms", whiteSpace: "nowrap" }}>
          {says !== null && (
            <span data-sign-thing={row!.thing} style={{ display: "inline-flex", alignItems: "center", gap: z.near, color: ink }}>
              <Thing thing={row!.thing} figure={says.sign} size={z} then={then?.sign ?? null} card={card} />
            </span>
          )}
          {!short && tail && <Stroke size={z} />}
          {!short && says !== null && <Marks marks={says.sign.marks} size={z} then={then?.sign ?? null} />}
          {!short && <Stamp pays={pays} either={row?.either === true} size={z} off={goes} />}
          {over !== null && (
            <span data-sign-over={over} style={{ position: "relative", display: "inline-flex", ...(over === "done" ? { color: "var(--hot)" } : { opacity: 0.45 }) }}>
              <Glyph name={thingGlyph(row!.thing)} size={z.thing} />
              {over === "lost" && <StruckOut />}
            </span>
          )}
          {!short && (says !== null || over !== null) && kinds.length > 0 && <Stroke size={z} />}
          {!short && kinds.map((k) => (
            <Favours key={k} line={line} kind={k} size={z} struck={spotEaten(spot)} />
          ))}
          {/* One box, that of the sign: while the rule is said it is as large as the sentence, with the thing at its left end, and then it closes round the thing. */}
          {says !== null && (
            <span ref={whole} aria-hidden={!open} style={{ ...LINE_LOOK, ...frame, position: "absolute", left: `calc(${beside === null ? 0 : beside.x - at.x}px - var(--stroke))`, top: "calc(-1 * var(--stroke))", boxSizing: "border-box", ...(beside === null ? { minWidth: "calc(100% + 2 * var(--stroke))" } : {}), height: tall, display: "flex", alignItems: "center", gap: z.gap, padding: `0 ${round.x}px 0 ${beside === null ? z.pad : round.x}px`, borderRadius: z.round, zIndex: 1, pointerEvents: open ? "auto" : "none", clipPath: open ? "inset(-24px)" : beside === null ? `inset(0 calc(100% - ${2 * z.thing}px) ${tall - z.h}px 0)` : "inset(0 100% 0 0)", visibility: open ? "visible" : "hidden", transition: still ? undefined : `clip-path ${FOLD_MS}ms ease-in, visibility 0s linear ${open ? 0 : FOLD_MS}ms` }}>
              {beside === null && (
                <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: z.near, color: ink, transform: open ? "none" : `translateY(${(z.h - tall) / 2}px)`, transition: still ? undefined : `transform ${FOLD_MS}ms ease-in` }}>
                  <Thing thing={row!.thing} figure={says.sign} size={z} then={then?.sign ?? null} card={card} again />
                </span>
              )}
              <span data-sentence={open ? "stands" : "folded"} className="display" style={{ fontSize: text!.px, lineHeight: LEAD, letterSpacing: "0.02em", textTransform: "uppercase" }}>
                {linesOf(says.says, text!.lines).map((l, i) => (
                  <span key={i} data-words="line" style={{ display: "block", whiteSpace: "nowrap" }}>
                    {l}
                  </span>
                ))}
              </span>
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
