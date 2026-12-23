// The line on a phone (T7 r5, unit phone, 2026-12-20): the desk's line (line.tsx `Line`) as one row of cells a finger
// presses, at the stage's top over Scuff (phone/table.ts `phoneLine`). A phone is too short for the desk's two rows under
// the plates, and every thing that opens words is a tap's size on a phone (`screen.phone-press-size`, targets.ts
// `screen.phone-press`), so each cell is a tap wide and high: the spot, the line's points, the four kinds on the bar (the
// lead ringed, how many more the next debt asks drawn on the kind), Grip, the closing-in hit, and what Dead Hang holds and
// the sand while they stand. The cards in the line are named in the points' words, not drawn as chips: a chip a tap wide
// each leaves the counts no room.
//
// The whole row is the line: dragged onto a foe it lands there (the foe's `data-drop`), as on the desk, and a tap on a
// cell opens that cell's words (a hold on the row too). Each kind, Grip, the closing-in hit and what Dead Hang holds
// anchor their terms (shape.tsx `TERM`; LN496, LN606): the popout's More opens the term's wiki page.

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { designRect, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { TipProps, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import type { Gets, LineChip } from "../line.tsx";
import { KIND_INK } from "../skin.tsx";
import { Taking } from "../num.tsx";
import { COUNTS, GOD_TRICK_WORDS, KIND_FOR, KIND_NAME, LINE_LOOK, RUNS_UP, TIMES, useKnock, LINE_UID, SPOT_WORDS, ULTIMATE, closingWords, landingAt, landings, spotEaten, spotLine, sumOf, sumWords, written } from "../line.tsx";
import type { Aside, N, Worse } from "../num.tsx";
import { Num, UNSURE, wayInk, wouldCome } from "../num.tsx";
import type { Numbers } from "../would.ts";
import { figure, partsSaid, wholeFigure } from "../sum.tsx";
import type { GlyphName, Kind, LineTurn, LineView, SpotShape } from "../shape.tsx";
import { CONTROL, KINDS, TERM, VALUE, ZONE, kindGlyph, spotGlyph } from "../shape.tsx";
import { LINE_CELL, LINE_H } from "./table.ts";

/**
 * A thing's words with its term's page as the popout's way on, where the game's terms hold that term (LN496): on a phone
 * a tap opens the popout pinned and its More opens the page. No click of its own: a tap that went straight to the wiki
 * would never show the words.
 */
export function usePhoneTermTip(term: string | null, words: TipWords): TipProps & { readonly "data-term-of"?: string; readonly "data-term"?: string } {
  const terms = useTerms();
  const known = term !== null && terms !== null && terms.byId.has(term);
  const tip = useTip(known ? { ...words, more: { label: "More", go: () => openWiki(termPage(term)) } } : words, { focusable: false, acts: false });
  // Its term as the shell reads one (ui/Tip.tsx `termOf`), so its own explanation leaves its name plain (looker-screen 5).
  return known ? { ...tip, "data-term-of": term, "data-term": term } : tip;
}

/** A cell's box: a tap high, `w` wide, its glyph over its number. */
const cellLook = (w: number, extra?: CSSProperties): CSSProperties => ({
  position: "relative",
  flex: "none",
  width: w,
  height: LINE_H,
  display: "inline-flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 1,
  lineHeight: 1,
  ...extra,
});

/** What a cell's number was stands left of what the card looked at would make it. */
const BESIDE: Aside = { to: "left", size: 0.72, gap: 2 };

/** The size `said` is written at in a cell `w` wide (the points' own), `most` where it fits: a digit of the plain face is 0.57 em wide. */
const inCell = (said: string, most: number, w: number = LINE_CELL.points): number => Math.min(most, Math.floor((w - 4) / (said.length * 0.57)));

/** One count of the line: its glyph over its number, its words a tap's popout, its term where it has one. */
function Cell(props: { readonly glyph: GlyphName; readonly n: number | string; readonly then?: N | undefined; readonly worse?: Worse; readonly valueOf?: string; readonly term: string | null; readonly title: string; readonly line: string; readonly w?: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children?: ReactNode }) {
  const tip = usePhoneTermTip(props.term, { title: props.title, line: props.line });
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={cellLook(props.w ?? LINE_CELL.count, props.style)}>
      <Glyph name={props.glyph} size={18} />
      <span style={{ fontSize: typeof props.n === "number" ? inCell(figure(props.n), 16, props.w ?? LINE_CELL.count) : "var(--fs-md)" }}>
        <Num now={typeof props.n === "number" ? figure(props.n) : props.n} would={written(props.then)} ink={wayInk(typeof props.n === "number" ? props.n : 0, props.then, props.worse)} by={BESIDE} attrs={{ "data-value-of": typeof props.n === "number" && !wholeFigure(props.n) ? undefined : props.valueOf }} />
      </span>
      {props.children}
    </span>
  );
}

/** The spot: its shape's symbol and the kinds that count here under it, the Ultimate bonus where it stands, struck once eaten. */
function SpotCell(props: { readonly line: LineView }) {
  const s = props.line.spot;
  const eaten = spotEaten(s);
  // The spot's term, its popout what the kinds it favours are for (LN496, LN606; T7 r5, the verifier's finding 3).
  const tip = usePhoneTermTip(TERM.spot, { title: `This fight's spot: ${SPOT_WORDS[s.shape]}`, line: spotLine(s) });
  if (s.bare === true) return null;
  return (
    <span {...tip} data-spot={s.shape} role="img" aria-label={`This fight's spot: ${SPOT_WORDS[s.shape]}${eaten ? ", eaten" : ""}`} style={cellLook(LINE_CELL.spot, { opacity: eaten ? 0.45 : 1 })}>
      <Glyph name={spotGlyph(s.shape)} size={18} />
      {/* A spot of every kind has five marks (the Last Park): two rows of them, inside its cell. */}
      <span style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 42, gap: 1 }}>
        {s.counts && s.kinds.slice(0, 4).map((k) => <Glyph key={k} name={kindGlyph(k)} size={11} />)}
        {s.ultimate && <Glyph name="ultimate" size={11} />}
      </span>
      {eaten && <span aria-hidden="true" style={{ position: "absolute", left: 4, right: 4, top: "50%", borderTop: "var(--stroke-base) solid currentColor", transform: "rotate(-30deg)" }} />}
    </span>
  );
}

