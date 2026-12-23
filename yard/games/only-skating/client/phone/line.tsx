// The line on a phone: the desk's line (line.tsx `Line`) as one row of cells a finger presses, on the kerb's iron
// (phone/table.ts `phoneLine`). Every thing that opens words is a tap's size on a phone (`screen.phone-press-size`,
// targets.ts `screen.phone-press`) and the iron is lower than that, so each cell's press reaches up over the street: the
// spot, the line's points, the kinds on the bar (the lead ringed) and Grip. Of the kinds and Grip only what is above
// nought stands there, or would with the card looked at (Grip while a card in her hand speaks of it too), so what does is
// large enough to read. The cards in the line are stuck before the points and named in their words.
//
// The whole row is the line: dragged onto a foe it lands there (the foe's `data-drop`), as on the desk, and a tap on a
// cell opens that cell's words (a hold on the row too). Each kind and Grip anchor their terms (shape.tsx `TERM`; LN496, LN606): the popout's More opens the term's wiki page.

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
import { MoreChip, NO_CHIP, Stuck, chipsIn, stuckLook } from "../line.tsx";
import { KIND_INK } from "../skin.tsx";
import { Taking } from "../num.tsx";
import { addsWords, KIND_FOR, KIND_NAME, RUNS_UP, TIMES, kindSaid, useKnock, LINE_UID, SPOT_WORDS, landingAt, landings, spotEaten, showsTricks, spotLine, sumOf, sumWords, timesLook, written } from "../line.tsx";
import type { Aside, N } from "../num.tsx";
import { Num, UNSURE, wayInk, wouldCome } from "../num.tsx";
import type { Numbers } from "../would.ts";
import { figure, partsSaid, wholeFigure } from "../sum.tsx";
import type { GlyphName, Kind, LineTurn, LineView } from "../shape.tsx";
import { CONTROL, KINDS, TERM, VALUE, ZONE, kindGlyph, spotGlyph } from "../shape.tsx";
import { KERB, LINE_CELL } from "./table.ts";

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

/** A cell's box: at least `w` wide, its glyph and its number beside each other on the iron, its press a tap high from the iron's foot up. */
const cellLook = (w: number, extra?: CSSProperties): CSSProperties => ({
  position: "relative",
  flex: "none",
  minWidth: w,
  height: PHONE.tap,
  paddingTop: PHONE.tap - KERB.iron,
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 2,
  lineHeight: 1,
  ...extra,
});
/** A count's number, and its glyph beside it. */
const COUNT = { text: 21, glyph: 22 } as const;
/** The multiplier, as small as it is written and as large (line.tsx `timesLook`): the iron's height. */
const TIMES_PX = { least: 19, most: 32 } as const;

/** What a cell's number was stands left of what the card looked at would make it. */
const BESIDE: Aside = { to: "left", size: 0.72, gap: 2 };

/** The size `said` is written at in a cell `w` wide (the points' own), `most` where it fits: a digit of the plain face is 0.57 em wide. */
const inCell = (said: string, most: number, w: number = LINE_CELL.points): number => Math.min(most, Math.floor((w - 4) / (said.length * 0.57)));

/** One count of the line: its glyph over its number, its words a tap's popout, its term where it has one. */
function Cell(props: { readonly glyph: GlyphName; readonly n: number | string; readonly then?: N | undefined; readonly valueOf?: string; readonly term: string | null; readonly title: string; readonly line: string; readonly w?: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children?: ReactNode }) {
  const tip = usePhoneTermTip(props.term, { title: props.title, line: props.line });
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={cellLook(props.w ?? LINE_CELL.count, props.style)}>
      <Glyph name={props.glyph} size={COUNT.glyph} />
      <span style={{ fontSize: COUNT.text }}>
        <Num now={typeof props.n === "number" ? figure(props.n) : props.n} would={written(props.then)} ink={wayInk(typeof props.n === "number" ? props.n : 0, props.then)} by={BESIDE} attrs={{ "data-value-of": typeof props.n === "number" && !wholeFigure(props.n) ? undefined : props.valueOf }} />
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
  const said: GlyphName[] = [...(s.counts ? s.kinds.slice(0, 4).map(kindGlyph) : []), ...(s.ultimate ? ["ultimate" as const] : [])], marks = said.length === 0 ? [spotGlyph(s.shape)] : said;
  return (
    <span {...tip} data-spot={s.shape} role="img" aria-label={`This fight's spot: ${SPOT_WORDS[s.shape]}${eaten ? ", eaten" : ""}`} style={cellLook(LINE_CELL.spot, { opacity: eaten ? 0.45 : 1 })}>
      {/* One kind is as large as a count's; a spot of every kind has five marks (the Last Park): two rows of them. */}
      <span style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 42, gap: 1 }}>
        {marks.map((g) => <Glyph key={g} name={g} size={marks.length === 1 ? COUNT.glyph : marks.length === 2 ? 17 : 13} />)}
      </span>
      {eaten && <span aria-hidden="true" style={{ position: "absolute", left: 4, right: 4, top: "64%", borderTop: "var(--stroke) solid currentColor", transform: "rotate(-30deg)" }} />}
    </span>
  );
}

