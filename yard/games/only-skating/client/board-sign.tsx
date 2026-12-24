// What the board Wheels lent her does in the fight, beside the line, where the Last Park's crowd holds its own sign
// (crowd.tsx): Hold It, that this line has to be ridden on first, and what a ride makes of it; No., his sign with the kind
// that counts for nothing here, and the one he will say it to next; Encore, what the next landing counts; All the Skin, what
// a trick costs; The Same Ten, what one is worth more by for being done; One-Trick Pony, whether the turn's one is still to come. And a landing
// Hold It does not take yet, or that no landing reaches him, where a foe's landing stands. Every word and number is the line's view.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { NO_SKIN, ONE_A_TURN, RIDE_FIRST } from "../mechanics/line/boards.ts";
import { PLAY_FIRST } from "../mechanics/line/payload.ts";
import type { BoardView, LineView } from "../mechanics/types.ts";
import { KIND_NAME, LINE_LOOK } from "./line.tsx";
import type { GlyphName } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";

type Says = { readonly key: string; readonly lit: boolean; readonly title: string; readonly line: string; readonly shows: ReactNode };

function signOf(b: BoardView, empty: boolean, p: boolean): Says | null {
  const size = p ? 18 : 28;
  if (b.on === "hold-it") {
    const waits = b.held && !empty;
    return { key: `hold:${waits}`, lit: waits, title: waits ? RIDE_FIRST : "Hold It", line: `Your line lands once you have ridden on it. Every ride makes it ${b.times} times what it was.`, shows: <><Glyph name="ride" size={size} />{waits ? <>1 <Glyph name="no-land" size={size} /></> : `×${b.times}`}</> };
  }
  if (b.on === "encore") return { key: `encore:${b.times}`, lit: b.times > 1, title: `Encore: ×${b.times}`, line: `Your next landing counts ×${b.times}, and each one after it double the one before.`, shows: <><Glyph name="land" size={size} /> <b style={{ color: "var(--game-spin)", fontSize: "1.25em" }}>×{b.times}</b></> };
  if (b.on === "all-the-skin") return { key: `skin:${b.out}`, lit: b.out, title: b.out ? NO_SKIN : `A trick costs ${b.takes} health`, line: b.out ? "No trick can take the last of it. Any other card still plays." : "Whatever it does. One that happens again costs no more.", shows: b.out ? <Glyph name="no-trick" size={size} /> : <><Glyph name="trick" size={size} /> <Glyph name="health" size={Math.round(size * 0.7)} /><b style={{ color: "var(--game-spin)", fontSize: "1.25em" }}>{`\u2212${b.takes}`}</b></> };
  if (b.on === "the-same-ten") return { key: "ten", lit: false, title: `${b.better} better each time`, line: "A trick you do is worth more the next time, for the rest of the run. Its card says how much.", shows: <><Glyph name="trick" size={size} /> <b style={{ color: "var(--game-spin)", fontSize: "1.25em" }}>+{b.better}</b></> };
  if (b.on === "one-trick-pony") return { key: `pony:${b.done}`, lit: !b.done, title: b.done ? ONE_A_TURN : `Your trick happens ${b.times} times`, line: b.done ? "You have done this turn's. Any other card still plays." : "Whichever you play first this turn, for its price once. Then no other.", shows: b.done ? <Glyph name="no-trick" size={size} /> : <><Glyph name="trick" size={size} /> <b style={{ color: "var(--game-spin)", fontSize: "1.25em" }}>×{b.times}</b></> };
  if (b.refused === null && b.next === null) return null;
  const no = b.refused === null ? null : KIND_NAME[b.refused].many;
  const next = b.next === null ? null : KIND_NAME[b.next].many;
  return {
    key: `no:${b.refused}:${b.next}`,
    lit: false,
    title: no === null ? "No." : `No. ${no.charAt(0).toUpperCase()}${no.slice(1)}`,
    line: `${no === null ? "" : `Your ${no} count for nothing in this fight. `}${next === null ? "" : `You have done ${next} most here: they count for nothing in the next.`}`.trim(),
    shows: (
      <>
        {b.refused !== null && <Glyph name={`no-${b.refused}`} size={p ? 24 : 40} />}
        {/* The one he says it to next, faint until then. */}
        {b.next !== null && <Glyph name={`no-${b.next}`} size={p ? 16 : 24} style={{ opacity: 0.45 }} />}
      </>
    ),
  };
}

