// A figure's intent as chips over its head (ui-v2 D1 to D5; game.ts `Intent`), in place of a sentence. The owner,
// 2026-12-04 (BRIEF 5.4): "Damage can be indicated by a symbol and then you can show if they're going to inflict a
// debuff", "a bullet symbol and then 2x10". Each chip is a glyph and the engine's number, "2×" small before it for
// several hits; its words are a tooltip away (hover, long-press, focus). An intent the player cannot read from where
// they stand is one dashed stamp with a question mark.
//
// The page contract (page.ts): the row says whose it is (`data-intent-of`); each chip its glyph, number and times.

import type { CSSProperties } from "react";
import type { FigureId, Intent, IntentChip } from "../../game.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { Glyph, useGlyphTitle } from "../Glyph.tsx";
import { arrivedStyle, useArrived } from "../presence.ts";
import { useTip } from "../Tip.tsx";
import { ChipFace, chipRoom, usePlateText } from "./PlateParts.tsx";

/** What an unread intent's stamp says. */
// A person's words (ask T7-offer-words, the third game's cold read: two of three readers did not read "What it will do
// cannot be seen from here.").
export const UNREAD_TIP = { title: "Hidden", line: "Its next move is hidden." } as const;

/**
 * The unread stamp's glyph name: the stamp is a chip with this glyph and no number (`data-chip-glyph`), so the facts
 * read a hidden intent as a chip on any game (ask T7-unread-chip: it read as an intent with no chip, and screen.glyphs
 * failed every page with one). A game whose glyph set has one by this name has it drawn in the stamp; else a "?".
 */
export const UNREAD_GLYPH = "unread";

/** One chip: its glyph, how many times, and the number that lands. */
export function IntentChipView(props: { readonly chip: IntentChip; readonly u: number }) {
  const c = props.chip;
  const title = useGlyphTitle(c.glyph);
  const tip = useTip({ title, line: c.tip });
  const phone = useForm() === "phone";
  // Its number said once: a tip that already says it is the whole label (the HG cold read: "Hit 6. Swing: 6 damage.").
  const said = c.n !== null && c.tip.includes(String(c.n)) ? c.tip : `${title}${c.n === null ? "" : ` ${c.times > 1 ? `${c.times} times ` : ""}${c.n}`}. ${c.tip}`;
  return (
    <ChipFace glyph={c.glyph} u={props.u} label={said} attrs={{ ...tip, "data-chip-glyph": c.glyph, "data-chip-n": c.n ?? undefined, "data-chip-times": c.times }}>
      {c.n !== null && (
        <span>
          {c.times > 1 && <span style={{ fontSize: phone ? "max(0.7em, 11px)" : "0.7em" }}>{c.times}×</span>}
          {c.n}
        </span>
      )}
    </ChipFace>
  );
}

/**
 * The unread stamp: a dashed square with the game's unread glyph, else a "?". With Names on it writes its name under
 * it, as every chip does (ChipFace). Regression (ask T7-unread-name, the second game's slice, 2026-12-09): on a hall
 * where every foe's intent was the stamp, Names on named no intent.
 */
function UnreadStamp(props: { readonly u: number }) {
  const tip = useTip(UNREAD_TIP);
  const store = useStore();
  const labels = useSnap().shell.settings.labels;
  const glyph = store.game.glyphs[UNREAD_GLYPH];
  const fs = usePlateText();
  const phone = useForm() === "phone";
  const s = 28 * props.u;
  return (
    <span {...tip} data-intent-unread="true" data-chip-glyph={UNREAD_GLYPH} role="img" aria-label={`${UNREAD_TIP.title}. ${UNREAD_TIP.line}`} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", ...(phone ? chipRoom(s, labels) : {}) }}>
      <span className="display" style={{ width: s, height: s, display: "inline-grid", placeItems: "center", border: `${1.5 * props.u}px dashed var(--chip-frame)`, borderRadius: 4 * props.u, background: "var(--chip)", color: "var(--on-chip)", fontSize: fs(20 * props.u), lineHeight: 1 }}>
        {glyph !== undefined ? <Glyph name={UNREAD_GLYPH} size={Math.max(12, 20 * props.u)} /> : "?"}
      </span>
      {labels && (
        <span className="small" data-label-of={UNREAD_GLYPH} style={{ fontSize: Math.max(11, 11 * props.u), whiteSpace: "nowrap" }}>
          {glyph?.title ?? UNREAD_TIP.title}
        </span>
      )}
    </span>
  );
}

/** A figure's intent: its chips in the order they run, or the unread stamp. Nothing for a figure with none. */
export function IntentRow(props: { readonly figure: FigureId; readonly intent: Intent | null; readonly u: number; readonly style?: CSSProperties }) {
  const i = props.intent;
  // Its figure first: an intent never stands over an empty spot (ui/presence.ts).
  const arrived = useArrived(props.figure);
  if (i === null || (!i.unread && i.chips.length === 0)) return null;
  return (
    <div role="group" data-intent-of={props.figure} aria-label={i.unread ? UNREAD_TIP.title : "Intent"} style={{ display: "flex", alignItems: "flex-end", gap: 6 * props.u, ...props.style, ...arrivedStyle(arrived) }}>
      {i.unread ? <UnreadStamp u={props.u} /> : i.chips.map((c, k) => <IntentChipView key={k} chip={c} u={props.u} />)}
    </div>
  );
}