/** One kind on the bar: its symbol over its count, ringed while it leads. */
function KindCell(props: { readonly line: LineView; readonly kind: Kind; readonly then: Numbers["line"] | null }) {
  const v = props.line;
  const k = props.kind;
  const n = v.bar[k];
  const lead = v.lead === k;
  const name = KIND_NAME[k];
  return (
    <Cell
      glyph={kindGlyph(k)}
      n={n}
      then={props.then?.bar[k]}
      valueOf={VALUE.bar(k)}
      term={TERM.kind[k]}
      title={name.title}
      line={`${KIND_FOR[k]} ${kindSaid(v, k)}`}
      attrs={{ "data-bar-kind": k, ...(lead ? { "data-lead": "true" } : {}) }}
      style={{ ...(lead ? { outline: "var(--stroke) solid var(--hot)", outlineOffset: -3, borderRadius: 6 } : {}), ...(n === 0 ? { opacity: 0.6 } : {}) }}
    />
  );
}

/** The cards of the line stuck on the iron before the points, `h` high: side by side, each whole, and the newest that have no room as one with what they add together. */
const STICKERS = { gap: 2, most: 42, least: 28, h: 29 } as const;

/** The sum with the card looked at, in the cell of the one she has, which stands over it, small and struck out. */
function SumThen(props: { readonly now: Sum; readonly then: Numbers["line"] }) {
  const { now, then } = props;
  const whole = (s: Pick<Numbers["line"], "points" | "times" | "plain">): number => [s.points, s.times, s.plain].every((x) => x !== UNSURE) ? Number(s.points) * Number(s.times) + Number(s.plain) : Number.NaN;
  const say = (n: N, sign = ""): string => (n === UNSURE ? `${sign}?` : `${sign}${figure(n)}`);
  const was = `${showsTricks(now) ? figure(now.points) : ""}${now.times === 1 ? "" : `×${figure(now.times)}`}${now.plain > 0 ? `+${figure(now.plain)}` : ""}`;
  // A line of plain cards alone has one number in it.
  const alone = then.points === 0 && then.times === 1 && then.plain !== 0;
  const [first, plain] = alone ? [say(then.plain, "+"), null] : [`${say(then.points)}${then.times === 1 ? "" : say(then.times, "×")}`, then.plain === 0 ? null : say(then.plain, "+")];
  return (
    <span aria-hidden="true" data-would={`${first}${plain ?? ""}`} style={{ position: "absolute", inset: `${PHONE.tap - KERB.iron}px 0 0`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0, ...wouldCome(wayInk(whole(now), whole(then))) }}>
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
export function PhoneLine(props: { readonly line: LineView; readonly cards: readonly LineChip[]; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean; /** A card in her hand speaks of Grip. */ readonly gripSaid: boolean; /** The card that goes on next: it flies to the points. */ readonly gets?: Gets | null; /** What it would be with the card looked at. */ readonly then?: Numbers["line"] | null; /** What the debts ask whose Bailiffs are not on the stage (asks.tsx). */ readonly asks?: ReactNode; /** The card of her hand she looks at (../line.tsx `Line`). */ readonly same?: number | null }) {
  const v = props.line;
  const then = props.then ?? null;
  const ends = landings(props.turn);
  const open = v.cards.length > 0;
  const title = open ? `Your line: ${sumWords(v)}` : "Your line";
  const sum = sumOf(v);
  const times = sum.times;
  const points = figure(sum.points);
  const changes = props.dealt && then !== null && (["points", "times", "plain"] as const).some((p) => then[p] !== sum[p]);
  const steps: CSSProperties = changes ? { opacity: 0 } : {};
  const named = props.cards.map((c) => `${c.name} ${addsWords(c)}${c.stale === undefined ? "" : " (stale)"}${c.framed === undefined ? "" : ` (${c.framed} has it in a frame: it counts only if you land there)`}`).join(", ");
  const pointsLine = `What your cards add up to: ${v.points.tricks} from tricks${times === 1 ? "" : `, times ${figure(times)} (${partsSaid(v.times.parts)})`}${v.points.plain > 0 ? `, and ${v.points.plain} damage from plain cards on top` : ""}. Nothing hits until you land it.${named === "" ? "" : ` In it: ${named}.`}${v.counter === null ? "" : ` ${v.counter}`}`;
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
  // A kind stands there once it is above nought, or would be with the card looked at.
  const kinds = KINDS.filter((k) => v.bar[k] > 0 || (then !== null && then.bar[k] !== 0));
  const grip = v.grip > 0 || props.gripSaid || (then !== null && then.grip !== 0);
  const waits = gets !== null && !props.cards.some((c) => c.uid === gets.uid);
  const look = timesLook(times, TIMES_PX.least, TIMES_PX.most);
  // A multiplier grown large takes its room from the stickers, which close up.
  const grown = times === 1 ? 0 : `×${figure(times)}`.length * 0.45 * (look.px - TIMES_PX.least);
  const room = r.w - LINE_CELL.spot - 2 * LINE_CELL.points - grown - (kinds.length + (grip ? 1 : 0)) * (LINE_CELL.count + 4);
  const { shown, more } = chipsIn(room, [...props.cards, ...(waits && gets!.open ? [NO_CHIP] : [])], STICKERS), laid = shown.cards.filter((c) => c !== NO_CHIP), piled = more.filter((c) => c !== NO_CHIP);
  return (
    <div
      ref={row}
      data-zone={ZONE.line}
      data-goes=""
      role="group"
      aria-label={title}
      style={{ ...at(r), zIndex: "var(--z-live)", display: "flex", flexWrap: "nowrap", alignItems: "flex-end", gap: 4, boxSizing: "border-box", whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 3px var(--game-night)", userSelect: "none", willChange: "transform" }}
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
        style={cellLook(LINE_CELL.points, { cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", gap: 10 })}
      >
        <span aria-hidden="true" data-line-tricks="" style={{ display: "inline-flex", flex: "none", gap: STICKERS.gap }}>
          {laid.map((c, i) => (
            <span key={`${c.uid}:${laid.slice(0, i).filter((x) => x.uid === c.uid).length}`} className="display" {...(c.uid === props.same ? { "data-same": "" } : {})} style={stuckLook(c, shown.w, STICKERS.h, c.uid === props.same)}>
              <Stuck card={c} w={shown.w} h={STICKERS.h} />
            </span>
          ))}
          {piled.length > 0 && <MoreChip cards={piled} h={STICKERS.h} bare />}
          {waits && <span data-card-uid={gets!.uid} data-card-zone={ZONE.line} style={{ boxSizing: "border-box", width: shown.w, height: STICKERS.h, marginRight: gets!.open ? 0 : -shown.w - (laid.length === 0 ? 0 : STICKERS.gap), borderRadius: 4, border: `2px solid ${!gets!.open ? "transparent" : gets!.kind === null ? "var(--paper)" : KIND_INK[gets!.kind]}`, transition: "border-color var(--short) ease-out" }} />}
        </span>
        <span style={{ position: "relative", minWidth: LINE_CELL.points, height: KERB.iron, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3 }}>
        {changes && <SumThen now={sum} then={then} />}
        {/* "46 ×5.25" in one gold, and "+10" in bone after it with plain cards in it too. */}
        {props.dealt && showsTricks(sum) && (
          <span style={{ ...steps, display: "inline-flex", alignItems: "center", gap: 3, fontSize: 25, color: "var(--game-spin)" }}>
            <Taking now={points} takes={RUNS_UP} attrs={{ "data-value-of": wholeFigure(sum.points) ? VALUE.line : undefined }} />
            {times !== 1 && (
              <Taking now={`×${figure(times)}`} takes={TIMES} attrs={{ "data-line-times": figure(times) }} style={{ fontSize: look.px, lineHeight: 1, textShadow: look.light }} />
            )}
          </span>
        )}
        {props.dealt && sum.plain > 0 && (
          <Taking now={`+${figure(sum.plain)}`} takes={RUNS_UP} attrs={{ "data-value-of": wholeFigure(sum.plain) ? VALUE.linePlain : undefined }} style={{ ...steps, fontSize: 21, color: "var(--game-bone)" }} />
        )}
        </span>
      </span>
      {kinds.map((k) => (
        <KindCell key={k} line={v} kind={k} then={then} />
      ))}
      {grip && <Cell glyph="grip" n={v.grip} then={then?.grip} valueOf={VALUE.grip} term={TERM.grip} title="Grip" line="Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hands tricks give it." />}
      {/* What hangs over her and the sand stand on her plate on a phone (table.tsx `phoneLineChips`): the row stays one
          row (T7 r6, looker-screen 2). */}
      <span style={{ position: "absolute", left: 4, bottom: "100%", display: "flex", gap: 8, pointerEvents: "none" }}>{props.asks}</span>
    </div>
  );
}