/** One kind on the bar: its symbol over its count, ringed while it leads, how many more the next debt asks as a small mark. */
function KindCell(props: { readonly line: LineView; readonly kind: Kind; readonly then: Numbers["line"] | null }) {
  const v = props.line;
  const k = props.kind;
  const n = v.bar[k];
  const lead = v.lead === k;
  const missing = v.missing[k];
  const left = props.then?.missing[k] ?? missing;
  const name = KIND_NAME[k];
  const said = n === 0 ? `No ${name.many} on the bar.` : `${n} ${n === 1 ? name.one : name.many} on the bar${lead ? `, leading the line: ${GOD_TRICK_WORDS[k]}` : n >= 4 ? `: land them for an ${ULTIMATE}.` : "."}`;
  const line = `${KIND_FOR[k]} ${said}${missing > 0 ? ` ${missing} more to clear the next debt.` : ""}`;
  return (
    <Cell
      glyph={kindGlyph(k)}
      n={n}
      then={props.then?.bar[k]}
      valueOf={VALUE.bar(k)}
      term={TERM.kind[k]}
      title={name.title}
      line={line}
      attrs={{ "data-bar-kind": k, ...(lead ? { "data-lead": "true" } : {}), ...(missing > 0 ? { "data-missing": String(missing) } : {}) }}
      style={{ ...(lead ? { outline: "var(--stroke-base) solid var(--hot)", outlineOffset: -3, borderRadius: 6 } : {}), ...(n === 0 && missing === 0 ? { opacity: 0.5 } : {}) }}
    >
      {missing > 0 && (
        <span aria-hidden="true" style={{ position: "absolute", right: 1, top: 1, minWidth: 14, padding: "0 2px", borderRadius: 7, border: "var(--stroke-hair) dashed currentColor", fontSize: PHONE.text, lineHeight: "12px", textAlign: "center", ...(left === missing || left === UNSURE ? {} : wouldCome()) }}>
          {left === UNSURE ? "?" : `+${left}`}
        </span>
      )}
    </Cell>
  );
}

