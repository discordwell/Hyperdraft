// The sign that a dare can't be won: on a dare card in the hand whose bet the room can no longer meet, so that playing it
// takes a dare that is lost (round 1's first-timer, 2026-12-12), on the desk and on a phone (asked for so, 2026-12-24), and
// on a dare he has taken. What is left is counted as the dare is judged (mechanics/dare/judge.ts `winnable`). Regression
// (the Mac's word probes, 2026-12-24): it stood on a dare for two over the one thing left, which counted as two, and that dare was won.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { staysIn } from "../mechanics/cage/foes/index.ts";
import { numberWord } from "../mechanics/cage/words.ts";
import type { DareSeen, DareView } from "../mechanics/dare/index.ts";
import { winnable } from "../mechanics/dare/judge.ts";
import { TAG_ABOVE, TAG_OVER } from "./skin.tsx";

/** A bet out of reach: on how many, and its sentence. */
export type NoWin = { readonly bet: number; readonly line: string };
export const NO_WIN = "This dare can't be won";

/** How much a door can still shut in, as a person says it: how many things, or, where one of them counts as more, what they count as. */
function leftWords(things: number, heads: number): string {
  if (things <= 0) return "Nothing is left to shut in";
  if (heads !== things) return `What is left to shut in counts as ${numberWord(heads)}`;
  return things === 1 ? "Only one thing is left to shut in" : `Only ${numberWord(things)} things are left to shut in`;
}

/** Whether a bet on that many is out of the next door's reach in this room, and why; null for one that can still be won, and for a dare on what the door is. */
export function noWinOf(bet: number | null, dare: DareView | null, enemies: readonly { readonly enemy: unknown }[]): NoWin | null {
  const most = dare?.next?.most ?? null;
  if (bet === null || most === null || winnable({ bet }, most)) return null;
  return { bet, line: `It bets on shutting the door on ${numberWord(bet)}. ${leftWords(enemies.filter((e) => !staysIn(e.enemy as string)).length, most)}.` };
}

/**
 * Whether a dare on an empty hand that lies there is lost whatever he does (2026-12-24): only where it is certain. While a
 * card can still be played it may be won, for a card may get a thing out for the next to be aimed at, use up another of the
 * hand or keep the door from shutting; so the sign waits until ending the turn is all there is to do (`CageTurn.stuck`),
 * and every end of it loses the dare.
 */
export function handNoWin(d: DareSeen, stuck: boolean): NoWin | null {
  const n = d.empty ?? 0;
  if (!stuck || n === 0 || d.now !== "open" || (d.end !== "lost" && d.end !== "either" && d.end !== "burst" && d.end !== "over")) return null;
  return { bet: d.bet, line: `It bets on your hand being empty as the door shuts. ${n === 1 ? "One card in it" : `${numberWord(n).replace(/^./, (c) => c.toUpperCase())} cards in it`} can't be played this turn.` };
}

const HOT: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", background: "var(--hot)", color: "var(--on-hot)" };

/** The sign's two marks, wherever it stands. */
const Marks = (props: { readonly size: number }) => (
  <>
    <Glyph name="dare" size={props.size} />
    <Glyph name="forfeit" size={props.size - 1} />
  </>
);

/** Over a card's corner on the desk, as the punched tag is at its other end. Regression (the fresh player, 2026-12-22): on the card it lay over the Loud number, or the name. */
export function DareNoWin(props: { readonly of: NoWin }) {
  const tip = useTip({ title: NO_WIN, line: props.of.line }, { focusable: false });
  return (
    <span {...tip} data-dare-no-win={String(props.of.bet)} role="img" aria-label={NO_WIN} style={{ ...HOT, position: "absolute", left: 8, top: -TAG_ABOVE, gap: 2, height: TAG_ABOVE + TAG_OVER, borderRadius: 9, padding: "0 6px", pointerEvents: "auto", zIndex: 1 }}>
      <Marks size={14} />
    </span>
  );
}

/** At the foot of a card's tab on a phone, among its slips; a finger held on the tab says it. */
export const NO_WIN_W = 34;
export const NoWinTab = (props: { readonly of: NoWin; readonly right: number }) => (
  <span data-dare-no-win={String(props.of.bet)} role="img" aria-label={NO_WIN} style={{ ...HOT, position: "absolute", right: props.right, bottom: 1, width: NO_WIN_W, height: 18, boxSizing: "border-box", gap: 1, borderRadius: 9 }}>
    <Marks size={13} />
  </span>
);

/** On a dare he has taken, in its chip's own mark's place. */
export const NoWinMark = (props: { readonly of: NoWin }) => (
  <span data-dare-no-win={String(props.of.bet)} style={{ ...HOT, height: 18, gap: 2, borderRadius: 9, padding: "0 5px", marginLeft: -3 }}>
    <Marks size={14} />
  </span>
);
