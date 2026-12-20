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
import { GOD_TRICK_NAME } from "../../mechanics/line/words.ts";
import { GOD_TRICK_OF } from "../../mechanics/types.ts";
import type { LineChip } from "../line.tsx";
import { KIND_FOR, KIND_NAME, LINE_UID, ULTIMATE, landingAt, landings, pointsOf } from "../line.tsx";
import type { GlyphName, Kind, LineTurn, LineView, SpotShape } from "../shape.tsx";
import { CONTROL, KINDS, TERM, VALUE, ZONE, kindGlyph, spotGlyph } from "../shape.tsx";
import { LINE_CELL, LINE_H } from "./table.ts";

/**
 * A thing's words with its term's page as the popout's way on, where the game's terms hold that term (LN496): on a phone
 * a tap opens the popout pinned and its More opens the page. No click of its own: a tap that went straight to the wiki
 * would never show the words.
 */
export function usePhoneTermTip(term: string | null, words: TipWords): TipProps & { readonly "data-term-of"?: string } {
  const terms = useTerms();
  const known = term !== null && terms !== null && terms.byId.has(term);
  const tip = useTip(known ? { ...words, more: { label: "More", go: () => openWiki(termPage(term)) } } : words, { focusable: false, acts: false });
  return known ? { ...tip, "data-term-of": term } : tip;
}

/** A spot's shape in a person's words (line.tsx's own words for it). */
const SPOT_WORDS: Readonly<Record<SpotShape, string>> = { stairs: "stairs", gap: "a gap", rail: "a rail", ledges: "ledges", bowl: "a bowl", ramp: "a ramp", floor: "a floor" };

/** The god trick each kind has at four, as a person says it (line.tsx's words for it; mechanic page 2.5). */
const GOD_TRICK_WORDS: Readonly<Record<Kind, string>> = {
  spin: "Land four spins and it's a 720.",
  grind: "Ride with four grinds leading and Last Rail keeps your Block up.",
  hands: "Ride with four Hands leading and Dead Hang hangs the closing-in hit over you until you come down.",
  flip: "Ride with four flips leading and Four Under keeps everything on the bar.",
};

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

/** One count of the line: its glyph over its number, its words a tap's popout, its term where it has one. */
function Cell(props: { readonly glyph: GlyphName; readonly n: number | string; readonly valueOf?: string; readonly term: string | null; readonly title: string; readonly line: string; readonly w?: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children?: ReactNode }) {
  const tip = usePhoneTermTip(props.term, { title: props.title, line: props.line });
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={cellLook(props.w ?? LINE_CELL.count, props.style)}>
      <Glyph name={props.glyph} size={18} />
      <span data-value-of={props.valueOf} style={{ fontSize: "var(--fs-md)" }}>
        {props.n}
      </span>
      {props.children}
    </span>
  );
}

/** The spot: its shape's symbol and the kinds it favours under it, the Ultimate bonus where it stands, struck once eaten. */
function SpotCell(props: { readonly line: LineView }) {
  const s = props.line.spot;
  const kinds = s.kinds.map((k) => KIND_NAME[k].many).join(" and ");
  const ultimate = s.ultimate ? " The second trick of a kind you play in a turn puts one more of that kind on the bar." : "";
  const tip = useTip({ title: `This fight's spot: ${SPOT_WORDS[s.shape]}`, line: s.bonus ? `Where this fight is skated. It favours ${kinds}.${ultimate}` : "Where this fight is skated. Its bonus is eaten for this fight." }, { focusable: false, acts: false });
  return (
    <span {...tip} data-spot={s.shape} role="img" aria-label={`This fight's spot: ${SPOT_WORDS[s.shape]}${s.bonus ? "" : ", eaten"}`} style={cellLook(LINE_CELL.spot, { opacity: s.bonus ? 1 : 0.45 })}>
      <Glyph name={spotGlyph(s.shape)} size={20} />
      <span style={{ display: "inline-flex", gap: 1 }}>
        {s.kinds.slice(0, 4).map((k) => (
          <Glyph key={k} name={kindGlyph(k)} size={11} />
        ))}
        {s.ultimate && <Glyph name="ultimate" size={11} />}
      </span>
      {!s.bonus && <span aria-hidden="true" style={{ position: "absolute", left: 4, right: 4, top: "50%", borderTop: "var(--stroke-base) solid currentColor", transform: "rotate(-30deg)" }} />}
    </span>
  );
}

