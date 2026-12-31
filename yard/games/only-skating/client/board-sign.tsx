// What the board Wheels lent her does in the fight, on the iron beside the Last Park's crowd's own sign
// (crowd.tsx): Hold It, that this line has to be ridden on first, and what a ride makes of it; No., his sign with the kind
// that counts for nothing here, and the one he will say it to next; Back for More, what the next landing counts; All the Skin, what
// a trick costs; The Same Ten, what one is worth more by for being done on turn 1, faint after it; One-Trick Pony, whether the turn's one is still to come. And a landing
// Hold It does not take yet, or that no landing reaches him, where a foe's landing stands. Every word and number is the line's view.

import type { ReactNode } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { NO_SKIN, ONE_A_TURN, RIDE_FIRST } from "../mechanics/line/boards.ts";
import { PLAY_FIRST } from "../mechanics/line/payload.ts";
import type { BoardView, LineView } from "../mechanics/types.ts";
import { Deed, DeedSign } from "./cost.tsx";
import { signBox } from "./crowd.tsx";
import { KIND_NAME } from "./line.tsx";
import { MARK_H } from "./marks.tsx";
import type { GlyphName } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";

type Says = { readonly key: string; readonly lit: boolean; readonly title: string; readonly line: string; readonly shows: ReactNode };

function signOf(b: BoardView, empty: boolean): Says | null {
  if (b.on === "hold-it") {
    const waits = b.held && !empty;
    return { key: `hold:${waits}`, lit: waits, title: waits ? RIDE_FIRST : "Hold It", line: `Your line lands once you have ridden on it. Every ride makes it ${b.times} times what it was.`, shows: <><DeedSign name="ride" />{waits ? <>1 <DeedSign name="no-land" /></> : `×${b.times}`}</> };
  }
  if (b.on === "encore") return { key: `encore:${b.times}`, lit: b.times > 1, title: `Back for more: ×${b.times}`, line: `Your next landing counts ×${b.times}, and each one after it double the one before.`, shows: <><DeedSign name="land" /> <b style={{ color: "var(--game-spin)" }}>×{b.times}</b></> };
  if (b.on === "all-the-skin") return { key: `skin:${b.out}`, lit: b.out, title: b.out ? NO_SKIN : `A trick costs ${b.takes} health`, line: b.out ? "No trick can take the last of it. Any other card still plays." : "Whatever it does. One that happens again costs no more.", shows: b.out ? <DeedSign name="no-trick" /> : <><DeedSign name="trick" /> <DeedSign name="health" /><b style={{ color: "var(--game-spin)" }}>{`\u2212${b.takes}`}</b></> };
  if (b.on === "the-same-ten") return { key: `ten:${b.now}`, lit: b.now, title: `${b.better} better on turn 1`, line: "A trick you do on turn 1 is worth more from then on, for the rest of the run. Its card says how much.", shows: <span style={b.now ? {} : { opacity: 0.45 }}><DeedSign name="trick" /> <b style={{ color: "var(--game-spin)" }}>+{b.better}</b></span> };
  if (b.on === "one-trick-pony") return { key: `pony:${b.done}`, lit: !b.done, title: b.done ? ONE_A_TURN : `Your trick happens ${b.times} times`, line: b.done ? "You have done this turn's. Any other card still plays." : "Whichever you play first this turn, for its price once. Then no other.", shows: b.done ? <DeedSign name="no-trick" /> : <><DeedSign name="trick" /> <b style={{ color: "var(--game-spin)" }}>×{b.times}</b></> };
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
        {b.refused !== null && <DeedSign name={`no-${b.refused}`} />}
        {/* The one he says it to next, faint until then. */}
        {b.next !== null && <span style={{ opacity: 0.45, fontSize: "0.72em" }}><DeedSign name={`no-${b.next}`} /></span>}
      </>
    ),
  };
}

/** The board's sign, a deed on the iron; nothing on her own board, nor on one with nothing to say yet. */
export function BoardSign(props: { readonly line: LineView; readonly phone?: boolean }) {
  const { board, cards } = props.line, phone = props.phone === true;
  const says = board === null ? null : signOf(board, cards.length === 0);
  const tip = useTip(says === null ? { title: "", line: "" } : { title: says.title, line: says.line });
  if (says === null) return null;
  return (
    <span {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-board-sign={board!.on} style={signBox(phone)}>
      <style>{"@keyframes board-sign { 40% { transform: scale(1.13) rotate(-2deg); } }"}</style>
      <span key={says.key} style={{ display: "inline-flex", animation: "board-sign 320ms ease-out" }}>
        <Deed h={MARK_H[phone ? "phone" : "desk"]} {...(says.lit ? { rim: "var(--hot)" } : {})}>{says.shows}</Deed>
      </span>
    </span>
  );
}

/** Why nothing can be landed on this one of them now, or null where something can, or could with a card in the line. */
export type NoLand = { readonly signs: readonly { readonly glyph: GlyphName; readonly n?: number }[]; readonly title: string; readonly line: string };

/**
 * What stands under his health in place of a landing (`LineView.unreached`, `LineView.notYet`): the man behind a wall for
 * whoever no landing reaches this turn, the sign that stands over him for it, with the kind of trick that would reach him or how
 * many more tricks would; the ride the board wants first; and an empty landing where the line has yet to get a card.
 */
export function noLanding(line: Pick<LineView, "unreached" | "notYet">, foe: number): NoLand | null {
  const why = line.unreached.find((x) => x.foe === foe);
  if (why !== undefined) return { signs: [{ glyph: "unreached" }, ...(why.kind === undefined ? [] : [{ glyph: kindGlyph(why.kind) }]), ...(why.n === undefined ? [] : [{ glyph: "trick" as const, n: why.n }])], title: why.name, line: why.says };
  if (line.notYet === null) return null;
  return line.notYet === RIDE_FIRST ? { signs: [{ glyph: "no-land" }, { glyph: "ride", n: 1 }], title: RIDE_FIRST, line: "This board takes no landing before that." } : { signs: [{ glyph: "land" }], title: line.notYet, line: line.notYet === PLAY_FIRST ? "What stayed in your line doesn't land by itself." : "" };
}