/** The sum with the card looked at, in the cell of the one she has, which stands over it, small and struck out. */
function SumThen(props: { readonly now: Sum; readonly then: Numbers["line"] }) {
  const { now, then } = props;
  const whole = (s: Pick<Numbers["line"], "points" | "times" | "plain">): number => [s.points, s.times, s.plain].every((x) => x !== UNSURE) ? Number(s.points) * Number(s.times) + Number(s.plain) : Number.NaN;
  const say = (n: N, sign = ""): string => (n === UNSURE ? `${sign}?` : `${sign}${figure(n)}`);
  const was = `${figure(now.points)}${now.times === 1 ? "" : `×${figure(now.times)}`}${now.plain > 0 ? `+${figure(now.plain)}` : ""}`;
  const [first, plain] = [`${say(then.points)}${then.times === 1 ? "" : say(then.times, "×")}`, then.plain === 0 ? null : say(then.plain, "+")];
  return (
    <span aria-hidden="true" data-would={`${first}${plain ?? ""}`} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, ...wouldCome(wayInk(whole(now), whole(then))) }}>
      <span style={{ fontSize: inCell(was, 12), lineHeight: 1, color: "var(--paper)", opacity: 0.75 }}>{was}</span>
      <span style={{ fontSize: inCell(first, plain === null ? 18 : 14), lineHeight: 1 }}>{first}</span>
      {plain !== null && <span style={{ fontSize: inCell(plain, 14), lineHeight: 1 }}>{plain}</span>}
    </span>
  );
}
type Sum = ReturnType<typeof sumOf>;

/**
 * The line at `rect` on a phone: a press on it and a drag onto a foe lands it there; a drop anywhere else springs back;
 * with nothing open to land it on, it is not lifted. `cards` are the line's cards, named in the points' words.
 */