/** One kind on the bar: its symbol over its count, ringed while it leads, how many more the next debt asks as a small mark. */
function KindCell(props: { readonly line: LineView; readonly kind: Kind }) {
  const v = props.line;
  const k = props.kind;
  const n = v.bar[k];
  const lead = v.lead === k;
  const missing = v.missing[k];
  const name = KIND_NAME[k];
  const said = n === 0 ? `No ${name.many} on the bar.` : `${n} ${n === 1 ? name.one : name.many} on the bar${lead ? `, leading the line: ${GOD_TRICK_WORDS[k]}` : n >= 4 ? `: land them for an ${ULTIMATE}.` : "."}`;
  const line = `${KIND_FOR[k]} ${said}${missing > 0 ? ` ${missing} more to clear the next debt.` : ""}`;
  return (
    <Cell
      glyph={kindGlyph(k)}
      n={n}
      valueOf={VALUE.bar(k)}
      term={TERM.kind[k]}
      title={name.title}
      line={line}
      attrs={{ "data-bar-kind": k, ...(lead ? { "data-lead": "true" } : {}), ...(missing > 0 ? { "data-missing": String(missing) } : {}) }}
      style={{ ...(lead ? { outline: "var(--stroke-base) solid var(--hot)", outlineOffset: -3, borderRadius: 6 } : {}), ...(n === 0 && missing === 0 ? { opacity: 0.5 } : {}) }}
    >
      {missing > 0 && (
        <span aria-hidden="true" style={{ position: "absolute", right: 1, top: 1, minWidth: 14, padding: "0 2px", borderRadius: 7, border: "var(--stroke-hair) dashed currentColor", fontSize: PHONE.text, lineHeight: "12px", textAlign: "center" }}>
          +{missing}
        </span>
      )}
    </Cell>
  );
}

/**
 * The line at `rect` on a phone: a press on it and a drag onto a foe lands it there; a drop anywhere else springs back;
 * with nothing open to land it on, it is not lifted. `cards` are the line's cards, named in the points' words.
 */
export function PhoneLine(props: { readonly line: LineView; readonly cards: readonly LineChip[]; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean }) {
  const v = props.line;
  const ends = landings(props.turn);
  const open = v.cards.length > 0;
  const points = pointsOf(v);
  const tip = useTip({
    title: open ? `Your line: ${points}` : "Your line",
    line: open ? (ends.size > 0 ? "Drag it onto the one you want to hit to land it there, or end your turn and ride on." : "End your turn and ride on.") : "Every card you play goes in here. Nothing hits until you land it.",
  });
  const lift = (e: ReactPointerEvent<HTMLDivElement>) => {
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
  const named = props.cards.map((c) => `${c.name} +${c.points}`).join(", ");
  const pointsLine = `What your cards add up to: ${v.points.tricks} from tricks, which spin multiplies, and ${v.points.plain} from plain cards, added after. Nothing hits until you land it.${named === "" ? "" : ` In it: ${named}.`}${v.counter === null ? "" : ` ${v.counter}`}`;
  const r = props.rect;
  return (
    <div
      {...tip}
      onPointerDown={lift}
      data-zone={ZONE.line}
      data-control={CONTROL.line}
      role="group"
      aria-label={open ? `Your line: ${points}` : "Your line"}
      style={{ ...at(r, { height: undefined, minHeight: r.h }), zIndex: "var(--z-live)", display: "flex", flexWrap: "wrap", alignItems: "center", boxSizing: "border-box", whiteSpace: "nowrap", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-base) solid var(--ink)", borderRadius: 6, cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", userSelect: "none", willChange: "transform" }}
    >
      <SpotCell line={v} />
      {props.dealt ? (
        <Cell glyph="line" n={points} valueOf={VALUE.line} term={TERM.line} title="The line" line={pointsLine} w={LINE_CELL.points} attrs={open ? { "data-line-cards": String(v.cards.length) } : {}} />
      ) : (
        <span aria-hidden="true" style={cellLook(LINE_CELL.points)} />
      )}
      {KINDS.map((k) => (
        <KindCell key={k} line={v} kind={k} />
      ))}
      <Cell glyph="grip" n={v.grip} valueOf={VALUE.grip} term={TERM.grip} title="Grip" line="Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hands tricks give it." />
      <Cell glyph="closing" n={v.closing.next} valueOf={VALUE.closing} term={TERM.closing} title="Closing in" line={`If you ride on, they close in and hit you for ${v.closing.next} more. It doubles every turn you don't land, and a landing sets it back.`} />
      {v.held > 0 && <Cell glyph="held" n={v.held} valueOf={VALUE.held} term={TERM.godTrick.hands} title="Hanging" line={`${GOD_TRICK_NAME[GOD_TRICK_OF.hands]} has ${v.held} hanging over you. It all lands on you when you come down, unless your landing ends the fight.`} />}
      {v.marks.sand > 0 && <Cell glyph="sand" n={`−${v.marks.sand}`} valueOf={VALUE.sand} term={null} title="Sand" line={`Your next landing deals ${v.marks.sand} less.`} />}
    </div>
  );
}