/** The board's sign; nothing on her own board, nor on one with nothing to say yet. */
export function BoardSign(props: { readonly line: LineView; readonly style: CSSProperties; readonly phone?: boolean }) {
  const { board, cards } = props.line;
  const p = props.phone === true;
  const says = board === null ? null : signOf(board, cards.length === 0, p);
  const tip = useTip(says === null ? { title: "", line: "" } : { title: says.title, line: says.line });
  if (says === null) return null;
  return (
    <div {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-board-sign={board!.on} style={{ position: "absolute", zIndex: "var(--z-live)", ...props.style }}>
      <style>{"@keyframes board-sign { 40% { transform: scale(1.13) rotate(-2deg); } }"}</style>
      <div key={says.key} className="display" style={{ ...LINE_LOOK, display: "flex", alignItems: "center", gap: p ? 5 : 8, padding: p ? "2px 7px" : "5px 12px", borderRadius: 6, whiteSpace: "nowrap", lineHeight: 1, fontSize: p ? "var(--fs-sm)" : "var(--fs-lg)", borderColor: says.lit ? "var(--hot)" : undefined, animation: "board-sign 320ms ease-out" }}>
        {says.shows}
      </div>
    </div>
  );
}

/** Why nothing can be landed on this one of them now, or null where something can, or could with a card in the line. */
type NoLand = { readonly signs: readonly { readonly glyph: GlyphName; readonly n?: number }[]; readonly title: string; readonly line: string };

/**
 * What stands under his health in place of a landing (`LineView.unreached`, `LineView.notYet`): the rope for whoever no
 * landing reaches this turn, the sign that stands over him for it, with the kind of trick that would reach him or how
 * many more tricks would; the ride the board wants first; and an empty landing where the line has yet to get a card.
 */
export function noLanding(line: Pick<LineView, "unreached" | "notYet">, foe: number): NoLand | null {
  const why = line.unreached.find((x) => x.foe === foe);
  if (why !== undefined) return { signs: [{ glyph: "roped" }, ...(why.kind === undefined ? [] : [{ glyph: kindGlyph(why.kind) }]), ...(why.n === undefined ? [] : [{ glyph: "trick" as const, n: why.n }])], title: why.name, line: why.says };
  if (line.notYet === null) return null;
  return line.notYet === RIDE_FIRST ? { signs: [{ glyph: "no-land" }, { glyph: "ride", n: 1 }], title: RIDE_FIRST, line: "This board takes no landing before that." } : { signs: [{ glyph: "land" }], title: line.notYet, line: line.notYet === PLAY_FIRST ? "What stayed in your line doesn't land by itself." : "" };
}

/** That, drawn. `hp`: it lies over his health on a phone, so it says that itself. */
export function NoLanding(props: { readonly why: NoLand; readonly rect: Rect; readonly phone?: boolean; readonly hp?: number | undefined }) {
  const p = props.phone === true, { signs, title, line } = props.why;
  const size = p ? 17 : 26;
  const tip = useTip({ title, line }, { focusable: false });
  return (
    <div {...tip} data-no-landing={signs[0]!.glyph} role="img" aria-label={`${title}. ${line}`.trim()} className="display" style={{ ...at(props.rect), ...LINE_LOOK, boxSizing: "border-box", display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", gap: p ? "1px 5px" : "2px 10px", borderRadius: 10, borderStyle: "dashed", opacity: 0.85, fontSize: p ? 13 : 20, lineHeight: 1, zIndex: "var(--z-live)" }}>
      {props.hp !== undefined && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <Glyph name="health" size={11} />
          {props.hp}
        </span>
      )}
      {signs.map((s) => (
        <span key={s.glyph} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(s.glyph === "land" ? { opacity: 0.5 } : {}) }}>
          <Glyph name={s.glyph} size={size} />
          {s.n}
        </span>
      ))}
    </div>
  );
}