export function PhoneLine(props: { readonly line: LineView; readonly cards: readonly LineChip[]; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean; /** The card that goes on next: it flies to the points. */ readonly gets?: Gets | null; /** What it would be with the card looked at. */ readonly then?: Numbers["line"] | null }) {
  const v = props.line;
  const then = props.then ?? null;
  const ends = landings(props.turn);
  const open = v.cards.length > 0;
  const title = open ? `Your line: ${sumWords(v)}` : "Your line";
  const sum = sumOf(v);
  const times = sum.times;
  const points = figure(sum.points);
  const stacked = sum.plain > 0 && inCell(`${points}×${figure(times)}`, 12) < 12;
  const changes = props.dealt && then !== null && (["points", "times", "plain"] as const).some((p) => then[p] !== sum[p]);
  const steps: CSSProperties = changes ? { opacity: 0 } : {};
  const named = props.cards.map((c) => `${c.name} +${c.points}${c.stale === undefined ? "" : " (stale)"}${c.framed === undefined ? "" : ` (${c.framed} has it in a frame: it counts only if you land there)`}`).join(", ");
  const pointsLine = `What your cards add up to: ${v.points.tricks} from tricks${times === 1 ? "" : `, times ${figure(times)} (${partsSaid(v.times.parts)})`}, and ${v.points.plain} from plain cards, added after. Nothing hits until you land it.${named === "" ? "" : ` In it: ${named}.`}${v.counter === null ? "" : ` ${v.counter}`}`;
  // The line's points are the line's own words, not an anchor of their own: every other cell of the row is one, so a hold
  // on the row opened a cell's words and never "Your line" (T7 r5, the verifier's finding 1: a hold on the line opened
  // Grind's). Its term's page is the popout's way on (LN496).
  const terms = useTerms();
  const lineTerm = terms !== null && terms.byId.has(TERM.line);
  const tip = useTip({
    title,
    line: open ? `${pointsLine} ${ends.size > 0 ? "Drag it onto the one you want to hit to land it there, or ride on." : "Ride on to end your turn."}` : "Every card you play goes in here. Nothing hits until you land it.",
    ...(lineTerm ? { more: { label: "More", go: () => openWiki(termPage(TERM.line)) } } : {}),
  });
  const lift = (e: ReactPointerEvent<HTMLElement>) => {
    tip.onPointerDown(e);
    if (ends.size === 0) return;
    startDrag({
      uid: LINE_UID,
      from: ZONE.line,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: props.blocked,
      onDrop: (_uid, target) => {
        const end = landingAt(ends, target);
        if (end === undefined) return "none";
        props.land(end.key);
        return "taken";
      },
    });
  };
  const r = props.rect;
  const row = useKnock(v.cards.length);
  const gets = props.gets ?? null;
  return (
    <div
      ref={row}
      data-zone={ZONE.line}
      role="group"
      aria-label={title}
      style={{ ...at(r, { height: undefined, minHeight: r.h }), zIndex: "var(--z-live)", display: "flex", flexWrap: "nowrap", alignItems: "center", boxSizing: "border-box", whiteSpace: "nowrap", ...LINE_LOOK, borderRadius: 6, userSelect: "none", willChange: "transform" }}
    >
      <SpotCell line={v} />
      {/* The line's points are the line: the control a finger holds to read it and drags onto a foe to land it. Every other
          cell of the row explains its own count, so a hold on the row's middle opened a cell's words and never "Your line"
          (T7 r5, the verifier's finding 1, screen.phone-no-hover-only: Grind's). */}
      <span
        {...tip}
        onPointerDown={lift}
        data-control={CONTROL.line}
        {...(open ? { "data-line-cards": String(v.cards.length) } : {})}
        role="img"
        aria-label={title}
        className="display"
        style={cellLook(LINE_CELL.points, { cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", borderLeft: "var(--stroke-hair) solid var(--game-iron-edge)", borderRight: "var(--stroke-hair) solid var(--game-iron-edge)" })}
      >
        {gets !== null && !props.cards.some((c) => c.uid === gets.uid) && <span data-card-uid={gets.uid} data-card-zone={ZONE.line} aria-hidden="true" style={{ position: "absolute", inset: 1, borderRadius: 4, border: `2px solid ${!gets.open ? "transparent" : gets.kind === null ? "var(--paper)" : KIND_INK[gets.kind]}`, transition: "border-color var(--short) ease-out", pointerEvents: "none" }} />}
        {changes && <SumThen now={sum} then={then} />}
        {props.dealt && times === 1 && <Glyph name="line" size={18} style={steps} />}
        {/* "46" over "×5.25"; with plain cards in it too, "4×1.58" over "+10", or each on a row of its own where the two
            are too wide for the cell. */}
        {props.dealt && (
          <span style={{ ...steps, display: "inline-flex", flexDirection: sum.plain > 0 && !stacked ? "row" : "column", alignItems: "center", gap: 1, fontSize: sum.plain > 0 ? 12 : inCell(points, 16), letterSpacing: sum.plain > 0 ? 0 : undefined }}>
            <Taking now={points} takes={RUNS_UP} attrs={{ "data-value-of": wholeFigure(sum.points) ? VALUE.line : undefined }} />
            {times !== 1 && (
              <Taking now={`×${figure(times)}`} takes={TIMES} attrs={{ "data-line-times": figure(times) }} style={{ fontSize: sum.plain > 0 ? 12 : inCell(`×${figure(times)}`, 14), color: "var(--game-spin)" }} />
            )}
          </span>
        )}
        {props.dealt && sum.plain > 0 && (
          <Taking now={`+${figure(sum.plain)}`} takes={RUNS_UP} attrs={{ "data-value-of": wholeFigure(sum.plain) ? VALUE.linePlain : undefined }} style={{ ...steps, fontSize: stacked ? 12 : inCell(`+${figure(sum.plain)}`, 16) }} />
        )}
      </span>
      {KINDS.map((k) => (
        <KindCell key={k} line={v} kind={k} then={then} />
      ))}
      <Cell glyph="grip" n={v.grip} then={then?.grip} valueOf={VALUE.grip} term={TERM.grip} title="Grip" line="Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hands tricks give it." />
      <Cell glyph="closing" n={v.closing.next} then={then?.closing} worse="more" valueOf={VALUE.closing} term={TERM.closing} title="Closing in" line={closingWords(v.closing)} />
      {/* What hangs over her and the sand stand on her plate on a phone (table.tsx `phoneLineChips`): the row stays one
          row (T7 r6, looker-screen 2). */}
    </div>
  );
}
